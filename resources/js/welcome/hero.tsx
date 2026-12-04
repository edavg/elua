import { type RefObject, useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { EluaMark } from '../components/elua-mark';
import { Reveal } from '../components/reveal';
import { arrivedByTransition } from '../page-transition';

const HEADLINE = 'Desarrollo software a medida, de la idea a producción.';

/**
 * Seconds after the page mounts when the scene starts to build (`scene`) and the copy starts revealing (`reveal`).
 * The loader only plays when the site first loads: arriving from another page, the scene builds as the transition clears.
 */
const FIRST_LOAD = { loader: true, scene: 0.9, reveal: 1.5 };
const FROM_ANOTHER_PAGE = { loader: false, scene: 0, reveal: 0.3 };

export function useEntrance() {
    const [entrance] = useState(() => (arrivedByTransition() ? FROM_ANOTHER_PAGE : FIRST_LOAD));

    return entrance;
}

/** Becomes true once the entrance reaches the moment the copy starts revealing. */
export function useRevealed() {
    const { reveal } = useEntrance();
    const [revealed, setRevealed] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setRevealed(true), reveal * 1000);

        return () => clearTimeout(timer);
    }, [reveal]);

    return revealed;
}

export function Intro() {
    const { loader, scene } = useEntrance();
    if (!loader) return null;

    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50 flex animate-vanish items-center justify-center bg-ink text-cream motion-reduce:hidden"
            style={{ animationDelay: `${scene}s` }}
        >
            <EluaMark sequence={{ on: 0.1, off: scene - 0.3 }} className="h-40 w-24" />
        </div>
    );
}

export function Hero() {
    const hero = useRef<HTMLElement>(null);
    const { scene, reveal } = useEntrance();

    return (
        <section
            ref={hero}
            data-section="Inicio"
            className="relative isolate flex h-svh min-h-[36rem] flex-col overflow-hidden"
        >
            <Backdrop hero={hero} scene={scene} />

            <div className="mt-auto grid grid-cols-6 items-end gap-x-5 px-5 lg:grid-cols-12 lg:px-10">
                <div className="col-span-6 lg:col-span-7">
                    <h1 className="mt-6 text-[clamp(2.625rem,7vw,4rem)] leading-[0.85] font-bold tracking-[-0.02em] uppercase lg:text-[clamp(3rem,5vw,7rem)] lg:leading-[0.8]">
                        <Reveal text={HEADLINE} delay={reveal + 0.1} />
                    </h1>
                </div>

                <p
                    className="col-span-6 mt-8 max-w-xl animate-fade text-lg leading-[1.3] tracking-[-0.01em] text-pretty motion-reduce:animate-none lg:col-span-3 lg:col-start-10 lg:mt-0 lg:max-w-none lg:text-[clamp(1rem,1.3vw,1.5rem)]"
                    style={{ animationDelay: `${reveal + 0.5}s` }}
                >
                    Soy desarrollador freelance. Diseño y construyo aplicaciones web, APIs y productos digitales
                    rápidos, claros y hechos para durar. Trato directo, sin intermediarios.
                </p>
            </div>

            <footer
                className="mx-5 mt-10 grid animate-fade grid-cols-6 gap-x-5 gap-y-1 border-t border-cream/60 pt-4 pb-6 caption motion-reduce:animate-none lg:mx-10 lg:grid-cols-12"
                style={{ animationDelay: `${reveal + 0.6}s` }}
            >
                <span className="col-span-3 lg:col-span-2">Desarrollador freelance</span>
                <span className="col-span-3 lg:col-span-2">Luque, Central — Paraguay</span>
                <Clock />
            </footer>
        </section>
    );
}

/** A hero that only holds the page's title, alone on the page's ink. */
export function TitleHero({ title, section }: { title: string; section: string }) {
    const { reveal } = useEntrance();

    return (
        <section data-section={section} className="px-5 pt-36 lg:px-10 lg:pt-52">
            <h1 className="text-[clamp(2.75rem,11vw,4.5rem)] leading-[0.85] font-bold tracking-[-0.03em] uppercase lg:text-[clamp(3rem,7.5vw,10rem)] lg:leading-[0.8]">
                <Reveal text={title} delay={reveal + 0.1} />
            </h1>
        </section>
    );
}

const luqueTime = new Intl.DateTimeFormat('es-PY', {
    timeZone: 'America/Asuncion',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
});

function everySecond(tick: () => void) {
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
}

export function Clock() {
    const second = useSyncExternalStore(
        everySecond,
        () => Math.floor(Date.now() / 1000),
        () => null,
    );

    const time = second === null ? '-- : -- : --' : luqueTime.format(second * 1000).replaceAll(':', ' : ');

    return (
        <span className="col-span-6 flex items-center gap-1.5 lg:col-span-2">
            [
            <span className="size-1 animate-blink rounded-full bg-signal motion-reduce:animate-none" />
            <span className="sr-only">Hora en Luque:</span>
            <time className="tabular-nums">{time}</time> ]
        </span>
    );
}

/**
 * Dark mist with film grain and the WebGPU terrain, fixed behind the page while the hero scrolls away.
 * The terrain's canvas also dissolves everything here into pixels along the hero's bottom edge.
 */
function Backdrop({ hero, scene }: { hero: RefObject<HTMLElement | null>; scene: number }) {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('./terrain')
            .then(({ renderTerrain }) =>
                renderTerrain(canvas.current!, hero.current!, performance.now() + scene * 1000),
            )
            .then((dispose) => {
                if (cancelled) return dispose();
                stop = dispose;
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
            stop?.();
        };
    }, [hero, scene]);

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
            <div
                className="absolute inset-0 animate-mist bg-[radial-gradient(120%_90%_at_60%_0%,#34404a_0%,#1a1c1c_65%)] motion-reduce:animate-none"
                style={{ animationDelay: `${scene}s` }}
            />
            <div className="grain absolute inset-0 animate-grain opacity-[0.09] mix-blend-screen motion-reduce:animate-none" />
            <canvas ref={canvas} className="absolute inset-0 size-full" />
        </div>
    );
}
