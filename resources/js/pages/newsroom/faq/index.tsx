import ArchiveAction from '@/components/archive-action';
import Flash from '@/components/flash';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link } from '@inertiajs/react';
import { CircleHelp, MessageCircleQuestion } from 'lucide-react';

type Props = {
    entries: { id: number; question: string; is_active: boolean; sort_order: number; archived_at: string | null }[];
    misses: { question: string; at: string }[];
};

export default function Index({ entries, misses }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Helper FAQ', href: '/newsroom/faq' }]}>
            <Head title="Helper FAQ" />
            <div className="flex flex-col gap-6 p-4">
                <div className="workspace-page-header workspace-page-header--faq flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/8 text-primary flex size-11 items-center justify-center rounded-xl">
                            <CircleHelp className="size-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Reader support</p>
                            <h1 className="mt-1">Website helper FAQs</h1>
                        </div>
                    </div>
                    <Button asChild>
                        <Link href="/newsroom/faq/create">New FAQ entry</Link>
                    </Button>
                </div>
                <Flash />
                <p className="text-muted-foreground border-border/80 bg-card max-w-3xl rounded-2xl border p-4 text-sm leading-relaxed shadow-sm">
                    The helper on the public site answers from these entries and from information that is already public (sections, upcoming events,
                    latest stories, issues, contact details). Messages the helper cannot answer go to the{' '}
                    <Link href="/inbox" className="underline">
                        Inbox
                    </Link>
                    .
                </p>
                <ul className="divide-y text-sm">
                    {entries.map((e) => (
                        <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <span>
                                <span className="font-medium">{e.question}</span>{' '}
                                <span className="text-muted-foreground">· {e.archived_at ? 'Archived' : e.is_active ? 'Active' : 'Inactive'}</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <Link href={`/newsroom/faq/${e.id}/edit`} className="underline">
                                    Edit
                                </Link>
                                <ArchiveAction href={route('newsroom.faq.archive', e.id)} archived={Boolean(e.archived_at)} noun="FAQ entry" />
                            </div>
                        </li>
                    ))}
                    {entries.length === 0 && <li className="text-muted-foreground py-6 text-center">No FAQ entries yet.</li>}
                </ul>

                <section aria-labelledby="misses-h">
                    <div className="mb-3 flex items-center gap-3">
                        <span className="bg-muted text-muted-foreground flex size-9 items-center justify-center rounded-xl">
                            <MessageCircleQuestion className="size-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 id="misses-h" className="font-display text-xl font-semibold">
                                Questions the helper could not answer
                            </h2>
                            <p className="text-muted-foreground mt-1 text-xs">Use common questions to improve your FAQ.</p>
                        </div>
                    </div>
                    <p className="text-muted-foreground bg-muted/70 mb-3 rounded-xl p-3 text-xs leading-relaxed">
                        Stored anonymously (emails and numbers removed) and deleted after one week.
                    </p>
                    <ul className="divide-y text-sm">
                        {misses.map((m, i) => (
                            <li key={i} className="flex justify-between gap-2 py-2">
                                <span>{m.question}</span>
                                <span className="text-muted-foreground text-xs">{formatWhen(m.at)}</span>
                            </li>
                        ))}
                        {misses.length === 0 && <li className="text-muted-foreground py-2">None right now.</li>}
                    </ul>
                </section>
            </div>
        </AppLayout>
    );
}
