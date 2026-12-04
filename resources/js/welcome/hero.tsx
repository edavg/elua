import { type RefObject, useEffect, useRef, useSyncExternalStore } from 'react';

import { EluaMark } from '../components/elua-mark';
import { Reveal } from '../components/reveal';

const HEADLINE = 'Desarrollo software a medida, de la idea a producción.';

/** Seconds after load when the loader's mark has switched off and the scene starts to build. */
const SCENE = 0.9;

/** Seconds after load when the copy starts revealing. */
export const REVEAL = 1.5;

export function Intro() {
    return (
        <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-50 flex animate-vanish items-center justify-center bg-ink text-cream motion-reduce:hidden"
            style={{ animationDelay: `${SCENE}s` }}
        >
            <EluaMark sequence={{ on: 0.1, off: SCENE - 0.3 }} className="h-40 w-24" />
        </div>
    );
}

export function Hero() {
    const hero = useRef<HTMLElement>(null);

    return (
        <section
            ref={hero}
            data-section="Inicio"
            className="relative isolate flex h-svh min-h-[36rem] flex-col overflow-hidden"
        >
            <Backdrop hero={hero} />

            <div className="mt-auto grid grid-cols-6 items-end gap-x-5 px-5 lg:grid-cols-12 lg:px-10">
                <div className="col-span-6 lg:col-span-7">
                    <h1 className="mt-6 text-[clamp(2.625rem,7vw,4rem)] leading-[0.85] font-bold tracking-[-0.02em] uppercase lg:text-[clamp(3rem,5vw,7rem)] lg:leading-[0.8]">
                        <Reveal text={HEADLINE} delay={REVEAL + 0.1} />
                    </h1>
                </div>

                <p
                    className="col-span-6 mt-8 max-w-xl animate-fade text-lg leading-[1.3] tracking-[-0.01em] text-pretty motion-reduce:animate-none lg:col-span-3 lg:col-start-10 lg:mt-0 lg:max-w-none lg:text-[clamp(1rem,1.3vw,1.5rem)]"
                    style={{ animationDelay: `${REVEAL + 0.5}s` }}
                >
                    Soy desarrollador freelance. Diseño y construyo aplicaciones web, APIs y productos digitales
                    rápidos, claros y hechos para durar. Trato directo, sin intermediarios.
                </p>
            </div>

            <footer
                className="mx-5 mt-10 grid animate-fade grid-cols-6 gap-x-5 gap-y-1 border-t border-cream/60 pt-4 pb-6 caption motion-reduce:animate-none lg:mx-10 lg:grid-cols-12"
                style={{ animationDelay: `${REVEAL + 0.6}s` }}
            >
                <span className="col-span-3 lg:col-span-2">Desarrollador freelance</span>
                <span className="col-span-3 lg:col-span-2">Luque, Central — Paraguay</span>
                <Clock />
            </footer>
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
function Backdrop({ hero }: { hero: RefObject<HTMLElement | null> }) {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('./terrain')
            .then(({ renderTerrain }) =>
                renderTerrain(canvas.current!, hero.current!, performance.now() + SCENE * 1000),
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
    }, [hero]);

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
            <div
                className="absolute inset-0 animate-mist bg-[radial-gradient(120%_90%_at_60%_0%,#34404a_0%,#1a1c1c_65%)] motion-reduce:animate-none"
                style={{ animationDelay: `${SCENE}s` }}
            />
            <div className="grain absolute inset-0 animate-grain opacity-[0.09] mix-blend-screen motion-reduce:animate-none" />
            <canvas ref={canvas} className="absolute inset-0 size-full" />
        </div>
    );
}
