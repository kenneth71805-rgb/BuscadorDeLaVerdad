import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { PublicEmptyState, PublicPageIntro } from '@/components/public-page-chrome';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight, Camera, Images } from 'lucide-react';

type G = { title: string; description: string | null; url: string; count: number; cover: { url: string; alt: string }; published_at: string | null };
type Props = { nav: NavCategory[]; galleries: { data: G[]; links: { url: string | null; label: string; active: boolean }[] } };
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Galleries({ nav, galleries }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title="Photo galleries" />
            <PublicPageIntro
                eyebrow="The visual archive"
                title="Photo galleries"
                description="Moments from campus life, captured by the Los Sueños newsroom. Browse curated photo collections—not written stories."
                icon={Camera}
            />
            {galleries.data.length === 0 ? (
                <PublicEmptyState
                    icon={Images}
                    title="The photo archive is taking shape"
                    description="Published photo collections will appear here."
                />
            ) : (
                <>
                    <div className="mt-9 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.15em] uppercase">Explore the archive</p>
                            <h2 className="font-display text-forest mt-1 text-2xl font-semibold">Latest collections</h2>
                        </div>
                        <p className="text-ink-soft text-sm">Select a collection to view its photos.</p>
                    </div>
                    <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {galleries.data.map((g) => (
                            <li key={g.url}>
                                <Link
                                    href={g.url}
                                    className="group border-paper-edge focus-visible:ring-forest hover:border-forest/30 block h-full overflow-hidden rounded-2xl border bg-white/80 shadow-[0_14px_38px_-28px_rgba(20,30,20,0.5)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_24px_50px_-28px_rgba(20,30,20,0.35)] focus-visible:ring-2 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
                                >
                                    <div className="bg-paper-edge relative aspect-[4/3] overflow-hidden">
                                        <img
                                            src={g.cover.url}
                                            alt={g.cover.alt}
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                                        />
                                        <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/55 px-3 py-1.5 font-sans text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                                            <Images aria-hidden="true" className="size-3.5" />
                                            {g.count} {g.count === 1 ? 'photo' : 'photos'}
                                        </span>
                                    </div>
                                    <div className="flex items-start justify-between gap-4 p-5">
                                        <div className="min-w-0">
                                            <h3 className="font-display text-ink group-hover:text-forest text-xl leading-snug font-semibold transition-colors">
                                                {g.title}
                                            </h3>
                                            {g.description && <p className="text-ink-soft mt-2 line-clamp-2 text-sm leading-6">{g.description}</p>}
                                            <p className="text-ink-soft mt-3 font-sans text-xs">{formatDate(g.published_at)}</p>
                                        </div>
                                        <span
                                            aria-hidden="true"
                                            className="border-paper-edge text-forest group-hover:border-forest group-hover:bg-forest mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border transition-[background-color,color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white motion-reduce:transition-none"
                                        >
                                            <ArrowUpRight className="size-4" />
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <nav aria-label="Pagination" className="mt-6 flex flex-wrap gap-2 text-sm">
                {galleries.links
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
