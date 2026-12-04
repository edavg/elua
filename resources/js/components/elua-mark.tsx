const pixels = [
    { x: 2, y: 1, width: 2 },
    { x: 1, y: 2, width: 1 },
    { x: 2, y: 3, width: 2 },
    { x: 1, y: 4, width: 1 },
    { x: 2, y: 5, width: 2 },
];

const STEP = 0.075;

interface Props {
    className?: string;
    /** Switches the pixels on one by one from `on` seconds, then off in reverse from `off`. */
    sequence?: { on: number; off: number };
}

export function EluaMark({ className, sequence }: Props) {
    return (
        <svg viewBox="1 1 3 5" shapeRendering="crispEdges" fill="currentColor" aria-hidden className={className}>
            {pixels.map((pixel, index) => (
                <rect
                    key={pixel.y}
                    {...pixel}
                    height={1}
                    className={sequence && 'animate-pixel motion-reduce:animate-none'}
                    style={
                        sequence && {
                            animationDelay: `${sequence.on + index * STEP}s, ${sequence.off + (pixels.length - 1 - index) * STEP}s`,
                        }
                    }
                />
            ))}
        </svg>
    );
}
