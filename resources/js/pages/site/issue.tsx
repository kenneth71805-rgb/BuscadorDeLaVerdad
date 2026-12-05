import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Download, FileText } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    issue: {
        title: string;
        issue_date: string;
        description: string | null;
        cover: { url: string; alt: string } | null;
        download_url: string;
        edition_type: 'pdf' | 'image';
        image_url: string | null;
        size_mb: number;
    };
};

export default function Issue({ nav, issue }: Props) {
    const editionLabel = issue.edition_type === 'pdf' ? 'PDF edition' : 'Image edition';

    return (
        <PublicLayout nav={nav}>
            <Head title={issue.title} />

            <div className="mx-auto max-w-6xl">
                <Link
                    href="/issues"
                    className="text-forest hover:text-forest-deep focus-visible:ring-forest inline-flex items-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    All publication issues
                </Link>

                <article className="border-paper-edge mt-5 overflow-hidden rounded-3xl border bg-white shadow-[0_18px_60px_-32px_rgba(28,25,23,0.28)]">
                    <header className="bg-forest relative isolate overflow-hidden text-white">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-32 -right-20 size-96 rounded-full border border-white/10"
                        >
                            <span className="absolute inset-8 rounded-full border border-white/10" />
                            <span className="absolute inset-16 rounded-full border border-white/10" />
                        </div>

                        <div className="relative grid gap-8 px-5 py-8 sm:px-9 sm:py-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-center lg:px-14 lg:py-14">
                            <div className="min-w-0">
                                <p className="flex items-center gap-2 font-sans text-[0.65rem] font-semibold tracking-[0.18em] text-white/75 uppercase sm:text-xs">
                                    <BookOpen aria-hidden="true" className="text-brass size-4" />
                                    The complete edition
                                </p>
                                <span aria-hidden="true" className="bg-brass mt-5 block h-0.5 w-12" />
                                <h1 className="font-display mt-5 text-3xl leading-[1.08] font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                    {issue.title}
                                </h1>
                                {issue.description && (
                                    <p className="mt-5 max-w-3xl text-sm leading-7 text-white/80 sm:text-base">{issue.description}</p>
                                )}
                            </div>

                            <aside className="rounded-2xl border border-white/20 bg-white/[0.08] p-3 shadow-lg backdrop-blur-sm">
                                {issue.cover ? (
                                    <img src={issue.cover.url} alt={issue.cover.alt} className="aspect-[4/3] w-full rounded-xl object-cover" />
                                ) : (
                                    <div className="bg-forest-deep/60 flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-xl border border-white/10">
                                        <span className="border-brass/60 text-brass flex size-12 items-center justify-center rounded-full border">
                                            <BookOpen aria-hidden="true" className="size-5" />
                                        </span>
                                        <span className="font-sans text-[0.62rem] font-semibold tracking-[0.18em] text-white/70 uppercase">
                                            Los Sueños · Publication
                                        </span>
                                    </div>
                                )}

                                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/15 px-1 pt-3">
                                    <div className="flex items-start gap-2">
                                        <CalendarDays aria-hidden="true" className="text-brass mt-0.5 size-4 shrink-0" />
                                        <div>
                                            <p className="font-sans text-[0.58rem] font-semibold tracking-[0.12em] text-white/60 uppercase">
                                                Issue date
                                            </p>
                                            <time dateTime={issue.issue_date} className="mt-1 block text-xs font-medium text-white">
                                                {formatDate(issue.issue_date)}
                                            </time>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="font-sans text-[0.58rem] font-semibold tracking-[0.12em] text-white/60 uppercase">Format</p>
                                        <p className="mt-1 text-xs font-medium text-white">{editionLabel}</p>
                                        <p className="mt-0.5 font-sans text-[0.65rem] text-white/65">{issue.size_mb} MB</p>
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </header>

                    <section className="space-y-6 px-5 py-7 sm:px-8 sm:py-9 lg:px-14 lg:py-11" aria-labelledby="edition-heading">
                        <div className="border-paper-edge flex flex-col gap-4 border-b pb-5 md:flex-row md:items-end md:justify-between">
                            <div>
                                <p className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.16em] uppercase">From the archive</p>
                                <h2 id="edition-heading" className="font-display text-forest mt-2 text-2xl font-semibold sm:text-3xl">
                                    Read the full issue
                                </h2>
                                <p className="text-ink-soft mt-2 max-w-2xl text-sm leading-6">
                                    {issue.image_url
                                        ? 'View the complete image edition below or download a copy to keep.'
                                        : 'Download the complete publication edition to read offline.'}
                                </p>
                            </div>
                            <a
                                href={issue.download_url}
                                download
                                aria-label={`Download ${editionLabel} (${issue.size_mb} MB)`}
                                className="bg-forest hover:bg-forest-deep focus-visible:ring-forest inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
                            >
                                <Download aria-hidden="true" className="size-4" />
                                Download {issue.edition_type === 'pdf' ? 'PDF' : 'image'}
                                <span className="text-xs text-white/70">· {issue.size_mb} MB</span>
                            </a>
                        </div>

                        {issue.image_url ? (
                            <figure className="border-paper-edge bg-paper/70 rounded-2xl border p-3 sm:p-5">
                                <div className="border-paper-edge overflow-hidden rounded-xl border bg-white p-2 shadow-sm sm:p-4">
                                    <img
                                        src={issue.image_url}
                                        alt={`${issue.title} complete image edition`}
                                        loading="lazy"
                                        className="mx-auto block h-auto max-h-[1050px] w-auto max-w-full object-contain"
                                    />
                                </div>
                                <figcaption className="text-ink-soft flex flex-wrap items-center justify-between gap-2 px-1 pt-3 font-sans text-xs">
                                    <span>Complete image edition</span>
                                    <span>{issue.size_mb} MB</span>
                                </figcaption>
                            </figure>
                        ) : (
                            <div className="border-paper-edge bg-paper/70 flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:p-7">
                                <span className="bg-forest/10 text-forest flex size-14 shrink-0 items-center justify-center rounded-2xl">
                                    <FileText aria-hidden="true" className="size-7" />
                                </span>
                                <div>
                                    <h3 className="font-display text-ink text-xl font-semibold">PDF edition ready</h3>
                                    <p className="text-ink-soft mt-1 text-sm leading-6">
                                        The complete issue is available as a secure download. Use the button above to save it to your device.
                                    </p>
                                </div>
                            </div>
                        )}
                    </section>

                    <footer className="border-paper-edge bg-paper/60 flex flex-col gap-3 border-t px-5 py-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-14">
                        <p className="text-ink-soft text-sm">A complete edition from the Los Sueños archive.</p>
                        <Link
                            href="/issues"
                            className="text-forest hover:text-forest-deep focus-visible:ring-forest inline-flex w-fit items-center gap-2 rounded-full text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none"
                        >
                            Browse all issues
                            <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                    </footer>
                </article>
            </div>
        </PublicLayout>
    );
}
