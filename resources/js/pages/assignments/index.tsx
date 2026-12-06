import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarClock, CircleCheck, ClipboardList, Clock3, Plus } from 'lucide-react';

type Row = {
    id: number;
    title: string;
    category: string;
    assignee: string;
    due_at: string;
    status: string;
    overdue: boolean;
    archived_at: string | null;
    can_archive: boolean;
    can_edit: boolean;
    mine: boolean;
};
type Props = {
    items: { data: Row[]; links: { url: string | null; label: string; active: boolean }[] };
    filters: { status: string | null; mine: boolean };
    statuses: Record<string, string>;
};
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Index({ items, filters, statuses }: Props) {
    const apply = (next: Partial<{ status: string; mine: string }>) =>
        router.get('/assignments', { status: filters.status ?? '', mine: filters.mine ? '1' : '', ...next }, { preserveState: true });

    return (
        <AppLayout breadcrumbs={[{ title: 'Assignments', href: '/assignments' }]}>
            <Head title="Assignments" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--assignments flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-start gap-4">
                        <span className="workspace-header-icon flex size-12 shrink-0 items-center justify-center rounded-lg">
                            <CalendarClock className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Planning & coverage</p>
                            <h1 className="mt-1">Assignments and deadlines</h1>
                            <p className="text-muted-foreground mt-2 text-sm">Keep stories moving and make upcoming coverage visible to the team.</p>
                        </div>
                    </div>
                    <Button asChild className="shrink-0">
                        <Link href="/assignments/create">New assignment</Link>
                    </Button>
                </div>
                <Flash />
                <section className="border-border/80 bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-semibold">Filter assignments</p>
                        <p className="text-muted-foreground mt-0.5 text-xs">Narrow the list by workflow status or owner.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <label className="flex min-h-10 items-center gap-2 rounded-lg border px-3">
                            <input type="checkbox" checked={filters.mine} onChange={(e) => apply({ mine: e.target.checked ? '1' : '' })} />
                            Only mine
                        </label>
                        <select
                            aria-label="Filter by status"
                            value={filters.status ?? ''}
                            onChange={(e) => apply({ status: e.target.value })}
                            className="border-input bg-background h-10 min-w-44 rounded-md border px-3"
                        >
                            <option value="">All statuses</option>
                            {Object.entries(statuses).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                </section>
                <section className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                    <div className="flex items-center justify-between border-b px-4 py-3 sm:px-5">
                        <div>
                            <h2 className="font-display text-lg font-semibold">Assignment list</h2>
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                {items.data.length} {items.data.length === 1 ? 'assignment' : 'assignments'} on this page
                            </p>
                        </div>
                        <ClipboardList className="text-muted-foreground size-5" aria-hidden="true" />
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b text-xs uppercase">
                                <tr>
                                    <th className="py-2 pr-4">Assignment</th>
                                    <th className="py-2 pr-4">Section</th>
                                    <th className="py-2 pr-4">Assigned to</th>
                                    <th className="py-2 pr-4">Deadline</th>
                                    <th className="py-2 pr-4">Status</th>
                                    <th className="py-2 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.data.map((a) => (
                                    <tr key={a.id} className="border-b">
                                        <td className="py-2 pr-4 font-medium">
                                            <Link href={`/assignments/${a.id}/edit`} className="underline">
                                                {a.title}
                                            </Link>
                                        </td>
                                        <td className="py-2 pr-4">{a.category}</td>
                                        <td className="py-2 pr-4">
                                            {a.assignee}
                                            {a.mine ? ' (you)' : ''}
                                        </td>
                                        <td className="py-2 pr-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${a.overdue ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' : 'bg-muted text-muted-foreground'}`}
                                            >
                                                {a.overdue ? (
                                                    <Clock3 className="size-3.5" aria-hidden="true" />
                                                ) : (
                                                    <CalendarClock className="size-3.5" aria-hidden="true" />
                                                )}
                                                {formatWhen(a.due_at)}
                                                {a.overdue ? ' · overdue' : ''}
                                            </span>
                                        </td>
                                        <td className="py-2 pr-4">
                                            <span
                                                className={`${a.archived_at ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-muted text-muted-foreground'} inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold`}
                                            >
                                                {a.status === 'completed' && <CircleCheck className="size-3.5" aria-hidden="true" />}
                                                {a.archived_at ? 'Archived' : (statuses[a.status] ?? a.status)}
                                            </span>
                                        </td>
                                        <td className="py-2 text-right">
                                            {a.can_archive && (
                                                <ArchiveAction
                                                    href={route('assignments.archive', a.id)}
                                                    archived={Boolean(a.archived_at)}
                                                    noun={`assignment "${a.title}"`}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {items.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground py-6 text-center">
                                            <span className="mx-auto flex max-w-sm flex-col items-center gap-2 py-8">
                                                <span className="bg-muted flex size-11 items-center justify-center rounded-xl">
                                                    <ClipboardList className="size-5" aria-hidden="true" />
                                                </span>
                                                <span className="text-foreground font-semibold">No assignments found</span>
                                                <span className="text-xs">Try changing the filters or create an assignment.</span>
                                                <Link
                                                    href="/assignments/create"
                                                    className="text-primary mt-2 inline-flex items-center gap-1 font-semibold hover:underline"
                                                >
                                                    <Plus className="size-4" aria-hidden="true" /> New assignment
                                                </Link>
                                            </span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
                <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                    {items.links
                        .filter((l) => l.url)
                        .map((l) => (
                            <Link
                                key={l.label}
                                href={l.url!}
                                className={`rounded border px-3 py-1 ${l.active ? 'bg-primary text-primary-foreground' : ''}`}
                            >
                                {pageLabel(l.label)}
                            </Link>
                        ))}
                </nav>
            </div>
        </AppLayout>
    );
}
