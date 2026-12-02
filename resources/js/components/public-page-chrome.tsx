import { type LucideIcon } from 'lucide-react';
import { type ReactNode } from 'react';

export function PublicPageIntro({
    eyebrow,
    title,
    description,
    icon: Icon,
}: {
    eyebrow: string;
    title: string;
    description: string;
    icon: LucideIcon;
}) {
    return (
        <section className="border-paper-edge relative isolate overflow-hidden rounded-3xl border bg-gradient-to-br from-white via-white to-[#f0eadc] px-6 py-7 shadow-[0_24px_70px_-48px_rgba(22,72,44,0.35)] sm:px-9 sm:py-9 lg:px-12 lg:py-10">
            <div
                aria-hidden="true"
                className="border-brass/15 absolute -top-20 -right-14 -z-10 size-64 rounded-full border-[24px] sm:size-72 sm:border-[32px]"
            />
            <div aria-hidden="true" className="bg-forest/[0.04] absolute -right-8 -bottom-16 -z-10 size-52 rounded-full blur-2xl" />
            <Icon
                aria-hidden="true"
                className="text-forest/[0.035] pointer-events-none absolute top-1/2 right-8 hidden size-64 -translate-y-1/2 rotate-12 lg:block"
            />
            <div className="relative max-w-3xl">
                <p className="text-brass-text flex items-center gap-3 font-sans text-[0.65rem] font-semibold tracking-[0.16em] uppercase sm:text-xs">
                    <span className="bg-forest flex size-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
                        <Icon aria-hidden="true" className="size-4" />
                    </span>
                    <span aria-hidden="true" className="bg-brass/70 h-px w-6 shrink-0" />
                    {eyebrow}
                </p>
                <h1 className="font-display text-forest mt-4 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem]">
                    {title}
                </h1>
                <span aria-hidden="true" className="bg-brass mt-5 block h-1 w-16 rounded-full" />
                <p className="text-ink-soft mt-5 max-w-2xl text-base leading-7 sm:text-lg">{description}</p>
            </div>
        </section>
    );
}

export function PublicEmptyState({
    icon: Icon,
    title,
    description,
    action,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
}) {
    return (
        <section className="border-paper-edge mt-8 rounded-2xl border bg-white/75 px-6 py-12 text-center shadow-sm sm:px-10">
            <span className="bg-paper-edge text-forest mx-auto flex size-12 items-center justify-center rounded-2xl">
                <Icon aria-hidden="true" className="size-5" />
            </span>
            <h2 className="font-display text-ink mt-4 text-xl font-semibold">{title}</h2>
            <p className="text-ink-soft mx-auto mt-2 max-w-xl text-sm leading-6">{description}</p>
            {action && <div className="mt-5">{action}</div>}
        </section>
    );
}
