import 'lenis/dist/lenis.css';
import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';
import Lenis from 'lenis';
import type { ComponentType } from 'react';

import { coverBeforeShowing } from './page-transition';

const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');

void createInertiaApp({
    serverHead: true,
    progress: {
        color: '#F9F4EB',
    },
    // Holding the page back until the transition covers the screen is what keeps the swap out of sight.
    resolve: async (name, page) => {
        const load = pages[`./pages/${name}.tsx`];
        if (!load) throw new Error(`Page not found: ${name}`);

        const [module] = await Promise.all([load(), coverBeforeShowing(page?.url)]);

        return module.default;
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
