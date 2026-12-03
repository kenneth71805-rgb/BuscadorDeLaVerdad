import PublicLayout, { NavCategory } from '@/components/public-layout';
import { PublicPageIntro } from '@/components/public-page-chrome';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock3, MapPin, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type E = {
    title: string;
    description: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
    category: string | null;
    is_all_day: boolean;
};
type CalendarEvent = { title: string; date: string; is_all_day: boolean };
type Props = {
    nav: NavCategory[];
    month: string;
    monthLabel: string;
    displayTimezone: string;
    previousMonth: string;
    nextMonth: string;
    calendarEvents: CalendarEvent[];
    events: { data: E[]; current_page: number; next_page_url: string | null };
};

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const when = (iso: string, allDay: boolean, timezone: string) => {
    const options: Intl.DateTimeFormatOptions = allDay
        ? { dateStyle: 'full', timeZone: timezone }
        : { dateStyle: 'full', timeStyle: 'short', timeZone: timezone };

    return new Intl.DateTimeFormat('en-PH', options).format(new Date(iso));
};
const calendarDateLabel = (iso: string, timezone: string) =>
    new Intl.DateTimeFormat('en-PH', { dateStyle: 'full', timeZone: timezone }).format(new Date(`${iso}T12:00:00Z`));

function calendarCells(month: string): (string | null)[] {
    const [year, monthNumber] = month.split('-').map(Number);
    const firstWeekday = (new Date(year, monthNumber - 1, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, monthNumber, 0).getDate();

    return Array.from({ length: 42 }, (_, index) => {
        const day = index - firstWeekday + 1;

        return day < 1 || day > daysInMonth ? null : `${month}-${String(day).padStart(2, '0')}`;
    });
}

export default function Events({ nav, month, monthLabel, displayTimezone, previousMonth, nextMonth, calendarEvents, events }: Props) {
    const [upcomingEvents, setUpcomingEvents] = useState(events.data);
    const [nextPageUrl, setNextPageUrl] = useState(events.next_page_url);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [selectedDay, setSelectedDay] = useState<{ date: string; events: CalendarEvent[] } | null>(null);
    const eventListRef = useRef<HTMLDivElement>(null);
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const loadingMoreRef = useRef(false);
    const requestSucceededRef = useRef(false);
    const currentPageRef = useRef(events.current_page);
    const currentMonthRef = useRef(month);
    const nextPageUrlRef = useRef(events.next_page_url);
    const requestNextPage = useCallback(() => {
        const url = nextPageUrlRef.current;

        if (!url || loadingMoreRef.current) {
            return;
        }

        loadingMoreRef.current = true;
        requestSucceededRef.current = false;
        nextPageUrlRef.current = null;
        setIsLoadingMore(true);
        setLoadError(false);

        router.get(
            url,
            {},
            {
                only: ['events'],
                preserveState: true,
                preserveScroll: true,
                preserveUrl: true,
                onSuccess: () => {
                    requestSucceededRef.current = true;
                },
                onError: () => setLoadError(true),
                onFinish: () => {
                    if (!requestSucceededRef.current) {
                        nextPageUrlRef.current = url;
                        setLoadError(true);
                    }

                    loadingMoreRef.current = false;
                    setIsLoadingMore(false);
                },
            },
        );
    }, []);

    useEffect(() => {
        if (currentMonthRef.current !== month || events.current_page < currentPageRef.current) {
            currentMonthRef.current = month;
            currentPageRef.current = events.current_page;
            nextPageUrlRef.current = events.next_page_url;
            setUpcomingEvents(events.data);
            setNextPageUrl(events.next_page_url);
            setLoadError(false);

            return;
        }

        if (events.current_page > currentPageRef.current) {
            currentPageRef.current = events.current_page;
            nextPageUrlRef.current = events.next_page_url;
            setUpcomingEvents((currentEvents) => [...currentEvents, ...events.data]);
            setNextPageUrl(events.next_page_url);
        }
    }, [events, month]);

    useEffect(() => {
        const root = eventListRef.current;
        const target = loadMoreRef.current;

        if (!root || !target || !nextPageUrl) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    requestNextPage();
                }
            },
            { root, rootMargin: '300px' },
        );

        observer.observe(target);

        return () => observer.disconnect();
    }, [nextPageUrl, requestNextPage]);

    const eventsByDate = calendarEvents.reduce<Record<string, CalendarEvent[]>>((groupedEvents, event) => {
        groupedEvents[event.date] = [...(groupedEvents[event.date] ?? []), event];

        return groupedEvents;
    }, {});
    const cells = calendarCells(month);
    const todayParts = new Intl.DateTimeFormat('en-CA', {
        timeZone: displayTimezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());
    const todayDate = `${todayParts.find((part) => part.type === 'year')?.value}-${todayParts.find((part) => part.type === 'month')?.value}-${todayParts.find((part) => part.type === 'day')?.value}`;

    return (
        <PublicLayout nav={nav}>
            <Head title="Events" />
            <PublicPageIntro
                eyebrow="Around campus"
                title="Events calendar"
                description="Browse the month at a glance and find upcoming events across the KLD community."
                icon={CalendarDays}
            />

            <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)]">
                <section className="border-paper-edge rounded-2xl border bg-white/80 p-4 shadow-sm sm:p-6" aria-labelledby="calendar-heading">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-brass-text font-sans text-xs font-semibold tracking-[0.12em] uppercase">Monthly view</p>
                            <h2 id="calendar-heading" className="font-display text-ink mt-1 text-2xl font-semibold">
                                {monthLabel}
                            </h2>
                        </div>
                        <nav aria-label="Calendar month" className="border-paper-edge flex items-center gap-1 rounded-xl border p-1">
                            <Link
                                href={`/events?month=${previousMonth}`}
                                aria-label="Previous month"
                                className="text-forest hover:bg-paper-edge inline-flex size-9 items-center justify-center rounded-lg"
                            >
                                <ArrowLeft className="size-4" aria-hidden="true" />
                            </Link>
                            <Link href="/events" className="text-forest hover:bg-paper-edge rounded-lg px-3 py-2 text-xs font-semibold">
                                This month
                            </Link>
                            <Link
                                href={`/events?month=${nextMonth}`}
                                aria-label="Next month"
                                className="text-forest hover:bg-paper-edge inline-flex size-9 items-center justify-center rounded-lg"
                            >
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Link>
                        </nav>
                    </div>

                    <div className="mt-5 overflow-x-auto">
                        <table className="w-full table-fixed border-collapse text-center font-sans">
                            <thead>
                                <tr>
                                    {weekdays.map((day) => (
                                        <th
                                            key={day}
                                            scope="col"
                                            className="text-ink-soft border-paper-edge border-b px-1 pb-2 text-[0.65rem] font-semibold uppercase sm:text-xs"
                                        >
                                            {day}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {Array.from({ length: 6 }, (_, week) => (
                                    <tr key={week}>
                                        {cells.slice(week * 7, week * 7 + 7).map((date, dayIndex) => {
                                            const dayEvents = date ? (eventsByDate[date] ?? []) : [];
                                            const isToday = date === todayDate;
                                            const dayNumber = date ? Number(date.slice(-2)) : null;
                                            const dayContent = (
                                                <div className="flex h-full flex-col items-center rounded-md px-1 pt-1">
                                                    <time
                                                        dateTime={date ?? undefined}
                                                        className={`flex size-7 items-center justify-center rounded-full text-xs sm:size-8 sm:text-sm ${
                                                            isToday ? 'bg-forest text-white' : 'text-ink'
                                                        }`}
                                                    >
                                                        {dayNumber}
                                                    </time>
                                                    {dayEvents.length > 0 && (
                                                        <span className="text-forest mt-1 inline-flex items-center gap-1 text-[9px] font-medium sm:text-[11px]">
                                                            <span className="bg-forest size-1.5 rounded-full" aria-hidden="true" />
                                                            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
                                                        </span>
                                                    )}
                                                </div>
                                            );

                                            return (
                                                <td
                                                    key={date ?? `blank-${week}-${dayIndex}`}
                                                    className={`border-paper-edge h-16 border p-1 align-top transition-colors duration-150 sm:h-20 sm:p-2 ${
                                                        date ? 'hover:bg-paper-edge/40 motion-reduce:transition-none' : ''
                                                    }`}
                                                >
                                                    {date &&
                                                        (dayEvents.length > 0 ? (
                                                            <button
                                                                type="button"
                                                                aria-haspopup="dialog"
                                                                aria-label={`Show events for ${calendarDateLabel(date, displayTimezone)}: ${dayEvents.map((event) => event.title).join(', ')}`}
                                                                onClick={() => setSelectedDay({ date, events: dayEvents })}
                                                                className="focus-visible:ring-forest hover:bg-paper-edge/70 h-full w-full cursor-pointer rounded-md transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset motion-reduce:transition-none"
                                                            >
                                                                {dayContent}
                                                            </button>
                                                        ) : (
                                                            dayContent
                                                        ))}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section
                    aria-labelledby="upcoming-heading"
                    className="border-paper-edge overflow-hidden rounded-2xl border bg-white shadow-[0_18px_44px_-34px_rgba(20,83,45,0.55)]"
                >
                    <header className="bg-forest-deep border-b border-white/10 px-5 py-5 text-white sm:px-6">
                        <p className="font-sans text-[0.62rem] font-bold tracking-[0.16em] text-white/65 uppercase">What is next</p>
                        <div className="mt-1 flex items-end justify-between gap-4">
                            <h2 id="upcoming-heading" className="font-display text-2xl font-semibold sm:text-[1.75rem]">
                                Upcoming events
                            </h2>
                            {upcomingEvents.length > 0 && (
                                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-sans text-[0.68rem] font-bold text-white/80">
                                    {upcomingEvents.length} {upcomingEvents.length === 1 ? 'event' : 'events'}
                                </span>
                            )}
                        </div>
                    </header>

                    {events.data.length === 0 ? (
                        <div className="px-5 py-10 text-center">
                            <span className="bg-paper-edge text-forest mx-auto flex size-11 items-center justify-center rounded-2xl">
                                <Sparkles aria-hidden="true" className="size-5" />
                            </span>
                            <h3 className="font-display text-ink mt-4 text-lg font-semibold">A little quiet on the calendar</h3>
                            <p className="text-ink-soft mt-2 text-sm leading-6">
                                No public events are scheduled right now. Check back soon for upcoming campus and newsroom events.
                            </p>
                        </div>
                    ) : (
                        <div
                            ref={eventListRef}
                            className="max-h-[40rem] overflow-y-auto overscroll-contain px-3 py-3 sm:px-4"
                            style={{ scrollbarColor: 'rgba(20,83,45,.35) transparent', scrollbarWidth: 'thin' }}
                        >
                            <ul className="divide-paper-edge divide-y">
                                {upcomingEvents.map((event) => (
                                    <li
                                        key={`${event.title}-${event.starts_at}`}
                                        className="group py-4 first:pt-2 last:pb-2 sm:py-5"
                                    >
                                        {event.category && (
                                            <span className="bg-paper-edge/70 text-brass-text inline-flex rounded-full px-3 py-1 font-sans text-[0.65rem] font-semibold tracking-[0.12em] uppercase">
                                                {event.category}
                                            </span>
                                        )}
                                        <h3 className="font-display text-ink mt-2 text-xl leading-snug font-semibold transition-colors group-hover:text-forest">
                                            {event.title}
                                        </h3>
                                        <p className="text-ink-soft mt-3 flex items-start gap-2 font-sans text-sm leading-6">
                                            <Clock3 aria-hidden="true" className="text-forest mt-1 size-4 shrink-0" />
                                            <span>{when(event.starts_at, event.is_all_day, displayTimezone)}</span>
                                        </p>
                                        {event.location && (
                                            <p className="text-ink-soft mt-2 flex items-start gap-2 font-sans text-sm">
                                                <MapPin aria-hidden="true" className="text-forest mt-0.5 size-4 shrink-0" />
                                                {event.location}
                                            </p>
                                        )}
                                        {event.description && (
                                            <p className="text-ink-soft border-paper-edge mt-3 border-t pt-3 text-sm leading-6">
                                                {event.description}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>

                            {nextPageUrl && (
                                <div ref={loadMoreRef} className="min-h-8 py-3 text-center">
                                    {isLoadingMore && (
                                        <p role="status" aria-live="polite" className="text-ink-soft text-sm">
                                            Loading more events...
                                        </p>
                                    )}
                                    {loadError && (
                                        <div className="text-sm">
                                            <p role="alert" className="text-ink-soft">
                                                Could not load more events.
                                            </p>
                                            <button type="button" onClick={requestNextPage} className="text-forest mt-1 font-semibold underline">
                                                Try again
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                            {!nextPageUrl && upcomingEvents.length > 0 && (
                                <p className="text-ink-soft mt-4 text-center text-sm">You&apos;re all caught up.</p>
                            )}
                        </div>
                    )}
                </section>
            </div>
            <Dialog open={selectedDay !== null} onOpenChange={(open) => !open && setSelectedDay(null)}>
                <DialogContent className="border-paper-edge text-ink bg-white">
                    {selectedDay && (
                        <>
                            <DialogTitle className="font-display text-ink">
                                Events on {calendarDateLabel(selectedDay.date, displayTimezone)}
                            </DialogTitle>
                            <DialogDescription className="text-ink-soft">
                                {selectedDay.events.length === 1
                                    ? 'One public event is scheduled for this day.'
                                    : `${selectedDay.events.length} public events are scheduled for this day.`}
                            </DialogDescription>
                            <ul className="text-ink mt-2 grid gap-2">
                                {selectedDay.events.map((event) => (
                                    <li key={`${event.title}-${event.date}`} className="border-paper-edge rounded-lg border px-3 py-2">
                                        {event.title}
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </PublicLayout>
    );
}
