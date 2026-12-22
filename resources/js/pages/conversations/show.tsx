import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { formatEventWhen } from '@/lib/status';
import { Head, Link, router, useForm, usePoll } from '@inertiajs/react';
import { ArrowLeft, EyeOff, LoaderCircle, LogOut, MessageCircle, Send, UserPlus, Users, X } from 'lucide-react';
import {
    Fragment,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FormEventHandler,
    type KeyboardEvent as ReactKeyboardEvent,
    type ReactNode,
} from 'react';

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
type KnownMention = {
    user_id: number;
    name: string;
    username: string | null;
    is_for_viewer: boolean;
};
type Message = {
    id: number;
    body: string;
    sender_id: number | null;
    sender_name: string;
    sender_username: string | null;
    is_mine: boolean;
    mentions: KnownMention[];
    at: string | null;
    manila_date: string | null;
    pending?: boolean;
    failed?: boolean;
};
type SeenByParticipant = {
    user_id: number;
    name: string;
    username: string | null;
    initials: string;
    last_read_message_id: number | null;
    read_at: string | null;
};
type SendMessageResponse = { message: Message };
type Participant = {
    id: number;
    name: string;
    username: string | null;
    role: string;
    active: boolean;
    last_read_message_id: number | null;
    read_at: string | null;
};
type Props = {
    conversation: Conversation;
    messages: Message[];
    seen_by: SeenByParticipant[];
    participants: Participant[];
    staff: Staff[];
    permissions: { manage: boolean; leave: boolean; hide: boolean };
    current_participant: { role: string; last_read_message_id: number | null } | null;
};

type MessageGroup = {
    senderKey: string;
    messages: Message[];
};

function isKnownMention(value: unknown): value is KnownMention {
    if (typeof value !== 'object' || value === null) return false;

    const mention = value as Record<string, unknown>;

    return (
        typeof mention.user_id === 'number' &&
        typeof mention.name === 'string' &&
        (typeof mention.username === 'string' || mention.username === null) &&
        typeof mention.is_for_viewer === 'boolean'
    );
}

function isSendMessageResponse(value: unknown): value is SendMessageResponse {
    if (typeof value !== 'object' || value === null) return false;

    const response = value as Record<string, unknown>;
    if (typeof response.message !== 'object' || response.message === null) return false;

    const message = response.message as Record<string, unknown>;

    return (
        typeof message.id === 'number' &&
        typeof message.body === 'string' &&
        (typeof message.sender_id === 'number' || message.sender_id === null) &&
        typeof message.sender_name === 'string' &&
        (typeof message.sender_username === 'string' || message.sender_username === null) &&
        typeof message.is_mine === 'boolean' &&
        Array.isArray(message.mentions) &&
        message.mentions.every(isKnownMention) &&
        (typeof message.at === 'string' || message.at === null) &&
        (typeof message.manila_date === 'string' || message.manila_date === null)
    );
}

function isValidationError(value: unknown): value is { errors: { body?: string[] } } {
    if (typeof value !== 'object' || value === null) return false;

    const response = value as Record<string, unknown>;
    if (typeof response.errors !== 'object' || response.errors === null) return false;

    const errors = response.errors as Record<string, unknown>;

    return errors.body === undefined || (Array.isArray(errors.body) && errors.body.every((error) => typeof error === 'string'));
}

function initials(name: string): string {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('');
}

function fullMessageTime(iso: string | null): string {
    return iso
        ? new Intl.DateTimeFormat('en-PH', {
              dateStyle: 'full',
              timeStyle: 'long',
              timeZone: 'Asia/Manila',
          }).format(new Date(iso))
        : '';
}

function manilaDateKey(iso: string): string {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date(iso));
    const year = parts.find((part) => part.type === 'year')?.value ?? '';
    const month = parts.find((part) => part.type === 'month')?.value ?? '';
    const day = parts.find((part) => part.type === 'day')?.value ?? '';

    return `${year}-${month}-${day}`;
}

function manilaDateLabel(dateKey: string): string {
    const todayKey = manilaDateKey(new Date().toISOString());
    const yesterdayKey = manilaDateKey(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (dateKey === todayKey) return 'Today';
    if (dateKey === yesterdayKey) return 'Yesterday';

    return new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        dateStyle: 'medium',
    }).format(new Date(`${dateKey}T12:00:00Z`));
}

function renderMessageBody(body: string, mentions: KnownMention[], isMine: boolean): ReactNode[] {
    const knownMentions = new Map(
        mentions.filter((mention) => mention.username !== null).map((mention) => [mention.username?.toLowerCase() ?? '', mention]),
    );

    return body.split(/(@[a-z0-9]+(?:-[a-z0-9]+)*)/gi).map((part, index) => {
        const match = part.match(/^@([a-z0-9]+(?:-[a-z0-9]+)*)$/i);
        const mention = match ? knownMentions.get(match[1].toLowerCase()) : undefined;

        if (!mention) return part;

        return (
            <span
                key={`${mention.user_id}-${index}`}
                className={`conversation-mention-chip ${isMine ? 'conversation-mine-mention' : mention.is_for_viewer ? 'conversation-mention-current' : ''}`}
            >
                @{mention.username}
            </span>
        );
    });
}

function formatSeenAt(iso: string | null): string {
    return iso
        ? new Intl.DateTimeFormat('en-PH', {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'Asia/Manila',
          }).format(new Date(iso))
        : '';
}

function seenSummary(messageId: number, seenBy: SeenByParticipant[]): string {
    const seen = seenBy.filter((participant) => participant.last_read_message_id !== null && participant.last_read_message_id >= messageId);

    if (seen.length === 0) return 'Delivered';
    if (seen.length === seenBy.length) return 'Seen by everyone';

    return `Seen by ${seen.map((participant) => participant.name).join(', ')}`;
}

function seenByAccessibleName(seenBy: SeenByParticipant[]): string {
    return seenBy.length > 0 ? `Seen by ${seenBy.map((participant) => participant.name).join(', ')}` : 'Seen by';
}

function xsrfToken(): string | null {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : null;
}

async function postReadReceipt(conversationId: number, messageId: number): Promise<void> {
    const token = xsrfToken();
    const response = await fetch(route('conversations.read', conversationId), {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': token ?? '',
        },
        body: JSON.stringify({ message_id: messageId }),
    });

    if (!response.ok) {
        throw new Error(`Read receipt failed with status ${response.status}`);
    }
}

function SeenByDetails({ id, messageId, seenBy, onClose }: { id: string; messageId: number; seenBy: SeenByParticipant[]; onClose: () => void }) {
    useEffect(() => {
        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleEscape);

        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    return (
        <>
            <div className="fixed inset-0 z-40 sm:hidden" aria-hidden="true" onClick={onClose} />
            <div
                id={id}
                role="dialog"
                aria-label="Seen by details"
                className="border-border bg-popover text-popover-foreground fixed inset-x-3 bottom-3 z-50 rounded-xl border p-3 shadow-lg sm:absolute sm:inset-auto sm:right-0 sm:bottom-full sm:w-72"
            >
                <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold">Seen by</h3>
                    <button type="button" autoFocus onClick={onClose} aria-label="Close seen-by details">
                        <X aria-hidden="true" className="size-4" />
                    </button>
                </div>
                <ul className="mt-2 space-y-2">
                    {seenBy.map((participant) => {
                        const seen = participant.last_read_message_id !== null && participant.last_read_message_id >= messageId;

                        return (
                            <li key={participant.user_id} className="flex items-center gap-2">
                                <Avatar className="size-8">
                                    <AvatarFallback>{participant.initials}</AvatarFallback>
                                </Avatar>
                                <span className="min-w-0">
                                    <span className="block truncate text-sm font-semibold">{participant.name}</span>
                                    <span className="text-muted-foreground block text-xs">
                                        {seen ? (participant.read_at ? `Seen ${formatSeenAt(participant.read_at)}` : 'Seen') : 'Not yet'}
                                    </span>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </>
    );
}

function groupMessages(messages: Message[]): MessageGroup[] {
    const groups: MessageGroup[] = [];

    for (const message of messages) {
        const senderKey = message.is_mine ? 'mine' : `sender-${message.sender_id ?? 'former'}`;
        const previous = groups[groups.length - 1];
        const previousMessage = previous?.messages[previous.messages.length - 1];
        const withinFiveMinutes =
            previousMessage?.at !== null &&
            previousMessage?.at !== undefined &&
            message.at !== null &&
            message.at !== undefined &&
            Math.abs(new Date(message.at).getTime() - new Date(previousMessage.at).getTime()) <= 5 * 60 * 1000;

        if (previous?.senderKey === senderKey && withinFiveMinutes) {
            previous.messages.push(message);
        } else {
            groups.push({ senderKey, messages: [message] });
        }
    }

    return groups;
}

export default function Show({
    conversation,
    messages: initialMessages,
    seen_by: seenBy,
    participants,
    staff,
    permissions,
    current_participant,
}: Props) {
    const [messages, setMessages] = useState(initialMessages);
    const [mentionQuery, setMentionQuery] = useState('');
    const [mentionSuggestions, setMentionSuggestions] = useState<Staff[]>([]);
    const [selectedParticipant, setSelectedParticipant] = useState<number | null>(null);
    const [participantRole, setParticipantRole] = useState<'member' | 'admin'>('member');
    const [seenByOpenFor, setSeenByOpenFor] = useState<number | null>(null);
    const [seenStatusAnnouncement, setSeenStatusAnnouncement] = useState('');
    const [isPageActive, setIsPageActive] = useState(() => document.visibilityState === 'visible' && document.hasFocus());
    const [nearBottom, setNearBottom] = useState(true);
    const [newestVisible, setNewestVisible] = useState(false);
    const [newMessagesAvailable, setNewMessagesAvailable] = useState(false);
    const [sending, setSending] = useState(false);
    const endRef = useRef<HTMLDivElement>(null);
    const threadRef = useRef<HTMLDivElement>(null);
    const newestMessageRef = useRef<HTMLElement>(null);
    const firstUnreadRef = useRef<HTMLDivElement>(null);
    const initialScrollDoneRef = useRef(false);
    const previousMessageCountRef = useRef(messages.length);
    const markReadDebounceRef = useRef<ReturnType<typeof setTimeout>>(null);
    const markReadThrottleRef = useRef<ReturnType<typeof setTimeout>>(null);
    const lastMarkReadSentAtRef = useRef(0);
    const pendingMarkReadIdRef = useRef<number | null>(null);
    const sendingRef = useRef(false);
    const composerRef = useRef<HTMLTextAreaElement>(null);
    const { data, setData, setError, clearErrors, errors, reset } = useForm({ body: '' });
    const messageGroups = useMemo(() => groupMessages(messages), [messages]);
    const latestMineMessageId = useMemo(() => {
        for (let index = messages.length - 1; index >= 0; index -= 1) {
            if (messages[index].is_mine) return messages[index].id;
        }

        return null;
    }, [messages]);
    const latestMineSeenSummary = useMemo(
        () => (latestMineMessageId === null ? '' : seenSummary(latestMineMessageId, seenBy)),
        [latestMineMessageId, seenBy],
    );
    const firstUnreadMessageId = useMemo(() => {
        const pointer = current_participant?.last_read_message_id ?? null;

        if (pointer === null) return messages[0]?.id ?? null;

        return messages.find((message) => message.id > pointer)?.id ?? null;
    }, [current_participant?.last_read_message_id, messages]);
    const poll = usePoll(5000, { only: ['messages', 'seen_by'] }, { autoStart: false });

    const sendMarkRead = useCallback(
        (messageId: number) => {
            const elapsed = Date.now() - lastMarkReadSentAtRef.current;
            const remaining = 2000 - elapsed;

            if (remaining > 0) {
                if (markReadThrottleRef.current) clearTimeout(markReadThrottleRef.current);
                markReadThrottleRef.current = setTimeout(() => sendMarkRead(messageId), remaining);
                return;
            }

            lastMarkReadSentAtRef.current = Date.now();
            pendingMarkReadIdRef.current = null;
            void postReadReceipt(conversation.id, messageId).catch((error: unknown) => {
                console.error('Unable to update conversation read receipt', error);
            });
        },
        [conversation.id],
    );

    const queueMarkRead = useCallback(
        (messageId: number) => {
            pendingMarkReadIdRef.current = pendingMarkReadIdRef.current === null ? messageId : Math.max(pendingMarkReadIdRef.current, messageId);
            if (markReadDebounceRef.current) clearTimeout(markReadDebounceRef.current);
            markReadDebounceRef.current = setTimeout(() => {
                const pendingMessageId = pendingMarkReadIdRef.current;
                if (pendingMessageId !== null) sendMarkRead(pendingMessageId);
            }, 250);
        },
        [sendMarkRead],
    );

    useEffect(() => setMessages(initialMessages), [initialMessages]);
    useEffect(() => setSeenStatusAnnouncement(latestMineSeenSummary), [latestMineSeenSummary]);
    useEffect(() => {
        const syncPageActivity = () => {
            setIsPageActive(document.visibilityState === 'visible' && document.hasFocus());
        };

        syncPageActivity();
        document.addEventListener('visibilitychange', syncPageActivity);
        window.addEventListener('focus', syncPageActivity);
        window.addEventListener('blur', syncPageActivity);

        return () => {
            document.removeEventListener('visibilitychange', syncPageActivity);
            window.removeEventListener('focus', syncPageActivity);
            window.removeEventListener('blur', syncPageActivity);
        };
    }, []);
    useEffect(() => {
        if (isPageActive) {
            poll.start();
        } else {
            poll.stop();
        }

        return () => poll.stop();
    }, [isPageActive, poll.start, poll.stop]);
    useEffect(() => {
        const newestMessage = newestMessageRef.current;
        const thread = threadRef.current;
        if (!newestMessage || !thread) return;

        const observer = new IntersectionObserver((entries) => setNewestVisible(entries.some((entry) => entry.isIntersecting)), {
            root: thread,
            threshold: 0.1,
        });
        observer.observe(newestMessage);

        return () => observer.disconnect();
    }, [messages]);
    useEffect(() => {
        const previousCount = previousMessageCountRef.current;

        if (!initialScrollDoneRef.current) {
            initialScrollDoneRef.current = true;
            requestAnimationFrame(() => {
                if (firstUnreadRef.current) {
                    firstUnreadRef.current.scrollIntoView({ block: 'start' });
                } else {
                    endRef.current?.scrollIntoView({ block: 'end' });
                }
            });
        } else if (messages.length > previousCount) {
            if (nearBottom) {
                requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }));
            } else {
                setNewMessagesAvailable(true);
            }
        }

        previousMessageCountRef.current = messages.length;
    }, [messages, nearBottom]);
    useEffect(() => {
        if (!isPageActive || !nearBottom || !newestVisible) {
            if (markReadDebounceRef.current) clearTimeout(markReadDebounceRef.current);
            if (markReadThrottleRef.current) clearTimeout(markReadThrottleRef.current);
            pendingMarkReadIdRef.current = null;
            return;
        }

        const newestMessage = messages[messages.length - 1];
        if (newestMessage) queueMarkRead(newestMessage.id);
    }, [isPageActive, nearBottom, newestVisible, messages, queueMarkRead]);
    useEffect(
        () => () => {
            if (markReadDebounceRef.current) clearTimeout(markReadDebounceRef.current);
            if (markReadThrottleRef.current) clearTimeout(markReadThrottleRef.current);
        },
        [],
    );
    useEffect(() => {
        const textarea = composerRef.current;
        if (!textarea) return;

        textarea.style.height = 'auto';
        const lineHeight = Number.parseFloat(getComputedStyle(textarea).lineHeight) || 20;
        textarea.style.height = `${Math.min(textarea.scrollHeight, lineHeight * 6)}px`;
    }, [data.body]);

    useEffect(() => {
        if (!mentionQuery) {
            setMentionSuggestions([]);
            return;
        }

        const controller = new AbortController();
        fetch(`${route('conversations.staff-suggestions')}?q=${encodeURIComponent(mentionQuery)}`, {
            credentials: 'same-origin',
            signal: controller.signal,
        })
            .then((response) => (response.ok ? response.json() : []))
            .then((items: Staff[]) => setMentionSuggestions(items))
            .catch(() => undefined);

        return () => controller.abort();
    }, [mentionQuery]);

    const updateBody = (body: string) => {
        setData('body', body);
        const match = body.match(/(?:^|\s)@([a-z0-9-]*)$/i);
        setMentionQuery(match?.[1] ?? '');
    };

    const selectMention = (person: Staff) => {
        setData('body', data.body.replace(/@([a-z0-9-]*)$/i, `@${person.username} `));
        setMentionQuery('');
        setMentionSuggestions([]);
    };

    const handleThreadScroll = () => {
        const thread = threadRef.current;
        if (!thread) return;

        setNearBottom(thread.scrollHeight - thread.scrollTop - thread.clientHeight <= 96);
    };

    const scrollToBottom = (behavior: ScrollBehavior) => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        endRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : behavior, block: 'end' });
    };

    const sendBody = async (body: string, replaceId?: number): Promise<void> => {
        if (sendingRef.current || body.trim().length === 0) return;

        sendingRef.current = true;
        const tempId = -Date.now();
        const at = new Date().toISOString();
        setMessages((current) => [
            ...current.filter((message) => message.id !== replaceId),
            {
                id: tempId,
                body,
                sender_id: null,
                sender_name: 'You',
                sender_username: null,
                is_mine: true,
                mentions: [],
                at,
                manila_date: manilaDateKey(at),
                pending: true,
            },
        ]);
        setSending(true);
        clearErrors('body');
        setNewMessagesAvailable(false);
        requestAnimationFrame(() => scrollToBottom('smooth'));

        try {
            const token = xsrfToken();
            const response = await fetch(route('conversations.messages.store', conversation.id), {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': token ?? '',
                },
                body: JSON.stringify({ body }),
            });

            if (!response.ok) {
                if (response.status === 422) {
                    const payload: unknown = await response.json();
                    if (isValidationError(payload)) {
                        setError('body', payload.errors.body?.[0] ?? 'Message could not be sent.');
                    }
                } else {
                    setError('body', 'Message could not be sent.');
                }

                throw new Error(`Message send failed with status ${response.status}`);
            }

            const payload: unknown = await response.json();
            if (!isSendMessageResponse(payload)) {
                throw new Error('Message send returned an invalid response');
            }

            setMessages((current) => {
                const withoutOptimistic = current.filter((message) => message.id !== tempId);
                if (withoutOptimistic.some((message) => message.id === payload.message.id)) {
                    return withoutOptimistic;
                }

                return [...withoutOptimistic, payload.message];
            });
            reset('body');
            requestAnimationFrame(() => scrollToBottom('smooth'));
        } catch (error) {
            setMessages((current) => current.map((message) => (message.id === tempId ? { ...message, pending: false, failed: true } : message)));
            console.error('Unable to send conversation message', error);
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        void sendBody(data.body);
    };

    const retryMessage = (message: Message) => {
        void sendBody(message.body, message.id);
    };

    const handleComposerKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
        }
    };

    const addParticipant = () => {
        if (selectedParticipant === null) return;
        router.post(
            route('conversations.participants.store', conversation.id),
            {
                user_id: selectedParticipant,
                role: participantRole,
            },
            { preserveScroll: true },
        );
        setSelectedParticipant(null);
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Conversations', href: '/conversations' },
                { title: conversation.name, href: `/conversations/${conversation.id}` },
            ]}
        >
            <Head title={conversation.name} />
            <div className="flex min-h-[calc(100dvh-4.25rem)] flex-col gap-4 p-4 sm:p-6">
                <div className="workspace-page-header flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <Link
                            href={route('conversations.index')}
                            className="border-border hover:bg-accent inline-flex size-9 shrink-0 items-center justify-center rounded-xl border"
                            aria-label="Back to conversations"
                        >
                            <ArrowLeft aria-hidden="true" className="size-4" />
                        </Link>
                        <span className="bg-primary/10 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
                            {conversation.type === 'group' ? (
                                <Users aria-hidden="true" className="size-5" />
                            ) : (
                                <MessageCircle aria-hidden="true" className="size-5" />
                            )}
                        </span>
                        <div className="min-w-0">
                            <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">
                                {conversation.type === 'group' ? 'Group conversation' : 'Direct conversation'}
                            </p>
                            <h1 className="mt-1 truncate">{conversation.name}</h1>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {permissions.hide && (
                            <Button
                                variant="outline"
                                onClick={() => router.post(route('conversations.hide', conversation.id), {}, { preserveScroll: true })}
                            >
                                <EyeOff aria-hidden="true" className="size-4" /> Hide
                            </Button>
                        )}
                        {permissions.leave && (
                            <Button
                                variant="outline"
                                onClick={() => router.post(route('conversations.leave', conversation.id), {}, { preserveScroll: true })}
                            >
                                <LogOut aria-hidden="true" className="size-4" /> Leave
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
                    <section className="border-border bg-card flex min-h-[32rem] flex-col overflow-hidden rounded-lg border">
                        <div
                            ref={threadRef}
                            onScroll={handleThreadScroll}
                            role="log"
                            aria-live="polite"
                            aria-label="Conversation messages"
                            className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6"
                        >
                            {messages.length === 0 ? (
                                <div className="text-muted-foreground flex h-full flex-col items-center justify-center gap-2 text-center">
                                    <MessageCircle aria-hidden="true" className="size-6" />
                                    <p className="text-foreground font-semibold">No messages yet</p>
                                    <p className="text-sm">Send the first message to start this conversation.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {newMessagesAvailable && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setNewMessagesAvailable(false);
                                                scrollToBottom('smooth');
                                            }}
                                            className="bg-primary text-primary-foreground sticky top-2 z-10 mx-auto block rounded-full px-3 py-1 text-xs font-semibold"
                                        >
                                            New messages ↓
                                        </button>
                                    )}
                                    {messageGroups.map((group, groupIndex) => {
                                        const dateKey = group.messages[0].manila_date;
                                        const previousDateKey = groupIndex > 0 ? messageGroups[groupIndex - 1].messages[0].manila_date : null;
                                        const showDateSeparator = dateKey !== null && dateKey !== previousDateKey;
                                        const dateLabel = showDateSeparator ? manilaDateLabel(dateKey) : '';

                                        return (
                                            <Fragment key={`${group.senderKey}-${group.messages[0].id}`}>
                                                {showDateSeparator && (
                                                    <div
                                                        role="separator"
                                                        aria-label={dateLabel}
                                                        className="text-muted-foreground flex items-center gap-3 text-xs"
                                                    >
                                                        <span className="bg-border h-px flex-1" />
                                                        <span>{dateLabel}</span>
                                                        <span className="bg-border h-px flex-1" />
                                                    </div>
                                                )}
                                                <div className="space-y-0.5">
                                                    {group.messages.map((message, index) => {
                                                        const first = index === 0;
                                                        const last = index === group.messages.length - 1;
                                                        const timestamp = fullMessageTime(message.at);
                                                        const accessibleLabel = `${message.is_mine ? 'You' : message.sender_name}, ${timestamp}, ${message.body}`;
                                                        const messageSeenBy = seenBy.filter(
                                                            (participant) => participant.last_read_message_id === message.id,
                                                        );
                                                        const latestMine = message.id === latestMineMessageId;
                                                        const messageSeenSummary = latestMine ? seenSummary(message.id, seenBy) : '';
                                                        const detailsId = `seen-by-${message.id}`;
                                                        const showFirstUnread = message.id === firstUnreadMessageId;

                                                        return (
                                                            <Fragment key={message.id}>
                                                                {showFirstUnread && (
                                                                    <div
                                                                        ref={firstUnreadRef}
                                                                        role="separator"
                                                                        aria-label="New messages"
                                                                        className="text-muted-foreground flex items-center gap-3 text-xs"
                                                                    >
                                                                        <span className="bg-border h-px flex-1" />
                                                                        <span>New messages</span>
                                                                        <span className="bg-border h-px flex-1" />
                                                                    </div>
                                                                )}
                                                                <article
                                                                    ref={
                                                                        message.id === messages[messages.length - 1]?.id
                                                                            ? newestMessageRef
                                                                            : undefined
                                                                    }
                                                                    role="listitem"
                                                                    aria-label={accessibleLabel}
                                                                    className={`flex flex-col ${message.is_mine ? 'items-end' : 'items-start'} ${!message.is_mine && !first ? 'pl-10' : ''}`}
                                                                >
                                                                    {!message.is_mine && first ? (
                                                                        <div className="flex items-end gap-2">
                                                                            <Avatar className="size-8">
                                                                                <AvatarFallback>{initials(message.sender_name)}</AvatarFallback>
                                                                            </Avatar>
                                                                            <div className="min-w-0">
                                                                                <p className="mb-1 text-xs font-semibold">{message.sender_name}</p>
                                                                                <div
                                                                                    className={`conversation-bubble conversation-other-bubble rounded-[16px] px-3 py-2 text-sm ${
                                                                                        last ? 'rounded-bl-[4px]' : ''
                                                                                    }`}
                                                                                >
                                                                                    <p>
                                                                                        {renderMessageBody(
                                                                                            message.body,
                                                                                            message.mentions,
                                                                                            message.is_mine,
                                                                                        )}
                                                                                    </p>
                                                                                    {last &&
                                                                                        (message.failed ? (
                                                                                            <button
                                                                                                type="button"
                                                                                                onClick={() => retryMessage(message)}
                                                                                                className="conversation-bubble-meta mt-1 block text-xs font-semibold"
                                                                                            >
                                                                                                Not sent. Retry
                                                                                            </button>
                                                                                        ) : (
                                                                                            <time
                                                                                                dateTime={message.at ?? undefined}
                                                                                                title={timestamp}
                                                                                                className="conversation-bubble-meta mt-1 block text-xs"
                                                                                            >
                                                                                                {message.pending
                                                                                                    ? 'Sending…'
                                                                                                    : message.at
                                                                                                      ? formatEventWhen(message.at, false)
                                                                                                      : ''}
                                                                                            </time>
                                                                                        ))}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div
                                                                            className={`conversation-bubble rounded-[16px] px-3 py-2 text-sm ${
                                                                                message.is_mine
                                                                                    ? 'conversation-mine-bubble'
                                                                                    : 'conversation-other-bubble'
                                                                            } ${last ? (message.is_mine ? 'rounded-br-[4px]' : 'rounded-bl-[4px]') : ''}`}
                                                                        >
                                                                            {message.is_mine && <span className="sr-only">You</span>}
                                                                            <p>
                                                                                {renderMessageBody(message.body, message.mentions, message.is_mine)}
                                                                            </p>
                                                                            {last &&
                                                                                (message.failed ? (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => retryMessage(message)}
                                                                                        className="conversation-bubble-meta mt-1 block text-xs font-semibold"
                                                                                    >
                                                                                        Not sent. Retry
                                                                                    </button>
                                                                                ) : (
                                                                                    <time
                                                                                        dateTime={message.at ?? undefined}
                                                                                        title={timestamp}
                                                                                        className="conversation-bubble-meta mt-1 block text-xs"
                                                                                    >
                                                                                        {message.pending
                                                                                            ? 'Sending…'
                                                                                            : message.at
                                                                                              ? formatEventWhen(message.at, false)
                                                                                              : ''}
                                                                                    </time>
                                                                                ))}
                                                                        </div>
                                                                    )}
                                                                    {(messageSeenBy.length > 0 || latestMine) && (
                                                                        <div className={`relative mt-1 ${!message.is_mine && first ? 'ml-10' : ''}`}>
                                                                            {messageSeenBy.length > 0 && (
                                                                                <button
                                                                                    type="button"
                                                                                    aria-label={seenByAccessibleName(messageSeenBy)}
                                                                                    aria-expanded={seenByOpenFor === message.id}
                                                                                    aria-controls={detailsId}
                                                                                    onClick={() =>
                                                                                        setSeenByOpenFor((current) =>
                                                                                            current === message.id ? null : message.id,
                                                                                        )
                                                                                    }
                                                                                    className="flex items-center"
                                                                                >
                                                                                    {messageSeenBy.slice(0, 3).map((participant) => (
                                                                                        <Avatar
                                                                                            key={participant.user_id}
                                                                                            className="-ml-1 size-4 first:ml-0"
                                                                                        >
                                                                                            <AvatarFallback className="text-[8px]">
                                                                                                {participant.initials}
                                                                                            </AvatarFallback>
                                                                                        </Avatar>
                                                                                    ))}
                                                                                    {messageSeenBy.length > 3 && (
                                                                                        <span className="text-muted-foreground ml-1 text-xs">
                                                                                            +{messageSeenBy.length - 3}
                                                                                        </span>
                                                                                    )}
                                                                                </button>
                                                                            )}
                                                                            {latestMine && (
                                                                                <button
                                                                                    type="button"
                                                                                    aria-label={messageSeenSummary}
                                                                                    aria-expanded={seenByOpenFor === message.id}
                                                                                    aria-controls={detailsId}
                                                                                    onClick={() =>
                                                                                        setSeenByOpenFor((current) =>
                                                                                            current === message.id ? null : message.id,
                                                                                        )
                                                                                    }
                                                                                    className="text-muted-foreground mt-1 block text-right text-xs"
                                                                                >
                                                                                    {messageSeenSummary}
                                                                                </button>
                                                                            )}
                                                                            {seenByOpenFor === message.id && (
                                                                                <SeenByDetails
                                                                                    id={detailsId}
                                                                                    messageId={message.id}
                                                                                    seenBy={seenBy}
                                                                                    onClose={() => setSeenByOpenFor(null)}
                                                                                />
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </article>
                                                            </Fragment>
                                                        );
                                                    })}
                                                </div>
                                            </Fragment>
                                        );
                                    })}
                                    <div ref={endRef} />
                                    <div role="status" aria-live="polite" className="sr-only">
                                        {seenStatusAnnouncement}
                                    </div>
                                </div>
                            )}
                        </div>
                        <form onSubmit={submit} className="border-border relative border-t p-3 sm:p-4">
                            {mentionSuggestions.length > 0 && (
                                <div className="border-border bg-card absolute right-3 bottom-[calc(100%-0.25rem)] left-3 z-10 max-h-48 overflow-y-auto rounded-lg border shadow-lg">
                                    {mentionSuggestions.map((person) => (
                                        <button
                                            key={person.id}
                                            type="button"
                                            onClick={() => selectMention(person)}
                                            className="hover:bg-accent flex w-full items-center justify-between px-3 py-2 text-left"
                                        >
                                            <span>
                                                <span className="block text-sm font-semibold">{person.name}</span>
                                                <span className="text-muted-foreground text-xs">@{person.username}</span>
                                            </span>
                                            <span className="text-primary text-xs">Mention</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="flex items-end gap-2">
                                <textarea
                                    ref={composerRef}
                                    value={data.body}
                                    onChange={(event) => updateBody(event.target.value)}
                                    onKeyDown={handleComposerKeyDown}
                                    maxLength={5000}
                                    rows={1}
                                    placeholder="Write a message. Use @username to mention staff."
                                    className="border-input bg-background max-h-36 min-h-12 flex-1 resize-none overflow-y-auto rounded-xl border px-3 py-2 text-sm"
                                />
                                <Button type="submit" disabled={data.body.trim().length === 0} aria-busy={sending} aria-label="Send message">
                                    {sending ? (
                                        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                                    ) : (
                                        <Send aria-hidden="true" className="size-4" />
                                    )}
                                </Button>
                            </div>
                            <p className="text-muted-foreground mt-2 text-xs">Enter to send · Shift+Enter for a new line</p>
                            {errors.body && <p className="text-destructive mt-2 text-sm">{errors.body}</p>}
                            <p className="text-muted-foreground mt-2 text-xs">Members can see when you've read messages.</p>
                            {/* TODO: Add a per-user read-receipt opt-out when product decision is made. */}
                        </form>
                    </section>

                    <aside className="border-border bg-card h-fit rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="text-primary text-xs font-semibold tracking-[0.16em] uppercase">Participants</p>
                                <h2 className="mt-1 text-lg font-semibold">{participants.length} staff</h2>
                            </div>
                            <Users aria-hidden="true" className="text-muted-foreground size-5" />
                        </div>
                        <ul className="mt-4 divide-y">
                            {participants.map((participant) => (
                                <li key={participant.id} className="flex items-center justify-between gap-3 py-3">
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-semibold">{participant.name}</span>
                                        <span className="text-muted-foreground block text-xs">
                                            {participant.username ? `@${participant.username}` : participant.role}
                                        </span>
                                        <span className="text-muted-foreground block text-xs">
                                            {participant.last_read_message_id !== null
                                                ? participant.read_at
                                                    ? `Last read ${formatSeenAt(participant.read_at)}`
                                                    : `Seen up to message ${participant.last_read_message_id}`
                                                : 'Not read yet'}
                                        </span>
                                    </span>
                                    {permissions.manage && conversation.type === 'group' && participant.role !== 'owner' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                router.delete(route('conversations.participants.destroy', [conversation.id, participant.id]), {
                                                    preserveScroll: true,
                                                })
                                            }
                                            aria-label={`Remove ${participant.name}`}
                                        >
                                            <X aria-hidden="true" className="size-4" />
                                        </Button>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {permissions.manage && conversation.type === 'group' && (
                            <div className="border-border mt-4 space-y-3 border-t pt-4">
                                <Label htmlFor="add-participant">Add staff</Label>
                                <select
                                    id="add-participant"
                                    value={selectedParticipant ?? ''}
                                    onChange={(event) => setSelectedParticipant(event.target.value ? Number(event.target.value) : null)}
                                    className="border-input bg-background h-10 w-full rounded-xl border px-3 text-sm"
                                >
                                    <option value="">Choose staff</option>
                                    {staff
                                        .filter((person) => !participants.some((participant) => participant.id === person.id))
                                        .map((person) => (
                                            <option key={person.id} value={person.id}>
                                                {person.name} (@{person.username})
                                            </option>
                                        ))}
                                </select>
                                <select
                                    value={participantRole}
                                    onChange={(event) => setParticipantRole(event.target.value as 'member' | 'admin')}
                                    className="border-input bg-background h-10 w-full rounded-xl border px-3 text-sm"
                                >
                                    <option value="member">Member</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <Button type="button" onClick={addParticipant} disabled={selectedParticipant === null} className="w-full">
                                    <UserPlus aria-hidden="true" className="size-4" /> Add participant
                                </Button>
                            </div>
                        )}
                    </aside>
                </div>
            </div>
        </AppLayout>
    );
}
