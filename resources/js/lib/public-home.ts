export type EventSummary = {
    title: string;
    location: string | null;
    starts_at: string;
    category: string | null;
    is_all_day: boolean;
};

export function isHolidayEvent(event: EventSummary): boolean {
    return /holiday|pahinga|walang pasok/i.test(`${event.category ?? ''} ${event.title}`);
}

export function prioritizeAndSortEvents(events: EventSummary[], now = new Date()): EventSummary[] {
    return [...events].sort((a, b) => {
        const holidayDifference = Number(isHolidayEvent(a)) - Number(isHolidayEvent(b));
        if (holidayDifference !== 0) {
            return holidayDifference;
        }

        const aTime = new Date(a.starts_at).getTime();
        const bTime = new Date(b.starts_at).getTime();
        return (Number.isNaN(aTime) ? 0 : aTime) - (Number.isNaN(bTime) ? 0 : bTime);
    });
}

export function relativeEventDate(iso: string, now = new Date()): string {
    const date = new Date(iso);
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const days = Math.round((target.getTime() - start.getTime()) / 86400000);

    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days > 1 && days < 14) return `In ${days} days`;
    return '';
}

export function manilaDateParts(iso: string): { month: string; day: string } {
    const date = new Date(iso);
    return {
        month: date.toLocaleDateString('en-PH', { month: 'short', timeZone: 'Asia/Manila' }),
        day: date.toLocaleDateString('en-PH', { day: '2-digit', timeZone: 'Asia/Manila' }),
    };
}

export function eventTimeLabel(event: EventSummary): string {
    if (event.is_all_day) return 'All day';
    const date = new Date(event.starts_at);
    if (Number.isNaN(date.getTime())) return 'Time to be announced';
    return date.toLocaleString('en-PH', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Manila' });
}

export function publicEventLocation(location: string | null): string | null {
    if (!location) return null;
    if (/^(philippines|ph|metro manila|nationwide)$/i.test(location.trim())) return null;
    return location;
}
