import IssueForm from '@/components/issue-form';
import { PickerMedia } from '@/components/media-picker';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';

export default function Create({ media }: { media: PickerMedia[] }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Issues', href: '/newsroom/issues' },
                { title: 'New', href: '/newsroom/issues/create' },
            ]}
        >
            <Head title="New issue" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="The archive"
                    title="New publication issue"
                    description="Add an edition, publication date, and optional cover for the issue archive."
                    icon={BookOpen}
                />
                <IssueForm media={media} />
            </div>
        </AppLayout>
    );
}
