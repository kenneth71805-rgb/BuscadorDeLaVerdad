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
                    <div className="border-forest mt-10 flex items-end justify-between gap-4 border-t-2 pt-5">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.15em] uppercase">Explore the archive</p>
                                <h2 className="font-display text-forest mt-1 text-3xl font-semibold">Latest collections</h2>
                            </div>
                        </div>
                        <p className="text-ink-soft hidden text-sm sm:block">Select a collection to view its photos.</p>
                    </div>
                    <ul className={`mt-6 grid gap-5 ${galleries.data.length === 1 ? 'md:grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                        {galleries.data.map((g, index) => (
                            <li key={g.url} className={galleries.data.length === 1 ? 'md:max-w-[52rem]' : ''}>
                                <Link
                                    href={g.url}
                                    className="group border-paper-edge focus-visible:ring-forest block h-full overflow-hidden rounded-2xl border bg-white shadow-[0_18px_44px_-34px_rgba(20,83,45,0.55)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1.5 hover:border-forest/30 hover:shadow-[0_26px_52px_-30px_rgba(20,83,45,0.38)] focus-visible:ring-2 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
                                >
                                    <div className="bg-paper-edge relative overflow-hidden">
                                        <img
                                            src={g.cover.url}
                                            alt={g.cover.alt}
                                            loading="lazy"
                                            className={`${galleries.data.length === 1 ? 'aspect-[16/8]' : 'aspect-[4/3]'} h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transition-none`}
                                        />
                                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest-deep/35 via-transparent to-transparent" />
                                        <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-forest-deep/75 px-3.5 py-2 font-sans text-xs font-bold text-white shadow-lg backdrop-blur-md">
                                            <Images aria-hidden="true" className="size-3.5" />
                                            {g.count} {g.count === 1 ? 'photo' : 'photos'}
                                        </span>
                                    </div>
                                    <div className="flex items-start justify-between gap-5 p-5 sm:p-6">
                                        <div className="min-w-0">
                                            <p className="text-brass-text font-sans text-[0.62rem] font-bold tracking-[0.12em] uppercase">
                                                Collection {String(index + 1).padStart(2, '0')}
                                            </p>
                                            <h3 className="font-display text-ink group-hover:text-forest mt-2 text-2xl leading-[1.08] font-semibold transition-colors">
                                                {g.title}
                                            </h3>
                                            {g.description && <p className="text-ink-soft mt-2 line-clamp-2 text-sm leading-6">{g.description}</p>}
                                            {g.published_at && (
                                                <p className="text-ink-soft mt-4 border-t border-paper-edge pt-3 font-sans text-[0.68rem]">
                                                    Published {formatDate(g.published_at)}
                                                </p>
                                            )}
                                        </div>
                                        <span
                                            aria-hidden="true"
                                            className="border-paper-edge text-forest group-hover:border-forest group-hover:bg-forest mt-1 flex size-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white motion-reduce:transition-none"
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
            <nav aria-label="Pagination" className="mt-8 flex flex-wrap gap-2 font-sans text-sm">
                {galleries.links
                    .filter((l) => l.url)
                    .map((l) => (
                        <Link
                            key={l.label}
                            href={l.url!}
                            className={`flex h-10 min-w-10 items-center justify-center rounded-full border px-3 font-semibold transition-colors ${
                                l.active
                                    ? 'border-forest bg-forest text-white'
                                    : 'border-paper-edge text-forest hover:border-forest hover:bg-forest hover:text-white'
                            }`}
                        >
                            {pageLabel(l.label)}
                        </Link>
                    ))}
            </nav>
        </PublicLayout>
    );
}
