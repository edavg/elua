import { effect, frameLoop, init, surface } from 'vgpu';

import shader from './trail.wgsl';

/** CSS pixels per dot. The canvas renders one pixel per dot and the browser scales it up, crisp. */
const CELL = 2;

/** The trail the mouse leaves, measured on lamalama: blobs of 60 px that hold for 200 ms and are gone at 1 s. */
export const RADIUS = 60;
const HOLD = 200;
const LIFE = 1000;

/** Pixels the mouse travels before it drops a new blob. */
const SPACING = 16;

/** Slots in a shader's `trail` array. */
const SLOTS = 32;

export type Blob = [x: number, y: number, radius: number, unused: number];

/**
 * Records where the mouse has been lately, as a trail of blobs that shrink away. `at(now)` fills a shader's
 * `trail` array: each blob's center in viewport CSS px and its radius, with empty slots at zero. With reduced
 * motion there is no trail.
 */
export function followPointer() {
    const points: { x: number; y: number; at: number }[] = [];
    const follow = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;

        const point = { x: event.clientX, y: event.clientY, at: performance.now() };
        const last = points.at(-1);
        if (last && Math.hypot(point.x - last.x, point.y - last.y) < SPACING) {
            last.at = point.at;
            return;
        }
        points.push(point);
        if (points.length > SLOTS) points.shift();
    };
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.addEventListener('pointermove', follow);
    }

    return {
        at: (now: number): Blob[] => {
            while (points.length > 0 && now - points[0].at > LIFE) points.shift();

            return Array.from({ length: SLOTS }, (_, index): Blob => {
                const point = points[index];

                return point
                    ? [point.x, point.y, RADIUS * Math.min(1, (LIFE - (now - point.at)) / (LIFE - HOLD)), 0]
                    : [0, 0, 0, 0];
            });
        },
        dispose: () => window.removeEventListener('pointermove', follow),
    };
}

/** Draws the mouse's trail over the whole page as cream dots, into a see-through `canvas` fixed over it. */
export async function renderTrail(canvas: HTMLCanvasElement): Promise<() => void> {
    const gpu = await init();
    const output = surface(gpu, canvas, { dpr: 1 / CELL, clearColor: [0, 0, 0, 0] });
    const dots = await effect(gpu, shader).compile(output);
    const trail = followPointer();

    // The canvas only draws while the trail changes, and once more to clear it when the trail is gone.
    let shown = '';
    frameLoop(gpu, (frame) => {
        const blobs = trail.at(performance.now());
        const key = JSON.stringify(blobs);
        if (key === shown) return;

        dots.set({ params: { pixelRatio: output.dpr }, trail: blobs });
        frame.pass(output, dots);
        shown = key;
    });

    return () => {
        trail.dispose();
        gpu.dispose();
    };
}
