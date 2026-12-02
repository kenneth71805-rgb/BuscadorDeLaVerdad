import GalleryForm from '@/components/gallery-form';
import { PickerMedia } from '@/components/media-picker';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Images } from 'lucide-react';

export default function Create({ media }: { media: PickerMedia[] }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Galleries', href: '/newsroom/galleries' },
                { title: 'New', href: '/newsroom/galleries/create' },
            ]}
        >
            <Head title="New gallery" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Visual journalism"
                    title="New photo gallery"
                    description="Create a collection from approved newsroom photos."
                    icon={Images}
                />
                <GalleryForm media={media} />
            </div>
        </AppLayout>
    );
}
