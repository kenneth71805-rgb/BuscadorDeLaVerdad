import type { EventType } from '@/pages/newsroom/events/types';

type DateParts = {
    year: number;
    month: number;
    day: number;
};

export type EventTiming = {
    state: 'past' | 'today' | 'upcoming';
    label: string;
};

function getDateParts(date: Date, timezone: string): DateParts {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? '';

    return {
        year: Number(value('year')),
        month: Number(value('month')),
        day: Number(value('day')),
    };
}

function civilDayNumber({ year, month, day }: DateParts): number {
    return Date.UTC(year, month - 1, day) / 86_400_000;
}

export function getEventDateBadge(startsAt: string, timezone: string): { month: string; day: string } {
    const date = new Date(startsAt);
    const month = new Intl.DateTimeFormat('en-PH', { timeZone: timezone, month: 'short' }).format(date);
    const { day } = getDateParts(date, timezone);

    return { month: month.toUpperCase(), day: String(day).padStart(2, '0') };
}

export function getEventTiming(startsAt: string, now: Date, timezone: string): EventTiming {
    const daysFromToday = civilDayNumber(getDateParts(new Date(startsAt), timezone)) - civilDayNumber(getDateParts(now, timezone));

    if (daysFromToday < 0) {
        return { state: 'past', label: 'Past' };
    }

    if (daysFromToday === 0) {
        return { state: 'today', label: 'Today' };
    }

    return { state: 'upcoming', label: `In ${daysFromToday} ${daysFromToday === 1 ? 'day' : 'days'}` };
}

export function isEventAllDay(startsAt: string, isAllDay: boolean, timezone: string): boolean {
    if (isAllDay) {
        return true;
    }

    const timeParts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(new Date(startsAt));
    const hour = timeParts.find((part) => part.type === 'hour')?.value;
    const minute = timeParts.find((part) => part.type === 'minute')?.value;

    return hour === '00' && minute === '00';
}

export function inferEventType(title: string, location: string | null): EventType {
    const normalizedTitle = title.toLowerCase();

    if (location?.trim().toLowerCase() === 'philippines' || normalizedTitle.includes('holiday')) {
        return 'holiday';
    }

    if (normalizedTitle.includes('coverage')) {
        return 'coverage';
    }

    return 'campus';
}

export function getYearInTimezone(now: Date, timezone: string): number {
    return getDateParts(now, timezone).year;
}

export function formatMonthLabel(month: string): string {
    const [year, monthNumber] = month.split('-').map(Number);
    const date = new Date(Date.UTC(year, monthNumber - 1, 1, 12));

    return new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
