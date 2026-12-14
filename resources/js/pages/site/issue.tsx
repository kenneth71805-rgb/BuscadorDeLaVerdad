import IssueCard from '@/components/issue-card';
import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import Reveal from '@/components/reveal';
import { formatFileSize, IssueSummary, splitHeadline } from '@/lib/issues';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { useState } from 'react';

type IssueDetail = {
    slug: string;
    title: string;
    issue_date: string;
    description: string | null;
    cover: IssueSummary['cover'];
    download_url: string;
    edition_type: 'pdf' | 'image';
    image_url: string | null;
    file_size: number | null;
    page_count: number | null;
};

type Props = {
    nav: NavCategory[];
    issue: IssueDetail;
    previousIssue: IssueSummary | null;
    nextIssue: IssueSummary | null;
    moreIssues: IssueSummary[];
};

export default function Issue({ nav, issue, previousIssue, nextIssue, moreIssues }: Props) {
    const [summaryExpanded, setSummaryExpanded] = useState(false);
    const [downloadStatus, setDownloadStatus] = useState('');
    const headline = splitHeadline(issue.title);
    const fileSize = formatFileSize(issue.file_size);
    const editionLabel = issue.edition_type === 'pdf' ? 'PDF' : 'Image';

    const requestDownload = () => {
        setDownloadStatus('Download requested. Check your downloads folder.');
    };

    const hasDiscovery = previousIssue || nextIssue || moreIssues.length > 0;
    const coverImage = issue.cover?.url;

    return (
        <PublicLayout nav={nav}>
            <Head title={headline.main}>
                {issue.description && <meta name="description" content={issue.description} />}
                <link rel="canonical" href={`/issues/${issue.slug}`} />
                {coverImage && <meta property="og:image" content={coverImage} />}
            </Head>

            <article>
                <header className="bg-forest-deep -mx-4 text-white sm:-mx-6 lg:-mx-8">
                    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                        <nav aria-label="Breadcrumb" className="font-sans text-sm">
                            <ol className="flex items-center gap-2 text-white/75">
                                <li><Link href="/issues" className="underline underline-offset-4 hover:text-white">Issues</Link></li>
                                <li aria-hidden="true">/</li>
                                <li aria-current="page" className="max-w-[36ch] truncate text-white/90">{headline.main}</li>
                            </ol>
                        </nav>

                        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start">
                            <div className="min-w-0 lg:col-span-8">
                                <p className="text-gold font-sans text-xs font-semibold tracking-[0.16em] uppercase">Complete edition</p>
                                <span aria-hidden="true" className="bg-gold mt-4 block h-0.5 w-16 origin-left" />
                                <h1 className="font-display mt-5 text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.02] font-semibold">
                                    {headline.main}
                                </h1>
                                {headline.subtitle && (
                                    <p className="mt-3 max-w-3xl font-serif text-[clamp(1.25rem,2vw,1.75rem)] leading-tight text-white/90">
                                        {headline.subtitle}
                                    </p>
                                )}

                                {issue.description && (
                                    <div className="mt-6">
                                        <p
                                            id="issue-summary"
                                            className={`max-w-[68ch] font-serif text-[18px] leading-7 text-white/90 ${summaryExpanded ? '' : 'line-clamp-5'}`}
                                        >
                                            {issue.description}
                                        </p>
                                        {issue.description.length > 260 && (
                                            <button
                                                type="button"
                                                aria-expanded={summaryExpanded}
                                                aria-controls="issue-summary"
                                                onClick={() => setSummaryExpanded((expanded) => !expanded)}
                                                className="text-gold mt-3 inline-flex min-h-11 items-center font-sans text-sm font-semibold underline underline-offset-4"
                                            >
                                                {summaryExpanded ? 'Read less' : 'Read more'}
                                            </button>
                                        )}
                                    </div>
                                )}

                                <div className="mt-6 flex flex-wrap items-center gap-3">
                                    <a
                                        href={issue.download_url}
                                        download
                                        onClick={requestDownload}
                                        aria-label={`Download ${editionLabel}${fileSize ? `, ${fileSize}` : ''}`}
                                        className="issue-download bg-gold text-forest-deep inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-5 py-3 font-sans text-sm font-bold shadow-none transition-[transform,opacity] duration-120 active:scale-[0.98] hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                                    >
                                        <Download aria-hidden="true" className="size-4 transition-transform duration-120 group-hover:translate-y-1" />
                                        Download {editionLabel}
                                    </a>
                                    {fileSize && (
                                        <span className="font-sans text-sm text-white/85" aria-hidden="true">{fileSize}</span>
                                    )}
                                </div>
                                <p role="status" aria-live="polite" className="mt-3 min-h-5 font-sans text-sm text-white/80">
                                    {downloadStatus}
                                </p>
                            </div>

                            <aside className="lg:col-span-4">
                                {issue.cover ? (
                                    <img
                                        src={issue.cover.url}
                                        alt={issue.cover.alt || `Cover of ${headline.main}`}
                                        width={issue.cover.width ?? 900}
                                        height={issue.cover.height ?? 1200}
                                        fetchPriority="high"
                                        decoding="async"
                                        className={`issue-cover-fade mx-auto block aspect-[3/4] w-full max-w-[17rem] rounded-lg bg-white/10 ${issue.cover.is_front_page || !issue.cover.focal ? 'object-contain' : 'object-cover'}`}
                                        style={issue.cover.focal ? { objectPosition: `${issue.cover.focal.x}% ${issue.cover.focal.y}%` } : undefined}
                                    />
                                ) : (
                                    <div className="text-white font-display mx-auto flex aspect-[3/4] w-full max-w-[17rem] items-center justify-center rounded-lg border border-white/15 bg-white/5 px-5 text-center text-xl">
                                        Los Sueños
                                    </div>
                                )}
                                <dl className="mx-auto mt-5 grid max-w-[17rem] grid-cols-2 gap-x-4 gap-y-4 border-t border-white/20 pt-4 font-sans text-sm">
                                    <div>
                                        <dt className="text-white/65 text-xs font-semibold tracking-[0.12em] uppercase">Issue date</dt>
                                        <dd className="mt-1"><time dateTime={issue.issue_date}>{formatDate(`${issue.issue_date}T12:00:00`)}</time></dd>
                                    </div>
                                    <div>
                                        <dt className="text-white/65 text-xs font-semibold tracking-[0.12em] uppercase">Format</dt>
                                        <dd className="mt-1">{editionLabel}</dd>
                                    </div>
                                    {fileSize && (
                                        <div>
                                            <dt className="text-white/65 text-xs font-semibold tracking-[0.12em] uppercase">File size</dt>
                                            <dd className="mt-1">{fileSize}</dd>
                                        </div>
                                    )}
                                    {issue.page_count && (
                                        <div>
                                            <dt className="text-white/65 text-xs font-semibold tracking-[0.12em] uppercase">Pages</dt>
                                            <dd className="mt-1">{issue.page_count}</dd>
                                        </div>
                                    )}
                                </dl>
                            </aside>
                        </div>
                    </div>
                </header>
            </article>

            {hasDiscovery && (
                <section className="mt-12" aria-label="Issue discovery">
                    {(previousIssue || nextIssue) && (
                        <nav aria-label="Adjacent issues" className="border-paper-edge grid gap-4 border-t border-b py-5 sm:grid-cols-2">
                            {previousIssue ? (
                                <Link href={previousIssue.url} className="text-forest group flex min-h-11 items-center gap-3 font-sans text-sm font-semibold">
                                    <ArrowLeft aria-hidden="true" className="size-4 transition-transform group-hover:-translate-x-1" />
                                    <span><span className="text-ink-soft block text-xs font-normal">Previous issue</span>{splitHeadline(previousIssue.title).main}</span>
                                </Link>
                            ) : <span />}
                            {nextIssue ? (
                                <Link href={nextIssue.url} className="text-forest group flex min-h-11 items-center justify-end gap-3 text-right font-sans text-sm font-semibold sm:text-right">
                                    <span><span className="text-ink-soft block text-xs font-normal">Next issue</span>{splitHeadline(nextIssue.title).main}</span>
                                    <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
                                </Link>
                            ) : null}
                        </nav>
                    )}

                    {moreIssues.length > 0 && (
                        <div className="mt-10">
                            <div className="border-paper-edge flex items-end justify-between border-t pt-5">
                                <div className="flex items-end gap-3">
                                    <span aria-hidden="true" className="text-brass-text font-display text-2xl leading-none">02</span>
                                    <div>
                                        <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Keep reading</p>
                                        <h2 className="font-display text-forest mt-1 text-[clamp(1.875rem,4vw,2.5rem)] leading-tight">More issues</h2>
                                    </div>
                                </div>
                            </div>
                            <Reveal>
                                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {moreIssues.map((moreIssue) => (
                                        <li key={moreIssue.slug} className="h-full"><IssueCard issue={moreIssue} /></li>
                                    ))}
                                </ul>
                            </Reveal>
                        </div>
                    )}

                    <Link href="/issues" className="text-forest mt-8 inline-flex min-h-11 items-center gap-2 border-b border-forest font-sans text-sm font-semibold">
                        Browse all issues
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </section>
            )}
        </PublicLayout>
    );
}
