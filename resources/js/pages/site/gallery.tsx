import Reveal from '@/components/reveal';
import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { buildAltText, formatPhotoCount, parsePhotoParam } from '@/lib/galleries';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Copy, Share2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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

type GalleryShowProps = {
    nav: NavCategory[];
    gallery: { title: string; description: string | null; published_at: string | null };
    photos: Photo[];
};

export default function Gallery({ nav, gallery, photos }: GalleryShowProps) {
    const reducedMotion = useReducedMotion();
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

    useEffect(() => {
        const openFromUrl = () => {
            const position = parsePhotoParam(new URLSearchParams(window.location.search).get('photo'), photos.length);
            setSelectedIndex(position ? position - 1 : null);
        };

        openFromUrl();
        window.addEventListener('popstate', openFromUrl);
        return () => window.removeEventListener('popstate', openFromUrl);
    }, [photos.length]);

    const openPhoto = (index: number, trigger: HTMLButtonElement) => {
        triggerRefs.current[index] = trigger;
        setSelectedIndex(index);
        const params = new URLSearchParams(window.location.search);
        params.set('photo', String(index + 1));
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    };

    const closePhoto = () => {
        const index = selectedIndex;
        setSelectedIndex(null);
        const params = new URLSearchParams(window.location.search);
        params.delete('photo');
        window.history.replaceState(null, '', `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`);
        window.requestAnimationFrame(() => {
            if (index !== null) triggerRefs.current[index]?.focus();
        });
    };

    const changePhoto = (index: number) => {
        setSelectedIndex(index);
        const params = new URLSearchParams(window.location.search);
        params.set('photo', String(index + 1));
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    };

    const shareGallery = async () => {
        const url = window.location.href;
        if (navigator.share) {
            try {
                await navigator.share({ title: gallery.title, url });
                return;
            } catch {
                return;
            }
        }
        if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(url);
            } catch {
                // The address remains available in the browser URL bar.
            }
        }
    };

    return (
        <PublicLayout nav={nav}>
            <Head title={gallery.title} />

            <nav aria-label="Breadcrumb" className="font-sans text-sm">
                <ol className="flex items-center gap-2">
                    <li>
                        <Link href="/galleries" className="text-forest underline underline-offset-4">Photo galleries</Link>
                    </li>
                    <li aria-hidden="true" className="text-ink-soft">/</li>
                    <li aria-current="page" className="text-ink-soft">{gallery.title}</li>
                </ol>
            </nav>

            <header className="border-paper-edge mt-5 border-t border-b py-8 sm:py-10">
                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Photo essay · Los Sueños</p>
                <h1
                    className="font-display text-forest mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-semibold"
                    style={{ animation: reducedMotion ? 'none' : 'contact-title-enter 600ms var(--ease-quint) 60ms 1 both' }}
                >
                    {gallery.title}
                </h1>
                {gallery.description && (
                    <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">{gallery.description}</p>
                )}
                <div className="text-ink-soft mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-sm">
                    <span>{formatPhotoCount(photos.length)}</span>
                    {gallery.published_at && (
                        <>
                            <span aria-hidden="true">·</span>
                            <time dateTime={gallery.published_at}>{formatDate(gallery.published_at)}</time>
                        </>
                    )}
                    <button type="button" onClick={shareGallery} className="text-forest ml-auto inline-flex min-h-11 items-center gap-2 font-semibold">
                        {navigator.share ? <Share2 aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
                        Share
                    </button>
                </div>
                <span aria-hidden="true" className="bg-gold mt-4 block h-0.5 w-20 origin-left" />
            </header>

            {photos.length > 0 && (
                <section className="mt-8" aria-label="Gallery photographs">
                    <ul className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {photos.map((photo, index) => {
                            const alt = buildAltText(gallery.title, index, photos.length, photo.alt);
                            return (
                                <Reveal key={photo.id} as="li" delay={Math.min(Math.floor(index / 3) * 60, 400)}>
                                    <figure>
                                        <button
                                            type="button"
                                            onClick={(event) => openPhoto(index, event.currentTarget)}
                                            aria-label={`Open photo ${index + 1} of ${photos.length}: ${alt}`}
                                            className="bg-paper-edge focus-visible:outline-forest block w-full overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
                                        >
                                            <img
                                                src={photo.thumb}
                                                alt={alt}
                                                width={photo.width}
                                                height={photo.height}
                                                loading={index === 0 ? 'eager' : 'lazy'}
                                                fetchPriority={index === 0 ? 'high' : undefined}
                                                decoding="async"
                                                className="block h-auto w-full object-contain transition-transform duration-400 hover:scale-[1.03] focus-visible:scale-[1.03]"
                                            />
                                        </button>
                                        {(photo.caption || photo.credit_attribution) && (
                                            <figcaption className="mt-2 font-sans text-sm leading-6">
                                                {photo.caption && <p className="text-ink">{photo.caption}</p>}
                                                {photo.credit_attribution && <p className="text-ink-soft">{photo.credit_attribution}</p>}
                                            </figcaption>
                                        )}
                                    </figure>
                                </Reveal>
                            );
                        })}
                    </ul>
                </section>
            )}

            <Link
                href="/galleries"
                className="text-forest mt-12 inline-flex min-h-11 items-center gap-2 border-b border-forest font-sans text-sm font-semibold"
            >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Back to all galleries
            </Link>

            <Dialog open={selectedIndex !== null} onOpenChange={(open) => !open && closePhoto()}>
                <DialogContent hideClose className="fixed inset-0 z-50 h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 rounded-none border-0 bg-forest-deep p-0 text-white">
                    {selectedIndex !== null && (
                        <Lightbox
                            photos={photos}
                            title={gallery.title}
                            index={selectedIndex}
                            onClose={closePhoto}
                            onChange={changePhoto}
                            onShare={shareGallery}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}

function Lightbox({
    photos,
    title,
    index,
    onClose,
    onChange,
    onShare,
}: {
    photos: Photo[];
    title: string;
    index: number;
    onClose: () => void;
    onChange: (index: number) => void;
    onShare: () => Promise<void>;
}) {
    const reducedMotion = useReducedMotion();
    const photo = photos[index];
    const alt = buildAltText(title, index, photos.length, photo.alt);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft' && index > 0) onChange(index - 1);
            if (event.key === 'ArrowRight' && index < photos.length - 1) onChange(index + 1);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [index, onChange, photos.length]);

    useEffect(() => {
        const page = document.querySelector<HTMLElement>('.guest-public');
        const previousOverflow = document.body.style.overflow;
        page?.setAttribute('inert', '');
        document.body.style.overflow = 'hidden';
        return () => {
            page?.removeAttribute('inert');
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    return (
        <>
            <DialogTitle className="sr-only">Photo {index + 1} of {photos.length}, {title}</DialogTitle>
            <DialogDescription className="sr-only">{alt}</DialogDescription>
            <div className="flex h-full flex-col">
                <div className="flex h-16 shrink-0 items-center justify-between px-3 sm:px-5">
                    <p className="font-sans text-sm font-semibold" role="status" aria-live="polite">Photo {index + 1} of {photos.length}</p>
                    <div className="flex items-center gap-2">
                        <button type="button" onClick={onShare} aria-label="Share or copy photo link" className="flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <Share2 aria-hidden="true" className="size-5" />
                        </button>
                        <button type="button" onClick={onClose} aria-label="Close photo" className="flex size-11 items-center justify-center rounded-full border border-white/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <X aria-hidden="true" className="size-5" />
                        </button>
                    </div>
                </div>
                <div className="relative flex h-[calc(100dvh-4rem)] min-h-0 flex-1 items-center justify-center px-14 sm:px-20">
                    <button
                        type="button"
                        onClick={() => onChange(index - 1)}
                        disabled={index === 0}
                        aria-disabled={index === 0}
                        aria-label={index === 0 ? 'Previous photo unavailable' : `Previous photo, photo ${index} of ${photos.length}`}
                        className="absolute left-2 flex size-11 items-center justify-center rounded-full border border-white/30 disabled:opacity-40 sm:left-5"
                    >
                        <ArrowLeft aria-hidden="true" className="size-5" />
                    </button>
                    <img
                        src={photo.url}
                        alt={alt}
                        width={photo.width}
                        height={photo.height}
                        className="h-auto w-auto max-h-[calc(100dvh-5.5rem)] max-w-[calc(100vw-7rem)] object-contain sm:max-w-[calc(100vw-10rem)]"
                    />
                    <button
                        type="button"
                        onClick={() => onChange(index + 1)}
                        disabled={index === photos.length - 1}
                        aria-disabled={index === photos.length - 1}
                        aria-label={index === photos.length - 1 ? 'Next photo unavailable' : `Next photo, photo ${index + 2} of ${photos.length}`}
                        className="absolute right-2 flex size-11 items-center justify-center rounded-full border border-white/30 disabled:opacity-40 sm:right-5"
                    >
                        <ArrowRight aria-hidden="true" className="size-5" />
                    </button>
                </div>
                {(photo.caption || photo.credit_attribution) && (
                    <div className="shrink-0 px-5 py-4 text-center">
                        {photo.caption && <p className="font-serif text-sm leading-6 text-white/90">{photo.caption}</p>}
                        {photo.credit_attribution && <p className="mt-1 font-sans text-sm text-white/70">{photo.credit_attribution}</p>}
                    </div>
                )}
            </div>
        </>
    );
}
