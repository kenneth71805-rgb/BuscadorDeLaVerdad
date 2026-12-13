import { Button } from '@/components/ui/button';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import type { SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Users } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    StaffEmptyState,
    StaffLoadError,
    StaffLoadingSkeleton,
    StaffPagination,
    StaffStats,
    StaffTable,
    StaffToast,
    StaffToolbar,
} from './components';
import { mergeStaffFilters } from './helpers';
import type { SortDirection, StaffCategory, StaffFilters, StaffMember, StaffPage, StaffRoleOption, StaffSort, StaffSummary } from './types';

type Props = {
    staff: StaffPage;
    filters: StaffFilters;
    summary: StaffSummary;
    categories: StaffCategory[];
    roles: StaffRoleOption[];
    display_timezone: string;
};

type ToastState = {
    message: string;
    tone: 'success' | 'error';
};

const defaultFilters: StaffFilters = {
    q: '',
    role: 'all',
    status: 'all',
    category_id: '',
    sort: 'name',
    direction: 'asc',
};

export default function Index({ staff, filters, summary, categories, roles, display_timezone }: Props) {
    const { flash } = usePage<SharedData>().props;
    const [activeFilters, setActiveFilters] = useState(filters);
    const activeFiltersRef = useRef(filters);
    const listVisitId = useRef(0);
    const [searchValue, setSearchValue] = useState(filters.q);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [toast, setToast] = useState<ToastState | null>(null);
    const [undoMember, setUndoMember] = useState<StaffMember | null>(null);
    const [undoProcessing, setUndoProcessing] = useState(false);

    useEffect(() => {
        activeFiltersRef.current = filters;
        setActiveFilters(filters);
        setSearchValue(filters.q);
    }, [filters]);

    useEffect(() => {
        if (flash?.success) {
            setToast({ message: flash.success, tone: 'success' });
        }
    }, [flash?.success]);

    const visitFilters = useCallback((nextFilters: StaffFilters) => {
        const visitId = listVisitId.current + 1;
        listVisitId.current = visitId;
        activeFiltersRef.current = nextFilters;
        setActiveFilters(nextFilters);
        setSearchValue(nextFilters.q);
        setIsLoading(true);
        setLoadError(null);
        let completed = false;
        let cancelled = false;

        router.get('/admin/staff', nextFilters, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                completed = true;
            },
            onError: () => {
                if (visitId !== listVisitId.current) {
                    return;
                }
                completed = true;
                setLoadError('Staff accounts could not be loaded. Check your filters and try again.');
            },
            onCancel: () => {
                cancelled = true;
            },
            onFinish: () => {
                if (visitId !== listVisitId.current) {
                    return;
                }
                setIsLoading(false);
                if (!completed && !cancelled) {
                    setLoadError('Staff accounts could not be loaded. Check your connection and try again.');
                }
            },
        });
    }, []);

    useEffect(() => {
        if (searchValue.trim() === activeFiltersRef.current.q) {
            return;
        }

        const timeout = window.setTimeout(() => {
            visitFilters(mergeStaffFilters(activeFiltersRef.current, { q: searchValue }));
        }, 350);

        return () => window.clearTimeout(timeout);
    }, [searchValue, visitFilters]);

    function updateFilters(changes: Partial<StaffFilters>) {
        visitFilters(mergeStaffFilters(activeFiltersRef.current, { q: searchValue, ...changes }));
    }

    function clearFilters() {
        setSearchValue('');
        visitFilters(defaultFilters);
    }

    function removeFilter(filter: keyof StaffFilters) {
        switch (filter) {
            case 'q':
                setSearchValue('');
                updateFilters({ q: '' });
                break;
            case 'role':
                updateFilters({ role: 'all' });
                break;
            case 'status':
                updateFilters({ status: 'all' });
                break;
            case 'category_id':
                updateFilters({ category_id: '' });
                break;
            case 'sort':
                updateFilters({ sort: 'name', direction: 'asc' });
                break;
            case 'direction':
                updateFilters({ direction: 'asc' });
                break;
        }
    }

    function selectStat(stat: 'total' | 'active' | 'inactive' | 'admins') {
        if (stat === 'total') {
            clearFilters();
            return;
        }

        setSearchValue('');
        updateFilters({
            q: '',
            role: stat === 'admins' ? 'admin' : 'all',
            status: stat === 'active' ? 'active' : stat === 'inactive' ? 'inactive' : 'all',
            category_id: '',
        });
    }

    function navigatePage(url: string) {
        const visitId = listVisitId.current + 1;
        listVisitId.current = visitId;
        setIsLoading(true);
        setLoadError(null);
        let completed = false;
        let cancelled = false;

        router.get(
            url,
            {},
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    completed = true;
                },
                onError: () => {
                    if (visitId !== listVisitId.current) {
                        return;
                    }
                    completed = true;
                    setLoadError('That staff page could not be loaded. Please try again.');
                },
                onCancel: () => {
                    cancelled = true;
                },
                onFinish: () => {
                    if (visitId !== listVisitId.current) {
                        return;
                    }
                    setIsLoading(false);
                    if (!completed && !cancelled) {
                        setLoadError('That staff page could not be loaded. Check your connection and try again.');
                    }
                },
            },
        );
    }

    function retryLoad() {
        visitFilters(activeFiltersRef.current);
    }

    function handleStatusChange(member: StaffMember, active: boolean) {
        setUndoMember(active ? null : member);
        setToast({
            message: active ? `${member.name} reactivated.` : `${member.name} deactivated.`,
            tone: 'success',
        });
    }

    function handleActionError(message: string) {
        setToast({ message, tone: 'error' });
    }

    function undoDeactivation() {
        if (!undoMember || undoProcessing) {
            return;
        }

        setUndoProcessing(true);
        let completed = false;
        let cancelled = false;

        router.patch(
            route('admin.staff.archive', undoMember.id),
            { archived: false },
            {
                preserveScroll: true,
                onSuccess: () => {
                    completed = true;
                    setUndoMember(null);
                    setToast({ message: `${undoMember.name} reactivated.`, tone: 'success' });
                },
                onError: () => {
                    completed = true;
                    setToast({ message: `Could not reactivate ${undoMember.name}. Please try again.`, tone: 'error' });
                },
                onCancel: () => {
                    cancelled = true;
                },
                onFinish: () => {
                    setUndoProcessing(false);
                    if (!completed && !cancelled) {
                        setToast({ message: `Could not reactivate ${undoMember.name}. Please try again.`, tone: 'error' });
                    }
                },
            },
        );
    }

    function changeSort(column: StaffSort, direction: SortDirection) {
        updateFilters({ sort: column, direction });
    }

    const toastMessage = toast?.message ?? null;

    return (
        <AppLayout
            contentClassName="overflow-x-hidden"
            breadcrumbs={[
                { title: 'Admin', href: '/admin' },
                { title: 'Staff accounts', href: '/admin/staff' },
            ]}
        >
            <Head title="Staff accounts" />
            <div className="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Access & permissions"
                    title="Staff accounts"
                    description="Manage newsroom access, roles, and section responsibilities."
                    icon={Users}
                    action={
                        <Button asChild className="shrink-0">
                            <Link href="/admin/staff/create">Add staff account</Link>
                        </Button>
                    }
                />

                <StaffStats summary={summary} onSelect={selectStat} />

                <StaffToolbar
                    filters={activeFilters}
                    categories={categories}
                    roles={roles}
                    search={searchValue}
                    onSearchChange={setSearchValue}
                    onFilterChange={updateFilters}
                    onRemoveFilter={removeFilter}
                    onClearAll={clearFilters}
                />

                <p aria-live="polite" className="text-muted-foreground text-sm">
                    {staff.total} {staff.total === 1 ? 'staff account' : 'staff accounts'} found
                </p>

                {isLoading ? (
                    <StaffLoadingSkeleton />
                ) : loadError ? (
                    <StaffLoadError message={loadError} onRetry={retryLoad} />
                ) : staff.data.length === 0 ? (
                    <StaffEmptyState noStaff={summary.total === 0} onClearFilters={clearFilters} />
                ) : (
                    <StaffTable
                        staff={staff.data}
                        filters={activeFilters}
                        timezone={display_timezone}
                        onSort={changeSort}
                        onStatusChange={handleStatusChange}
                        onActionError={handleActionError}
                    />
                )}

                {!isLoading && !loadError && staff.total > 0 && <StaffPagination staff={staff} onNavigate={navigatePage} />}
                <StaffToast
                    message={toastMessage}
                    tone={toast?.tone ?? 'success'}
                    canUndo={Boolean(undoMember)}
                    undoProcessing={undoProcessing}
                    onUndo={undoDeactivation}
                    onDismiss={() => {
                        setToast(null);
                        setUndoMember(null);
                    }}
                />
            </div>
        </AppLayout>
    );
}
