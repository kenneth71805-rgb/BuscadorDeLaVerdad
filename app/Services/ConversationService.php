<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\User;
use App\Notifications\ConversationMentionNotification;
use App\Support\MentionParser;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ConversationService
{
    public function __construct(private MentionParser $mentions) {}

    public function create(User $creator, string $type, array $participantIds, ?string $name = null): Conversation
    {
        $ids = collect($participantIds)->map(fn ($id) => (int) $id)->unique()->values()->all();

        if ($type === 'direct') {
            return $this->createDirect($creator, $ids[0]);
        }

        return DB::transaction(function () use ($creator, $ids, $name): Conversation {
            $conversation = Conversation::create([
                'type' => 'group',
                'name' => $name,
                'owner_id' => $creator->id,
                'created_by_user_id' => $creator->id,
                'status' => 'active',
            ]);
            $conversation->participants()->create([
                'user_id' => $creator->id,
                'role' => 'owner',
                'joined_at' => now(),
            ]);

            foreach ($ids as $id) {
                $conversation->participants()->create([
                    'user_id' => $id,
                    'role' => 'member',
                    'joined_at' => now(),
                ]);
            }

            AuditLog::record('conversation.created', $conversation, ['type' => 'group'], $creator);

            return $conversation;
        });
    }

    public function send(User $sender, Conversation $conversation, string $body, ?int $replyToMessageId = null): ConversationMessage
    {
        return DB::transaction(function () use ($sender, $conversation, $body, $replyToMessageId) {
            if ($replyToMessageId !== null
                && ! $conversation->messages()->whereKey($replyToMessageId)->exists()) {
                throw ValidationException::withMessages(['reply_to_message_id' => 'The replied-to message is not in this conversation.']);
            }

            $message = $conversation->messages()->create([
                'sender_id' => $sender->id,
                'sender_name_snapshot' => $sender->name,
                'body' => $body,
                'reply_to_message_id' => $replyToMessageId,
            ]);

            foreach ($this->mentions->resolve($body) as $mentionedUser) {
                $message->mentions()->create([
                    'mentioned_user_id' => $mentionedUser->id,
                    'mentioned_username_snapshot' => $mentionedUser->username,
                ]);

                if (! $mentionedUser->is($sender) && $conversation->isActiveParticipant($mentionedUser)) {
                    $mentionedUser->notify(new ConversationMentionNotification(
                        $conversation,
                        $message,
                        $sender,
                    ));
                }
            }

            $conversation->forceFill(['last_message_at' => now()])->save();
            $conversation->participants()->whereNull('left_at')->whereNull('removed_at')->update(['hidden_at' => null]);
            $conversation->participants()->where('user_id', $sender->id)->update([
                'last_read_message_id' => $message->id,
                'last_read_at' => now(),
            ]);

            return $message->load('sender:id,name,username');
        });
    }

    public function forward(User $sender, Conversation $target, ConversationMessage $source): ConversationMessage
    {
        return DB::transaction(function () use ($sender, $target, $source): ConversationMessage {
            $message = $this->send($sender, $target, $source->body);
            $message->forceFill([
                'forwarded_from_message_id' => $source->id,
                'forwarded_from_conversation_id' => $source->conversation_id,
            ])->save();

            return $message->load('sender:id,name,username');
        });
    }

    public function addParticipant(User $actor, Conversation $conversation, User $target, string $role = 'member'): void
    {
        if ($conversation->type !== 'group') {
            throw ValidationException::withMessages(['conversation' => 'Participants cannot be added to direct conversations.']);
        }

        DB::transaction(function () use ($actor, $conversation, $target, $role): void {
            $participant = $conversation->participants()->where('user_id', $target->id)->first();
            if ($participant) {
                $participant->forceFill([
                    'role' => $role,
                    'joined_at' => now(),
                    'left_at' => null,
                    'removed_at' => null,
                    'removed_by_user_id' => null,
                ])->save();
            } else {
                $conversation->participants()->create([
                    'user_id' => $target->id,
                    'role' => $role,
                    'joined_at' => now(),
                ]);
            }

            AuditLog::record('conversation.participant_added', $conversation, ['user_id' => $target->id], $actor);
        });
    }

    public function removeParticipant(User $actor, Conversation $conversation, User $target): void
    {
        if ($conversation->type !== 'group') {
            throw ValidationException::withMessages(['conversation' => 'Direct conversations cannot remove participants.']);
        }

        DB::transaction(function () use ($actor, $conversation, $target): void {
            $participant = $conversation->participants()->where('user_id', $target->id)->firstOrFail();
            if ($participant->role === 'owner') {
                throw ValidationException::withMessages(['participant' => 'The conversation owner cannot be removed.']);
            }
            if ($participant->role === 'admin' && $conversation->participantFor($actor)?->role !== 'owner') {
                throw ValidationException::withMessages(['participant' => 'Only the owner can remove an admin.']);
            }

            $participant->forceFill(['removed_at' => now(), 'removed_by_user_id' => $actor->id])->save();
            AuditLog::record('conversation.participant_removed', $conversation, ['user_id' => $target->id], $actor);
        });
    }

    public function leave(User $user, Conversation $conversation): void
    {
        DB::transaction(function () use ($user, $conversation): void {
            $participant = $conversation->participants()->where('user_id', $user->id)->firstOrFail();
            $participant->forceFill(['left_at' => now()])->save();

            if ($participant->role === 'owner') {
                $successor = $conversation->participants()->where('user_id', '!=', $user->id)
                    ->whereNull('left_at')->whereNull('removed_at')->orderBy('joined_at')->first();

                if ($successor) {
                    $successor->forceFill(['role' => 'owner'])->save();
                    $conversation->forceFill(['owner_id' => $successor->user_id])->save();
                } else {
                    $conversation->forceFill(['status' => 'archived', 'archived_at' => now()])->save();
                }
            }

            AuditLog::record('conversation.left', $conversation, ['user_id' => $user->id], $user);
        });
    }

    public function hide(User $user, Conversation $conversation): void
    {
        $conversation->participants()->where('user_id', $user->id)->update(['hidden_at' => now()]);
        AuditLog::record('conversation.hidden', $conversation, [], $user);
    }

    public function markRead(User $user, Conversation $conversation, int $messageId): void
    {
        DB::transaction(function () use ($user, $conversation, $messageId): void {
            $participant = $conversation->participants()
                ->where('user_id', $user->id)
                ->whereNull('left_at')
                ->whereNull('removed_at')
                ->lockForUpdate()
                ->first();

            if (! $participant) {
                throw new AuthorizationException('The user is not an active conversation participant.');
            }

            $message = $conversation->messages()->whereKey($messageId)->firstOrFail();
            $now = now();
            $messageIds = $conversation->messages()->where('id', '<=', $message->id)->pluck('id');
            $rows = $messageIds->map(fn (int $messageId) => [
                'message_id' => $messageId,
                'user_id' => $user->id,
                'read_at' => $now,
                'created_at' => $now,
                'updated_at' => $now,
            ])->all();

            if ($rows !== []) {
                DB::table('conversation_message_reads')->upsert(
                    $rows,
                    ['message_id', 'user_id'],
                    ['read_at', 'updated_at'],
                );
            }

            $conversation->participants()
                ->whereKey($participant->id)
                ->whereNull('left_at')
                ->whereNull('removed_at')
                ->where(function ($query) use ($message): void {
                    $query->whereNull('last_read_message_id')
                        ->orWhere('last_read_message_id', '<', $message->id);
                })
                ->update([
                    'last_read_message_id' => $message->id,
                    'last_read_at' => $now,
                ]);
        });
    }

    private function createDirect(User $creator, int $participantId): Conversation
    {
        $ids = collect([$creator->id, $participantId])->sort()->values()->all();
        $key = hash('sha256', implode(':', $ids));

        return DB::transaction(function () use ($creator, $participantId, $key): Conversation {
            $conversation = Conversation::query()->where('direct_key', $key)->first();
            if (! $conversation) {
                $conversation = Conversation::create([
                    'type' => 'direct',
                    'direct_key' => $key,
                    'created_by_user_id' => $creator->id,
                    'status' => 'active',
                ]);
                $conversation->participants()->create(['user_id' => $creator->id, 'role' => 'member', 'joined_at' => now()]);
                $conversation->participants()->create(['user_id' => $participantId, 'role' => 'member', 'joined_at' => now()]);
                AuditLog::record('conversation.created', $conversation, ['type' => 'direct'], $creator);
            }

            $conversation->participants()->where('user_id', $creator->id)->update(['hidden_at' => null]);

            return $conversation;
        });
    }
}
