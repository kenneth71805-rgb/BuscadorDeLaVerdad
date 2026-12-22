<?php

namespace App\Http\Middleware;

use App\Models\ConversationMessage;
use App\Models\ConversationParticipant;
use App\Models\Setting;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
            ],
            'assistant' => fn () => Setting::allValues()['assistant_enabled'] !== '0',
            'unread' => fn () => $request->user()?->unreadNotifications()->count() ?? 0,
            'chat_unread' => fn () => $this->chatUnread($request),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
            ],
        ]);
    }

    private function chatUnread(Request $request): int
    {
        $user = $request->user();
        if (! $user) {
            return 0;
        }

        return ConversationParticipant::query()->where('user_id', $user->id)
            ->whereNull('left_at')->whereNull('removed_at')->whereNull('hidden_at')
            ->get()->sum(fn (ConversationParticipant $participant) => ConversationMessage::query()
            ->where('conversation_id', $participant->conversation_id)
            ->when($participant->last_read_message_id, fn ($query) => $query->where('id', '>', $participant->last_read_message_id))
            ->count());
    }
}
