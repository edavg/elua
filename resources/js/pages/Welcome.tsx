import { Contact } from '../welcome/contact';
import { Culture } from '../welcome/culture';
import { Header } from '../welcome/header';
import { Hero, Intro } from '../welcome/hero';
import { PointerTrail } from '../welcome/pointer-trail';
import { Services } from '../welcome/services';
import { Work } from '../welcome/work';

export default function Welcome() {
    return (
        <>
            <Intro />
            <PointerTrail />

            <Header />

            <main className="text-cream">
                <Hero />
                <Work />
                <Services />
                <Culture />
            </main>

            <Contact />
        </>
    );
}
