import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { PublicEmptyState, PublicPageIntro } from '@/components/public-page-chrome';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, Newspaper } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    category: { name: string; slug: string; description: string | null };
    articles: { data: Card[]; links: { url: string | null; label: string; active: boolean }[] };
};

const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Category({ nav, category, articles }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title={category.name} />
            <PublicPageIntro
                eyebrow="Explore our newsroom"
                title={category.name}
                description={category.description || `Read the latest reporting, ideas, and stories from our ${category.name} section.`}
                icon={Newspaper}
            />

            {articles.data.length === 0 ? (
                <PublicEmptyState
                    icon={Newspaper}
                    title="New stories are on the way"
                    description={`There are no published stories in ${category.name} yet. Check back soon for updates from this section.`}
                />
            ) : (
                <ul className="mt-8 grid gap-5 md:grid-cols-2">
                    {articles.data.map((s) => (
                        <li
                            key={s.url}
                            className="group border-paper-edge hover:border-forest/25 overflow-hidden rounded-2xl border bg-white/80 shadow-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:shadow-md"
                        >
                            {s.image && (
                                <div className="bg-paper-edge block aspect-[16/9] overflow-hidden">
                                    <img
                                        src={s.image.url}
                                        alt=""
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                                    />
                                </div>
                            )}
                            <div className="p-5 sm:p-6">
                                <p className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.12em] uppercase">
                                    {s.author} <span aria-hidden="true">·</span> {formatDate(s.published_at)}
                                </p>
                                <h2 className="font-display text-ink mt-2 text-2xl leading-snug font-semibold">
                                    <Link
                                        href={s.url}
                                        className="decoration-forest/30 hover:text-forest underline-offset-4 transition-colors hover:underline"
                                    >
                                        {s.title}
                                    </Link>
                                </h2>
                                <p className="text-ink-soft mt-3 line-clamp-3 text-sm leading-6">{s.excerpt}</p>
                                <Link href={s.url} className="text-forest mt-5 inline-flex items-center gap-1.5 font-sans text-xs font-semibold">
                                    Read story
                                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                                </Link>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <nav aria-label="Pagination" className="mt-6 flex flex-wrap gap-2 text-sm">
                {articles.links
                    .filter((l) => l.url)
                    .map((l) => (
                        <Link key={l.label} href={l.url!} className={`border px-3 py-1 ${l.active ? 'bg-forest text-white' : ''}`}>
                            {pageLabel(l.label)}
                        </Link>
                    ))}
            </nav>
        </PublicLayout>
    );
}
