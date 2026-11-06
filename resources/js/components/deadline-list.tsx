import { formatWhen } from '@/lib/status';
import { Link } from '@inertiajs/react';
import { ArrowUpRight, CalendarClock } from 'lucide-react';

export type Deadline = { id: number; title: string; category: string; assignee: string; due_at: string; overdue: boolean; url: string };

export default function DeadlineList({ deadlines }: { deadlines: Deadline[] }) {
    return (
        <section aria-labelledby="deadlines-h">
            <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="bg-primary/8 text-primary flex size-10 items-center justify-center rounded-xl">
                        <CalendarClock className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-[0.13em] uppercase">Stay on track</p>
                        <h2 id="deadlines-h" className="font-display mt-0.5 text-xl font-semibold">
                            Upcoming deadlines
                        </h2>
                    </div>
                </div>
                <Link
                    href="/assignments"
                    className="text-primary hover:bg-accent inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors"
                >
                    All assignments <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
            </div>
            {deadlines.length === 0 ? (
                <p className="text-muted-foreground bg-muted/70 rounded-xl px-4 py-6 text-center text-sm">No open assignments.</p>
            ) : (
                <ul className="divide-border divide-y text-sm">
                    {deadlines.map((d) => (
                        <li key={d.id} className="flex flex-col justify-between gap-2 py-4 first:pt-1 sm:flex-row sm:items-center">
                            <span className="min-w-0">
                                <Link
                                    href={d.url}
                                    className="decoration-primary/30 hover:text-primary font-semibold underline-offset-4 hover:underline"
                                >
                                    {d.title}
                                </Link>
                                <span className="text-muted-foreground mt-1 block text-xs">
                                    {d.category} <span aria-hidden="true">·</span> {d.assignee}
                                </span>
                            </span>
                            <span
                                className={
                                    d.overdue
                                        ? 'w-fit rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700'
                                        : 'text-muted-foreground bg-muted w-fit rounded-full px-3 py-1.5 text-xs font-medium'
                                }
                            >
                                {formatWhen(d.due_at)}
                                {d.overdue ? ' · overdue' : ''}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
