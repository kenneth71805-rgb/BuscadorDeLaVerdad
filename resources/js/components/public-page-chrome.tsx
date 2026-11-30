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
        <section className="border-paper-edge border-b-2 pb-6 sm:pb-7">
            <p className="text-brass-text flex items-center gap-2 font-sans text-[0.65rem] font-semibold tracking-[0.16em] uppercase sm:text-xs">
                <Icon aria-hidden="true" className="size-4" />
                {eyebrow}
            </p>
            <h1 className="font-display text-forest mt-3 text-4xl leading-tight font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem]">
                {title}
            </h1>
            <span aria-hidden="true" className="bg-brass mt-4 block h-0.5 w-12" />
            <p className="text-ink-soft mt-4 max-w-2xl text-base leading-7 sm:text-lg">{description}</p>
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
