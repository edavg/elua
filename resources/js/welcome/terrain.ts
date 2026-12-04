import { clock, draw, frameLoop, init, surface } from 'vgpu';

import shader from './terrain.wgsl';
import { RADIUS, followPointer } from './trail';

const COLUMNS = 560;
const ROWS = 320;
const INTRO_SECONDS = 2;

/** How tall the pixel dissolve along the hero's bottom edge grows, as a share of the viewport. */
const BAND = 0.45;

/** Seconds the particles take to give way to a resting mouse, and to come back once it leaves the page. */
const SETTLE = 0.25;

/**
 * Particles start materializing at `startAt`, a `performance.now()` timestamp, or as soon as the GPU
 * is ready if that comes later, so the intro never skips ahead. As `hero` scrolls away, the scene
 * dissolves into pixels from its bottom edge up. The mouse sweeps particles out of its way, both where it
 * rests and along its fading trail, and they drift back as it moves on.
 */
export async function renderTerrain(
    canvas: HTMLCanvasElement,
    hero: HTMLElement,
    startAt: number,
): Promise<() => void> {
    const gpu = await init();
    const output = surface(gpu, canvas, { dpr: [1, 2], clearColor: [0, 0, 0, 0] });

    const terrain = draw(gpu, { shader, vertices: 6, instances: COLUMNS * ROWS, blend: 'premultiplied' });
    const dissolve = draw(gpu, {
        shader,
        vertices: 3,
        blend: 'premultiplied',
        entry: { vertex: 'vs_cover', fragment: 'fs_dissolve' },
    });

    await Promise.all([terrain.compile(output), dissolve.compile(output)]);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const time = clock(gpu);
    const begin = Math.max(startAt, performance.now());
    const trail = followPointer();
    const rest = restingPointer(reducedMotion);
    let last = performance.now();

    frameLoop(gpu, (frame) => {
        const now = performance.now();
        rest.settle((now - last) / 1000);
        last = now;

        const { top, bottom, height } = hero.getBoundingClientRect();
        const away = clamp(-top / height);

        // Fully scrolled past, the next section covers the canvas: leave its last frame be.
        if (away >= 1) return;

        const params = {
            resolution: output.size,
            time: reducedMotion ? 0 : time.time,
            intro: reducedMotion ? 1 : clamp((performance.now() - begin) / 1000 / INTRO_SECONDS),
            pixelRatio: output.dpr,
            aspect: output.size[0] / output.size[1],
            columns: COLUMNS,
            rows: ROWS,
            edge: bottom,
            band: window.innerHeight * BAND * smoothstep(clamp(away / 0.15)),
            pointer: [rest.x, rest.y, RADIUS * rest.hold],
        };
        terrain.set({ params, trail: trail.at(now) });
        dissolve.set({ params });
        frame.pass(output, (pass) => {
            pass.draw(terrain);
            pass.draw(dissolve);
        });
    });

    return () => {
        trail.dispose();
        rest.dispose();
        gpu.dispose();
    };
}

/** Where the mouse is, and `hold`, easing from 0 to 1 while it is on the page. With reduced motion it is never held. */
function restingPointer(reducedMotion: boolean) {
    const state = { x: 0, y: 0, hold: 0, on: false };
    const move = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        state.x = event.clientX;
        state.y = event.clientY;
        state.on = true;
    };
    const leave = () => {
        state.on = false;
    };
    if (!reducedMotion) {
        window.addEventListener('pointermove', move);
        document.documentElement.addEventListener('pointerleave', leave);
    }

    return Object.assign(state, {
        settle: (seconds: number) => {
            state.hold += ((state.on ? 1 : 0) - state.hold) * (1 - Math.exp(-seconds / SETTLE));
        },
        dispose: () => {
            window.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('pointerleave', leave);
        },
    });
}

function clamp(value: number) {
    return Math.min(1, Math.max(0, value));
}

function smoothstep(value: number) {
    return value * value * (3 - 2 * value);
}
