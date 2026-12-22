<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConversationForwardRequest;
use App\Http\Requests\ConversationMessageRequest;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\ConversationMessageMention;
use App\Models\User;
use App\Services\ConversationService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;

class ConversationMessageController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request, Conversation $conversation)
    {
        $this->authorize('view', $conversation);
        $user = $request->user();
        $after = $request->integer('after') ?: null;
        $conversation->load(['participants.user:id,name,username,is_active']);

        $messages = $conversation->messages()->with([
            'sender:id,name,username',
            'replyTo.sender:id,name,username',
            'forwardedFrom.sender:id,name,username',
            'forwardedFromConversation:id,name,type',
            'mentions.mentionedUser:id,name,username',
        ])
            ->when($after, fn ($query) => $query->where('id', '>', $after)->orderBy('id'))
            ->when(! $after, fn ($query) => $query->latest('id')->limit(50))
            ->get();

        if (! $after) {
            $messages = $messages->sortBy('id')->values();
        }

        return response()->json([
            'messages' => $messages->map(fn (ConversationMessage $message) => $this->present($message, $user)),
            'seen_by' => $this->presentSeenBy($conversation, $user),
        ]);
    }

    public function store(ConversationMessageRequest $request, Conversation $conversation, ConversationService $service)
    {
        $this->authorize('send', $conversation);
        $message = $service->send(
            $request->user(),
            $conversation,
            $request->validated('body'),
            $request->validated('reply_to_message_id'),
        );

        if ($request->expectsJson()) {
            $message->load([
                'sender:id,name,username',
                'replyTo.sender:id,name,username',
                'forwardedFrom.sender:id,name,username',
                'forwardedFromConversation:id,name,type',
                'mentions.mentionedUser:id,name,username',
            ]);

            return response()->json(['message' => $this->present($message, $request->user())]);
        }

        return back();
    }

    public function forward(
        ConversationForwardRequest $request,
        Conversation $conversation,
        ConversationMessage $message,
        ConversationService $service,
    ) {
        $this->authorize('view', $conversation);
        $target = Conversation::query()->findOrFail($request->validated('target_conversation_id'));
        $this->authorize('view', $target);
        $service->forward($request->user(), $target, $message);

        return back();
    }

    public function read(Request $request, Conversation $conversation, ConversationService $service)
    {
        $this->authorize('view', $conversation);
        $data = $request->validate(['message_id' => ['required', 'integer', 'exists:conversation_messages,id']]);
        $service->markRead($request->user(), $conversation, $data['message_id']);

        return response()->json(['ok' => true]);
    }

    private function present(ConversationMessage $message, User $user): array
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
}
