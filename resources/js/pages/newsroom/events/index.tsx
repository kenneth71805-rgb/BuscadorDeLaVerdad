import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link } from '@inertiajs/react';

type Row = { id: number; title: string; starts_at: string; location: string | null; is_public: boolean };

export default function Index({ events }: { events: Row[] }) {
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
                    <Button asChild>
                        <Link href="/newsroom/events/create">New event</Link>
                    </Button>
                </div>
                <Flash />
                <ul className="divide-y text-sm">
                    {events.map((e) => (
                        <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-semibold">{e.title}</span>
                                <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span>{formatWhen(e.starts_at)}</span>
                                    {e.location && <span>{e.location}</span>}
                                    <span
                                        className={`rounded-full px-2.5 py-1 font-semibold ${e.is_public ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'}`}
                                    >
                                        {e.is_public ? 'Public' : 'Staff only'}
                                    </span>
                                </span>
                            </span>
                            <Link href={`/newsroom/events/${e.id}/edit`} className="underline">
                                Edit
                            </Link>
                        </li>
                    ))}
                    {events.length === 0 && <li className="text-muted-foreground py-6 text-center">No events yet.</li>}
                </ul>
            </div>
        </AppLayout>
    );
}
