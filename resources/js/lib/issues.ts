export type IssueLayout = 'empty' | 'feature' | 'two' | 'grid';

export type IssueSummary = {
    title: string;
    slug: string;
    url: string;
    issue_date: string;
    description?: string | null;
    page_count?: number | null;
    cover: {
        url: string;
        alt: string;
        width?: number | null;
        height?: number | null;
        focal?: { x: number; y: number } | null;
        is_front_page?: boolean;
    } | null;
};

export function getIssueLayout(count: number): IssueLayout {
    if (count === 0) return 'empty';
    if (count === 1) return 'feature';
    if (count === 2) return 'two';
    return 'grid';
}

export function normalizeHeadline(title: string, allowList: string[] = ['KLD', 'PDF', 'CHED']): string {
    const trimmed = title.trim();
    if (!trimmed) return '';

    const words = trimmed.split(/\s+/);
    const hasAllCapsRun = words.some((word) => /^[A-Z]{2,}(?:['’-][A-Z]+)*$/.test(word.replace(/[,:.!?;]+$/g, '')));
    if (!hasAllCapsRun) return trimmed;

    return words.map((word) => {
        const punctuation = word.match(/[,:.!?;]+$/)?.[0] ?? '';
        const core = punctuation ? word.slice(0, -punctuation.length) : word;
        const upper = core.toUpperCase();
        if (allowList.includes(upper)) return `${upper}${punctuation}`;

        if (/^[A-Z]{2,}(?:['’-][A-Z]+)*$/.test(core) && !core.includes('.') ) {
            return `${core.charAt(0)}${core.slice(1).toLowerCase()}${punctuation}`;
        }

        return `${core.charAt(0).toUpperCase()}${core.slice(1).toLowerCase()}${punctuation}`;
    }).join(' ');
}

export function splitHeadline(title: string): { main: string; subtitle: string | null } {
    const normalized = normalizeHeadline(title);
    const colonIndex = normalized.indexOf(':');
    if (colonIndex <= 0) return { main: normalized, subtitle: null };

    const main = normalized.slice(0, colonIndex).trim();
    const subtitle = normalized.slice(colonIndex + 1).trim();
    if (main.length > 45 || !subtitle) return { main: normalized, subtitle: null };
    return { main, subtitle };
}

export function formatFileSize(bytes: number | null | undefined): string | null {
    if (bytes === null || bytes === undefined || bytes < 0) return null;
    if (bytes === 0) return '0 KB';
    if (bytes < 1_048_576) {
        const kb = bytes / 1024;
        return `${Math.round(kb).toLocaleString('en-PH')} KB`;
    }
    const mb = bytes / 1_048_576;
    return `${mb.toFixed(mb >= 10 ? 1 : 1)} MB`;
}

export type AdjacentIssue = {
    title: string;
    url: string;
    issue_date: string;
} | null;
