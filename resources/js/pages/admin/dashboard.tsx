import DeadlineList, { type Deadline } from '@/components/deadline-list';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, BookOpenCheck, CalendarClock, Clock3, Users } from 'lucide-react';

type Props = {
    deadlines: Deadline[];
    stats: { published: number; pending: number; scheduled: number; staff: number };
    recentActivity: { id: number; action: string; actor: string; at: string | null }[];
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Admin dashboard', href: '/admin' }];

export default function Dashboard({ deadlines, stats, recentActivity }: Props) {
    const { auth } = usePage<SharedData>().props;
    const today = new Date();
    const dateLabel = new Intl.DateTimeFormat('en-PH', { weekday: 'long', month: 'long', day: 'numeric' }).format(today);
    const items = [
        {
            label: 'Published articles',
            value: stats.published,
            detail: 'Stories live on the site',
            icon: BookOpenCheck,
            href: '/articles?status=published',
            tone: 'published',
        },
        {
            label: 'Pending submissions',
            value: stats.pending,
            detail: 'Stories in the review workflow',
            icon: Clock3,
            href: '/articles?status=pending',
            tone: 'pending',
        },
        {
            label: 'Scheduled publications',
            value: stats.scheduled,
            detail: 'Stories set to publish',
            icon: CalendarClock,
            href: '/articles?status=scheduled',
            tone: 'scheduled',
        },
        {
            label: 'Active editorial staff',
            value: stats.staff,
            detail: 'Accounts with newsroom access',
            icon: Users,
            href: '/admin/staff',
            tone: 'staff',
        },
    ] as const;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Admin dashboard" />
            <div className="flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <section className="workspace-hero border-border/80 bg-card relative overflow-hidden rounded-2xl border shadow-sm">
                    <div className="bg-primary absolute inset-y-0 left-0 w-1" aria-hidden="true" />
                    <div className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between">
                        <div className="min-w-0">
                            <p className="text-primary text-xs font-bold tracking-[0.15em] uppercase">Newsroom overview</p>
                            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, {auth.user.name}.</h1>
                            <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
                                Manage publishing activity, keep an eye on upcoming deadlines, and stay current with newsroom operations.
                            </p>
                        </div>
                        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                            <time dateTime={today.toISOString()} className="text-muted-foreground inline-flex items-center gap-2 text-sm font-medium">
                                <CalendarClock className="text-primary size-4" aria-hidden="true" />
                                {dateLabel}
                            </time>
                            <div className="flex flex-wrap gap-2">
                                <Button asChild size="sm">
                                    <Link href="/articles">
                                        Open articles <ArrowUpRight aria-hidden="true" />
                                    </Link>
                                </Button>
                                <Button asChild size="sm" variant="outline">
                                    <Link href="/assignments">Assignments</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <section aria-label="Publication statistics">
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {items.map(({ label, value, detail, icon: Icon, href, tone }) => (
                            <div
                                key={label}
                                data-tone={tone}
                                className="workspace-stat border-border/80 bg-card group hover:border-primary/35 rounded-2xl border p-4 shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <dt className="text-muted-foreground text-sm font-semibold">{label}</dt>
                                    <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                                        <Icon className="size-[1.15rem]" aria-hidden="true" />
                                    </span>
                                </div>
                                <dd className="font-display mt-4 text-4xl leading-none font-semibold tracking-tight tabular-nums">{value}</dd>
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-muted-foreground text-xs leading-relaxed">{detail}</p>
                                    <Link
                                        href={href}
                                        className="text-primary inline-flex shrink-0 items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
                                    >
                                        View <ArrowUpRight className="size-3.5" aria-hidden="true" />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </dl>
                </section>

                <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_0.8fr]">
                    <section className="border-border/80 bg-card min-w-0 rounded-2xl border p-5 shadow-sm sm:p-6">
                        <DeadlineList deadlines={deadlines} />
                    </section>

                    <section
                        aria-labelledby="recent-activity-heading"
                        className="border-border/80 bg-card min-w-0 rounded-2xl border p-5 shadow-sm sm:p-6"
                    >
                        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-muted-foreground text-xs font-bold tracking-[0.13em] uppercase">Audit trail</p>
                                <h2 id="recent-activity-heading" className="font-display mt-1 text-xl font-semibold">
                                    Recent activity
                                </h2>
                            </div>
                            <Link
                                href="/admin/audit"
                                className="text-primary inline-flex items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
                            >
                                Full audit log <ArrowUpRight className="size-3.5" aria-hidden="true" />
                            </Link>
                        </div>
                        {recentActivity.length === 0 ? (
                            <p className="text-muted-foreground bg-muted/70 rounded-xl px-4 py-7 text-center text-sm">No activity recorded yet.</p>
                        ) : (
                            <ul className="divide-border divide-y text-sm">
                                {recentActivity.map((log) => (
                                    <li key={log.id} className="flex min-w-0 flex-col justify-between gap-1.5 py-3 first:pt-1 sm:flex-row sm:gap-3">
                                        <span className="min-w-0 leading-relaxed">
                                            <span className="font-semibold">{log.actor}</span>{' '}
                                            <span className="text-muted-foreground">
                                                {log.action
                                                    .split(/[._-]+/)
                                                    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                                    .join(' ')}
                                            </span>
                                        </span>
                                        <time dateTime={log.at ?? undefined} className="text-muted-foreground shrink-0 text-xs">
                                            {formatWhen(log.at)}
                                        </time>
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
