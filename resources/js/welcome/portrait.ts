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

/** Milliseconds the front takes to cross the viewport when it rises on arrival rather than with the scroll. */
const ARRIVAL = 1600;

/** Share of the viewport the front travels past either edge, so its ragged band has fully cleared it. */
const BEYOND = 0.5;

/** Tailwind's `lg` breakpoint, where the copy takes the left half. */
const WIDE = 1024;

/**
 * What the portrait shows: a photo, or a muted video that loops while on screen. `face` is where the face sits
 * across it, as a share of its width, for framing.
 */
export interface Media {
    src: string;
    face: number;
    video?: boolean;
}

/** Where the photo's rising front and its exit front sit in a viewport `height` CSS px tall, right now. */
export type Fronts = (height: number) => { front: number; exit: number };

/**
 * Draws `media` as an ordered dither across `canvas`, which is fixed to the viewport behind `section`.
 * The photo rises into view behind a ragged pixel front and a second front dissolves it away, both placed by
 * `fronts`. Wherever the mouse moves over the section it leaves a trail of blobs that light the photo up in cream
 * and shrink away.
 */
export async function renderPortrait(
    canvas: HTMLCanvasElement,
    section: HTMLElement,
    media: Media,
    fronts: Fronts,
): Promise<() => void> {
    const gpu = await init();
    const output = surface(gpu, canvas, { dpr: 1 / CELL });

    const source = media.video
        ? await loadVideo(media.src)
        : await createImageBitmap(await (await fetch(media.src)).blob());
    const photoSize =
        source instanceof HTMLVideoElement
            ? ([source.videoWidth, source.videoHeight] as const)
            : ([source.width, source.height] as const);
    const photo = texture(gpu, {
        kind: '2d',
        size: photoSize,
        format: 'rgba8unorm',
        usage: ['texture_binding', 'copy_dst', 'render_attachment'],
    });
    const upload = () => gpu.gpu.queue.copyExternalImageToTexture({ source }, { texture: photo.gpu }, photoSize);
    upload();
    if (source instanceof ImageBitmap) source.close();

    const portrait = effect(gpu, shader, {
        set: { photo, photoSampler: sampler(gpu, { magFilter: 'linear', minFilter: 'linear' }) },
    });
    await portrait.compile(output);

    // The canvas covers the viewport, so the trail's viewport coordinates are the canvas's.
    const trail = followPointer();

    // A video only plays while its section is on screen, and holds its first frame when motion is reduced.
    const video = source instanceof HTMLVideoElement ? source : null;
    const plays = video !== null && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!plays) return;
        if (visible) video.play().catch(() => undefined);
        else video.pause();
    });
    observer.observe(section);

    // A photo holds still, so the canvas only needs drawing again on a resize, on a new video frame, while the
    // front moves or while a trail fades. `shown` is the pair of fronts last drawn with no trail over it.
    let shown: string | undefined;
    let uploadedAt = video?.currentTime;
    output.onResize(() => {
        shown = undefined;
    });

    frameLoop(gpu, (frame) => {
        if (!visible) return;

        const blobs = trail.at(performance.now());
        const fading = blobs.some(([, , radius]) => radius > 0);
        const width = output.size[0] / output.dpr;
        const height = output.size[1] / output.dpr;
        const { front, exit } = fronts(height);
        const placed = `${front} ${exit}`;
        const fresh = video !== null && video.currentTime !== uploadedAt;
        if (!fading && !fresh && placed === shown) return;

        if (fresh) {
            upload();
            uploadedAt = video.currentTime;
        }
        portrait.set({
            params: { ...framing(width, height, photoSize, media.face), front, exit, pixelRatio: output.dpr },
            trail: blobs,
        });
        frame.pass(output, portrait);
        shown = fading ? undefined : placed;
    });

    return () => {
        trail.dispose();
        observer.disconnect();
        video?.pause();
        video?.removeAttribute('src');
        gpu.dispose();
    };
}

/** A muted, looping video with its first frame ready. Anonymous CORS, since in development it comes from Vite. */
async function loadVideo(src: string) {
    const video = document.createElement('video');
    Object.assign(video, { crossOrigin: 'anonymous', muted: true, loop: true, playsInline: true, preload: 'auto' });

    await new Promise((resolve, reject) => {
        video.addEventListener('loadeddata', resolve, { once: true });
        video.addEventListener('error', reject, { once: true });
        video.src = src;
    });

    return video;
}

/** The photo rises in as `section` scrolls into view and dissolves away as it scrolls out. */
export function asScrolled(section: HTMLElement): Fronts {
    return (height) => {
        const { top, bottom } = section.getBoundingClientRect();

        return { front: frontAt(top, height, REVEAL), exit: frontAt(bottom, height, EXIT) };
    };
}

/**
 * For a section that is the whole first screen, with no scroll to drive it: the photo rises in once, starting at
 * `startAt` (a `performance.now()` timestamp), and stays.
 */
export function onArrival(startAt: number): Fronts {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    return (height) => {
        const progress = reducedMotion ? 1 : within((performance.now() - startAt) / ARRIVAL, 0, 1);
        const risen = 1 - (1 - progress) ** 3;

        return { front: height * (1 + BEYOND - (1 + 2 * BEYOND) * risen), exit: height * (1 + BEYOND) };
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
function framing(width: number, height: number, photo: readonly [number, number], face: number) {
    const size = [(photo[0] * height) / photo[1], height] as const;
    const slack = width - size[0];
    const x = (width >= WIDE ? 0.7 : 0.5) * width - face * size[0];

    return {
        origin: [width >= WIDE ? Math.max(x, slack) : within(x, Math.min(slack, 0), Math.max(slack, 0)), 0],
        size,
    };
}

function within(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}
