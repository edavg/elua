import 'lenis/dist/lenis.css';
import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import Lenis from 'lenis';

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F9F4EB',
    },
});

// Lenis itself falls back to instant scrolling when the visitor prefers reduced motion.
if (typeof window !== 'undefined') {
    new Lenis({ autoRaf: true });
}

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
