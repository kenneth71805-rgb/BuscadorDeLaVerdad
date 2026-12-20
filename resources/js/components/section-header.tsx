import Reveal from '@/components/reveal';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

type SectionHeaderProps = {
    id: string;
    number?: string;
    eyebrow: string;
    title: string;
    actionHref: string;
    actionLabel: string;
    dark?: boolean;
};

export default function SectionHeader({ id, number, eyebrow, title, actionHref, actionLabel, dark = false }: SectionHeaderProps) {
    return (
        <Reveal className="mb-8 flex items-end justify-between gap-4 border-t border-current/30 pt-5">
            <div className="flex items-end gap-3">
                {number && (
                    <span aria-hidden="true" className={`font-display text-2xl leading-none ${dark ? 'text-gold' : 'text-brass-text'}`}>
                        {number}
                    </span>
                )}
                <div>
                    <p className={`font-sans text-xs font-semibold tracking-[0.16em] uppercase ${dark ? 'text-gold' : 'text-brass-text'}`}>{eyebrow}</p>
                    <h2 id={id} className={`font-display mt-1 text-[clamp(1.875rem,4vw,2.5rem)] leading-tight ${dark ? 'text-white' : 'text-forest'}`}>
                        {title}
                    </h2>
                </div>
            </div>
            <Link
                href={actionHref}
                className={`group relative inline-flex min-h-11 shrink-0 items-center gap-2 font-sans text-sm font-semibold ${dark ? 'text-white' : 'text-forest'}`}
            >
                {actionLabel}
                <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
        </Reveal>
    );
}
