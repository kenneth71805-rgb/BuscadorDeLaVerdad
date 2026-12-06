import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';

type Row = {
    id: number;
    title: string;
    issue_date: string;
    is_public: boolean;
    has_edition: boolean;
    cover_url: string | null;
    cover_alt: string | null;
    archived_at: string | null;
    public_url: string | null;
};

export default function Index({ issues }: { issues: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Issues', href: '/newsroom/issues' }]}>
            <Head title="Publication issues" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--issues flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">The archive</p>
                        <h1 className="mt-1">Publication issues</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Publish and maintain the downloadable editions of the paper.</p>
                    </div>
                    <Button asChild>
                        <Link href="/newsroom/issues/create">New issue</Link>
                    </Button>
                </div>
                <Flash />
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {issues.map((i) => (
                        <li key={i.id} className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                            <div className="bg-muted relative aspect-[4/3] overflow-hidden">
                                {i.cover_url ? (
                                    <img src={i.cover_url} alt={i.cover_alt ?? ''} className="size-full !rounded-none object-cover" loading="lazy" />
                                ) : (
                                    <div className="text-muted-foreground flex size-full items-center justify-center">
                                        <BookOpen className="size-8" aria-hidden="true" />
                                    </div>
                                )}
                                <span
                                    className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${i.is_public ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-card/90 text-muted-foreground'}`}
                                >
                                    {i.is_public ? 'Public' : 'Private'}
                                </span>
                            </div>
                            <div className="flex min-h-48 flex-col gap-3 p-4">
                                <div>
                                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{i.issue_date}</p>
                                    <h2 className="font-display mt-1 text-lg font-semibold">{i.title}</h2>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    {i.archived_at && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Archived
                                        </span>
                                    )}
                                    {!i.has_edition && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Edition missing
                                        </span>
                                    )}
                                    {i.has_edition && (
                                        <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-semibold">
                                            Edition ready
                                        </span>
                                    )}
                                </div>
                                <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                                    {i.public_url && (
                                        <a href={i.public_url} target="_blank" rel="noreferrer" className="underline">
                                            Preview
                                        </a>
                                    )}
                                    <Link href={`/newsroom/issues/${i.id}/edit`} className="underline">
                                        Edit
                                    </Link>
                                    <ArchiveAction
                                        href={route('newsroom.issues.archive', i.id)}
                                        archived={Boolean(i.archived_at)}
                                        noun={`issue "${i.title}"`}
                                    />
                                </div>
                            </div>
                        </li>
                    ))}
                    {issues.length === 0 && (
                        <li className="text-muted-foreground border-border/80 bg-card col-span-full rounded-2xl border px-6 py-10 text-center text-sm">
                            No publication issues yet. Add an issue to begin the archive.
                        </li>
                    )}
                </ul>
            </div>
        </AppLayout>
    );
}
