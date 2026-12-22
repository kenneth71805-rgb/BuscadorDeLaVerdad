<?php

namespace App\Http\Requests;

use App\Enums\Role;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ConversationMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasRole(
            Role::Admin,
            Role::EditorInChief,
            Role::CategoryHead,
            Role::EditorialBoard,
        );
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'body' => ['required', 'string', 'min:1', 'max:5000'],
            'reply_to_message_id' => ['nullable', 'integer', 'exists:conversation_messages,id'],
        ];
    }
}
