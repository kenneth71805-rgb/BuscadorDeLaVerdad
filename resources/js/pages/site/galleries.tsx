import Reveal from '@/components/reveal';
import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import PublicPagination from '@/components/public-pagination';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { formatPhotoCount, getCollectionLayout } from '@/lib/galleries';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

type GalleryCollection = {
    title: string;
    description: string | null;
    url: string;
    count: number;
    cover: { url: string; alt: string } | null;
    published_at: string | null;
};
type GalleriesIndexProps = {
    nav: NavCategory[];
    galleries: {
        data: GalleryCollection[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
    };
};

export default function Galleries({ nav, galleries }: GalleriesIndexProps) {
    const layout = getCollectionLayout(galleries.data.length);
    const reducedMotion = useReducedMotion();
    const gridClass =
        layout === 'feature'
            ? ''
            : layout === 'two'
              ? 'sm:grid-cols-2'
              : layout === 'three'
                ? 'sm:grid-cols-2 lg:grid-cols-3'
                : 'sm:grid-cols-2 lg:grid-cols-3';

    return (
        <PublicLayout nav={nav}>
            <Head title="Photo galleries">
                <meta name="description" content="Browse photo collections published by Los Sueños." />
                <link rel="canonical" href="/galleries" />
            </Head>

            <header className="border-paper-edge border-t border-b py-8 sm:py-10">
                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">The visual archive</p>
                <h1
                    className="font-display text-forest mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-semibold"
                    style={{ animation: reducedMotion ? 'none' : 'contact-title-enter 600ms var(--ease-quint) 60ms 1 both' }}
                >
                    Photo galleries
                </h1>
                <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">
                    Moments from campus life, captured and curated by the Los Sueños newsroom.
                </p>
                <span aria-hidden="true" className="bg-gold mt-6 block h-0.5 w-20 origin-left" />
            </header>

            {layout === 'empty' ? (
                <p className="text-ink-soft border-paper-edge my-12 border-y py-10 text-center font-sans text-sm">
                    No galleries have been published yet.
                </p>
            ) : (
                <section className="mt-10" aria-labelledby="latest-galleries">
                    <Reveal>
                        <div className="border-paper-edge flex items-end justify-between border-t pt-5">
                            <div className="flex items-end gap-3">
                                <span aria-hidden="true" className="text-brass-text font-display text-2xl leading-none">01</span>
                                <div>
                                    <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Explore the archive</p>
                                    <h2 id="latest-galleries" className="font-display text-forest mt-1 text-[clamp(1.875rem,4vw,2.5rem)] leading-tight">Latest collections</h2>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {layout === 'feature' ? (
                        <Reveal className="mt-6">
                            <CollectionCard collection={galleries.data[0]} feature />
                        </Reveal>
                    ) : (
                        <ul className={`mt-6 grid gap-6 ${gridClass}`}>
                            {galleries.data.map((collection, index) => (
                                <Reveal key={collection.url} as="li" delay={Math.min(index * 60, 400)}>
                                    <CollectionCard collection={collection} />
                                </Reveal>
                            ))}
                        </ul>
                    )}
                </section>
            )}

            {galleries.data.length > 0 && galleries.links.length > 3 && (
                <PublicPagination
                    links={galleries.links}
                    summary={
                        galleries.from && galleries.to
                            ? `Showing ${galleries.from}–${galleries.to} of ${galleries.total}`
                            : undefined
                    }
                />
            )}
        </PublicLayout>
    );
}

function CollectionCard({ collection, feature = false }: { collection: GalleryCollection; feature?: boolean }) {
    return (
        <Link
            href={collection.url}
            className={`group grid min-h-11 items-stretch gap-6 ${feature ? 'md:grid-cols-[3fr_2fr]' : ''}`}
        >
            <div className="bg-paper-edge border-paper-edge overflow-hidden rounded-lg border">
                {collection.cover ? (
                    <img
                        src={collection.cover.url}
                        alt={collection.cover.alt}
                        width={1200}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[4/3] h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
                    />
                ) : (
                    <div className="bg-paper text-forest font-display flex aspect-[4/3] items-center justify-center px-5 text-center text-2xl">
                        {collection.title}
                    </div>
                )}
            </div>
            <div className={`${feature ? 'md:self-center' : 'border-paper-edge mt-4 border-b pb-4'}`}>
                <h3 className="font-display text-forest text-[clamp(1.5rem,3vw,2.25rem)] leading-tight">
                    <span className="decoration-forest/30 underline decoration-2 underline-offset-4">{collection.title}</span>
                </h3>
                {collection.description && <p className="text-ink-soft mt-3 max-w-xl line-clamp-3 font-serif text-base leading-7">{collection.description}</p>}
                <p className="text-ink-soft mt-4 font-sans text-sm">{formatPhotoCount(collection.count)}</p>
                {collection.published_at && (
                    <time dateTime={collection.published_at} className="text-ink-soft mt-1 block font-sans text-sm">
                        {formatDate(collection.published_at)}
                    </time>
                )}
                <span className="text-forest mt-5 inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold">
                    Open gallery
                    <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-240 group-hover:translate-x-1" />
                </span>
            </div>
        </Link>
    );
}
