<?php

namespace App\Http\Controllers;

use App\Http\Requests\ConversationParticipantRequest;
use App\Models\Conversation;
use App\Models\User;
use App\Services\ConversationService;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;

class ConversationParticipantController extends Controller
{
    use AuthorizesRequests;

    public function store(ConversationParticipantRequest $request, Conversation $conversation, ConversationService $service)
    {
        $this->authorize('manage', $conversation);
        $target = User::query()->whereKey($request->validated('user_id'))->whereNotNull('role')->where('is_active', true)->firstOrFail();
        $service->addParticipant($request->user(), $conversation, $target, $request->validated('role') ?? 'member');

        return back()->with('success', 'Participant added.');
    }

    public function destroy(Request $request, Conversation $conversation, User $participant, ConversationService $service)
    {
        $this->authorize('manage', $conversation);
        $service->removeParticipant($request->user(), $conversation, $participant);

        return back()->with('success', 'Participant removed.');
    }

    public function leave(Request $request, Conversation $conversation, ConversationService $service)
    {
        $this->authorize('leave', $conversation);
        $service->leave($request->user(), $conversation);

        return redirect()->route('conversations.index')->with('success', 'You left the conversation.');
    }
}
