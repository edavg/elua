import { effect, frameLoop, init, sampler, surface, texture } from 'vgpu';

import shader from './portrait.wgsl';
import { followPointer } from './trail';

/** CSS pixels per dither cell. The canvas renders one pixel per cell and the browser scales it up, crisp. */
const CELL = 2;

/**
 * Measured on lamalama: the photo's front rises from the bottom of the viewport once the section's top has
 * scrolled to 81% of the way down it, and reaches the top when the section's top is at 22%.
 */
const REVEAL = { start: 0.81, end: 0.22 };

/**
 * The section's bottom drives a second front at the same speed, which dissolves the photo away as the section
 * leaves. Asked for early: it has cleared the viewport by the time the bottom reaches its middle.
 */
const EXIT = { start: 1.09, end: 0.5 };

/** Share of the viewport the front travels past either edge, so its ragged band has fully cleared it. */
const BEYOND = 0.5;

/** Where the face sits across the photo, as a share of its width. */
const FACE = 0.49;

/** Tailwind's `lg` breakpoint, where the copy takes the left half. */
const WIDE = 1024;

/**
 * Draws the photo at `src` as an ordered dither across `canvas`, which is fixed to the viewport behind `section`.
 * As the section scrolls in, the photo rises into view behind a ragged pixel front, and as it scrolls out a second
 * front rises behind it, dissolving the photo away. Wherever the mouse moves over
 * the section it leaves a trail of blobs that light the photo up in cream and shrink away.
 */
export async function renderPortrait(
    canvas: HTMLCanvasElement,
    section: HTMLElement,
    src: string,
): Promise<() => void> {
    const gpu = await init();
    const output = surface(gpu, canvas, { dpr: 1 / CELL });

    const bitmap = await createImageBitmap(await (await fetch(src)).blob());
    const photoSize = [bitmap.width, bitmap.height] as const;
    const photo = texture(gpu, {
        kind: '2d',
        size: photoSize,
        format: 'rgba8unorm',
        usage: ['texture_binding', 'copy_dst', 'render_attachment'],
    });
    gpu.gpu.queue.copyExternalImageToTexture({ source: bitmap }, { texture: photo.gpu }, photoSize);
    bitmap.close();

    const portrait = effect(gpu, shader, {
        set: { photo, photoSampler: sampler(gpu, { magFilter: 'linear', minFilter: 'linear' }) },
    });
    await portrait.compile(output);

    // The canvas covers the viewport, so the trail's viewport coordinates are the canvas's.
    const trail = followPointer();

    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
    });
    observer.observe(section);

    // The photo holds still, so the canvas only needs drawing again on a resize, while the front moves
    // or while a trail fades. `shown` is the pair of fronts last drawn with no trail over it.
    let shown: string | undefined;
    output.onResize(() => {
        shown = undefined;
    });

    frameLoop(gpu, (frame) => {
        if (!visible) return;

        const blobs = trail.at(performance.now());
        const fading = blobs.some(([, , radius]) => radius > 0);
        const width = output.size[0] / output.dpr;
        const height = output.size[1] / output.dpr;
        const { top, bottom } = section.getBoundingClientRect();
        const front = frontAt(top, height, REVEAL);
        const exit = frontAt(bottom, height, EXIT);
        const fronts = `${front} ${exit}`;
        if (!fading && fronts === shown) return;

        portrait.set({
            params: { ...framing(width, height, photoSize), front, exit, pixelRatio: output.dpr },
            trail: blobs,
        });
        frame.pass(output, portrait);
        shown = fading ? undefined : fronts;
    });

    return () => {
        trail.dispose();
        observer.disconnect();
        gpu.dispose();
    };
}

/** Where a front sits in the viewport, in CSS px, while the section edge at `edge` scrolls by on `schedule`. */
function frontAt(edge: number, height: number, schedule: typeof REVEAL) {
    const progress = (edge / height - schedule.end) / (schedule.start - schedule.end);
    return height * within(progress, -BEYOND, 1 + BEYOND);
}

/**
 * Fits the whole photo to the viewport's height. Wide, the face sits toward the right, clear of the copy,
 * with the photo running to the right edge. Narrow, the face is as near the middle as the photo allows.
 */
function framing(width: number, height: number, photo: readonly [number, number]) {
    const size = [(photo[0] * height) / photo[1], height] as const;
    const slack = width - size[0];
    const x = (width >= WIDE ? 0.7 : 0.5) * width - FACE * size[0];

    return {
        origin: [width >= WIDE ? Math.max(x, slack) : within(x, Math.min(slack, 0), Math.max(slack, 0)), 0],
        size,
    };
}

function within(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}
