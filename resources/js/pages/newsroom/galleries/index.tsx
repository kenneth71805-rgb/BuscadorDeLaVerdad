import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { Images } from 'lucide-react';

type Row = {
    id: number;
    title: string;
    slug: string;
    status: string;
    items: number;
    public_items: number;
    cover_url: string | null;
    cover_alt: string | null;
    archived_at: string | null;
    public_url: string | null;
};

export default function Index({ galleries }: { galleries: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Galleries', href: '/newsroom/galleries' }]}>
            <Head title="Galleries" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--gallery flex flex-wrap items-center justify-between gap-3">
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
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {galleries.map((g) => (
                        <li key={g.id} className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                            <div className="bg-muted relative aspect-[16/9] overflow-hidden">
                                {g.cover_url ? (
                                    <img src={g.cover_url} alt={g.cover_alt ?? ''} className="size-full !rounded-none object-cover" loading="lazy" />
                                ) : (
                                    <div className="text-muted-foreground flex size-full items-center justify-center">
                                        <Images className="size-8" aria-hidden="true" />
                                    </div>
                                )}
                                <span className="bg-card/90 text-foreground absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold capitalize shadow-sm">
                                    {g.status}
                                </span>
                            </div>
                            <div className="flex min-h-44 flex-col gap-3 p-4">
                                <div>
                                    <h2 className="font-display text-lg font-semibold">{g.title}</h2>
                                    <p className="text-muted-foreground mt-1 text-xs">
                                        {g.public_items} of {g.items} photos approved for public release
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    {g.archived_at && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Archived
                                        </span>
                                    )}
                                    <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-semibold">
                                        {g.items} {g.items === 1 ? 'photo' : 'photos'}
                                    </span>
                                </div>
                                <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                                    {g.public_url && (
                                        <a href={g.public_url} target="_blank" rel="noreferrer" className="underline">
                                            Preview
                                        </a>
                                    )}
                                    <Link href={`/newsroom/galleries/${g.id}/edit`} className="underline">
                                        Edit
                                    </Link>
                                    <ArchiveAction
                                        href={route('newsroom.galleries.archive', g.id)}
                                        archived={Boolean(g.archived_at)}
                                        noun={`gallery "${g.title}"`}
                                    />
                                </div>
                            </div>
                        </li>
                    ))}
                    {galleries.length === 0 && (
                        <li className="text-muted-foreground border-border/80 bg-card col-span-full rounded-2xl border px-6 py-10 text-center text-sm">
                            No galleries yet. Create a gallery to start curating photo stories.
                        </li>
                    )}
                </ul>
            </div>
        </AppLayout>
    );
}
