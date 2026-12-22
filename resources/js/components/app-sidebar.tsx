import { NavUser } from '@/components/nav-user';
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
    Menu,
    MessageCircle,
    MessageCircleQuestion,
    Newspaper,
    ScrollText,
    Settings,
    Tags,
    UserSquare,
    Users,
    X,
} from 'lucide-react';
import { useState } from 'react';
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
                { title: 'Conversations', url: '/conversations', icon: MessageCircle },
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
                { title: 'FAQ management', url: '/newsroom/faq', icon: MessageCircleQuestion },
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
                { title: 'Conversations', url: '/conversations', icon: MessageCircle },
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
                { title: 'FAQ management', url: '/newsroom/faq', icon: MessageCircleQuestion },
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
                { title: 'Conversations', url: '/conversations', icon: MessageCircle },
                { title: 'Notifications', url: '/notifications', icon: Bell },
            ],
        },
        { title: 'Media management', items: [{ title: 'Media library', url: '/media', icon: Image }] },
    ],
    editorial_board: [
        { title: 'Overview', items: [{ title: 'My sections', url: '/category', icon: LayoutGrid }] },
        {
            title: 'Editorial workflow',
            items: [
                { title: 'Articles', url: '/articles', icon: Newspaper },
                { title: 'Assignments', url: '/assignments', icon: ClipboardList },
                { title: 'Editorial calendar', url: '/calendar', icon: CalendarDays },
                { title: 'Reports', url: '/reports', icon: BarChart3 },
                { title: 'Conversations', url: '/conversations', icon: MessageCircle },
                { title: 'Notifications', url: '/notifications', icon: Bell },
            ],
        },
        { title: 'Media management', items: [{ title: 'Media library', url: '/media', icon: Image }] },
    ],
};

export function AppSidebar() {
    const page = usePage<SharedData>();
    const { auth, unread = 0, chat_unread = 0 } = page.props;
    const [mobileOpen, setMobileOpen] = useState(false);
    const currentPath = page.url.split('?')[0];
    const user = auth.user;

    if (!user) {
        throw new Error('AppSidebar requires an authenticated user.');
    }

    const groups = (user.role && navByRole[user.role]) || [];
    const home = groups[0]?.items[0]?.url ?? '/dashboard';
    const groupsWithUnread = groups.map((group) => ({
        ...group,
        items: group.items.map((item) => {
            if (item.url === '/notifications' && unread) return { ...item, title: `Notifications (${unread})` };
            if (item.url === '/conversations' && chat_unread) return { ...item, title: `Conversations (${chat_unread})` };
            return item;
        }),
    }));

    const renderNavigation = (closeAfterNavigation = false) => (
        <nav aria-label="Primary navigation" className="space-y-4">
            {groupsWithUnread.map((group) => (
                <section key={group.title} aria-label={group.title}>
                    <h2 className="text-sidebar-foreground/60 px-3 pb-1 text-[0.65rem] font-semibold tracking-[0.16em] uppercase">{group.title}</h2>
                    <ul className="space-y-1">
                        {group.items.map((item) => {
                            const isActive = currentPath === item.url || (item.url !== '/admin' && currentPath.startsWith(`${item.url}/`));
                            const Icon = item.icon;

                            return (
                                <li key={item.url}>
                                    <Link
                                        href={item.url}
                                        prefetch
                                        aria-current={isActive ? 'page' : undefined}
                                        onClick={closeAfterNavigation ? () => setMobileOpen(false) : undefined}
                                        className={`focus-visible:outline-sidebar-ring flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                                            isActive
                                                ? 'bg-sidebar-primary text-sidebar-primary-foreground font-semibold'
                                                : 'text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                                        }`}
                                    >
                                        {Icon && <Icon aria-hidden="true" className="size-4 shrink-0" />}
                                        <span className="min-w-0 flex-1 truncate">{item.title}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </nav>
    );

    return (
        <>
            <aside className="border-sidebar-border bg-sidebar text-sidebar-foreground hidden h-dvh w-[16.5rem] shrink-0 flex-col border-r sm:sticky sm:top-0 sm:flex">
                <div className="border-sidebar-border shrink-0 border-b p-3">
                    <Link
                        href={home}
                        prefetch
                        aria-label="Los Sueños Buscador de la verdad"
                        className="flex min-h-12 items-center gap-2 rounded-xl px-2"
                    >
                        <AppLogo />
                    </Link>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-4">{renderNavigation()}</div>
                <div className="border-sidebar-border shrink-0 border-t p-2">
                    <NavUser user={user} />
                </div>
            </aside>

            <div className="border-sidebar-border bg-sidebar text-sidebar-foreground relative z-30 w-full shrink-0 border-b sm:hidden">
                <div className="flex h-[4.25rem] items-center justify-between gap-3 px-3">
                    <Link
                        href={home}
                        prefetch
                        aria-label="Los Sueños Buscador de la verdad"
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1"
                    >
                        <AppLogo />
                    </Link>
                    <button
                        type="button"
                        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-primary-navigation"
                        onClick={() => setMobileOpen((open) => !open)}
                        className="border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-sidebar-ring inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
                    </button>
                </div>
                <div
                    id="mobile-primary-navigation"
                    hidden={!mobileOpen}
                    className="border-sidebar-border max-h-[70dvh] overflow-y-auto overscroll-contain border-t px-2 py-4"
                >
                    {renderNavigation(true)}
                    <div className="border-sidebar-border mt-4 border-t pt-3">
                        <NavUser user={user} />
                    </div>
                </div>
            </div>
        </>
    );
}
