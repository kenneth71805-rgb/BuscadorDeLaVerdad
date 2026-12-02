import EventForm from '@/components/event-form';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';

export default function Create({ categories }: { categories: { id: number; name: string }[] }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Events', href: '/newsroom/events' },
                { title: 'New', href: '/newsroom/events/create' },
            ]}
        >
            <Head title="New event" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Campus calendar"
                    title="New event"
                    description="Add a campus event and choose whether it appears on the public calendar."
                    icon={CalendarDays}
                />
                <EventForm categories={categories} />
            </div>
        </AppLayout>
    );
}
