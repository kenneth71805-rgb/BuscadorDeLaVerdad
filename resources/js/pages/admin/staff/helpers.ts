import type { SortDirection, StaffFilters, StaffSort } from './types';

export function mergeStaffFilters(current: StaffFilters, changes: Partial<StaffFilters>): StaffFilters {
    const next = { ...current, ...changes };

    return { ...next, q: next.q.trim() };
}

export function getNextStaffSort(
    currentSort: StaffSort,
    currentDirection: SortDirection,
    selectedSort: StaffSort,
): { sort: StaffSort; direction: SortDirection } {
    return {
        sort: selectedSort,
        direction: currentSort === selectedSort && currentDirection === 'asc' ? 'desc' : 'asc',
    };
}
