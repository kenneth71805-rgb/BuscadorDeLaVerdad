import PublicLayout, { NavCategory } from '@/components/public-layout';
import { PublicEmptyState, PublicPageIntro } from '@/components/public-page-chrome';
import { Head, Link } from '@inertiajs/react';
import { Archive, ArrowRight, BookOpenText } from 'lucide-react';

type Props = { nav: NavCategory[]; years: { year: number; count: number }[] };

export default function Archives({ nav, years }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title="Archives" />
            <PublicPageIntro
                eyebrow="Stories that stay with us"
                title="The archives"
                description="Travel back through published stories by year and rediscover the reporting, ideas, and memories from our newsroom."
                icon={Archive}
            />
            {years.length === 0 ? (
                <PublicEmptyState
                    icon={BookOpenText}
                    title="The archive is just getting started"
                    description="Published stories will be gathered here as the newsroom builds its collection."
                />
            ) : (
                <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {years.map((y) => (
                        <li key={y.year}>
                            <Link
                                href={`/archives/${y.year}`}
                                className="group border-paper-edge hover:border-forest/30 flex items-center justify-between gap-4 rounded-2xl border bg-white/80 p-5 shadow-sm transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-6"
                            >
                                <span className="flex items-center gap-4">
                                    <span className="bg-paper-edge/70 text-forest flex size-12 shrink-0 items-center justify-center rounded-xl">
                                        <Archive aria-hidden="true" className="size-5" />
                                    </span>
                                    <span>
                                        <span className="font-display text-ink group-hover:text-forest block text-2xl font-semibold transition-colors">
                                            {y.year}
                                        </span>
                                        <span className="text-ink-soft mt-1 block font-sans text-xs">
                                            {y.count} {y.count === 1 ? 'story' : 'stories'}
                                        </span>
                                    </span>
                                </span>
                                <ArrowRight
                                    aria-hidden="true"
                                    className="text-forest size-5 shrink-0 transition-transform group-hover:translate-x-1"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            <aside className="border-paper-edge mt-8 flex flex-col gap-4 rounded-2xl border bg-white/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div>
                    <p className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.14em] uppercase">Prefer the printed edition?</p>
                    <p className="font-display text-ink mt-1 text-lg font-semibold">Browse complete publication issues.</p>
                </div>
                <Link
                    href="/issues"
                    className="bg-forest hover:bg-forest-deep inline-flex w-fit items-center gap-2 rounded-full px-4 py-2.5 font-sans text-sm font-semibold text-white transition-colors"
                >
                    View issues
                    <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
            </aside>
        </PublicLayout>
    );
}
