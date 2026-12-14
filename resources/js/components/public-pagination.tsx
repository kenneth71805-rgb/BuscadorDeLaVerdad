import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export default function PublicPagination({ links, summary, ariaLabel = 'Pagination' }: { links: PaginationLink[]; summary?: string; ariaLabel?: string }) {
    const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');
    const visibleLinks = links.filter((link) => link.url || link.label.includes('Previous') || link.label.includes('Next'));

    return (
        <nav aria-label={ariaLabel} className="mt-12 flex flex-col items-center gap-4">
            {summary && <p className="text-ink-soft font-sans text-sm">{summary}</p>}
            <div className="flex items-center justify-center gap-2">
                {visibleLinks.map((link) => {
                    const label = pageLabel(link.label);
                    const isPrevious = label.includes('Previous') || label.includes('«');
                    const isNext = label.includes('Next') || label.includes('»');
                    const isEllipsis = label === '...';

                    if (isEllipsis) {
                        return (
                            <span
                                key={label}
                                aria-hidden="true"
                                className="hidden h-10 min-w-10 items-center justify-center px-2 font-sans text-sm sm:inline-flex"
                            >
                                &hellip;
                            </span>
                        );
                    }

                    if (!link.url) {
                        return (
                            <span
                                key={label}
                                aria-disabled="true"
                                className="border-paper-edge text-ink-soft inline-flex h-10 min-w-10 items-center justify-center rounded-lg border bg-white/60 px-3 font-sans text-sm opacity-50"
                            >
                                {isPrevious ? <ChevronLeft aria-hidden="true" className="size-4" /> : null}
                                <span className="hidden sm:inline">{isPrevious ? 'Previous' : isNext ? 'Next' : label}</span>
                                {isNext ? <ChevronRight aria-hidden="true" className="size-4" /> : null}
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={label}
                            href={link.url}
                            aria-label={isPrevious ? 'Previous page' : isNext ? 'Next page' : `Page ${label}`}
                            aria-current={link.active ? 'page' : undefined}
                            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 font-sans text-sm font-semibold transition-colors ${
                                link.active
                                    ? 'border-forest bg-forest text-white'
                                    : 'border-paper-edge text-forest hover:border-forest/60 hover:bg-paper bg-white'
                            } ${isPrevious || isNext ? '' : 'hidden sm:inline-flex'} ${isPrevious || isNext ? 'gap-1.5' : ''}`}
                        >
                            {isPrevious ? <ChevronLeft aria-hidden="true" className="size-4" /> : null}
                            <span className={isPrevious || isNext ? '' : ''}>{isPrevious ? 'Previous' : isNext ? 'Next' : label}</span>
                            {isNext ? <ChevronRight aria-hidden="true" className="size-4" /> : null}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
