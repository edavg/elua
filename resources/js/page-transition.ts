import { router } from '@inertiajs/react';

/** Side, in CSS pixels, of the cream squares that cover the page, as measured on lamalama. */
const CELL = 4;

/** Milliseconds for the squares to cover the page and to clear it again, as measured on lamalama. */
const COVER = 320;
const CLEAR = 230;

const CREAM = [0xf9, 0xf4, 0xeb];

let shownPath = typeof window === 'undefined' ? '' : window.location.pathname;
let arrived = false;
let awaitingSwap = false;

let canvas: HTMLCanvasElement | null = null;
let thresholds = new Float32Array();
let coverage = 0;
let tween: { to: number; frame: number; done: Promise<void>; finish: () => void } | null = null;

/** Whether the page on screen was reached through a page transition rather than loaded with the document. */
export function arrivedByTransition() {
    return arrived;
}

/**
 * Covers the screen in cream squares, each switching on at its own random moment, when Inertia is about to show a page
 * with another path. The page resolver awaits it, so the swap happens fully hidden; the squares clear once the new page
 * is on screen. Visits that stay on the same path (reloads, hash links, forms) never cover anything.
 */
export function coverBeforeShowing(url: string | undefined): Promise<void> {
    if (url === undefined || typeof window === 'undefined') return Promise.resolve();

    const path = new URL(url, window.location.href).pathname;
    if (path === shownPath) return Promise.resolve();
    shownPath = path;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        arrived = true;
        return Promise.resolve();
    }

    if (!canvas) mount();

    return animate(1, COVER, easeOut).then(() => {
        arrived = true;
        awaitingSwap = true;
    });
}

if (typeof window !== 'undefined') {
    const clearOnceShown = () => {
        if (!awaitingSwap) return;
        awaitingSwap = false;

        // Two frames so the new page has painted (and the scroll has reset) before it shows through.
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                if (tween?.to === 1) return;
                void animate(0, CLEAR, easeInOut).then(() => {
                    if (coverage === 0) unmount();
                });
            }),
        );
    };

    router.on('navigate', clearOnceShown);
    router.on('success', clearOnceShown);
}

function mount() {
    const columns = Math.ceil(window.innerWidth / CELL);
    const rows = Math.ceil(window.innerHeight / CELL);

    canvas = document.createElement('canvas');
    canvas.width = columns;
    canvas.height = rows;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.className = 'pointer-events-none fixed inset-0 z-[60] size-full [image-rendering:pixelated]';
    document.body.append(canvas);

    thresholds = Float32Array.from({ length: columns * rows }, Math.random);
}

function unmount() {
    canvas?.remove();
    canvas = null;
}

/** Tweens the share of squares switched on from wherever it is to `to`, taking over any tween in flight. */
function animate(to: number, duration: number, ease: (t: number) => number) {
    if (tween?.to === to) return tween.done;

    if (tween) {
        cancelAnimationFrame(tween.frame);
        tween.finish();
    }

    const from = coverage;
    const start = performance.now();
    let finish = () => {};
    const done = new Promise<void>((resolve) => (finish = resolve));
    const current = { to, frame: 0, done, finish };
    tween = current;

    current.frame = requestAnimationFrame(function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        coverage = from + (to - from) * ease(progress);
        paint();

        if (progress < 1) {
            current.frame = requestAnimationFrame(step);
            return;
        }
        if (tween === current) tween = null;
        finish();
    });

    return done;
}

function paint() {
    const context = canvas!.getContext('2d')!;
    const image = context.createImageData(canvas!.width, canvas!.height);

    for (let cell = 0; cell < thresholds.length; cell++) {
        if (thresholds[cell] >= coverage) continue;
        image.data.set(CREAM, cell * 4);
        image.data[cell * 4 + 3] = 255;
    }
    context.putImageData(image, 0, 0);
}

function easeOut(t: number) {
    return 1 - (1 - t) ** 2;
}

function easeInOut(t: number) {
    return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
