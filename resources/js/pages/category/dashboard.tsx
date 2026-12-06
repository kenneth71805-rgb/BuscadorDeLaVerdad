import DeadlineList, { type Deadline } from '@/components/deadline-list';
import AppLayout from '@/layouts/app-layout';
import { formatWhen, statusLabels } from '@/lib/status';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, BookOpenCheck, CircleCheck, Clock3, FilePenLine, Send } from 'lucide-react';

type Props = {
    deadlines: Deadline[];
    categories: { id: number; name: string }[];
    byStatus: Record<string, number>;
    needsAttention: { id: number; title: string; category: string; status: string; updated_at: string | null }[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'My sections', href: '/category' }];

export default function Dashboard({ deadlines, categories, byStatus, needsAttention }: Props) {
    const focus = ['draft', 'submitted', 'revision_requested', 'approved', 'published'];
    const icons = [FilePenLine, Send, Clock3, CircleCheck, BookOpenCheck];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="My sections" />
            <div className="flex flex-col gap-6 p-4">
                <div className="workspace-page-header workspace-page-header--section-desk">
                    <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Your newsroom</p>
                    <h1 className="mt-1">My sections</h1>
                    {categories.length === 0 ? (
                        <p className="text-muted-foreground mt-2 text-sm">You have not been assigned to a section yet. Please ask an Admin.</p>
                    ) : (
                        <p className="text-muted-foreground mt-2 text-sm">Your sections: {categories.map((c) => c.name).join(', ')}</p>
                    )}
                </div>

                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {focus.map((s, index) => {
                        const Icon = icons[index];
                        return (
                            <div key={s} data-tone={s} className="workspace-stat border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                                <dt className="text-muted-foreground flex items-center justify-between gap-2 text-xs font-medium">
                                    {statusLabels[s]}
                                    <span className="bg-primary/8 text-primary flex size-8 items-center justify-center rounded-lg">
                                        <Icon className="size-4" aria-hidden="true" />
                                    </span>
                                </dt>
                                <dd className="font-display mt-3 text-3xl font-semibold">{byStatus[s] ?? 0}</dd>
                            </div>
                        );
                    })}
                </dl>

                <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                    <div className="mb-3">
                        <p className="text-muted-foreground text-xs font-semibold tracking-[0.13em] uppercase">Your next steps</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">Drafts and revision requests</h2>
                    </div>
                    {needsAttention.length === 0 ? (
                        <p className="text-muted-foreground bg-muted/70 rounded-xl px-4 py-6 text-center text-sm">Nothing needs your attention.</p>
                    ) : (
                        <ul className="divide-y text-sm">
                            {needsAttention.map((a) => (
                                <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2">
                                    <span>
                                        <Link href={`/articles/${a.id}`} className="font-semibold hover:underline">
                                            {a.title}
                                            <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden="true" />
                                        </Link>
                                        <span className="text-muted-foreground">
                                            {' '}
                                            · {a.category} · {statusLabels[a.status]}
                                        </span>
                                    </span>
                                    <span className="text-muted-foreground">{formatWhen(a.updated_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <DeadlineList deadlines={deadlines} />
            </div>
        </AppLayout>
    );
}
