<?php

namespace App\Models;

use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    // role, is_active, can_override and can_publish are deliberately NOT
    // fillable: users must never be able to grant themselves privileges.
    protected $fillable = ['name', 'email', 'username', 'password'];

    protected $hidden = ['password', 'remember_token', 'two_factor_secret'];

    // Match the database defaults so brand-new instances never hold null flags.
    protected $attributes = [
        'is_active' => true,
        'can_override' => false,
        'can_publish' => false,
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_active' => 'boolean',
            'can_override' => 'boolean',
            'can_publish' => 'boolean',
            'two_factor_secret' => 'encrypted',
            'two_factor_confirmed_at' => 'datetime',
            'two_factor_last_used' => 'integer',
        ];
    }

    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class)->withPivot('can_review')->withTimestamps();
    }

    public function conversationParticipants(): HasMany
    {
        return $this->hasMany(ConversationParticipant::class);
    }

    public function conversationMessages(): HasMany
    {
        return $this->hasMany(ConversationMessage::class, 'sender_id');
    }

    public function conversationMessageReads(): HasMany
    {
        return $this->hasMany(ConversationMessageRead::class);
    }

    public function hasRole(Role ...$roles): bool
    {
        return (bool) $this->is_active && $this->role !== null && in_array($this->role, $roles, true);
    }

    public function headsCategory(int $categoryId): bool
    {
        if (! $this->hasRole(Role::CategoryHead, Role::EditorialBoard)) {
            return false;
        }

        return $this->relationLoaded('categories')
            ? $this->categories->contains('id', $categoryId)
            : $this->categories()->whereKey($categoryId)->exists();
    }

    public function canReviewCategory(int $categoryId): bool
    {
        return $this->hasRole(Role::CategoryHead, Role::EditorialBoard)
            && $this->categories()->whereKey($categoryId)->wherePivot('can_review', true)->exists();
    }
}
