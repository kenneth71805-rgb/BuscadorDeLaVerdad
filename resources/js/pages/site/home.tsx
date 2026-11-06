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

            {!lead ? (
                <section className="border-paper-edge relative isolate mx-auto max-w-4xl overflow-hidden rounded-3xl border bg-white px-6 py-16 text-center shadow-[0_24px_70px_-48px_rgba(22,72,44,0.35)] sm:px-12 sm:py-24">
                    <div aria-hidden="true" className="bg-paper absolute inset-x-0 top-0 -z-10 h-40 rounded-b-[50%]" />
                    <div className="bg-forest/10 text-forest mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl text-xl">LS</div>
                    <p className="text-brass-text text-xs font-semibold tracking-[0.22em] uppercase">The newsroom is at work</p>
                    <h1 className="font-display text-forest mx-auto mt-3 max-w-2xl text-4xl leading-tight font-semibold sm:text-5xl">
                        The next story is taking shape.
                    </h1>
                    <p className="text-ink-soft mx-auto mt-4 max-w-lg text-base leading-relaxed sm:text-lg">
                        Fresh reporting and campus stories will appear here as soon as our editors publish them.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/archives"
                            className="bg-forest hover:bg-forest-deep rounded-full px-5 py-3 font-sans text-sm font-semibold text-white transition-colors"
                        >
                            Explore the archives
                        </Link>
                        <Link
                            href="/about"
                            className="border-paper-edge text-forest hover:bg-paper rounded-full border px-5 py-3 font-sans text-sm font-semibold transition-colors"
                        >
                            About the publication
                        </Link>
                    </div>
                </section>
            ) : (
                <>
                    <div className="grid gap-10 lg:grid-cols-12">
                        <article className="lg:col-span-8">
                            {lead.image && (
                                <Link
                                    href={lead.url}
                                    className="group bg-paper-edge mb-6 block overflow-hidden rounded-2xl shadow-[0_20px_50px_-36px_rgba(22,72,44,0.6)]"
                                >
                                    <img
                                        src={lead.image.url}
                                        alt={lead.image.alt}
                                        width={lead.image.width}
                                        height={lead.image.height}
                                        className="aspect-[3/2] w-full rounded-none object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                    />
                                </Link>
                            )}
                            <Link
                                href={`/${lead.category.slug}`}
                                className="bg-paper-edge/70 text-brass-text hover:bg-paper-edge inline-flex rounded-full px-3 py-1 text-[0.68rem] font-semibold tracking-[0.14em] uppercase transition-colors"
                            >
                                {lead.category.name}
                            </Link>
                            <h1 className="font-display mt-4 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                                <Link
                                    href={lead.url}
                                    className="decoration-brass/50 hover:text-forest decoration-2 underline-offset-8 transition-colors hover:underline"
                                >
                                    {lead.title}
                                </Link>
                            </h1>
                            {lead.subtitle && <p className="text-ink-soft mt-4 max-w-3xl text-xl leading-relaxed">{lead.subtitle}</p>}
                            <p className="mt-5 max-w-3xl text-lg leading-relaxed">{lead.excerpt}</p>
                            <p className="text-ink-soft mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-xs">
                                <span className="text-ink font-semibold">{lead.author}</span>
                                <span aria-hidden="true">·</span>
                                <time>{formatDate(lead.published_at)}</time>
                                <span aria-hidden="true">·</span>
                                <span>{lead.minutes} min read</span>
                            </p>
                        </article>

                        <aside
                            aria-labelledby="latest-heading"
                            className="border-paper-edge rounded-2xl border bg-white p-5 shadow-sm sm:p-6 lg:col-span-4"
                        >
                            <div className="border-paper-edge mb-3 flex items-center justify-between border-b pb-3">
                                <div>
                                    <p className="text-brass-text text-[0.65rem] font-semibold tracking-[0.16em] uppercase">From the desk</p>
                                    <h2 id="latest-heading" className="font-display text-forest mt-1 text-2xl">
                                        Latest stories
                                    </h2>
                                </div>
                                <span
                                    aria-hidden="true"
                                    className="bg-forest/10 text-forest rounded-full px-2.5 py-1 font-sans text-[0.65rem] font-semibold"
                                >
                                    NEW
                                </span>
                            </div>
                            {latest.length === 0 ? (
                                <p className="text-ink-soft text-sm">More stories soon.</p>
                            ) : (
                                <ul className="divide-paper-edge divide-y">
                                    {latest.map((s) => (
                                        <li key={s.url} className="py-4 first:pt-2 last:pb-1">
                                            <span className="text-brass-text font-sans text-[0.65rem] font-semibold tracking-[0.13em] uppercase">
                                                {s.category.name}
                                            </span>
                                            <h3 className="font-display mt-1 text-lg leading-snug">
                                                <Link
                                                    href={s.url}
                                                    className="decoration-forest/30 hover:text-forest underline-offset-4 transition-colors hover:underline"
                                                >
                                                    {s.title}
                                                </Link>
                                            </h3>
                                            <p className="text-ink-soft mt-1 font-sans text-xs">{formatDate(s.published_at)}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </aside>
                    </div>

                    {sections.map((section) => (
                        <section key={section.slug} className="mt-14" aria-labelledby={`sec-${section.slug}`}>
                            <div className="border-paper-edge flex items-end justify-between gap-4 border-b pb-3">
                                <div>
                                    <p className="text-brass-text text-[0.65rem] font-semibold tracking-[0.16em] uppercase">Explore the newsroom</p>
                                    <h2 id={`sec-${section.slug}`} className="font-display text-forest mt-1 text-3xl">
                                        {section.name}
                                    </h2>
                                </div>
                                <Link
                                    href={`/${section.slug}`}
                                    className="text-forest hover:bg-paper-edge rounded-full px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                >
                                    All {section.name} <span aria-hidden="true">↗</span>
                                </Link>
                            </div>
                            <div className="mt-4 grid gap-6 md:grid-cols-3">
                                {section.stories.map((s, i) => (
                                    <article
                                        key={s.url}
                                        className={`border-paper-edge rounded-2xl border bg-white p-5 transition-shadow hover:shadow-md ${i === 0 ? 'md:col-span-2 md:p-7' : ''}`}
                                    >
                                        <p className="text-ink-soft font-sans text-[0.68rem] font-medium">{formatDate(s.published_at)}</p>
                                        <h3 className={`font-display mt-2 leading-snug ${i === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>
                                            <Link
                                                href={s.url}
                                                className="decoration-forest/30 hover:text-forest underline-offset-4 transition-colors hover:underline"
                                            >
                                                {s.title}
                                            </Link>
                                        </h3>
                                        <p className="text-ink-soft mt-3 text-sm leading-relaxed">{s.excerpt}</p>
                                    </article>
                                ))}
                            </div>
                        </section>
                    ))}

                    {galleries.length > 0 && (
                        <section className="mt-14" aria-labelledby="photo-highlights">
                            <div className="border-paper-edge flex items-end justify-between gap-4 border-b pb-3">
                                <div>
                                    <p className="text-brass-text text-[0.65rem] font-semibold tracking-[0.16em] uppercase">Seen on campus</p>
                                    <h2 id="photo-highlights" className="font-display text-forest mt-1 text-3xl">
                                        Photojournalism
                                    </h2>
                                </div>
                                <Link
                                    href="/galleries"
                                    className="text-forest hover:bg-paper-edge rounded-full px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                >
                                    All galleries <span aria-hidden="true">↗</span>
                                </Link>
                            </div>
                            <div className="mt-4 grid gap-6 sm:grid-cols-3">
                                {galleries.map((g) => (
                                    <Link key={g.url} href={g.url} className="group block">
                                        <div className="bg-paper-edge overflow-hidden rounded-2xl">
                                            <img
                                                src={g.cover.url}
                                                alt={g.cover.alt}
                                                loading="lazy"
                                                className="aspect-[4/3] w-full rounded-none object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                            />
                                        </div>
                                        <span className="font-display group-hover:text-forest mt-3 block text-xl leading-snug transition-colors">
                                            {g.title}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}

                    {events.length > 0 && (
                        <section className="mt-14" aria-labelledby="upcoming-events">
                            <div className="border-paper-edge flex items-end justify-between gap-4 border-b pb-3">
                                <div>
                                    <p className="text-brass-text text-[0.65rem] font-semibold tracking-[0.16em] uppercase">Mark your calendar</p>
                                    <h2 id="upcoming-events" className="font-display text-forest mt-1 text-3xl">
                                        Upcoming events
                                    </h2>
                                </div>
                                <Link
                                    href="/events"
                                    className="text-forest hover:bg-paper-edge rounded-full px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                >
                                    All events <span aria-hidden="true">↗</span>
                                </Link>
                            </div>
                            <ul className="divide-paper-edge border-paper-edge mt-4 divide-y rounded-2xl border bg-white px-5">
                                {events.map((e, i) => (
                                    <li key={i} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                                        <span className="font-display text-xl">{e.title}</span>
                                        <span className="text-ink-soft font-sans text-xs">
                                            {' '}
                                            · {new Date(e.starts_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                                            {e.location ? ` · ${e.location}` : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {issues.length > 0 && (
                        <section className="mt-14" aria-labelledby="recent-issues">
                            <div className="border-paper-edge flex items-end justify-between gap-4 border-b pb-3">
                                <div>
                                    <p className="text-brass-text text-[0.65rem] font-semibold tracking-[0.16em] uppercase">Read every edition</p>
                                    <h2 id="recent-issues" className="font-display text-forest mt-1 text-3xl">
                                        Recent issues
                                    </h2>
                                </div>
                                <Link
                                    href="/issues"
                                    className="text-forest hover:bg-paper-edge rounded-full px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                >
                                    All issues <span aria-hidden="true">↗</span>
                                </Link>
                            </div>
                            <div className="mt-4 grid gap-6 sm:grid-cols-3">
                                {issues.map((i) => (
                                    <Link key={i.slug} href={i.url} className="group block">
                                        <div className="border-paper-edge overflow-hidden rounded-2xl border bg-white p-3 shadow-sm transition-shadow group-hover:shadow-md">
                                            {i.cover ? (
                                                <img
                                                    src={i.cover.url}
                                                    alt={i.cover.alt}
                                                    loading="lazy"
                                                    className="aspect-[3/4] w-full rounded-xl object-cover"
                                                />
                                            ) : (
                                                <div className="bg-paper text-ink-soft flex aspect-[3/4] items-center justify-center rounded-xl font-sans text-sm">
                                                    No cover
                                                </div>
                                            )}
                                        </div>
                                        <span className="font-display group-hover:text-forest mt-3 block text-xl leading-snug transition-colors">
                                            {i.title}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}
        </PublicLayout>
    );
}
