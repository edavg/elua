import { type Effect, type Frame, type Gpu, effect, frameLoop, init, sampler, surface, texture } from 'vgpu';

import shader from './photos.wgsl';
import { type Blob, followPointer } from './trail';

/**
 * Measured on lamalama: once in view, a photo comes in over 1.25 s, easing toward 1.1 rather than 1 so its last
 * blocks land before the ease's long tail.
 */
const REVEAL = { duration: 1250, to: 1.1 };

/** Measured on lamalama: holding the mouse down spreads the dots over 3.75 s, letting go draws them back in 1.25 s. */
const SPREAD = 3750;
const RETRACT = 1250;

/** Measured on lamalama: the dots' center trails the mouse, catching up in 0.55 s. */
const FOLLOW = 550;

export interface Photo {
    canvas: HTMLCanvasElement;
    image: HTMLImageElement;
}

/**
 * Draws each photo into the canvas laid over its `<img>`. Once in view, a photo comes in as a grey block that
 * scatters into dots and then into the photo. It drifts inside its box as the page scrolls, and it turns back
 * into dots wherever the mouse's trail crosses it, and from the cursor outward while the mouse is held down on it.
 */
export async function renderPhotos(photos: Photo[]): Promise<() => void> {
    const gpu = await init();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const trail = followPointer();
    const stages = photos.map((photo) => stage(gpu, photo, reducedMotion));

    frameLoop(gpu, (frame) => {
        const now = performance.now();
        const blobs = trail.at(now);
        for (const { draw } of stages) draw(frame, now, blobs);
    });

    return () => {
        trail.dispose();
        for (const { dispose } of stages) dispose();
        gpu.dispose();
    };
}

function stage(gpu: Gpu, { canvas, image }: Photo, reducedMotion: boolean) {
    const output = surface(gpu, canvas, { dpr: [1, 2] });
    const smooth = sampler(gpu, { magFilter: 'linear', minFilter: 'linear' });

    let picture: Effect | undefined;
    let photoSize: readonly [number, number] = [1, 1];
    // A photo that fails to load stays a grey block.
    image
        .decode()
        .then(() => createImageBitmap(image))
        .then(async (bitmap) => {
            photoSize = [bitmap.width, bitmap.height];
            const photo = texture(gpu, {
                kind: '2d',
                size: photoSize,
                format: 'rgba8unorm',
                usage: ['texture_binding', 'copy_dst', 'render_attachment'],
            });
            gpu.gpu.queue.copyExternalImageToTexture({ source: bitmap }, { texture: photo.gpu }, photoSize);
            bitmap.close();
            picture = await effect(gpu, shader, { set: { photo, photoSampler: smooth } }).compile(output);
        })
        .catch(() => undefined);

    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
    });
    observer.observe(canvas);

    const hold = glide(0);
    const cursor = [glide(0), glide(0)] as const;
    const controller = new AbortController();
    if (!reducedMotion) {
        const follow = (event: PointerEvent, duration = FOLLOW) => {
            const now = performance.now();
            cursor[0].toward(event.clientX, now, duration);
            cursor[1].toward(event.clientY, now, duration);
        };
        const options = { signal: controller.signal };

        canvas.addEventListener(
            'pointerdown',
            (event) => {
                if (event.pointerType !== 'mouse' || event.button !== 0) return;
                const now = performance.now();
                // A fresh press starts the dots right under the cursor rather than gliding in from the last one.
                follow(event, hold.at(now) === 0 ? 0 : FOLLOW);
                hold.toward(1, now, SPREAD);
                canvas.setPointerCapture(event.pointerId);
            },
            options,
        );
        canvas.addEventListener('pointermove', (event) => follow(event), options);
        canvas.addEventListener('lostpointercapture', () => hold.toward(0, performance.now(), RETRACT), options);
    }

    let revealedAt: number | undefined;
    // What the canvas last showed: it only draws again when something on it changes.
    let shown = '';

    function draw(frame: Frame, now: number, blobs: Blob[]) {
        if (!picture || !visible) return;
        revealedAt ??= now;

        const size = [output.size[0] / output.dpr, output.size[1] / output.dpr] as const;
        const { left, top } = canvas.getBoundingClientRect();
        const viewport = [window.innerWidth, window.innerHeight] as const;
        const held = hold.at(now);
        // Only blobs over the box are passed on, so the mouse moving elsewhere draws nothing new here.
        const trail = blobs.map(([x, y, radius]): Blob => {
            const over =
                x + radius > left && x - radius < left + size[0] && y + radius > top && y - radius < top + size[1];

            return over ? [x, y, radius, 0] : [0, 0, 0, 0];
        });
        const params = {
            size,
            photoSize,
            viewport,
            // Only the mouse's dots need the box's place on screen: with reduced motion, scrolling draws nothing.
            origin: reducedMotion ? [0, 0] : [left, top],
            // Only read while held: left out otherwise, so following the mouse never redraws on its own.
            cursor: held > 0 ? [cursor[0].at(now), cursor[1].at(now)] : [0, 0],
            parallax: reducedMotion ? 0 : within(-1 + (2 * (viewport[1] - top)) / (viewport[1] + size[1]), -1, 1),
            reveal: reducedMotion ? REVEAL.to : REVEAL.to * easeOut((now - revealedAt) / REVEAL.duration, 2),
            hold: held,
            pixelRatio: output.dpr,
        };

        const key = JSON.stringify([params, trail]);
        if (key === shown) return;
        picture.set({ params, trail });
        frame.pass(output, picture);
        shown = key;
    }

    return {
        draw,
        dispose: () => {
            controller.abort();
            observer.disconnect();
        },
    };
}

/** A value that eases toward each new target from wherever it is at the time, like GSAP's `quickTo` with `power4.out`. */
function glide(value: number) {
    let from = value;
    let target = value;
    let start = 0;
    let duration = 0;
    const at = (now: number) => from + (target - from) * easeOut(duration > 0 ? (now - start) / duration : 1, 4);

    return {
        at,
        toward(next: number, now: number, over: number) {
            from = at(now);
            target = next;
            start = now;
            duration = over;
        },
    };
}

/** GSAP's `powerN.out` at `progress`, clamped to the ease's span. */
function easeOut(progress: number, power: number) {
    return 1 - (1 - within(progress, 0, 1)) ** (power + 1);
}

function within(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}
