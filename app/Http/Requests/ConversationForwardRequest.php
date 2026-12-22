<?php

namespace App\Http\Requests;

use App\Enums\Role;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

class ConversationForwardRequest extends FormRequest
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
            'target_conversation_id' => ['required', 'integer', 'exists:conversations,id'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            $targetId = (int) $this->input('target_conversation_id');
            $active = $this->user()->conversationParticipants()
                ->where('conversation_id', $targetId)
                ->whereNull('left_at')->whereNull('removed_at')->exists();

            if (! $active) {
                $validator->errors()->add('target_conversation_id', 'Choose a conversation you participate in.');
            }
        }];
    }
}
