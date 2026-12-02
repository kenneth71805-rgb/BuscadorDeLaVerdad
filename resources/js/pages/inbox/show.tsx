import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import WorkspacePageHeading from '@/components/workspace-page-heading';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, router } from '@inertiajs/react';
import { CheckCheck, Mail, MessageCircle, RotateCcw } from 'lucide-react';

type Item = {
    id: number;
    name: string;
    email: string;
    type: string;
    message: string;
    status: string;
    created_at: string | null;
    closed_at: string | null;
};

export default function Show({ item }: { item: Item }) {
    const setStatus = (status: string) => router.put(route('inbox.update', item.id), { status }, { preserveScroll: true });

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Inbox', href: '/inbox' },
                { title: item.name, href: `/inbox/${item.id}` },
            ]}
        >
            <Head title={`Message from ${item.name}`} />
            <div className="flex max-w-4xl flex-col gap-5 p-4 sm:p-6">
                <Flash />
                <WorkspacePageHeading
                    eyebrow="Reader message"
                    title={item.type}
                    description={`From ${item.name} · ${formatWhen(item.created_at)}`}
                    icon={MessageCircle}
                />
                <section className="border-border/80 bg-card overflow-hidden rounded-2xl border shadow-sm">
                    <div className="bg-muted/40 flex flex-wrap items-start justify-between gap-4 border-b p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                            <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                                <Mail className="size-5" aria-hidden="true" />
                            </span>
                            <div>
                                <p className="font-semibold">{item.name}</p>
                                <p className="text-primary mt-1 text-sm">{item.email}</p>
                            </div>
                        </div>
                        <span className="bg-primary/10 text-primary rounded-full px-3 py-1.5 text-xs font-semibold capitalize">{item.status}</span>
                    </div>
                    <div className="p-5 sm:p-6">
                        <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-[0.14em] uppercase">Message</p>
                        <p className="min-h-24 text-base leading-7 whitespace-pre-wrap">{item.message}</p>
                    </div>
                </section>
                {item.closed_at && (
                    <p className="text-muted-foreground bg-muted/70 rounded-xl p-3 text-xs leading-relaxed">
                        Resolved messages are deleted automatically one week after they are resolved.
                    </p>
                )}
                <div className="border-border/80 bg-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 shadow-sm">
                    <div>
                        <p className="text-sm font-semibold">Message status</p>
                        <p className="text-muted-foreground mt-1 text-xs">Update the inbox workflow for this message.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {item.status !== 'read' && item.status !== 'resolved' && (
                            <Button variant="outline" onClick={() => setStatus('read')}>
                                Mark as read
                            </Button>
                        )}
                        {item.status !== 'resolved' ? (
                            <Button onClick={() => setStatus('resolved')}>
                                <CheckCheck className="size-4" aria-hidden="true" /> Mark as resolved
                            </Button>
                        ) : (
                            <Button variant="outline" onClick={() => setStatus('read')}>
                                <RotateCcw className="size-4" aria-hidden="true" /> Reopen
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
