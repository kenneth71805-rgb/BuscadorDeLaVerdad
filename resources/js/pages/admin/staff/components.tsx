import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { formatStaffDateTime, formatStaffRelativeTime, getStaffAvatarPalette, getStaffInitials } from '@/lib/staff-display';
import { Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDown,
    ArrowDownUp,
    ArrowUp,
    Check,
    ChevronLeft,
    ChevronRight,
    Ellipsis,
    LoaderCircle,
    LockKeyhole,
    Pencil,
    Search,
    ShieldCheck,
    Users,
    X,
} from 'lucide-react';
import { useMemo, useState, type FormEventHandler } from 'react';
import { getNextStaffSort } from './helpers';
import type {
    SortDirection,
    StaffCategory,
    StaffFilters,
    StaffMember,
    StaffPage,
    StaffRole,
    StaffRoleFilter,
    StaffRoleOption,
    StaffSort,
    StaffStatus,
    StaffSummary,
} from './types';

const roleStyles: Record<StaffRole, string> = {
    admin: 'bg-primary text-primary-foreground',
    editor_in_chief: 'bg-brass/15 text-brass-text',
    category_head: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    editorial_board: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
};

function RoleBadge({ role, label }: { role: StaffRole; label: string }) {
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${roleStyles[role]}`}>
            <ShieldCheck aria-hidden="true" className="size-3.5" />
            {label}
        </span>
    );
}

function StatusBadge({ active }: { active: boolean }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                active ? 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'
            }`}
        >
            {active ? <Check aria-hidden="true" className="size-3.5" /> : <LockKeyhole aria-hidden="true" className="size-3.5" />}
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}

function StaffAvatar({ member }: { member: StaffMember }) {
    return (
        <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ring-black/5 ${getStaffAvatarPalette(member.id, member.email)}`}
        >
            {getStaffInitials(member.name)}
        </span>
    );
}

function SectionChips({ member }: { member: StaffMember }) {
    if (member.categories.length === 0) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-muted-foreground text-sm">No sections assigned</span>
                {(member.role === 'category_head' || member.role === 'editorial_board') && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span aria-label="Section required" tabIndex={0} className="text-amber-800 dark:text-amber-300">
                                <AlertTriangle aria-hidden="true" className="size-4" />
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>Section required: this Section Head has no assigned section.</TooltipContent>
                    </Tooltip>
                )}
            </div>
        );
    }

    const visibleCategories = member.categories.slice(0, 2);
    const remainingCategories = member.categories.slice(2);

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            {visibleCategories.map((category) => (
                <span
                    key={category}
                    className="bg-secondary text-secondary-foreground inline-flex max-w-full truncate rounded-full px-2.5 py-1 text-xs font-medium"
                >
                    {category}
                </span>
            ))}
            {remainingCategories.length > 0 && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            type="button"
                            aria-label={`${remainingCategories.length} additional sections: ${remainingCategories.join(', ')}`}
                            className="bg-muted text-foreground focus-visible:ring-ring rounded-full px-2.5 py-1 text-xs font-semibold focus-visible:ring-2 focus-visible:outline-hidden"
                        >
                            +{remainingCategories.length}
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>{remainingCategories.join(', ')}</TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}

function DeactivateStaffDialog({
    member,
    open,
    processing,
    onOpenChange,
    onConfirm,
}: {
    member: StaffMember;
    open: boolean;
    processing: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Deactivate {member.name}?</DialogTitle>
                    <DialogDescription>
                        {member.name} will lose access to newsroom pages. Their section assignments remain and can be restored if the account is
                        reactivated.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="ghost" disabled={processing} onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="button" variant="destructive" disabled={processing} onClick={onConfirm}>
                        {processing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                        Deactivate account
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function StaffRowActions({
    member,
    onStatusChange,
    onError,
}: {
    member: StaffMember;
    onStatusChange: (member: StaffMember, active: boolean) => void;
    onError: (message: string) => void;
}) {
    const [processing, setProcessing] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const blockedReason =
        member.deactivate_blocked_reason === 'self'
            ? 'You cannot deactivate your own account.'
            : member.deactivate_blocked_reason === 'last_admin'
              ? 'You cannot deactivate the last active Admin account.'
              : null;

    function updateStatus(active: boolean) {
        if (processing) {
            return;
        }

        setProcessing(true);
        router.patch(
            route('admin.staff.archive', member.id),
            { archived: !active },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDialogOpen(false);
                    onStatusChange(member, active);
                },
                onError: () => {
                    onError(`Could not ${active ? 'reactivate' : 'deactivate'} ${member.name}. Please try again.`);
                },
                onFinish: () => setProcessing(false),
            },
        );
    }

    return (
        <>
            <div className="flex items-center justify-end gap-1.5">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button asChild size="sm" variant="ghost" disabled={processing}>
                            <Link
                                href={route('admin.staff.edit', member.id)}
                                aria-label={`Edit ${member.name}, ${member.email}`}
                                title={`Edit ${member.name}, ${member.email}`}
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                <span className="hidden sm:inline">Edit</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        Edit {member.name}, {member.email}
                    </TooltipContent>
                </Tooltip>
                <Tooltip>
                    <DropdownMenu>
                        <TooltipTrigger asChild>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="ghost"
                                    disabled={processing}
                                    aria-label={`More account actions for ${member.name}`}
                                    title={blockedReason ?? `More account actions for ${member.name}`}
                                >
                                    {processing ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <Ellipsis aria-hidden="true" />}
                                </Button>
                            </DropdownMenuTrigger>
                        </TooltipTrigger>
                        <TooltipContent>{blockedReason ?? `More account actions for ${member.name}`}</TooltipContent>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={route('admin.staff.edit', member.id)}>
                                    <Pencil aria-hidden="true" />
                                    Edit account
                                </Link>
                            </DropdownMenuItem>
                            {member.is_active ? (
                                <DropdownMenuItem
                                    disabled={Boolean(blockedReason) || processing}
                                    onSelect={() => setDialogOpen(true)}
                                    title={blockedReason ?? undefined}
                                    className="text-destructive focus:text-destructive"
                                >
                                    <LockKeyhole aria-hidden="true" />
                                    {blockedReason ?? 'Deactivate account'}
                                </DropdownMenuItem>
                            ) : (
                                <DropdownMenuItem disabled={processing} onSelect={() => updateStatus(true)}>
                                    <Check aria-hidden="true" />
                                    Reactivate account
                                </DropdownMenuItem>
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </Tooltip>
            </div>
            <DeactivateStaffDialog
                member={member}
                open={dialogOpen}
                processing={processing}
                onOpenChange={setDialogOpen}
                onConfirm={() => updateStatus(false)}
            />
        </>
    );
}

function SortableHeader({
    column,
    label,
    filters,
    onSort,
}: {
    column: StaffSort;
    label: string;
    filters: StaffFilters;
    onSort: (column: StaffSort, direction: SortDirection) => void;
}) {
    const active = filters.sort === column;
    const direction = active ? filters.direction : null;

    return (
        <th scope="col" aria-sort={direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none'} className="px-4 py-3">
            <button
                type="button"
                onClick={() => {
                    const nextSort = getNextStaffSort(filters.sort, filters.direction, column);
                    onSort(nextSort.sort, nextSort.direction);
                }}
                className="focus-visible:ring-ring inline-flex items-center gap-2 rounded font-bold focus-visible:ring-2 focus-visible:outline-hidden"
                aria-label={`Sort by ${label}${active ? (filters.direction === 'asc' ? ', currently ascending' : ', currently descending') : ''}`}
            >
                {label}
                {active ? (
                    direction === 'asc' ? (
                        <ArrowUp aria-hidden="true" className="size-4" />
                    ) : (
                        <ArrowDown aria-hidden="true" className="size-4" />
                    )
                ) : (
                    <ArrowDownUp aria-hidden="true" className="size-3.5 opacity-70" />
                )}
            </button>
        </th>
    );
}

export function StaffTable({
    staff,
    filters,
    timezone,
    onSort,
    onStatusChange,
    onActionError,
}: {
    staff: StaffMember[];
    filters: StaffFilters;
    timezone: string;
    onSort: (column: StaffSort, direction: SortDirection) => void;
    onStatusChange: (member: StaffMember, active: boolean) => void;
    onActionError: (message: string) => void;
}) {
    const now = new Date();

    return (
        <TooltipProvider>
            <div className="border-border/80 bg-card w-full max-w-full min-w-0 overflow-x-auto rounded-2xl border shadow-sm">
                <table className="w-full table-fixed text-left text-sm" style={{ minWidth: 1100 }}>
                    <caption className="sr-only">Newsroom staff accounts, roles, section assignments, status, and creation dates</caption>
                    <colgroup>
                        <col className="w-[260px]" />
                        <col className="w-[160px]" />
                        <col className="w-[250px]" />
                        <col className="w-[130px]" />
                        <col className="w-[150px]" />
                        <col className="w-[150px]" />
                    </colgroup>
                    <thead className="bg-primary text-primary-foreground text-xs tracking-wide uppercase">
                        <tr>
                            <SortableHeader column="name" label="Name" filters={filters} onSort={onSort} />
                            <SortableHeader column="role" label="Role" filters={filters} onSort={onSort} />
                            <th scope="col" className="px-4 py-3 font-bold">
                                Sections
                            </th>
                            <SortableHeader column="status" label="Status" filters={filters} onSort={onSort} />
                            <SortableHeader column="created_at" label="Created" filters={filters} onSort={onSort} />
                            <th scope="col" className="px-4 py-3 text-right font-bold">
                                <span className="sr-only">Actions</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-border/80 divide-y">
                        {staff.map((member) => (
                            <tr
                                key={member.id}
                                className={`hover:bg-accent/40 focus-within:bg-accent/40 motion-safe:transition-colors motion-safe:duration-150 ${
                                    member.is_active ? '' : 'bg-muted/45 text-muted-foreground'
                                }`}
                            >
                                <th scope="row" className="px-4 py-3 font-normal">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <StaffAvatar member={member} />
                                        <div className="min-w-0">
                                            <p className="text-foreground truncate font-semibold">{member.name}</p>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <p
                                                        className="text-muted-foreground max-w-full truncate text-xs"
                                                        aria-label={member.email}
                                                        tabIndex={0}
                                                    >
                                                        {member.email}
                                                    </p>
                                                </TooltipTrigger>
                                                <TooltipContent>{member.email}</TooltipContent>
                                            </Tooltip>
                                        </div>
                                    </div>
                                </th>
                                <td className="px-4 py-3">
                                    <RoleBadge role={member.role} label={member.role_label} />
                                </td>
                                <td className="px-4 py-3">
                                    <SectionChips member={member} />
                                </td>
                                <td className="px-4 py-3">
                                    <StatusBadge active={member.is_active} />
                                </td>
                                <td className="px-4 py-3">
                                    {member.created_at ? (
                                        <time
                                            dateTime={member.created_at}
                                            title={formatStaffDateTime(member.created_at, timezone)}
                                            className="text-muted-foreground text-xs whitespace-nowrap"
                                        >
                                            {formatStaffRelativeTime(member.created_at, now)}
                                        </time>
                                    ) : (
                                        <span className="text-muted-foreground text-xs">Unknown</span>
                                    )}
                                </td>
                                <td className="px-3 py-3 text-right">
                                    <StaffRowActions member={member} onStatusChange={onStatusChange} onError={onActionError} />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </TooltipProvider>
    );
}

export function StaffStats({ summary, onSelect }: { summary: StaffSummary; onSelect: (stat: 'total' | 'active' | 'inactive' | 'admins') => void }) {
    const items = [
        { key: 'total' as const, label: 'Total', value: summary.total },
        { key: 'active' as const, label: 'Active', value: summary.active },
        { key: 'inactive' as const, label: 'Inactive', value: summary.inactive },
        { key: 'admins' as const, label: 'Admins', value: summary.admins },
    ];

    return (
        <section aria-label="Staff account summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => (
                <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelect(item.key)}
                    className="border-border/80 bg-card hover:bg-accent/40 focus-visible:ring-ring rounded-xl border px-4 py-3 text-left shadow-sm focus-visible:ring-2 focus-visible:outline-hidden motion-safe:transition-colors motion-safe:duration-150"
                >
                    <span className="text-muted-foreground block text-xs font-semibold">{item.label}</span>
                    <span className="font-display mt-1 block text-2xl font-semibold tabular-nums">{item.value}</span>
                </button>
            ))}
        </section>
    );
}

const statusFilterOptions: { value: StaffStatus; label: string }[] = [
    { value: 'all', label: 'All statuses' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
];

export function StaffToolbar({
    filters,
    categories,
    roles,
    search,
    onSearchChange,
    onFilterChange,
    onRemoveFilter,
    onClearAll,
}: {
    filters: StaffFilters;
    categories: StaffCategory[];
    roles: StaffRoleOption[];
    search: string;
    onSearchChange: (value: string) => void;
    onFilterChange: (changes: Partial<StaffFilters>) => void;
    onRemoveFilter: (filter: keyof StaffFilters) => void;
    onClearAll: () => void;
}) {
    const activeFilters = useMemo(() => {
        const chips: { key: keyof StaffFilters; label: string }[] = [];

        if (filters.q) {
            chips.push({ key: 'q', label: `Search: ${filters.q}` });
        }
        if (filters.role !== 'all') {
            const selectedRole = roles.find((role) => role.value === filters.role);
            chips.push({ key: 'role', label: selectedRole?.label ?? 'Selected role' });
        }
        if (filters.status !== 'all') {
            chips.push({ key: 'status', label: filters.status === 'active' ? 'Active accounts' : 'Inactive accounts' });
        }
        if (filters.category_id) {
            const selectedCategory = categories.find((category) => String(category.id) === filters.category_id);
            chips.push({ key: 'category_id', label: selectedCategory?.name ?? 'Selected section' });
        }
        if (filters.sort !== 'name' || filters.direction !== 'asc') {
            const label = filters.sort === 'created_at' ? 'Created' : filters.sort[0].toUpperCase() + filters.sort.slice(1);
            chips.push({ key: 'sort', label: `Sort: ${label} ${filters.direction === 'asc' ? 'ascending' : 'descending'}` });
        }

        return chips;
    }, [categories, filters, roles]);

    const roleFilterOptions: { value: StaffRoleFilter; label: string }[] = [{ value: 'all', label: 'All roles' }, ...roles];
    const onSubmit: FormEventHandler<HTMLFormElement> = (event) => event.preventDefault();

    return (
        <section
            aria-label="Search and filter staff accounts"
            className="border-border/80 bg-card flex flex-col gap-3 rounded-2xl border p-4 shadow-sm"
        >
            <form onSubmit={onSubmit} className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,2fr)_repeat(3,minmax(9rem,1fr))]">
                <div className="grid min-w-0 gap-1">
                    <label htmlFor="staff-search" className="text-muted-foreground text-xs font-semibold">
                        Search name or email
                    </label>
                    <div className="relative">
                        <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                        <Input
                            id="staff-search"
                            type="text"
                            value={search}
                            onChange={(event) => onSearchChange(event.target.value)}
                            placeholder="Search staff accounts"
                            className="h-10 pr-10 pl-9"
                        />
                        {search && (
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label="Clear staff search"
                                onClick={() => onSearchChange('')}
                                className="absolute top-1/2 right-1 size-8 -translate-y-1/2"
                            >
                                <X aria-hidden="true" />
                            </Button>
                        )}
                    </div>
                </div>
                <label htmlFor="staff-role" className="grid min-w-0 gap-1">
                    <span className="text-muted-foreground text-xs font-semibold">Role</span>
                    <select
                        id="staff-role"
                        value={filters.role}
                        onChange={(event) => {
                            const selected = roleFilterOptions.find((option) => option.value === event.target.value);
                            if (selected) {
                                onFilterChange({ role: selected.value });
                            }
                        }}
                        className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                    >
                        {roleFilterOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
                <label htmlFor="staff-status" className="grid min-w-0 gap-1">
                    <span className="text-muted-foreground text-xs font-semibold">Status</span>
                    <select
                        id="staff-status"
                        value={filters.status}
                        onChange={(event) => {
                            const selected = statusFilterOptions.find((option) => option.value === event.target.value);
                            if (selected) {
                                onFilterChange({ status: selected.value });
                            }
                        }}
                        className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                    >
                        {statusFilterOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
                <label htmlFor="staff-section" className="grid min-w-0 gap-1">
                    <span className="text-muted-foreground text-xs font-semibold">Section</span>
                    <select
                        id="staff-section"
                        value={filters.category_id}
                        onChange={(event) => onFilterChange({ category_id: event.target.value })}
                        className="border-input bg-background focus-visible:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-hidden"
                    >
                        <option value="">All sections</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </label>
            </form>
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
                                <X aria-hidden="true" className="size-3" />
                            </button>
                        </span>
                    ))}
                    <Button type="button" size="sm" variant="ghost" onClick={onClearAll}>
                        Clear all
                    </Button>
                </div>
            )}
        </section>
    );
}

export function StaffEmptyState({ noStaff, onClearFilters }: { noStaff: boolean; onClearFilters: () => void }) {
    return (
        <div className="border-border/80 bg-card rounded-2xl border px-6 py-10 text-center shadow-sm">
            <span className="bg-primary/10 text-primary mx-auto flex size-12 items-center justify-center rounded-2xl">
                <Users aria-hidden="true" className="size-5" />
            </span>
            <h2 className="font-display mt-3 text-xl font-semibold">{noStaff ? 'No staff yet' : 'No matching accounts'}</h2>
            <p className="text-muted-foreground mx-auto mt-1 max-w-lg text-sm">
                {noStaff ? 'Add an account to give newsroom staff secure access.' : 'Try a different search or clear the selected filters.'}
            </p>
            <div className="mt-4">
                {noStaff ? (
                    <Button asChild>
                        <Link href="/admin/staff/create">Add staff account</Link>
                    </Button>
                ) : (
                    <Button type="button" variant="outline" onClick={onClearFilters}>
                        Clear filters
                    </Button>
                )}
            </div>
        </div>
    );
}

export function StaffLoadingSkeleton() {
    return (
        <div role="status" aria-live="polite" aria-label="Loading staff accounts" className="border-border/80 bg-card rounded-2xl border p-4">
            <span className="sr-only">Loading staff accounts</span>
            <div className="space-y-4">
                {Array.from({ length: 6 }, (_, index) => (
                    <div key={index} aria-hidden="true" className="flex items-center gap-4">
                        <span className="bg-muted size-10 shrink-0 animate-pulse rounded-full" />
                        <span className="bg-muted h-4 w-44 animate-pulse rounded" />
                        <span className="bg-muted h-6 w-28 animate-pulse rounded-full" />
                        <span className="bg-muted h-4 flex-1 animate-pulse rounded" />
                    </div>
                ))}
            </div>
        </div>
    );
}

export function StaffLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="border-destructive/40 bg-destructive/5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
            <p className="text-foreground text-sm">{message}</p>
            <Button type="button" variant="outline" onClick={onRetry}>
                Retry
            </Button>
        </div>
    );
}

function pageLabel(label: string): string {
    return label.replace('&laquo;', '«').replace('&raquo;', '»');
}

function linkType(label: string): 'previous' | 'next' | 'page' | null {
    const normalized = pageLabel(label);
    if (normalized.includes('Previous') || normalized.includes('«')) {
        return 'previous';
    }
    if (normalized.includes('Next') || normalized.includes('»')) {
        return 'next';
    }
    return /^\d+$/.test(normalized) ? 'page' : null;
}

export function StaffPagination({ staff, onNavigate }: { staff: StaffPage; onNavigate: (url: string) => void }) {
    if (staff.last_page <= 1) {
        return null;
    }

    const pageLinks = staff.links.filter((link) => linkType(link.label) === 'page' && link.url !== null);
    const visibleLinks = pageLinks.filter((link) => {
        const page = Number(pageLabel(link.label));

        return page === 1 || page === staff.last_page || Math.abs(page - staff.current_page) <= 1;
    });
    const previousLink = staff.links.find((link) => linkType(link.label) === 'previous');
    const nextLink = staff.links.find((link) => linkType(link.label) === 'next');

    return (
        <nav aria-label="Staff account pages" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted-foreground text-sm" aria-live="polite">
                Showing {staff.from ?? 0}–{staff.to ?? 0} of {staff.total} staff accounts
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
                {previousLink?.url && (
                    <Button type="button" size="sm" variant="outline" aria-label="Previous page" onClick={() => onNavigate(previousLink.url!)}>
                        <ChevronLeft aria-hidden="true" />
                        Previous
                    </Button>
                )}
                {visibleLinks.map((link, index) => {
                    const page = Number(pageLabel(link.label));
                    const previousPage = index > 0 ? Number(pageLabel(visibleLinks[index - 1].label)) : null;

                    return (
                        <span key={link.label} className="flex items-center gap-1.5">
                            {previousPage !== null && page - previousPage > 1 && (
                                <span aria-hidden="true" className="text-muted-foreground px-1">
                                    …
                                </span>
                            )}
                            <Button
                                type="button"
                                size="sm"
                                variant={link.active ? 'default' : 'outline'}
                                aria-label={`Page ${page}`}
                                aria-current={link.active ? 'page' : undefined}
                                onClick={() => link.url && onNavigate(link.url)}
                            >
                                {page}
                            </Button>
                        </span>
                    );
                })}
                {nextLink?.url && (
                    <Button type="button" size="sm" variant="outline" aria-label="Next page" onClick={() => onNavigate(nextLink.url!)}>
                        Next
                        <ChevronRight aria-hidden="true" />
                    </Button>
                )}
            </div>
        </nav>
    );
}

export function StaffToast({
    message,
    tone,
    canUndo,
    undoProcessing,
    onUndo,
    onDismiss,
}: {
    message: string | null;
    tone: 'success' | 'error';
    canUndo: boolean;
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
                aria-hidden="true"
                className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full ${
                    isError ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'
                }`}
            >
                {isError ? <AlertTriangle className="size-4" /> : <Check className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{message}</p>
                {!isError && canUndo && (
                    <Button type="button" variant="link" size="sm" disabled={undoProcessing} onClick={onUndo} className="mt-1 h-auto px-0 py-1">
                        {undoProcessing && <LoaderCircle aria-hidden="true" className="animate-spin" />}
                        Undo
                    </Button>
                )}
            </div>
            <Button type="button" size="icon" variant="ghost" aria-label="Dismiss message" onClick={onDismiss} className="size-8 shrink-0">
                <X aria-hidden="true" />
            </Button>
        </div>
    );
}
