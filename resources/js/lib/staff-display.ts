const avatarPalettes = [
    'bg-primary/10 text-primary',
    'bg-brass/15 text-brass-text',
    'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
    'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200',
] as const;

export function getStaffInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);

    return words
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');
}

export function getStaffAvatarPalette(id: number, email: string): (typeof avatarPalettes)[number] {
    const source = `${id}:${email.toLowerCase()}`;
    let hash = 2166136261;

    for (let index = 0; index < source.length; index += 1) {
        hash = Math.imul(hash ^ source.charCodeAt(index), 16777619);
    }

    return avatarPalettes[(hash >>> 0) % avatarPalettes.length];
}

export function formatStaffRelativeTime(value: string, now: Date): string {
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp)) {
        return 'Unknown date';
    }

    const elapsedSeconds = (timestamp - now.getTime()) / 1000;
    const absoluteSeconds = Math.abs(elapsedSeconds);
    const units: { unit: Intl.RelativeTimeFormatUnit; seconds: number; threshold: number }[] = [
        { unit: 'second', seconds: 1, threshold: 60 },
        { unit: 'minute', seconds: 60, threshold: 3600 },
        { unit: 'hour', seconds: 3600, threshold: 86400 },
        { unit: 'day', seconds: 86400, threshold: 2592000 },
        { unit: 'month', seconds: 2592000, threshold: 31536000 },
        { unit: 'year', seconds: 31536000, threshold: Number.POSITIVE_INFINITY },
    ];
    const selected = units.find((entry) => absoluteSeconds < entry.threshold) ?? units[units.length - 1];
    const amount = Math.round(elapsedSeconds / selected.seconds);

    return new Intl.RelativeTimeFormat('en-PH', { numeric: 'auto' }).format(amount, selected.unit);
}

export function formatStaffDateTime(value: string, timezone: string): string {
    return new Intl.DateTimeFormat('en-PH', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: timezone,
    }).format(new Date(value));
}
