import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { PublicEmptyState, PublicPageIntro } from '@/components/public-page-chrome';
import { Head, Link } from '@inertiajs/react';
import { BookOpen, BookOpenCheck, ExternalLink } from 'lucide-react';

type I = { title: string; slug: string; issue_date: string; url: string; cover: { url: string; alt: string } | null };
type Props = { nav: NavCategory[]; issues: { data: I[]; links: { url: string | null; label: string; active: boolean }[] } };
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Issues({ nav, issues }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title="Publication issues" />
            <PublicPageIntro
                eyebrow="From print to page"
                title="Publication issues"
                description="Explore complete editions of Los Sueños and revisit the stories, voices, and moments collected in each issue."
                icon={BookOpen}
            />
            {issues.data.length === 0 ? (
                <PublicEmptyState
                    icon={BookOpenCheck}
                    title="The next edition is in the works"
                    description="There are no published issues to browse just yet. Check back when the newsroom releases its next edition."
                />
            ) : (
                <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {issues.data.map((i) => (
                        <li key={i.slug}>
                            <Link
                                href={i.url}
                                className="group border-paper-edge focus-visible:ring-forest block h-full overflow-hidden rounded-2xl border bg-white shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:ring-2 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
                            >
                                <div className="bg-paper-edge relative aspect-[3/4] overflow-hidden">
                                    {i.cover ? (
                                        <img
                                            src={i.cover.url}
                                            alt={i.cover.alt}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                                        />
                                    ) : (
                                        <div className="text-ink-soft from-paper-edge to-paper flex h-full flex-col items-center justify-center gap-3 bg-gradient-to-br font-sans text-sm">
                                            <BookOpen aria-hidden="true" className="text-forest size-8" />
                                            No cover image
                                        </div>
                                    )}
                                    <span className="text-forest absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 font-sans text-[0.65rem] font-semibold tracking-wide shadow-sm backdrop-blur">
                                        {formatDate(i.issue_date)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 p-4">
                                    <h2 className="font-display text-ink group-hover:text-forest text-lg leading-snug font-semibold transition-colors">
                                        {i.title}
                                    </h2>
                                    <ExternalLink
                                        aria-hidden="true"
                                        className="text-forest size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                    />
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            <nav aria-label="Pagination" className="mt-6 flex flex-wrap gap-2 text-sm">
                {issues.links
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
