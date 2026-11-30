import PublicLayout, { NavCategory, formatDate } from '@/components/public-layout';
import { Head } from '@inertiajs/react';

type Props = {
    nav: NavCategory[];
    issue: {
        title: string;
        issue_date: string;
        description: string | null;
        cover: { url: string; alt: string } | null;
        download_url: string;
        edition_type: 'pdf' | 'image';
        image_url: string | null;
        size_mb: number;
    };
};

export default function Issue({ nav, issue }: Props) {
    return (
        <PublicLayout nav={nav}>
            <Head title={issue.title} />
            <div className={`grid gap-8 ${issue.cover ? 'md:grid-cols-3' : ''}`}>
                {issue.cover && (
                    <div>
                        <img src={issue.cover.url} alt={issue.cover.alt} className="w-full" />
                    </div>
                )}
                <div className={issue.cover ? 'md:col-span-2' : ''}>
                    <h1 className="font-display text-forest text-4xl font-semibold">{issue.title}</h1>
                    <p className="text-ink-soft mt-1 text-sm">{formatDate(issue.issue_date)}</p>
                    {issue.description && <p className="mt-4 max-w-[68ch] text-lg">{issue.description}</p>}
                    {issue.image_url && (
                        <div className="mt-8 rounded-xl border bg-white p-3 shadow-sm">
                            <img
                                src={issue.image_url}
                                alt={`${issue.title} edition`}
                                className="mx-auto max-h-[85vh] w-auto max-w-full object-contain"
                            />
                        </div>
                    )}
                    <a href={issue.download_url} className="bg-forest mt-6 inline-block px-5 py-2 text-white">
                        Download {issue.edition_type === 'pdf' ? 'PDF' : 'image'} ({issue.size_mb} MB)
                    </a>
                </div>
            </div>
        </PublicLayout>
    );
}
