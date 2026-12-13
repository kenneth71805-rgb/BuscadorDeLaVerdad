import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatMonthLabel, getEventDateBadge, getEventTiming, inferEventType, isEventAllDay } from '@/lib/event-display';
import { formatEventWhen } from '@/lib/status';
import { Link, router } from '@inertiajs/react';
import {
    Archive as ArchiveIcon,
    ArchiveRestore,
    Building2,
    CalendarDays,
    Camera,
    Check,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Globe2,
    Info,
    LayoutGrid,
    List,
    LoaderCircle,
    LockKeyhole,
    MapPin,
    Pencil,
    Search,
    Sun,
    TriangleAlert,
    X,
} from 'lucide-react';
import { useMemo, useState, type FormEventHandler } from 'react';
import type {
    EventFilters,
    EventItem,
    EventPage,
    EventPageLink,
    EventPeriodFilter,
    EventSort,
    EventType,
    EventTypeFilter,
    EventVisibilityFilter,
} from './types';

type EventsHeaderProps = {
    currentYear: number;
    year: string;
    setYear: (year: string) => void;
    processing: boolean;
    errors: Partial<Record<string, string>>;
    onImport: FormEventHandler<HTMLFormElement>;
};

export function EventsHeader({ currentYear, year, setYear, processing, errors, onImport }: EventsHeaderProps) {
    const [showImportHelp, setShowImportHelp] = useState(true);

    return (
        <>
            <header className="workspace-page-header workspace-page-header--events bg-card flex flex-col gap-5 rounded-2xl p-5 shadow-sm sm:p-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                    <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Campus calendar</p>
                    <h1 className="mt-1">Events and coverage dates</h1>
                    <p className="text-muted-foreground mt-2 text-sm sm:text-base">
                        Share upcoming events publicly or keep newsroom coverage plans staff-only.
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end lg:justify-end">
                    <Button asChild variant="outline" className="justify-start">
                        <Link href="/events" target="_blank" rel="noopener noreferrer">
                            Preview public calendar
                            <ExternalLink aria-hidden="true" />
                        </Link>
                    </Button>
                    <form onSubmit={onImport} className="border-border/80 bg-background flex flex-wrap items-end gap-2 rounded-xl border p-3">
                        <div className="grid gap-1">
                            <label htmlFor="holiday-year" className="text-sm font-semibold">
                                Import holidays for
                            </label>
                            <Input
                                id="holiday-year"
                                type="number"
                                min={2000}
                                max={Math.min(2100, currentYear + 5)}
                                step={1}
                                required
                                value={year}
                                onChange={(event) => setYear(event.target.value)}
                                className="w-28"
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="outline"
                            disabled={
                                processing ||
                                year.trim() === '' ||
                                !Number.isInteger(Number(year)) ||
                                Number(year) < 2000 ||
                                Number(year) > Math.min(2100, currentYear + 5)
                            }
                        >
                            {processing ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <CalendarDays aria-hidden="true" />}
                            {processing ? 'Importing...' : 'Import holidays'}
                        </Button>
                        <InputError role="alert" message={errors.year ?? errors.holiday_import} />
                    </form>
                    <Button asChild>
                        <Link href="/newsroom/events/create">New event</Link>
                    </Button>
                </div>
            </header>
            {showImportHelp && (
                <aside className="border-primary/20 bg-primary/5 text-foreground flex items-start gap-3 rounded-xl border px-4 py-3 text-sm">
                    <Info className="text-primary mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <p className="flex-1">
                        National dates come from Nager.Date, with Dasmariñas City’s November 26 holiday included. Verify dates against official
                        announcements. Event types are currently inferred from event titles and locations; a dedicated event type field would make
                        these labels reliable.
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Dismiss holiday import information"
                        onClick={() => setShowImportHelp(false)}
                        className="size-8 shrink-0"
                    >
                        <X aria-hidden="true" />
                    </Button>
                </aside>
            )}
        </>
    );
}

type FilterOption<Value extends string> = {
    value: Value;
    label: string;
};

function FilterSelect<Value extends string>({
    id,
    label,
    value,
    options,
    onChange,
}: {
    id: string;
    label: string;
    value: Value;
    options: FilterOption<Value>[];
    onChange: (value: Value) => void;
}) {
    return (
        <label htmlFor={id} className="grid min-w-0 gap-1">
            <span className="text-muted-foreground text-xs font-semibold">{label}</span>
            <select
                id={id}
                value={value}
                onChange={(event) => {
                    const selected = options.find((option) => option.value === event.target.value);
                    if (selected) {
                        onChange(selected.value);
                    }
                }}
                className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}

type EventsToolbarProps = {
    filters: EventFilters;
    search: string;
    onSearchChange: (value: string) => void;
    onVisibilityChange: (value: EventVisibilityFilter) => void;
    onTypeChange: (value: EventTypeFilter) => void;
    onPeriodChange: (value: EventPeriodFilter) => void;
    onMonthChange: (value: string) => void;
    onSortChange: (value: EventSort) => void;
    onRemoveFilter: (filter: keyof EventFilters) => void;
    onClearAll: () => void;
};

const typeLabels: Record<EventType, string> = {
    holiday: 'Holiday',
    campus: 'Campus event',
    coverage: 'Coverage',
};

export function EventsToolbar({
    filters,
    search,
    onSearchChange,
    onVisibilityChange,
    onTypeChange,
    onPeriodChange,
    onMonthChange,
    onSortChange,
    onRemoveFilter,
    onClearAll,
}: EventsToolbarProps) {
    const activeFilters: { key: keyof EventFilters; label: string }[] = [];

    if (filters.q) {
        activeFilters.push({ key: 'q', label: `Search: ${filters.q}` });
    }
    if (filters.visibility !== 'all') {
        activeFilters.push({ key: 'visibility', label: filters.visibility === 'public' ? 'Public' : 'Staff-only' });
    }
    if (filters.type !== 'all') {
        activeFilters.push({ key: 'type', label: typeLabels[filters.type] });
    }
    if (filters.period !== 'all') {
        activeFilters.push({ key: 'period', label: filters.period === 'past' ? 'Past events' : 'Upcoming events' });
    }
    if (filters.month) {
        activeFilters.push({ key: 'month', label: formatMonthLabel(filters.month) });
    }
    if (filters.sort !== 'soonest') {
        activeFilters.push({ key: 'sort', label: 'Latest first' });
    }

    return (
        <section aria-label="Search and filter events" className="border-border/80 bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,2fr)_repeat(5,minmax(8rem,1fr))]">
                <div className="grid gap-1">
                    <label htmlFor="event-search" className="text-muted-foreground text-xs font-semibold">
                        Search by title
                    </label>
                    <div className="relative">
                        <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            id="event-search"
                            type="text"
                            placeholder="Search events"
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            className="h-10 pr-10 pl-9"
                        />
                        {search && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Clear event search"
                                onClick={() => onSearchChange('')}
                                className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                            >
                                <X aria-hidden="true" />
                            </Button>
                        )}
                    </div>
                </div>
                <FilterSelect
                    id="event-visibility"
                    label="Visibility"
                    value={filters.visibility}
                    options={[
                        { value: 'all', label: 'All visibility' },
                        { value: 'public', label: 'Public' },
                        { value: 'staff', label: 'Staff-only' },
                    ]}
                    onChange={onVisibilityChange}
                />
                <FilterSelect
                    id="event-type"
                    label="Event type"
                    value={filters.type}
                    options={[
                        { value: 'all', label: 'All types' },
                        { value: 'holiday', label: 'Holiday' },
                        { value: 'campus', label: 'Campus event' },
                        { value: 'coverage', label: 'Coverage' },
                    ]}
                    onChange={onTypeChange}
                />
                <FilterSelect
                    id="event-period"
                    label="When"
                    value={filters.period}
                    options={[
                        { value: 'upcoming', label: 'Upcoming' },
                        { value: 'past', label: 'Past' },
                        { value: 'all', label: 'All dates' },
                    ]}
                    onChange={onPeriodChange}
                />
                <label htmlFor="event-month" className="grid min-w-0 gap-1">
                    <span className="text-muted-foreground text-xs font-semibold">Month</span>
                    <Input
                        id="event-month"
                        type="month"
                        value={filters.month}
                        onChange={(event) => onMonthChange(event.target.value)}
                        className="h-10"
                    />
                </label>
                <FilterSelect
                    id="event-sort"
                    label="Sort"
                    value={filters.sort}
                    options={[
                        { value: 'soonest', label: filters.period === 'past' ? 'Most recent first' : 'Upcoming first' },
                        { value: 'latest', label: 'Latest first' },
                    ]}
                    onChange={onSortChange}
                />
            </div>
            {activeFilters.length > 0 && (
                <div className="border-border/70 flex flex-wrap items-center gap-2 border-t pt-3">
                    <span className="text-muted-foreground mr-1 text-xs font-semibold">Active filters</span>
                    {activeFilters.map((filter) => (
                        <span
                            key={filter.key}
                            className="bg-secondary text-secondary-foreground inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
                        >
                            {filter.label}
                            <button
                                type="button"
                                aria-label={`Remove ${filter.label} filter`}
                                onClick={() => onRemoveFilter(filter.key)}
                                className="hover:bg-background focus-visible:ring-ring rounded-full p-0.5 focus-visible:ring-2 focus-visible:outline-hidden"
                            >
                                <X className="size-3" aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                    <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
                        Clear all
                    </Button>
                </div>
            )}
        </section>
    );
}

function EventDateBadge({ event, timezone }: { event: EventItem; timezone: string }) {
    const date = getEventDateBadge(event.starts_at, timezone);

    return (
        <time
            dateTime={event.starts_at}
            aria-label={formatEventWhen(event.starts_at, isEventAllDay(event.starts_at, event.is_all_day, timezone), timezone)}
            className="border-brass/30 bg-brass/10 text-primary flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border px-2 py-2"
        >
            <span className="text-brass-text text-[0.68rem] font-bold tracking-[0.12em]">{date.month}</span>
            <span className="font-display text-3xl leading-none font-semibold">{date.day}</span>
        </time>
    );
}

function EventTypeBadge({ type }: { type: EventType }) {
    const Icon = type === 'holiday' ? Sun : type === 'coverage' ? Camera : Building2;

    return (
        <span className="bg-secondary text-secondary-foreground inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold">
            <Icon aria-hidden="true" className="size-3.5" />
            {typeLabels[type]}
        </span>
    );
}

function ArchiveEventDialog({
    event,
    onArchiveStateChange,
}: {
    event: EventItem;
    onArchiveStateChange: (event: EventItem, archived: boolean) => void;
}) {
    const archived = Boolean(event.archived_at);
    const [open, setOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const updateArchiveState = () => {
        if (processing) {
            return;
        }

        setProcessing(true);
        setError(null);
        let completed = false;
        let cancelled = false;
        router.patch(
            route('newsroom.events.archive', event.id),
            { archived: !archived },
            {
                preserveScroll: true,
                onSuccess: () => {
                    completed = true;
                    setOpen(false);
                    onArchiveStateChange(event, !archived);
                },
                onError: () => {
                    completed = true;
                    setError(`Could not ${archived ? 'restore' : 'archive'} "${event.title}". Please try again.`);
                },
                onCancel: () => {
                    cancelled = true;
                },
                onFinish: () => {
                    if (!completed && !cancelled) {
                        setError(`Could not ${archived ? 'restore' : 'archive'} "${event.title}". Please try again.`);
                    }
                    setProcessing(false);
                },
            },
        );
    };

    return (
        <>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                title={`${archived ? 'Restore' : 'Archive'} event ${event.title}`}
                aria-label={`${archived ? 'Restore' : 'Archive'} event ${event.title}`}
                disabled={processing}
                onClick={() => setOpen(true)}
            >
                {archived ? <ArchiveRestore aria-hidden="true" /> : <ArchiveIcon aria-hidden="true" />}
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {archived ? 'Restore' : 'Archive'} “{event.title}”?
                        </DialogTitle>
                        <DialogDescription>
                            {archived
                                ? 'This event will return to the active schedule.'
                                : 'This event will be removed from the public calendar and kept in the newsroom archive.'}
                        </DialogDescription>
                    </DialogHeader>
                    {error && (
                        <p role="alert" className="text-destructive text-sm">
                            {error}
                        </p>
                    )}
                    <DialogFooter>
                        <Button type="button" variant="ghost" disabled={processing} onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="button" variant={archived ? 'default' : 'destructive'} disabled={processing} onClick={updateArchiveState}>
                            {processing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                            {archived ? 'Restore event' : 'Archive event'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

export function EventCard({
    event,
    timezone,
    onArchiveStateChange,
}: {
    event: EventItem;
    timezone: string;
    onArchiveStateChange: (event: EventItem, archived: boolean) => void;
}) {
    const display = useMemo(() => {
        const eventType = inferEventType(event.title, event.location);
        const allDay = eventType === 'holiday' || isEventAllDay(event.starts_at, event.is_all_day, timezone);

        return {
            eventType,
            timing: getEventTiming(event.starts_at, new Date(), timezone),
            allDay,
            dateLabel: formatEventWhen(event.starts_at, allDay, timezone),
        };
    }, [event.is_all_day, event.location, event.starts_at, event.title, timezone]);
    const { eventType, timing, allDay, dateLabel } = display;
    const isPast = timing.state === 'past';

    return (
        <li className="h-full">
            <article
                className={`border-border/80 bg-card focus-within:ring-ring flex h-full min-w-0 flex-col gap-4 rounded-2xl border p-4 shadow-sm focus-within:ring-2 focus-within:ring-offset-2 motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-150 motion-safe:focus-within:transform-none motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none ${
                    isPast ? 'bg-muted/40' : ''
                }`}
            >
                <div className="flex min-w-0 items-start gap-3">
                    <EventDateBadge event={event} timezone={timezone} />
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <EventTypeBadge type={eventType} />
                            <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    event.is_public ? 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-foreground'
                                }`}
                            >
                                {event.is_public ? (
                                    <Globe2 aria-hidden="true" className="size-3.5" />
                                ) : (
                                    <LockKeyhole aria-hidden="true" className="size-3.5" />
                                )}
                                {event.is_public ? 'Public' : 'Staff-only'}
                            </span>
                            {event.archived_at && (
                                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-950 dark:bg-amber-950 dark:text-amber-200">
                                    Archived
                                </span>
                            )}
                        </div>
                        <Link
                            href={`/newsroom/events/${event.id}/edit`}
                            className="font-display text-foreground hover:text-primary focus-visible:ring-ring mt-2 block rounded-sm text-lg leading-snug font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-hidden"
                        >
                            {event.title}
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                            <time dateTime={event.starts_at}>{dateLabel}</time>
                            {allDay && <span className="text-muted-foreground">· All day</span>}
                            <span
                                className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                    timing.state === 'past'
                                        ? 'bg-muted text-muted-foreground'
                                        : timing.state === 'today'
                                          ? 'bg-brass/15 text-brass-text'
                                          : 'bg-primary/10 text-primary'
                                }`}
                            >
                                {timing.label}
                            </span>
                        </div>
                        {event.location && eventType !== 'holiday' && event.location.trim().toLowerCase() !== 'philippines' && (
                            <p className="text-muted-foreground mt-2 flex items-center gap-1.5 text-sm">
                                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                                <span className="truncate">{event.location}</span>
                            </p>
                        )}
                    </div>
                </div>
                <div className="border-border/70 mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                    <div className="ml-auto flex items-center gap-2">
                        <Button asChild size="icon" variant="ghost">
                            <Link
                                href={`/newsroom/events/${event.id}/edit`}
                                title={`Edit event ${event.title}`}
                                aria-label={`Edit event ${event.title}`}
                            >
                                <Pencil aria-hidden="true" />
                            </Link>
                        </Button>
                        <ArchiveEventDialog event={event} onArchiveStateChange={onArchiveStateChange} />
                    </div>
                </div>
            </article>
        </li>
    );
}

export function EventsLoadingSkeleton({ view }: { view: 'grid' | 'list' }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading events"
            aria-busy="true"
            className={view === 'grid' ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3' : 'grid grid-cols-1 gap-3'}
        >
            <span className="sr-only">Loading events</span>
            {Array.from({ length: 6 }, (_, index) => (
                <div key={index} aria-hidden="true" className="border-border/80 bg-card flex h-48 animate-pulse gap-3 rounded-2xl border p-4">
                    <span className="bg-muted size-16 shrink-0 rounded-xl" />
                    <span className="flex flex-1 flex-col gap-3">
                        <span className="bg-muted h-5 w-28 rounded" />
                        <span className="bg-muted h-6 w-3/4 rounded" />
                        <span className="bg-muted h-4 w-1/2 rounded" />
                    </span>
                </div>
            ))}
        </div>
    );
}

export function EventsLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="border-destructive/40 bg-destructive/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
            <p className="text-foreground text-sm">{message}</p>
            <Button type="button" variant="outline" onClick={onRetry}>
                Retry
            </Button>
        </div>
    );
}

export function EventsEmptyState({ hasAnyEvents, onClearFilters }: { hasAnyEvents: boolean; onClearFilters: () => void }) {
    return (
        <div className="border-border/80 bg-card rounded-2xl border px-6 py-10 text-center shadow-sm">
            <span className="bg-primary/10 text-primary mx-auto flex size-12 items-center justify-center rounded-2xl">
                <CalendarDays className="size-5" aria-hidden="true" />
            </span>
            <h3 className="font-display mt-3 text-lg font-semibold">{hasAnyEvents ? 'No events match these filters' : 'No events yet'}</h3>
            <p className="text-muted-foreground mx-auto mt-1 max-w-lg text-sm">
                {hasAnyEvents ? 'Adjust your search or filters to find another event.' : 'Create an event to start planning campus coverage.'}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
                {hasAnyEvents && (
                    <Button type="button" variant="outline" onClick={onClearFilters}>
                        Clear filters
                    </Button>
                )}
                {!hasAnyEvents && (
                    <Button asChild>
                        <Link href="/newsroom/events/create">New event</Link>
                    </Button>
                )}
            </div>
        </div>
    );
}

function pageLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

function getLinkKind(link: EventPageLink): 'previous' | 'next' | 'page' | null {
    const label = pageLabel(link.label);
    if (label.includes('Previous') || label.includes('«')) {
        return 'previous';
    }
    if (label.includes('Next') || label.includes('»')) {
        return 'next';
    }
    return /^\d+$/.test(label) ? 'page' : null;
}

export function EventsPagination({ events }: { events: EventPage }) {
    const pageLinks = events.links.filter((link): link is EventPageLink & { url: string } => getLinkKind(link) === 'page' && link.url !== null);
    const visiblePageLinks = pageLinks.filter((link) => {
        const page = Number(pageLabel(link.label));

        return page === 1 || page === events.last_page || Math.abs(page - events.current_page) <= 1;
    });
    const previousLink = events.links.find((link) => getLinkKind(link) === 'previous');
    const nextLink = events.links.find((link) => getLinkKind(link) === 'next');

    if (events.last_page <= 1) {
        return (
            <p className="text-muted-foreground text-sm" aria-live="polite">
                Showing {events.from ?? 0}-{events.to ?? 0} of {events.total}
            </p>
        );
    }

    return (
        <nav aria-label="Event pages" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-sm" aria-live="polite">
                Showing {events.from ?? 0}-{events.to ?? 0} of {events.total}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
                {previousLink?.url && (
                    <Button asChild variant="outline" size="sm">
                        <Link href={previousLink.url} preserveScroll aria-label="Previous page">
                            <ChevronLeft aria-hidden="true" />
                            Previous
                        </Link>
                    </Button>
                )}
                {visiblePageLinks.map((link, index) => {
                    const page = Number(pageLabel(link.label));
                    const previousPage = index > 0 ? Number(pageLabel(visiblePageLinks[index - 1].label)) : null;

                    return (
                        <span key={link.label} className="flex items-center gap-1.5">
                            {previousPage !== null && page - previousPage > 1 && (
                                <span className="text-muted-foreground px-1" aria-hidden="true">
                                    …
                                </span>
                            )}
                            <Button asChild size="sm" variant={link.active ? 'default' : 'outline'}>
                                <Link href={link.url} preserveScroll aria-label={`Page ${page}`} aria-current={link.active ? 'page' : undefined}>
                                    {page}
                                </Link>
                            </Button>
                        </span>
                    );
                })}
                {nextLink?.url && (
                    <Button asChild variant="outline" size="sm">
                        <Link href={nextLink.url} preserveScroll aria-label="Next page">
                            Next
                            <ChevronRight aria-hidden="true" />
                        </Link>
                    </Button>
                )}
            </div>
        </nav>
    );
}

export function EventViewToggle({ view, onChange }: { view: 'grid' | 'list'; onChange: (view: 'grid' | 'list') => void }) {
    return (
        <div role="group" aria-label="Event layout" className="border-border/80 bg-card flex items-center gap-1 rounded-lg border p-1">
            <Button
                type="button"
                size="icon"
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
                onClick={() => onChange('grid')}
                className="size-9"
            >
                <LayoutGrid aria-hidden="true" />
            </Button>
            <Button
                type="button"
                size="icon"
                variant={view === 'list' ? 'secondary' : 'ghost'}
                aria-label="List view"
                aria-pressed={view === 'list'}
                onClick={() => onChange('list')}
                className="size-9"
            >
                <List aria-hidden="true" />
            </Button>
        </div>
    );
}

export function EventsToast({
    message,
    tone,
    undoEvent,
    undoProcessing,
    onUndo,
    onDismiss,
}: {
    message: string | null;
    tone: 'success' | 'error';
    undoEvent: EventItem | null;
    undoProcessing: boolean;
    onUndo: () => void;
    onDismiss: () => void;
}) {
    if (!message) {
        return null;
    }

    const isError = tone === 'error';

    return (
        <div
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
            className={`fixed right-4 bottom-4 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border p-4 shadow-lg sm:right-6 sm:bottom-6 ${
                isError ? 'border-destructive/40 bg-card text-foreground' : 'border-border/80 bg-card text-foreground'
            }`}
        >
            <span
                className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                    isError ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'
                }`}
            >
                {isError ? <TriangleAlert aria-hidden="true" className="size-4" /> : <Check aria-hidden="true" className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{message}</p>
                {!isError && undoEvent && (
                    <Button type="button" variant="link" size="sm" disabled={undoProcessing} onClick={onUndo} className="mt-1 h-auto px-0 py-1">
                        {undoProcessing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                        Undo archive
                    </Button>
                )}
            </div>
            <Button type="button" variant="ghost" size="icon" aria-label="Dismiss message" onClick={onDismiss} className="size-8 shrink-0">
                <X aria-hidden="true" />
            </Button>
        </div>
    );
}
