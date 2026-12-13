export type EventType = 'holiday' | 'campus' | 'coverage';
export type EventTypeFilter = 'all' | EventType;
export type EventVisibilityFilter = 'all' | 'public' | 'staff';
export type EventPeriodFilter = 'upcoming' | 'past' | 'all';
export type EventSort = 'soonest' | 'latest';

export type EventFilters = {
    q: string;
    visibility: EventVisibilityFilter;
    type: EventTypeFilter;
    period: EventPeriodFilter;
    month: string;
    sort: EventSort;
};

export type EventItem = {
    id: number;
    title: string;
    starts_at: string;
    location: string | null;
    is_all_day: boolean;
    is_public: boolean;
    archived_at: string | null;
};

export type EventPageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type EventPage = {
    data: EventItem[];
    links: EventPageLink[];
    total: number;
    from: number | null;
    to: number | null;
    current_page: number;
    last_page: number;
};
