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

it('filters events by inferred type', function (string $type, string $expectedTitle) {
    config(['app.display_timezone' => 'Asia/Manila']);
    $this->travelTo(Carbon::parse('2026-12-01 12:00:00', 'Asia/Manila'));
    $admin = User::factory()->admin()->create();

    foreach ([
        ['Christmas Holiday', 'Philippines'],
        ['Student forum', 'Auditorium'],
        ['Photo coverage of the fair', 'Auditorium'],
    ] as [$title, $location]) {
        $event = new CalendarEvent([
            'title' => $title,
            'starts_at' => Carbon::parse('2026-12-20 09:00:00', 'Asia/Manila')->utc(),
            'location' => $location,
        ]);
        $event->forceFill(['is_public' => true])->save();
    }

    $this->actingAs($admin)->get("/newsroom/events?type={$type}&period=all")->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('events.total', 1)
        ->where('events.data.0.title', $expectedTitle));
})->with([
    'holiday type' => ['holiday', 'Christmas Holiday'],
    'campus type' => ['campus', 'Student forum'],
    'coverage type' => ['coverage', 'Photo coverage of the fair'],
]);

it('does not classify a holiday as coverage based on its title', function () {
    $admin = User::factory()->admin()->create();
    $event = new CalendarEvent([
        'title' => 'Holiday coverage schedule',
        'starts_at' => now()->addDay(),
        'location' => 'Philippines',
    ]);
    $event->save();

    $this->actingAs($admin)->get('/newsroom/events?type=coverage&period=all')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('events.total', 0));

    $this->get('/newsroom/events?type=holiday&period=all')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('events.total', 1)
        ->where('events.data.0.title', 'Holiday coverage schedule'));
});

it('filters visibility and month using the display timezone', function () {
    config(['app.display_timezone' => 'Asia/Manila', 'app.timezone' => 'UTC']);
    $this->travelTo(Carbon::parse('2026-12-10 12:00:00', 'Asia/Manila'));
    $admin = User::factory()->admin()->create();

    $matchingEvent = new CalendarEvent([
        'title' => 'New Year Holiday',
        'starts_at' => Carbon::parse('2027-01-01 00:00:00', 'Asia/Manila')->utc(),
        'location' => 'Philippines',
    ]);
    $matchingEvent->forceFill(['is_public' => true, 'is_all_day' => true])->save();

    $privateEvent = new CalendarEvent([
        'title' => 'Private Holiday',
        'starts_at' => Carbon::parse('2027-01-02 00:00:00', 'Asia/Manila')->utc(),
        'location' => 'Philippines',
    ]);
    $privateEvent->forceFill(['is_public' => false, 'is_all_day' => true])->save();

    $previousMonthEvent = new CalendarEvent([
        'title' => 'Year End Holiday',
        'starts_at' => Carbon::parse('2026-12-31 23:30:00', 'Asia/Manila')->utc(),
        'location' => 'Philippines',
    ]);
    $previousMonthEvent->forceFill(['is_public' => true, 'is_all_day' => true])->save();

    $this->actingAs($admin)
        ->get('/newsroom/events?visibility=public&type=holiday&period=all&month=2027-01')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('events.total', 1)
            ->where('events.data.0.title', 'New Year Holiday')
            ->where('filters.month', '2027-01')
            ->where('filters.visibility', 'public'));
});

it('orders upcoming events first and ascending by date by default', function () {
    config(['app.display_timezone' => 'Asia/Manila', 'app.timezone' => 'UTC']);
    $this->travelTo(Carbon::parse('2026-12-13 12:00:00', 'Asia/Manila'));
    $admin = User::factory()->admin()->create();

    foreach ([
        ['Yesterday event', '2026-12-12 09:00:00'],
        ['Today event', '2026-12-13 00:00:00'],
        ['Tomorrow event', '2026-12-14 09:00:00'],
    ] as [$title, $startsAt]) {
        $event = new CalendarEvent([
            'title' => $title,
            'starts_at' => Carbon::parse($startsAt, 'Asia/Manila')->utc(),
        ]);
        $event->save();
    }

    $this->actingAs($admin)->get('/newsroom/events')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('events.total', 3)
        ->where('events.data.0.title', 'Today event')
        ->where('events.data.1.title', 'Tomorrow event')
        ->where('events.data.2.title', 'Yesterday event')
        ->where('filters.period', 'all'));
});

it('filters past events and sorts them by latest date', function () {
    config(['app.display_timezone' => 'Asia/Manila', 'app.timezone' => 'UTC']);
    $this->travelTo(Carbon::parse('2026-12-13 12:00:00', 'Asia/Manila'));
    $admin = User::factory()->admin()->create();

    foreach ([
        ['Earlier event', '2026-12-10 09:00:00'],
        ['Yesterday event', '2026-12-12 09:00:00'],
    ] as [$title, $startsAt]) {
        $event = new CalendarEvent([
            'title' => $title,
            'starts_at' => Carbon::parse($startsAt, 'Asia/Manila')->utc(),
        ]);
        $event->save();
    }

    $this->actingAs($admin)->get('/newsroom/events?period=past&sort=latest')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('events.total', 2)
        ->where('events.data.0.title', 'Yesterday event')
        ->where('events.data.1.title', 'Earlier event'));
});
