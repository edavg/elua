import { Contact as ContactFooter } from '../welcome/contact';
import { Header } from '../welcome/header';
import { Intro } from '../welcome/hero';
import { PointerTrail } from '../welcome/pointer-trail';

export default function Contact() {
    return (
        <>
            <Intro />
            <PointerTrail />

            <Header />

            <ContactFooter standalone />
        </>
    );
}
