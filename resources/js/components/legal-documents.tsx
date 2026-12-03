import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';

export type LegalDocumentType = 'terms' | 'privacy';

export type LegalSection = {
    heading: string;
    paragraphs: string[];
    links?: { label: string; url: string }[];
};

type LegalDocument = {
    title: string;
    intro: string;
    effectiveDate: string;
    effectiveDateTime: string;
    sections: LegalSection[];
};

export const legalDocuments: Record<LegalDocumentType, LegalDocument> = {
    terms: {
        title: 'Terms & Conditions',
        intro: 'These terms explain the basic rules for using the Los Sueños website and its published material.',
        effectiveDate: 'December 3, 2026',
        effectiveDateTime: '2026-12-03',
        sections: [
            {
                heading: 'Using this website',
                paragraphs: [
                    'You may browse and share links to our public pages for personal, educational, and non-commercial use. Please credit Los Sueños and the named author or photographer when referring to our work.',
                    'Do not use the website in a way that is unlawful, disrupts its availability, attempts to access restricted areas, or misrepresents the publication or its contributors.',
                ],
            },
            {
                heading: 'Editorial content and credits',
                paragraphs: [
                    'Articles, photographs, artwork, and other materials may belong to their credited authors, photographers, or other rights holders. A public page does not grant permission to reproduce or commercially reuse that material. Contact the newsroom or the credited rights holder to request permission.',
                    'We make reasonable efforts to publish accurate information, but articles, event details, and other content may change. The website is provided for general information and is not a substitute for official advice or notices.',
                ],
            },
            {
                heading: 'Messages and reports',
                paragraphs: [
                    'When using our contact form or website helper, provide information that is relevant to your request and that you are allowed to share. Do not submit another person’s sensitive information unless it is necessary and you have a lawful basis to do so.',
                    'Correction requests and feedback are reviewed by the newsroom. Sending a report does not guarantee that an article will be changed; editors assess reports under the publication’s editorial process.',
                ],
            },
            {
                heading: 'Third-party services and changes',
                paragraphs: [
                    'The website may link to third-party sites for reference. Those sites have their own terms and privacy practices, which Los Sueños does not control.',
                    'We may update these terms as the website or applicable requirements change. The effective date shown above indicates the current version.',
                ],
            },
        ],
    },
    privacy: {
        title: 'Privacy Policy',
        intro: 'This notice describes the information handled by the Los Sueños website, why it is used, and how to ask questions about it.',
        effectiveDate: 'December 3, 2026',
        effectiveDateTime: '2026-12-03',
        sections: [
            {
                heading: 'Information we handle',
                paragraphs: [
                    'If you send a message through the contact form or ask the newsroom helper to pass a request to staff, we collect the name, email address, message, and request type that you provide. A keyed hash of the visitor’s IP address is also stored with contact submissions to help protect the form from misuse.',
                    'The website helper matches questions against editor-written FAQs and information already public on this site; it is not an external AI service. If it cannot find an answer, the question may be stored for newsroom review after email-like addresses and phone-number-like sequences are removed. This automated removal may not catch every personal detail, so please do not include sensitive information in a helper question.',
                ],
            },
            {
                heading: 'How we use it',
                paragraphs: [
                    'We use contact details to respond to questions, review corrections or support requests, and manage the newsroom inbox. Unanswered helper questions are used to identify gaps in the public FAQs. Information is not used to create advertising profiles.',
                ],
            },
            {
                heading: 'Access and retention',
                paragraphs: [
                    'Contact submissions are available only to authorized publication staff. They are retained while being handled and are automatically deleted one week after they are marked resolved. Unanswered helper questions are also automatically deleted one week after they are recorded.',
                    'Please contact the newsroom if you want to ask about a message you have sent or request that it be corrected or removed. Requests are handled subject to applicable law and operational requirements.',
                ],
            },
            {
                heading: 'Cookies and essential operation',
                paragraphs: [
                    'The site may use essential cookies and session data for functions such as form security, navigation, and staff authentication. You can manage cookies in your browser, but disabling them may affect some site features. This notice does not cover cookies or data practices on third-party websites linked from our pages.',
                ],
            },
            {
                heading: 'Philippine privacy law',
                paragraphs: [
                    'This notice is informed by the Data Privacy Act of 2012 (Republic Act No. 10173), its implementing rules, and other applicable Philippine laws. The Act recognizes data subject rights, which may include the right to be informed, access and correct personal information, object to certain processing, and seek erasure or blocking where applicable. These rights are subject to legal conditions and exceptions.',
                    'This page is an informational summary of the website’s practices, not legal advice or a determination of compliance. For official information, consult the law and the National Privacy Commission.',
                ],
                links: [
                    {
                        label: 'Republic Act No. 10173 — Data Privacy Act of 2012',
                        url: 'https://www.officialgazette.gov.ph/2012/08/15/republic-act-no-10173/',
                    },
                    {
                        label: 'National Privacy Commission',
                        url: 'https://privacy.gov.ph/',
                    },
                ],
            },
            {
                heading: 'Questions or requests',
                paragraphs: [
                    'For privacy questions or requests about information you have submitted, contact the newsroom using the Contact page. Please include enough detail for staff to locate your message, but do not send passwords or unrelated sensitive information.',
                ],
            },
        ],
    },
};

export function LegalSections({ sections, idPrefix }: { sections: LegalSection[]; idPrefix: string }) {
    return (
        <div className="space-y-4">
            {sections.map((section, index) => (
                <section
                    key={section.heading}
                    aria-labelledby={`${idPrefix}-section-${index + 1}`}
                    className="border-paper-edge rounded-2xl border bg-white/75 px-5 py-6 shadow-sm sm:px-7 sm:py-7"
                >
                    <div className="flex items-start gap-4">
                        <span
                            aria-hidden="true"
                            className="bg-paper-edge text-forest flex size-9 shrink-0 items-center justify-center rounded-xl font-sans text-xs font-bold"
                        >
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0">
                            <h2 id={`${idPrefix}-section-${index + 1}`} className="font-display text-forest text-xl font-semibold sm:text-2xl">
                                {section.heading}
                            </h2>
                            <div className="text-ink-soft mt-3 space-y-4 text-sm leading-7 sm:text-base">
                                {section.paragraphs.map((paragraph) => (
                                    <p key={paragraph}>{paragraph}</p>
                                ))}
                                {section.links && (
                                    <ul className="flex flex-col gap-2 pt-1">
                                        {section.links.map((link) => (
                                            <li key={link.url}>
                                                <a
                                                    href={link.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-forest decoration-forest/30 hover:decoration-forest inline-flex items-center gap-1 font-semibold underline underline-offset-4"
                                                >
                                                    {link.label}
                                                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                                                    <span className="sr-only">(opens in a new tab)</span>
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            ))}
        </div>
    );
}

export function FooterLegalDialog({ documentType }: { documentType: LegalDocumentType }) {
    const document = legalDocuments[documentType];

    return (
        <Dialog>
            <DialogTrigger asChild>
                <button
                    type="button"
                    className="transition-colors hover:text-white hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                >
                    {document.title}
                </button>
            </DialogTrigger>
            <DialogContent className="border-paper-edge bg-paper text-ink flex max-h-[85vh] w-[calc(100%-2rem)] max-w-3xl flex-col gap-0 overflow-hidden p-0 shadow-2xl sm:rounded-2xl">
                <DialogHeader className="border-paper-edge bg-forest shrink-0 border-b px-5 py-5 pr-14 text-left text-white sm:px-7">
                    <p className="font-sans text-[0.65rem] font-semibold tracking-[0.14em] text-white/65 uppercase">
                        Publication policies · Effective {document.effectiveDate}
                    </p>
                    <DialogTitle className="font-display mt-2 text-2xl font-semibold text-white">{document.title}</DialogTitle>
                    <DialogDescription className="mt-2 max-w-2xl text-sm leading-6 text-white/75">{document.intro}</DialogDescription>
                </DialogHeader>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-7 sm:py-6">
                    <LegalSections sections={document.sections} idPrefix={`legal-dialog-${documentType}`} />
                    <p className="text-ink-soft mt-5 text-sm">
                        Questions?{' '}
                        <Link
                            href="/contact"
                            className="text-forest decoration-forest/30 hover:decoration-forest font-semibold underline underline-offset-4"
                        >
                            Contact the newsroom
                        </Link>
                    </p>
                </div>
            </DialogContent>
        </Dialog>
    );
}
