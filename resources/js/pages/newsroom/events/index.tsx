import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatEventWhen } from '@/lib/status';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

type Row = {
    id: number;
    title: string;
    starts_at: string;
    location: string | null;
    is_all_day: boolean;
    is_public: boolean;
    archived_at: string | null;
};
type Props = {
    events: { data: Row[]; links: { url: string | null; label: string; active: boolean }[]; total: number };
    filters: { q: string };
    display_timezone: string;
};

const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Index({ events, filters, display_timezone }: Props) {
    const currentYear = new Date().getFullYear();
    const { data, setData, post, processing, errors } = useForm({ year: currentYear });
    const [q, setQ] = useState(filters.q);
    const importHolidays: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('newsroom.events.import-holidays'), { preserveScroll: true });
    };
    const search: FormEventHandler = (event) => {
        event.preventDefault();
        router.get('/newsroom/events', { q }, { preserveState: true });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Events', href: '/newsroom/events' }]}>
            <Head title="Events" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Campus calendar</p>
                        <h1 className="mt-1">Events and coverage dates</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Share upcoming events publicly or keep newsroom coverage plans staff-only.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <Link href="/events" target="_blank" rel="noreferrer" className="text-primary text-sm underline">
                            Preview public calendar
                        </Link>
                        <form onSubmit={importHolidays} className="flex flex-wrap items-end gap-2">
                            <div className="grid gap-1">
                                <Label htmlFor="holiday-year">Import holidays for</Label>
                                <Input
                                    id="holiday-year"
                                    type="number"
                                    min={2000}
                                    max={currentYear + 5}
                                    required
                                    value={data.year}
                                    onChange={(event) => setData('year', Number(event.target.value))}
                                    className="w-28"
                                />
                            </div>
                            <Button type="submit" variant="outline" disabled={processing}>
                                {processing ? 'Importing...' : 'Import holidays'}
                            </Button>
                            <InputError message={errors.year ?? Object.entries(errors).find(([field]) => field === 'holiday_import')?.[1]} />
                        </form>
                        <Button asChild>
                            <Link href="/newsroom/events/create">New event</Link>
                        </Button>
                    </div>
                </div>
                <p className="text-muted-foreground text-xs">
                    National dates come from Nager.Date. Dasmariñas City’s November 26 holiday is also included. Imported events are public; verify
                    dates for the selected year against official announcements.
                </p>
                <Flash />
                <form onSubmit={search} className="flex max-w-lg gap-2">
                    <Input aria-label="Search events" placeholder="Search event titles" value={q} onChange={(event) => setQ(event.target.value)} />
                    <Button type="submit" variant="outline">
                        Search
                    </Button>
                </form>
                <ul className="divide-y text-sm">
                    {events.data.map((e) => (
                        <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-semibold">{e.title}</span>
                                <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span>{formatEventWhen(e.starts_at, e.is_all_day, display_timezone)}</span>
                                    {e.location && <span>{e.location}</span>}
                                    {e.archived_at && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Archived
                                        </span>
                                    )}
                                    <span
                                        className={`rounded-full px-2.5 py-1 font-semibold ${e.is_public ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'}`}
                                    >
                                        {e.is_public ? 'Public' : 'Staff only'}
                                    </span>
                                </span>
                            </span>
                            <div className="flex items-center gap-2">
                                <Link href={`/newsroom/events/${e.id}/edit`} className="underline">
                                    Edit
                                </Link>
                                <ArchiveAction
                                    href={route('newsroom.events.archive', e.id)}
                                    archived={Boolean(e.archived_at)}
                                    noun={`event "${e.title}"`}
                                />
                            </div>
                        </li>
                    ))}
                    {events.data.length === 0 && (
                        <li className="text-muted-foreground py-6 text-center">{filters.q ? 'No events match this search.' : 'No events yet.'}</li>
                    )}
                </ul>
                {events.total > 0 && (
                    <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                        {events.links
                            .filter((link) => link.url)
                            .map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.url!}
                                    className={`rounded border px-3 py-1 ${link.active ? 'bg-primary text-primary-foreground' : ''}`}
                                >
                                    {pageLabel(link.label)}
                                </Link>
                            ))}
                    </nav>
                )}
            </div>
        </AppLayout>
    );
}
