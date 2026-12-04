import portrait from '../../images/portrait.webp';
import installation from '../../videos/contacto.mp4';
import { Reveal, Scramble, useInView } from '../components/reveal';
import { Clock, useEntrance, useRevealed } from './hero';
import { PortraitBackdrop } from './portrait-backdrop';

/** The user's silhouette on an installation's thermal screen, looping forth and back so it never cuts. */
const VIDEO = { src: installation, face: 0.45, video: true };

const PHONE = { label: '+595 981 233 153', number: '595981233153' };

const PITCH = 'Escribime y charlemos tu proyecto, sin compromiso. Lo vamos a hacer simple.';

const whatsapp = (text: string) => `https://wa.me/${PHONE.number}?text=${encodeURIComponent(text)}`;

export const actions = [
    {
        label: 'Empezar un proyecto',
        href: whatsapp('Hola, quiero empezar un proyecto.'),
    },
    {
        label: 'Agendar una llamada',
        href: whatsapp('Hola, ¿podemos agendar una llamada?'),
    },
];

const socials = [
    { label: 'Instagram', handle: '@eduardo_villamayor', href: 'https://www.instagram.com/eduardo_villamayor/' },
    {
        label: 'LinkedIn',
        handle: 'Eduardo Villamayor',
        href: 'https://www.linkedin.com/in/eduardo-villamayor-3088291a2/',
    },
];

/**
 * The page's footer. `standalone` makes it the contact page's main content instead, with the portrait rising in
 * behind it as the page arrives and the socials as large rows of their own, rather than small links in the bottom bar.
 */
export function Contact({ standalone = false }: { standalone?: boolean }) {
    const [footer, footerInView] = useInView<HTMLElement>();
    const revealed = useRevealed();
    const inView = footerInView && revealed;
    const { scene } = useEntrance();
    const Root = standalone ? 'main' : 'footer';
    const Heading = standalone ? 'h1' : 'h2';

    return (
        <Root
            ref={footer}
            data-section="Contacto"
            aria-labelledby="contact-title"
            className={`relative isolate flex min-h-svh flex-col bg-ink pt-[7.5rem] text-cream ${standalone ? 'lg:pt-40 [clip-path:inset(0)]' : 'lg:pt-[14.75rem]'}`}
        >
            {standalone && <PortraitBackdrop section={footer} media={VIDEO} arriveAfter={scene} />}

            <div
                className={`grid grid-cols-6 gap-x-5 px-5 pb-24 lg:grid-cols-12 lg:px-10 ${standalone ? 'lg:pb-24' : 'lg:pb-[9.75rem]'}`}
            >
                <Heading
                    id="contact-title"
                    className="col-span-6 text-[clamp(2.625rem,7vw,4rem)] leading-[0.85] font-bold tracking-[-0.02em] uppercase lg:text-[clamp(3rem,5.6vw,7rem)] lg:leading-[0.8]"
                >
                    <Reveal text="Contame tu idea." play={inView} />
                </Heading>

                <a
                    href={`tel:+${PHONE.number}`}
                    className="col-span-6 mt-6 flex h-[50px] w-max items-center gap-5 rounded-[4px] bg-cream/8 pr-8 pl-[11px] caption backdrop-blur-sm transition-colors hover:bg-cream hover:text-ink lg:col-start-1 lg:row-start-2 lg:mt-12 lg:self-start"
                >
                    <span
                        aria-hidden
                        className="size-[30px] rounded-[2px] bg-[length:250%] grayscale"
                        style={{
                            backgroundImage: `url(${portrait})`,
                            backgroundPosition: '49% 52%',
                        }}
                    />
                    <span className="sr-only">Llamar al</span>
                    <Scramble text={PHONE.label} play={inView} />
                </a>

                <p className="col-span-6 mt-16 caption lg:col-span-5 lg:col-start-7 lg:row-start-1 lg:mt-0 lg:self-end">
                    <Scramble text="[ Hablemos ]" play={inView} />
                </p>

                <div className="col-span-6 lg:col-span-5 lg:col-start-7 lg:row-start-2">
                    <p className="mt-7 text-xl leading-[1.2] tracking-[-0.02em] text-pretty lg:mt-12 lg:max-w-[27rem]">
                        <Reveal text={PITCH} delay={0.3} stagger={0.02} play={inView} />
                    </p>

                    <ul className="mt-10 flex flex-wrap gap-1.5 lg:mt-12">
                        {actions.map(({ label, href }) => (
                            <li key={label}>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex h-[50px] items-center gap-2.5 rounded-[4px] border border-cream/20 px-4 caption transition-colors hover:bg-cream hover:text-ink"
                                >
                                    <Scramble text={label} play={inView} />
                                    <Arrow />
                                    <span className="sr-only">(por WhatsApp, se abre en una pestaña nueva)</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {standalone && (
                    <div className="col-span-6 mt-20 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-40 lg:self-start">
                        <h2 className="caption">
                            <Scramble text="[ Seguime ]" play={inView} />
                        </h2>

                        <ul className="mt-6 border-b border-cream/20">
                            {socials.map(({ label, handle, href }) => (
                                <li key={label} className="border-t border-cream/20">
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group flex h-16 items-center justify-between gap-5 lg:h-20"
                                    >
                                        <span className="text-[2rem] leading-none font-bold tracking-[-0.02em] uppercase transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-3 motion-reduce:transition-none lg:text-[clamp(2rem,2.8vw,3rem)]">
                                            <Reveal text={label} delay={0.2} play={inView} />
                                        </span>
                                        <span className="flex items-center gap-2.5 caption text-cream/60 transition-colors group-hover:text-cream">
                                            <Scramble text={handle} play={inView} />
                                            <Arrow />
                                        </span>
                                        <span className="sr-only">(se abre en una pestaña nueva)</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            <div className="mx-5 mt-auto grid grid-cols-6 gap-x-5 gap-y-1 border-t border-cream/60 pt-4 pb-6 caption lg:mx-10 lg:grid-cols-12">
                <span className="col-span-3 lg:col-span-2">© {new Date().getFullYear()} Elua</span>
                <span className="col-span-3 lg:col-span-2">Luque, Central — Paraguay</span>
                <Clock />
                {!standalone && (
                    <div className="col-span-6 flex gap-x-10 lg:col-span-4 lg:col-start-9 lg:justify-end">
                        <span className="text-cream/60">Seguime</span>
                        <ul className="flex gap-x-10">
                            {socials.map(({ label, href }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center gap-1.5 transition-opacity hover:opacity-60"
                                    >
                                        {label}
                                        <Arrow />
                                        <span className="sr-only">(se abre en una pestaña nueva)</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </Root>
    );
}

function Arrow() {
    return (
        <svg aria-hidden viewBox="0 0 8 8" fill="none" stroke="currentColor" className="size-2">
            <path d="M1 7 7 1M2.5 1H7v4.5" />
        </svg>
    );
}
