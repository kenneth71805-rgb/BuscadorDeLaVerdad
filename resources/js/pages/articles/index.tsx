import ArchiveAction from '@/components/archive-action';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { type BreadcrumbItem, type SharedData } from '@/types';
import {
    ARTICLE_STATUS_DEFINITIONS,
    mapExistingStatus,
    WORKFLOW_TAB_STATUSES,
    type ArticleWorkflowStatus,
} from '@/workflow/articleWorkflow';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Archive,
    BadgeCheck,
    CalendarClock,
    FileText,
    Globe2,
    Lightbulb,
    PenLine,
    Plus,
    RotateCcw,
    ScanSearch,
    Search,
    UserPlus,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

interface ArticleListItem {
    id: number;
    title: string;
    category_id: number;
    category: string;
    author: string;
    status: string;
    archived_at: string | null;
    can_edit: boolean;
    can_archive: boolean;
    updated_at: string | null;
}

interface ArticlePage {
    data: ArticleListItem[];
    links: { url: string | null; label: string; active: boolean }[];
    from: number | null;
    to: number | null;
    total: number;
}

interface Props {
    articles: ArticlePage;
    filters: { status: string | null; q: string; category: number | null };
    categories: { id: number; name: string }[];
}

type SortField = 'title' | 'category' | 'author' | 'status' | 'updated_at';
type SortDirection = 'asc' | 'desc';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Articles', href: '/articles' }];

const statusIcons: Record<string, LucideIcon> = {
    lightbulb: Lightbulb,
    'user-plus': UserPlus,
    'pen-line': PenLine,
    'scan-search': ScanSearch,
    'rotate-ccw': RotateCcw,
    'badge-check': BadgeCheck,
    'calendar-clock': CalendarClock,
    globe: Globe2,
    archive: Archive,
};

const tabQuery: Record<ArticleWorkflowStatus, string> = {
    pitched: 'pitched',
    assigned: 'assigned',
    drafting: 'draft',
    in_review: 'pending',
    revisions_requested: 'revision_requested',
    approved: 'approved',
    scheduled: 'scheduled',
    published: 'published',
    archived: 'archived',
};

const queryToTab: Record<string, ArticleWorkflowStatus> = {
    draft: 'drafting',
    pending: 'in_review',
    revision_requested: 'revisions_requested',
    approved: 'approved',
    scheduled: 'scheduled',
    published: 'published',
    archived: 'archived',
};

function pageLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

function relativeTime(iso: string | null): string {
    if (!iso) {
        return '—';
    }

    const timestamp = new Date(iso).getTime();
    const difference = Date.now() - timestamp;
    const minutes = Math.floor(difference / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return months < 12 ? `${months}mo ago` : `${Math.floor(months / 12)}y ago`;
}

export default function Index({ articles, filters, categories }: Props) {
    const page = usePage<SharedData>();
    const { flash, auth } = page.props;
    const [q, setQ] = useState(filters.q);
    const [category, setCategory] = useState<number | null>(filters.category);
    const [scope, setScope] = useState<'all' | 'mine'>(
        new URLSearchParams(window.location.search).get('scope') === 'mine' ? 'mine' : 'all',
    );
    const [activeTab, setActiveTab] = useState<ArticleWorkflowStatus>(
        filters.status ? (queryToTab[filters.status] ?? 'drafting') : 'drafting',
    );
    const [allStatus, setAllStatus] = useState(filters.status ? !queryToTab[filters.status] : true);
    const [sortField, setSortField] = useState<SortField>(
        (new URLSearchParams(window.location.search).get('sort') as SortField | null) ?? 'updated_at',
    );
    const [sortDirection, setSortDirection] = useState<SortDirection>(
        new URLSearchParams(window.location.search).get('direction') === 'asc' ? 'asc' : 'desc',
    );

    useEffect(() => {
        setQ(filters.q);
        setCategory(filters.category);
    }, [filters.q, filters.category]);

    useEffect(() => {
        const timeout = window.setTimeout(() => {
            const status = allStatus ? (filters.status ?? '') : tabQuery[activeTab];
            const params = new URLSearchParams(window.location.search);
            if (q) params.set('q', q);
            else params.delete('q');
            if (status) params.set('status', status);
            else params.delete('status');
            if (category) params.set('category', String(category));
            else params.delete('category');
            if (scope === 'mine') params.set('scope', 'mine');
            else params.delete('scope');
            params.set('sort', sortField);
            params.set('direction', sortDirection);
            router.get(`/articles?${params.toString()}`, {}, { preserveState: true, replace: true, preserveScroll: true });
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [q, activeTab, allStatus, category, scope, sortField, sortDirection]); // eslint-disable-line react-hooks/exhaustive-deps

    const currentUserName = auth.user?.name;
    const visibleArticles = useMemo(() => {
        const scoped = scope === 'mine' && currentUserName
            ? articles.data.filter((article) => article.author === currentUserName)
            : articles.data;

        return [...scoped].sort((left, right) => {
            const leftValue = left[sortField] ?? '';
            const rightValue = right[sortField] ?? '';
            const comparison = String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true });
            return sortDirection === 'asc' ? comparison : -comparison;
        });
    }, [articles.data, scope, currentUserName, sortField, sortDirection]);

    const selectAllTab = (): void => {
        setAllStatus(true);
        setActiveTab('drafting');
        router.get('/articles', { q, scope: scope === 'mine' ? 'mine' : undefined }, { preserveState: true, replace: true });
    };

    const selectTab = (tab: ArticleWorkflowStatus): void => {
        setAllStatus(false);
        setActiveTab(tab);
    };

    const updateSort = (field: SortField): void => {
        if (sortField === field) {
            setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'));
            return;
        }
        setSortField(field);
        setSortDirection('asc');
    };

    const ariaSort = (field: SortField): 'ascending' | 'descending' | 'none' =>
        sortField === field ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';

    const pageLinks = articles.links.filter((link) => link.url);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Articles" />
            <div className="flex flex-col gap-4 p-4 md:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                        <h1 className="font-display text-2xl font-semibold">Articles</h1>
                        <span className="text-muted-foreground text-sm">
                            {articles.total} {articles.total === 1 ? 'story' : 'stories'}
                        </span>
                    </div>
                    <Button asChild className="shrink-0">
                        <Link href="/articles/create">
                            <Plus aria-hidden="true" className="size-4" /> New article
                        </Link>
                    </Button>
                </div>

                {flash?.success && (
                    <p role="status" className="rounded-md border border-green-600/30 bg-green-50 px-3 py-2 text-sm text-green-800">
                        {flash.success}
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="bg-muted inline-flex rounded-lg p-1" aria-label="Article scope">
                        <button
                            type="button"
                            aria-pressed={scope === 'mine'}
                            onClick={() => setScope('mine')}
                            className={`rounded-md px-3 py-2 text-sm font-semibold ${scope === 'mine' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                        >
                            My work
                        </button>
                        <button
                            type="button"
                            aria-pressed={scope === 'all'}
                            onClick={() => setScope('all')}
                            className={`rounded-md px-3 py-2 text-sm font-semibold ${scope === 'all' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                        >
                            All stories
                        </button>
                    </div>
                </div>

                <div role="tablist" aria-label="Article status" className="border-border flex gap-1 overflow-x-auto border-b">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={allStatus}
                        onClick={selectAllTab}
                        className={`shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${allStatus ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                    >
                        All
                    </button>
                    {WORKFLOW_TAB_STATUSES.map((tab) => {
                        const definition = ARTICLE_STATUS_DEFINITIONS[tab];
                        return (
                            <button
                                key={tab}
                                type="button"
                                role="tab"
                                aria-selected={!allStatus && activeTab === tab}
                                onClick={() => selectTab(tab)}
                                className={`shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${!allStatus && activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
                            >
                                {definition.label}
                            </button>
                        );
                    })}
                </div>

                <div className="border-border/80 bg-card grid gap-3 rounded-xl border p-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
                    <div className="flex items-center gap-2">
                        <Search aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
                        <label htmlFor="article-search" className="sr-only">Search articles</label>
                        <Input
                            id="article-search"
                            value={q}
                            onChange={(event) => setQ(event.target.value)}
                            placeholder="Search headlines"
                            className="border-0 shadow-none"
                        />
                        {q && (
                            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted-foreground hover:text-foreground inline-flex size-10 items-center justify-center rounded-md">
                                <X aria-hidden="true" className="size-4" />
                            </button>
                        )}
                    </div>
                    <div>
                        <label htmlFor="article-category" className="sr-only">Section</label>
                        <select
                            id="article-category"
                            value={category ?? ''}
                            onChange={(event) => setCategory(event.target.value ? Number(event.target.value) : null)}
                            className="border-input bg-background h-10 w-full rounded-md border px-3 text-sm"
                        >
                            <option value="">All sections</option>
                            {categories.map((item) => (
                                <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <section className="border-border/80 bg-card overflow-hidden rounded-xl border">
                    <div className="hidden md:block">
                        <div className="max-h-[65dvh] overflow-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-muted/70 text-muted-foreground sticky top-0 z-10 border-b text-xs uppercase">
                                    <tr>
                                        <th scope="col" aria-sort={ariaSort('title')} className="px-4 py-3">
                                            <button type="button" onClick={() => updateSort('title')} className="font-semibold">Headline</button>
                                        </th>
                                        <th scope="col" aria-sort={ariaSort('category')} className="px-4 py-3">
                                            <button type="button" onClick={() => updateSort('category')} className="font-semibold">Section</button>
                                        </th>
                                        <th scope="col" aria-sort={ariaSort('author')} className="px-4 py-3">
                                            <button type="button" onClick={() => updateSort('author')} className="font-semibold">Author</button>
                                        </th>
                                        <th scope="col" aria-sort={ariaSort('status')} className="px-4 py-3">
                                            <button type="button" onClick={() => updateSort('status')} className="font-semibold">Status</button>
                                        </th>
                                        <th scope="col" aria-sort={ariaSort('updated_at')} className="px-4 py-3">
                                            <button type="button" onClick={() => updateSort('updated_at')} className="font-semibold">Updated</button>
                                        </th>
                                        <th scope="col" className="px-4 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visibleArticles.map((article) => {
                                        const workflowStatus = mapExistingStatus(article.status);
                                        const definition = workflowStatus ? ARTICLE_STATUS_DEFINITIONS[workflowStatus] : null;
                                        const StatusIcon = definition ? statusIcons[definition.icon] : FileText;
                                        return (
                                            <tr key={article.id} className="border-b align-middle last:border-b-0">
                                                <td className="max-w-[28rem] px-4 py-3">
                                                    <Link href={`/articles/${article.id}`} title={article.title} className="block">
                                                        <span className="line-clamp-2 font-semibold">{article.title}</span>
                                                        <span className="text-muted-foreground mt-1 block text-xs">{article.category} · {article.author}</span>
                                                    </Link>
                                                </td>
                                                <td className="px-4 py-3">{article.category}</td>
                                                <td className="px-4 py-3">{article.author}</td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className="article-status-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                                                        style={definition ? { color: definition.colorToken } : undefined}
                                                        title={article.status}
                                                    >
                                                        <StatusIcon aria-hidden="true" className="size-3.5" />
                                                        {definition?.label ?? article.status}
                                                    </span>
                                                </td>
                                                <td className="text-muted-foreground px-4 py-3 whitespace-nowrap" title={formatWhen(article.updated_at)}>
                                                    {relativeTime(article.updated_at)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-2">
                                                        <Button asChild size="sm" variant="outline">
                                                            <Link href={`/articles/${article.id}`}>Open</Link>
                                                        </Button>
                                                        {article.can_edit && <Button asChild size="sm" variant="outline"><Link href={`/articles/${article.id}/edit`}>Edit</Link></Button>}
                                                        {article.can_archive && (
                                                            <ArchiveAction href={route('articles.archive', article.id)} archived={Boolean(article.archived_at)} noun={`article "${article.title}"`} />
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="divide-border grid divide-y md:hidden">
                        {visibleArticles.map((article) => {
                            const workflowStatus = mapExistingStatus(article.status);
                            const definition = workflowStatus ? ARTICLE_STATUS_DEFINITIONS[workflowStatus] : null;
                            const StatusIcon = definition ? statusIcons[definition.icon] : FileText;
                            return (
                                <article key={article.id} className="p-4">
                                    <Link href={`/articles/${article.id}`} className="font-semibold">
                                        <span className="line-clamp-2">{article.title}</span>
                                    </Link>
                                    <p className="text-muted-foreground mt-1 text-xs">{article.category} · {article.author}</p>
                                    <div className="mt-3 flex items-center justify-between gap-3">
                                        <span
                                            className="article-status-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                                            style={definition ? { color: definition.colorToken } : undefined}
                                        >
                                            <StatusIcon aria-hidden="true" className="size-3.5" />
                                            {definition?.label ?? article.status}
                                        </span>
                                        <span className="text-muted-foreground text-xs" title={formatWhen(article.updated_at)}>{relativeTime(article.updated_at)}</span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>

                    {visibleArticles.length === 0 && (
                        <div className="text-muted-foreground flex flex-col items-center gap-2 px-4 py-12 text-center">
                            <FileText aria-hidden="true" className="size-7" />
                            <p className="text-foreground font-semibold">{q || !allStatus ? 'No stories match these filters' : 'No stories yet'}</p>
                            {q || !allStatus ? (
                                <button type="button" className="text-primary font-semibold" onClick={() => { setQ(''); selectAllTab(); }}>Clear filters</button>
                            ) : (
                                <Link href="/articles/create" className="text-primary font-semibold">Create an article</Link>
                            )}
                        </div>
                    )}
                </section>

                {articles.total > 0 && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-muted-foreground text-xs">
                            {articles.from && articles.to ? `Showing ${articles.from}–${articles.to} of ${articles.total}` : `${articles.total} stories`}
                        </p>
                        {pageLinks.length > 1 && (
                            <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                                {pageLinks.map((link) => (
                                    <Link
                                        key={link.label}
                                        href={link.url ?? '#'}
                                        aria-current={link.active ? 'page' : undefined}
                                        className={`rounded-md border px-3 py-2 ${link.active ? 'bg-primary text-primary-foreground border-primary' : 'bg-card hover:bg-accent'}`}
                                    >
                                        {pageLabel(link.label)}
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
