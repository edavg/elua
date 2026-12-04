import portrait from '../../images/portrait.webp';
import { Reveal, Scramble, useInView } from '../components/reveal';
import { Clock } from './hero';

const PHONE = { label: '+595 981 233 153', number: '595981233153' };

const PITCH = 'Escribime y charlemos tu proyecto, sin compromiso. Lo vamos a hacer simple.';

const whatsapp = (text: string) => `https://wa.me/${PHONE.number}?text=${encodeURIComponent(text)}`;

const actions = [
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
    { label: 'Instagram', href: 'https://www.instagram.com/eduardo_villamayor/' },
    {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/eduardo-villamayor-3088291a2/',
    },
];

export function Contact() {
    const [footer, inView] = useInView<HTMLElement>();

    return (
        <footer
            ref={footer}
            data-section="Contacto"
            aria-labelledby="contact-title"
            className="relative flex min-h-svh flex-col bg-ink pt-[7.5rem] text-cream lg:pt-[14.75rem]"
        >
            <div className="grid grid-cols-6 gap-x-5 px-5 pb-24 lg:grid-cols-12 lg:px-10 lg:pb-[9.75rem]">
                <h2
                    id="contact-title"
                    className="col-span-6 text-[clamp(2.625rem,7vw,4rem)] leading-[0.85] font-bold tracking-[-0.02em] uppercase lg:text-[clamp(3rem,5.6vw,7rem)] lg:leading-[0.8]"
                >
                    <Reveal text="Contame tu idea." play={inView} />
                </h2>

                <a
                    href={`tel:+${PHONE.number}`}
                    className="col-span-6 mt-6 flex h-[50px] w-max items-center gap-5 rounded-[4px] bg-cream/8 pr-8 pl-[11px] caption backdrop-blur-sm transition-colors hover:bg-cream hover:text-ink lg:row-start-2 lg:mt-12 lg:self-start"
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
            </div>

            <div className="mx-5 mt-auto grid grid-cols-6 gap-x-5 gap-y-1 border-t border-cream/60 pt-4 pb-6 caption lg:mx-10 lg:grid-cols-12">
                <span className="col-span-3 lg:col-span-2">© {new Date().getFullYear()} Elua</span>
                <span className="col-span-3 lg:col-span-2">Luque, Central — Paraguay</span>
                <Clock />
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
            </div>
        </footer>
    );
}

function Arrow() {
    return (
        <svg aria-hidden viewBox="0 0 8 8" fill="none" stroke="currentColor" className="size-2">
            <path d="M1 7 7 1M2.5 1H7v4.5" />
        </svg>
    );
}
