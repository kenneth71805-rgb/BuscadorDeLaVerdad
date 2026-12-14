import Reveal from '@/components/reveal';
import PublicLayout, { NavCategory } from '@/components/public-layout';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import {
    buildIcs,
    buildMonthGrid,
    formatEventTime,
    getEventType,
    parseDayParam,
    parseMonthParam,
    parseTypeParam,
    parseViewParam,
    publicEventLocation,
    PublicEvent,
    EventsFilter,
    EventsView,
} from '@/lib/events-page';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Download, X } from 'lucide-react';
import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';

type CalendarEvent = { title: string; date: string; is_all_day: boolean };
type Props = {
    nav: NavCategory[];
    month: string;
    monthLabel: string;
    displayTimezone: string;
    previousMonth: string;
    nextMonth: string;
    calendarEvents: CalendarEvent[];
    events: { data: PublicEvent[]; current_page: number; next_page_url: string | null };
};

const fullWeekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const shortWeekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function monthParts(month: string): { year: number; month: number } {
    const [year, monthNumber] = month.split('-').map(Number);
    return { year, month: monthNumber };
}

function todayInTimezone(timezone: string): string {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());
    const year = parts.find((part) => part.type === 'year')?.value;
    const month = parts.find((part) => part.type === 'month')?.value;
    const day = parts.find((part) => part.type === 'day')?.value;
    return `${year}-${month}-${day}`;
}

function fullDateLabel(date: string, timezone: string): string {
    return new Intl.DateTimeFormat('en-PH', {
        timeZone: timezone,
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(`${date}T12:00:00Z`));
}

function compactDateLabel(date: string, timezone: string): string {
    return new Intl.DateTimeFormat('en-PH', {
        timeZone: timezone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    }).format(new Date(`${date}T12:00:00Z`));
}

function relativeLabel(date: string, timezone: string): string {
    const now = todayInTimezone(timezone);
    const target = Date.UTC(...date.split('-').map((value, index) => index === 1 ? Number(value) - 1 : Number(value)) as [number, number, number]);
    const today = Date.UTC(...now.split('-').map((value, index) => index === 1 ? Number(value) - 1 : Number(value)) as [number, number, number]);
    const days = Math.round((target - today) / 86_400_000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    if (days > 1 && days < 14) return `In ${days} days`;
    return '';
}

function monthLabel(month: string): string {
    const { year, month: monthNumber } = monthParts(month);
    return new Intl.DateTimeFormat('en-PH', { month: 'long', year: 'numeric', timeZone: 'UTC' })
        .format(new Date(Date.UTC(year, monthNumber - 1, 1, 12)));
}

export default function Events({ nav, month, monthLabel: serverMonthLabel, displayTimezone, previousMonth, nextMonth, calendarEvents, events }: Props) {
    const reducedMotion = useReducedMotion();
    const pageUrl = typeof window === 'undefined' ? '' : window.location.search;
    const initialParams = new URLSearchParams(pageUrl);
    const initialMonth = parseMonthParam(initialParams.get('month'));
    const effectiveMonth = initialMonth === '1970-01' ? month : initialMonth;
    const [filter, setFilter] = useState<EventsFilter>(parseTypeParam(initialParams.get('type')));
    const [view, setView] = useState<EventsView>(parseViewParam(initialParams.get('view'), window.innerWidth < 640));
    const [selectedDate, setSelectedDate] = useState<string | null>(parseDayParam(initialParams.get('day'), effectiveMonth));
    const [loading, setLoading] = useState(false);
    const [rovingDate, setRovingDate] = useState(selectedDate ?? todayInTimezone(displayTimezone));
    const liveRegionRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        setRovingDate((current) => selectedDate ?? (current.startsWith(effectiveMonth) ? current : `${effectiveMonth}-01`));
    }, [effectiveMonth, selectedDate]);

    useEffect(() => {
        if (!window.location.hash.startsWith('#event-')) return;
        const hash = window.location.hash.slice(1);
        const element = document.getElementById(hash);
        element?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }, [reducedMotion]);

    const publicEvents = useMemo(() => events.data as PublicEvent[], [events.data]);
    const filteredEvents = useMemo(
        () => publicEvents.filter((event) => filter === 'all' || getEventType(event) === filter),
        [publicEvents, filter],
    );

    const dayEvents = useMemo(() => {
        const grouped: Record<string, PublicEvent[]> = {};
        filteredEvents.forEach((event) => {
            const date = new Intl.DateTimeFormat('en-CA', {
                timeZone: displayTimezone,
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
            }).format(new Date(event.starts_at)).replace(/\//g, '-');
            grouped[date] = [...(grouped[date] ?? []), event];
        });
        return grouped;
    }, [filteredEvents, displayTimezone]);

    const campusEvents = filteredEvents.filter((event) => getEventType(event) === 'campus');
    const holidays = filteredEvents.filter((event) => getEventType(event) === 'holiday');
    const selectedEvents = selectedDate ? (dayEvents[selectedDate] ?? []) : [];
    const grid = buildMonthGrid(monthParts(effectiveMonth).year, monthParts(effectiveMonth).month, 1);
    const today = todayInTimezone(displayTimezone);
    const [visibleYear, setVisibleYear] = useState(monthParts(effectiveMonth).year);

    const setUrl = (nextMonth: string, nextDay: string | null = selectedDate, nextFilter = filter, nextView = view) => {
        const params = new URLSearchParams();
        if (nextMonth !== monthParts(today).year + '-' + String(monthParts(today).month).padStart(2, '0')) params.set('month', nextMonth);
        if (nextDay) params.set('day', nextDay);
        if (nextFilter !== 'all') params.set('type', nextFilter);
        if (nextView !== 'month') params.set('view', nextView);
        const search = params.toString();
        return `/events${search ? `?${search}` : ''}`;
    };

    const navigateMonth = (nextMonth: string, direction: -1 | 1) => {
        setLoading(true);
        setSelectedDate(null);
        setRovingDate(`${nextMonth}-01`);
        setVisibleYear(monthParts(nextMonth).year);
        router.get(setUrl(nextMonth, null), {}, {
            only: ['month', 'monthLabel', 'previousMonth', 'nextMonth', 'calendarEvents', 'events', 'meta'],
            preserveState: true,
            preserveScroll: true,
            onFinish: () => setLoading(false),
        });
        if (!reducedMotion && 'startViewTransition' in document) {
            document.startViewTransition?.(() => undefined);
        }
        liveRegionRef.current?.setAttribute('data-message', `Showing ${monthLabel(nextMonth)}`);
    };

    const changeFilter = (next: EventsFilter) => {
        setFilter(next);
        const params = new URLSearchParams(window.location.search);
        next === 'all' ? params.delete('type') : params.set('type', next);
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
        liveRegionRef.current?.setAttribute('data-message', `${next === 'all' ? 'All' : next === 'campus' ? 'Campus event' : 'Holiday'} filter applied`);
    };

    const changeView = (next: EventsView) => {
        setView(next);
        const params = new URLSearchParams(window.location.search);
        next === 'month' ? params.delete('view') : params.set('view', 'agenda');
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    };

    const selectDay = (date: string) => {
        setSelectedDate(date);
        setRovingDate(date);
        const params = new URLSearchParams(window.location.search);
        params.set('day', date);
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    };

    const clearDay = () => {
        setSelectedDate(null);
        const params = new URLSearchParams(window.location.search);
        params.delete('day');
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    };

    const gridKeyDown = (event: KeyboardEvent<HTMLButtonElement>, date: string) => {
        const { year, month: monthNumber } = monthParts(date.slice(0, 7));
        const day = Number(date.slice(-2));
        let next: string | null = null;
        if (event.key === 'ArrowLeft') next = new Date(Date.UTC(year, monthNumber - 1, day - 1)).toISOString().slice(0, 10);
        if (event.key === 'ArrowRight') next = new Date(Date.UTC(year, monthNumber - 1, day + 1)).toISOString().slice(0, 10);
        if (event.key === 'ArrowUp') next = new Date(Date.UTC(year, monthNumber - 1, day - 7)).toISOString().slice(0, 10);
        if (event.key === 'ArrowDown') next = new Date(Date.UTC(year, monthNumber - 1, day + 7)).toISOString().slice(0, 10);
        if (event.key === 'Home') next = new Date(Date.UTC(year, monthNumber - 1, day - ((new Date(Date.UTC(year, monthNumber - 1, day)).getUTCDay() + 6) % 7))).toISOString().slice(0, 10);
        if (event.key === 'End') next = new Date(Date.UTC(year, monthNumber - 1, day + (6 - ((new Date(Date.UTC(year, monthNumber - 1, day)).getUTCDay() + 6) % 7)))).toISOString().slice(0, 10);
        if (event.key === 'PageUp') next = new Date(Date.UTC(year, monthNumber - 2, day)).toISOString().slice(0, 10);
        if (event.key === 'PageDown') next = new Date(Date.UTC(year, monthNumber, day)).toISOString().slice(0, 10);
        if (!next) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectDay(date);
            }
            return;
        }
        event.preventDefault();
        if (!next.startsWith(effectiveMonth)) navigateMonth(next.slice(0, 7), next > date ? 1 : -1);
        setRovingDate(next);
        window.requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`[data-calendar-date="${next}"]`)?.focus());
    };

    const downloadIcs = (event: PublicEvent) => {
        const blob = new Blob([buildIcs(event, displayTimezone)], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'los-suenos-event'}.ics`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const visibleMonthLabel = monthLabel(effectiveMonth);

    return (
        <PublicLayout nav={nav}>
            <Head title={`Events · ${visibleMonthLabel}`}>
                <meta name="description" content={`Campus events and holidays from Los Sueños for ${visibleMonthLabel}.`} />
                <link rel="canonical" href={effectiveMonth === today.slice(0, 7) ? '/events' : `/events?month=${effectiveMonth}`} />
            </Head>

            <header className="border-paper-edge border-t border-b py-8 sm:py-10">
                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Around campus</p>
                <h1 className="font-display text-forest mt-3 text-[clamp(2.25rem,5vw,4rem)] leading-[0.98] font-semibold" style={{ animation: reducedMotion ? 'none' : 'contact-title-enter 600ms var(--ease-quint) 60ms 1 both' }}>
                    Events calendar
                </h1>
                <p className="text-ink-soft mt-5 max-w-2xl font-serif text-[clamp(1.125rem,2vw,1.25rem)] leading-8">
                    Browse campus events and public holidays across the Los Sueños calendar.
                </p>
                <span aria-hidden="true" className="bg-gold mt-6 block h-0.5 w-20 origin-left" />
            </header>

            <div ref={liveRegionRef} className="sr-only" role="status" aria-live="polite" />

            <div className="mt-7 flex flex-col gap-3 border-b border-paper-edge pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div aria-label="Event type filter" className="flex w-full rounded-lg border border-paper-edge bg-white p-1 sm:w-auto">
                    {(['all', 'campus', 'holiday'] as EventsFilter[]).map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={filter === option}
                            onClick={() => changeFilter(option)}
                            className={`min-h-11 flex-1 rounded-md px-3 font-sans text-sm font-semibold transition-[background-color,color] duration-240 sm:flex-none ${
                                filter === option ? 'bg-forest text-white' : 'text-ink-soft hover:text-forest'
                            }`}
                        >
                            {option === 'all' ? 'All' : option === 'campus' ? 'Campus events' : 'Holidays'}
                        </button>
                    ))}
                </div>
                <div aria-label="Calendar view" className="flex rounded-lg border border-paper-edge bg-white p-1">
                    {(['month', 'agenda'] as EventsView[]).map((option) => (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={view === option}
                            onClick={() => changeView(option)}
                            className={`min-h-11 flex-1 px-4 font-sans text-sm font-semibold capitalize sm:flex-none ${
                                view === option ? 'bg-forest text-white' : 'text-ink-soft'
                            }`}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            </div>

            {view === 'month' ? (
                <div className="mt-7 grid items-start gap-8 lg:grid-cols-12">
                    <Reveal as="section" className="lg:col-span-8" aria-labelledby="calendar-heading">
                        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-paper-edge pb-4">
                            <div>
                                <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Monthly view</p>
                                <h2 id="calendar-heading" className="font-display text-forest mt-1 text-3xl">{visibleMonthLabel}</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <button type="button" onClick={() => navigateMonth(previousMonth, -1)} aria-label={`Go to ${monthLabel(previousMonth)}`} className="border-paper-edge text-forest flex size-11 items-center justify-center rounded-lg border">
                                    <ArrowLeft aria-hidden="true" className="size-5" />
                                </button>
                                <button type="button" onClick={() => navigateMonth(today.slice(0, 7), 0 as -1 | 1)} className="border-paper-edge text-forest min-h-11 rounded-lg border px-3 font-sans text-sm font-semibold">Today</button>
                                <button type="button" onClick={() => navigateMonth(nextMonth, 1)} aria-label={`Go to ${monthLabel(nextMonth)}`} className="border-paper-edge text-forest flex size-11 items-center justify-center rounded-lg border">
                                    <ArrowRight aria-hidden="true" className="size-5" />
                                </button>
                            </div>
                        </div>

                        <div aria-busy={loading} className={`mt-4 transition-opacity duration-240 ${loading ? 'opacity-60' : 'opacity-100'}`}>
                            <div role="grid" aria-labelledby="calendar-heading" className="grid grid-cols-7">
                                {shortWeekdays.map((weekday, index) => (
                                    <div key={weekday} role="columnheader" className="border-paper-edge border-b py-2 text-center font-sans text-xs font-semibold text-ink-soft sm:text-sm">
                                        <abbr title={fullWeekdays[index]} className="no-underline">{weekday}</abbr>
                                    </div>
                                ))}
                                {grid.flat().map((day) => {
                                    const eventsForDay = dayEvents[day.date] ?? [];
                                    const isToday = day.date === today;
                                    const selected = day.date === selectedDate;
                                    const isRoving = day.date === rovingDate;
                                    return (
                                        <button
                                            key={day.date}
                                            type="button"
                                            role="gridcell"
                                            data-calendar-date={day.date}
                                            tabIndex={isRoving ? 0 : -1}
                                            aria-pressed={selected}
                                            aria-current={isToday ? 'date' : undefined}
                                            aria-label={`${fullDateLabel(day.date, displayTimezone)}, ${eventsForDay.length} ${eventsForDay.length === 1 ? 'event' : 'events'}`}
                                            onClick={() => selectDay(day.date)}
                                            onKeyDown={(event) => gridKeyDown(event, day.date)}
                                            className={`relative min-h-[68px] border-b border-r border-paper-edge px-1 py-2 text-left font-sans transition-[background-color,border-color] duration-120 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-forest sm:min-h-[112px] sm:px-2 ${
                                                day.inCurrentMonth ? 'text-ink' : 'text-ink-soft/55'
                                            } ${selected ? 'bg-forest/10 ring-1 ring-inset ring-forest' : 'hover:bg-paper-edge/40'}`}
                                        >
                                            <span className={`flex size-7 items-center justify-center rounded-full text-sm font-semibold ${isToday ? 'bg-forest text-white' : ''}`}>{day.day}</span>
                                            <span className="mt-1 hidden space-y-1 sm:block">
                                                {eventsForDay.slice(0, 2).map((event) => (
                                                    <span key={`${event.title}-${event.starts_at}`} className="block truncate text-xs text-forest">
                                                        {getEventType(event) === 'holiday' ? '○ ' : '● '}
                                                        {event.title}
                                                    </span>
                                                ))}
                                                {eventsForDay.length > 2 && <span className="block text-xs text-ink-soft">+{eventsForDay.length - 2} more</span>}
                                            </span>
                                            {eventsForDay.length > 0 && (
                                                <span className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1 sm:hidden" aria-hidden="true">
                                                    {eventsForDay.slice(0, 3).map((event) => (
                                                        <span key={`${event.title}-${event.starts_at}`} className={getEventType(event) === 'holiday' ? 'size-2 rounded-full border border-forest' : 'size-2 rounded-full bg-forest'} />
                                                    ))}
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        {Object.keys(dayEvents).length === 0 && (
                            <p className="text-ink-soft border-b border-paper-edge py-5 text-sm">No events scheduled for {visibleMonthLabel}.</p>
                        )}
                    </Reveal>

                    <Reveal as="aside" className="lg:col-span-4 lg:sticky lg:top-28" delay={120}>
                        <SelectedDayPanel
                            date={selectedDate}
                            events={selectedEvents}
                            allFilteredCount={filteredEvents.length}
                            onClear={clearDay}
                            onDownload={downloadIcs}
                            timezone={displayTimezone}
                        />
                    </Reveal>
                </div>
            ) : (
                <Reveal as="section" className="mt-8" aria-labelledby="agenda-heading">
                    <h2 id="agenda-heading" className="font-display text-forest text-3xl">Agenda</h2>
                    <AgendaList events={filteredEvents} timezone={displayTimezone} onDownload={downloadIcs} />
                </Reveal>
            )}

            {view === 'month' && filteredEvents.length > 0 && (
                <section className="mt-12" aria-labelledby="upcoming-heading">
                    <UpcomingList
                        campusEvents={campusEvents}
                        holidays={holidays}
                        count={filteredEvents.length}
                        timezone={displayTimezone}
                        onDownload={downloadIcs}
                    />
                </section>
            )}

            <p className="sr-only" aria-live="polite">{liveRegionRef.current?.dataset.message ?? ''}</p>
        </PublicLayout>
    );
}

function SelectedDayPanel({
    date,
    events,
    allFilteredCount,
    onClear,
    onDownload,
    timezone,
}: {
    date: string | null;
    events: PublicEvent[];
    allFilteredCount: number;
    onClear: () => void;
    onDownload: (event: PublicEvent) => void;
    timezone: string;
}) {
    return (
        <section aria-labelledby="selected-day-heading" className="bg-forest-deep rounded-lg px-5 py-6 text-white">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-gold font-sans text-xs font-semibold tracking-[0.16em] uppercase">Selected day</p>
                    <h2 id="selected-day-heading" className="font-display mt-1 text-2xl">
                        {date ? fullDateLabel(date, timezone) : 'Upcoming events'}
                    </h2>
                </div>
                {date && (
                    <button type="button" onClick={onClear} aria-label="Clear selected day" className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/30">
                        <X aria-hidden="true" className="size-5" />
                    </button>
                )}
            </div>
            {date ? (
                events.length > 0 ? (
                    <ul className="mt-5 divide-y divide-white/15">
                        {events.map((event) => (
                            <EventDetailRow key={`${event.title}-${event.starts_at}`} event={event} timezone={timezone} onDownload={onDownload} />
                        ))}
                    </ul>
                ) : (
                    <p className="mt-5 font-sans text-sm text-white/80">No events match the selected filters for this day.</p>
                )
            ) : (
                <p className="mt-5 font-sans text-sm text-white/80">
                    {allFilteredCount} {allFilteredCount === 1 ? 'event' : 'events'} in the upcoming list.
                </p>
            )}
        </section>
    );
}

function EventDetailRow({
    event,
    timezone,
    onDownload,
}: {
    event: PublicEvent;
    timezone: string;
    onDownload: (event: PublicEvent) => void;
}) {
    const location = publicEventLocation(event.location);
    const relative = relativeLabel(event.starts_at.slice(0, 10), timezone);
    return (
        <li id={`event-${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`} className="py-5">
            <p className="text-gold font-sans text-xs font-semibold uppercase">
                {getEventType(event) === 'holiday' ? 'Holiday' : (event.category ?? 'Campus event')}
                {relative ? ` · ${relative}` : ''}
            </p>
            <h3 className="font-display mt-1 text-xl leading-tight">{event.title}</h3>
            <p className="mt-2 font-sans text-sm text-white/85">
                <time dateTime={event.starts_at}>{formatEventTime(event, timezone)}</time>
                {location ? ` · ${location}` : ''}
            </p>
            {event.description && !/^national public holiday in the philippines\.?$/i.test(event.description.trim()) && (
                <p className="mt-2 font-serif text-sm leading-6 text-white/75">{event.description}</p>
            )}
            <button type="button" onClick={() => onDownload(event)} className="mt-3 inline-flex min-h-11 items-center gap-2 font-sans text-sm font-semibold underline underline-offset-4">
                <Download aria-hidden="true" className="size-4" />
                Add to calendar
            </button>
        </li>
    );
}

function UpcomingList({
    campusEvents,
    holidays,
    count,
    timezone,
    onDownload,
}: {
    campusEvents: PublicEvent[];
    holidays: PublicEvent[];
    count: number;
    timezone: string;
    onDownload: (event: PublicEvent) => void;
}) {
    return (
        <>
            <div className="border-paper-edge flex items-end justify-between border-b pb-4">
                <div>
                    <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">What is next</p>
                    <h2 id="upcoming-heading" className="font-display text-forest mt-1 text-3xl">Upcoming events</h2>
                </div>
                <span className="font-sans text-sm font-semibold text-ink-soft">{count} {count === 1 ? 'event' : 'events'}</span>
            </div>
            {campusEvents.length > 0 && (
                <ul className="divide-paper-edge divide-y">
                    {campusEvents.map((event) => <EventRow key={`${event.title}-${event.starts_at}`} event={event} timezone={timezone} onDownload={onDownload} />)}
                </ul>
            )}
            {holidays.length > 0 && (
                <div className="mt-8">
                    <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.16em] uppercase">Holidays</p>
                    <ul className="divide-paper-edge mt-2 divide-y">
                        {holidays.map((event) => <EventRow key={`${event.title}-${event.starts_at}`} event={event} timezone={timezone} holiday onDownload={onDownload} />)}
                    </ul>
                </div>
            )}
        </>
    );
}

function EventRow({
    event,
    timezone,
    holiday = false,
    onDownload,
}: {
    event: PublicEvent;
    timezone: string;
    holiday?: boolean;
    onDownload: (event: PublicEvent) => void;
}) {
    const date = new Intl.DateTimeFormat('en-PH', { timeZone: timezone, month: 'short' }).format(new Date(event.starts_at));
    const day = new Intl.DateTimeFormat('en-PH', { timeZone: timezone, day: '2-digit' }).format(new Date(event.starts_at));
    const relative = relativeLabel(event.starts_at.slice(0, 10), timezone);
    const location = publicEventLocation(event.location);
    return (
        <li className={`group grid grid-cols-[4.25rem_minmax(0,1fr)_auto] gap-4 py-5 transition-transform duration-240 hover:translate-x-0.5 ${holiday ? 'opacity-75' : ''}`}>
            <time dateTime={event.starts_at} className="border-forest text-forest flex aspect-square flex-col items-center justify-center rounded-md border transition-[background-color,color] duration-240 group-hover:bg-forest group-hover:text-white">
                <span className="font-sans text-xs font-semibold uppercase">{date}</span>
                <span className="font-display text-2xl leading-none">{day}</span>
            </time>
            <div>
                <p className="text-brass-text font-sans text-xs font-semibold uppercase">
                    {relative || compactDateLabel(event.starts_at.slice(0, 10), timezone)} · {holiday ? 'Holiday' : (event.category ?? 'Campus event')}
                </p>
                <h3 className="font-display mt-1 text-xl leading-tight sm:text-2xl">{event.title}</h3>
                <p className="text-ink-soft mt-1 font-sans text-sm">
                    {formatEventTime(event, timezone)}{location ? ` · ${location}` : ''}
                </p>
            </div>
            <button type="button" onClick={() => onDownload(event)} aria-label={`Add ${event.title} to calendar`} className="text-forest flex min-h-11 items-center self-center">
                <Download aria-hidden="true" className="size-4" />
            </button>
        </li>
    );
}

function AgendaList({
    events,
    timezone,
    onDownload,
}: {
    events: PublicEvent[];
    timezone: string;
    onDownload: (event: PublicEvent) => void;
}) {
    const sorted = [...events].sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    return (
        <ol className="mt-6 divide-y divide-paper-edge">
            {sorted.map((event) => (
                <li key={`${event.title}-${event.starts_at}`}>
                    <EventRow event={event} timezone={timezone} holiday={getEventType(event) === 'holiday'} onDownload={onDownload} />
                </li>
            ))}
        </ol>
    );
}
