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
        $timezone = config('app.display_timezone');
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $requestedMonth)
            ? Carbon::createFromFormat('!Y-m', $requestedMonth, $timezone)
            : now($timezone)->startOfMonth();
        $monthStart = $month->copy()->startOfMonth()->utc();
        $monthEnd = $month->copy()->endOfMonth()->utc();
        $campusEvents = CalendarEvent::query()
            ->with('category:id,name')
            ->whereNull('archived_at')
            ->where('is_public', true)
            ->whereBetween('starts_at', [$monthStart, $monthEnd])
            ->orderBy('starts_at')
            ->get(['title', 'description', 'location', 'starts_at', 'ends_at', 'is_all_day', 'category_id']);
        $eventJsonLd = $campusEvents
            ->filter(function (CalendarEvent $event): bool {
                $categoryName = $event->category ? $event->category->name : '';
                $text = mb_strtolower($categoryName.' '.$event->title.' '.($event->description ?? ''));

                return ! preg_match('/holiday|national public holiday|pahinga|walang pasok/', $text);
            })
            ->take(10)
            ->map(function (CalendarEvent $event): array {
                $item = [
                    '@type' => 'Event',
                    'name' => $event->title,
                    'startDate' => $event->starts_at->toIso8601String(),
                ];
                if ($event->description) {
                    $item['description'] = $event->description;
                }
                if ($event->ends_at) {
                    $item['endDate'] = $event->ends_at->toIso8601String();
                }
                $location = trim((string) $event->location);
                if ($location !== '' && ! preg_match('/^(philippines|ph|metro manila|nationwide)$/i', $location)) {
                    $item['location'] = [
                        '@type' => 'Place',
                        'name' => $location,
                    ];
                }

                return $item;
            })
            ->values()
            ->all();
        $canonical = $month->equalTo(now($timezone)->startOfMonth())
            ? url('/events')
            : url('/events').'?month='.$month->format('Y-m');

        return Inertia::render('site/events', [
            'meta' => Seo::page('Events', 'Upcoming campus events covered by Los Sueños.', '/events', [
                'canonical' => $canonical,
                'jsonld' => $eventJsonLd === [] ? null : [
                    '@context' => 'https://schema.org',
                    '@graph' => $eventJsonLd,
                ],
            ]),
            'nav' => PublicData::nav(),
            'month' => $month->format('Y-m'),
            'monthLabel' => $month->format('F Y'),
            'displayTimezone' => $timezone,
            'previousMonth' => $month->copy()->subMonth()->format('Y-m'),
            'nextMonth' => $month->copy()->addMonth()->format('Y-m'),
            'calendarEvents' => CalendarEvent::query()
                ->whereNull('archived_at')
                ->where('is_public', true)
                ->whereBetween('starts_at', [$monthStart, $monthEnd])
                ->orderBy('starts_at')
                ->get(['title', 'starts_at', 'is_all_day'])
                ->map(fn (CalendarEvent $event) => [
                    'title' => $event->title,
                    'date' => $event->starts_at->timezone($timezone)->toDateString(),
                    'is_all_day' => $event->is_all_day,
                ]),
            'events' => CalendarEvent::with('category:id,name')->whereNull('archived_at')->where('is_public', true)
                ->where('starts_at', '>=', now($timezone)->startOfDay()->utc())->orderBy('starts_at')->paginate(10)
                ->through(fn (CalendarEvent $e) => self::card($e)),
        ]);
    }

    /** Public events expose only what is meant to be public. */
    public static function card(CalendarEvent $e): array
    {
        return [
            'title' => $e->title, 'description' => $e->description, 'location' => $e->location,
            'starts_at' => $e->starts_at->toIso8601String(), 'ends_at' => $e->ends_at?->toIso8601String(),
            'category' => $e->category?->name, 'is_all_day' => $e->is_all_day,
        ];
    }
}
