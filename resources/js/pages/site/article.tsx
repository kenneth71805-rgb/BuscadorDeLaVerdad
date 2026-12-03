import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { Head, Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { Camera, Clock3 } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    article: Card & {
        paragraphs: string[];
        lead: {
            url: string;
            alt: string;
            caption: string | null;
            credit: string | null;
            credit_attribution: string | null;
            width: number;
            height: number;
        } | null;
        corrected_at: string | null;
        corrections: { note: string; at: string | null }[];
    };
    related: Card[];
};

export default function Article({ nav, article, related }: Props) {
    const correctionParams = new URLSearchParams({
        type: 'correction',
        article_title: article.title,
        article_url: article.url,
    });

    return (
        <PublicLayout nav={nav}>
            <Head title={article.title} />

            <article className="border-paper-edge mx-auto max-w-5xl overflow-hidden rounded-2xl border bg-white shadow-[0_18px_60px_-32px_rgba(28,25,23,0.28)]">
                <header className="grid gap-5 px-5 py-7 sm:gap-6 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
                    <Link
                        href={`/${article.category.slug}`}
                        className="bg-forest/8 text-forest hover:bg-forest w-fit rounded-full px-4 py-2 font-sans text-[0.68rem] font-bold tracking-[0.14em] uppercase transition-colors hover:text-white"
                    >
                        {article.category.name}
                    </Link>
                    <h1 className="font-display text-ink max-w-4xl text-[clamp(2.2rem,6vw,4.75rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
                        {article.title}
                    </h1>
                    {article.subtitle && <p className="text-ink-soft max-w-3xl text-lg leading-relaxed sm:text-xl">{article.subtitle}</p>}
                    <div className="border-paper-edge flex flex-wrap items-center justify-between gap-4 border-y py-4">
                        <div className="flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="bg-forest text-white flex size-10 shrink-0 items-center justify-center rounded-full font-sans text-sm font-bold"
                            >
                                {article.author.charAt(0).toUpperCase()}
                            </span>
                            <div className="font-sans text-xs leading-5 sm:text-sm">
                                <p className="text-ink font-bold">By {article.author}</p>
                                <p className="text-ink-soft">
                                    <time dateTime={article.published_at ?? undefined}>{formatDate(article.published_at)}</time>
                                    {article.corrected_at && <span className="text-forest"> · Updated {formatDate(article.corrected_at)}</span>}
                                </p>
                            </div>
                        </div>
                        <span className="text-ink-soft inline-flex items-center gap-2 rounded-full border border-paper-edge px-3 py-2 font-sans text-xs font-semibold">
                            <Clock3 aria-hidden="true" className="size-3.5" />
                            {article.minutes} min read
                        </span>
                    </div>
                </header>

                {article.lead && (
                    <figure className="mx-5 overflow-hidden rounded-xl border border-paper-edge bg-forest-deep sm:mx-10 lg:mx-14">
                        <div className="relative bg-paper-edge">
                            <img
                                src={article.lead.url}
                                alt={article.lead.alt}
                                width={article.lead.width}
                                height={article.lead.height}
                                className="block aspect-[16/9] h-auto w-full object-cover"
                            />
                            <span
                                aria-hidden="true"
                                className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full border border-white/30 bg-forest-deep/75 text-white shadow-lg backdrop-blur-md"
                            >
                                <Camera className="size-4" />
                            </span>
                        </div>
                        <figcaption className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:px-6">
                            <div>
                                <p className="font-sans text-[0.62rem] font-bold tracking-[0.14em] text-white/55 uppercase">Photo caption</p>
                                {article.lead.caption ? (
                                    <p className="mt-1.5 max-w-3xl text-sm leading-6 text-white/90">{article.lead.caption}</p>
                                ) : (
                                    <p className="mt-1.5 max-w-3xl text-sm leading-6 text-white/55">No caption provided.</p>
                                )}
                            </div>
                            <div className="border-t border-white/10 pt-3 sm:max-w-[18rem] sm:border-t-0 sm:border-l sm:px-4 sm:pt-0 sm:text-right">
                                <p className="font-sans text-[0.62rem] font-bold tracking-[0.14em] text-[#d8c28f] uppercase">Photo credit</p>
                                {article.lead.credit_attribution ? (
                                    <p className="mt-1.5 font-sans text-xs font-semibold text-white/85">{article.lead.credit_attribution}</p>
                                ) : article.lead.credit ? (
                                    <p className="mt-1.5 font-sans text-xs font-semibold text-white/85">Photo Source: {article.lead.credit}</p>
                                ) : (
                                    <p className="mt-1.5 font-sans text-xs text-white/55">Source not provided</p>
                                )}
                            </div>
                        </figcaption>
                    </figure>
                )}

                <div className="text-ink columns-1 gap-x-12 px-5 py-8 text-[1.125rem] leading-[1.9] sm:px-10 sm:py-10 lg:columns-2 lg:px-14 lg:py-12 lg:[column-rule:1px_solid_var(--color-paper-edge)]">
                    {article.paragraphs.map((p, i) => (
                        <p
                            key={i}
                            className={`mb-6 break-inside-avoid-column ${
                                i === 0
                                    ? 'first-letter:font-display first-letter:text-forest first-letter:float-left first-letter:mr-2 first-letter:text-7xl first-letter:leading-[0.8]'
                                    : ''
                            }`}
                        >
                            {p}
                        </p>
                    ))}
                </div>

                {article.corrections.length > 0 && (
                    <div className="px-5 pb-8 sm:px-10 lg:px-14 lg:pb-12">
                        <aside aria-labelledby="corr-h" className="border-brass bg-paper/70 rounded-2xl border-l-4 px-5 py-4 text-sm">
                            <h2 id="corr-h" className="font-display text-brass-text text-base font-semibold">
                                {article.corrections.length === 1 ? 'Correction' : 'Corrections'}
                            </h2>
                            <ul className="mt-2 grid gap-2">
                                {article.corrections.map((c, i) => (
                                    <li key={i}>
                                        {c.note} <span className="text-ink-soft">({formatDate(c.at)})</span>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    </div>
                )}

                <aside className="border-paper-edge mx-5 mb-6 flex flex-col gap-4 rounded-xl border bg-paper/70 p-5 sm:mx-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:mx-14">
                    <div>
                        <p className="font-sans text-[0.65rem] font-bold tracking-[0.14em] text-brass-text uppercase">Corrections desk</p>
                        <h2 className="font-display text-ink mt-1 text-lg font-semibold">Spotted an error in this story?</h2>
                        <p className="text-ink-soft mt-1 text-sm leading-6">Let our editors know. We’ll attach this article to your report automatically.</p>
                    </div>
                    <Link
                        href={`/contact?${correctionParams.toString()}`}
                        className="bg-forest hover:bg-forest-deep inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 font-sans text-sm font-bold text-white shadow-sm transition-[background-color,transform] hover:-translate-y-0.5"
                    >
                        Report an error
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                    </Link>
                </aside>
            </article>

            {related.length > 0 && (
                <section className="mx-auto mt-12 max-w-[68ch]" aria-labelledby="related">
                    <h2 id="related" className="font-display text-forest border-ink border-b-2 pb-1 text-xl">
                        More from {article.category.name}
                    </h2>
                    <ul className="divide-paper-edge divide-y">
                        {related.map((s) => (
                            <li key={s.url} className="py-3">
                                <Link href={s.url} className="font-display hover:text-forest text-lg">
                                    {s.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </PublicLayout>
    );
}
