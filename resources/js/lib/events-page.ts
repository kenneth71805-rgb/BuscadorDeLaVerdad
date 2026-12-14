export type EventType = 'campus' | 'holiday';
export type EventsFilter = 'all' | EventType;
export type EventsView = 'month' | 'agenda';

export type PublicEvent = {
    title: string;
    description: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
    category: string | null;
    is_all_day: boolean;
};

export type CalendarDay = {
    date: string;
    day: number;
    inCurrentMonth: boolean;
};

export type MonthGrid = CalendarDay[][];

export function parseMonthParam(value: string | null, now = new Date(), timezone = 'Asia/Manila'): string {
    if (value && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
    }).formatToParts(now);
    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    return year && month ? `${year}-${month}` : '1970-01';
}

export function parseDayParam(value: string | null, month: string): string | null {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value) && value.startsWith(`${month}-`)) return value;
    return null;
}

export function parseTypeParam(value: string | null): EventsFilter {
    return value === 'campus' || value === 'holiday' ? value : 'all';
}

export function parseViewParam(value: string | null, mobile = false): EventsView {
    return value === 'agenda' || value === 'month' ? value : mobile ? 'agenda' : 'month';
}

export function getEventType(event: PublicEvent): EventType {
    const text = `${event.category ?? ''} ${event.title} ${event.description ?? ''}`.toLowerCase();
    return /holiday|national public holiday|pahinga|walang pasok/.test(text) ? 'holiday' : 'campus';
}

export function groupEventsByDay(events: PublicEvent[], timezone = 'Asia/Manila'): Record<string, PublicEvent[]> {
    const grouped: Record<string, PublicEvent[]> = {};
    events.forEach((event) => {
        const date = new Intl.DateTimeFormat('en-CA', {
            timeZone: timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(new Date(event.starts_at)).replace(/\//g, '-');
        grouped[date] = [...(grouped[date] ?? []), event];
    });
    return grouped;
}

export function buildMonthGrid(year: number, month: number, weekStart: 0 | 1 = 1): MonthGrid {
    if (month < 1 || month > 12) return [];
    const first = new Date(Date.UTC(year, month - 1, 1));
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const jsWeekday = first.getUTCDay();
    const mondayOffset = weekStart === 1 ? (jsWeekday + 6) % 7 : jsWeekday;
    const previousMonth = new Date(Date.UTC(year, month - 1, 0));
    const previousDays = previousMonth.getUTCDate();
    const weekCount = Math.ceil((mondayOffset + daysInMonth) / 7);
    const weeks: MonthGrid = [];

    for (let week = 0; week < weekCount; week++) {
        const row: CalendarDay[] = [];
        for (let column = 0; column < 7; column++) {
            const index = week * 7 + column - mondayOffset;
            let date: Date;
            let inCurrentMonth = true;
            if (index < 0) {
                date = new Date(Date.UTC(year, month - 2, previousDays + index + 1));
                inCurrentMonth = false;
            } else if (index >= daysInMonth) {
                date = new Date(Date.UTC(year, month, index - daysInMonth + 1));
                inCurrentMonth = false;
            } else {
                date = new Date(Date.UTC(year, month - 1, index + 1));
            }
            const iso = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
            row.push({ date: iso, day: date.getUTCDate(), inCurrentMonth });
        }
        weeks.push(row);
    }
    return weeks;
}

export function formatEventTime(event: PublicEvent, timezone = 'Asia/Manila'): string {
    if (event.is_all_day) return 'All day';
    const date = new Date(event.starts_at);
    if (Number.isNaN(date.getTime())) return 'Time to be announced';
    const hour = new Intl.DateTimeFormat('en-PH', {
        timeZone: timezone,
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(date);
    return hour;
}

export function publicEventLocation(location: string | null): string | null {
    if (!location) return null;
    if (/^(philippines|ph|metro manila|nationwide)$/i.test(location.trim())) return null;
    return location;
}

export function buildIcs(event: PublicEvent, timezone = 'Asia/Manila'): string {
    const start = new Date(event.starts_at);
    const end = event.ends_at ? new Date(event.ends_at) : new Date(start.getTime() + 60 * 60 * 1000);
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
    const icsDate = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Los Sueños//Public Events//EN',
        'BEGIN:VEVENT',
        `UID:${stamp}-${encodeURIComponent(event.title)}@lossuenos`,
        `DTSTAMP:${stamp}`,
    ];
    if (event.is_all_day) {
        const dateKey = new Intl.DateTimeFormat('en-CA', {
            timeZone: timezone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(start).replace(/-/g, '');
        lines.push(`DTSTART;VALUE=DATE:${dateKey}`);
    } else {
        lines.push(`DTSTART:${icsDate(start)}`);
        lines.push(`DTEND:${icsDate(end)}`);
    }
    lines.push(`SUMMARY:${escape(event.title)}`);
    if (event.description) lines.push(`DESCRIPTION:${escape(event.description)}`);
    const location = publicEventLocation(event.location);
    if (location) lines.push(`LOCATION:${escape(location)}`);
    lines.push('END:VEVENT', 'END:VCALENDAR');
    return lines.join('\r\n');
}
