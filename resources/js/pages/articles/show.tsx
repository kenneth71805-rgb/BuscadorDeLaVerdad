import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen, statusLabels } from '@/lib/status';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

type Action = { to: string; label: string; needs_reason: boolean; needs_schedule: boolean; danger: boolean };

function reasonChoicesFor(action: Action): string[] {
    if (action.to === 'revision_requested') {
        return ['Needs additional reporting or sources', 'Fact-checking required', 'Clarify context or details', 'Revise structure or writing'];
    }

    if (action.to === 'rejected') {
        return [
            'Claims could not be verified',
            "Outside the publication's coverage scope",
            'Duplicate coverage',
            'Does not meet editorial standards',
        ];
    }

    return ['Administrative override', 'Correcting the workflow status', 'Editorial decision recorded'];
}

type Props = {
    article: {
        id: number;
        title: string;
        subtitle: string | null;
        paragraphs: string[];
        category: string;
        author: string;
        status: string;
        scheduled_for: string | null;
        published_at: string | null;
        public_url: string | null;
    };
    lead: {
        id: number;
        url: string;
        alt: string;
        caption: string | null;
        credit: string | null;
        credit_attribution: string | null;
        is_public: boolean;
        can_release: boolean;
    } | null;
    can_edit: boolean;
    can_correct: boolean;
    pending_correction: { id: number } | null;
    corrections: { id: number; version: number; status: string; at: string | null }[];
    comments: { id: number; body: string; author: string; at: string | null }[];
    draft_snapshots: { id: number; title: string; actor: string; at: string | null }[];
    actions: Action[];
    history: { id: number; from: string | null; to: string; actor: string; reason: string | null; at: string | null }[];
};

export default function Show({
    article,
    lead,
    can_edit,
    can_correct,
    pending_correction,
    corrections,
    comments,
    draft_snapshots,
    actions,
    history,
}: Props) {
    const { flash, errors } = usePage<SharedData & { errors: Record<string, string> }>().props;
    const [reasonChoice, setReasonChoice] = useState('');
    const [customReason, setCustomReason] = useState('');
    const [scheduledFor, setScheduledFor] = useState('');
    const [selectedActionTo, setSelectedActionTo] = useState(actions[0]?.to ?? '');
    const [busy, setBusy] = useState(false);
    const {
        data: commentData,
        setData: setCommentData,
        post: postComment,
        reset: resetComment,
        processing: commentProcessing,
        errors: commentErrors,
    } = useForm({ body: '' });

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Articles', href: '/articles' },
        { title: article.title, href: `/articles/${article.id}` },
    ];

    const selectedAction = actions.find((action) => action.to === selectedActionTo) ?? actions[0];
    const reasonChoices = selectedAction ? reasonChoicesFor(selectedAction) : [];
    const reason = reasonChoice === 'other' ? customReason.trim() : reasonChoice;

    const act = (action: Action) => {
        setBusy(true);
        router.post(
            route('articles.transition', article.id),
            {
                to: action.to,
                reason: action.needs_reason ? reason : null,
                scheduled_for: action.needs_schedule ? scheduledFor : null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setReasonChoice('');
                    setCustomReason('');
                    setScheduledFor('');
                },
                onFinish: () => setBusy(false),
            },
        );
    };

    const submitTransition: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (selectedAction) {
            act(selectedAction);
        }
    };

    const submitComment: FormEventHandler = (event) => {
        event.preventDefault();
        postComment(route('articles.comments.store', article.id), {
            preserveScroll: true,
            onSuccess: () => resetComment(),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={article.title} />
            <div className="mx-auto grid w-full max-w-7xl gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(18rem,0.8fr)]">
                <article className="grid min-w-0 content-start gap-5">
                    {flash?.success && (
                        <p role="status" className="rounded-xl border border-green-600/30 bg-green-50 px-4 py-3 text-sm text-green-800">
                            {flash.success}
                        </p>
                    )}
                    <header className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                        <div className="bg-primary h-1" />
                        <div className="grid gap-4 p-5 sm:p-7">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold">{article.category}</span>
                                <span className="bg-muted text-muted-foreground rounded-full px-3 py-1 text-xs font-medium">
                                    {statusLabels[article.status] ?? article.status}
                                </span>
                            </div>
                            <div className="grid gap-2">
                                <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">{article.title}</h1>
                                {article.subtitle && <p className="text-muted-foreground max-w-3xl text-lg leading-relaxed">{article.subtitle}</p>}
                            </div>
                            <div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 border-t pt-3 text-sm">
                                <span>
                                    By <span className="text-foreground font-medium">{article.author}</span>
                                </span>
                                {article.published_at && <span>Published {formatWhen(article.published_at)}</span>}
                                {article.scheduled_for && <span>Scheduled for {formatWhen(article.scheduled_for)}</span>}
                            </div>
                        </div>
                    </header>

                    {lead && (
                        <figure className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                            <div className="bg-muted">
                                <img src={lead.url} alt={lead.alt} className="max-h-[34rem] w-full object-cover" />
                            </div>
                            <figcaption className="flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
                                <div className="grid gap-1">
                                    {lead.caption && <p className="text-sm">{lead.caption}</p>}
                                    {lead.credit_attribution && <p className="text-muted-foreground text-xs">{lead.credit_attribution}</p>}
                                    <p
                                        className={`text-xs font-medium ${lead.is_public ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'}`}
                                    >
                                        {lead.is_public ? 'Approved for public release' : 'Private until approved'}
                                    </p>
                                </div>
                                {lead.can_release && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            router.put(route('media.release', lead.id), { public: !lead.is_public }, { preserveScroll: true })
                                        }
                                    >
                                        {lead.is_public ? 'Withdraw approval' : 'Approve photo'}
                                    </Button>
                                )}
                            </figcaption>
                        </figure>
                    )}

                    <section className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-8">
                        <h2 className="sr-only">Article body</h2>
                        <div className="mx-auto max-w-[72ch] font-serif text-lg leading-[1.85]">
                            {article.paragraphs.map((p, i) => (
                                <p key={i} className="mb-5 last:mb-0">
                                    {p}
                                </p>
                            ))}
                        </div>
                    </section>

                    <section aria-labelledby="comments-h" className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5 shadow-sm sm:p-6">
                        <div>
                            <h2 id="comments-h" className="font-display text-xl font-semibold">
                                Internal comments
                            </h2>
                            <p className="text-muted-foreground mt-1 text-sm">Visible only to staff who can access this article.</p>
                        </div>
                        {comments.length === 0 ? (
                            <p className="text-muted-foreground bg-muted/50 rounded-xl px-4 py-3 text-sm">No comments yet.</p>
                        ) : (
                            <ol className="divide-border divide-y">
                                {comments.map((comment) => (
                                    <li key={comment.id} className="py-4 first:pt-0 last:pb-0">
                                        <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                                        <p className="text-muted-foreground mt-2 text-xs">
                                            {comment.author} · {formatWhen(comment.at)}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        )}
                        <form onSubmit={submitComment} className="grid gap-2 border-t pt-4">
                            <label htmlFor="internal-comment" className="text-sm font-medium">
                                Add a comment
                            </label>
                            <textarea
                                id="internal-comment"
                                value={commentData.body}
                                onChange={(event) => setCommentData('body', event.target.value)}
                                rows={3}
                                maxLength={2000}
                                required
                                placeholder="Share a note with the editorial team…"
                                className="border-input bg-background focus-visible:ring-ring min-h-24 resize-y rounded-xl border p-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
                            />
                            <InputError message={commentErrors.body} />
                            <Button type="submit" className="w-fit" size="sm" disabled={commentProcessing}>
                                {commentProcessing ? 'Adding…' : 'Add comment'}
                            </Button>
                        </form>
                    </section>
                </article>

                <aside className="grid content-start gap-4">
                    <section aria-labelledby="actions-h" className="border-border/80 bg-card rounded-2xl border p-5 shadow-sm sm:p-6">
                        <h2 id="actions-h" className="font-display text-xl font-semibold">
                            Next step
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">Move this story forward in the editorial workflow.</p>
                        {actions.length === 0 ? (
                            <p className="text-muted-foreground bg-muted/50 mt-4 rounded-xl px-4 py-3 text-sm">
                                No workflow action is available right now.
                            </p>
                        ) : (
                            <form onSubmit={submitTransition} className="mt-4 grid gap-3">
                                {actions.length > 1 && (
                                    <div className="grid gap-1.5">
                                        <label htmlFor="workflow-action" className="text-sm font-medium">
                                            Choose an action
                                        </label>
                                        <select
                                            id="workflow-action"
                                            value={selectedAction?.to ?? ''}
                                            onChange={(event) => {
                                                setSelectedActionTo(event.target.value);
                                                setReasonChoice('');
                                                setCustomReason('');
                                            }}
                                            className="border-input bg-background h-10 rounded-xl border px-3 text-sm"
                                        >
                                            {actions.map((action) => (
                                                <option key={action.to} value={action.to}>
                                                    {action.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                {selectedAction?.needs_reason && (
                                    <div className="grid gap-1.5">
                                        <label htmlFor="reason" className="text-sm font-medium">
                                            Reason
                                        </label>
                                        <select
                                            id="reason"
                                            value={reasonChoice}
                                            onChange={(event) => setReasonChoice(event.target.value)}
                                            required
                                            className="border-input bg-background h-10 rounded-xl border px-3 text-sm"
                                        >
                                            <option value="">Choose a reason</option>
                                            {reasonChoices.map((choice) => (
                                                <option key={choice} value={choice}>
                                                    {choice}
                                                </option>
                                            ))}
                                            <option value="other">Other</option>
                                        </select>
                                        {reasonChoice === 'other' && (
                                            <>
                                                <label htmlFor="other-reason" className="text-sm font-medium">
                                                    Other reason
                                                </label>
                                                <textarea
                                                    id="other-reason"
                                                    value={customReason}
                                                    onChange={(event) => setCustomReason(event.target.value)}
                                                    rows={3}
                                                    maxLength={2000}
                                                    required
                                                    placeholder="Write a short reason…"
                                                    className="border-input bg-background focus-visible:ring-ring resize-y rounded-xl border p-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
                                                />
                                            </>
                                        )}
                                        <InputError message={errors.reason} />
                                    </div>
                                )}
                                {selectedAction?.needs_schedule && (
                                    <div className="grid gap-1.5">
                                        <label htmlFor="when" className="text-sm font-medium">
                                            Publish date and time
                                        </label>
                                        <input
                                            id="when"
                                            type="datetime-local"
                                            value={scheduledFor}
                                            onChange={(event) => setScheduledFor(event.target.value)}
                                            required
                                            className="border-input bg-background h-10 rounded-xl border px-3 text-sm"
                                        />
                                    </div>
                                )}
                                <InputError message={errors.transition ?? errors.to ?? errors.scheduled_for ?? errors.reason} />
                                <Button
                                    type="submit"
                                    disabled={busy || !selectedAction}
                                    variant={selectedAction?.danger ? 'destructive' : 'default'}
                                    className="w-full"
                                >
                                    {busy ? 'Saving…' : actions.length > 1 ? 'Continue' : selectedAction?.label}
                                </Button>
                            </form>
                        )}
                        {(can_edit || (can_correct && !pending_correction) || article.public_url) && (
                            <nav aria-label="Article links" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t pt-4 text-sm">
                                {can_edit && (
                                    <Link href={`/articles/${article.id}/edit`} className="text-primary underline underline-offset-4">
                                        Edit article
                                    </Link>
                                )}
                                {can_correct && !pending_correction && (
                                    <Link href={`/articles/${article.id}/correction`} className="text-primary underline underline-offset-4">
                                        Propose correction
                                    </Link>
                                )}
                                {article.public_url && (
                                    <a
                                        href={article.public_url}
                                        className="text-primary underline underline-offset-4"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        View public story
                                    </a>
                                )}
                            </nav>
                        )}
                    </section>

                    {pending_correction && (
                        <section className="rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                            <h2 className="font-semibold">Correction awaiting review</h2>
                            <p className="mt-1">The live article remains unchanged until it is approved.</p>
                            <Link
                                href={`/corrections/${pending_correction.id}`}
                                className="mt-2 inline-block font-medium underline underline-offset-4"
                            >
                                Review correction
                            </Link>
                        </section>
                    )}

                    {corrections.length > 0 && (
                        <section aria-labelledby="corr-h" className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                            <h2 id="corr-h" className="font-display text-lg font-semibold">
                                Corrections
                            </h2>
                            <ul className="text-muted-foreground mt-2 grid gap-2 text-sm">
                                {corrections.map((c) => (
                                    <li key={c.id}>
                                        <Link href={`/corrections/${c.id}`} className="text-primary underline underline-offset-4">
                                            Correction {c.version}
                                        </Link>{' '}
                                        · {c.status === 'applied' ? 'published' : 'declined'}
                                        {c.at && ` · ${formatWhen(c.at)}`}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {draft_snapshots.length > 0 && (
                        <section className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                            <details>
                                <summary id="drafts-h" className="font-display cursor-pointer text-lg font-semibold">
                                    Draft versions ({draft_snapshots.length})
                                </summary>
                                <ol className="divide-border mt-3 divide-y text-sm">
                                    {draft_snapshots.map((snapshot) => (
                                        <li key={snapshot.id} className="py-3 first:pt-0 last:pb-0">
                                            <p className="font-medium">{snapshot.title}</p>
                                            <p className="text-muted-foreground mt-1 text-xs">
                                                Saved by {snapshot.actor} · {formatWhen(snapshot.at)}
                                            </p>
                                            {can_edit && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-2"
                                                    onClick={() =>
                                                        router.post(
                                                            route('articles.draft-snapshots.restore', [article.id, snapshot.id]),
                                                            {},
                                                            { preserveScroll: true },
                                                        )
                                                    }
                                                >
                                                    Restore
                                                </Button>
                                            )}
                                        </li>
                                    ))}
                                </ol>
                            </details>
                        </section>
                    )}

                    <section aria-labelledby="history-h" className="border-border/80 bg-card rounded-2xl border p-4 shadow-sm">
                        <details>
                            <summary id="history-h" className="font-display cursor-pointer text-lg font-semibold">
                                History ({history.length})
                            </summary>
                            <ol className="divide-border mt-3 divide-y text-sm">
                                {history.map((h) => (
                                    <li key={h.id} className="py-3 first:pt-0 last:pb-0">
                                        <div>
                                            <span className="font-medium">{statusLabels[h.to] ?? h.to}</span>{' '}
                                            <span className="text-muted-foreground">by {h.actor}</span>
                                        </div>
                                        {h.reason && <p className="text-muted-foreground mt-1">{h.reason}</p>}
                                        <div className="text-muted-foreground mt-1 text-xs">{formatWhen(h.at)}</div>
                                    </li>
                                ))}
                            </ol>
                        </details>
                    </section>
                </aside>
            </div>
        </AppLayout>
    );
}
