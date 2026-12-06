import { type LucideIcon } from 'lucide-react';

export default function WorkspacePageHeading({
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
        <section className="workspace-page-header workspace-page-header--media flex items-start gap-3">
            <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
                <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">{eyebrow}</p>
                <h1 className="mt-1">{title}</h1>
                <p className="text-muted-foreground mt-2 text-sm">{description}</p>
            </div>
        </section>
    );
}
