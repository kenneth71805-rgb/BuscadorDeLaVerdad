import Reveal from '@/components/reveal';
import PublicLayout, { NavCategory } from '@/components/public-layout';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
    CONTACT_RULES,
    ContactFieldErrors,
    ContactFormData,
    ContactTopic,
    parseContactTopic,
    topicHelper,
    validateContactField,
} from '@/lib/contact';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Check, Copy, Facebook, Instagram, Mail, MapPin, Send } from 'lucide-react';
import { FormEventHandler, KeyboardEvent, useEffect, useRef, useState } from 'react';

type ContactPageProps = {
    nav: NavCategory[];
    info: {
        contact_email: string | null;
        contact_address: string | null;
        facebook_url: string | null;
        instagram_url: string | null;
    };
    types: Record<string, string>;
};

type ServerErrors = Partial<Record<keyof ContactFormData, string>>;

const fieldClass =
    'border-paper-edge text-ink placeholder:text-ink-soft/70 focus:border-forest focus:ring-forest/15 w-full rounded-lg border bg-white px-4 py-3 text-base transition-[border-color,box-shadow] duration-120 outline-none focus:ring-4';

export default function Contact({ nav, info, types }: ContactPageProps) {
    const page = usePage();
    const reducedMotion = useReducedMotion();
    const pageUrl = typeof page.url === 'string' ? page.url : '';
    const query = new URLSearchParams(pageUrl.split('?')[1] ?? '');
    const initialTopic = parseContactTopic(query.get('topic') ?? query.get('type'));
    const correctionTitle = query.get('article_title')?.slice(0, 200) ?? '';
    const requestedArticleUrl = query.get('article_url') ?? '';
    const correctionArticleUrl = requestedArticleUrl.startsWith('/') && !requestedArticleUrl.startsWith('//') ? requestedArticleUrl : '';
    const hasCorrectionContext =
        initialTopic === 'correction' && correctionTitle.length > 0 && correctionArticleUrl.length > 0;
    const initialMessage = hasCorrectionContext
        ? `Correction request for: ${correctionTitle}\nArticle: ${correctionArticleUrl}\n\nPlease describe the error:\n`
        : '';
    const [touched, setTouched] = useState<Partial<Record<keyof ContactFormData, boolean>>>({});
    const [clientErrors, setClientErrors] = useState<ContactFieldErrors>({});
    const [submitted, setSubmitted] = useState(false);
    const [submitFailure, setSubmitFailure] = useState<string | null>(null);
    const [retryAfter, setRetryAfter] = useState<number | null>(null);
    const summaryRef = useRef<HTMLDivElement | null>(null);
    const successHeadingRef = useRef<HTMLHeadingElement | null>(null);
    const textAreaRef = useRef<HTMLTextAreaElement | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm<ContactFormData>({
        name: '',
        email: '',
        type: initialTopic,
        message: initialMessage,
        consent: false,
        website: '',
    });

    useEffect(() => {
        if (textAreaRef.current) {
            textAreaRef.current.style.height = '0px';
            textAreaRef.current.style.height = `${Math.min(textAreaRef.current.scrollHeight, 320)}px`;
        }
    }, [data.message]);

    useEffect(() => {
        if (submitted) {
            successHeadingRef.current?.focus();
            successHeadingRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
    }, [submitted, reducedMotion]);

    const serverErrors = errors as ServerErrors;

    const validateField = (field: keyof ContactFormData) => {
        setTouched((current) => ({ ...current, [field]: true }));
        const error = validateContactField(field, data[field]);
        setClientErrors((current) => ({ ...current, [field]: error }));
    };

    const mergedError = (field: keyof ContactFieldErrors): string | undefined =>
        touched[field] ? clientErrors[field] || serverErrors[field] : serverErrors[field];

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setSubmitFailure(null);
        setRetryAfter(null);

        const fields: Array<keyof ContactFormData> = ['name', 'email', 'message', 'consent'];
        const nextErrors: ContactFieldErrors = {};
        fields.forEach((field) => {
            const error = validateContactField(field, data[field]);
            if (error) nextErrors[field] = error;
        });

        setTouched({ name: true, email: true, type: true, message: true, consent: true });
        setClientErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            window.requestAnimationFrame(() => {
                summaryRef.current?.focus();
                const firstField = nextErrors.name
                    ? 'name'
                    : nextErrors.email
                      ? 'email'
                      : nextErrors.message
                        ? 'message'
                        : 'consent';
                document.getElementById(firstField)?.focus();
            });
            return;
        }

        post(route('site.contact.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setTouched({});
                setClientErrors({});
                setSubmitted(true);
            },
            onError: (inertiaErrors) => {
                const retryMatch = JSON.stringify(inertiaErrors).match(/(\d+)\s*seconds?/i);
                if (retryMatch) setRetryAfter(Number(retryMatch[1]));
                const hasFieldError = (['name', 'email', 'type', 'message', 'consent'] as const).some(
                    (field) => Boolean(inertiaErrors[field]),
                );
                setSubmitFailure(
                    hasFieldError
                        ? null
                        : "We couldn't send your message. Check your connection and try again.",
                );
                window.requestAnimationFrame(() => {
                    summaryRef.current?.focus();
                    const firstServerField = (['name', 'email', 'type', 'message', 'consent'] as const).find(
                        (field) => Boolean(inertiaErrors[field]),
                    );
                    if (firstServerField) document.getElementById(firstServerField)?.focus();
                });
            },
        });
    };

    const topicOptions: Array<{ value: ContactTopic; label: string }> = [
        { value: 'general', label: types.general || 'General question' },
        { value: 'suggestion', label: types.suggestion || 'Suggestion' },
        { value: 'correction', label: types.correction || 'Correction request' },
        { value: 'other', label: types.other || 'Other' },
    ];

    const moveTopic = (event: KeyboardEvent<HTMLLabelElement>, current: ContactTopic) => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
        event.preventDefault();
        const currentIndex = topicOptions.findIndex((option) => option.value === current);
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        const next = topicOptions[(currentIndex + direction + topicOptions.length) % topicOptions.length];
        setData('type', next.value);
        document.getElementById(`topic-${next.value}`)?.focus();
    };

    if (submitted) {
        return (
            <PublicLayout nav={nav}>
                <Head title="Message sent">
                    <meta name="description" content="Confirmation that your Los Sueños newsroom message was sent." />
                </Head>
                <Reveal
                    as="section"
                    className="border-paper-edge mx-auto max-w-3xl border-y py-12 text-center sm:py-16"
                >
                    <svg aria-hidden="true" viewBox="0 0 48 48" className="success-check text-forest mx-auto size-14">
                        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2" />
                        <path d="M15 24l6 6 12-14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="text-brass-text mt-5 font-sans text-xs font-semibold tracking-[0.16em] uppercase">Message sent</p>
                    <h1
                        ref={successHeadingRef}
                        tabIndex={-1}
                        className="font-display text-forest mt-2 text-[clamp(2.25rem,5vw,4rem)] leading-tight"
                    >
                        Your message was sent
                    </h1>
                    <p className="text-ink-soft mx-auto mt-5 max-w-xl text-base leading-7">
                        The publication will use the email you provided to reply. Resolved messages are deleted one week after they are closed.
                    </p>
                    <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="text-forest mt-7 inline-flex min-h-11 items-center gap-2 border-b border-forest font-sans text-sm font-semibold"
                    >
                        Send another message
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </button>
                </Reveal>
            </PublicLayout>
        );
    }

    const counterNearLimit = data.message.length >= 4500;

    return (
        <PublicLayout nav={nav}>
            <Head title="Contact">
                <meta name="description" content="Contact the editors of Los Sueños with a question, suggestion, or correction." />
            </Head>

            <header className="border-paper-edge border-t border-b py-8 sm:py-10">
                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Get in touch</p>
                <h1
                    className="font-display text-forest mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-semibold"
                    style={{ animation: reducedMotion ? 'none' : 'contact-title-enter 600ms cubic-bezier(0.22,1,0.36,1) 60ms 1 both' }}
                >
                    Newsroom contact
                </h1>
                <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">
                    Send a question, suggestion, or correction to the Los Sueños team.
                </p>
                <span aria-hidden="true" className="bg-gold mt-6 block h-0.5 w-20 origin-left animate-[contact-rule_500ms_var(--ease-quint)_both]" />
            </header>

            <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
                <Reveal as="div" className="lg:col-span-7">
                    <form aria-label="Send a message to the newsroom" onSubmit={submit} noValidate>
                        {(Object.keys(nextVisibleErrors(errors, clientErrors, touched)).length > 0 || submitFailure) && (
                            <div
                                ref={summaryRef}
                                tabIndex={-1}
                                role="alert"
                                className="border-forest/30 mb-6 border-l-4 bg-white px-5 py-4"
                            >
                                <p className="text-forest font-sans text-sm font-bold">Please review the form.</p>
                                {submitFailure && (
                                    <p className="text-ink mt-2 font-sans text-sm leading-6">
                                        {retryAfter
                                            ? `Too many requests. Please wait ${retryAfter} seconds before trying again.`
                                            : submitFailure}
                                    </p>
                                )}
                                <ul className="mt-2 space-y-1 font-sans text-sm">
                                    {(['name', 'email', 'type', 'message', 'consent'] as const).map((field) => {
                                        const error = mergedError(field);
                                        if (!error) return null;
                                        return (
                                            <li key={field}>
                                                <a href={`#${field}`} className="text-forest underline underline-offset-4">{error}</a>
                                            </li>
                                        );
                                    })}
                                </ul>
                                {submitFailure && info.contact_email && (
                                    <p className="text-ink-soft mt-3 font-sans text-sm">
                                        If the problem continues, email <a className="text-forest underline" href={`mailto:${info.contact_email}`}>{info.contact_email}</a>.
                                    </p>
                                )}
                            </div>
                        )}

                        {hasCorrectionContext && (
                            <div className="border-paper-edge mb-5 rounded-lg border px-4 py-3">
                                <p className="text-brass-text font-sans text-xs font-semibold uppercase">Reporting an issue with</p>
                                <Link
                                    href={correctionArticleUrl}
                                    className="text-forest mt-1 inline-flex min-h-11 items-center gap-1 font-display text-lg font-semibold underline underline-offset-4"
                                >
                                    {correctionTitle}
                                    <ArrowUpRight aria-hidden="true" className="size-4" />
                                </Link>
                            </div>
                        )}

                        <fieldset>
                            <legend className="mb-2 font-sans text-sm font-semibold">
                                What is this about? <span className="text-ink-soft font-normal">(required)</span>
                            </legend>
                            <div role="radiogroup" aria-label="Message topic" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {topicOptions.map((option) => {
                                    const selected = data.type === option.value;
                                    return (
                                        <label
                                            key={option.value}
                                            onKeyDown={(event) => moveTopic(event, option.value)}
                                            className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-2 text-center font-sans text-sm transition-[background-color,border-color,color] duration-240 ${
                                                selected
                                                    ? 'border-forest bg-forest text-white'
                                                    : 'border-paper-edge bg-white text-ink hover:border-forest'
                                            }`}
                                        >
                                            <input
                                                id={`topic-${option.value}`}
                                                type="radio"
                                                name="type"
                                                value={option.value}
                                                checked={selected}
                                                onChange={() => setData('type', option.value)}
                                                onBlur={() => validateField('type')}
                                                className="sr-only"
                                            />
                                            {selected && <Check aria-hidden="true" className="size-4 shrink-0 scale-100" />}
                                            <span>{option.label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            <div className="min-h-7 pt-2 font-sans text-sm">
                                {topicHelper(data.type) ? (
                                    <p id="type-helper" className="text-ink-soft">{topicHelper(data.type)}</p>
                                ) : (
                                    <span aria-hidden="true">&nbsp;</span>
                                )}
                            </div>
                            {mergedError('type') && <p className="min-h-5 font-sans text-sm text-red-700">{mergedError('type')}</p>}
                        </fieldset>

                        <div className="mt-3 grid gap-5 md:grid-cols-2">
                            <div>
                                <label htmlFor="name" className="mb-1.5 block font-sans text-sm font-semibold">
                                    Your name <span className="text-ink-soft font-normal">(required)</span>
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    autoComplete="name"
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    onBlur={() => validateField('name')}
                                    className={fieldClass}
                                    maxLength={CONTACT_RULES.nameMax}
                                    aria-invalid={Boolean(mergedError('name'))}
                                    aria-describedby="name-error"
                                    required
                                />
                                <p id="name-error" className="min-h-6 pt-1 font-sans text-sm text-red-700">{mergedError('name') ?? ''}</p>
                            </div>
                            <div>
                                <label htmlFor="email" className="mb-1.5 block font-sans text-sm font-semibold">
                                    Your email <span className="text-ink-soft font-normal">(required)</span>
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    onBlur={() => validateField('email')}
                                    className={fieldClass}
                                    maxLength={CONTACT_RULES.emailMax}
                                    aria-invalid={Boolean(mergedError('email'))}
                                    aria-describedby="email-error"
                                    required
                                />
                                <p id="email-error" className="min-h-6 pt-1 font-sans text-sm text-red-700">{mergedError('email') ?? ''}</p>
                            </div>
                        </div>

                        <div className="mt-2">
                            <label htmlFor="message" className="mb-1.5 block font-sans text-sm font-semibold">
                                Message <span className="text-ink-soft font-normal">(required)</span>
                            </label>
                            <textarea
                                ref={textAreaRef}
                                id="message"
                                name="message"
                                autoComplete="off"
                                value={data.message}
                                onChange={(event) => setData('message', event.target.value)}
                                onBlur={() => validateField('message')}
                                rows={6}
                                maxLength={CONTACT_RULES.messageMax}
                                className={`${fieldClass} max-h-80 resize-none overflow-y-auto leading-6`}
                                aria-invalid={Boolean(mergedError('message'))}
                                aria-describedby="message-helper message-counter message-error"
                                required
                            />
                            <div className="flex items-start justify-between gap-4 pt-1 font-sans text-sm">
                                <p id="message-helper" className="text-ink-soft">Minimum {CONTACT_RULES.messageMin} characters.</p>
                                <p
                                    id="message-counter"
                                    className={counterNearLimit ? 'font-bold text-red-700' : 'text-ink-soft'}
                                    aria-live="polite"
                                >
                                    {data.message.length} / {CONTACT_RULES.messageMax}
                                </p>
                            </div>
                            <p id="message-error" className="min-h-6 pt-1 font-sans text-sm text-red-700">{mergedError('message') ?? ''}</p>
                        </div>

                        <div aria-hidden="true" className="absolute -left-[9999px]">
                            <label htmlFor="website">Leave this field empty</label>
                            <input
                                id="website"
                                name="website"
                                tabIndex={-1}
                                autoComplete="off"
                                value={data.website}
                                onChange={(event) => setData('website', event.target.value)}
                            />
                        </div>

                        <div className="border-paper-edge bg-paper/70 mt-2 rounded-lg border p-4 text-sm leading-6">
                            <p className="text-ink font-sans font-semibold">Privacy notice</p>
                            <p className="text-ink-soft mt-1.5">
                                We use your name, email and message only to answer you and, if you ask for one, to review a correction. Only authorized
                                publication staff can read it. Under the Data Privacy Act of 2012 you may ask to see or delete your message. Resolved
                                messages are deleted automatically one week after they are closed.
                            </p>
                            <Link href="/privacy-policy" className="text-forest mt-2 inline-flex min-h-11 items-center font-sans font-semibold underline underline-offset-4">
                                Read the privacy policy
                            </Link>
                        </div>

                        <label className="mt-4 flex min-h-11 cursor-pointer items-start gap-3 font-sans text-sm leading-6">
                            <input
                                id="consent"
                                name="consent"
                                type="checkbox"
                                checked={data.consent}
                                onChange={(event) => setData('consent', event.target.checked)}
                                onBlur={() => validateField('consent')}
                                className="accent-forest mt-1 size-5 shrink-0"
                                aria-invalid={Boolean(mergedError('consent'))}
                                aria-describedby="consent-error"
                            />
                            <span>I have read the privacy notice and agree that my message may be processed as described. <span className="text-ink-soft">(required)</span></span>
                        </label>
                        <p id="consent-error" className="min-h-6 font-sans text-sm text-red-700">{mergedError('consent') ?? ''}</p>

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-forest hover:bg-forest-deep mt-3 inline-flex min-h-11 items-center gap-3 rounded-lg px-5 py-3 font-sans text-sm font-semibold text-white transition-[background-color,transform] duration-120 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            ) : (
                                <Send aria-hidden="true" className="size-4 transition-transform duration-240 group-hover:translate-x-1 group-hover:-translate-y-1" />
                            )}
                            <span>Send message</span>
                        </button>
                    </form>
                </Reveal>

                <Reveal as="aside" className="lg:col-span-5 lg:sticky lg:top-28" delay={120}>
                    <ContactDetails info={info} />
                </Reveal>
            </div>
        </PublicLayout>
    );
}

function nextVisibleErrors(errors: ServerErrors, clientErrors: ContactFieldErrors, touched: Partial<Record<keyof ContactFormData, boolean>>): ContactFieldErrors {
    const visible: ContactFieldErrors = {};
    (['name', 'email', 'type', 'message', 'consent'] as const).forEach((field) => {
        if (touched[field] && clientErrors[field]) visible[field] = clientErrors[field];
        if (errors[field]) visible[field] = errors[field];
    });
    return visible;
}

function ContactDetails({ info }: { info: ContactPageProps['info'] }) {
    const { copy, copied, error } = useCopyToClipboard();

    return (
        <div className="bg-forest-deep rounded-lg px-6 py-7 text-white sm:px-8 sm:py-8">
            <p className="text-gold font-sans text-xs font-semibold tracking-[0.16em] uppercase">Newsroom contact</p>
            <h2 className="font-display mt-2 text-[clamp(1.875rem,4vw,2.5rem)] leading-tight">Contact details</h2>
            <ul className="mt-6 space-y-6">
                {info.contact_email && (
                    <li>
                        <div className="flex items-center gap-3">
                            <Mail aria-hidden="true" className="size-5 shrink-0 text-gold" />
                            <span className="font-sans text-xs font-semibold uppercase text-white/70">Email</span>
                        </div>
                        <a href={`mailto:${info.contact_email}`} className="mt-2 inline-flex min-h-11 items-center font-sans text-base font-semibold underline decoration-white/40 underline-offset-4">
                            {info.contact_email}
                        </a>
                        <button
                            type="button"
                            onClick={() => copy(info.contact_email!)}
                            className="ml-3 inline-flex min-h-11 items-center gap-2 rounded-md border border-white/30 px-3 font-sans text-sm"
                            aria-label={copied ? 'Email address copied' : 'Copy email address'}
                        >
                            {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                        <p className="sr-only" role="status" aria-live="polite">
                            {copied ? 'Email address copied' : ''}
                        </p>
                        {error && <p className="mt-1 font-sans text-sm text-red-200">Couldn’t copy the address. Select it and copy manually.</p>}
                    </li>
                )}
                {info.contact_address && (
                    <li>
                        <div className="flex items-center gap-3">
                            <MapPin aria-hidden="true" className="size-5 shrink-0 text-gold" />
                            <span className="font-sans text-xs font-semibold uppercase text-white/70">Address</span>
                        </div>
                        <address className="mt-2 font-serif text-base not-italic leading-7">{info.contact_address}</address>
                    </li>
                )}
                {(info.facebook_url || info.instagram_url) && (
                    <li>
                        <p className="font-sans text-xs font-semibold uppercase text-white/70">Follow</p>
                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                            {info.facebook_url && (
                                <a href={info.facebook_url} target="_blank" rel="noopener noreferrer" aria-label="Los Sueños on Facebook (opens in a new tab)" className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold underline decoration-white/30 underline-offset-4">
                                    <Facebook aria-hidden="true" className="size-4" />
                                    Facebook
                                    <ArrowUpRight aria-hidden="true" className="size-3 transition-transform duration-240 group-hover:translate-x-0.5" />
                                </a>
                            )}
                            {info.instagram_url && (
                                <a href={info.instagram_url} target="_blank" rel="noopener noreferrer" aria-label="Los Sueños on Instagram (opens in a new tab)" className="inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold underline decoration-white/30 underline-offset-4">
                                    <Instagram aria-hidden="true" className="size-4" />
                                    Instagram
                                    <ArrowUpRight aria-hidden="true" className="size-3 transition-transform duration-240 group-hover:translate-x-0.5" />
                                </a>
                            )}
                        </div>
                    </li>
                )}
            </ul>
        </div>
    );
}
