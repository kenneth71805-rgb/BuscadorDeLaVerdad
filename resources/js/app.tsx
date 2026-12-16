import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { route as routeFn } from 'ziggy-js';
import { initializeTheme } from './hooks/use-appearance';

declare global {
    const route: typeof routeFn;
    interface Document {
        startViewTransition?: (callback: () => void) => unknown;
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

document.documentElement.classList.add('js');

router.on('before', (event) => {
    if (
        !event.detail.visit.prefetch
        && typeof document !== 'undefined'
        && 'startViewTransition' in document
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        document.startViewTransition(() => undefined);
    }
});

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        if (typeof window !== 'undefined' && !window.history.state?.page) {
            const currentState = window.history.state;
            const state = currentState && typeof currentState === 'object' ? currentState : {};

            window.history.replaceState({ ...state, page: props.initialPage }, '', window.location.href);
        }

        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
