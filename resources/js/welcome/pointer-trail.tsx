import { useEffect, useRef } from 'react';

/**
 * The mouse's trail of cream dots, fixed over the whole page and under the header. Photos that react to the
 * trail themselves, like the ones in "Culture", sit above it.
 */
export function PointerTrail() {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('./trail')
            .then(({ renderTrail }) => renderTrail(canvas.current!))
            .then((dispose) => {
                if (cancelled) return dispose();
                stop = dispose;
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
            stop?.();
        };
    }, []);

    return (
        <canvas
            ref={canvas}
            aria-hidden
            className="pointer-events-none fixed inset-0 z-20 size-full [image-rendering:pixelated]"
        />
    );
}
