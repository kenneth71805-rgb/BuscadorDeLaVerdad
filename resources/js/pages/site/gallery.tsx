import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Expand, Images } from 'lucide-react';
import { useState } from 'react';

type Photo = {
    id: number;
    url: string;
    thumb: string;
    alt: string;
    caption: string | null;
    credit: string | null;
    credit_attribution: string | null;
    width: number;
    height: number;
};
type Props = { nav: NavCategory[]; gallery: { title: string; description: string | null; published_at: string | null }; photos: Photo[] };

export default function Gallery({ nav, gallery, photos }: Props) {
    const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

    return (
        <PublicLayout nav={nav}>
            <Head title={gallery.title} />
            <header className="mb-8">
                <Link
                    href="/galleries"
                    className="text-forest hover:text-forest-deep focus-visible:ring-forest mb-7 inline-flex h-10 items-center gap-2 rounded-full font-sans text-xs font-bold transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    All photo galleries
                </Link>
                <div className="border-forest border-t-2 pt-6">
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-end">
                        <div className="min-w-0">
                            <p className="text-brass-text font-sans text-[0.68rem] font-bold tracking-[0.18em] uppercase">Photo essay · Los Sueños</p>
                            <h1 className="font-display text-forest mt-3 max-w-4xl text-[clamp(2.35rem,6vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.035em]">
                                {gallery.title}
                            </h1>
                            {gallery.description && (
                                <p className="text-ink-soft mt-5 max-w-2xl font-serif text-lg leading-8">{gallery.description}</p>
                            )}
                        </div>
                        <div className="border-paper-edge rounded-xl border bg-white px-4 py-4 shadow-[0_16px_40px_-34px_rgba(20,83,45,0.55)]">
                            <p className="text-ink-soft flex items-center gap-2 font-sans text-xs font-semibold">
                                <Images aria-hidden="true" className="text-forest size-4" />
                                {photos.length} {photos.length === 1 ? 'photograph' : 'photographs'}
                            </p>
                            {gallery.published_at && (
                                <p className="text-ink-soft mt-2 flex items-center gap-2 font-sans text-xs">
                                    <CalendarDays aria-hidden="true" className="text-forest size-4" />
                                    <time>{formatDate(gallery.published_at)}</time>
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {photos.length > 0 && (
                <section aria-label="Gallery photographs">
                    <figure className="group mb-5 overflow-hidden rounded-2xl bg-forest-deep shadow-[0_28px_68px_-42px_rgba(20,83,45,0.65)]">
                        <button
                            type="button"
                            onClick={() => setSelectedPhoto(photos[0])}
                            aria-label={`Open full-size photo: ${photos[0].alt}`}
                            className="focus-visible:ring-forest relative block w-full cursor-zoom-in overflow-hidden focus-visible:ring-4 focus-visible:outline-none focus-visible:ring-inset"
                        >
                            <img
                                src={photos[0].url}
                                alt={photos[0].alt}
                                width={photos[0].width}
                                height={photos[0].height}
                                className="aspect-[16/9] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015] motion-reduce:transition-none"
                            />
                            <span className="absolute right-5 bottom-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-forest-deep/75 px-4 py-2 font-sans text-xs font-bold text-white shadow-lg backdrop-blur-md">
                                <Expand aria-hidden="true" className="size-4" />
                                View full image
                            </span>
                        </button>
                        {(photos[0].caption || photos[0].credit_attribution) && (
                            <figcaption className="grid gap-2 px-5 py-4 text-white sm:grid-cols-[1fr_auto] sm:items-start">
                                {photos[0].caption && <p className="max-w-3xl text-sm leading-6 text-white/90">{photos[0].caption}</p>}
                                {photos[0].credit_attribution && (
                                    <p className="font-sans text-[0.68rem] font-semibold tracking-wide text-white/65 sm:text-right">
                                        {photos[0].credit_attribution}
                                    </p>
                                )}
                            </figcaption>
                        )}
                    </figure>

                    {photos.length > 1 && (
                        <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {photos.slice(1).map((p, index) => (
                                <figure
                                    key={p.id}
                                    className={`${(index + 1) % 5 === 0 ? 'sm:col-span-2' : ''} border-paper-edge group overflow-hidden rounded-xl border bg-white shadow-[0_14px_38px_-30px_rgba(20,30,20,0.45)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-forest/25 hover:shadow-[0_22px_44px_-30px_rgba(20,30,20,0.35)] motion-reduce:transition-none`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => setSelectedPhoto(p)}
                                        aria-label={`Open full-size photo: ${p.alt}`}
                                        className="focus-visible:ring-forest bg-paper-edge relative block w-full cursor-zoom-in overflow-hidden focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                                    >
                                        <img
                                            src={p.thumb}
                                            alt={p.alt}
                                            width={p.width}
                                            height={p.height}
                                            loading="lazy"
                                            className={`${(index + 1) % 5 === 0 ? 'aspect-[16/7]' : 'aspect-[4/3]'} h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035] motion-reduce:transition-none`}
                                        />
                                        <span className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full border border-white/40 bg-forest-deep/70 text-white opacity-0 shadow-sm backdrop-blur-sm transition-[opacity,transform] group-hover:opacity-100 group-focus-within:opacity-100">
                                            <Expand aria-hidden="true" className="size-4" />
                                        </span>
                                    </button>
                                    {(p.caption || p.credit_attribution) && (
                                        <figcaption className="p-4">
                                            {p.caption && <p className="text-ink text-sm leading-6">{p.caption}</p>}
                                            {p.credit_attribution && <p className="text-ink-soft mt-2 font-sans text-[0.68rem]">{p.credit_attribution}</p>}
                                        </figcaption>
                                    )}
                                </figure>
                            ))}
                        </div>
                    )}
                </section>
            )}
            <Dialog open={selectedPhoto !== null} onOpenChange={(open) => !open && setSelectedPhoto(null)}>
                <DialogContent className="w-fit max-w-[92vw] gap-0 border border-white/10 bg-forest-deep/95 p-2 text-white shadow-2xl backdrop-blur-md sm:max-w-5xl sm:rounded-2xl sm:p-3">
                    {selectedPhoto && (
                        <>
                            <DialogTitle className="sr-only">Photo: {selectedPhoto.alt}</DialogTitle>
                            <DialogDescription className="sr-only">
                                {selectedPhoto.caption || selectedPhoto.alt}
                                {selectedPhoto.credit_attribution ? ` ${selectedPhoto.credit_attribution}.` : ''}
                            </DialogDescription>
                            <img
                                src={selectedPhoto.url}
                                alt={selectedPhoto.alt}
                                width={selectedPhoto.width}
                                height={selectedPhoto.height}
                                className="max-h-[85vh] max-w-full rounded-lg object-contain"
                            />
                            {(selectedPhoto.caption || selectedPhoto.credit_attribution) && (
                                <p className="px-2 pt-2 text-center text-sm text-white/85">
                                    {selectedPhoto.caption}
                                    {selectedPhoto.caption && selectedPhoto.credit_attribution ? ' · ' : ''}
                                    {selectedPhoto.credit_attribution}
                                </p>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}
