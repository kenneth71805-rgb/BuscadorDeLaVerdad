import { LegalSections, legalDocuments } from '@/components/legal-documents';
import PublicLayout, { NavCategory } from '@/components/public-layout';
import { PublicPageIntro } from '@/components/public-page-chrome';
import { Head, Link } from '@inertiajs/react';
import { Scale, ShieldCheck } from 'lucide-react';

type Props = {
    nav: NavCategory[];
    pageType: 'terms' | 'privacy';
};

export default function LegalPage({ nav, pageType }: Props) {
    const document = legalDocuments[pageType];
    const PageIcon = pageType === 'privacy' ? ShieldCheck : Scale;

    return (
        <PublicLayout nav={nav}>
            <Head title={document.title} />
            <PublicPageIntro eyebrow="Publication policies" title={document.title} description={document.intro} icon={PageIcon} />

            <div className="mx-auto mt-7 max-w-4xl">
                <div className="border-paper-edge flex flex-col gap-3 rounded-2xl border bg-white/70 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
                    <p className="text-ink-soft text-sm">
                        Effective <time dateTime={document.effectiveDateTime}>{document.effectiveDate}</time>
                    </p>
                    <p className="text-ink-soft text-sm">
                        Questions?{' '}
                        <Link
                            href="/contact"
                            className="text-forest decoration-forest/30 hover:decoration-forest font-semibold underline underline-offset-4"
                        >
                            Contact the newsroom
                        </Link>
                    </p>
                </div>
                <div className="mt-5">
                    <LegalSections sections={document.sections} idPrefix="legal-page" />
                </div>
            </div>
        </PublicLayout>
    );
}
