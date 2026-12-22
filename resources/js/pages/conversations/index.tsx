import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatWhen } from '@/lib/status';
import { Head, Link, useForm, usePoll } from '@inertiajs/react';
import { MessageCircle, Plus, Search, Users } from 'lucide-react';
import { useMemo, useState, type FormEventHandler } from 'react';

type Staff = { id: number; name: string; username: string };
type Conversation = {
    id: number;
    type: 'direct' | 'group';
    name: string;
    participants: Staff[];
    last_message_at: string | null;
    unread_count: number;
    participant_role: string;
};
type Props = { conversations: Conversation[]; staff: Staff[] };
type FormData = { type: 'direct' | 'group'; name: string; participant_ids: number[] };

export default function Index({ conversations, staff }: Props) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm<FormData>({
        type: 'direct',
        name: '',
        participant_ids: [],
    });

    usePoll(10000, { only: ['conversations'] });

    const filteredStaff = useMemo(
        () => staff.filter((person) => `${person.name} ${person.username}`.toLowerCase().includes(search.toLowerCase())).slice(0, 30),
        [staff, search],
    );

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('conversations.store'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setOpen(false);
            },
        });
    };

    const selectParticipant = (id: number) => {
        if (data.type === 'direct') {
            setData('participant_ids', [id]);
            return;
        }

        setData(
            'participant_ids',
            data.participant_ids.includes(id) ? data.participant_ids.filter((participantId) => participantId !== id) : [...data.participant_ids, id],
        );
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Conversations', href: '/conversations' }]}>
            <Head title="Conversations" />
            <div className="flex min-h-[calc(100dvh-4.25rem)] flex-col gap-4 p-4 sm:p-6">
                <div className="workspace-page-header flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Staff conversations</p>
                        <h1 className="mt-1">Conversations</h1>
                    </div>
                    <Dialog open={open} onOpenChange={setOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus aria-hidden="true" className="size-4" /> New conversation
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>New conversation</DialogTitle>
                                <DialogDescription>Start a direct conversation or a staff group.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={submit} className="space-y-5">
                                <div className="grid grid-cols-2 gap-2">
                                    {(['direct', 'group'] as const).map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => {
                                                setData('type', type);
                                                setData('participant_ids', []);
                                            }}
                                            className={`rounded-xl border px-3 py-2 text-sm font-semibold ${
                                                data.type === type ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent'
                                            }`}
                                        >
                                            {type === 'direct' ? 'Direct' : 'Group'}
                                        </button>
                                    ))}
                                </div>
                                {data.type === 'group' && (
                                    <div className="grid gap-2">
                                        <Label htmlFor="conversation-name">Group name (optional)</Label>
                                        <Input id="conversation-name" value={data.name} onChange={(event) => setData('name', event.target.value)} />
                                    </div>
                                )}
                                <div className="grid gap-2">
                                    <Label htmlFor="staff-search">Staff</Label>
                                    <div className="relative">
                                        <Search aria-hidden="true" className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                                        <Input id="staff-search" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-9" placeholder="Search name or username" />
                                    </div>
                                </div>
                                <div className="max-h-64 space-y-2 overflow-y-auto">
                                    {filteredStaff.map((person) => {
                                        const selected = data.participant_ids.includes(person.id);
                                        return (
                                            <button
                                                key={person.id}
                                                type="button"
                                                onClick={() => selectParticipant(person.id)}
                                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left ${
                                                    selected ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent'
                                                }`}
                                            >
                                                <span>
                                                    <span className="block text-sm font-semibold">{person.name}</span>
                                                    <span className="text-muted-foreground block text-xs">@{person.username}</span>
                                                </span>
                                                {selected && <span className="text-primary text-xs font-semibold">Selected</span>}
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.participant_ids && <p className="text-destructive text-sm">{errors.participant_ids}</p>}
                                {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
                                <DialogFooter>
                                    <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                                    <Button type="submit" disabled={processing || data.participant_ids.length === 0}>Create</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="border-border bg-card overflow-hidden rounded-lg border">
                    {conversations.length === 0 ? (
                        <div className="text-muted-foreground flex flex-col items-center gap-3 px-6 py-16 text-center">
                            <span className="bg-muted flex size-12 items-center justify-center rounded-xl"><MessageCircle className="size-5" /></span>
                            <p className="text-foreground font-semibold">No conversations yet</p>
                            <p className="text-sm">Start a direct conversation or create a group with staff.</p>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {conversations.map((conversation) => (
                                <li key={conversation.id}>
                                    <Link
                                        href={route('conversations.show', conversation.id)}
                                        prefetch
                                        className="hover:bg-accent flex items-center gap-3 px-4 py-4 transition-colors"
                                    >
                                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl">
                                            {conversation.type === 'group' ? <Users className="size-5" /> : <MessageCircle className="size-5" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center justify-between gap-3">
                                                <span className="truncate font-semibold">{conversation.name}</span>
                                                {conversation.unread_count > 0 && <span className="bg-primary text-primary-foreground rounded-full px-2 py-0.5 text-xs font-bold">{conversation.unread_count}</span>}
                                            </span>
                                            <span className="text-muted-foreground mt-1 block text-xs">
                                                {conversation.type === 'group' ? `${conversation.participants.length} members` : 'Direct conversation'}
                                                {conversation.last_message_at && ` · ${formatWhen(conversation.last_message_at)}`}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
