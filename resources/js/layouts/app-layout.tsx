import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { type BreadcrumbItem } from '@/types';

interface AppLayoutProps {
    children: React.ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    contentClassName?: string;
}

export default ({ children, breadcrumbs, contentClassName }: AppLayoutProps) => (
    <AppLayoutTemplate breadcrumbs={breadcrumbs} contentClassName={contentClassName}>
        {children}
    </AppLayoutTemplate>
);
