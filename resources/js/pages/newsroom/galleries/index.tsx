import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type Row = { id: number; title: string; slug: string; status: string; items: number; public_items: number; archived_at: string | null };

export default function Index({ galleries }: { galleries: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Galleries', href: '/newsroom/galleries' }]}>
            <Head title="Galleries" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Visual journalism</p>
                        <h1 className="mt-1">Photo galleries</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Curate photo stories and review which images are ready for public release.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/newsroom/galleries/create">New gallery</Link>
                    </Button>
                </div>
                <Flash />
                <ul className="divide-y text-sm">
                    {galleries.map((g) => (
                        <li key={g.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-semibold">{g.title}</span>
                                <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span className="bg-muted rounded-full px-2.5 py-1 capitalize">{g.status}</span>
                                    {g.archived_at && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Archived
                                        </span>
                                    )}
                                    <span>
                                        {g.public_items} of {g.items} photos approved for the public
                                    </span>
                                </span>
                            </span>
                            <div className="flex items-center gap-2">
                                <Link href={`/newsroom/galleries/${g.id}/edit`} className="underline">
                                    Edit
                                </Link>
                                <ArchiveAction
                                    href={route('newsroom.galleries.archive', g.id)}
                                    archived={Boolean(g.archived_at)}
                                    noun={`gallery "${g.title}"`}
                                />
                            </div>
                        </li>
                    ))}
                    {galleries.length === 0 && <li className="text-muted-foreground py-6 text-center">No galleries yet.</li>}
                </ul>
            </div>
        </AppLayout>
    );
}
