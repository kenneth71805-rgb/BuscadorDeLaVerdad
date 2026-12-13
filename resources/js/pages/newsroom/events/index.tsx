import AppLayout from '@/layouts/app-layout';
import { getYearInTimezone } from '@/lib/event-display';
import type { SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState, type FormEventHandler } from 'react';
import {
    EventCard,
    EventsEmptyState,
    EventsHeader,
    EventsLoadError,
    EventsLoadingSkeleton,
    EventsPagination,
    EventsToast,
    EventsToolbar,
    EventViewToggle,
} from './components';
import type { EventFilters, EventItem, EventPage } from './types';

type Props = {
    events: EventPage;
    filters: EventFilters;
    has_any_events: boolean;
    display_timezone: string;
};

const defaultFilters: EventFilters = {
    q: '',
    visibility: 'all',
    type: 'all',
    period: 'all',
    month: '',
    sort: 'soonest',
};

export default function Index({ events, filters, has_any_events, display_timezone }: Props) {
    const currentYear = getYearInTimezone(new Date(), display_timezone);
    const { data, setData, post, processing, errors } = useForm<Record<string, string>>({ year: String(currentYear) });
    const { flash } = usePage<SharedData>().props;
    const [activeFilters, setActiveFilters] = useState(filters);
    const activeFiltersRef = useRef(filters);
    const [searchValue, setSearchValue] = useState(filters.q);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [undoEvent, setUndoEvent] = useState<EventItem | null>(null);
    const [undoProcessing, setUndoProcessing] = useState(false);
    const [dismissedToast, setDismissedToast] = useState<string | null>(null);

    useEffect(() => {
        activeFiltersRef.current = filters;
        setActiveFilters(filters);
        setSearchValue(filters.q);
    }, [filters]);

    const visitEvents = useCallback((nextFilters: EventFilters) => {
        activeFiltersRef.current = nextFilters;
        setActiveFilters(nextFilters);
        setSearchValue(nextFilters.q);
        setIsLoading(true);
        setLoadError(null);
        let completed = false;
        let cancelled = false;

        router.get('/newsroom/events', nextFilters, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onSuccess: () => {
                completed = true;
            },
            onError: () => {
                completed = true;
                setLoadError('Events could not be loaded. Check your filters and try again.');
            },
            onCancel: () => {
                cancelled = true;
            },
            onFinish: () => {
                setIsLoading(false);
                if (!completed && !cancelled) {
                    setLoadError('Events could not be loaded. Check your connection and try again.');
                }
            },
        });
    }, []);

    useEffect(() => {
        if (searchValue.trim() === activeFiltersRef.current.q) {
            return;
        }

        const timeout = window.setTimeout(() => {
            visitEvents({ ...activeFiltersRef.current, q: searchValue.trim() });
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [activeFilters.q, searchValue, visitEvents]);

    function updateFilters(changes: Partial<EventFilters>) {
        visitEvents({ ...activeFiltersRef.current, q: searchValue.trim(), ...changes });
    }

    function clearFilters() {
        visitEvents(defaultFilters);
    }

    const importHolidays: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        setDismissedToast(null);
        setUndoEvent(null);
        post(route('newsroom.events.import-holidays'), { preserveScroll: true });
    };

    function removeFilter(filter: keyof EventFilters) {
        switch (filter) {
            case 'q':
                setSearchValue('');
                updateFilters({ q: '' });
                break;
            case 'visibility':
                updateFilters({ visibility: 'all' });
                break;
            case 'type':
                updateFilters({ type: 'all' });
                break;
            case 'period':
                updateFilters({ period: 'all' });
                break;
            case 'month':
                updateFilters({ month: '' });
                break;
            case 'sort':
                updateFilters({ sort: 'soonest' });
                break;
        }
    }

    function handleArchiveStateChange(event: EventItem, archived: boolean) {
        setDismissedToast(null);
        setUndoEvent(archived ? event : null);
    }

    function undoArchive() {
        if (!undoEvent || undoProcessing) {
            return;
        }

        setUndoProcessing(true);
        let completed = false;
        let cancelled = false;
        router.patch(
            route('newsroom.events.archive', undoEvent.id),
            { archived: false },
            {
                preserveScroll: true,
                onSuccess: () => {
                    completed = true;
                    setUndoEvent(null);
                    setDismissedToast(null);
                },
                onError: () => {
                    completed = true;
                    setLoadError(`Could not restore "${undoEvent.title}". Please try again.`);
                },
                onCancel: () => {
                    cancelled = true;
                },
                onFinish: () => {
                    setUndoProcessing(false);
                    if (!completed && !cancelled) {
                        setLoadError(`Could not restore "${undoEvent.title}". Please try again.`);
                    }
                },
            },
        );
    }

    function retryLoad() {
        visitEvents(activeFiltersRef.current);
    }

    const importError = errors.holiday_import ?? errors.year ?? null;
    const currentToast = importError ?? flash?.success ?? null;
    const toastMessage = currentToast !== dismissedToast ? currentToast : null;
    const toastTone = importError ? 'error' : 'success';

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Newsroom', href: '/newsroom/issues' },
                { title: 'Events', href: '/newsroom/events' },
            ]}
        >
            <Head title="Events and coverage dates" />
            <div className="flex flex-col gap-5 p-4 sm:p-6">
                <EventsHeader
                    currentYear={currentYear}
                    year={data.year}
                    setYear={(year) => setData('year', year)}
                    processing={processing}
                    errors={errors}
                    onImport={importHolidays}
                />
                <EventsToolbar
                    filters={activeFilters}
                    search={searchValue}
                    onSearchChange={setSearchValue}
                    onVisibilityChange={(visibility) => updateFilters({ visibility })}
                    onTypeChange={(type) => updateFilters({ type })}
                    onPeriodChange={(period) => updateFilters({ period })}
                    onMonthChange={(month) => updateFilters({ month })}
                    onSortChange={(sort) => updateFilters({ sort })}
                    onRemoveFilter={removeFilter}
                    onClearAll={clearFilters}
                />
                <section aria-labelledby="events-list-title" className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.14em] uppercase">Schedule</p>
                            <h2 id="events-list-title" className="font-display mt-1 text-xl font-semibold">
                                Campus events
                            </h2>
                        </div>
                        <EventViewToggle view={view} onChange={setView} />
                    </div>
                    <div aria-live="polite" className="sr-only">
                        {events.total} {events.total === 1 ? 'event' : 'events'} found
                    </div>
                    {isLoading ? (
                        <EventsLoadingSkeleton view={view} />
                    ) : loadError ? (
                        <EventsLoadError message={loadError} onRetry={retryLoad} />
                    ) : events.data.length === 0 ? (
                        <EventsEmptyState hasAnyEvents={has_any_events} onClearFilters={clearFilters} />
                    ) : (
                        <ul
                            aria-label="Campus events"
                            aria-busy={isLoading}
                            className={
                                view === 'grid' ? 'grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3' : 'grid grid-cols-1 gap-3'
                            }
                        >
                            {events.data.map((event) => (
                                <EventCard key={event.id} event={event} timezone={display_timezone} onArchiveStateChange={handleArchiveStateChange} />
                            ))}
                        </ul>
                    )}
                    {!isLoading && !loadError && events.total > 0 && <EventsPagination events={events} />}
                </section>
                <EventsToast
                    message={toastMessage}
                    tone={toastTone}
                    undoEvent={undoEvent}
                    undoProcessing={undoProcessing}
                    onUndo={undoArchive}
                    onDismiss={() => {
                        setDismissedToast(toastMessage);
                        setUndoEvent(null);
                    }}
                />
            </div>
        </AppLayout>
    );
}
