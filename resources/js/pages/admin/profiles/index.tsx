import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type Row = {
    id: number;
    name: string;
    position: string;
    category: string | null;
    is_public: boolean;
    archived: boolean;
    sort_order: number;
    photo_url: string | null;
    photo_alt: string | null;
};

export default function Index({ profiles }: { profiles: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Editorial board', href: '/admin/profiles' }]}>
            <Head title="Editorial board" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--people flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">People & bylines</p>
                        <h1 className="mt-1">Editorial board</h1>
                        <p className="text-muted-foreground mt-2 text-sm">Manage public staff profiles, positions, and section assignments.</p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/profiles/create">New profile</Link>
                    </Button>
                </div>
                <Flash />
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {profiles.map((p) => (
                        <li key={p.id} className="border-border/80 bg-card flex flex-col gap-4 rounded-2xl border p-4 shadow-sm">
                            <div className="flex items-center gap-3">
                                {p.photo_url ? (
                                    <img
                                        src={p.photo_url}
                                        alt={p.photo_alt ?? ''}
                                        className="ring-border size-14 !rounded-full object-cover ring-2"
                                        loading="lazy"
                                    />
                                ) : (
                                    <span className="bg-primary/10 text-primary font-display flex size-14 items-center justify-center rounded-full text-xl font-semibold">
                                        {p.name.trim().charAt(0).toUpperCase()}
                                    </span>
                                )}
                                <span className="min-w-0">
                                    <span className="block truncate font-semibold">{p.name}</span>
                                    <span className="text-muted-foreground mt-0.5 block text-sm">{p.position}</span>
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs font-semibold">
                                    {p.category ?? 'Unassigned'}
                                </span>
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${!p.is_public ? 'bg-muted text-muted-foreground' : p.archived ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'}`}
                                >
                                    {!p.is_public ? 'Hidden' : p.archived ? 'Former member' : 'Public'}
                                </span>
                                <span className="text-muted-foreground text-xs">Display order {p.sort_order}</span>
                            </div>
                            <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                                <Link href={`/admin/profiles/${p.id}/edit`} className="text-primary text-sm font-semibold hover:underline">
                                    Edit profile
                                </Link>
                                <ArchiveAction href={route('admin.profiles.archive', p.id)} archived={p.archived} noun={`profile for ${p.name}`} />
                            </div>
                        </li>
                    ))}
                    {profiles.length === 0 && (
                        <li className="text-muted-foreground border-border/80 bg-card col-span-full rounded-2xl border px-6 py-10 text-center text-sm">
                            No profiles yet. Add a profile to introduce your editorial team.
                        </li>
                    )}
                </ul>
            </div>
        </AppLayout>
    );
}
