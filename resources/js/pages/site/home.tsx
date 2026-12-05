import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

type Props = {
    nav: NavCategory[];
    lead: Card | null;
    latest: Card[];
    sections: { name: string; slug: string; stories: Card[] }[];
    galleries: { title: string; url: string; cover: { url: string; alt: string } }[];
    events: { title: string; location: string | null; starts_at: string; category: string | null }[];
    issues: { title: string; slug: string; url: string; issue_date: string; cover: { url: string; alt: string } | null }[];
};

export default function Home({ nav, lead, latest, sections, galleries, events, issues }: Props) {
    const [latestPage, setLatestPage] = useState(0);
    const latestPageCount = Math.ceil(latest.length / 2);
    const visibleLatest = latest.slice(latestPage * 2, latestPage * 2 + 2);
    const featuredEvent = events[0];
    const featuredEventDate = featuredEvent ? new Date(featuredEvent.starts_at) : null;

    return (
        <PublicLayout nav={nav}>
            <Head title="Home" />

            {lead ? (
                <section className="grid items-start gap-6 lg:grid-cols-12" aria-labelledby="lead-story">
                    <article className="border-paper-edge group/lead shadow-card overflow-hidden rounded-xl border bg-white lg:col-span-8">
                        {lead.image ? (
                            <Link href={lead.url} className="group bg-forest-deep relative block overflow-hidden">
                                <img
                                    src={lead.image.url}
                                    alt={lead.image.alt}
                                    width={lead.image.width}
                                    height={lead.image.height}
                                    className="aspect-[16/7] w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                                />
                                <div
                                    aria-hidden="true"
                                    className="from-forest-deep/25 absolute inset-0 bg-gradient-to-t via-transparent to-transparent opacity-70"
                                />
                            </Link>
                        ) : (
                            <Link href={lead.url} className="bg-forest-deep relative block aspect-[16/10] overflow-hidden text-white">
                                <div aria-hidden="true" className="absolute inset-0 border-[1.25rem] border-white/5" />
                                <span className="absolute bottom-7 left-7 font-sans text-[0.65rem] font-semibold tracking-[0.18em] text-white/65 uppercase">
                                    Los Sueños · Editorial report
                                </span>
                            </Link>
                        )}
                        <div className="px-5 py-6 sm:px-8 sm:py-8 lg:px-9">
                            <Link
                                href={`/${lead.category.slug}`}
                                className="bg-forest/8 text-forest hover:bg-forest inline-flex items-center rounded-full px-3.5 py-2 font-sans text-[0.65rem] font-bold tracking-[0.14em] uppercase transition-colors hover:text-white"
                            >
                                {lead.category.name}
                            </Link>
                            <h1
                                id="lead-story"
                                className="font-display text-ink mt-4 line-clamp-3 max-w-3xl text-3xl leading-tight font-semibold tracking-tight md:text-4xl"
                            >
                                <Link
                                    href={lead.url}
                                    className="decoration-forest/25 hover:text-forest decoration-2 underline-offset-8 transition-colors hover:underline"
                                >
                                    {lead.title}
                                </Link>
                            </h1>
                            {(lead.subtitle || lead.excerpt) && (
                                <p className="text-ink-soft mt-4 line-clamp-2 max-w-2xl font-serif text-lg leading-7">
                                    {lead.subtitle || lead.excerpt}
                                </p>
                            )}
                            <div className="border-paper-edge mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                                <div className="flex items-center gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="bg-forest flex size-9 shrink-0 items-center justify-center rounded-full font-sans text-xs font-bold text-white"
                                    >
                                        {lead.author.charAt(0).toUpperCase()}
                                    </span>
                                    <div className="font-sans text-xs leading-5">
                                        <p className="text-ink font-bold">{lead.author}</p>
                                        <p className="text-ink-soft">
                                            <time>{formatDate(lead.published_at)}</time>
                                            <span aria-hidden="true"> · </span>
                                            {lead.minutes} min read
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    href={lead.url}
                                    className="bg-forest hover:bg-forest-deep inline-flex h-11 items-center gap-2 rounded-full px-5 font-sans text-sm font-bold text-white shadow-[0_10px_24px_-14px_rgba(20,83,45,0.95)] transition-[background-color,transform] hover:-translate-y-0.5"
                                >
                                    Read full story
                                    <ArrowRight aria-hidden="true" className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </article>

                    <aside aria-labelledby="latest-heading" className="border-paper-edge shadow-card rounded-xl border bg-white p-5 lg:col-span-4">
                        <div className="border-paper-edge mb-4 flex items-end justify-between border-b pb-4">
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">From the desk</p>
                                <h2 id="latest-heading" className="font-display text-forest mt-1 text-[1.75rem] leading-tight">
                                    Latest stories
                                </h2>
                            </div>
                            <Link href="/archives" className="text-forest font-sans text-xs font-semibold underline underline-offset-4">
                                View all
                            </Link>
                        </div>
                        {latest.length === 0 ? (
                            <p className="text-ink-soft border-paper-edge border-t py-6 text-sm">More reporting is coming soon.</p>
                        ) : (
                            <ul aria-live="polite" className="space-y-2.5">
                                {visibleLatest.map((story) => (
                                    <li
                                        key={story.url}
                                        className="border-paper-edge group bg-paper hover:border-forest/25 grid grid-cols-[minmax(0,1fr)_4.75rem] gap-3 rounded-lg border p-3 transition-[border-color,box-shadow,transform] hover:shadow-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-brass-text font-sans text-[0.61rem] font-semibold tracking-[0.12em] uppercase">
                                                {story.category.name}
                                            </p>
                                            <h3 className="font-display mt-1 text-[1.08rem] leading-[1.25]">
                                                <Link href={story.url} className="group-hover:text-forest transition-colors">
                                                    {story.title}
                                                </Link>
                                            </h3>
                                            <time className="text-ink-soft mt-2 block font-sans text-[0.68rem]">
                                                {formatDate(story.published_at)}
                                            </time>
                                        </div>
                                        {story.image ? (
                                            <Link href={story.url} className="overflow-hidden rounded-md">
                                                <img
                                                    src={story.image.url}
                                                    alt=""
                                                    loading="lazy"
                                                    className="aspect-[4/5] h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            </Link>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {latest.length > 0 && (
                            <div className="border-paper-edge mt-4 flex items-center justify-between border-t pt-3">
                                <p className="text-ink-soft font-sans text-xs" aria-live="polite">
                                    {latestPage * 2 + 1}–{Math.min(latestPage * 2 + 2, latest.length)} of {latest.length}
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setLatestPage((page) => Math.max(0, page - 1))}
                                        disabled={latestPage === 0}
                                        aria-label="Show previous recent stories"
                                        className="border-paper-edge text-forest hover:bg-paper flex size-9 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <ChevronLeft aria-hidden="true" className="size-4" />
                                    </button>
                                    <span className="text-ink-soft min-w-12 text-center font-sans text-xs">
                                        {latestPage + 1} / {latestPageCount}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setLatestPage((page) => Math.min(latestPageCount - 1, page + 1))}
                                        disabled={latestPage >= latestPageCount - 1}
                                        aria-label="Show next recent stories"
                                        className="border-paper-edge text-forest hover:bg-paper flex size-9 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        <ChevronRight aria-hidden="true" className="size-4" />
                                    </button>
                                </div>
                            </div>
                        )}
                        {featuredEvent && featuredEventDate && (
                            <section aria-labelledby="featured-event-heading" className="border-paper-edge bg-paper mt-4 rounded-lg border p-4">
                                <div className="mb-3 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-brass-text font-sans text-xs font-semibold tracking-widest uppercase">On campus</p>
                                        <h3 id="featured-event-heading" className="font-display text-forest mt-1 text-lg leading-tight">
                                            Coming up next
                                        </h3>
                                    </div>
                                    <Link
                                        href="/events"
                                        className="text-forest inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold"
                                    >
                                        View events
                                        <ArrowRight aria-hidden="true" className="size-3.5" />
                                    </Link>
                                </div>
                                <div className="flex items-center gap-3">
                                    <time
                                        dateTime={featuredEvent.starts_at}
                                        className="bg-forest flex size-12 shrink-0 flex-col items-center justify-center rounded-lg text-white"
                                    >
                                        <span className="font-sans text-xs font-semibold uppercase">
                                            {featuredEventDate.toLocaleDateString(undefined, { month: 'short' })}
                                        </span>
                                        <span className="font-display text-xl leading-none">
                                            {featuredEventDate.toLocaleDateString(undefined, { day: '2-digit' })}
                                        </span>
                                    </time>
                                    <div className="min-w-0">
                                        <p className="font-display line-clamp-2 text-base leading-tight">{featuredEvent.title}</p>
                                        <p className="text-ink-soft mt-1 font-sans text-xs">
                                            {featuredEventDate.toLocaleString(undefined, {
                                                hour: 'numeric',
                                                minute: '2-digit',
                                            })}
                                            {featuredEvent.location ? ` · ${featuredEvent.location}` : ''}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        )}
                    </aside>
                </section>
            ) : (
                <section className="border-paper-edge grid min-h-[21rem] place-items-center border-y py-16 text-center">
                    <div className="max-w-xl">
                        <p className="text-brass-text text-xs font-semibold tracking-[0.22em] uppercase">The newsroom is at work</p>
                        <h1 className="font-display text-forest mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-[1] font-semibold">
                            The next story is taking shape.
                        </h1>
                        <p className="text-ink-soft mx-auto mt-5 max-w-lg leading-7">
                            Fresh reporting will appear here as soon as our editors publish it.
                        </p>
                        <div className="mt-7 flex justify-center gap-5 font-sans text-sm font-semibold">
                            <Link href="/archives" className="text-forest underline underline-offset-4">
                                Explore archives
                            </Link>
                            <Link href="/about" className="text-forest underline underline-offset-4">
                                About the publication
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {sections.map((section) => {
                const literary = /column|literary/i.test(`${section.name} ${section.slug}`);
                const photo = /photo|photojournal/i.test(`${section.name} ${section.slug}`);
                return (
                    <section key={section.slug} className="mt-16 md:mt-20" aria-labelledby={`sec-${section.slug}`}>
                        <div className="border-forest mb-6 flex flex-col items-start justify-between gap-4 border-t-2 pt-5 sm:flex-row sm:items-end">
                            <div className="flex items-center gap-3">
                                <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                                <div>
                                    <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">
                                        Newsroom section
                                    </p>
                                    <h2 id={`sec-${section.slug}`} className="font-display text-forest mt-1 text-3xl leading-tight sm:text-4xl">
                                        {section.name}
                                    </h2>
                                </div>
                            </div>
                            <Link
                                href={`/${section.slug}`}
                                className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white"
                            >
                                View all
                                <ArrowRight aria-hidden="true" className="ml-1 size-3.5" />
                            </Link>
                        </div>
                        {literary ? (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {section.stories.map((story) => (
                                    <article
                                        key={story.url}
                                        className="border-paper-edge group hover:border-forest/20 rounded-xl border bg-white p-6 shadow-[0_16px_40px_-32px_rgba(20,83,45,0.5)] transition-[border-color,transform,box-shadow] hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <p className="text-brass-text font-sans text-[0.64rem] font-bold tracking-[0.12em] uppercase">
                                            {formatDate(story.published_at)}
                                        </p>
                                        <h3 className="font-display mt-3 text-2xl leading-[1.12]">
                                            <Link
                                                href={story.url}
                                                className="decoration-forest/25 group-hover:text-forest decoration-2 underline-offset-4 transition-colors group-hover:underline"
                                            >
                                                {story.title}
                                            </Link>
                                        </h3>
                                        <p className="text-ink-soft mt-4 line-clamp-3 text-sm leading-6">{story.excerpt}</p>
                                        <div className="border-paper-edge mt-5 flex items-center gap-2 border-t pt-4">
                                            <span
                                                aria-hidden="true"
                                                className="bg-forest flex size-7 items-center justify-center rounded-full font-sans text-[0.65rem] font-bold text-white"
                                            >
                                                {story.author.charAt(0).toUpperCase()}
                                            </span>
                                            <p className="text-ink font-sans text-xs font-bold">{story.author}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : photo ? (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {section.stories.map((story) => (
                                    <article key={story.url}>
                                        {story.image && (
                                            <Link href={story.url} className="group relative block overflow-hidden rounded-xl">
                                                <img
                                                    src={story.image.url}
                                                    alt={story.image.alt}
                                                    loading="lazy"
                                                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                                                />
                                            </Link>
                                        )}
                                        <div className="border-paper-edge border-b pt-4 pb-4">
                                            <h3 className="font-display text-xl leading-tight sm:text-2xl">
                                                <Link href={story.url} className="hover:text-forest transition-colors">
                                                    {story.title}
                                                </Link>
                                            </h3>
                                            {story.image?.credit_attribution && (
                                                <p className="text-ink-soft mt-2 font-sans text-[0.68rem]">{story.image.credit_attribution}</p>
                                            )}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-3">
                                {section.stories.map((story) => (
                                    <article
                                        key={story.url}
                                        className="border-paper-edge group shadow-card flex h-full flex-col overflow-hidden rounded-xl border bg-white"
                                    >
                                        {story.image && (
                                            <Link href={story.url} className="block overflow-hidden">
                                                <img
                                                    src={story.image.url}
                                                    alt={story.image.alt}
                                                    loading="lazy"
                                                    className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                                                />
                                            </Link>
                                        )}
                                        <div className="flex h-full flex-col p-5 md:p-6">
                                            <p className="text-brass-text font-sans text-[0.62rem] font-bold tracking-[0.12em] uppercase">
                                                {story.category.name}
                                            </p>
                                            <h3 className="font-display mt-2 line-clamp-2 text-2xl leading-[1.08]">
                                                <Link
                                                    href={story.url}
                                                    className="decoration-forest/25 group-hover:text-forest decoration-2 underline-offset-4 transition-colors group-hover:underline"
                                                >
                                                    {story.title}
                                                </Link>
                                            </h3>
                                            <p className="text-ink-soft mt-3 line-clamp-3 text-sm leading-6">{story.excerpt}</p>
                                            <p className="text-ink-soft border-paper-edge mt-auto border-t pt-4 font-sans text-xs">
                                                {formatDate(story.published_at)} · <span className="text-ink font-semibold">{story.author}</span>
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                );
            })}

            {galleries.length > 0 && (
                <section className="mt-16 md:mt-20" aria-labelledby="photo-highlights">
                    <div className="border-forest mb-6 flex flex-col items-start justify-between gap-4 border-t-2 pt-5 sm:flex-row sm:items-end">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">Seen on campus</p>
                                <h2 id="photo-highlights" className="font-display text-forest mt-1 text-3xl sm:text-4xl">
                                    Photojournalism
                                </h2>
                            </div>
                        </div>
                        <Link
                            href="/galleries"
                            className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white"
                        >
                            All galleries
                            <ArrowRight aria-hidden="true" className="ml-1 size-3.5" />
                        </Link>
                    </div>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {galleries.map((gallery) => (
                            <Link key={gallery.url} href={gallery.url} className="group block">
                                <div className="bg-paper-edge relative overflow-hidden rounded-xl shadow-[0_18px_44px_-32px_rgba(20,83,45,0.55)]">
                                    <img
                                        src={gallery.cover.url}
                                        alt={gallery.cover.alt}
                                        loading="lazy"
                                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                                    />
                                    <span
                                        aria-hidden="true"
                                        className="text-forest absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                    >
                                        <ArrowUpRight aria-hidden="true" className="size-4" />
                                    </span>
                                </div>
                                <span className="border-paper-edge font-display group-hover:text-forest mt-3 block border-b pb-3 text-xl leading-tight transition-colors sm:text-2xl">
                                    {gallery.title}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {events.length > 1 && (
                <section className="mt-16 md:mt-20" aria-labelledby="upcoming-events">
                    <div className="border-forest mb-6 flex flex-col items-start justify-between gap-4 border-t-2 pt-5 sm:flex-row sm:items-end">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">
                                    Mark your calendar
                                </p>
                                <h2 id="upcoming-events" className="font-display text-forest mt-1 text-3xl sm:text-4xl">
                                    Upcoming events
                                </h2>
                            </div>
                        </div>
                        <Link
                            href="/events"
                            className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white"
                        >
                            All events
                            <ArrowRight aria-hidden="true" className="ml-1 size-3.5" />
                        </Link>
                    </div>
                    <ol className="divide-paper-edge border-paper-edge divide-y rounded-xl border bg-white px-4 sm:px-5">
                        {events.slice(1).map((event, index) => {
                            const date = new Date(event.starts_at);
                            return (
                                <li
                                    key={`${event.title}-${event.starts_at}`}
                                    className="group grid grid-cols-[4.25rem_minmax(0,1fr)] gap-4 py-4 first:pt-5 sm:grid-cols-[5.25rem_minmax(0,1fr)_minmax(12rem,0.35fr)] sm:items-center"
                                >
                                    <time
                                        className={`${index === 0 ? 'bg-forest text-white shadow-sm' : 'bg-paper text-forest border-paper-edge border'} flex aspect-square flex-col items-center justify-center rounded-lg transition-transform group-hover:-translate-y-0.5`}
                                    >
                                        <span className="font-sans text-[0.58rem] font-semibold tracking-[0.12em] uppercase">
                                            {date.toLocaleDateString(undefined, { month: 'short' })}
                                        </span>
                                        <span className="font-display text-2xl leading-none">
                                            {date.toLocaleDateString(undefined, { day: '2-digit' })}
                                        </span>
                                    </time>
                                    <div className="min-w-0">
                                        <h3 className="font-display group-hover:text-forest text-xl leading-tight transition-colors sm:text-2xl">
                                            {event.title}
                                        </h3>
                                        {event.category && (
                                            <p className="text-brass-text mt-1.5 font-sans text-[0.65rem] font-bold tracking-[0.1em] uppercase">
                                                {event.category}
                                            </p>
                                        )}
                                    </div>
                                    <p className="text-ink-soft col-start-2 font-sans text-xs leading-5 sm:col-start-auto">
                                        {date.toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' })}
                                        {event.location ? (
                                            <>
                                                <br />
                                                <span>{event.location}</span>
                                            </>
                                        ) : null}
                                    </p>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            )}

            {issues.length > 0 && (
                <section className="mt-16 md:mt-20" aria-labelledby="recent-issues">
                    <div className="border-forest mb-6 flex flex-col items-start justify-between gap-4 border-t-2 pt-5 sm:flex-row sm:items-end">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">
                                    Read every edition
                                </p>
                                <h2 id="recent-issues" className="font-display text-forest mt-1 text-3xl sm:text-4xl">
                                    Recent issues
                                </h2>
                            </div>
                        </div>
                        <Link
                            href="/issues"
                            className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white"
                        >
                            All issues
                            <ArrowRight aria-hidden="true" className="ml-1 size-3.5" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
                        {issues.map((issue) => (
                            <Link key={issue.slug} href={issue.url} className="group block">
                                <div className="border-paper-edge group-hover:border-forest/25 overflow-hidden rounded-xl border bg-white p-2 shadow-[0_18px_38px_-30px_rgba(20,83,45,0.75)] transition-[transform,box-shadow,border-color] group-hover:-translate-y-1.5 group-hover:shadow-lg">
                                    {issue.cover ? (
                                        <img
                                            src={issue.cover.url}
                                            alt={issue.cover.alt}
                                            loading="lazy"
                                            className="aspect-[3/4] w-full object-contain"
                                        />
                                    ) : (
                                        <div className="bg-paper text-forest font-display flex aspect-[3/4] items-center justify-center px-4 text-center text-lg">
                                            Los Sueños
                                        </div>
                                    )}
                                </div>
                                <span className="font-display group-hover:text-forest border-paper-edge mt-4 block border-b pb-3 text-lg leading-tight transition-colors">
                                    {issue.title}
                                </span>
                                <span className="text-ink-soft mt-2 block font-sans text-[0.68rem]">
                                    {formatDate(`${issue.issue_date}T12:00:00`)}
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
