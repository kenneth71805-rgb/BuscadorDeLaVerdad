import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BarChart3,
    Bell,
    BookOpen,
    CalendarDays,
    CalendarPlus,
    ClipboardList,
    Database,
    GalleryHorizontal,
    Image,
    Inbox,
    LayoutGrid,
    MessageCircleQuestion,
    Newspaper,
    ScrollText,
    Settings,
    Tags,
    UserSquare,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const navByRole: Record<string, NavGroup[]> = {
    admin: [
        { title: 'Overview', items: [{ title: 'Dashboard', url: '/admin', icon: LayoutGrid }] },
        {
            title: 'Editorial workflow',
            items: [
                { title: 'Articles', url: '/articles', icon: Newspaper },
                { title: 'Assignments', url: '/assignments', icon: ClipboardList },
                { title: 'Editorial calendar', url: '/calendar', icon: CalendarDays },
                { title: 'Reports', url: '/reports', icon: BarChart3 },
                { title: 'Notifications', url: '/notifications', icon: Bell },
                { title: 'Inbox', url: '/inbox', icon: Inbox },
            ],
        },
        {
            title: 'Media management',
            items: [
                { title: 'Media library', url: '/media', icon: Image },
                { title: 'Galleries', url: '/newsroom/galleries', icon: GalleryHorizontal },
                { title: 'Publications', url: '/newsroom/issues', icon: BookOpen },
                { title: 'Events', url: '/newsroom/events', icon: CalendarPlus },
            ],
        },
        {
            title: 'Management',
            items: [
                { title: 'User management', url: '/admin/staff', icon: Users },
                { title: 'Editorial board', url: '/admin/profiles', icon: UserSquare },
                { title: 'Categories', url: '/admin/categories', icon: Tags },
            ],
        },
        {
            title: 'System',
            items: [
                { title: 'Site settings', url: '/admin/settings', icon: Settings },
                { title: 'Help and support', url: '/newsroom/faq', icon: MessageCircleQuestion },
                { title: 'Audit logs', url: '/admin/audit', icon: ScrollText },
                { title: 'Backups', url: '/admin/backups', icon: Database },
            ],
        },
    ],
    editor_in_chief: [
        { title: 'Overview', items: [{ title: 'Editorial desk', url: '/editor', icon: LayoutGrid }] },
        {
            title: 'Editorial workflow',
            items: [
                { title: 'Articles', url: '/articles', icon: Newspaper },
                { title: 'Assignments', url: '/assignments', icon: ClipboardList },
                { title: 'Editorial calendar', url: '/calendar', icon: CalendarDays },
                { title: 'Reports', url: '/reports', icon: BarChart3 },
                { title: 'Notifications', url: '/notifications', icon: Bell },
                { title: 'Inbox', url: '/inbox', icon: Inbox },
            ],
        },
        {
            title: 'Media and publication',
            items: [
                { title: 'Media library', url: '/media', icon: Image },
                { title: 'Galleries', url: '/newsroom/galleries', icon: GalleryHorizontal },
                { title: 'Publications', url: '/newsroom/issues', icon: BookOpen },
                { title: 'Events', url: '/newsroom/events', icon: CalendarPlus },
                { title: 'Help and support', url: '/newsroom/faq', icon: MessageCircleQuestion },
            ],
        },
    ],
    category_head: [
        { title: 'Overview', items: [{ title: 'My sections', url: '/category', icon: LayoutGrid }] },
        {
            title: 'Editorial workflow',
            items: [
                { title: 'Articles', url: '/articles', icon: Newspaper },
                { title: 'Assignments', url: '/assignments', icon: ClipboardList },
                { title: 'Editorial calendar', url: '/calendar', icon: CalendarDays },
                { title: 'Reports', url: '/reports', icon: BarChart3 },
                { title: 'Notifications', url: '/notifications', icon: Bell },
            ],
        },
        { title: 'Media management', items: [{ title: 'Media library', url: '/media', icon: Image }] },
    ],
};

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const { unread } = usePage<SharedData>().props;
    const groups = (auth.user.role && navByRole[auth.user.role]) || [];
    const items = groups.flatMap((group) => group.items);
    const home = items[0]?.url ?? '/dashboard';
    const groupsWithUnread = groups.map((group) => ({
        ...group,
        items: group.items.map((item) => (item.url === '/notifications' && unread ? { ...item, title: `Notifications (${unread})` } : item)),
    }));

    return (
        <Sidebar collapsible="icon" variant="inset" className="border-sidebar-border/80">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain groups={groupsWithUnread} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
