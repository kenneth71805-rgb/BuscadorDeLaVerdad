import DeadlineList, { type Deadline } from '@/components/deadline-list';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { BookOpenCheck, CalendarClock, Clock3, Users } from 'lucide-react';

type Props = {
    deadlines: Deadline[];
    stats: { published: number; pending: number; scheduled: number; staff: number };
    recentActivity: { id: number; action: string; actor: string; at: string | null }[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Admin dashboard', href: '/admin' }];

export default function Dashboard({ deadlines, stats, recentActivity }: Props) {
    const items = [
        { label: 'Published articles', value: stats.published, icon: BookOpenCheck },
        { label: 'Pending submissions', value: stats.pending, icon: Clock3 },
        { label: 'Scheduled', value: stats.scheduled, icon: CalendarClock },
        { label: 'Active staff', value: stats.staff, icon: Users },
    ] as const;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin dashboard" />
            <div className="flex flex-col gap-7 p-4 sm:p-6 lg:p-8">
                <div>
                    <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Newsroom overview</p>
                    <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Admin dashboard</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
                        A quick view of publishing activity, upcoming work, and recent changes.
                    </p>
                </div>

                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {items.map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="border-border/80 bg-card relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-muted-foreground text-sm font-medium">{label}</dt>
                                <span className="bg-primary/8 text-primary flex size-9 items-center justify-center rounded-xl">
                                    <Icon className="size-[1.1rem]" aria-hidden="true" />
                                </span>
                            </div>
                            <dd className="font-display mt-4 text-4xl leading-none font-semibold tracking-tight">{value}</dd>
                        </div>
                    ))}
                </dl>

                <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <div className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        <DeadlineList deadlines={deadlines} />
                    </div>

                    <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        <div className="mb-3">
                            <p className="text-muted-foreground text-xs font-semibold tracking-[0.13em] uppercase">Audit trail</p>
                            <h2 className="font-display mt-1 text-xl font-semibold">Recent activity</h2>
                        </div>
                        {recentActivity.length === 0 ? (
                            <p className="text-muted-foreground bg-muted/70 rounded-xl px-4 py-6 text-center text-sm">No activity recorded yet.</p>
                        ) : (
                            <ul className="divide-border divide-y text-sm">
                                {recentActivity.map((log) => (
                                    <li key={log.id} className="flex flex-col justify-between gap-1 py-3 first:pt-1 sm:flex-row sm:gap-3">
                                        <span className="leading-relaxed">
                                            <span className="font-semibold">{log.actor}</span>{' '}
                                            <span className="text-muted-foreground">{log.action}</span>
                                        </span>
                                        <span className="text-muted-foreground shrink-0 text-xs">{formatWhen(log.at)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
