<?php

use App\Models\CalendarEvent;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

it('stores and displays timed and all-day events in the configured newsroom timezone', function () {
    config(['app.display_timezone' => 'Asia/Manila', 'app.timezone' => 'UTC']);
    $this->travelTo(Carbon::parse('2026-12-01 12:00:00', 'UTC'));
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)->post('/newsroom/events', [
        'title' => 'Campus forum',
        'starts_at' => '2026-12-10T09:30',
        'ends_at' => null,
        'location' => 'Auditorium',
        'category_id' => null,
        'is_all_day' => false,
        'is_public' => true,
    ])->assertRedirect('/newsroom/events');

    $this->post('/newsroom/events', [
        'title' => 'Founders day',
        'starts_at' => '2026-12-11',
        'ends_at' => null,
        'location' => null,
        'category_id' => null,
        'is_all_day' => true,
        'is_public' => true,
    ])->assertRedirect('/newsroom/events');

    $timed = CalendarEvent::query()->where('title', 'Campus forum')->firstOrFail();
    $allDay = CalendarEvent::query()->where('title', 'Founders day')->firstOrFail();
    expect($timed->starts_at->format('Y-m-d H:i:s'))->toBe('2026-12-10 01:30:00')
        ->and($allDay->starts_at->format('Y-m-d H:i:s'))->toBe('2026-12-10 16:00:00')
        ->and($allDay->is_all_day)->toBeTrue();

    $this->get('/calendar?month=2026-12')->assertInertia(fn (Assert $page) => $page
        ->where('display_timezone', 'Asia/Manila')
        ->where('days.0.date', '2026-12-10')
        ->where('days.0.items.0.time', '9:30 AM')
        ->where('days.1.date', '2026-12-11')
        ->where('days.1.items.0.time', 'All day'));

    $this->get('/events?month=2026-12')->assertInertia(fn (Assert $page) => $page
        ->where('displayTimezone', 'Asia/Manila')
        ->where('calendarEvents.0.date', '2026-12-10')
        ->where('calendarEvents.1.date', '2026-12-11')
        ->where('events.data.0.is_all_day', false)
        ->where('events.data.1.is_all_day', true));
});

it('paginates beyond the former one-hundred-event cap and searches event titles', function () {
    $admin = User::factory()->admin()->create();
    foreach (range(1, 101) as $number) {
        $event = new CalendarEvent(['title' => "Event {$number}", 'starts_at' => now()->addMinutes($number)]);
        $event->save();
    }

    $this->actingAs($admin)->get('/newsroom/events?q=Event')->assertInertia(fn (Assert $page) => $page
        ->component('newsroom/events/index')
        ->where('events.total', 101)
        ->has('events.data', 20)
        ->where('filters.q', 'Event'));

    $this->get('/newsroom/events?q=Event&page=6')->assertInertia(fn (Assert $page) => $page->has('events.data', 1));
});
