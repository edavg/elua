import { Link, usePage } from '@inertiajs/react';
import { useEffect, useId, useRef, useState } from 'react';

import { EluaMark } from '../components/elua-mark';
import { Scramble } from '../components/reveal';
import { actions } from './contact';
import { useEntrance } from './hero';

const pages = [
    { label: 'Inicio', href: '/' },
    { label: 'Trabajos', href: '/trabajos' },
    { label: 'Contacto', href: '/contacto' },
];

/** Measured on lamalama: the menu unfolds, and folds back, in 400 ms on this curve. */
const UNFOLD = 'duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none';

/**
 * Fixed bar with the mark, the name of the section being read (which decodes anew on every change) and the menu
 * button. The menu unfolds the bar itself downward over a blurred page.
 */
export function Header() {
    const section = useCurrentSection();
    const { reveal } = useEntrance();
    const [open, setOpen] = useState(false);
    const toggle = useRef<HTMLButtonElement>(null);
    const menu = useId();
    const { url } = usePage();
    const [start, call] = actions;

    useEffect(() => {
        if (!open) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            setOpen(false);
            toggle.current?.focus();
        };
        window.addEventListener('keydown', closeOnEscape);

        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [open]);

    const close = () => setOpen(false);

    return (
        <>
            <div
                aria-hidden
                onClick={close}
                className={`fixed inset-0 z-[35] bg-black/40 backdrop-blur-lg transition-opacity ${UNFOLD} ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            />

            <header
                className="fixed inset-x-0 top-4 z-40 flex animate-fade justify-center px-5 motion-reduce:animate-none"
                style={{ animationDelay: `${reveal}s` }}
            >
                <div className="w-full max-w-[434px] rounded-[4px] bg-cream/8 text-cream backdrop-blur-sm">
                    <div className="grid h-[50px] grid-cols-[1fr_auto_1fr] items-center px-[15px]">
                        <Link href="/" aria-label="Elua, inicio" onClick={close} className="justify-self-start">
                            <EluaMark className="h-[25px] w-[15px]" />
                        </Link>

                        <p className="caption">{section && <Scramble text={`[ ${section} ]`} />}</p>

                        <button
                            ref={toggle}
                            type="button"
                            aria-expanded={open}
                            aria-controls={menu}
                            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                            onClick={() => setOpen(!open)}
                            className="-mr-[7px] flex flex-col gap-[3px] justify-self-end px-[7px] py-3"
                        >
                            {['translate-y-[5px]', '', '-translate-y-[5px]'].map((folded, line) => (
                                <span
                                    key={line}
                                    className={`h-[2px] w-4 bg-current transition-transform ${UNFOLD} ${open ? folded : ''}`}
                                />
                            ))}
                        </button>
                    </div>

                    <div
                        id={menu}
                        inert={!open}
                        className={`grid transition-[grid-template-rows] ${UNFOLD} ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                    >
                        <nav aria-label="Principal" className="overflow-hidden">
                            <ul>
                                {pages.map(({ label, href }) => (
                                    <li key={href} className="border-t border-cream/10">
                                        <Link
                                            href={href}
                                            onClick={close}
                                            aria-current={url === href ? 'page' : undefined}
                                            className="flex h-[50px] items-center px-8 text-base tracking-[-0.02em] transition-opacity hover:opacity-60 aria-[current=page]:text-cream/60"
                                        >
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            <div className="grid grid-cols-2 gap-1.5 border-t border-cream/10 p-[13px]">
                                {[
                                    { ...call, className: 'bg-black text-cream hover:bg-cream hover:text-ink' },
                                    { ...start, className: 'bg-cream text-ink hover:bg-cream/80' },
                                ].map(({ label, href, className }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={close}
                                        className={`flex h-[50px] items-center justify-center rounded-[4px] text-center caption transition-colors ${className}`}
                                    >
                                        {label}
                                        <span className="sr-only">(por WhatsApp, se abre en una pestaña nueva)</span>
                                    </a>
                                ))}
                            </div>
                        </nav>
                    </div>
                </div>
            </header>
        </>
    );
}

/** The `data-section` name of the section crossing the middle of the viewport. */
function useCurrentSection() {
    const [section, setSection] = useState<string | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setSection((entry.target as HTMLElement).dataset.section!);
                }
            },
            { rootMargin: '-50% 0px -50% 0px' },
        );
        document.querySelectorAll('[data-section]').forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, []);

    return section;
}
