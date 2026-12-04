import { Fragment, useEffect, useRef, useState } from 'react';

interface RevealProps {
    text: string;
    /** Seconds before the first word starts rising, once playing. */
    delay?: number;
    /** Seconds between one word and the next. */
    stagger?: number;
    play?: boolean;
}

/** Slides each word up from behind its own line, one after another. */
export function Reveal({ text, delay = 0, stagger = 0.05, play = true }: RevealProps) {
    return text.split(' ').map((word, index) => (
        <Fragment key={index}>
            <span className="-my-[0.2em] inline-block overflow-hidden py-[0.2em] indent-0 align-bottom">
                <span
                    className="inline-block animate-rise motion-reduce:animate-none"
                    style={{
                        animationDelay: `${delay + index * stagger}s`,
                        animationPlayState: play ? 'running' : 'paused',
                    }}
                >
                    {word}
                </span>
            </span>{' '}
        </Fragment>
    ));
}

const GLYPHS = '#$%&*@!?<>/_+=0123456789';
const SCRAMBLE_SECONDS = 0.7;

/** Shows the text as noise that settles into it letter by letter once playing. */
export function Scramble({ text, play = true }: { text: string; play?: boolean }) {
    const [shown, setShown] = useState(() => noise(text, (index) => ((index * 37) % 23) / 23));

    useEffect(() => {
        if (!play) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const start = performance.now();
        let frame = requestAnimationFrame(function tick(now) {
            const progress = reduced ? 1 : (now - start) / 1000 / SCRAMBLE_SECONDS;
            const settled = Math.floor(progress * text.length);

            setShown(text.slice(0, settled) + noise(text.slice(settled), () => Math.random()));
            if (settled < text.length) frame = requestAnimationFrame(tick);
        });

        return () => cancelAnimationFrame(frame);
    }, [play, text]);

    return (
        <>
            <span className="sr-only">{text}</span>
            <span aria-hidden>{shown}</span>
        </>
    );
}

function noise(text: string, random: (index: number) => number) {
    return text.replace(/\S/g, (_, index: number) => GLYPHS[Math.floor(random(index) * GLYPHS.length)]);
}

/** Becomes true, for good, once the element's top has scrolled a quarter of the way up the viewport. */
export function useInView<T extends Element>() {
    const ref = useRef<T>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                setInView(true);
                observer.disconnect();
            },
            { rootMargin: '0px 0px -25% 0px' },
        );
        observer.observe(ref.current!);

        return () => observer.disconnect();
    }, []);

    return [ref, inView] as const;
}
