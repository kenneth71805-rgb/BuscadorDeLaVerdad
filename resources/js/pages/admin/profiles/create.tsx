import ProfileForm from '@/components/profile-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';

export default function Create({ categories }: { categories: { id: number; name: string }[] }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Editorial board', href: '/admin/profiles' },
                { title: 'New', href: '/admin/profiles/create' },
            ]}
        >
            <Head title="New profile" />
            <div className="space-y-5 p-4 sm:p-6">
                <div className="workspace-page-header workspace-page-header--people flex items-start gap-3">
                    <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                        <UserPlus className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Editorial board</p>
                        <h1 className="mt-1">Create a profile</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Add a team member and prepare their public profile.</p>
                    </div>
                </div>
                <ProfileForm categories={categories} />
            </div>
        </AppLayout>
    );
}
