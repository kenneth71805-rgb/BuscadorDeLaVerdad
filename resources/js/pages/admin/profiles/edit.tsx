import ProfileForm, { type ProfileData } from '@/components/profile-form';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Users } from 'lucide-react';

export default function Edit({ profile, categories }: { profile: ProfileData; categories: { id: number; name: string }[] }) {
    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Editorial board', href: '/admin/profiles' },
                { title: profile.name, href: `/admin/profiles/${profile.id}/edit` },
            ]}
        >
            <Head title={`Edit ${profile.name}`} />
            <div className="space-y-5 p-4 sm:p-6">
                <div className="workspace-page-header workspace-page-header--people flex items-start gap-3">
                    <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                        <Users className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Editorial board</p>
                        <h1 className="mt-1">Edit profile</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Update the details and publishing status for {profile.name}.</p>
                    </div>
                </div>
                <ProfileForm profile={profile} categories={categories} />
            </div>
        </AppLayout>
    );
}
