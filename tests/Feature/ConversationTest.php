<?php

use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\ConversationMessageMention;
use App\Models\ConversationParticipant;
use App\Models\User;
use App\Notifications\ConversationMentionNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Testing\AssertableInertia as Assert;

it('creates one direct conversation and reuses it', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ])->assertRedirect();
    $this->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ])->assertRedirect();

    expect(Conversation::query()->where('type', 'direct')->count())->toBe(1)
        ->and(ConversationParticipant::query()->where('user_id', $alice->id)->count())->toBe(1)
        ->and(ConversationParticipant::query()->where('user_id', $bob->id)->count())->toBe(1);
});

it('allows an active participant to send but denies a non-member', function () {
    $owner = User::factory()->admin()->create(['username' => 'owner']);
    $member = User::factory()->editor()->create(['username' => 'member']);
    $outsider = User::factory()->head()->create(['username' => 'outsider']);

    $this->actingAs($owner)->post(route('conversations.store'), [
        'type' => 'group',
        'name' => 'News desk',
        'participant_ids' => [$member->id],
    ])->assertRedirect();
    $conversation = Conversation::query()->where('name', 'News desk')->firstOrFail();

    expect(ConversationParticipant::query()->where('conversation_id', $conversation->id)->where('user_id', $owner->id)->value('role'))
        ->toBe('owner');

    $this->actingAs($member)->post(route('conversations.messages.store', $conversation), ['body' => 'Hello team'])
        ->assertRedirect();
    $this->actingAs($outsider)->post(route('conversations.messages.store', $conversation), ['body' => 'No access'])
        ->assertForbidden();
});

it('returns_the_server_message_for_an_optimistic_json_send', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->postJson(route('conversations.messages.store', $conversation), [
        'body' => 'Optimistic send',
    ])
        ->assertOk()
        ->assertJsonPath('message.body', 'Optimistic send')
        ->assertJsonPath('message.is_mine', true)
        ->assertJsonStructure(['message' => ['id', 'body', 'is_mine', 'mentions', 'manila_date']]);

    expect($conversation->messages()->count())->toBe(1);
});

it('stores mention relationships and sends a database notification', function () {
    Notification::fake();
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Please review this, @bob.'])
        ->assertRedirect();

    expect(ConversationMessageMention::query()->where('mentioned_user_id', $bob->id)->count())->toBe(1);
    Notification::assertSentTo($bob, ConversationMentionNotification::class);

    $this->get(route('conversations.show', $conversation))->assertInertia(fn (Assert $page) => $page
        ->where('messages.0.mentions.0.user_id', $bob->id)
        ->where('messages.0.mentions.0.is_for_viewer', false));
    $this->actingAs($bob)->get(route('conversations.show', $conversation))->assertInertia(fn (Assert $page) => $page
        ->where('messages.0.mentions.0.is_for_viewer', true));
});

it('updates unread and read state for a direct conversation', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Unread message'])
        ->assertRedirect();
    $messageId = $conversation->messages()->latest('id')->value('id');

    $this->actingAs($bob)->get(route('conversations.index'))->assertInertia(fn (Assert $page) => $page
        ->component('conversations/index')
        ->where('conversations.0.unread_count', 1));

    $this->post(route('conversations.read', $conversation), ['message_id' => $messageId])->assertOk();
    $this->get(route('conversations.index'))->assertInertia(fn (Assert $page) => $page
        ->where('conversations.0.unread_count', 0));
});

it('does_not_mark_read_when_the_thread_is_fetched', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();
    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Unread'])
        ->assertRedirect();

    $this->actingAs($bob)->get(route('conversations.show', $conversation))
        ->assertOk();

    expect(ConversationParticipant::query()
        ->where('conversation_id', $conversation->id)
        ->where('user_id', $bob->id)
        ->value('last_read_message_id'))->toBeNull();
});

it('marks_a_conversation_as_read_up_to_the_given_message', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'First']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Second']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Third']);
    $messageIds = $conversation->messages()->orderBy('id')->pluck('id')->all();

    $this->actingAs($bob)->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[1],
    ])->assertOk();

    expect($conversation->participants()->where('user_id', $bob->id)->value('last_read_message_id'))
        ->toBe($messageIds[1])
        ->and(DB::table('conversation_message_reads')
            ->where('user_id', $bob->id)
            ->orderBy('message_id')
            ->pluck('message_id')
            ->all())
        ->toBe([$messageIds[0], $messageIds[1]]);
});

it('does_not_move_the_read_pointer_backward', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'First']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Second']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Third']);
    $messageIds = $conversation->messages()->orderBy('id')->pluck('id')->all();

    $this->actingAs($bob)->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[2],
    ])->assertOk();
    $this->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[1],
    ])->assertOk();

    expect($conversation->participants()->where('user_id', $bob->id)->value('last_read_message_id'))
        ->toBe($messageIds[2]);
});

it('rejects_read_updates_from_non_participants', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);
    $outsider = User::factory()->editor()->create(['username' => 'outsider']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();
    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Hello']);
    $messageId = $conversation->messages()->latest('id')->value('id');

    $this->actingAs($outsider)->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageId,
    ])->assertForbidden();
});

it('rejects_a_message_id_from_another_conversation', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);
    $carol = User::factory()->editor()->create(['username' => 'carol']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $this->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$carol->id],
    ]);
    $conversations = Conversation::query()->where('type', 'direct')->orderBy('id')->get();
    $first = $conversations[0];
    $second = $conversations[1];

    $this->actingAs($alice)->post(route('conversations.messages.store', $first), ['body' => 'First']);
    $this->post(route('conversations.messages.store', $second), ['body' => 'Second']);
    $otherMessageId = $second->messages()->latest('id')->value('id');

    $this->postJson(route('conversations.read', $first), [
        'message_id' => $otherMessageId,
    ])->assertNotFound();
});

it('keeps_the_highest_pointer_when_concurrent_updates_arrive', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'First']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Second']);
    $this->post(route('conversations.messages.store', $conversation), ['body' => 'Third']);
    $messageIds = $conversation->messages()->orderBy('id')->pluck('id')->all();

    $this->actingAs($bob)->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[1],
    ])->assertOk();
    $this->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[2],
    ])->assertOk();
    $this->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageIds[1],
    ])->assertOk();

    expect($conversation->participants()->where('user_id', $bob->id)->value('last_read_message_id'))
        ->toBe($messageIds[2]);
});

it('rate_limits_read_receipt_updates', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();
    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Hello']);
    $messageId = $conversation->messages()->latest('id')->value('id');

    RateLimiter::clear('conversation-read:'.$bob->id);
    $this->actingAs($bob);
    for ($attempt = 0; $attempt < 30; $attempt++) {
        $this->postJson(route('conversations.read', $conversation), [
            'message_id' => $messageId,
        ])->assertOk();
    }
    $this->postJson(route('conversations.read', $conversation), [
        'message_id' => $messageId,
    ])->assertTooManyRequests();
});

it('returns is_mine_true_only_for_the_authenticated_sender', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Hello'])
        ->assertRedirect();

    $this->actingAs($bob)->get(route('conversations.show', $conversation))
        ->assertInertia(fn (Assert $page) => $page
            ->component('conversations/show')
            ->where('messages.0.is_mine', false));
    $this->getJson(route('conversations.messages.index', $conversation))
        ->assertOk()
        ->assertJsonPath('messages.0.is_mine', false)
        ->assertJsonPath('seen_by.0.user_id', $alice->id);

    $this->actingAs($alice)->get(route('conversations.show', $conversation))
        ->assertInertia(fn (Assert $page) => $page
            ->where('messages.0.is_mine', true));
    $this->getJson(route('conversations.messages.index', $conversation))
        ->assertOk()
        ->assertJsonPath('messages.0.is_mine', true)
        ->assertJsonPath('seen_by.0.user_id', $bob->id);
});

it('groups_messages_by_manila_local_date', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();
    $this->actingAs($alice)->post(route('conversations.messages.store', $conversation), ['body' => 'Midnight'])
        ->assertRedirect();

    $message = ConversationMessage::query()->where('conversation_id', $conversation->id)->firstOrFail();
    $message->forceFill(['created_at' => '2026-12-21 16:30:00'])->save();

    $this->actingAs($bob)->get(route('conversations.show', $conversation))
        ->assertInertia(fn (Assert $page) => $page
            ->where('messages.0.manila_date', '2026-12-22'));
    $this->getJson(route('conversations.messages.index', $conversation))
        ->assertOk()
        ->assertJsonPath('messages.0.manila_date', '2026-12-22');
});

it('excludes_removed_and_left_participants_from_seen_by', function () {
    $owner = User::factory()->admin()->create(['username' => 'owner']);
    $active = User::factory()->editor()->create(['username' => 'active']);
    $left = User::factory()->editor()->create(['username' => 'left']);
    $removed = User::factory()->editor()->create(['username' => 'removed']);
    $inactive = User::factory()->editor()->create(['username' => 'inactive', 'is_active' => false]);

    $this->actingAs($owner)->post(route('conversations.store'), [
        'type' => 'group',
        'name' => 'Seen by test',
        'participant_ids' => [$active->id],
    ]);
    $conversation = Conversation::query()->where('name', 'Seen by test')->firstOrFail();
    $conversation->participants()->create([
        'user_id' => $left->id,
        'role' => 'member',
        'joined_at' => now(),
        'left_at' => now(),
    ]);
    $conversation->participants()->create([
        'user_id' => $removed->id,
        'role' => 'member',
        'joined_at' => now(),
        'removed_at' => now(),
    ]);
    $conversation->participants()->create([
        'user_id' => $inactive->id,
        'role' => 'member',
        'joined_at' => now(),
    ]);

    $this->actingAs($owner)->post(route('conversations.messages.store', $conversation), ['body' => 'Hello'])
        ->assertRedirect();
    $messageId = $conversation->messages()->latest('id')->value('id');
    $conversation->participants()->where('user_id', $active->id)->update([
        'last_read_message_id' => $messageId,
        'last_read_at' => now(),
    ]);

    $this->actingAs($owner)->get(route('conversations.show', $conversation))
        ->assertInertia(fn (Assert $page) => $page
            ->has('seen_by', 1)
            ->where('seen_by.0.user_id', $active->id));
});

it('does_not_expose_email_or_private_fields_in_seen_by', function () {
    $owner = User::factory()->admin()->create(['username' => 'owner']);
    $member = User::factory()->editor()->create(['username' => 'member']);

    $this->actingAs($owner)->post(route('conversations.store'), [
        'type' => 'group',
        'name' => 'Privacy test',
        'participant_ids' => [$member->id],
    ]);
    $conversation = Conversation::query()->where('name', 'Privacy test')->firstOrFail();

    $this->actingAs($owner)->get(route('conversations.show', $conversation))
        ->assertInertia(fn (Assert $page) => $page
            ->has('seen_by', 1)
            ->has('seen_by.0.user_id')
            ->has('seen_by.0.name')
            ->has('seen_by.0.username')
            ->has('seen_by.0.initials')
            ->has('seen_by.0.last_read_message_id')
            ->has('seen_by.0.read_at')
            ->missing('seen_by.0.email')
            ->missing('seen_by.0.password')
            ->missing('seen_by.0.remember_token')
            ->missing('seen_by.0.two_factor_secret')
            ->missing('seen_by.0.is_active')
            ->missing('seen_by.0.role'));
});

it('hides a direct conversation and unhides it when a new message arrives', function () {
    $alice = User::factory()->editor()->create(['username' => 'alice']);
    $bob = User::factory()->editor()->create(['username' => 'bob']);

    $this->actingAs($alice)->post(route('conversations.store'), [
        'type' => 'direct',
        'participant_ids' => [$bob->id],
    ]);
    $conversation = Conversation::query()->where('type', 'direct')->firstOrFail();

    $this->post(route('conversations.hide', $conversation))->assertRedirect(route('conversations.index'));
    $this->get(route('conversations.index'))->assertInertia(fn (Assert $page) => $page
        ->has('conversations', 0));

    $this->actingAs($bob)->post(route('conversations.messages.store', $conversation), ['body' => 'A new message'])
        ->assertRedirect();
    $this->actingAs($alice)->get(route('conversations.index'))->assertInertia(fn (Assert $page) => $page
        ->has('conversations', 1));
});

it('rejects inactive participants and removed users cannot send', function () {
    $owner = User::factory()->admin()->create(['username' => 'owner']);
    $member = User::factory()->editor()->create(['username' => 'member']);
    $inactive = User::factory()->editor()->create(['username' => 'inactive', 'is_active' => false]);

    $this->actingAs($owner)->post(route('conversations.store'), [
        'type' => 'group',
        'participant_ids' => [$inactive->id],
    ])->assertSessionHasErrors('participant_ids');

    $this->post(route('conversations.store'), [
        'type' => 'group',
        'participant_ids' => [$member->id],
    ]);
    $conversation = Conversation::query()->where('type', 'group')->firstOrFail();
    $this->delete(route('conversations.participants.destroy', [$conversation, $member]))->assertRedirect();

    $this->actingAs($member)->post(route('conversations.messages.store', $conversation), ['body' => 'Removed'])
        ->assertForbidden();
});

it('transfers ownership when the owner leaves a group', function () {
    $owner = User::factory()->admin()->create(['username' => 'owner']);
    $first = User::factory()->editor()->create(['username' => 'first']);
    $second = User::factory()->editor()->create(['username' => 'second']);

    $this->actingAs($owner)->post(route('conversations.store'), [
        'type' => 'group',
        'participant_ids' => [$first->id, $second->id],
    ]);
    $conversation = Conversation::query()->where('type', 'group')->firstOrFail();

    $this->post(route('conversations.leave', $conversation))->assertRedirect(route('conversations.index'));

    expect($conversation->fresh()->owner_id)->toBe($first->id)
        ->and(ConversationParticipant::query()->where('conversation_id', $conversation->id)->where('user_id', $owner->id)->value('left_at'))->not->toBeNull();
});
