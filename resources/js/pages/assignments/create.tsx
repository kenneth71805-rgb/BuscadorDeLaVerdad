import AssignmentForm from '@/components/assignment-form';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { ClipboardList } from 'lucide-react';

type Props = { categories: { id: number; name: string }[]; staff: { id: number; name: string; role: string }[] };

export default function Create({ categories, staff }: Props) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Assignments', href: '/assignments' },
                { title: 'New', href: '/assignments/create' },
            ]}
        >
            <Head title="New assignment" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Planning & coverage"
                    title="New assignment"
                    description="Set a clear owner, section, and deadline so the story keeps moving."
                    icon={ClipboardList}
                />
                <AssignmentForm categories={categories} staff={staff} />
            </div>
        </AppLayout>
    );
}
