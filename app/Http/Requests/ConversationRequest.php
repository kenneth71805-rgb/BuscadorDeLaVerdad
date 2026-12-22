<?php

namespace App\Http\Requests;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConversationRequest extends FormRequest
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
            'type' => ['required', Rule::in(['direct', 'group'])],
            'name' => ['nullable', 'string', 'max:120'],
            'participant_ids' => ['required', 'array', 'distinct'],
            'participant_ids.*' => ['integer', 'exists:users,id'],
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            $ids = array_values(array_unique(array_map('intval', $this->input('participant_ids', []))));
            $type = $this->input('type');

            if ($type === 'direct' && count($ids) !== 1) {
                $validator->errors()->add('participant_ids', 'A direct conversation requires exactly one other staff member.');
            }
            if ($type === 'group' && count($ids) < 1) {
                $validator->errors()->add('participant_ids', 'A group conversation requires at least one other staff member.');
            }
            if (in_array($this->user()?->id, $ids, true)) {
                $validator->errors()->add('participant_ids', 'You cannot add yourself as a participant.');
            }

            $inactive = User::query()->whereIn('id', $ids)
                ->where(fn ($query) => $query->whereNull('role')->orWhere('is_active', false))->exists();
            if ($inactive) {
                $validator->errors()->add('participant_ids', 'Choose active staff members.');
            }
        }];
    }
}
