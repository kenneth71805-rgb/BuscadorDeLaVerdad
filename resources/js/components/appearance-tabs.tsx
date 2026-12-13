import { Check, Monitor, Moon, Sun } from 'lucide-react';

import { useAppearance } from '@/hooks/use-appearance';
import type { ThemeMode } from '@/pages/settings/types';

const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
];

const palettes = {
    light: {
        page: 'bg-[#fbf7ee]',
        sidebar: 'bg-[#14532d]',
        card: 'bg-white',
        border: 'border-[#e5dcc8]',
        accent: 'bg-[#a8801f]',
        line: 'bg-[#57534e]/30',
    },
    dark: {
        page: 'bg-[#121b17]',
        sidebar: 'bg-[#0d3820]',
        card: 'bg-[#1a2621]',
        border: 'border-[#314539]',
        accent: 'bg-[#e3b95a]',
        line: 'bg-[#b9c8bf]/40',
    },
} as const;

function ThemePreview({ mode }: { mode: 'light' | 'dark' }) {
    const palette = palettes[mode];

    return (
        <div aria-hidden="true" className={`flex h-16 overflow-hidden rounded-md border ${palette.page} ${palette.border}`}>
            <div className={`w-1/5 shrink-0 ${palette.sidebar}`} />
            <div className="flex-1 space-y-1.5 p-2">
                <div className={`h-1 w-2/3 rounded-full ${palette.line}`} />
                <div className={`h-7 rounded border ${palette.card} ${palette.border}`}>
                    <div className={`ml-2 mt-2 h-1 w-1/3 rounded-full ${palette.accent}`} />
                </div>
            </div>
        </div>
    );
}

export default function AppearanceTabs() {
    const { appearance, updateAppearance } = useAppearance();

    return (
        <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">Color theme</legend>
            <div role="radiogroup" aria-label="Color theme" className="grid gap-3 sm:grid-cols-3">
                {themeOptions.map(({ value, label, icon: Icon }) => {
                    const selected = appearance === value;

                    return (
                        <label key={value} className="min-w-0 cursor-pointer">
                            <input
                                type="radio"
                                name="appearance"
                                value={value}
                                checked={selected}
                                onChange={() => updateAppearance(value)}
                                className="peer sr-only"
                            />
                            <span
                                className={`block rounded-lg border p-3 transition-colors motion-reduce:transition-none peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 ${
                                    selected ? 'border-primary bg-accent/40' : 'border-border hover:bg-accent/30'
                                }`}
                            >
                                {value === 'system' ? (
                                    <span className="flex h-16 overflow-hidden rounded-md border border-border">
                                        <ThemePreview mode="light" />
                                        <ThemePreview mode="dark" />
                                    </span>
                                ) : (
                                    <ThemePreview mode={value} />
                                )}
                                <span className="mt-3 flex min-h-10 items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                                        <Icon aria-hidden="true" className="size-4" />
                                        {label}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={`flex size-5 items-center justify-center rounded-full ${
                                            selected ? 'bg-primary text-primary-foreground' : 'text-transparent'
                                        }`}
                                    >
                                        <Check className="size-3.5" />
                                    </span>
                                </span>
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}
