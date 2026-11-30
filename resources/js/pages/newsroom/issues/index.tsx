import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type Row = { id: number; title: string; issue_date: string; is_public: boolean; has_edition: boolean; archived_at: string | null };

export default function Index({ issues }: { issues: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Issues', href: '/newsroom/issues' }]}>
            <Head title="Publication issues" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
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
                <ul className="divide-y text-sm">
                    {issues.map((i) => (
                        <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-semibold">{i.title}</span>
                                <span className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span>{i.issue_date}</span>
                                    {i.archived_at && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Archived
                                        </span>
                                    )}
                                    <span
                                        className={`rounded-full px-2.5 py-1 font-semibold ${i.is_public ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'}`}
                                    >
                                        {i.is_public ? 'Public' : 'Private'}
                                    </span>
                                    {!i.has_edition && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                                            Edition missing
                                        </span>
                                    )}
                                </span>
                            </span>
                            <div className="flex items-center gap-2">
                                <Link href={`/newsroom/issues/${i.id}/edit`} className="underline">
                                    Edit
                                </Link>
                                <ArchiveAction
                                    href={route('newsroom.issues.archive', i.id)}
                                    archived={Boolean(i.archived_at)}
                                    noun={`issue "${i.title}"`}
                                />
                            </div>
                        </li>
                    ))}
                    {issues.length === 0 && <li className="text-muted-foreground py-6 text-center">No issues yet.</li>}
                </ul>
            </div>
        </AppLayout>
    );
}
