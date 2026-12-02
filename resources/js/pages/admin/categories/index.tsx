import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import RemoveAction from '@/components/remove-action';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';

type Row = {
    id: number;
    name: string;
    slug: string;
    sort_order: number;
    is_active: boolean;
    show_in_nav: boolean;
    articles_count: number;
    can_remove: boolean;
};

export default function Index({ categories }: { categories: Row[] }) {
    const { errors } = usePage<SharedData & { errors: Record<string, string> }>().props;

    return (
        <AppLayout breadcrumbs={[{ title: 'Sections', href: '/admin/categories' }]}>
            <Head title="Sections" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Editorial structure</p>
                        <h1 className="mt-1">Sections</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Organize stories into sections and control how they appear on the public site.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/categories/create">New section</Link>
                    </Button>
                </div>
                <Flash />
                <InputError message={errors.category} role="alert" />
                <div className="overflow-x-auto">
                    <div className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
                        <table className="w-full min-w-[760px] text-sm">
                            <thead className="bg-muted/60 text-muted-foreground text-xs tracking-wide uppercase">
                                <tr>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Order
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Name
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Address
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Articles
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Status
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-center font-semibold">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-border divide-y">
                                {categories.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                            No sections yet. Create one to organize stories.
                                        </td>
                                    </tr>
                                ) : (
                                    categories.map((c) => (
                                        <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3 text-center tabular-nums">{c.sort_order}</td>
                                            <td className="px-4 py-3 text-center font-medium">{c.name}</td>
                                            <td className="text-muted-foreground px-4 py-3 text-center">/{c.slug}</td>
                                            <td className="px-4 py-3 text-center">
                                                <span className="bg-muted inline-flex min-w-8 justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums">
                                                    {c.articles_count}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${c.is_active ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'}`}
                                                >
                                                    {c.is_active ? (c.show_in_nav ? 'Active · in menu' : 'Active · hidden') : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="flex flex-wrap items-center justify-center gap-2">
                                                    <Button asChild size="sm" variant="outline">
                                                        <Link href={`/admin/categories/${c.id}/edit`}>Edit</Link>
                                                    </Button>
                                                    <ArchiveAction
                                                        href={route('admin.categories.archive', c.id)}
                                                        archived={!c.is_active}
                                                        noun={`section "${c.name}"`}
                                                        archiveLabel="Deactivate"
                                                        restoreLabel="Reactivate"
                                                        confirmMessage={`Deactivate "${c.name}"? Its stories will be hidden from the public site until reactivated.`}
                                                    />
                                                    <RemoveAction
                                                        href={route('admin.categories.destroy', c.id)}
                                                        noun={`section "${c.name}"`}
                                                        disabled={!c.can_remove}
                                                        disabledReason="Sections with articles or assignments cannot be removed."
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
