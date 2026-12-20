import PublicLayout, { Card, NavCategory, TickerItem, formatDate } from '@/components/public-layout';
import Reveal from '@/components/reveal';
import SectionHeader from '@/components/section-header';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
    EventSummary,
    eventTimeLabel,
    isHolidayEvent,
    manilaDateParts,
    prioritizeAndSortEvents,
    publicEventLocation,
    relativeEventDate,
} from '@/lib/public-home';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import IssueCard from '@/components/issue-card';
import { IssueSummary } from '@/lib/issues';

type GallerySummary = { title: string; url: string; cover: { url: string; alt: string } | null };
type Props = {
    nav: NavCategory[];
    lead: Card | null;
    latest: Card[];
    sections: { name: string; slug: string; stories: Card[] }[];
    galleries: GallerySummary[];
    events: EventSummary[];
    issues: IssueSummary[];
};
export default function Home({ nav, lead, latest, sections, galleries, events, issues }: Props) {
    const reducedMotion = useReducedMotion();
    const [heroOffset, setHeroOffset] = useState(0);
    const latestStories = latest.filter((story) => story.url !== lead?.url).slice(0, 5);
    const sortedEvents = prioritizeAndSortEvents(events);
    const featuredEvent = sortedEvents[0] ?? null;
    const remainingEvents = sortedEvents.slice(1);

    useEffect(() => {
        if (reducedMotion || window.matchMedia('(max-width: 767px)').matches) return;
        let frame = 0;
        const update = () => {
            window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => {
                setHeroOffset(Math.min(40, window.scrollY * 0.15));
            });
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => {
            window.removeEventListener('scroll', update);
            window.cancelAnimationFrame(frame);
        };
    }, [reducedMotion]);

    const tickerItems: TickerItem[] = [
        ...latestStories.slice(0, 2).map((story) => ({ label: story.category.name, title: story.title, href: story.url })),
        ...(featuredEvent ? [{ label: 'Campus event', title: featuredEvent.title, href: '/events' }] : []),
    ];

    return (
        <PublicLayout nav={nav} ticker={tickerItems}>
            <Head title="Home">
                <meta name="description" content="News, reporting, Photojournalism, and campus events from Los Sueños." />
            </Head>

            {lead ? (
                <section className="grid items-stretch gap-6 lg:grid-cols-12" aria-labelledby="lead-story">
                    <Reveal as="article" className="h-full lg:col-span-8">
                        <Link href={lead.url} className="group relative block h-full min-h-[520px] overflow-hidden rounded-lg text-white">
                            {lead.image ? (
                                <div
                                    className="absolute inset-0 overflow-hidden"
                                    style={{ transform: `translateY(${reducedMotion ? 0 : heroOffset * -0.85}px)` }}
                                >
                                    <img
                                        src={lead.image.url}
                                        alt={lead.image.alt}
                                        width={lead.image.width}
                                        height={lead.image.height}
                                        fetchPriority="high"
                                        className={`h-full w-full object-cover ${reducedMotion ? '' : 'hero-image-enter'}`}
                                    />
                                </div>
                            ) : (
                                <div className="absolute inset-0 bg-forest-deep" aria-hidden="true" />
                            )}
                            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,56,32,0.96)_0%,rgba(13,56,32,0.72)_42%,rgba(13,56,32,0.12)_78%)]" />
                            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
                                <p className="inline-flex rounded-full bg-forest-deep/90 px-3 py-1.5 text-gold font-sans text-xs font-bold tracking-[0.16em] uppercase ring-1 ring-white/20">{lead.category.name}</p>
                                <h1 id="lead-story" className="font-display mt-3 max-w-4xl text-[clamp(2.25rem,4.5vw,4rem)] leading-[0.98] font-semibold line-clamp-3">
                                    {lead.title}
                                </h1>
                                {(lead.subtitle || lead.excerpt) && (
                                    <p className="mt-4 max-w-2xl line-clamp-2 font-serif text-base leading-6 text-white/90 sm:text-lg">
                                        {lead.subtitle || lead.excerpt}
                                    </p>
                                )}
                                <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-white/35 pt-4">
                                    <div className="flex items-center gap-3 font-sans text-sm">
                                        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-white text-forest font-bold">
                                            {lead.author.charAt(0).toUpperCase()}
                                        </span>
                                        <div>
                                            <p className="font-bold">{lead.author}</p>
                                            <p className="text-white/80"><time>{formatDate(lead.published_at)}</time> · {lead.minutes} min read</p>
                                        </div>
                                    </div>
                                    <span className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-bold">
                                        Read full story
                                        <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-240 group-hover:translate-x-1" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </Reveal>

                    <Reveal as="section" className="border-paper-edge h-full rounded-lg border bg-white px-5 lg:col-span-4" delay={120}>
                        <div className="border-paper-edge flex items-end justify-between border-b py-5">
                            <div>
                                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">From the desk</p>
                                <h2 className="font-display text-forest mt-1 text-2xl">Latest stories</h2>
                            </div>
                            <Link href="/archives" className="inline-flex min-h-11 items-end font-sans text-sm font-semibold text-forest underline underline-offset-4">View all</Link>
                        </div>
                        {latestStories.length > 0 ? (
                            <ul className="divide-paper-edge divide-y">
                                {latestStories.map((story, index) => (
                                    <li key={story.url}>
                                        <Link
                                            href={story.url}
                                            title={story.title}
                                            className={`group/story relative grid grid-cols-[minmax(0,1fr)_4.5rem] gap-3 rounded-md py-4 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-paper-edge/35 focus-visible:-translate-y-0.5 focus-visible:bg-paper-edge/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${index === 0 ? 'border-l-2 border-gold pl-3' : ''}`}
                                        >
                                            <div className="min-w-0">
                                                <p className="text-brass-text font-sans text-xs font-semibold uppercase">{story.category.name}</p>
                                                <h3 className="font-display mt-1 line-clamp-2 text-lg leading-tight group-hover/story:text-forest group-hover/story:underline group-hover/story:underline-offset-2 group-focus-visible/story:text-forest group-focus-visible/story:underline">{story.title}</h3>
                                                <time className="text-ink-soft mt-2 block font-sans text-xs">{formatDate(story.published_at)}</time>
                                            </div>
                                            {story.image && (
                                                <span className="overflow-hidden rounded-md bg-paper">
                                                    <img src={story.image.url} alt="" width={story.image.width} height={story.image.height} loading="lazy" decoding="async" className="aspect-[4/5] h-full w-full object-cover transition-transform duration-200 group-hover/story:scale-[1.04] group-focus-visible/story:scale-[1.04]" />
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-ink-soft py-6 font-sans text-sm">More reporting is coming soon.</p>
                        )}
                        {featuredEvent && (
                            <section aria-labelledby="featured-event-heading" className="border-paper-edge border-t py-5">
                                <div className="flex gap-3">
                                    {(() => {
                                        const date = manilaDateParts(featuredEvent.starts_at);
                                        return (
                                            <>
                                                <time dateTime={featuredEvent.starts_at} className="border-forest text-forest flex size-14 shrink-0 flex-col items-center justify-center rounded-md border">
                                                    <span className="font-sans text-xs font-semibold uppercase">{date.month}</span>
                                                    <span className="font-display text-xl leading-none">{date.day}</span>
                                                </time>
                                                <div className="min-w-0">
                                                    <p className="text-brass-text flex items-center gap-2 font-sans text-xs font-semibold uppercase">
                                                        {!reducedMotion && <span aria-hidden="true" className="today-pulse bg-gold size-2 rounded-full" />}
                                                        Coming up next · {relativeEventDate(featuredEvent.starts_at)}
                                                    </p>
                                                    <h3 id="featured-event-heading" className="font-display mt-1 line-clamp-2 text-lg">{featuredEvent.title}</h3>
                                                    <p className="text-ink-soft mt-1 font-sans text-sm">{eventTimeLabel(featuredEvent)}{publicEventLocation(featuredEvent.location) ? ` · ${publicEventLocation(featuredEvent.location)}` : ''}</p>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </section>
                        )}
                    </Reveal>
                </section>
            ) : (
                <section className="border-paper-edge grid min-h-[21rem] place-items-center border-y py-16 text-center">
                    <div className="max-w-xl">
                        <p className="text-brass-text text-xs font-semibold tracking-[0.22em] uppercase">The newsroom is at work</p>
                        <h1 className="font-display text-forest mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-[1] font-semibold">The next story is taking shape.</h1>
                    </div>
                </section>
            )}

            <section className="bg-forest-deep -mx-4 mt-16 px-4 py-14 text-white sm:-mx-6 sm:px-6 md:mt-24 lg:-mx-8 lg:px-8" aria-labelledby="photo-highlights">
                <SectionHeader id="photo-highlights" number="01" eyebrow="Seen on campus" title="Photo Galleries" actionHref="/galleries" actionLabel="All galleries" dark />
                {galleries.length > 0 ? (
                    <div className={`grid gap-6 ${galleries.length === 1 ? 'grid-cols-1' : 'grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))]'}`}>
                        {galleries.map((gallery, index) => (
                            <Reveal key={gallery.url} delay={Math.min(index * 60, 400)} className={galleries.length === 1 ? 'w-full' : ''}>
                                <GalleryTile gallery={gallery} featured={galleries.length === 1} />
                            </Reveal>
                        ))}
                    </div>
                ) : (
                    <div className="grid min-h-64 place-items-center rounded-lg border border-dashed border-white/30 bg-white/5 p-8 text-center">
                        <div className="max-w-md">
                            <p className="text-gold font-sans text-xs font-semibold tracking-[0.16em] uppercase">Photo desk</p>
                            <h3 className="font-display mt-2 text-2xl">More photo stories are coming soon.</h3>
                            <p className="mt-2 text-sm leading-6 text-white/75">Our photographers are still editing the latest gallery.</p>
                        </div>
                    </div>
                )}
            </section>

            {remainingEvents.length > 0 && (
                <section className="mt-16 md:mt-24" aria-labelledby="upcoming-events">
                    <SectionHeader id="upcoming-events" number="02" eyebrow="Mark your calendar" title="Upcoming events" actionHref="/events" actionLabel="All events" />
                    <Reveal as="ol" className="relative ml-2 border-l border-forest/30 pl-7">
                        {remainingEvents.map((event, index) => {
                            const date = manilaDateParts(event.starts_at);
                            const relative = relativeEventDate(event.starts_at);
                            const location = publicEventLocation(event.location);
                            const holiday = isHolidayEvent(event);
                            return (
                                <li key={`${event.title}-${event.starts_at}`} className={`group relative grid grid-cols-[4.25rem_minmax(0,1fr)] gap-4 pb-8 sm:grid-cols-[5.25rem_minmax(0,1fr)_minmax(12rem,.35fr)] sm:items-center ${holiday ? 'opacity-70' : ''}`}>
                                    <span aria-hidden="true" className={`absolute -left-[2.1rem] top-5 size-2.5 rounded-full ${index === 0 ? 'today-pulse bg-gold' : 'bg-forest'}`} />
                                    <time dateTime={event.starts_at} className="border-forest text-forest flex aspect-square flex-col items-center justify-center rounded-md border transition-[background-color,transform] duration-240 group-hover:bg-forest group-hover:text-white group-hover:translate-x-1">
                                        <span className="font-sans text-xs font-semibold uppercase">{date.month}</span>
                                        <span className="font-display text-2xl leading-none">{date.day}</span>
                                    </time>
                                    <div>
                                        <p className="text-brass-text font-sans text-xs font-semibold uppercase">
                                            {relative || 'Campus calendar'} · {holiday ? 'Holiday' : (event.category ?? 'Campus event')}
                                        </p>
                                        <h3 className="font-display mt-1 text-xl leading-tight sm:text-2xl">{event.title}</h3>
                                    </div>
                                    <p className="text-ink-soft col-start-2 font-sans text-sm leading-5 sm:col-start-auto">
                                        {eventTimeLabel(event)}{location ? <><br /><span>{location}</span></> : null}
                                    </p>
                                </li>
                            );
                        })}
                    </Reveal>
                </section>
            )}

            {issues.length > 0 && (
                <section className="bg-paper-edge/35 -mx-4 mt-16 px-4 py-14 sm:-mx-6 sm:px-6 md:mt-24 lg:-mx-8 lg:px-8" aria-labelledby="recent-issues">
                    <SectionHeader id="recent-issues" number="03" eyebrow="Read every edition" title="Recent issues" actionHref="/issues" actionLabel="All issues" />
                    {issues.length === 1 ? (
                        <Reveal className="grid items-center gap-8 md:grid-cols-[3fr_2fr]">
                            {issues.map((issue) => <IssueCard key={issue.slug} issue={issue} feature />)}
                        </Reveal>
                    ) : (
                        <div className={issues.length === 2 ? 'grid gap-6 sm:grid-cols-2' : 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'}>
                            {issues.map((issue, index) => (
                                <Reveal key={issue.slug} delay={Math.min(index * 60, 400)}>
                                    <IssueCard issue={issue} />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {sections.map((section, sectionIndex) => section.stories.length > 0 && (
                <section key={section.slug} className="mt-16 md:mt-24" aria-labelledby={`sec-${section.slug}`}>
                    <SectionHeader id={`sec-${section.slug}`} number={String(sectionIndex + 4).padStart(2, '0')} eyebrow="Newsroom section" title={section.name} actionHref={`/${section.slug}`} actionLabel="View all" />
                    <div className="grid gap-5 md:grid-cols-3">
                        {section.stories.map((story, index) => (
                            <Reveal key={story.url} as="article" delay={index * 60} className="border-paper-edge group rounded-lg border bg-white">
                                {story.image && (
                                    <Link href={story.url} className="block overflow-hidden rounded-t-lg">
                                        <img src={story.image.url} alt={story.image.alt} width={story.image.width} height={story.image.height} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-240 group-hover:scale-[1.02]" />
                                    </Link>
                                )}
                                <div className="p-5">
                                    <p className="text-brass-text font-sans text-xs font-bold uppercase">{story.category.name}</p>
                                    <h3 className="font-display mt-2 text-2xl leading-tight"><Link href={story.url} className="hover:text-forest">{story.title}</Link></h3>
                                    {story.excerpt && <p className="text-ink-soft mt-3 line-clamp-3 text-sm leading-6">{story.excerpt}</p>}
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </section>
            ))}
        </PublicLayout>
    );
}

function GalleryTile({ gallery, featured = false }: { gallery: GallerySummary; featured?: boolean }) {
    return (
        <Link href={gallery.url} className={`group relative block aspect-[16/10] w-full overflow-hidden rounded-lg ${featured ? 'md:max-h-[48rem]' : ''}`}>
            {gallery.cover ? (
                <img src={gallery.cover.url} alt={gallery.cover.alt} width={1600} height={1000} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.04] group-focus-visible:scale-[1.04]" />
            ) : (
                <div aria-hidden="true" className="absolute inset-0 bg-forest" />
            )}
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(7,30,20,0.92)_0%,rgba(7,30,20,0.48)_48%,transparent_78%)]" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <p className="text-gold font-sans text-xs font-semibold uppercase">Photo gallery</p>
                <h3 className="font-display mt-1 line-clamp-2 text-xl leading-tight sm:text-2xl">{gallery.title}</h3>
            </div>
            <span aria-hidden="true" className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white text-forest">
                <ArrowUpRight className="size-4 transition-transform duration-240 group-hover:rotate-45" />
            </span>
        </Link>
    );
}

