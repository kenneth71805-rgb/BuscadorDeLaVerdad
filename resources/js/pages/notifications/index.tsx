import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link, router } from '@inertiajs/react';
import { Bell, Check, CircleCheck, Inbox } from 'lucide-react';

type Item = { id: string; message: string; url: string | null; kind: string; read: boolean; at: string | null };
type Props = { items: { data: Item[]; links: { url: string | null; label: string; active: boolean }[] } };
const pageLabel = (label: string) => label.replace('&laquo;', '«').replace('&raquo;', '»');

export default function Index({ items }: Props) {
    const open = (n: Item) => {
        router.put(route('notifications.read', n.id), {}, { preserveScroll: true, onSuccess: () => n.url && router.visit(n.url) });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Notifications', href: '/notifications' }]}>
            <Head title="Notifications" />
            <div className="flex flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--notifications flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/8 text-primary flex size-11 items-center justify-center rounded-xl">
                            <Bell className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Newsroom updates</p>
                            <h1 className="mt-1">Notifications</h1>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        disabled={items.data.every((item) => item.read)}
                        onClick={() => router.put(route('notifications.read-all'), {}, { preserveScroll: true })}
                    >
                        <Check className="size-4" aria-hidden="true" /> Mark all as read
                    </Button>
                </div>
                <Flash />
                <ul className="divide-y text-sm">
                    {items.data.map((n) => (
                        <li key={n.id} className={`flex flex-wrap items-center justify-between gap-3 py-3 ${n.read ? '' : 'bg-primary/[0.035]'}`}>
                            <button
                                type="button"
                                onClick={() => open(n)}
                                className={`group hover:bg-accent flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2 text-left transition-colors ${n.read ? 'text-muted-foreground' : 'text-foreground font-medium'}`}
                            >
                                <span
                                    className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${n.read ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}
                                >
                                    {n.read ? <CircleCheck className="size-4" aria-hidden="true" /> : <Bell className="size-4" aria-hidden="true" />}
                                </span>
                                <span className="min-w-0">
                                    <span className="block leading-relaxed">{n.message}</span>
                                    <span className="text-muted-foreground mt-1 flex items-center gap-2 text-xs">
                                        <span>{formatWhen(n.at)}</span>
                                        <span aria-hidden="true">·</span>
                                        <span className="capitalize">{n.kind.replaceAll('_', ' ')}</span>
                                    </span>
                                </span>
                                {!n.read && <span className="bg-primary mt-2 ml-auto size-2 shrink-0 rounded-full" aria-label="Unread" />}
                            </button>
                        </li>
                    ))}
                    {items.data.length === 0 && (
                        <li className="text-muted-foreground py-6 text-center">
                            <span className="mx-auto flex max-w-sm flex-col items-center gap-2 py-10">
                                <span className="bg-muted flex size-12 items-center justify-center rounded-2xl">
                                    <Inbox className="size-5" aria-hidden="true" />
                                </span>
                                <span className="text-foreground font-semibold">You’re all caught up</span>
                                <span className="text-xs">New newsroom updates will appear here.</span>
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
