import CategoryForm from '@/components/category-form';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Folder } from 'lucide-react';

export default function Create() {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Sections', href: '/admin/categories' },
                { title: 'New', href: '/admin/categories/create' },
            ]}
        >
            <Head title="New section" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Editorial structure"
                    title="New section"
                    description="Create a section for organizing stories and navigating the public site."
                    icon={Folder}
                />
                <CategoryForm />
            </div>
        </AppLayout>
    );
}
