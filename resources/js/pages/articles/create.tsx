import ArticleForm from '@/components/article-form';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { Newspaper } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Articles', href: '/articles' },
    { title: 'New article', href: '/articles/create' },
];

export default function Create({ categories }: { categories: { id: number; name: string }[] }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New article" />
            <div className="space-y-5 p-4 sm:p-6">
                <WorkspacePageHeading
                    eyebrow="Story desk"
                    title="New article"
                    description="Draft a story for your section and add a lead image if needed."
                    icon={Newspaper}
                />
                <ArticleForm categories={categories} />
            </div>
        </AppLayout>
    );
}
