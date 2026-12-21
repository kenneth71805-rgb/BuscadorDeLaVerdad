import AssignmentForm, { AssignmentData } from '@/components/assignment-form';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';

type ReviewNote = {
    id: number;
    body: string;
    author: string;
    at: string | null;
};

type Props = {
    assignment: AssignmentData;
    categories: { id: number; name: string }[];
    staff: { id: number; name: string; role: string }[];
    can_edit: boolean;
    is_assignee: boolean;
    can_add_review_note: boolean;
    review_notes: ReviewNote[];
    statuses: Record<string, string>;
};

export default function Edit({
    assignment,
    categories,
    staff,
    can_edit,
    is_assignee,
    can_add_review_note,
    review_notes,
    statuses,
}: Props) {
    const [reviewNote, setReviewNote] = useState('');
    const [requestReviewNote, setRequestReviewNote] = useState('');

    const setStatus = (status: string, note?: string) =>
        router.put(route('assignments.status', assignment.id), { status, note }, { preserveScroll: true });

    const addReviewNote: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        router.post(
            route('assignments.review-notes.store', assignment.id),
            { body: reviewNote },
            {
                preserveScroll: true,
                onSuccess: () => setReviewNote(''),
            },
        );
    };

    const assigneeActions = [
        { value: 'in_progress', label: 'Mark progress', variant: 'outline' as const },
        { value: 'done', label: 'Mark done', variant: 'default' as const },
        { value: 'review_requested', label: 'Request to review', variant: 'outline' as const },
    ];
    const assigneeView = is_assignee && !can_edit;

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Assignments', href: '/assignments' },
                { title: assignment.title, href: `/assignments/${assignment.id}/edit` },
            ]}
        >
            <Head title={assignment.title} />
            <div className="flex flex-col gap-6 p-4">
                <h1 className="workspace-page-header workspace-page-header--editorial-desk text-2xl font-semibold">{assignment.title}</h1>
                <Flash />
                <section aria-labelledby="status-h">
                    <h2 id="status-h" className="mb-2 text-lg font-semibold">
                        Status: {statuses[assignment.status]}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {assigneeView
                            ? assigneeActions
                                  .filter((action) => action.value !== assignment.status)
                                  .map((action) => (
                                      <Button
                                          key={action.value}
                                          variant={action.variant}
                                          onClick={() => {
                                              if (action.value === 'review_requested') {
                                                  document.getElementById('request-review-feedback')?.focus();
                                                  return;
                                              }
                                              setStatus(action.value);
                                          }}
                                      >
                                          {action.label}
                                      </Button>
                                  ))
                            : Object.entries(statuses)
                                  .filter(([value]) => value !== assignment.status)
                                  .map(([value, label]) => (
                                      <Button key={value} variant={value === 'done' ? 'default' : 'outline'} onClick={() => setStatus(value)}>
                                          Mark as {label.toLowerCase()}
                                      </Button>
                                  ))}
                    </div>
                </section>
                {assigneeView && (
                    <p className="text-muted-foreground text-sm">
                        View mode: assignment details are read-only. Use the actions above to update work progress.
                    </p>
                )}
                {assigneeView && assignment.status !== 'review_requested' && (
                    <section aria-labelledby="request-review-h" className="border-border/80 bg-card grid gap-3 rounded-2xl border p-5">
                        <h2 id="request-review-h" className="font-semibold">Request review feedback</h2>
                        <label htmlFor="request-review-feedback" className="text-sm">
                            Tell the sender what should be reviewed
                        </label>
                        <textarea
                            id="request-review-feedback"
                            value={requestReviewNote}
                            onChange={(event) => setRequestReviewNote(event.target.value)}
                            rows={4}
                            minLength={3}
                            maxLength={2000}
                            required
                            className="border-input bg-background w-full rounded-xl border px-3 py-2.5 text-sm"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            disabled={requestReviewNote.trim().length < 3}
                            onClick={() => setStatus('review_requested', requestReviewNote.trim())}
                        >
                            Request to review
                        </Button>
                    </section>
                )}
                {can_add_review_note && (
                    <section aria-labelledby="review-thread-h" className="border-border/80 bg-card grid gap-4 rounded-2xl border p-5">
                        <h2 id="review-thread-h" className="font-semibold">Review notes</h2>
                        {review_notes.length === 0 ? (
                            <p className="text-muted-foreground text-sm">No review feedback yet.</p>
                        ) : (
                            <ol className="grid gap-3">
                                {review_notes.map((note) => (
                                    <li key={note.id} className="border-border rounded-xl border p-3">
                                        <p className="whitespace-pre-wrap text-sm">{note.body}</p>
                                        <p className="text-muted-foreground mt-2 text-xs">
                                            {note.author}{note.at ? ` · ${new Date(note.at).toLocaleString()}` : ''}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        )}
                        <form onSubmit={addReviewNote} className="grid gap-3">
                            <label htmlFor="review-note" className="text-sm font-medium">Add review feedback</label>
                            <textarea
                                id="review-note"
                                value={reviewNote}
                                onChange={(event) => setReviewNote(event.target.value)}
                                rows={4}
                                minLength={3}
                                maxLength={2000}
                                required
                                className="border-input bg-background w-full rounded-xl border px-3 py-2.5 text-sm"
                            />
                            <Button type="submit" disabled={reviewNote.trim().length < 3}>Add feedback</Button>
                        </form>
                    </section>
                )}
                <AssignmentForm assignment={assignment} categories={categories} staff={staff} readOnly={!can_edit} />
            </div>
        </AppLayout>
    );
}
