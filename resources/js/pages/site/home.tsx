import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { Head, Link } from '@inertiajs/react';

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
    return (
        <PublicLayout nav={nav}>
            <Head title="Home" />

            {lead ? (
                <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(18rem,0.75fr)]" aria-labelledby="lead-story">
                    <article className="border-paper-edge group/lead overflow-hidden rounded-2xl border bg-white shadow-[0_24px_70px_-44px_rgba(20,83,45,0.48)]">
                        {lead.image ? (
                            <Link href={lead.url} className="group relative block overflow-hidden bg-forest-deep">
                                <img
                                    src={lead.image.url}
                                    alt={lead.image.alt}
                                    width={lead.image.width}
                                    height={lead.image.height}
                                    className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]"
                                />
                                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest-deep/25 via-transparent to-transparent opacity-70" />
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
                                className="bg-forest/8 text-forest hover:bg-forest hover:text-white inline-flex items-center rounded-full px-3.5 py-2 font-sans text-[0.65rem] font-bold tracking-[0.14em] uppercase transition-colors"
                            >
                                {lead.category.name}
                            </Link>
                            <h1 id="lead-story" className="font-display text-ink mt-4 max-w-4xl text-[clamp(2.05rem,3.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
                                <Link href={lead.url} className="decoration-forest/25 decoration-2 underline-offset-8 transition-colors hover:text-forest hover:underline">
                                    {lead.title}
                                </Link>
                            </h1>
                            {(lead.subtitle || lead.excerpt) && (
                                <p className="text-ink-soft mt-4 max-w-3xl font-serif text-lg leading-7 sm:text-xl sm:leading-8">
                                    {lead.subtitle || lead.excerpt}
                                </p>
                            )}
                            <div className="border-paper-edge mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5">
                                <div className="flex items-center gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="bg-forest text-white flex size-9 shrink-0 items-center justify-center rounded-full font-sans text-xs font-bold"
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
                                    <span aria-hidden="true" className="text-base">↗</span>
                                </Link>
                            </div>
                        </div>
                    </article>

                    <aside aria-labelledby="latest-heading" className="border-paper-edge rounded-xl border bg-white p-4 shadow-[0_18px_45px_-34px_rgba(20,83,45,0.55)] sm:p-5">
                        <div className="border-paper-edge mb-3 flex items-end justify-between border-b pb-3">
                            <div>
                                <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">From the desk</p>
                                <h2 id="latest-heading" className="font-display text-forest mt-1 text-[1.75rem] leading-tight">Latest stories</h2>
                            </div>
                            <Link href="/archives" className="text-forest font-sans text-xs font-semibold underline underline-offset-4">View all</Link>
                        </div>
                        {latest.length === 0 ? (
                            <p className="text-ink-soft border-paper-edge border-t py-6 text-sm">More reporting is coming soon.</p>
                        ) : (
                            <ul className="space-y-2.5">
                                {latest.slice(0, 4).map((story) => (
                                    <li
                                        key={story.url}
                                        className="border-paper-edge group grid grid-cols-[minmax(0,1fr)_4.75rem] gap-3 rounded-lg border bg-paper p-3 transition-[border-color,box-shadow,transform] hover:border-forest/25 hover:shadow-sm"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-brass-text font-sans text-[0.61rem] font-semibold tracking-[0.12em] uppercase">{story.category.name}</p>
                                            <h3 className="font-display mt-1 text-[1.08rem] leading-[1.25]">
                                                <Link href={story.url} className="group-hover:text-forest transition-colors">{story.title}</Link>
                                            </h3>
                                            <time className="text-ink-soft mt-2 block font-sans text-[0.68rem]">{formatDate(story.published_at)}</time>
                                        </div>
                                        {story.image ? (
                                            <Link href={story.url} className="overflow-hidden rounded-md">
                                                <img src={story.image.url} alt="" loading="lazy" className="aspect-[4/5] h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                            </Link>
                                        ) : null}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </aside>
                </section>
            ) : (
                <section className="border-paper-edge grid min-h-[21rem] place-items-center border-y py-16 text-center">
                    <div className="max-w-xl">
                        <p className="text-brass-text text-xs font-semibold tracking-[0.22em] uppercase">The newsroom is at work</p>
                        <h1 className="font-display text-forest mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-[1] font-semibold">The next story is taking shape.</h1>
                        <p className="text-ink-soft mx-auto mt-5 max-w-lg leading-7">Fresh reporting will appear here as soon as our editors publish it.</p>
                        <div className="mt-7 flex justify-center gap-5 font-sans text-sm font-semibold">
                            <Link href="/archives" className="text-forest underline underline-offset-4">Explore archives</Link>
                            <Link href="/about" className="text-forest underline underline-offset-4">About the publication</Link>
                        </div>
                    </div>
                </section>
            )}

            {sections.map((section) => {
                const literary = /column|literary/i.test(`${section.name} ${section.slug}`);
                const photo = /photo|photojournal/i.test(`${section.name} ${section.slug}`);
                return (
                    <section key={section.slug} className="mt-12" aria-labelledby={`sec-${section.slug}`}>
                        <div className="border-forest mb-6 flex items-end justify-between gap-4 border-t-2 pt-5">
                            <div className="flex items-center gap-3">
                                <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                                <div>
                                    <p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">Newsroom section</p>
                                    <h2 id={`sec-${section.slug}`} className="font-display text-forest mt-1 text-3xl leading-tight sm:text-4xl">{section.name}</h2>
                                </div>
                            </div>
                            <Link href={`/${section.slug}`} className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white">
                                View all <span aria-hidden="true" className="ml-1.5">→</span>
                            </Link>
                        </div>
                        {literary ? (
                            <div className="grid gap-4 md:grid-cols-3">
                                {section.stories.map((story) => (
                                    <article key={story.url} className="border-paper-edge group rounded-xl border bg-white p-6 shadow-[0_16px_40px_-32px_rgba(20,83,45,0.5)] transition-[border-color,transform,box-shadow] hover:-translate-y-1 hover:border-forest/20 hover:shadow-md">
                                        <p className="text-brass-text font-sans text-[0.64rem] font-bold tracking-[0.12em] uppercase">{formatDate(story.published_at)}</p>
                                        <h3 className="font-display mt-3 text-2xl leading-[1.12]"><Link href={story.url} className="decoration-forest/25 decoration-2 underline-offset-4 group-hover:text-forest group-hover:underline transition-colors">{story.title}</Link></h3>
                                        <p className="text-ink-soft mt-4 line-clamp-3 text-sm leading-6">{story.excerpt}</p>
                                        <div className="border-paper-edge mt-5 flex items-center gap-2 border-t pt-4">
                                            <span aria-hidden="true" className="bg-forest text-white flex size-7 items-center justify-center rounded-full font-sans text-[0.65rem] font-bold">{story.author.charAt(0).toUpperCase()}</span>
                                            <p className="text-ink font-sans text-xs font-bold">{story.author}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : photo ? (
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {section.stories.map((story, index) => (
                                    <article key={story.url} className={index === 0 ? 'sm:col-span-2 lg:col-span-2' : ''}>
                                        {story.image && (
                                            <Link href={story.url} className="group relative block overflow-hidden rounded-xl">
                                                <img src={story.image.url} alt={story.image.alt} loading="lazy" className={`${index === 0 ? 'aspect-[16/8]' : 'aspect-[4/3]'} w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]`} />
                                            </Link>
                                        )}
                                        <div className="border-paper-edge border-b pb-4 pt-4">
                                            <h3 className="font-display text-xl leading-tight sm:text-2xl"><Link href={story.url} className="hover:text-forest transition-colors">{story.title}</Link></h3>
                                            {story.image?.credit_attribution && <p className="text-ink-soft mt-2 font-sans text-[0.68rem]">{story.image.credit_attribution}</p>}
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-5 md:grid-cols-3">
                                {section.stories.map((story, index) => (
                                    <article key={story.url} className={`border-paper-edge group overflow-hidden rounded-xl border bg-white ${index === 0 ? 'md:col-span-2' : ''}`}>
                                        {story.image && (
                                            <Link href={story.url} className="block overflow-hidden">
                                                <img src={story.image.url} alt={story.image.alt} loading="lazy" className={`${index === 0 ? 'aspect-[16/7]' : 'aspect-[4/3]'} w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]`} />
                                            </Link>
                                        )}
                                        <div className="p-5 sm:p-6">
                                            <p className="text-brass-text font-sans text-[0.62rem] font-bold tracking-[0.12em] uppercase">{story.category.name}</p>
                                            <h3 className={`font-display mt-2 leading-[1.08] ${index === 0 ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                                                <Link href={story.url} className="decoration-forest/25 decoration-2 underline-offset-4 group-hover:text-forest group-hover:underline transition-colors">{story.title}</Link>
                                            </h3>
                                            {index === 0 && <p className="text-ink-soft mt-3 max-w-2xl line-clamp-2 text-sm leading-6">{story.excerpt}</p>}
                                            <p className="text-ink-soft mt-4 font-sans text-[0.68rem]">{formatDate(story.published_at)} · <span className="text-ink font-semibold">{story.author}</span></p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                );
            })}

            {galleries.length > 0 && (
                <section className="mt-12" aria-labelledby="photo-highlights">
                    <div className="border-forest mb-6 flex items-end justify-between gap-4 border-t-2 pt-5">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div><p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">Seen on campus</p><h2 id="photo-highlights" className="font-display text-forest mt-1 text-3xl sm:text-4xl">Photojournalism</h2></div>
                        </div>
                        <Link href="/galleries" className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white">
                            All galleries <span aria-hidden="true" className="ml-1.5">→</span>
                        </Link>
                    </div>
                    <div className={`grid gap-4 ${galleries.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-3'}`}>
                        {galleries.map((gallery) => (
                            <Link key={gallery.url} href={gallery.url} className={`group block ${galleries.length === 1 ? 'md:grid md:grid-cols-[1.5fr_0.5fr] md:items-end md:gap-6' : ''}`}>
                                <div className="relative overflow-hidden rounded-xl bg-paper-edge shadow-[0_18px_44px_-32px_rgba(20,83,45,0.55)]">
                                    <img src={gallery.cover.url} alt={gallery.cover.alt} loading="lazy" className={`${galleries.length === 1 ? 'aspect-[16/7]' : 'aspect-[4/3]'} w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]`} />
                                    <span aria-hidden="true" className="absolute right-4 bottom-4 flex size-9 items-center justify-center rounded-full bg-white/95 text-forest shadow-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
                                </div>
                                <span className="border-paper-edge font-display group-hover:text-forest mt-3 block border-b pb-3 text-xl leading-tight transition-colors sm:text-2xl">{gallery.title}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {events.length > 0 && (
                <section className="mt-12" aria-labelledby="upcoming-events">
                    <div className="border-forest mb-6 flex items-end justify-between gap-4 border-t-2 pt-5">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div><p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">Mark your calendar</p><h2 id="upcoming-events" className="font-display text-forest mt-1 text-3xl sm:text-4xl">Upcoming events</h2></div>
                        </div>
                        <Link href="/events" className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white">
                            All events <span aria-hidden="true" className="ml-1.5">→</span>
                        </Link>
                    </div>
                    <ol className="divide-paper-edge border-paper-edge divide-y rounded-xl border bg-white px-4 sm:px-5">
                        {events.map((event, index) => {
                            const date = new Date(event.starts_at);
                            return (
                                <li key={`${event.title}-${event.starts_at}`} className="group grid grid-cols-[4.25rem_minmax(0,1fr)] gap-4 py-4 first:pt-5 sm:grid-cols-[5.25rem_minmax(0,1fr)_minmax(12rem,0.35fr)] sm:items-center">
                                    <time className={`${index === 0 ? 'bg-forest text-white shadow-sm' : 'bg-paper text-forest border border-paper-edge'} flex aspect-square flex-col items-center justify-center rounded-lg transition-transform group-hover:-translate-y-0.5`}>
                                        <span className="font-sans text-[0.58rem] font-semibold tracking-[0.12em] uppercase">{date.toLocaleDateString(undefined, { month: 'short' })}</span>
                                        <span className="font-display text-2xl leading-none">{date.toLocaleDateString(undefined, { day: '2-digit' })}</span>
                                    </time>
                                    <div className="min-w-0">
                                        <h3 className="font-display text-xl leading-tight transition-colors group-hover:text-forest sm:text-2xl">{event.title}</h3>
                                        {event.category && <p className="text-brass-text mt-1.5 font-sans text-[0.65rem] font-bold tracking-[0.1em] uppercase">{event.category}</p>}
                                    </div>
                                    <p className="text-ink-soft col-start-2 font-sans text-xs leading-5 sm:col-start-auto">
                                        {date.toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' })}
                                        {event.location ? <><br /><span>{event.location}</span></> : null}
                                    </p>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            )}

            {issues.length > 0 && (
                <section className="mt-12" aria-labelledby="recent-issues">
                    <div className="border-forest mb-6 flex items-end justify-between gap-4 border-t-2 pt-5">
                        <div className="flex items-center gap-3">
                            <span aria-hidden="true" className="bg-forest h-10 w-1 rounded-full" />
                            <div><p className="text-brass-text font-sans text-[0.62rem] font-semibold tracking-[0.16em] uppercase">Read every edition</p><h2 id="recent-issues" className="font-display text-forest mt-1 text-3xl sm:text-4xl">Recent issues</h2></div>
                        </div>
                        <Link href="/issues" className="border-paper-edge text-forest hover:border-forest hover:bg-forest inline-flex h-10 shrink-0 items-center rounded-full border px-4 font-sans text-xs font-bold transition-colors hover:text-white">
                            All issues <span aria-hidden="true" className="ml-1.5">→</span>
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
                        {issues.map((issue) => (
                            <Link key={issue.slug} href={issue.url} className="group block">
                                <div className="overflow-hidden rounded-xl border border-paper-edge bg-white p-2 shadow-[0_18px_38px_-30px_rgba(20,83,45,0.75)] transition-[transform,box-shadow,border-color] group-hover:-translate-y-1.5 group-hover:border-forest/25 group-hover:shadow-lg">
                                    {issue.cover ? (
                                        <img src={issue.cover.url} alt={issue.cover.alt} loading="lazy" className="aspect-[3/4] w-full object-contain" />
                                    ) : (
                                        <div className="bg-paper text-forest flex aspect-[3/4] items-center justify-center px-4 text-center font-display text-lg">Los Sueños</div>
                                    )}
                                </div>
                                <span className="font-display group-hover:text-forest mt-4 block border-b border-paper-edge pb-3 text-lg leading-tight transition-colors">{issue.title}</span>
                                <span className="text-ink-soft mt-2 block font-sans text-[0.68rem]">{formatDate(`${issue.issue_date}T12:00:00`)}</span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </PublicLayout>
    );
}
