<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConversationRequest;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\ConversationMessageMention;
use App\Models\User;
use App\Services\ConversationService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ConversationController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $this->authorize('viewAny', Conversation::class);
        $user = $request->user();

        $conversations = Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id)
                ->whereNull('left_at')->whereNull('removed_at')->whereNull('hidden_at'))
            ->with(['participants.user:id,name,username'])
            ->latest('last_message_at')->latest('id')->limit(100)->get()
            ->map(fn (Conversation $conversation) => $this->presentConversation($conversation, $user));

        return Inertia::render('conversations/index', [
            'conversations' => $conversations,
            'staff' => $this->staffOptions($user),
        ]);
    }

    public function store(ConversationRequest $request, ConversationService $service)
    {
        $data = $request->validated();
        $conversation = $service->create(
            $request->user(),
            $data['type'],
            $data['participant_ids'],
            $data['name'] ?? null,
        );

        return redirect()->route('conversations.show', $conversation);
    }

    public function show(Request $request, Conversation $conversation)
    {
        $this->authorize('view', $conversation);
        $user = $request->user();
        $conversation->load(['participants.user:id,name,username,is_active']);
        $participant = $conversation->participantFor($user);
        $messages = $conversation->messages()->with([
            'sender:id,name,username',
            'replyTo.sender:id,name,username',
            'forwardedFrom.sender:id,name,username',
            'forwardedFromConversation:id,name,type',
            'mentions.mentionedUser:id,name,username',
        ])
            ->latest('id')->limit(50)->get()->reverse()->values();

        return Inertia::render('conversations/show', [
            'conversation' => $this->presentConversation($conversation, $user),
            'messages' => $messages->map(fn (ConversationMessage $message) => $this->presentMessage($message, $user)),
            'seen_by' => $this->presentSeenBy($conversation, $user),
            'participants' => $conversation->participants->map(fn ($participant) => [
                'id' => $participant->user_id,
                'name' => $participant->user?->name ?? 'Former staff member',
                'username' => $participant->user?->username,
                'role' => $participant->role,
                'active' => $participant->left_at === null && $participant->removed_at === null,
                'last_read_message_id' => $participant->last_read_message_id,
                'read_at' => $participant->last_read_at?->toIso8601String(),
            ]),
            'staff' => $this->staffOptions($user),
            'conversation_options' => $this->conversationOptions($user),
            'permissions' => [
                'manage' => $user->can('manage', $conversation),
                'leave' => $user->can('leave', $conversation),
                'hide' => $user->can('hide', $conversation),
            ],
            'current_participant' => $participant ? [
                'role' => $participant->role,
                'last_read_message_id' => $participant->last_read_message_id,
            ] : null,
        ]);
    }

    public function hide(Request $request, Conversation $conversation, ConversationService $service)
    {
        $this->authorize('hide', $conversation);
        $service->hide($request->user(), $conversation);

        return redirect()->route('conversations.index');
    }

    public function floating(Request $request)
    {
        $this->authorize('viewAny', Conversation::class);
        $user = $request->user();
        $conversations = Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id)
                ->whereNull('left_at')->whereNull('removed_at')->whereNull('hidden_at'))
            ->with(['participants.user:id,name,username'])
            ->latest('last_message_at')->latest('id')->limit(100)->get()
            ->map(fn (Conversation $conversation) => $this->presentConversation($conversation, $user));

        return response()->json(['conversations' => $conversations]);
    }

    public function staffSuggestions(Request $request)
    {
        $this->authorize('viewAny', Conversation::class);
        $query = trim((string) $request->query('q', ''));

        return response()->json($this->staffOptions($request->user(), $query));
    }

    private function presentConversation(Conversation $conversation, User $user): array
    {
        $participant = $conversation->participantFor($user);
        $other = $conversation->type === 'direct'
            ? $conversation->participants->first(fn ($item) => $item->user_id !== $user->id)
            : null;
        $lastReadId = $participant?->last_read_message_id;

        return [
            'id' => $conversation->id,
            'type' => $conversation->type,
            'name' => $conversation->type === 'direct'
                ? ($other?->user?->name ?? 'Former staff member')
                : ($conversation->name ?: 'Unnamed group'),
            'participants' => $conversation->participants->map(fn ($item) => [
                'id' => $item->user_id,
                'name' => $item->user?->name ?? 'Former staff member',
                'username' => $item->user?->username,
            ])->values()->all(),
            'last_message_at' => $conversation->last_message_at?->toIso8601String(),
            'unread_count' => $conversation->messages()
                ->when($lastReadId, fn ($query) => $query->where('id', '>', $lastReadId))
                ->count(),
            'participant_role' => $participant?->role,
        ];
    }

    private function presentMessage(ConversationMessage $message, User $user): array
    {
        return [
            'id' => $message->id,
            'body' => $message->body,
            'sender_id' => $message->sender_id,
            'sender_name' => $message->sender?->name ?? $message->sender_name_snapshot ?? 'Former staff member',
            'sender_username' => $message->sender?->username,
            'is_mine' => $message->sender_id === $user->id,
            'at' => $message->created_at?->toIso8601String(),
            'manila_date' => $message->created_at?->timezone('Asia/Manila')->toDateString(),
            'mentions' => $message->mentions
                ->filter(fn (ConversationMessageMention $mention) => $mention->mentionedUser !== null)
                ->map(fn (ConversationMessageMention $mention) => [
                    'user_id' => $mention->mentioned_user_id,
                    'name' => $mention->mentionedUser->name,
                    'username' => $mention->mentionedUser->username,
                    'is_for_viewer' => $mention->mentioned_user_id === $user->id,
                ])
                ->values()
                ->all(),
            'reply_to' => $message->replyTo ? [
                'id' => $message->replyTo->id,
                'sender_name' => $message->replyTo->sender?->name ?? $message->replyTo->sender_name_snapshot ?? 'Former staff member',
                'body' => $message->replyTo->body,
            ] : null,
            'forwarded_from' => $message->forwardedFrom ? [
                'id' => $message->forwardedFrom->id,
                'conversation_id' => $message->forwarded_from_conversation_id,
                'conversation_name' => $message->forwardedFromConversation?->name ?: 'Conversation',
                'sender_name' => $message->forwardedFrom->sender?->name ?? $message->forwardedFrom->sender_name_snapshot ?? 'Former staff member',
                'body' => $message->forwardedFrom->body,
            ] : null,
        ];
    }

    /** @return list<array{user_id:int,name:string,username:string|null,initials:string,last_read_message_id:int|null,read_at:string|null}> */
    private function presentSeenBy(Conversation $conversation, User $user): array
    {
        return $conversation->participants
            ->filter(fn ($participant) => $participant->user_id !== $user->id
                && $participant->left_at === null
                && $participant->removed_at === null
                && $participant->user !== null
                && $participant->user->is_active)
            ->map(fn ($participant) => [
                'user_id' => $participant->user_id,
                'name' => $participant->user->name,
                'username' => $participant->user->username,
                'initials' => $this->initials($participant->user->name),
                'last_read_message_id' => $participant->last_read_message_id,
                'read_at' => $participant->last_read_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }

    private function initials(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name), -1, PREG_SPLIT_NO_EMPTY) ?: [];

        return collect($parts)
            ->take(2)
            ->map(fn (string $part) => mb_strtoupper(mb_substr($part, 0, 1)))
            ->implode('');
    }

    /** @return list<array{id:int,name:string,type:string}> */
    private function conversationOptions(User $user): array
    {
        return Conversation::query()
            ->whereHas('participants', fn ($query) => $query->where('user_id', $user->id)
                ->whereNull('left_at')->whereNull('removed_at')->whereNull('hidden_at'))
            ->with(['participants.user:id,name,username'])
            ->latest('last_message_at')->latest('id')->limit(100)->get()
            ->map(fn (Conversation $conversation) => [
                'id' => $conversation->id,
                'name' => $conversation->type === 'direct'
                    ? ($conversation->participants->first(fn ($item) => $item->user_id !== $user->id)?->user?->name ?? 'Former staff member')
                    : ($conversation->name ?: 'Unnamed group'),
                'type' => $conversation->type,
            ])->values()->all();
    }

    /** @return list<array{id:int,name:string,username:string}> */
    private function staffOptions(User $user, string $query = ''): array
    {
        return User::query()->whereNotNull('role')->where('is_active', true)->whereKeyNot($user->id)
            ->when($query !== '', fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', '%'.addcslashes($query, '%_\\').'%')
                ->orWhere('username', 'like', '%'.addcslashes($query, '%_\\').'%')))
            ->orderBy('name')->limit(20)->get(['id', 'name', 'username'])
            ->map(fn (User $staff) => ['id' => $staff->id, 'name' => $staff->name, 'username' => $staff->username])
            ->all();
    }
}
