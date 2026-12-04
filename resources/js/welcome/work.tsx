import { type PointerEvent, useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import auralCandidatos from '../../images/work/aural-candidatos.webp';
import auralClientes from '../../images/work/aural-clientes.webp';
import auralContacto from '../../images/work/aural-contacto.webp';
import auralEmpresas from '../../images/work/aural-empresas.webp';
import auralInicio from '../../images/work/aural-inicio.webp';
import auralProceso from '../../images/work/aural-proceso.webp';
import auralTalento from '../../images/work/aural-talento.webp';
import spanishCierre from '../../images/work/spanish-at-home-cierre.webp';
import spanishInicio from '../../images/work/spanish-at-home-inicio.webp';
import spanishMovil from '../../images/work/spanish-at-home-movil.webp';
import spanishPaso from '../../images/work/spanish-at-home-paso.webp';
import spanishPasos from '../../images/work/spanish-at-home-pasos.webp';
import spanishProfesora from '../../images/work/spanish-at-home-profesora.webp';
import spanishSituaciones from '../../images/work/spanish-at-home-situaciones.webp';
import { Reveal, Scramble, useInView } from '../components/reveal';

const INTRO =
    'Trabajo con marcas y equipos que quieren crecer en lo digital. Esto es parte de lo que construí y que hoy usa gente de verdad.';

interface Project {
    name: string;
    url: string;
    tags: string[];
    summary: string;
    shots: { src: string; alt: string; tall?: boolean }[];
}

const projects: Project[] = [
    {
        name: 'Aural Talent',
        url: 'https://aural.com.py/',
        tags: ['Desarrollo web', 'Plataforma'],
        summary:
            'Aural Talent conecta personas con oportunidades que se adaptan a su experiencia y objetivos. Construí su sitio: postulaciones, un Talent Pool que crece con cada búsqueda y un recorrido claro para empresas y candidatos.',
        shots: [
            { src: auralEmpresas, alt: 'Aural Talent: áreas de búsqueda para empresas', tall: true },
            { src: auralInicio, alt: 'Aural Talent: portada' },
            { src: auralCandidatos, alt: 'Aural Talent: sección para candidatos', tall: true },
            { src: auralTalento, alt: 'Aural Talent: Talent Pool' },
            { src: auralClientes, alt: 'Aural Talent: empresas que trabajan con Aural' },
            { src: auralProceso, alt: 'Aural Talent: cómo funciona' },
            { src: auralContacto, alt: 'Aural Talent: contacto' },
        ],
    },
    {
        name: 'Spanish at Home PY',
        url: 'https://spanishathomepy.vercel.app/',
        tags: ['Desarrollo web', 'Landing page'],
        summary:
            'Spanish at Home PY enseña español a extranjeros que viven en Paraguay, para que pasen de entender a contestar. Hice su landing: una página con mucha personalidad que lleva directo a reservar la evaluación gratuita por WhatsApp.',
        shots: [
            { src: spanishMovil, alt: 'Spanish at Home PY: portada en el celular', tall: true },
            { src: spanishInicio, alt: 'Spanish at Home PY: portada' },
            { src: spanishPaso, alt: 'Spanish at Home PY: tarjeta de una situación cotidiana', tall: true },
            { src: spanishSituaciones, alt: 'Spanish at Home PY: situaciones en las que el español frena' },
            { src: spanishPasos, alt: 'Spanish at Home PY: los tres pasos para empezar' },
            { src: spanishProfesora, alt: 'Spanish at Home PY: la profesora, Valentina Bittar' },
            { src: spanishCierre, alt: 'Spanish at Home PY: cierre y contacto' },
        ],
    },
];

/** How the row and its shots travel between the strip and the open gallery: an expo ease-out. */
const MOTION = { duration: 850, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' };

/** Milliseconds between one shot setting off and the next. */
const STAGGER = 80;

export function Work() {
    const [heading, inView] = useInView<HTMLDivElement>();

    return (
        <section
            data-section="Trabajo"
            aria-labelledby="work-title"
            className="relative bg-ink pt-40 pb-20 lg:pt-[19.5rem]"
        >
            <div ref={heading} className="grid grid-cols-6 items-end gap-x-5 px-5 lg:grid-cols-12 lg:px-10">
                <h2
                    id="work-title"
                    className="col-span-6 indent-10 text-[2rem] leading-[0.9] tracking-[-0.02em] lg:indent-[calc((100vw-60px)/12)] lg:text-[clamp(2rem,3.35vw,4rem)]"
                >
                    <Reveal text={INTRO} stagger={0.03} play={inView} />
                </h2>
                <p className="col-span-6 mt-8 caption lg:col-span-3 lg:col-start-10 lg:mt-0 lg:text-right">
                    <Scramble text="[ Trabajo destacado ]" play={inView} />
                </p>
            </div>

            <ProjectList className="mt-12 lg:mt-14" />
        </section>
    );
}

/** Every project as a row that opens into its gallery, each one between lines that span the whole page. */
export function ProjectList({ className = '' }: { className?: string }) {
    return (
        <ul className={`border-t border-cream/20 ${className}`}>
            {projects.map((project) => (
                <ProjectRow key={project.url} project={project} />
            ))}
        </ul>
    );
}

function ProjectRow({ project }: { project: Project }) {
    const [row, inView] = useInView<HTMLLIElement>();
    const gallery = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const id = useId();

    function toggle() {
        flip(row.current!, gallery.current!, () => flushSync(() => setOpen(!open)));
    }

    return (
        <li ref={row} className="group relative overflow-hidden border-b border-cream/20">
            <div className="grid grid-cols-6 gap-5 px-5 py-6 lg:grid-cols-12 lg:px-10">
                <h3 className="col-span-5 text-xl leading-[1.2] tracking-[-0.02em] lg:col-span-2 lg:col-start-1 lg:row-start-1">
                    <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`${id}-summary ${id}-gallery`}
                        onClick={toggle}
                        className="text-left outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-cream"
                    >
                        {project.name}
                    </button>
                </h3>

                <span
                    aria-hidden
                    className="col-span-1 justify-self-end caption lg:col-start-6 lg:row-start-1 lg:justify-self-start"
                >
                    ({' '}
                    {open ? (
                        '-'
                    ) : (
                        <>
                            <span className="hidden group-hover:inline">Ver </span>+
                        </>
                    )}{' '}
                    )
                </span>

                <ul className="col-span-6 flex flex-wrap content-start gap-[3px] caption lg:col-span-3 lg:col-start-3 lg:row-start-1">
                    {project.tags.map((tag) => (
                        <li key={tag} className="bg-black px-2 py-px">
                            <Scramble text={tag} play={inView} />
                        </li>
                    ))}
                </ul>

                <p
                    id={`${id}-summary`}
                    className={`col-span-6 text-base leading-[1.3] tracking-[-0.01em] text-pretty lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:min-h-[120px] ${open ? '' : 'hidden lg:invisible lg:block lg:opacity-0 lg:transition-[opacity,visibility] lg:duration-300'}`}
                >
                    {open ? <Reveal text={project.summary} delay={0.15} stagger={0.012} /> : project.summary}
                </p>

                <a
                    href={project.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`relative z-10 col-span-6 h-[50px] w-max items-center gap-2.5 rounded-[4px] border border-cream/20 px-4 caption lg:col-span-2 lg:col-start-1 lg:row-start-1 lg:self-end ${open ? 'flex animate-fade transition-colors hover:bg-cream hover:text-ink motion-reduce:animate-none' : 'hidden lg:invisible lg:flex lg:opacity-0 lg:transition-[opacity,visibility] lg:duration-300'}`}
                    style={{ animationDelay: '0.3s' }}
                >
                    <Scramble text="Visitar sitio" play={open} />
                    <svg aria-hidden viewBox="0 0 8 8" fill="none" stroke="currentColor" className="size-2">
                        <path d="M1 7 7 1M2.5 1H7v4.5" />
                    </svg>
                    <span className="sr-only">(se abre en una pestaña nueva)</span>
                </a>

                <div
                    id={`${id}-gallery`}
                    ref={gallery}
                    data-lenis-prevent-horizontal
                    onPointerDown={open ? dragToScroll : undefined}
                    className={`col-span-6 flex gap-2 ${open ? 'relative z-10 -mx-5 cursor-grab overflow-x-auto px-5 [scrollbar-width:none] active:cursor-grabbing lg:col-span-full lg:row-start-2 lg:-mx-10 lg:mt-9 lg:px-10' : '-mr-5 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:-mr-10'}`}
                >
                    {project.shots.map(({ src, alt, tall }) => (
                        <img
                            key={src}
                            src={src}
                            alt={alt}
                            loading="lazy"
                            draggable={false}
                            className={`shrink-0 origin-top-left object-cover ${shotSize(open, tall)}`}
                        />
                    ))}
                </div>
            </div>
        </li>
    );
}

function shotSize(open: boolean, tall = false) {
    if (!open) return tall ? 'h-[120px] w-24' : 'h-[120px] w-[180px]';

    return tall ? 'h-40 w-32 lg:h-[400px] lg:w-80' : 'h-40 w-60 lg:h-[400px] lg:w-[600px]';
}

/**
 * Applies `change`, then eases the row's height and every shot from where they were to where they landed,
 * so the strip's thumbnails grow into the open gallery and shrink back into the strip.
 */
function flip(row: HTMLElement, gallery: HTMLElement, change: () => void) {
    const shots = [...gallery.children] as HTMLElement[];
    const from = {
        height: row.getBoundingClientRect().height,
        shots: shots.map((shot) => shot.getBoundingClientRect()),
    };

    for (const element of [row, ...shots]) element.getAnimations().forEach((animation) => animation.cancel());
    gallery.scrollLeft = 0;
    change();

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animations = [
        row.animate({ height: [`${from.height}px`, `${row.getBoundingClientRect().height}px`] }, MOTION),
        ...shots.map((shot, index) => {
            const start = from.shots[index];
            const end = shot.getBoundingClientRect();
            const offset = `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${start.width / end.width})`;

            return shot.animate(
                { transform: [offset, 'none'] },
                { ...MOTION, delay: index * STAGGER, fill: 'backwards' },
            );
        }),
    ];

    // The open gallery scrolls sideways, which would clip shots still flying in from the strip above it.
    gallery.style.overflow = 'visible';
    void Promise.all(animations.map((animation) => animation.finished)).then(
        () => gallery.style.removeProperty('overflow'),
        () => undefined,
    );
}

/** Lets a mouse drag the open gallery sideways, as touch and trackpads already can. */
function dragToScroll(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return;

    const gallery = event.currentTarget;
    const start = event.clientX + gallery.scrollLeft;
    const move = (moved: globalThis.PointerEvent) => {
        gallery.scrollLeft = start - moved.clientX;
    };

    gallery.setPointerCapture(event.pointerId);
    gallery.addEventListener('pointermove', move);
    gallery.addEventListener('lostpointercapture', () => gallery.removeEventListener('pointermove', move), {
        once: true,
    });
}
