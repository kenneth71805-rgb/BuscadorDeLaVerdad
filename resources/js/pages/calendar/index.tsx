import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin } from 'lucide-react';

type Item = { time: string; type: 'event' | 'deadline' | 'publication'; title: string; detail: string; url: string | null };
type Props = { month: string; label: string; prev: string; next: string; days: { date: string; label: string; items: Item[] }[] };

const kinds: Record<Item['type'], string> = { event: 'Event', deadline: 'Deadline', publication: 'Publication' };
const kindStyles: Record<Item['type'], string> = {
    event: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    deadline: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    publication: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
};

export default function Calendar({ label, prev, next, days }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Editorial calendar', href: '/calendar' }]}>
            <Head title="Editorial calendar" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--calendar flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/8 text-primary flex size-11 items-center justify-center rounded-xl">
                            <CalendarDays className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Newsroom planning</p>
                            <h1 className="mt-1">Editorial calendar</h1>
                        </div>
                    </div>
                    <nav aria-label="Month" className="border-border/80 bg-card flex items-center gap-1 rounded-xl border p-1 shadow-sm">
                        <Link
                            href={`/calendar?month=${prev}`}
                            aria-label="Previous month"
                            className="text-foreground hover:bg-accent inline-flex size-9 items-center justify-center rounded-lg"
                        >
                            <ArrowLeft className="size-4" aria-hidden="true" />
                        </Link>
                        <Link href="/calendar" className="text-primary hover:bg-accent rounded-lg px-3 py-2 text-xs font-semibold">
                            This month
                        </Link>
                        <Link
                            href={`/calendar?month=${next}`}
                            aria-label="Next month"
                            className="text-foreground hover:bg-accent inline-flex size-9 items-center justify-center rounded-lg"
                        >
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                    </nav>
                </div>
                <p className="text-muted-foreground -mt-2 text-sm">
                    {label} <span aria-hidden="true">·</span> Events, assignment deadlines and scheduled publications you can access.
                </p>

                {days.length === 0 ? (
                    <div className="border-border/80 bg-card rounded-2xl border px-6 py-12 text-center shadow-sm">
                        <span className="bg-muted text-muted-foreground mx-auto flex size-12 items-center justify-center rounded-2xl">
                            <CalendarDays className="size-5" aria-hidden="true" />
                        </span>
                        <h2 className="font-display mt-4 text-xl font-semibold">A clear month ahead</h2>
                        <p className="text-muted-foreground mt-1 text-sm">Nothing is scheduled for {label} yet.</p>
                        <div className="mt-5 flex flex-wrap justify-center gap-2">
                            <Link
                                href="/assignments/create"
                                className="bg-primary text-primary-foreground rounded-lg px-4 py-2 text-sm font-semibold"
                            >
                                Create assignment
                            </Link>
                        </div>
                    </div>
                ) : (
                    <ol className="grid gap-3">
                        {days.map((d) => (
                            <li
                                key={d.date}
                                className="border-border/80 bg-card grid gap-3 rounded-2xl border p-4 shadow-sm sm:grid-cols-[12rem_1fr] sm:p-5"
                            >
                                <div className="flex items-start gap-3 sm:flex-col sm:gap-1">
                                    <span className="bg-primary/8 text-primary mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl sm:hidden">
                                        <CalendarDays className="size-4" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{d.date}</p>
                                        <h2 className="font-display mt-1 text-lg font-semibold">{d.label}</h2>
                                        <p className="text-muted-foreground mt-1 text-xs">
                                            {d.items.length} {d.items.length === 1 ? 'item' : 'items'}
                                        </p>
                                    </div>
                                </div>
                                <ul className="divide-border grid gap-2 sm:divide-y">
                                    {d.items.map((i, idx) => (
                                        <li
                                            key={idx}
                                            className="bg-muted/40 flex flex-wrap items-start gap-3 rounded-xl p-3 sm:bg-transparent sm:py-3 sm:first:pt-0 sm:last:pb-0"
                                        >
                                            <span className="text-muted-foreground flex min-w-20 items-center gap-1.5 pt-0.5 text-xs">
                                                <Clock3 className="size-3.5" aria-hidden="true" />
                                                {i.time}
                                            </span>
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase ${kindStyles[i.type]}`}
                                            >
                                                {kinds[i.type]}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                {i.url ? (
                                                    <Link href={i.url} className="font-semibold hover:underline">
                                                        {i.title}
                                                    </Link>
                                                ) : (
                                                    <span className="font-medium">{i.title}</span>
                                                )}
                                                {i.detail && (
                                                    <span className="text-muted-foreground mt-1 flex items-center gap-1 text-xs">
                                                        <MapPin className="size-3" aria-hidden="true" />
                                                        {i.detail}
                                                    </span>
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                )}
            </div>
        </AppLayout>
    );
}
