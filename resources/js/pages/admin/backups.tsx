import Flash from '@/components/flash';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, router, usePage } from '@inertiajs/react';
import { AlertTriangle, Archive, Clock3, HardDriveDownload } from 'lucide-react';
import { useState } from 'react';

type Props = { backups: { name: string; mb: number; at: string }[]; keep: number };

export default function Backups({ backups, keep }: Props) {
    const errors = usePage().props.errors as Record<string, string>;
    const [busy, setBusy] = useState(false);

    return (
        <AppLayout breadcrumbs={[{ title: 'Backups', href: '/admin/backups' }]}>
            <Head title="Backups" />
            <div className="flex max-w-3xl flex-col gap-4 p-4">
                <div className="workspace-page-header workspace-page-header--backup">
                    <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Data protection</p>
                    <h1 className="mt-1">Backups</h1>
                    <p className="text-muted-foreground mt-2 text-sm">Create and monitor secure copies of the newsroom database and uploads.</p>
                </div>
                <Flash />
                <p className="text-muted-foreground border-border/80 bg-card flex items-start gap-3 rounded-2xl border p-4 text-sm leading-relaxed shadow-sm">
                    <Clock3 className="text-primary mt-0.5 size-5 shrink-0" aria-hidden="true" />
                    Each backup is one archive with the whole database and every uploaded photo and PDF. A backup runs automatically every night at
                    2:00 AM (the scheduler must be running), and the newest {keep} are kept.
                </p>
                <p className="flex items-start gap-3 rounded-2xl border border-amber-500/40 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
                    <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
                    Backups are stored on this same server. If the server is lost, so are they. Copy the archives to another place regularly (see the
                    Backup and Recovery guide). Archives contain private data, so they cannot be downloaded from the website.
                </p>
                <div>
                    <Button
                        disabled={busy}
                        onClick={() => {
                            setBusy(true);
                            router.post(route('admin.backups.store'), {}, { preserveScroll: true, onFinish: () => setBusy(false) });
                        }}
                    >
                        <HardDriveDownload className="size-4" aria-hidden="true" /> {busy ? 'Backing up…' : 'Back up now'}
                    </Button>
                    <InputError message={errors.backup} className="mt-2" />
                </div>
                <ul className="divide-y text-sm">
                    {backups.map((b) => (
                        <li key={b.name} className="flex flex-wrap justify-between gap-2 py-2">
                            <span className="flex items-center gap-3">
                                <span className="bg-primary/8 text-primary flex size-9 items-center justify-center rounded-xl">
                                    <Archive className="size-4" aria-hidden="true" />
                                </span>
                                <span>
                                    <span className="block font-mono text-xs">{b.name}</span>
                                    <span className="text-muted-foreground mt-1 block text-xs">{b.mb} MB</span>
                                </span>
                            </span>
                            <span className="text-muted-foreground self-center text-xs">{formatWhen(b.at)}</span>
                        </li>
                    ))}
                    {backups.length === 0 && (
                        <li className="text-muted-foreground flex flex-col items-center gap-2 py-10 text-center">
                            <Archive className="size-6" aria-hidden="true" />
                            <span>No backups yet.</span>
                        </li>
                    )}
                </ul>
            </div>
        </AppLayout>
    );
}
