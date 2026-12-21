export const CALENDAR_TIMEZONE = 'Asia/Manila';

export function pad(value: number): string {
    return String(value).padStart(2, '0');
}

export function dateKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function manilaDateKey(iso: string): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: CALENDAR_TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date(iso));
    const value = (type: 'year' | 'month' | 'day'): string => parts.find((part) => part.type === type)?.value ?? '';
    return `${value('year')}-${value('month')}-${value('day')}`;
}

export function parseDateKey(value: string): Date {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
}

export function monthKey(date: Date): string {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export function addDays(date: Date, amount: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
}

export function addMonths(date: Date, amount: number): Date {
    return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function startOfWeek(date: Date): Date {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() - result.getDay());
    return result;
}

export function monthGrid(date: Date): Date[] {
    const first = new Date(date.getFullYear(), date.getMonth(), 1);
    const gridStart = startOfWeek(first);
    return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index));
}

export function formatMonth(date: Date): string {
    return new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: CALENDAR_TIMEZONE }).format(date);
}

export function formatAgendaDate(date: Date): string {
    return new Intl.DateTimeFormat('en-PH', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        timeZone: CALENDAR_TIMEZONE,
    }).format(date);
}

export function formatTime(iso: string): string {
    return new Intl.DateTimeFormat('en-PH', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: CALENDAR_TIMEZONE,
    }).format(new Date(iso));
}

export function isSameDay(left: Date, right: Date): boolean {
    return dateKey(left) === dateKey(right);
}
