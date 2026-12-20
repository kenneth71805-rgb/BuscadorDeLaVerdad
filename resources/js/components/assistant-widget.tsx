import { ArrowUpRight, Bot, Check, LoaderCircle, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

type Link = { label: string; url: string };
type Message = { id: number; from: 'you' | 'helper'; text: string; links?: Link[]; unanswered?: string };
type ApiPayload = {
    answer?: string | null;
    links?: Link[];
    source?: string;
    ok?: boolean;
    errors?: Record<string, string[]>;
    message?: string;
};

const suggestedQuestions = [
    'What sections do you have?',
    'Any upcoming events?',
    'How do I contact the newsroom?',
    'Where can I find photo galleries?',
    'What is Los Sueños?',
    'Who makes up the Los Sueños team?',
    'How do I report a correction?',
];

function isLink(value: unknown): value is Link {
    return (
        typeof value === 'object' &&
        value !== null &&
        'label' in value &&
        typeof value.label === 'string' &&
        'url' in value &&
        typeof value.url === 'string'
    );
}

function isValidationErrors(value: unknown): value is Record<string, string[]> {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value) &&
        Object.values(value).every((messages) => Array.isArray(messages) && messages.every((message) => typeof message === 'string'))
    );
}

const xsrf = () =>
    decodeURIComponent(
        document.cookie
            .split('; ')
            .find((cookie) => cookie.startsWith('XSRF-TOKEN='))
            ?.split('=')[1] ?? '',
    );

async function post(url: string, body: object): Promise<{ status: number; data: ApiPayload }> {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-XSRF-TOKEN': xsrf() },
        credentials: 'same-origin',
        body: JSON.stringify(body),
    });
    const payload: unknown = await response.json();

    if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
        throw new Error('The helper returned an unexpected response. Please try again.');
    }

    const record = payload as Record<string, unknown>;
    const answer = record.answer;
    const links = record.links;
    const errors = record.errors;

    if (answer !== undefined && answer !== null && typeof answer !== 'string') {
        throw new Error('The helper returned an unexpected response. Please try again.');
    }

    if (links !== undefined && (!Array.isArray(links) || !links.every(isLink))) {
        throw new Error('The helper returned an unexpected response. Please try again.');
    }

    if (errors !== undefined && !isValidationErrors(errors)) {
        throw new Error('The helper returned an unexpected response. Please try again.');
    }

    return {
        status: response.status,
        data: {
            answer,
            links,
            ok: typeof record.ok === 'boolean' ? record.ok : undefined,
            errors,
            message: typeof record.message === 'string' ? record.message : undefined,
        },
    };
}

function firstValidationError(errors: ApiPayload['errors']): string | null {
    if (!errors) {
        return null;
    }

    return (
        Object.values(errors)
            .flat()
            .find((message) => typeof message === 'string') ?? null
    );
}

export default function AssistantWidget() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [escalating, setEscalating] = useState<string | null>(null);
    const [sending, setSending] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', consent: false });
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const nextMessageId = useRef(0);
    const wasOpen = useRef(false);

    useEffect(() => {
        if (open) {
            inputRef.current?.focus();
        } else if (wasOpen.current) {
            triggerRef.current?.focus();
        }
        wasOpen.current = open;
    }, [open]);

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) {
            container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
        }
    }, [messages, busy, escalating, sent]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [open]);

    const askQuestion = async (question: string) => {
        const trimmedQuestion = question.trim();
        if (!trimmedQuestion || busy) {
            return;
        }

        setText('');
        setError('');
        setSent(false);
        setMessages((current) => [...current, { id: nextMessageId.current++, from: 'you', text: trimmedQuestion }]);
        setBusy(true);

        try {
            const { status, data } = await post('/assistant', { question: trimmedQuestion });

            if (status === 429) {
                setText(trimmedQuestion);
                setError('You’ve asked several questions in a short time. Please wait a minute and try again.');
                return;
            }
            if (status !== 200) {
                setText(trimmedQuestion);
                setError('The helper is temporarily unavailable. Your question is ready to retry.');
                return;
            }

            const answer = typeof data.answer === 'string' ? data.answer : null;
            setMessages((current) => [
                ...current,
                answer
                    ? { id: nextMessageId.current++, from: 'helper', text: answer, links: data.links }
                    : {
                          id: nextMessageId.current++,
                          from: 'helper',
                          text: 'I couldn’t find an answer in the published information. You can send your question to the newsroom.',
                          unanswered: trimmedQuestion,
                      },
            ]);
        } catch {
            setText(trimmedQuestion);
            setError('Couldn’t connect to the helper. Check your connection and try again.');
        } finally {
            setBusy(false);
        }
    };

    const ask: FormEventHandler = (event) => {
        event.preventDefault();
        void askQuestion(text);
    };

    const escalate: FormEventHandler = async (event) => {
        event.preventDefault();
        if (!escalating || sending) {
            return;
        }

        setError('');
        setSending(true);

        try {
            const { status, data } = await post('/assistant/escalate', { ...form, message: escalating });
            if (status === 200 && data.ok) {
                setSent(true);
                setEscalating(null);
                setForm({ name: '', email: '', consent: false });
            } else if (status === 429) {
                setError('Too many messages were sent recently. Please try again later.');
            } else {
                setError(firstValidationError(data.errors) ?? 'Your message could not be sent. Please check the form and try again.');
            }
        } catch {
            setError('Couldn’t connect to the newsroom. Your message is still here—please try again.');
        } finally {
            setSending(false);
        }
    };

    const startAnotherQuestion = () => {
        setMessages([]);
        setError('');
        setSent(false);
        setEscalating(null);
        setText('');
        inputRef.current?.focus();
    };

    return (
        <div className="font-sans text-sm">
            {!open && (
                <button
                    ref={triggerRef}
                    type="button"
                    onClick={() => setOpen(true)}
                    className="border-forest/10 text-forest focus-visible:ring-forest/40 inline-flex h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-full border bg-white/95 px-0 font-sans text-xs font-semibold shadow-[0_8px_24px_-12px_rgba(13,56,32,0.55)] backdrop-blur transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-white focus-visible:ring-4 focus-visible:outline-none sm:h-11 sm:w-auto sm:px-4"
                    aria-haspopup="dialog"
                    aria-expanded={open}
                >
                    <MessageCircle aria-hidden="true" className="size-4" />
                    <span className="sr-only sm:not-sr-only">Ask the helper</span>
                </button>
            )}

            {open && (
                <section
                    role="dialog"
                    aria-labelledby="helper-title"
                    className="border-paper-edge bg-paper fixed inset-x-2 bottom-2 flex h-[min(42rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-2xl border shadow-[0_24px_80px_-24px_rgba(20,30,20,0.55)] sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(42rem,calc(100dvh-3rem))] sm:w-[25rem]"
                >
                    <header className="bg-forest relative flex items-center gap-3 px-5 py-4 pr-14 text-white">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                            <Bot aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <h2 id="helper-title" className="font-display text-lg leading-tight font-semibold">
                                Website helper
                            </h2>
                            <p className="mt-1 flex items-center gap-1.5 font-sans text-[0.68rem] text-white/75">
                                <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-300" />
                                Automated FAQ · answers from this site
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            aria-label="Close helper"
                            className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                        >
                            <X aria-hidden="true" className="size-5" />
                        </button>
                    </header>

                    <div className="border-paper-edge border-b bg-white/70 px-4 py-3">
                        <p className="text-ink-soft text-xs leading-5">
                            I’m an automated FAQ helper, not a person or AI. I use only public website information and editor-written FAQs. Please
                            don’t share personal details here.
                        </p>
                    </div>

                    <div
                        ref={messagesContainerRef}
                        className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
                        aria-live="polite"
                        aria-relevant="additions text"
                    >
                        {messages.length === 0 && (
                            <div className="border-paper-edge rounded-xl border bg-white p-4">
                                <p className="text-ink font-medium">Hello! What would you like to know?</p>
                                <p className="text-ink-soft mt-1 text-xs leading-5">Choose a suggested question or type your own below.</p>
                            </div>
                        )}

                        {messages.map((message) => (
                            <div key={message.id} className={`flex ${message.from === 'you' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[90%] ${message.from === 'you' ? 'text-right' : ''}`}>
                                    <p
                                        className={`inline-block rounded-2xl px-3.5 py-2.5 text-left leading-6 whitespace-pre-line ${
                                            message.from === 'you'
                                                ? 'bg-forest rounded-br-md text-white'
                                                : 'border-paper-edge text-ink rounded-bl-md border bg-white shadow-sm'
                                        }`}
                                    >
                                        {message.text}
                                    </p>
                                    {message.links && message.links.length > 0 && (
                                        <ul className="mt-2 flex flex-wrap gap-2">
                                            {message.links.map((link) => (
                                                <li key={link.url}>
                                                    <a
                                                        href={link.url}
                                                        target={link.url.startsWith('http') ? '_blank' : undefined}
                                                        rel={link.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                                                        className="border-paper-edge text-forest hover:border-forest/40 hover:bg-forest/5 inline-flex items-center gap-1 rounded-full border bg-white px-3 py-1.5 text-left text-xs font-semibold transition-colors"
                                                    >
                                                        {link.label}
                                                        {link.url.startsWith('http') && <ArrowUpRight aria-hidden="true" className="size-3" />}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {message.unanswered && !sent && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setError('');
                                                setEscalating(message.unanswered ?? null);
                                            }}
                                            className="text-forest focus-visible:ring-forest mt-2 rounded-sm text-left text-xs font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:outline-none"
                                        >
                                            Send this question to the staff
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {busy && (
                            <div className="text-ink-soft flex items-center gap-2 text-xs" role="status">
                                <LoaderCircle aria-hidden="true" className="text-forest size-4 animate-spin" />
                                Checking published information…
                            </div>
                        )}

                        {sent && (
                            <div role="status" className="border-forest/15 bg-forest/5 rounded-xl border p-3.5">
                                <p className="text-forest flex items-center gap-2 font-semibold">
                                    <Check aria-hidden="true" className="size-4" />
                                    Message sent to the newsroom
                                </p>
                                <p className="text-ink-soft mt-1 text-xs leading-5">The staff can reply to the email address you provided.</p>
                                <button
                                    type="button"
                                    onClick={startAnotherQuestion}
                                    className="text-forest mt-2 text-xs font-semibold underline underline-offset-4"
                                >
                                    Ask another question
                                </button>
                            </div>
                        )}

                        {!escalating && !sent && (
                            <div className="pt-1">
                                <p className="text-ink-soft mb-2 flex items-center gap-1.5 text-[0.65rem] font-semibold tracking-[0.12em] uppercase">
                                    <Sparkles aria-hidden="true" className="text-brass-text size-3.5" />
                                    {messages.length === 0 ? 'Suggested questions' : 'Ask about something else'}
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {suggestedQuestions.map((question) => (
                                        <button
                                            key={question}
                                            type="button"
                                            disabled={busy}
                                            onClick={() => void askQuestion(question)}
                                            className="border-paper-edge text-forest hover:border-forest/40 focus-visible:ring-forest rounded-full border bg-white/70 px-3 py-2 text-left text-xs leading-4 transition-[background-color,border-color] hover:bg-white focus-visible:ring-2 focus-visible:outline-none disabled:cursor-wait disabled:opacity-50"
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {escalating && (
                        <form onSubmit={escalate} className="border-paper-edge max-h-[60%] space-y-3 overflow-y-auto border-t bg-white px-4 py-4">
                            <div>
                                <h3 className="text-ink font-semibold">Send your question to the newsroom</h3>
                                <p className="text-ink-soft mt-1 line-clamp-2 text-xs leading-5">&ldquo;{escalating}&rdquo;</p>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                    <label htmlFor="helper-name" className="text-ink-soft mb-1 block text-xs font-medium">
                                        Your name
                                    </label>
                                    <input
                                        id="helper-name"
                                        autoComplete="name"
                                        required
                                        value={form.name}
                                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                                        className="border-paper-edge focus:border-forest focus:ring-forest/15 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2"
                                        maxLength={100}
                                    />
                                </div>
                                <div>
                                    <label htmlFor="helper-email" className="text-ink-soft mb-1 block text-xs font-medium">
                                        Email for a reply
                                    </label>
                                    <input
                                        id="helper-email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={form.email}
                                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                                        className="border-paper-edge focus:border-forest focus:ring-forest/15 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-2"
                                        maxLength={150}
                                    />
                                </div>
                            </div>
                            <label className="text-ink-soft flex cursor-pointer items-start gap-2 text-xs leading-5">
                                <input
                                    type="checkbox"
                                    required
                                    checked={form.consent}
                                    onChange={(event) => setForm({ ...form, consent: event.target.checked })}
                                    className="accent-forest mt-1 size-4 shrink-0"
                                />
                                <span>
                                    I agree that staff may use my name, email, and question to reply. Resolved messages are deleted after one week.
                                </span>
                            </label>
                            <div className="flex gap-2">
                                <button
                                    type="submit"
                                    disabled={sending}
                                    className="bg-forest hover:bg-forest-deep inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 font-semibold text-white transition-colors disabled:opacity-60"
                                >
                                    {sending ? (
                                        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                                    ) : (
                                        <Send aria-hidden="true" className="size-4" />
                                    )}
                                    {sending ? 'Sending…' : 'Send to staff'}
                                </button>
                                <button
                                    type="button"
                                    disabled={sending}
                                    onClick={() => {
                                        setEscalating(null);
                                        setError('');
                                    }}
                                    className="text-ink-soft hover:text-ink rounded-full px-4 font-semibold transition-colors disabled:opacity-60"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    {error && (
                        <p role="alert" className="border-t border-red-200 bg-red-50 px-4 py-2.5 text-xs leading-5 text-red-800">
                            {error}
                        </p>
                    )}

                    {!escalating && !sent && (
                        <form onSubmit={ask} className="border-paper-edge flex items-center gap-2 border-t bg-white p-3">
                            <label htmlFor="helper-q" className="sr-only">
                                Your question
                            </label>
                            <input
                                id="helper-q"
                                ref={inputRef}
                                value={text}
                                onChange={(event) => setText(event.target.value)}
                                maxLength={200}
                                placeholder="Type your question…"
                                className="border-paper-edge focus:border-forest focus:ring-forest/15 bg-paper min-h-11 min-w-0 flex-1 rounded-full border px-4 text-sm transition-[border-color,box-shadow] outline-none focus:ring-2"
                                disabled={busy}
                            />
                            <button
                                type="submit"
                                disabled={busy || !text.trim()}
                                className="bg-forest hover:bg-forest-deep focus-visible:ring-forest/40 flex size-11 shrink-0 items-center justify-center rounded-full text-white transition-colors focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                aria-label="Ask question"
                            >
                                {busy ? (
                                    <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                                ) : (
                                    <Send aria-hidden="true" className="size-4" />
                                )}
                            </button>
                        </form>
                    )}
                </section>
            )}
        </div>
    );
}
