import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
    contentClassName,
}: {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    contentClassName?: string;
}) {
    return (
        <div className="workspace-app">
            <AppShell variant="sidebar">
                <AppSidebar />
                <AppContent variant="sidebar" className={contentClassName}>
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                    {children}
                </AppContent>
            </AppShell>
        </div>
    );
}
