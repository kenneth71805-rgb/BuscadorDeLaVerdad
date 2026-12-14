import IssueCard from '@/components/issue-card';
import PublicLayout, { NavCategory } from '@/components/public-layout';
import Reveal from '@/components/reveal';
import { PublicEmptyState } from '@/components/public-page-chrome';
import PublicPagination from '@/components/public-pagination';
import { getIssueLayout, IssueSummary } from '@/lib/issues';
import { Head } from '@inertiajs/react';
import { BookOpenCheck } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    issues: {
        data: IssueSummary[];
        links: { url: string | null; label: string; active: boolean }[];
        from: number | null;
        to: number | null;
        total: number;
        current_page: number;
        last_page: number;
    };
};

export default function Issues({ nav, issues }: Props) {
    const layout = getIssueLayout(issues.data.length);
    const firstCover = issues.data[0]?.cover?.url;

    return (
        <PublicLayout nav={nav}>
            <Head title="Publication issues">
                <meta name="description" content="Explore and download complete editions of Los Sueños." />
                <link rel="canonical" href="/issues" />
                {firstCover && <meta property="og:image" content={firstCover} />}
            </Head>

            <header className="border-paper-edge border-t border-b py-8 sm:py-10">
                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">From print to page</p>
                <h1 className="font-display text-forest mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-semibold">
                    Publication issues
                </h1>
                <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">
                    Complete editions of Los Sueños and the stories collected in each issue.
                </p>
                <span aria-hidden="true" className="bg-gold mt-6 block h-0.5 w-20 origin-left" />
            </header>

            {layout === 'empty' ? (
                <PublicEmptyState
                    icon={BookOpenCheck}
                    title="The next edition is in the works"
                    description="There are no published issues to browse just yet. Check back when the newsroom releases its next edition."
                />
            ) : (
                <section className="mt-8" aria-labelledby="latest-issues">
                    <div className="border-paper-edge mb-6 flex items-end justify-between border-t pt-5">
                        <div className="flex items-end gap-3">
                            <span aria-hidden="true" className="text-brass-text font-display text-2xl leading-none">01</span>
                            <div>
                                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">The archive</p>
                                <h2 id="latest-issues" className="font-display text-forest mt-1 text-[clamp(1.875rem,4vw,2.5rem)] leading-tight">Latest issues</h2>
                            </div>
                        </div>
                    </div>

                    {layout === 'feature' ? (
                        <Reveal>
                            <ul className="grid">
                                <li><IssueCard issue={issues.data[0]} feature /></li>
                            </ul>
                        </Reveal>
                    ) : (
                        <Reveal>
                            <ul className={`grid items-stretch gap-6 ${layout === 'two' ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}`}>
                                {issues.data.map((issue) => (
                                    <li key={issue.slug} className="h-full"><IssueCard issue={issue} /></li>
                                ))}
                            </ul>
                        </Reveal>
                    )}
                </section>
            )}

            {issues.last_page > 1 && (
                <PublicPagination
                    ariaLabel="Issue pages"
                    links={issues.links}
                    summary={issues.from && issues.to ? `Showing ${issues.from}–${issues.to} of ${issues.total}` : undefined}
                />
            )}
        </PublicLayout>
    );
}
