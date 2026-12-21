export type CalendarKind = 'event' | 'deadline' | 'publication';

type CalendarItemBase = {
    id: string;
    sourceId: number;
    title: string;
    start: string;
    end?: string;
    allDay: boolean;
    timezone: 'Asia/Manila';
    href: string | null;
};

export type CalendarItem =
    | (CalendarItemBase & {
          kind: 'event';
          section: string | null;
          location: string | null;
          visibility: 'public' | 'private';
      })
    | (CalendarItemBase & {
          kind: 'deadline';
          section: string | null;
          assignee: string | null;
          status: string | null;
          overdue: boolean;
          deadlineTimeIsSynthetic: boolean;
      })
    | (CalendarItemBase & {
          kind: 'publication';
          section: string | null;
          status: 'scheduled';
          articleId: number;
      });

export type RawCalendarItem = {
    id?: number;
    source_id?: number;
    at?: string;
    at_iso?: string;
    type?: CalendarKind;
    kind?: CalendarKind;
    title: string;
    detail?: string;
    time?: string;
    all_day?: boolean;
    allDay?: boolean;
    url?: string | null;
    href?: string | null;
    section?: string | null;
    assignee?: string | null;
    status?: string | null;
    overdue?: boolean;
    deadline_time_is_synthetic?: boolean;
    location?: string | null;
    visibility?: 'public' | 'private';
    article_id?: number;
};

export type RawCalendarDay = {
    date: string;
    label: string;
    items: RawCalendarItem[];
};
