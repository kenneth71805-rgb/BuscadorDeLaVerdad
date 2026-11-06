import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { Head, Link } from '@inertiajs/react';

type Row = { id: number; name: string; slug: string; sort_order: number; is_active: boolean; show_in_nav: boolean; articles_count: number };

export default function Index({ categories }: { categories: Row[] }) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Categories', href: '/admin/categories' }]}>
            <Head title="Categories" />
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Editorial structure</p>
                        <h1 className="mt-1">Categories</h1>
                        <p className="text-muted-foreground mt-2 text-sm">
                            Organize stories into sections and control how they appear on the public site.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/categories/create">New category</Link>
                    </Button>
                </div>
                <Flash />
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs uppercase">
                            <tr>
                                <th className="py-2 pr-4">Order</th>
                                <th className="py-2 pr-4">Name</th>
                                <th className="py-2 pr-4">Address</th>
                                <th className="py-2 pr-4">Articles</th>
                                <th className="py-2 pr-4">Status</th>
                                <th className="py-2" />
                            </tr>
                        </thead>
                        <tbody>
                            {categories.map((c) => (
                                <tr key={c.id} className="border-b">
                                    <td className="py-2 pr-4">{c.sort_order}</td>
                                    <td className="py-2 pr-4 font-medium">{c.name}</td>
                                    <td className="py-2 pr-4">/{c.slug}</td>
                                    <td className="py-2 pr-4">
                                        <span className="bg-muted rounded-full px-2.5 py-1 text-xs font-semibold">{c.articles_count}</span>
                                    </td>
                                    <td className="py-2 pr-4">
                                        <span
                                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${c.is_active ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-muted text-muted-foreground'}`}
                                        >
                                            {c.is_active ? (c.show_in_nav ? 'Active · in menu' : 'Active · hidden') : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="py-2 text-right">
                                        <Link href={`/admin/categories/${c.id}/edit`} className="underline">
                                            Edit
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
