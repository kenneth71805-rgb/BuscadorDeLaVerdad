import StaffForm from '@/components/staff-form';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Staff accounts', href: '/admin/staff' },
    { title: 'New account', href: '/admin/staff/create' },
];

export default function Create({ roles, categories }: { roles: { value: string; label: string }[]; categories: { id: number; name: string }[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New staff account" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Access & permissions"
                    title="New staff account"
                    description="Create a newsroom login and set the right role and section access."
                    icon={UserPlus}
                />
                <StaffForm roles={roles} categories={categories} />
            </div>
        </AppLayout>
    );
}
