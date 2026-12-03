import InputError from '@/components/input-error';
import PublicLayout, { NavCategory } from '@/components/public-layout';
import { PublicPageIntro } from '@/components/public-page-chrome';
import { type SharedData } from '@/types';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowUpRight, Facebook, Instagram, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { FormEventHandler } from 'react';

type Props = {
    nav: NavCategory[];
    info: Record<string, string | null>;
    types: Record<string, string>;
};

export default function Contact({ nav, info, types }: Props) {
    const page = usePage<SharedData>();
    const { flash } = page.props;
    const query = new URLSearchParams(page.url.split('?')[1] ?? '');
    const correctionTitle = query.get('article_title')?.slice(0, 200) ?? '';
    const requestedArticleUrl = query.get('article_url') ?? '';
    const correctionArticleUrl = requestedArticleUrl.startsWith('/') && !requestedArticleUrl.startsWith('//') ? requestedArticleUrl : '';
    const hasCorrectionContext = query.get('type') === 'correction' && correctionTitle.length > 0 && correctionArticleUrl.length > 0;
    const initialType = query.get('type') === 'correction' && types.correction ? 'correction' : 'general';
    const initialMessage = hasCorrectionContext
        ? `Correction request for: ${correctionTitle}\nArticle: ${correctionArticleUrl}\n\nPlease describe the error:\n`
        : '';
    const { data, setData, post, processing, errors, reset } = useForm<{
        name: string;
        email: string;
        type: string;
        message: string;
        consent: boolean;
        website: string;
    }>({
        name: '',
        email: '',
        type: initialType,
        message: initialMessage,
        consent: false,
        website: '', // honeypot
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('site.contact.store'), { preserveScroll: true, onSuccess: () => reset() });
    };

    const field =
        'border-paper-edge focus:border-forest focus:ring-forest/15 w-full rounded-xl border bg-white px-4 py-3 text-sm transition-[border-color,box-shadow] outline-none focus:ring-4';

    return (
        <PublicLayout nav={nav}>
            <Head title="Contact" />
            <PublicPageIntro
                eyebrow="Get in touch"
                title="Contact the newsroom"
                description="Have a question, suggestion, or correction? Send a note to the Los Sueños team and we’ll get back to you."
                icon={MessageCircle}
            />

            <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.5fr)] lg:gap-8">
                <aside className="border-paper-edge overflow-hidden rounded-2xl border bg-white/80 shadow-sm">
                    <div className="bg-forest px-5 py-5 text-white sm:px-6">
                        <span className="mb-4 flex size-11 items-center justify-center rounded-xl bg-white/15">
                            <MessageCircle aria-hidden="true" className="size-5" />
                        </span>
                        <p className="font-sans text-[0.65rem] font-semibold tracking-[0.14em] text-white/70 uppercase">The newsroom</p>
                        <h2 className="font-display mt-1 text-2xl font-semibold">We’re listening.</h2>
                    </div>
                    <div className="space-y-5 p-5 sm:p-6">
                        {info.contact_email && (
                            <a
                                className="group hover:text-forest flex items-start gap-3 rounded-xl transition-colors"
                                href={`mailto:${info.contact_email}`}
                            >
                                <span className="bg-paper-edge/70 text-forest flex size-9 shrink-0 items-center justify-center rounded-lg">
                                    <Mail aria-hidden="true" className="size-4" />
                                </span>
                                <span className="min-w-0">
                                    <span className="text-ink-soft block font-sans text-xs">Email us</span>
                                    <span className="mt-0.5 block text-sm font-medium break-words">{info.contact_email}</span>
                                </span>
                            </a>
                        )}
                        {info.contact_address && (
                            <div className="flex items-start gap-3">
                                <span className="bg-paper-edge/70 text-forest flex size-9 shrink-0 items-center justify-center rounded-lg">
                                    <MapPin aria-hidden="true" className="size-4" />
                                </span>
                                <span>
                                    <span className="text-ink-soft block font-sans text-xs">Visit us</span>
                                    <span className="mt-0.5 block text-sm leading-6">{info.contact_address}</span>
                                </span>
                            </div>
                        )}
                        {(info.facebook_url || info.instagram_url) && (
                            <div className="border-paper-edge border-t pt-4">
                                <p className="text-ink-soft mb-3 font-sans text-xs">Follow the publication</p>
                                <div className="flex flex-wrap gap-2">
                                    {info.facebook_url && (
                                        <a
                                            className="border-paper-edge text-forest hover:bg-paper rounded-full border px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                            href={info.facebook_url}
                                            rel="noopener noreferrer"
                                            target="_blank"
                                        >
                                            <Facebook aria-hidden="true" className="mr-1.5 inline size-3.5" />
                                            Facebook
                                            <ArrowUpRight aria-hidden="true" className="ml-1 inline size-3" />
                                        </a>
                                    )}
                                    {info.instagram_url && (
                                        <a
                                            className="border-paper-edge text-forest hover:bg-paper rounded-full border px-3 py-2 font-sans text-xs font-semibold transition-colors"
                                            href={info.instagram_url}
                                            rel="noopener noreferrer"
                                            target="_blank"
                                        >
                                            <Instagram aria-hidden="true" className="mr-1.5 inline size-3.5" />
                                            Instagram
                                            <ArrowUpRight aria-hidden="true" className="ml-1 inline size-3" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        )}
                        {!info.contact_email && !info.contact_address && !info.facebook_url && !info.instagram_url && (
                            <p className="text-ink-soft text-sm leading-6">Use the form to reach the editors.</p>
                        )}
                    </div>
                </aside>

                <form
                    onSubmit={submit}
                    className="border-paper-edge flex flex-col gap-5 rounded-2xl border bg-white/80 p-5 shadow-sm sm:p-7"
                    noValidate
                >
                    <div className="border-paper-edge flex items-start gap-3 border-b pb-4">
                        <span className="bg-paper-edge/70 text-forest flex size-10 shrink-0 items-center justify-center rounded-xl">
                            <Send aria-hidden="true" className="size-4" />
                        </span>
                        <div>
                            <h2 className="font-display text-ink text-xl font-semibold">Send us a message</h2>
                            <p className="text-ink-soft mt-1 text-sm">We’ll route it to the right people on our team.</p>
                        </div>
                    </div>
                    {flash?.success && (
                        <p role="status" className="rounded-xl border border-green-700/30 bg-green-50 px-4 py-3 text-sm text-green-900">
                            {flash.success}
                        </p>
                    )}
                    {hasCorrectionContext && (
                        <div className="border-forest/15 bg-forest/5 rounded-xl border p-4">
                            <p className="text-forest font-sans text-[0.65rem] font-bold tracking-[0.12em] uppercase">Reporting an issue with</p>
                            <Link
                                href={correctionArticleUrl}
                                className="text-ink hover:text-forest mt-1 inline-flex items-center gap-1 font-display text-lg font-semibold underline decoration-forest/25 underline-offset-4"
                            >
                                {correctionTitle}
                                <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                            </Link>
                            <p className="text-ink-soft mt-1 font-sans text-xs">We’ve added this article’s link to your message.</p>
                        </div>
                    )}

                    <div>
                        <label htmlFor="type" className="mb-1.5 block font-sans text-sm font-semibold">
                            What is this about?
                        </label>
                        <select id="type" value={data.type} onChange={(e) => setData('type', e.target.value)} className={field}>
                            {Object.entries(types).map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.type} />
                    </div>
                    <div>
                        <label htmlFor="name" className="mb-1.5 block font-sans text-sm font-semibold">
                            Your name
                        </label>
                        <input
                            id="name"
                            autoComplete="name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className={field}
                            maxLength={100}
                            required
                        />
                        <InputError message={errors.name} />
                    </div>
                    <div>
                        <label htmlFor="email" className="mb-1.5 block font-sans text-sm font-semibold">
                            Your email (so we can reply)
                        </label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className={field}
                            maxLength={150}
                            required
                        />
                        <InputError message={errors.email} />
                    </div>
                    <div>
                        <label htmlFor="message" className="mb-1.5 block font-sans text-sm font-semibold">
                            Message
                        </label>
                        <textarea
                            id="message"
                            value={data.message}
                            onChange={(e) => setData('message', e.target.value)}
                            rows={7}
                            className={`${field} resize-y leading-6`}
                            maxLength={5000}
                            required
                        />
                        <InputError message={errors.message} />
                    </div>

                    {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
                    <div aria-hidden="true" className="absolute -left-[9999px]">
                        <label htmlFor="website">Leave this field empty</label>
                        <input
                            id="website"
                            tabIndex={-1}
                            autoComplete="off"
                            value={data.website}
                            onChange={(e) => setData('website', e.target.value)}
                        />
                    </div>

                    <div className="text-ink-soft border-paper-edge bg-paper/70 rounded-xl border p-4 text-sm leading-6">
                        <p className="text-ink font-sans font-semibold">Privacy notice</p>
                        <p className="mt-1.5">
                            We use your name, email and message only to answer you and, if you ask for one, to review a correction. Only authorized
                            publication staff can read it. Under the Data Privacy Act of 2012 you may ask to see or delete your message. Resolved
                            messages are deleted automatically one week after they are closed.
                        </p>
                    </div>
                    <label className="text-ink-soft flex cursor-pointer items-start gap-3 text-sm leading-6">
                        <input
                            type="checkbox"
                            checked={data.consent}
                            onChange={(e) => setData('consent', e.target.checked)}
                            className="accent-forest mt-1 size-4 shrink-0 rounded"
                        />
                        <span>I have read the privacy notice and agree that my message may be processed as described.</span>
                    </label>
                    <InputError message={errors.consent} />

                    <div className="border-paper-edge border-t pt-4">
                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-forest hover:bg-forest-deep focus-visible:ring-forest/40 inline-flex items-center gap-2 rounded-full px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-[background-color,transform] hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Send aria-hidden="true" className="size-4" />
                            Send message
                        </button>
                    </div>
                </form>
            </div>
        </PublicLayout>
    );
}
