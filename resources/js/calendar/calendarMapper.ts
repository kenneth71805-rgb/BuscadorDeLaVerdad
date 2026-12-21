import type { CalendarItem, RawCalendarDay, RawCalendarItem } from './types';

function itemKind(item: RawCalendarItem): CalendarItem['kind'] | null {
    return item.kind ?? item.type ?? null;
}

function sourceId(item: RawCalendarItem): number {
    return item.source_id ?? item.id ?? 0;
}

function startIso(day: string, item: RawCalendarItem): string {
    if (item.at_iso) {
        return item.at_iso;
    }
    if (item.at) {
        return item.at;
    }
    if (item.all_day || item.allDay) {
        return `${day}T00:00:00+08:00`;
    }

    const time = item.time ?? '12:00 AM';
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) {
        return `${day}T00:00:00+08:00`;
    }
    let hour = Number(match[1]) % 12;
    if (match[3].toUpperCase() === 'PM') {
        hour += 12;
    }
    return `${day}T${String(hour).padStart(2, '0')}:${match[2]}:00+08:00`;
}

export function mapCalendarItem(day: RawCalendarDay, item: RawCalendarItem): CalendarItem | null {
    const kind = itemKind(item);
    if (!kind) {
        return null;
    }
    const id = sourceId(item);
    const base = {
        id: `${kind}-${id}`,
        sourceId: id,
        title: item.title,
        start: startIso(day.date, item),
        allDay: Boolean(item.all_day ?? item.allDay),
        timezone: 'Asia/Manila' as const,
        href: item.href ?? item.url ?? null,
    };

    if (kind === 'event') {
        return {
            ...base,
            kind,
            section: item.section ?? null,
            location: item.location ?? null,
            visibility: item.visibility ?? 'private',
        };
    }
    if (kind === 'deadline') {
        return {
            ...base,
            kind,
            section: item.section ?? null,
            assignee: item.assignee ?? null,
            status: item.status ?? null,
            overdue: Boolean(item.overdue),
            deadlineTimeIsSynthetic: Boolean(item.deadline_time_is_synthetic),
        };
    }
    return {
        ...base,
        kind,
        section: item.section ?? null,
        status: 'scheduled',
        articleId: item.article_id ?? id,
    };
}

export function mapCalendarDays(days: RawCalendarDay[]): CalendarItem[] {
    return days.flatMap((day) => day.items.map((item) => mapCalendarItem(day, item)).filter((item): item is CalendarItem => item !== null));
}
