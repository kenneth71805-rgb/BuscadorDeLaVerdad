import { Breadcrumbs } from '@/components/breadcrumbs';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Bell, MessageCircle } from 'lucide-react';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { unread = 0, chat_unread = 0 } = usePage<SharedData>().props;

    return (
        <header className="workspace-header flex h-[4.25rem] shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6 lg:px-8">
            <Breadcrumbs breadcrumbs={breadcrumbs} />
            <div className="flex items-center gap-2">
                <Link
                    href="/conversations"
                    prefetch
                    aria-label={chat_unread > 0 ? `${chat_unread} unread conversation messages` : 'Conversations'}
                    title="Conversations"
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring border-border/70 bg-card hover:bg-accent relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <MessageCircle className="size-[1.05rem]" aria-hidden="true" />
                    {chat_unread > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex min-h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.6rem] leading-none font-bold">
                            {chat_unread > 99 ? '99+' : chat_unread}
                        </span>
                    )}
                </Link>
                <Link
                    href="/notifications"
                    prefetch
                    aria-label={unread > 0 ? `${unread} unread notifications` : 'Notifications'}
                    title="Notifications"
                    className="text-muted-foreground hover:text-primary focus-visible:ring-ring border-border/70 bg-card hover:bg-accent relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                    <Bell className="size-[1.05rem]" aria-hidden="true" />
                    {unread > 0 && (
                        <span className="bg-primary text-primary-foreground absolute -top-1 -right-1 flex min-h-4 min-w-4 items-center justify-center rounded-full px-1 text-[0.6rem] leading-none font-bold">
                            {unread > 99 ? '99+' : unread}
                        </span>
                    )}
                </Link>
            </div>
        </header>
    );
}
