<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Support\Collection;

class MentionParser
{
    /** @return list<string> */
    public function usernames(string $body): array
    {
        preg_match_all('/@([a-z0-9]+(?:-[a-z0-9]+)*)/i', $body, $matches);

        return collect($matches[1])->map(fn (string $username) => strtolower($username))->unique()->values()->all();
    }

    /** @return Collection<int, User> */
    public function resolve(string $body): Collection
    {
        $usernames = $this->usernames($body);
        if ($usernames === []) {
            return collect();
        }

        return User::query()->whereIn('username', $usernames)->whereNotNull('role')->where('is_active', true)->get();
    }
}
