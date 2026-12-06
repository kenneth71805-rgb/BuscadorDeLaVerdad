import DeadlineList, { type Deadline } from '@/components/deadline-list';
import AppLayout from '@/layouts/app-layout';
import { formatWhen, statusLabels } from '@/lib/status';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, CircleCheck, FileClock, FilePenLine, Send } from 'lucide-react';

type Props = {
    corrections: { id: number; title: string; at: string | null }[];
    deadlines: Deadline[];
    byStatus: Record<string, number>;
    queue: { id: number; title: string; category: string; author: string; status: string; updated_at: string | null }[];
    byCategory: { id: number; name: string; pending: number }[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Editorial desk', href: '/editor' }];

export default function Dashboard({ corrections, deadlines, byStatus, queue, byCategory }: Props) {
    const focus = ['in_review', 'category_approved', 'revision_requested', 'approved', 'scheduled'];
    const icons = [FileClock, Send, FilePenLine, CircleCheck, CircleCheck];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editorial desk" />
            <div className="flex flex-col gap-6 p-4">
                <div className="workspace-page-header workspace-page-header--editorial-desk">
                    <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Editorial operations</p>
                    <h1 className="mt-1">Editorial desk</h1>
                    <p className="text-muted-foreground mt-2 text-sm">Review the queue, manage deadlines, and keep each story moving.</p>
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
                        <p className="text-muted-foreground text-xs font-semibold tracking-[0.13em] uppercase">Needs a decision</p>
                        <h2 className="font-display mt-1 text-xl font-semibold">
                            Review queue <span className="text-muted-foreground text-sm font-normal">(oldest first)</span>
                        </h2>
                    </div>
                    {queue.length === 0 ? (
                        <p className="text-muted-foreground bg-muted/70 rounded-xl px-4 py-6 text-center text-sm">
                            Nothing is waiting for your decision.
                        </p>
                    ) : (
                        <ul className="divide-y text-sm">
                            {queue.map((a) => (
                                <li key={a.id} className="flex flex-wrap justify-between gap-2 py-2">
                                    <span>
                                        <Link href={`/articles/${a.id}`} className="font-semibold hover:underline">
                                            {a.title}
                                            <ArrowUpRight className="ml-1 inline size-3.5" aria-hidden="true" />
                                        </Link>
                                        <span className="text-muted-foreground">
                                            {' '}
                                            · {a.category} · {a.author} · {statusLabels[a.status]}
                                        </span>
                                    </span>
                                    <span className="text-muted-foreground">{formatWhen(a.updated_at)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <DeadlineList deadlines={deadlines} />

                {corrections.length > 0 && (
                    <section aria-labelledby="corr-h" className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        <h2 id="corr-h" className="font-display mb-3 text-xl font-semibold">
                            Corrections waiting for your decision
                        </h2>
                        <ul className="divide-y text-sm">
                            {corrections.map((c) => (
                                <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
                                    <Link href={`/corrections/${c.id}`} className="font-medium hover:underline">
                                        {c.title}
                                    </Link>
                                    <span className="text-muted-foreground">{formatWhen(c.at)}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                    <h2 className="font-display mb-3 text-xl font-semibold">Pending by section</h2>
                    <ul className="divide-y text-sm">
                        {byCategory.map((c) => (
                            <li key={c.id} className="flex justify-between py-2">
                                <span>{c.name}</span>
                                <span className="font-medium">{c.pending}</span>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </AppLayout>
    );
}
