import ArchiveAction from '@/components/archive-action';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { formatWhen, statusLabels } from '@/lib/status';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FileText, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

type Props = {
    articles: {
        data: {
            id: number;
            title: string;
            category: string;
            author: string;
            status: string;
            archived_at: string | null;
            can_edit: boolean;
            can_archive: boolean;
            updated_at: string | null;
        }[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { status: string | null; q: string };
};

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Articles', href: '/articles' }];
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

function statusStyle(status: string): string {
    if (status === 'published') {
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200';
    }

    if (status === 'rejected') {
        return 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200';
    }

    if (status === 'draft' || status === 'revision_requested') {
        return 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200';
    }

    return 'bg-muted text-muted-foreground';
}

export default function Index({ articles, filters }: Props) {
    const { flash } = usePage<SharedData>().props;
    const [q, setQ] = useState(filters.q);
    const [status, setStatus] = useState(filters.status ?? '');
    const pageLinks = articles.links.filter((link) => link.url);

    useEffect(() => {
        setQ(filters.q);
        setStatus(filters.status ?? '');
    }, [filters.q, filters.status]);

    const apply: FormEventHandler = (e) => {
        e.preventDefault();
        router.get('/articles', { q, status }, { preserveState: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Articles" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--stories flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Story desk</p>
                        <h1 className="mt-1">Articles</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Find a story, check its workflow, or continue editing.</p>
                    </div>
                    <Button asChild className="shrink-0">
                        <Link href="/articles/create">New article</Link>
                    </Button>
                </div>

                {flash?.success && (
                    <p className="rounded-md border border-green-600/30 bg-green-50 px-3 py-2 text-sm text-green-800">{flash.success}</p>
                )}

                <form
                    onSubmit={apply}
                    className="border-border/80 bg-card flex flex-col gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-end"
                >
                    <div className="min-w-0 flex-1">
                        <label
                            htmlFor="article-search"
                            className="text-muted-foreground mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wide uppercase"
                        >
                            <Search className="size-3.5" aria-hidden="true" /> Search
                        </label>
                        <Input
                            id="article-search"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search headlines"
                            aria-label="Search headlines"
                        />
                    </div>
                    <div className="sm:w-56">
                        <label
                            htmlFor="article-status"
                            className="text-muted-foreground mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wide uppercase"
                        >
                            <SlidersHorizontal className="size-3.5" aria-hidden="true" /> Status
                        </label>
                        <select
                            id="article-status"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            aria-label="Filter by status"
                            className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                        >
                            <option value="">All statuses</option>
                            {Object.entries(statusLabels).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <Button type="submit" variant="outline" className="w-full sm:w-auto">
                        Apply filters
                    </Button>
                </form>

                <section className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
                        <div>
                            <h2 className="font-display text-lg font-semibold">Story list</h2>
                            <p className="text-muted-foreground mt-0.5 text-xs">
                                {articles.total} {articles.total === 1 ? 'story' : 'stories'} found
                            </p>
                        </div>
                        {(q || status) && (
                            <Link href="/articles" className="text-primary hover:bg-accent rounded-full px-3 py-2 text-xs font-semibold">
                                Clear filters
                            </Link>
                        )}
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-center text-sm">
                            <thead className="bg-muted/50 text-muted-foreground border-b align-middle text-xs uppercase">
                                <tr>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Headline
                                    </th>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Section
                                    </th>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Author
                                    </th>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Status
                                    </th>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Updated
                                    </th>
                                    <th scope="col" className="px-4 py-3 align-middle">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {articles.data.map((a) => (
                                    <tr key={a.id} className="hover:bg-muted/30 border-b align-middle transition-colors last:border-b-0">
                                        <td className="max-w-[24rem] px-4 py-3 align-middle font-medium">
                                            <Link href={`/articles/${a.id}`} className="decoration-primary/30 underline-offset-4 hover:underline">
                                                {a.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 align-middle">{a.category}</td>
                                        <td className="px-4 py-3 align-middle">{a.author}</td>
                                        <td className="px-4 py-3 align-middle">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                    a.archived_at
                                                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                                                        : statusStyle(a.status)
                                                }`}
                                            >
                                                {a.archived_at
                                                    ? `Archived · ${statusLabels[a.status] ?? a.status}`
                                                    : (statusLabels[a.status] ?? a.status)}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3 align-middle whitespace-nowrap">{formatWhen(a.updated_at)}</td>
                                        <td className="px-4 py-3 align-middle">
                                            <div className="flex flex-wrap justify-center gap-2">
                                                <Button asChild size="sm" variant="outline">
                                                    <Link href={`/articles/${a.id}`} aria-label={`Open article ${a.title}`}>
                                                        Open
                                                    </Link>
                                                </Button>
                                                {a.can_edit && (
                                                    <Button asChild size="sm" variant="outline">
                                                        <Link href={`/articles/${a.id}/edit`}>Edit</Link>
                                                    </Button>
                                                )}
                                                {a.can_archive && (
                                                    <ArchiveAction
                                                        href={route('articles.archive', a.id)}
                                                        archived={Boolean(a.archived_at)}
                                                        noun={`article "${a.title}"`}
                                                    />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {articles.data.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground py-6 text-center">
                                            <span className="mx-auto flex max-w-md flex-col items-center gap-2 py-8">
                                                <span className="bg-muted text-muted-foreground flex size-11 items-center justify-center rounded-xl">
                                                    <FileText className="size-5" aria-hidden="true" />
                                                </span>
                                                <span className="text-foreground font-semibold">
                                                    {q || status ? 'No stories match these filters' : 'No stories yet'}
                                                </span>
                                                <span className="text-xs">Try another search or start a new article.</span>
                                                <Link
                                                    href="/articles/create"
                                                    className="text-primary mt-2 inline-flex items-center gap-1 font-semibold hover:underline"
                                                >
                                                    <Plus className="size-4" aria-hidden="true" /> Create an article
                                                </Link>
                                            </span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {articles.total > 0 && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-muted-foreground text-xs">
                            {articles.from && articles.to && `Showing ${articles.from}–${articles.to} of ${articles.total}`}
                        </p>
                        {pageLinks.length > 1 && (
                            <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                                {pageLinks.map((l) => (
                                    <Link
                                        key={l.label}
                                        href={l.url!}
                                        aria-current={l.active ? 'page' : undefined}
                                        className={`focus-visible:ring-ring rounded-md border px-3 py-2 transition-colors focus-visible:ring-2 focus-visible:outline-none ${
                                            l.active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'
                                        }`}
                                    >
                                        {pageLabel(l.label)}
                                    </Link>
                                ))}
                            </nav>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
