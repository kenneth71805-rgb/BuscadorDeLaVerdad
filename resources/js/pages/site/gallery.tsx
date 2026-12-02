import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Expand } from 'lucide-react';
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
            <header className="border-paper-edge mb-7 border-b pb-6 sm:mb-8 sm:pb-8">
                <Link
                    href="/galleries"
                    className="text-forest hover:text-forest-deep focus-visible:ring-forest mb-5 inline-flex items-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    All photo galleries
                </Link>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <p className="text-brass-text text-xs font-semibold tracking-[0.16em] uppercase">Photo gallery</p>
                        <h1 className="font-display text-forest mt-2 text-3xl leading-tight font-semibold sm:text-4xl">{gallery.title}</h1>
                        {gallery.description && <p className="text-ink-soft mt-3 max-w-2xl leading-relaxed">{gallery.description}</p>}
                    </div>
                    <div className="text-ink-soft flex shrink-0 items-center gap-2 text-sm sm:pb-1">
                        <span className="bg-paper-edge text-forest rounded-full px-3 py-1 font-semibold">
                            {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
                        </span>
                        <time>{formatDate(gallery.published_at)}</time>
                    </div>
                </div>
            </header>
            <div className="grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {photos.map((p) => (
                    <figure
                        key={p.id}
                        className="border-paper-edge group hover:border-forest/30 overflow-hidden rounded-2xl border bg-white/80 shadow-[0_12px_35px_-28px_rgba(20,30,20,0.5)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_22px_45px_-28px_rgba(20,30,20,0.35)] motion-reduce:transition-none"
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedPhoto(p)}
                            aria-label={`Open full-size photo: ${p.alt}`}
                            className="focus-visible:ring-forest bg-paper-edge relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
                        >
                            <img
                                src={p.thumb}
                                alt={p.alt}
                                width={p.width}
                                height={p.height}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
                            />
                            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-black/55 px-3 py-1.5 font-sans text-xs font-semibold text-white opacity-0 shadow-sm backdrop-blur-sm transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none">
                                <Expand aria-hidden="true" className="size-3.5" />
                                View photo
                            </span>
                        </button>
                        {(p.caption || p.credit_attribution) && (
                            <figcaption className="p-4">
                                {p.caption && <p className="text-ink text-sm leading-6">{p.caption}</p>}
                                {p.credit_attribution && <p className="text-ink-soft mt-2 font-sans text-xs italic">{p.credit_attribution}</p>}
                            </figcaption>
                        )}
                    </figure>
                ))}
            </div>
            <Dialog open={selectedPhoto !== null} onOpenChange={(open) => !open && setSelectedPhoto(null)}>
                <DialogContent className="w-fit max-w-[90vw] border-0 bg-black/90 p-3 text-white shadow-2xl sm:rounded-xl sm:p-4">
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
