<?php

namespace App\Http\Requests;

use App\Enums\Role;
use App\Models\Category;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (! $user?->hasRole(Role::Admin, Role::EditorInChief, Role::CategoryHead, Role::EditorialBoard)) {
            return false;
        }

        // Editing an existing article: the policy decides first, so unauthorized people get a clean 403.
        $article = $this->route('article');

        return $article ? $user->can('update', $article) : true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'subtitle' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string', 'min:20', 'max:100000'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'lead_photo' => ['nullable', 'file', 'max:8192'],
            'lead_photo_alt' => ['required_with:lead_photo', 'nullable', 'string', 'max:300'],
            'lead_photo_credit' => ['nullable', 'string', 'max:150'],
            'lead_photo_credit_type' => ['nullable', Rule::in(['photo_source', 'graphics_by', 'illustration_by', 'other'])],
            'lead_photo_credit_custom_label' => ['nullable', 'required_if:lead_photo_credit_type,other', 'string', 'max:75'],
            'remove_lead_photo' => ['nullable', 'boolean'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                $user = $this->user();
                $categoryId = (int) $this->input('category_id');

                $allowed = $user->hasRole(Role::CategoryHead, Role::EditorialBoard)
                    ? $user->headsCategory($categoryId)
                    : Category::whereKey($categoryId)->where('is_active', true)->exists();

                if (! $allowed) {
                    $validator->errors()->add('category_id', 'You cannot write in this section.');
                }
            },
        ];
    }
}
