import { type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export default function WorkspacePageHeading({
    eyebrow,
    title,
    description,
    icon: Icon,
    action,
    compact = false,
}: {
    eyebrow: string;
    title: string;
    description: string;
    icon: LucideIcon;
    action?: ReactNode;
    compact?: boolean;
}) {
    return (
        <section
            className={`workspace-page-header workspace-page-header--media flex flex-wrap items-start gap-3 ${
                compact ? 'workspace-page-header--compact' : ''
            }`}
        >
            <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">{eyebrow}</p>
                <h1 className="mt-1">{title}</h1>
                <p className="text-muted-foreground mt-2 text-sm">{description}</p>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </section>
    );
}
