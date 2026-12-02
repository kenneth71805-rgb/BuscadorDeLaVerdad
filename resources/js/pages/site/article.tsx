import PublicLayout, { Card, NavCategory, formatDate } from '@/components/public-layout';
import { Head, Link } from '@inertiajs/react';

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
    return (
        <PublicLayout nav={nav}>
            <Head title={article.title} />

            <article className="border-paper-edge mx-auto max-w-5xl overflow-hidden rounded-3xl border bg-white shadow-[0_18px_60px_-32px_rgba(28,25,23,0.28)]">
                <header className="grid gap-5 px-5 py-7 sm:gap-6 sm:px-10 sm:py-10 lg:px-14 lg:py-14">
                    <Link
                        href={`/${article.category.slug}`}
                        className="text-brass-text bg-paper border-paper-edge hover:border-brass/50 w-fit rounded-full border px-3 py-1 font-sans text-[0.68rem] font-semibold tracking-[0.14em] uppercase transition-colors"
                    >
                        {article.category.name}
                    </Link>
                    <h1 className="font-display max-w-4xl text-3xl leading-[1.12] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                        {article.title}
                    </h1>
                    {article.subtitle && <p className="text-ink-soft max-w-3xl text-lg leading-relaxed sm:text-xl">{article.subtitle}</p>}
                    <p className="text-ink-soft border-paper-edge flex flex-wrap items-center gap-x-2 gap-y-1 border-y py-4 font-sans text-xs sm:text-sm">
                        <span>
                            By <span className="text-ink font-semibold">{article.author}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={article.published_at ?? undefined}>{formatDate(article.published_at)}</time>
                        <span aria-hidden="true">·</span>
                        <span>{article.minutes} min read</span>
                        {article.corrected_at && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span className="text-forest font-medium">Updated {formatDate(article.corrected_at)}</span>
                            </>
                        )}
                    </p>
                </header>

                {article.lead && (
                    <figure className="grid gap-3 px-5 sm:px-10 lg:px-14">
                        <div className="bg-paper-edge overflow-hidden rounded-2xl">
                            <img
                                src={article.lead.url}
                                alt={article.lead.alt}
                                width={article.lead.width}
                                height={article.lead.height}
                                className="block h-auto w-full object-cover"
                            />
                        </div>
                        {(article.lead.caption || article.lead.credit_attribution) && (
                            <figcaption className="text-ink-soft px-1 font-sans text-xs leading-relaxed sm:text-sm">
                                {article.lead.caption}{' '}
                                {article.lead.credit_attribution && <span className="italic">{article.lead.credit_attribution}</span>}
                            </figcaption>
                        )}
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

                <p className="text-ink-soft border-paper-edge mx-5 border-t py-5 font-sans text-xs leading-relaxed sm:mx-10 sm:text-sm lg:mx-14">
                    Spotted an error? Corrections and feedback will be accepted through the Contact page once it is available.
                </p>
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
