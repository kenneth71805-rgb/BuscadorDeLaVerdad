<?php

namespace App\Notifications;

use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\User;
use Illuminate\Notifications\Notification;

class ConversationMentionNotification extends Notification
{
    public function __construct(
        private Conversation $conversation,
        private ConversationMessage $message,
        private User $mentioner,
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return [
            'message' => "{$this->mentioner->name} mentioned you in a conversation.",
            'url' => route('conversations.show', $this->conversation, false),
            'kind' => 'conversation_mention',
            'conversation_id' => $this->conversation->id,
            'message_id' => $this->message->id,
            'mentioner_id' => $this->mentioner->id,
        ];
    }
}
