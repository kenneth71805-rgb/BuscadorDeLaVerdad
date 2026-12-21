import { mapCalendarDays } from '@/calendar/calendarMapper';
import {
    addMonths,
    dateKey,
    formatAgendaDate,
    formatMonth,
    formatTime,
    isSameDay,
    manilaDateKey,
    monthGrid,
    monthKey,
    parseDateKey,
} from '@/calendar/dateUtils';
import type { CalendarItem, RawCalendarDay } from '@/calendar/types';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, CircleAlert, Clock3, Globe2, Plus, Timer } from 'lucide-react';
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';

type Props = {
    month: string;
    label: string;
    prev: string;
    next: string;
    days: RawCalendarDay[];
    display_timezone: string;
    can_create_event: boolean;
};

type View = 'month' | 'week' | 'agenda';

const kindLabels: Record<CalendarItem['kind'], string> = {
    event: 'Event',
    deadline: 'Deadline',
    publication: 'Publication',
};

function itemKindClass(kind: CalendarItem['kind']): string {
    if (kind === 'event') return 'calendar-chip-event';
    if (kind === 'deadline') return 'calendar-chip-deadline';
    return 'calendar-chip-publication';
}

export default function Calendar({ month, label, days, can_create_event }: Props) {
    const params = new URLSearchParams(window.location.search);
    const initialView = (['month', 'week', 'agenda'].includes(params.get('view') ?? '') ? params.get('view') : null) as View | null;
    const [view, setView] = useState<View>(() => initialView ?? (window.matchMedia('(max-width: 767px)').matches ? 'agenda' : 'month'));
    const initialDate = params.get('date') && /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') ?? '')
        ? parseDateKey(params.get('date') as string)
        : parseDateKey(`${month}-01`);
    const [activeDate, setActiveDate] = useState(initialDate);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const items = useMemo(() => mapCalendarDays(days), [days]);
    const today = new Date();

    useEffect(() => {
        const media = window.matchMedia('(max-width: 767px)');
        const applyDefault = (): void => {
            if (!initialView) setView(media.matches ? 'agenda' : 'month');
        };
        media.addEventListener('change', applyDefault);
        return () => media.removeEventListener('change', applyDefault);
    }, [initialView]);

    const itemsByDay = useMemo(() => {
        const grouped = new Map<string, CalendarItem[]>();
        items.forEach((item) => {
            const key = manilaDateKey(item.start);
            grouped.set(key, [...(grouped.get(key) ?? []), item]);
        });
        return grouped;
    }, [items]);

    const navigateMonth = (amount: number): void => {
        const next = addMonths(activeDate, amount);
        setActiveDate(next);
        const nextParams = new URLSearchParams(window.location.search);
        nextParams.set('view', view);
        nextParams.set('date', dateKey(next));
        nextParams.set('month', monthKey(next));
        router.get(`/calendar?${nextParams.toString()}`, {}, { preserveScroll: true, preserveState: true });
    };

    const goToday = (): void => {
        setActiveDate(today);
        setSelectedDay(today);
        const nextParams = new URLSearchParams(window.location.search);
        nextParams.set('view', view);
        nextParams.set('date', dateKey(today));
        nextParams.set('month', monthKey(today));
        router.get(`/calendar?${nextParams.toString()}`, {}, { preserveScroll: true, preserveState: true });
    };

    const changeView = (nextView: View): void => {
        setView(nextView);
        const nextParams = new URLSearchParams(window.location.search);
        nextParams.set('view', nextView);
        nextParams.set('date', dateKey(activeDate));
        nextParams.set('month', monthKey(activeDate));
        window.history.replaceState({}, '', `${window.location.pathname}?${nextParams.toString()}`);
    };

    const monthOnToday = activeDate.getFullYear() === today.getFullYear() && activeDate.getMonth() === today.getMonth();
    const grid = monthGrid(activeDate);
    const monthStart = new Date(activeDate.getFullYear(), activeDate.getMonth(), 1);

    return (
        <AppLayout breadcrumbs={[{ title: 'Editorial calendar', href: '/calendar' }]}>
            <Head title="Editorial calendar" />
            <div className="calendar-page flex min-w-0 flex-col gap-3 p-3 md:gap-4 md:p-5">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="font-display text-xl font-semibold md:text-2xl">Editorial calendar</h1>
                    {can_create_event && (
                        <Button asChild size="sm">
                            <Link href="/newsroom/events/create"><Plus aria-hidden="true" className="size-4" /> New event</Link>
                        </Button>
                    )}
                </div>

                <div className="border-border/80 bg-card flex items-center justify-between gap-2 rounded-xl border p-1.5 md:p-2">
                    <div className="flex min-w-0 items-center gap-1">
                        <Button type="button" size="icon" variant="ghost" aria-label="Previous month" onClick={() => navigateMonth(-1)}>
                            <ArrowLeft aria-hidden="true" />
                        </Button>
                        <div className="min-w-0 flex-1 truncate text-center font-display text-base font-semibold md:min-w-44 md:text-lg">{formatMonth(activeDate)}</div>
                        <Button type="button" size="icon" variant="ghost" aria-label="Next month" onClick={() => navigateMonth(1)}>
                            <ArrowRight aria-hidden="true" />
                        </Button>
                    </div>
                    <div className="flex shrink-0 items-center gap-1 md:gap-2">
                        <Button type="button" variant="outline" disabled={monthOnToday} onClick={goToday}>Today</Button>
                        <div className="bg-muted inline-flex rounded-lg p-1" aria-label="Calendar view">
                            {(['month', 'week', 'agenda'] as View[]).map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    aria-pressed={view === option}
                                    onClick={() => changeView(option)}
                                    className={`hidden rounded-md px-2 py-1.5 text-sm capitalize md:block ${view === option ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                                >
                                    {option}
                                </button>
                            ))}
                            <button
                                type="button"
                                aria-pressed={view === 'agenda'}
                                onClick={() => changeView(view === 'agenda' ? 'month' : 'agenda')}
                                className={`rounded-md px-2 py-1.5 text-sm md:hidden ${view === 'agenda' ? 'bg-card shadow-sm' : 'text-muted-foreground'}`}
                            >
                                {view === 'agenda' ? 'Agenda' : 'Month'}
                            </button>
                        </div>
                    </div>
                </div>

                {view === 'agenda' ? (
                    <AgendaView activeDate={activeDate} items={items} />
                ) : view === 'week' ? (
                    <div className="border-border/80 bg-card rounded-xl border p-6 text-sm text-muted-foreground">
                        Week view is next. Month and Agenda views are available.
                    </div>
                ) : (
                    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_18rem]">
                        <MonthView
                            activeDate={activeDate}
                            grid={grid}
                            monthStart={monthStart}
                            itemsByDay={itemsByDay}
                            onSelectDay={setSelectedDay}
                            onNavigateMonth={navigateMonth}
                            onToday={goToday}
                        />
                        {selectedDay && (
                            <DayPanel date={selectedDay} items={itemsByDay.get(dateKey(selectedDay)) ?? []} onClose={() => setSelectedDay(null)} />
                        )}
                    </div>
                )}

                {items.length === 0 && (
                    <div className="border-border/80 text-muted-foreground rounded-xl border py-8 text-center text-sm">
                        No items in this range.
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function MonthView({
    activeDate,
    grid,
    monthStart,
    itemsByDay,
    onSelectDay,
    onNavigateMonth,
    onToday,
}: {
    activeDate: Date;
    grid: Date[];
    monthStart: Date;
    itemsByDay: Map<string, CalendarItem[]>;
    onSelectDay: (date: Date) => void;
    onNavigateMonth: (amount: number) => void;
    onToday: () => void;
}) {
    const today = new Date();
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        const target = event.target as HTMLElement;
        const date = target.dataset.date;
        if (!date) return;
        const current = parseDateKey(date);
        let next: Date | null = null;
        if (event.key === 'ArrowLeft') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() - 1);
        if (event.key === 'ArrowRight') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 1);
        if (event.key === 'ArrowUp') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() - 7);
        if (event.key === 'ArrowDown') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + 7);
        if (event.key === 'Home') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() - current.getDay());
        if (event.key === 'End') next = new Date(current.getFullYear(), current.getMonth(), current.getDate() + (6 - current.getDay()));
        if (event.key === 'PageUp') {
            event.preventDefault();
            onNavigateMonth(-1);
            return;
        }
        if (event.key === 'PageDown') {
            event.preventDefault();
            onNavigateMonth(1);
            return;
        }
        if (event.key.toLowerCase() === 't') {
            event.preventDefault();
            onToday();
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            onSelectDay(current);
            return;
        }
        if (next) {
            event.preventDefault();
            const nextKey = dateKey(next);
            const nextCell = event.currentTarget.querySelector<HTMLButtonElement>(`[data-date="${nextKey}"]`);
            nextCell?.focus();
        }
    };
    return (
        <div role="grid" aria-label={formatMonth(activeDate)} onKeyDown={handleGridKeyDown} className="calendar-month border-border/80 overflow-hidden rounded-xl border">
            <div role="row" className="calendar-weekdays grid grid-cols-7">
                {weekdays.map((weekday) => <div role="columnheader" key={weekday} className="border-border border-b px-2 py-2 text-xs font-semibold">{weekday}</div>)}
            </div>
            <div className="grid grid-cols-7">
                {grid.map((day) => {
                    const dayItems = itemsByDay.get(dateKey(day)) ?? [];
                    const inMonth = day.getMonth() === monthStart.getMonth();
                    const past = day < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                    return (
                        <button
                            type="button"
                            role="gridcell"
                            key={dateKey(day)}
                            data-date={dateKey(day)}
                            tabIndex={isSameDay(day, today) ? 0 : -1}
                            aria-label={`${day.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}, ${dayItems.length} items`}
                            onClick={() => onSelectDay(day)}
                            className={`calendar-cell min-h-28 border-border border-r border-b p-1.5 text-left align-top ${inMonth ? '' : 'calendar-adjacent'} ${past ? 'calendar-past' : ''}`}
                        >
                            <span className={`inline-flex size-7 items-center justify-center rounded-full text-xs ${isSameDay(day, today) ? 'bg-primary text-primary-foreground' : ''}`}>{day.getDate()}</span>
                            <span className="mt-1 grid gap-1">
                                {dayItems.slice(0, 3).map((item) => (
                                    <span key={item.id} className={`calendar-chip ${itemKindClass(item.kind)} truncate`} title={item.title}>
                                        {kindLabels[item.kind]} · {item.title}
                                    </span>
                                ))}
                                {dayItems.length > 3 && <span className="text-muted-foreground text-xs">+{dayItems.length - 3} more</span>}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function DayPanel({ date, items, onClose }: { date: Date; items: CalendarItem[]; onClose: () => void }) {
    return (
        <aside className="calendar-day-panel border-border/80 bg-card rounded-xl border p-4">
            <div className="flex items-start justify-between gap-3">
                <h2 className="font-display min-w-0 flex-1 break-words text-lg font-semibold">{formatAgendaDate(date)}</h2>
                <button type="button" onClick={onClose} className="text-muted-foreground size-9 shrink-0" aria-label="Close day panel">×</button>
            </div>
            {items.length === 0 ? (
                <p className="text-muted-foreground mt-4 text-sm">No items this day.</p>
            ) : (
                <ul className="mt-3 grid gap-2">
                    {items.map((item) => <ItemRow key={item.id} item={item} />)}
                </ul>
            )}
        </aside>
    );
}

function AgendaView({
    activeDate,
    items,
}: {
    activeDate: Date;
    items: CalendarItem[];
}) {
    const now = new Date();
    const todayKey = dateKey(now);
    const monthStartKey = dateKey(new Date(activeDate.getFullYear(), activeDate.getMonth(), 1));
    const monthEndKey = dateKey(new Date(activeDate.getFullYear(), activeDate.getMonth() + 1, 0));
    const thresholdKey = activeDate.getFullYear() === now.getFullYear() && activeDate.getMonth() === now.getMonth()
        ? todayKey
        : monthStartKey;
    const upcoming = items
        .filter((item) => {
            const key = manilaDateKey(item.start);
            return key >= thresholdKey && key <= monthEndKey;
        })
        .sort((left, right) => left.start.localeCompare(right.start));
    const grouped = new Map<string, CalendarItem[]>();
    upcoming.forEach((item) => {
        const key = manilaDateKey(item.start);
        grouped.set(key, [...(grouped.get(key) ?? []), item]);
    });
    const activeDays = [...grouped.entries()].sort(([left], [right]) => left.localeCompare(right));
    const todayInView = activeDays.some(([key]) => key === todayKey);

    useEffect(() => {
        if (!todayInView) return;
        window.requestAnimationFrame(() => document.getElementById(`day-${todayKey}`)?.scrollIntoView({ block: 'start' }));
    }, [todayKey, todayInView]);

    return (
        <div className="calendar-agenda mx-auto w-full max-w-5xl">
            <div className="calendar-agenda-summary">
                <p>
                    {upcoming.length} upcoming {upcoming.length === 1 ? 'item' : 'items'} · {activeDays.length} {activeDays.length === 1 ? 'day' : 'days'}
                </p>
                {todayInView && (
                    <a href={`#day-${todayKey}`} className="calendar-today-anchor shrink-0">Jump to today</a>
                )}
            </div>
            {activeDays.length === 0 ? (
                <div className="calendar-agenda-empty-state">
                    <CalendarDays aria-hidden="true" />
                    <h2>No upcoming items</h2>
                    <p>The selected period is clear.</p>
                </div>
            ) : (
                <ol className="calendar-agenda-cards">
                    {activeDays.map(([key, dayItems]) => {
                        const day = parseDateKey(key);
                        const isToday = key === todayKey;
                        return (
                            <li id={`day-${key}`} key={key} className={`calendar-agenda-card ${isToday ? 'is-today' : ''}`}>
                                <header className="calendar-agenda-card-header">
                                    <time dateTime={key}>
                                        <span>{new Intl.DateTimeFormat('en-PH', { weekday: 'long', timeZone: 'Asia/Manila' }).format(day)}</span>
                                        <strong>{day.getDate()}</strong>
                                        <small>{new Intl.DateTimeFormat('en-PH', { month: 'long', timeZone: 'Asia/Manila' }).format(day)}</small>
                                    </time>
                                    <div className="calendar-agenda-card-count">
                                        {dayItems.length} {dayItems.length === 1 ? 'item' : 'items'}
                                        {isToday && <b>Today</b>}
                                    </div>
                                </header>
                                <ul>{dayItems.map((item) => <ItemRow key={item.id} item={item} compact />)}</ul>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}

function ItemRow({ item, compact = false }: { item: CalendarItem; compact?: boolean }) {
    const KindIcon = item.kind === 'deadline' ? Timer : item.kind === 'publication' ? Globe2 : CalendarDays;
    const content = (
        <div className={`calendar-agenda-item ${itemKindClass(item.kind)} ${compact ? 'is-compact' : ''}`}>
            <div className="calendar-agenda-item-time">
                {item.allDay ? <span>All day</span> : <><strong>{formatTime(item.start).replace(/\s?(AM|PM)$/i, '')}</strong><small>{formatTime(item.start).match(/(AM|PM)$/i)?.[0]}</small></>}
            </div>
            <div className="calendar-agenda-item-main">
                <div className="calendar-agenda-item-title">
                    <KindIcon className={`calendar-kind-icon ${itemKindClass(item.kind)} size-4`} aria-hidden="true" />
                    <span className="sr-only">{kindLabels[item.kind]}: </span>
                    <span title={item.title}>{item.title}</span>
                </div>
                <div className="calendar-agenda-item-meta">
                    {'status' in item && item.status ? <span>{item.status.replaceAll('_', ' ')}</span> : null}
                    {'section' in item && item.section ? <span>{item.section}</span> : null}
                    {'assignee' in item && item.assignee ? <span>{item.assignee}</span> : null}
                </div>
            </div>
            {item.kind === 'deadline' && item.overdue && <span className="calendar-overdue">Overdue</span>}
            {item.href ? <ChevronRight className="calendar-agenda-item-arrow" /> : null}
        </div>
    );
    return item.href ? <li><Link href={item.href}>{content}</Link></li> : <li>{content}</li>;
}
