import { formatDate } from '@/components/public-layout';
import { IssueSummary, normalizeHeadline } from '@/lib/issues';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

export default function IssueCard({ issue, feature = false }: { issue: IssueSummary; feature?: boolean }) {
    const title = normalizeHeadline(issue.title);
    const focal = issue.cover?.focal ? `${issue.cover.focal.x}% ${issue.cover.focal.y}%` : undefined;

    return (
        <Link
            href={issue.url}
            className={`issue-card group block h-full ${feature ? 'md:grid md:grid-cols-[40%_1fr] md:items-stretch md:gap-8' : ''}`}
        >
            <div className="issue-cover border-paper-edge relative aspect-[3/4] overflow-hidden rounded-lg border bg-paper-edge/30">
                {issue.cover ? (
                    <img
                        src={issue.cover.url}
                        alt={issue.cover.alt || `Cover of ${title}`}
                        width={issue.cover.width ?? 900}
                        height={issue.cover.height ?? 1200}
                        loading="lazy"
                        decoding="async"
                        className="block h-full w-full object-cover transition-transform duration-200 motion-reduce:transition-none group-hover:scale-[1.02]"
                        style={focal ? { objectPosition: focal } : undefined}
                    />
                ) : (
                    <div className="text-forest font-display flex h-full items-center justify-center px-5 text-center text-xl">
                        Los Sueños
                    </div>
                )}
            </div>
            <div className={`flex min-h-0 flex-1 flex-col ${feature ? 'md:py-4' : 'pt-4'}`}>
                <h2 className="font-display text-forest line-clamp-3 text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.12] font-semibold group-hover:underline group-hover:underline-offset-4 group-hover:decoration-1">
                    {title}
                </h2>
                {issue.description && (
                    <p className="text-ink-soft mt-3 line-clamp-3 max-w-[65ch] font-serif text-base leading-7">
                        {issue.description}
                    </p>
                )}
                <div className="mt-auto flex min-h-11 items-end justify-between gap-3 pt-6">
                    <div>
                        <time dateTime={issue.issue_date} className="text-ink-soft block font-sans text-sm">
                            {formatDate(`${issue.issue_date}T12:00:00`)}
                        </time>
                        {issue.page_count ? (
                            <span className="text-ink-soft mt-1 block font-sans text-sm">
                                {issue.page_count} {issue.page_count === 1 ? 'page' : 'pages'}
                            </span>
                        ) : null}
                    </div>
                    <span className="text-forest inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold">
                        Read issue
                        <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-240 group-hover:translate-x-1" />
                    </span>
                </div>
            </div>
        </Link>
    );
}
