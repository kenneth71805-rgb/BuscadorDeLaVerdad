export const statusLabels: Record<string, string> = {
    draft: 'Draft',
    submitted: 'Submitted',
    category_approved: 'Section approved',
    in_review: 'In review',
    revision_requested: 'Revision requested',
    resubmitted: 'Resubmitted',
    approved: 'Approved',
    scheduled: 'Scheduled',
    published: 'Published',
    rejected: 'Rejected',
    archived: 'Archived',
    pending: 'Pending',
};

export function formatWhen(iso: string | null): string {
    return iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
}

export function formatEventWhen(iso: string, allDay: boolean, timezone = 'Asia/Manila'): string {
    const options: Intl.DateTimeFormatOptions = allDay
        ? { dateStyle: 'medium', timeZone: timezone }
        : { dateStyle: 'medium', timeStyle: 'short', timeZone: timezone };

    return new Intl.DateTimeFormat('en-PH', options).format(new Date(iso));
}
