import { Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import { EluaMark } from '../components/elua-mark';
import { Scramble } from '../components/reveal';
import { REVEAL } from './hero';

/** Fixed bar with the mark and the name of the section being read, which decodes anew on every change. */
export function Header() {
    const section = useCurrentSection();

    return (
        <header
            className="fixed inset-x-0 top-4 z-40 flex animate-fade justify-center px-5 motion-reduce:animate-none"
            style={{ animationDelay: `${REVEAL}s` }}
        >
            <div className="flex h-[50px] w-full max-w-[434px] items-center justify-between rounded-[4px] bg-cream/8 px-[15px] text-cream backdrop-blur-sm">
                <Link href="/" aria-label="Elua, inicio">
                    <EluaMark className="h-[25px] w-[15px]" />
                </Link>

                {section && (
                    <p className="caption">
                        <Scramble text={`[ ${section} ]`} />
                    </p>
                )}
            </div>
        </header>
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
