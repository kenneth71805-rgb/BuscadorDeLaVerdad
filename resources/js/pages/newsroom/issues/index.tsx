import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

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

function IssueTable({ issues, archived }: { issues: Row[]; archived: boolean }) {
    const headingId = archived ? 'archived-issues-heading' : 'active-issues-heading';
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;
    const pageCount = Math.max(1, Math.ceil(issues.length / pageSize));
    const page = Math.min(currentPage, pageCount);
    const pageIssues = issues.slice((page - 1) * pageSize, page * pageSize);
    const firstVisibleIssue = issues.length === 0 ? 0 : (page - 1) * pageSize + 1;
    const lastVisibleIssue = Math.min(page * pageSize, issues.length);

    return (
        <section aria-labelledby={headingId} className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
                <h2 id={headingId} className="font-display text-xl font-semibold">
                    {archived ? 'Archived publications' : 'Active publications'}
                </h2>
                <span className="text-muted-foreground text-sm">
                    {issues.length} {issues.length === 1 ? 'publication' : 'publications'}
                </span>
            </div>
            <div className="border-border/80 bg-card max-h-[32rem] overflow-auto rounded-xl border">
                <table aria-labelledby={headingId} className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-muted/50 text-muted-foreground sticky top-0 z-10 border-b">
                        <tr>
                            <th scope="col" className="px-4 py-3 font-semibold">
                                Publication
                            </th>
                            <th scope="col" className="px-4 py-3 font-semibold">
                                Visibility
                            </th>
                            <th scope="col" className="px-4 py-3 font-semibold">
                                Edition
                            </th>
                            <th scope="col" className="px-4 py-3 font-semibold">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-border/70 divide-y">
                        {pageIssues.map((issue) => (
                            <tr key={issue.id}>
                                <th scope="row" className="px-4 py-3 font-normal">
                                    <div className="flex min-w-64 items-center gap-3">
                                        {issue.cover_url ? (
                                            <img
                                                src={issue.cover_url}
                                                alt={issue.cover_alt ?? ''}
                                                className="size-12 rounded-md object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <span className="bg-muted text-muted-foreground flex size-12 shrink-0 items-center justify-center rounded-md">
                                                <BookOpen className="size-5" aria-hidden="true" />
                                            </span>
                                        )}
                                        <span>
                                            <span className="block font-semibold">{issue.title}</span>
                                            <span className="text-muted-foreground mt-1 block text-xs">{issue.issue_date}</span>
                                        </span>
                                    </div>
                                </th>
                                <td className="px-4 py-3">
                                    <span className="text-muted-foreground">{issue.is_public ? 'Public' : 'Private'}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="text-muted-foreground">{issue.has_edition ? 'Ready' : 'Missing'}</span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                        {issue.public_url && (
                                            <a href={issue.public_url} target="_blank" rel="noreferrer" className="underline">
                                                Preview
                                            </a>
                                        )}
                                        <Link href={`/newsroom/issues/${issue.id}/edit`} className="underline">
                                            Edit
                                        </Link>
                                        <ArchiveAction
                                            href={route('newsroom.issues.archive', issue.id)}
                                            archived={archived}
                                            noun={`issue "${issue.title}"`}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {issues.length === 0 && (
                            <tr>
                                <td colSpan={4} className="text-muted-foreground px-4 py-8 text-center">
                                    {archived ? 'No archived publications.' : 'No active publications yet. Add an issue to get started.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm" aria-live="polite">
                    Showing {firstVisibleIssue}-{lastVisibleIssue} of {issues.length}
                </p>
                {pageCount > 1 && (
                    <nav aria-label={`${archived ? 'Archived' : 'Active'} publication pages`} className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label="Previous page"
                            disabled={page === 1}
                            onClick={() => setCurrentPage(page - 1)}
                        >
                            <ChevronLeft aria-hidden="true" />
                            Previous
                        </Button>
                        <span className="text-muted-foreground text-sm" aria-current="page">
                            Page {page} of {pageCount}
                        </span>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label="Next page"
                            disabled={page === pageCount}
                            onClick={() => setCurrentPage(page + 1)}
                        >
                            Next
                            <ChevronRight aria-hidden="true" />
                        </Button>
                    </nav>
                )}
            </div>
        </section>
    );
}

export default function Index({ issues }: { issues: Row[] }) {
    const activeIssues = issues.filter((issue) => !issue.archived_at);
    const archivedIssues = issues.filter((issue) => Boolean(issue.archived_at));

    return (
        <AppLayout breadcrumbs={[{ title: 'Issues', href: '/newsroom/issues' }]}>
            <Head title="Publication issues" />
            <div className="flex flex-col gap-6 p-4">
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
                <IssueTable issues={activeIssues} archived={false} />
                <IssueTable issues={archivedIssues} archived />
            </div>
        </AppLayout>
    );
}
