import Flash from '@/components/flash';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link } from '@inertiajs/react';
import { Inbox, MessageSquareText } from 'lucide-react';

type Props = {
    items: {
        data: { id: number; name: string; type: string; status: string; created_at: string | null }[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    status: string | null;
};

const tabs: [string, string][] = [
    ['', 'All'],
    ['new', 'New'],
    ['read', 'Read'],
    ['resolved', 'Resolved'],
];
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Index({ items, status }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Inbox', href: '/inbox' }]}>
            <Head title="Inbox" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--inbox flex items-center gap-3">
                    <span className="bg-primary/8 text-primary flex size-11 items-center justify-center rounded-xl">
                        <Inbox className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Reader messages</p>
                        <h1 className="mt-1">Contact inbox</h1>
                    </div>
                </div>
                <Flash />
                <nav aria-label="Filter" className="border-border/80 bg-card flex w-fit flex-wrap gap-1 rounded-xl border p-1.5 shadow-sm">
                    {tabs.map(([value, label]) => (
                        <Link
                            key={label}
                            aria-current={(status ?? '') === value ? 'page' : undefined}
                            href={value ? `/inbox?status=${value}` : '/inbox'}
                            className={`rounded-lg px-4 py-2 text-sm transition-colors ${(status ?? '') === value ? 'bg-primary text-primary-foreground font-semibold shadow-sm' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'}`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                <ul className="divide-y text-sm">
                    {items.data.map((i) => (
                        <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                            <span className="flex min-w-0 items-center gap-3">
                                <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                                    <MessageSquareText className="size-4" aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                    <Link href={`/inbox/${i.id}`} className="font-semibold hover:underline">
                                        {i.name}
                                    </Link>
                                    <span className="text-muted-foreground mt-1 block text-xs">{i.type}</span>
                                </span>
                            </span>
                            <span className="flex items-center gap-3">
                                <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-[0.68rem] font-semibold capitalize">
                                    {i.status}
                                </span>
                                <span className="text-muted-foreground text-xs">{formatWhen(i.created_at)}</span>
                            </span>
                        </li>
                    ))}
                    {items.data.length === 0 && (
                        <li className="text-muted-foreground py-6 text-center">
                            <span className="mx-auto flex flex-col items-center gap-2 py-10">
                                <span className="bg-muted flex size-12 items-center justify-center rounded-2xl">
                                    <Inbox className="size-5" aria-hidden="true" />
                                </span>
                                <span className="text-foreground font-semibold">Inbox is clear</span>
                                <span className="text-xs">New contact messages will show up here.</span>
                            </span>
                        </li>
                    )}
                </ul>
                <nav aria-label="Pagination" className="flex flex-wrap gap-2 text-sm">
                    {items.links
                        .filter((l) => l.url)
                        .map((l) => (
                            <Link
                                key={l.label}
                                href={l.url!}
                                className={`rounded border px-3 py-1 ${l.active ? 'bg-primary text-primary-foreground' : ''}`}
                            >
                                {pageLabel(l.label)}
                            </Link>
                        ))}
                </nav>
            </div>
        </AppLayout>
    );
}
