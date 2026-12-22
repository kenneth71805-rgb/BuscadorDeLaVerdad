<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ConversationMessage extends Model
{
    use SoftDeletes;

    protected $guarded = [];

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    public function mentions(): HasMany
    {
        return $this->hasMany(ConversationMessageMention::class, 'message_id');
    }

    public function replyTo(): BelongsTo
    {
        return $this->belongsTo(ConversationMessage::class, 'reply_to_message_id');
    }

    public function forwardedFrom(): BelongsTo
    {
        return $this->belongsTo(ConversationMessage::class, 'forwarded_from_message_id');
    }

    public function forwardedFromConversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class, 'forwarded_from_conversation_id');
    }

    public function reads(): HasMany
    {
        return $this->hasMany(ConversationMessageRead::class, 'message_id');
    }
}
