import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { PublicEmptyState, PublicPageIntro } from '@/components/public-page-chrome';
import PublicPagination from '@/components/public-pagination';
import { Head, Link } from '@inertiajs/react';
import { Archive } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    year: number;
    category: string | null;
    month: number | null;
    sort: 'newest' | 'oldest';
    articles: { data: Card[]; links: { url: string | null; label: string; active: boolean }[] };
};

export default function ArchiveYear({ nav, year, category, month, sort, articles }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title={`Archive ${year}`} />
            <PublicPageIntro
                eyebrow="From the archive"
                title={`Archive: ${year}`}
                description={`Revisit reporting, ideas, and stories published in ${year}.`}
                icon={Archive}
            />
            <nav aria-label="Filter by section" className="mt-6 flex flex-wrap gap-3 text-sm">
                <Link href={`/archives/${year}`} className={!category ? 'font-semibold underline' : ''}>
                    All sections
                </Link>
                {nav.map((c) => (
                    <Link key={c.slug} href={`/archives/${year}?category=${c.slug}`} className={category === c.slug ? 'font-semibold underline' : ''}>
                        {c.name}
                    </Link>
                ))}
            </nav>
            <form
                action={`/archives/${year}`}
                method="get"
                className="border-paper-edge mt-5 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
            >
                {category && <input type="hidden" name="category" value={category} />}
                <label className="text-ink-soft font-sans text-xs font-semibold">
                    Month
                    <select name="month" defaultValue={month ?? ''} className="text-ink mt-1 block h-10 w-full rounded-lg border px-3 text-sm">
                        <option value="">All months</option>
                        {Array.from({ length: 12 }, (_, index) => (
                            <option key={index + 1} value={index + 1}>
                                {new Date(2026, index, 1).toLocaleDateString(undefined, { month: 'long' })}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-ink-soft font-sans text-xs font-semibold">
                    Sort
                    <select name="sort" defaultValue={sort} className="text-ink mt-1 block h-10 w-full rounded-lg border px-3 text-sm">
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                    </select>
                </label>
                <button type="submit" className="bg-forest mt-auto h-10 rounded-full px-5 font-sans text-sm font-semibold text-white">
                    Apply filters
                </button>
            </form>
            {articles.data.length === 0 ? (
                <PublicEmptyState
                    icon={Archive}
                    title="No stories match these filters"
                    description={`Try another section, month, or sort option for ${year}.`}
                />
            ) : (
                <ul className="divide-paper-edge mt-2 divide-y">
                    {articles.data.map((s) => (
                        <li key={s.url} className="py-4">
                            <span className="text-brass-text text-[0.7rem] tracking-widest uppercase">{s.category.name}</span>
                            <h2 className="font-display text-xl leading-snug">
                                <Link href={s.url} className="hover:text-forest">
                                    {s.title}
                                </Link>
                            </h2>
                            <p className="text-ink-soft text-xs">
                                By {s.author} · {formatDate(s.published_at)}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
            {articles.data.length > 0 && <PublicPagination links={articles.links} />}
        </PublicLayout>
    );
}
