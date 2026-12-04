import { useEffect, useRef, useState } from 'react';

import betacam from '../../images/culture/betacam.webp';
import camaraTermica from '../../images/culture/camara-termica.webp';
import minitel from '../../images/culture/minitel.webp';
import subte from '../../images/culture/subte.webp';
import { Reveal, Scramble, useInView } from '../components/reveal';

const TRAITS = ['Curioso', 'Directo', 'Obsesivo con los detalles', 'Sin vueltas'];

const STATEMENT =
    'Soy curioso, directo y obsesivo con los detalles. Me gusta entender cómo funcionan las cosas, de una terminal de los ochenta a la última herramienta web. Sin vueltas ni humo: hablo claro, cumplo lo que prometo y no suelto un proyecto hasta que está bien hecho.';

/** The row of small photos. On large screens `feature` stands beside them, much larger; on phones all four share one row. */
const photos = [
    { src: subte, alt: 'Selfie en un vagón de subte' },
    { src: minitel, alt: 'Dos terminales Minitel en una exposición de computadoras antiguas' },
    { src: betacam, alt: 'Un monitor de tubo sobre videograbadoras Betacam, en un stand de la Ekoparty' },
];

const feature = { src: camaraTermica, alt: 'Selfie frente a la pantalla de una cámara térmica' };

export function Culture() {
    const section = useRef<HTMLElement>(null);
    const [traits, traitsInView] = useInView<HTMLUListElement>();
    const [statement, statementInView] = useInView<HTMLHeadingElement>();
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        let stop: (() => void) | undefined;
        let cancelled = false;
        const figures = [...section.current!.querySelectorAll('figure')].map((figure) => ({
            canvas: figure.querySelector('canvas')!,
            image: figure.querySelector('img')!,
        }));

        import('./photos')
            .then(({ renderPhotos }) => renderPhotos(figures))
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
    }, []);

    return (
        <section
            ref={section}
            data-section="Cultura"
            aria-labelledby="culture-title"
            className="relative bg-ink pt-[max(2.5rem,5.56vw)] pb-[max(6.25rem,13.89vw)] lg:pb-0"
        >
            <div className="grid grid-cols-4 gap-x-2.5 gap-y-5 px-5 lg:grid-cols-12 lg:grid-rows-[auto_auto_1fr] lg:gap-x-5 lg:gap-y-4 lg:px-10">
                {photos.map((photo) => (
                    <Photo key={photo.src} {...photo} fallback={fallback} className="lg:col-span-2" />
                ))}
                <Photo
                    {...feature}
                    fallback={fallback}
                    className="lg:col-span-6 lg:col-start-7 lg:row-span-3 lg:row-start-1"
                />

                <ul
                    ref={traits}
                    aria-label="Cómo soy"
                    className="col-span-full flex flex-wrap content-start gap-[3px] caption lg:col-span-4 lg:row-start-2"
                >
                    {TRAITS.map((trait) => (
                        <li key={trait} className="bg-black px-2 py-px">
                            <Scramble text={trait} play={traitsInView} />
                        </li>
                    ))}
                </ul>

                <h2
                    ref={statement}
                    id="culture-title"
                    className="col-span-full mt-[6.75rem] indent-10 text-[clamp(1.75rem,0.8125rem+1.88vw,2.5rem)] leading-none tracking-[-0.02em] text-pretty lg:col-span-5 lg:row-start-3 lg:mt-0 lg:self-end lg:indent-[calc((100vw-60px)/12)] min-[1440px]:text-[clamp(2.5rem,1.42875rem+1.19vw,3.57125rem)]"
                >
                    <Reveal text={STATEMENT} stagger={0.015} play={statementInView} />
                </h2>
            </div>
        </section>
    );
}

interface PhotoProps {
    src: string;
    alt: string;
    /** Without WebGPU, the plain `<img>` shows instead of the canvas drawn over it. */
    fallback: boolean;
    className: string;
}

/**
 * A photo in a 2:3 box, grey until `renderPhotos` brings it in. It sits above the page's pointer trail, since it
 * draws its own reaction to it.
 */
function Photo({ src, alt, fallback, className }: PhotoProps) {
    return (
        <figure className={`relative z-30 aspect-[2/3] bg-cream/20 select-none ${className}`}>
            <img
                src={src}
                alt={alt}
                loading="lazy"
                // The GPU only takes images it may read, and in development they come from Vite's own origin.
                crossOrigin="anonymous"
                className={`absolute inset-0 size-full object-cover ${fallback ? '' : 'opacity-0'}`}
            />
            {!fallback && <canvas aria-hidden className="absolute inset-0 size-full" />}
        </figure>
    );
}
