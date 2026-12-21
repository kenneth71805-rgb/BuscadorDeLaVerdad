export type ArticleWorkflowStatus =
    | 'pitched'
    | 'assigned'
    | 'drafting'
    | 'in_review'
    | 'revisions_requested'
    | 'approved'
    | 'scheduled'
    | 'published'
    | 'archived';

export type ExistingArticleStatus =
    | 'draft'
    | 'submitted'
    | 'category_approved'
    | 'in_review'
    | 'revision_requested'
    | 'resubmitted'
    | 'approved'
    | 'scheduled'
    | 'published'
    | 'rejected'
    | 'archived';

export type EditorialRole = 'writer' | 'section_head' | 'editor' | 'editor_in_chief' | 'admin';
export type WorkflowIcon = 'lightbulb' | 'user-plus' | 'pen-line' | 'scan-search' | 'rotate-ccw' | 'badge-check' | 'calendar-clock' | 'globe' | 'archive';

export interface ArticleStatusDefinition {
    key: ArticleWorkflowStatus;
    label: string;
    colorToken: string;
    icon: WorkflowIcon;
    proposed: boolean;
}

export interface WorkflowTransition {
    from: ArticleWorkflowStatus;
    to: ArticleWorkflowStatus;
    roles: readonly EditorialRole[];
}

export const ARTICLE_STATUS_DEFINITIONS: Record<ArticleWorkflowStatus, ArticleStatusDefinition> = {
    pitched: { key: 'pitched', label: 'Pitched', colorToken: 'var(--status-pitched)', icon: 'lightbulb', proposed: true },
    assigned: { key: 'assigned', label: 'Assigned', colorToken: 'var(--status-assigned)', icon: 'user-plus', proposed: true },
    drafting: { key: 'drafting', label: 'Drafting', colorToken: 'var(--status-drafting)', icon: 'pen-line', proposed: false },
    in_review: { key: 'in_review', label: 'In review', colorToken: 'var(--status-in-review)', icon: 'scan-search', proposed: false },
    revisions_requested: { key: 'revisions_requested', label: 'Revisions requested', colorToken: 'var(--status-revisions)', icon: 'rotate-ccw', proposed: false },
    approved: { key: 'approved', label: 'Approved', colorToken: 'var(--status-approved)', icon: 'badge-check', proposed: false },
    scheduled: { key: 'scheduled', label: 'Scheduled', colorToken: 'var(--status-scheduled)', icon: 'calendar-clock', proposed: false },
    published: { key: 'published', label: 'Published', colorToken: 'var(--status-published)', icon: 'globe', proposed: false },
    archived: { key: 'archived', label: 'Archived', colorToken: 'var(--status-archived)', icon: 'archive', proposed: false },
};

export const EXISTING_STATUS_TO_WORKFLOW: Record<ExistingArticleStatus, ArticleWorkflowStatus> = {
    draft: 'drafting',
    submitted: 'in_review',
    category_approved: 'in_review',
    in_review: 'in_review',
    revision_requested: 'revisions_requested',
    resubmitted: 'in_review',
    approved: 'approved',
    scheduled: 'scheduled',
    published: 'published',
    rejected: 'revisions_requested',
    archived: 'archived',
};

export const WORKFLOW_TAB_STATUSES: readonly ArticleWorkflowStatus[] = [
    'drafting',
    'in_review',
    'approved',
    'scheduled',
    'published',
    'archived',
];

const transitions: readonly WorkflowTransition[] = [
    { from: 'pitched', to: 'assigned', roles: ['section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'assigned', to: 'drafting', roles: ['writer', 'section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'drafting', to: 'in_review', roles: ['writer', 'section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'in_review', to: 'approved', roles: ['section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'in_review', to: 'revisions_requested', roles: ['section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'revisions_requested', to: 'drafting', roles: ['writer', 'section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'revisions_requested', to: 'in_review', roles: ['writer', 'section_head', 'editor', 'editor_in_chief', 'admin'] },
    { from: 'approved', to: 'scheduled', roles: ['editor', 'editor_in_chief', 'admin'] },
    { from: 'approved', to: 'published', roles: ['editor', 'editor_in_chief', 'admin'] },
    { from: 'scheduled', to: 'published', roles: ['editor', 'editor_in_chief', 'admin'] },
    { from: 'scheduled', to: 'approved', roles: ['editor', 'editor_in_chief', 'admin'] },
    { from: 'published', to: 'approved', roles: ['editor', 'editor_in_chief', 'admin'] },
];

export function mapExistingStatus(status: string): ArticleWorkflowStatus | null {
    return Object.prototype.hasOwnProperty.call(EXISTING_STATUS_TO_WORKFLOW, status)
        ? EXISTING_STATUS_TO_WORKFLOW[status as ExistingArticleStatus]
        : null;
}

export function canTransition(role: EditorialRole, from: ArticleWorkflowStatus, to: ArticleWorkflowStatus): boolean {
    return transitions.some((transition) => transition.from === from && transition.to === to && transition.roles.includes(role));
}

export function nextActions(role: EditorialRole, status: ArticleWorkflowStatus): ArticleWorkflowStatus[] {
    return transitions
        .filter((transition) => transition.from === status && transition.roles.includes(role))
        .map((transition) => transition.to);
}

export function canPublish(role: EditorialRole): boolean {
    return role === 'editor' || role === 'editor_in_chief' || role === 'admin';
}

export function requiresArchiveReason(_role: EditorialRole, _status: ArticleWorkflowStatus): boolean {
    return true;
}

export function isPublisherTransition(role: EditorialRole, to: ArticleWorkflowStatus): boolean {
    return to === 'published' && canPublish(role);
}
