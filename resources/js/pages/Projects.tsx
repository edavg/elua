import { Contact } from '../welcome/contact';
import { Header } from '../welcome/header';
import { Intro, TitleHero } from '../welcome/hero';
import { PointerTrail } from '../welcome/pointer-trail';
import { ProjectList } from '../welcome/work';

export default function Projects() {
    return (
        <>
            <Intro />
            <PointerTrail />

            <Header />

            <main className="text-cream">
                <TitleHero title="Mis proyectos" section="Trabajos" />

                <section
                    data-section="Trabajos"
                    aria-label="Proyectos"
                    className="relative bg-ink pt-16 pb-40 lg:pt-24 lg:pb-56"
                >
                    <ProjectList />
                </section>
            </main>

            <Contact />
        </>
    );
}
