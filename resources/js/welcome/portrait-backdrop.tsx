import { type RefObject, useEffect, useRef, useState } from 'react';

import type { Media } from './portrait';

interface Props {
    section: RefObject<HTMLElement | null>;
    media: Media;
    /**
     * Seconds after mount when the photo rises in, for a section that is the whole first screen. Without it, the
     * photo rises in and dissolves away as the section scrolls by.
     */
    arriveAfter?: number;
}

/**
 * A photo or video of the user, dithered and fixed to the viewport, lit up where the mouse passes. The section
 * clips it with its `clip-path`, so it only shows behind that section.
 */
export function PortraitBackdrop({ section, media, arriveAfter }: Props) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        const startAt = performance.now() + (arriveAfter ?? 0) * 1000;
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('./portrait')
            .then(({ renderPortrait, asScrolled, onArrival }) =>
                renderPortrait(
                    canvas.current!,
                    section.current!,
                    media,
                    arriveAfter === undefined ? asScrolled(section.current!) : onArrival(startAt),
                ),
            )
            .then((dispose) => {
                if (cancelled) return dispose();
                stop = dispose;
            })
            .catch(() => {
                if (!cancelled) setFallback(true);
            });

        return () => {
            cancelled = true;
            stop?.();
        };
    }, [section, media, arriveAfter]);

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
            {fallback && media.video ? (
                <video
                    src={media.src}
                    autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
                    muted
                    loop
                    playsInline
                    className="size-full object-cover opacity-15 grayscale"
                />
            ) : fallback ? (
                <img src={media.src} alt="" className="size-full object-cover opacity-15 grayscale" />
            ) : (
                <canvas ref={canvas} className="size-full [image-rendering:pixelated]" />
            )}
        </div>
    );
}
