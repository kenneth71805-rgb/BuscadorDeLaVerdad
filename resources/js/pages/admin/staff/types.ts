export type StaffRole = 'admin' | 'editor_in_chief' | 'category_head' | 'editorial_board';
export type StaffRoleFilter = 'all' | StaffRole;
export type StaffRoleOption = { value: StaffRole; label: string };
export type StaffStatus = 'all' | 'active' | 'inactive';
export type StaffSort = 'name' | 'role' | 'status' | 'created_at';
export type SortDirection = 'asc' | 'desc';

export type StaffFilters = {
    q: string;
    role: StaffRoleFilter;
    status: StaffStatus;
    category_id: string;
    sort: StaffSort;
    direction: SortDirection;
};

export type StaffMember = {
    id: number;
    name: string;
    email: string;
    role: StaffRole;
    role_label: string;
    position: string | null;
    is_active: boolean;
    categories: string[];
    created_at: string | null;
    deactivate_blocked_reason: 'self' | 'last_admin' | null;
};

export type StaffPageLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type StaffPage = {
    data: StaffMember[];
    links: StaffPageLink[];
    total: number;
    from: number | null;
    to: number | null;
    current_page: number;
    last_page: number;
};

export type StaffSummary = {
    total: number;
    active: number;
    inactive: number;
    admins: number;
};

export type StaffCategory = {
    id: number;
    name: string;
};
