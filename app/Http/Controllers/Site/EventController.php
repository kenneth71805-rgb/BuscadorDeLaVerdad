<?php

namespace App\Http\Controllers\Site;

use App\Http\Controllers\Controller;
use App\Models\CalendarEvent;
use App\Support\PublicData;
use App\Support\Seo;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class EventController extends Controller
{
    public function __invoke(Request $request)
    {
        $requestedMonth = (string) $request->query('month', '');
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $requestedMonth)
            ? Carbon::createFromFormat('!Y-m', $requestedMonth)
            : now()->startOfMonth();
        $monthStart = $month->copy()->startOfMonth();
        $monthEnd = $month->copy()->endOfMonth();

        return Inertia::render('site/events', [
            'meta' => Seo::page('Events', 'Upcoming campus events covered by Los Sueños.', Seo::paged('/events')),
            'nav' => PublicData::nav(),
            'month' => $month->format('Y-m'),
            'monthLabel' => $month->format('F Y'),
            'previousMonth' => $month->copy()->subMonth()->format('Y-m'),
            'nextMonth' => $month->copy()->addMonth()->format('Y-m'),
            'calendarEvents' => CalendarEvent::query()
                ->whereNull('archived_at')
                ->where('is_public', true)
                ->whereBetween('starts_at', [$monthStart, $monthEnd])
                ->orderBy('starts_at')
                ->get(['title', 'starts_at'])
                ->map(fn (CalendarEvent $event) => [
                    'title' => $event->title,
                    'date' => $event->starts_at->toDateString(),
                ]),
            'events' => CalendarEvent::with('category:id,name')->whereNull('archived_at')->where('is_public', true)
                ->where('starts_at', '>=', now()->startOfDay())->orderBy('starts_at')->paginate(10)
                ->through(fn (CalendarEvent $e) => self::card($e)),
        ]);
    }

    /** Public events expose only what is meant to be public. */
    public static function card(CalendarEvent $e): array
    {
        return [
            'title' => $e->title, 'description' => $e->description, 'location' => $e->location,
            'starts_at' => $e->starts_at->toIso8601String(), 'ends_at' => $e->ends_at?->toIso8601String(),
            'category' => $e->category?->name,
        ];
    }
}
