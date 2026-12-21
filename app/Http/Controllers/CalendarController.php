<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\Article;
use App\Models\Assignment;
use App\Models\CalendarEvent;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class CalendarController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $timezone = config('app.display_timezone');
        $period = (string) $request->query('date', $request->query('month', ''));
        $month = preg_match('/^\d{4}-\d{2}-\d{2}$/', $period)
            ? Carbon::createFromFormat('Y-m-d', $period, $timezone)->startOfMonth()
            : (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $period)
                ? Carbon::createFromFormat('!Y-m', $period, $timezone)
                : now($timezone)->startOfMonth());
        $start = $month->copy()->startOfMonth()->utc();
        $end = $month->copy()->endOfMonth()->utc();
        $items = collect();

        CalendarEvent::with('category:id,name')->whereNull('archived_at')->whereBetween('starts_at', [$start, $end])->get()->each(fn (CalendarEvent $e) => $items->push([
            'id' => $e->id, 'at' => $e->starts_at, 'at_iso' => $e->starts_at->toIso8601String(), 'type' => 'event', 'title' => $e->title,
            'detail' => collect([$e->location, $e->category?->name, $e->is_public ? 'public' : null])->filter()->implode(' · '),
            'all_day' => $e->is_all_day,
            'url' => $user->hasRole(Role::Admin, Role::EditorInChief) ? route('newsroom.events.edit', $e, false) : null,
            'section' => $e->category?->name,
            'location' => $e->location,
            'visibility' => $e->is_public ? 'public' : 'private',
        ]));

        Assignment::query()->visibleTo($user)->with(['category:id,name', 'assignee:id,name'])
            ->whereNull('archived_at')->where('status', '!=', 'cancelled')->whereBetween('due_at', [$start, $end])->get()->each(fn (Assignment $a) => $items->push([
                'id' => $a->id, 'at' => $a->due_at, 'at_iso' => $a->due_at->toIso8601String(), 'type' => 'deadline', 'title' => $a->title,
                'detail' => "{$a->category->name} · {$a->assignee->name} · ".Assignment::STATUSES[$a->status].($a->isOverdue() ? ' · OVERDUE' : ''),
                'all_day' => false,
                'url' => route('assignments.edit', $a, false),
                'section' => $a->category->name,
                'assignee' => $a->assignee->name,
                'status' => $a->status,
                'overdue' => $a->isOverdue(),
                'deadline_time_is_synthetic' => $a->due_at->format('H:i') === '00:22',
            ]));

        Article::query()->visibleTo($user)->with('category:id,name')->where('status', 'scheduled')
            ->whereNull('archived_at')->whereBetween('scheduled_for', [$start, $end])->get()->each(fn (Article $a) => $items->push([
                'id' => $a->id, 'at' => $a->scheduled_for, 'at_iso' => $a->scheduled_for->toIso8601String(), 'type' => 'publication', 'title' => $a->title,
                'detail' => $a->category->name.' · scheduled to publish', 'all_day' => false, 'url' => route('articles.show', $a, false),
                'section' => $a->category->name,
                'status' => 'scheduled',
                'article_id' => $a->id,
            ]));

        $days = $items->sortBy('at')->groupBy(fn ($i) => $i['at']->copy()->timezone($timezone)->format('Y-m-d'))->map(fn ($group, $date) => [
            'date' => $date,
            'label' => Carbon::parse($date)->format('l, F j'),
            'items' => $group->map(fn ($i) => [
                'source_id' => $i['id'], 'at_iso' => $i['at_iso'], 'time' => $i['all_day'] ? 'All day' : $i['at']->copy()->timezone($timezone)->format('g:i A'),
                'type' => $i['type'], 'title' => $i['title'], 'detail' => $i['detail'], 'url' => $i['url'], 'all_day' => $i['all_day'],
                'section' => $i['section'] ?? null, 'assignee' => $i['assignee'] ?? null, 'status' => $i['status'] ?? null,
                'overdue' => $i['overdue'] ?? false, 'deadline_time_is_synthetic' => $i['deadline_time_is_synthetic'] ?? false,
                'location' => $i['location'] ?? null, 'visibility' => $i['visibility'] ?? null, 'article_id' => $i['article_id'] ?? null,
            ])->values(),
        ])->values();

        return Inertia::render('calendar/index', [
            'month' => $month->format('Y-m'),
            'label' => $month->format('F Y'),
            'prev' => $month->copy()->subMonth()->format('Y-m'),
            'next' => $month->copy()->addMonth()->format('Y-m'),
            'days' => $days,
            'display_timezone' => $timezone,
            'can_create_event' => $user->hasRole(Role::Admin, Role::EditorInChief),
        ]);
    }
}
