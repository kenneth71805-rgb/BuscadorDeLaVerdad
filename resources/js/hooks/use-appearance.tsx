import { useState } from 'react';
import type { ThemeMode } from '@/pages/settings/types';

export type Appearance = ThemeMode;

const mediaQuery = typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)');

function getAppearance(): Appearance {
    if (typeof window === 'undefined') {
        return 'system';
    }

    const savedAppearance = window.localStorage.getItem('appearance');

    return savedAppearance === 'light' || savedAppearance === 'dark' || savedAppearance === 'system' ? savedAppearance : 'system';
}

const applyTheme = (appearance: Appearance) => {
    if (typeof document === 'undefined') {
        return;
    }

    const isDark = appearance === 'dark' || (appearance === 'system' && Boolean(mediaQuery?.matches));

    document.documentElement.classList.toggle('dark', isDark);
};

const handleSystemThemeChange = () => {
    applyTheme(getAppearance());
};

export function initializeTheme() {
    applyTheme(getAppearance());
    mediaQuery?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>(getAppearance);

    const updateAppearance = (mode: Appearance) => {
        setAppearance(mode);
        window.localStorage.setItem('appearance', mode);
        applyTheme(mode);
    };

    return { appearance, updateAppearance };
}
