import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

type Row = { id: number; title: string; starts_at: string; location: string | null; is_public: boolean; archived_at: string | null };

export default function Index({ events }: { events: Row[] }) {
    const currentYear = new Date().getFullYear();
    const { data, setData, post, processing, errors } = useForm({ year: currentYear });
    const importHolidays: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('newsroom.events.import-holidays'), { preserveScroll: true });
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
                            <InputError message={errors.year ?? errors.holiday_import} />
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
                <ul className="divide-y text-sm">
                    {events.map((e) => (
                        <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-semibold">{e.title}</span>
                                <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span>{formatWhen(e.starts_at)}</span>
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
                    {events.length === 0 && <li className="text-muted-foreground py-6 text-center">No events yet.</li>}
                </ul>
            </div>
        </AppLayout>
    );
}
