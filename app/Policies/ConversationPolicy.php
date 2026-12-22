<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Conversation;
use App\Models\User;

class ConversationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(Role::Admin, Role::EditorInChief, Role::CategoryHead, Role::EditorialBoard);
    }

    public function view(User $user, Conversation $conversation): bool
    {
        return $this->viewAny($user) && $conversation->isActiveParticipant($user);
    }

    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function send(User $user, Conversation $conversation): bool
    {
        return $this->view($user, $conversation);
    }

    public function manage(User $user, Conversation $conversation): bool
    {
        if (! $this->view($user, $conversation)) {
            return false;
        }

        return $conversation->participantFor($user)?->role === 'owner'
            || $conversation->participantFor($user)?->role === 'admin';
    }

    public function leave(User $user, Conversation $conversation): bool
    {
        return $this->view($user, $conversation) && $conversation->type === 'group';
    }

    public function hide(User $user, Conversation $conversation): bool
    {
        return $this->view($user, $conversation) && $conversation->type === 'direct';
    }
}
