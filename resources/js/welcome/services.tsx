import { type RefObject, useEffect, useRef, useState } from 'react';

import portrait from '../../images/portrait.webp';
import { Reveal, Scramble, useInView } from '../components/reveal';

const FOCUS = ['Diseño web', 'Desarrollo web'];

const SUMMARY =
    'Diseño y desarrollo sitios y aplicaciones web a medida: interfaces claras que se entienden a la primera, sobre código rápido, accesible y pensado para crecer. De la primera idea al lanzamiento, todo pasa por las mismas manos.';

const services = [
    {
        name: 'Diseño',
        items: ['Diseño UI/UX', 'Diseño web', 'Prototipos interactivos', 'Sistemas de diseño', 'Diseño responsive'],
    },
    {
        name: 'Desarrollo',
        items: [
            'Sitios web a medida',
            'Aplicaciones web',
            'APIs e integraciones',
            'Frontend y backend',
            'Rendimiento y SEO técnico',
            'Mantenimiento y soporte',
        ],
    },
];

export function Services() {
    const section = useRef<HTMLElement>(null);
    const [intro, introInView] = useInView<HTMLDivElement>();
    const [list, listInView] = useInView<HTMLDivElement>();

    return (
        <section
            ref={section}
            data-section="Lo que hago"
            aria-labelledby="services-title"
            className="relative isolate bg-ink pt-32 pb-24 [clip-path:inset(0)] lg:pt-[14.75rem] lg:pb-[12.25rem]"
        >
            <Backdrop section={section} />

            <div ref={intro} className="grid grid-cols-6 gap-x-5 px-5 lg:grid-cols-12 lg:px-10">
                <h2
                    id="services-title"
                    className="col-span-6 text-[clamp(2.625rem,7vw,4rem)] leading-[0.85] font-bold tracking-[-0.02em] uppercase lg:col-span-8 lg:text-[clamp(3rem,5.6vw,7rem)] lg:leading-[0.8]"
                >
                    <Reveal text="Lo que hago." play={introInView} />
                </h2>

                <ul className="col-span-6 mt-12 flex flex-wrap gap-2.5 lg:col-span-12 lg:mt-[7.5rem]">
                    {FOCUS.map((focus) => (
                        <li
                            key={focus}
                            className="flex h-[34px] items-center rounded-[4px] border border-cream/20 px-4 caption"
                        >
                            <Scramble text={focus} play={introInView} />
                        </li>
                    ))}
                </ul>

                <p className="col-span-6 mt-8 text-2xl leading-[1.05] tracking-[-0.02em] text-pretty lg:text-[clamp(1.5rem,2.24vw,2.5rem)] lg:leading-none">
                    <Reveal text={SUMMARY} delay={0.3} stagger={0.012} play={introInView} />
                </p>
            </div>

            <div
                ref={list}
                className="mx-5 mt-14 grid grid-cols-6 gap-x-5 gap-y-12 border-t border-cream/20 pt-10 lg:mx-10 lg:grid-cols-12"
            >
                <p className="col-span-6 text-base leading-[1.4] tracking-[-0.02em]">
                    En corto: lo diseño y lo construyo, de punta a punta.
                </p>

                {services.map(({ name, items }) => (
                    <div key={name} className="col-span-3">
                        <h3 className="caption">
                            <Scramble text={`[ ${name} ]`} play={listInView} />
                        </h3>
                        <ul className="mt-8 text-base leading-[1.4] tracking-[-0.02em]">
                            {items.map((item) => (
                                <li key={item}>
                                    <Reveal text={item} stagger={0.03} play={listInView} />
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    );
}

/**
 * The portrait as a dithered image fixed to the viewport, lit up where the mouse passes. The section's
 * `clip-path` clips it to the section, so it only shows while the section scrolls by.
 */
function Backdrop({ section }: { section: RefObject<HTMLElement | null> }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;

        import('./portrait')
            .then(({ renderPortrait }) => renderPortrait(canvas.current!, section.current!, portrait))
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
    }, [section]);

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
            {fallback ? (
                <img src={portrait} alt="" className="size-full object-cover opacity-15 grayscale" />
            ) : (
                <canvas ref={canvas} className="size-full [image-rendering:pixelated]" />
            )}
        </div>
    );
}
