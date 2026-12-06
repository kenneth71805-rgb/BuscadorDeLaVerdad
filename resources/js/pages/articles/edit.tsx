import ArticleForm, { type ArticleDraft } from '@/components/article-form';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { statusLabels } from '@/lib/status';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CircleAlert, FilePenLine } from 'lucide-react';

export default function Edit({
    article,
    categories,
    leadPhoto,
    hasLeadPhoto,
}: {
    article: ArticleDraft;
    categories: { id: number; name: string }[];
    leadPhoto: { url: string; alt: string; credit_attribution: string | null } | null;
    hasLeadPhoto: boolean;
}) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Articles', href: '/articles' },
        { title: 'Edit', href: `/articles/${article.id}/edit` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit: ${article.title}`} />
            <div className="mx-auto grid w-full max-w-7xl gap-6 p-4 sm:p-6">
                <header className="bg-primary text-primary-foreground relative isolate overflow-hidden rounded-[1.75rem] shadow-[0_24px_60px_-36px_color-mix(in_srgb,var(--primary)_70%,transparent)]">
                    <div aria-hidden="true" className="border-primary-foreground/10 absolute -top-28 -right-20 size-80 rounded-full border" />
                    <div aria-hidden="true" className="border-primary-foreground/10 absolute -top-16 -right-8 size-56 rounded-full border" />
                    <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                        <div className="grid gap-5">
                            <p className="text-primary-foreground/75 flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
                                <span className="border-primary-foreground/20 bg-primary-foreground/10 font-display flex size-8 items-center justify-center rounded-lg border text-sm">
                                    LS
                                </span>
                                Los Sueños <span aria-hidden="true">/</span> Editorial desk
                            </p>
                            <div className="grid gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-primary-foreground/65 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] uppercase">
                                        <FilePenLine className="size-3.5" aria-hidden="true" />
                                        Story editor
                                    </span>
                                    <span className="border-primary-foreground/20 bg-primary-foreground/10 rounded-full border px-2.5 py-1 text-xs font-medium">
                                        {statusLabels[article.status ?? ''] ?? article.status ?? 'Article'}
                                    </span>
                                </div>
                                <div>
                                    <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">Refine the story</h1>
                                </div>
                                <p className="text-primary-foreground max-w-3xl text-sm leading-relaxed sm:text-base">{article.title}</p>
                            </div>
                            {article.status === 'published' && (
                                <p className="border-primary-foreground/15 text-primary-foreground/90 flex max-w-2xl items-start gap-2 rounded-xl border bg-black/10 px-3.5 py-3 text-sm leading-relaxed">
                                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                    This story is live. Saving changes updates the published article immediately.
                                </p>
                            )}
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20 hover:text-primary-foreground w-fit"
                        >
                            <Link href={`/articles/${article.id}`}>
                                <ArrowLeft aria-hidden="true" />
                                Back to story
                            </Link>
                        </Button>
                    </div>
                </header>
                <ArticleForm article={article} categories={categories} leadPhoto={leadPhoto} hasLeadPhoto={hasLeadPhoto} />
            </div>
        </AppLayout>
    );
}
