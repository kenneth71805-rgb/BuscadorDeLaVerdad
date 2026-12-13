<?php

namespace App\Http\Controllers\Newsroom;

use App\Http\Controllers\Controller;
use App\Http\Requests\EventRequest;
use App\Models\AuditLog;
use App\Models\CalendarEvent;
use App\Models\Category;
use App\Services\PublicHolidayImporter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use UnexpectedValueException;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string'],
            'visibility' => ['nullable', Rule::in(['all', 'public', 'staff'])],
            'type' => ['nullable', Rule::in(['all', 'holiday', 'campus', 'coverage'])],
            'period' => ['nullable', Rule::in(['upcoming', 'past', 'all'])],
            'month' => ['nullable', 'date_format:Y-m'],
            'sort' => ['nullable', Rule::in(['soonest', 'latest'])],
        ]);
        $q = trim((string) ($validated['q'] ?? ''));
        $visibility = $validated['visibility'] ?? 'all';
        $type = $validated['type'] ?? 'all';
        $period = $validated['period'] ?? 'all';
        $month = $validated['month'] ?? '';
        $sort = $validated['sort'] ?? 'soonest';
        $timezone = config('app.display_timezone');
        $today = Carbon::now($timezone)->startOfDay()->utc();

        $eventsQuery = CalendarEvent::query()
            ->when($q !== '', fn (Builder $query) => $query->where('title', 'like', '%'.addcslashes($q, '%_\\').'%'))
            ->when($visibility === 'public', fn (Builder $query) => $query->where('is_public', true))
            ->when($visibility === 'staff', fn (Builder $query) => $query->where('is_public', false))
            ->when($type === 'holiday', fn (Builder $query) => $query->where(function (Builder $query) {
                $query->whereRaw("LOWER(COALESCE(location, '')) = ?", ['philippines'])
                    ->orWhereRaw('LOWER(title) LIKE ?', ['%holiday%']);
            }))
            ->when($type === 'coverage', fn (Builder $query) => $query
                ->whereRaw('LOWER(title) LIKE ?', ['%coverage%'])
                ->whereRaw('LOWER(title) NOT LIKE ?', ['%holiday%'])
                ->whereRaw("LOWER(COALESCE(location, '')) != ?", ['philippines']))
            ->when($type === 'campus', fn (Builder $query) => $query
                ->whereRaw("LOWER(COALESCE(location, '')) != ?", ['philippines'])
                ->whereRaw('LOWER(title) NOT LIKE ?', ['%holiday%'])
                ->whereRaw('LOWER(title) NOT LIKE ?', ['%coverage%']))
            ->when($period === 'upcoming', fn (Builder $query) => $query->where('starts_at', '>=', $today))
            ->when($period === 'past', fn (Builder $query) => $query->where('starts_at', '<', $today))
            ->when($month !== '', function (Builder $query) use ($month, $timezone) {
                $monthStart = Carbon::parse("{$month}-01", $timezone)->startOfMonth();
                $nextMonthStart = $monthStart->copy()->addMonth();

                $query->where('starts_at', '>=', $monthStart->copy()->utc())
                    ->where('starts_at', '<', $nextMonthStart->utc());
            });

        if ($sort === 'latest' || $period === 'past') {
            $eventsQuery->orderByDesc('starts_at');
        } elseif ($period === 'all') {
            $eventsQuery
                ->orderByRaw('CASE WHEN starts_at >= ? THEN 0 ELSE 1 END', [$today])
                ->orderByRaw('CASE WHEN starts_at >= ? THEN starts_at END ASC', [$today])
                ->orderByRaw('CASE WHEN starts_at < ? THEN starts_at END DESC', [$today]);
        } else {
            $eventsQuery->orderBy('starts_at');
        }

        $events = $eventsQuery->orderBy('id')->paginate(20)->withQueryString()
            ->through(fn (CalendarEvent $e) => [
                'id' => $e->id, 'title' => $e->title, 'starts_at' => $e->starts_at->toIso8601String(), 'location' => $e->location,
                'is_all_day' => $e->is_all_day, 'is_public' => $e->is_public,
                'archived_at' => $e->archived_at?->toIso8601String(),
            ]);

        return Inertia::render('newsroom/events/index', [
            'events' => $events,
            'filters' => [
                'q' => $q,
                'visibility' => $visibility,
                'type' => $type,
                'period' => $period,
                'month' => $month,
                'sort' => $sort,
            ],
            'has_any_events' => CalendarEvent::query()->exists(),
            'display_timezone' => $timezone,
        ]);
    }

    public function importHolidays(Request $request, PublicHolidayImporter $importer): RedirectResponse
    {
        $data = $request->validate([
            'year' => ['required', 'integer', 'between:2000,'.(now()->year + 5)],
        ]);

        try {
            $result = $importer->import((int) $data['year'], $request->user());
        } catch (ConnectionException|RequestException $exception) {
            report($exception);

            return back()->withErrors([
                'holiday_import' => 'National holiday dates could not be loaded. Please try again.',
            ]);
        } catch (UnexpectedValueException $exception) {
            report($exception);

            return back()->withErrors([
                'holiday_import' => 'The holiday provider returned invalid data. No events were imported.',
            ]);
        }

        return back()->with('success', "{$result['created']} holiday events imported; {$result['skipped']} already existed.");
    }

    public function create()
    {
        return Inertia::render('newsroom/events/create', ['categories' => $this->categories()]);
    }

    public function store(EventRequest $request)
    {
        $data = $this->eventData($request->safe()->only(['title', 'description', 'starts_at', 'ends_at', 'location', 'category_id']));
        $event = new CalendarEvent($data);
        $event->is_all_day = $request->boolean('is_all_day');
        $event->is_public = $request->boolean('is_public');
        $event->created_by = $request->user()->id;
        $event->save();
        AuditLog::record('event.created', $event, ['public' => $event->is_public], $request->user());

        return redirect()->route('newsroom.events.index')->with('success', 'Event saved.');
    }

    public function edit(CalendarEvent $event)
    {
        return Inertia::render('newsroom/events/edit', [
            'event' => $event->only(['id', 'title', 'description', 'location', 'category_id', 'is_public']) + [
                'is_all_day' => $event->is_all_day,
                'starts_at' => $event->starts_at->timezone(config('app.display_timezone'))->format($event->is_all_day ? 'Y-m-d' : 'Y-m-d\TH:i'),
                'ends_at' => $event->ends_at?->timezone(config('app.display_timezone'))->format($event->is_all_day ? 'Y-m-d' : 'Y-m-d\TH:i'),
            ],
            'categories' => $this->categories(),
        ]);
    }

    public function update(EventRequest $request, CalendarEvent $event)
    {
        $event->fill($this->eventData($request->safe()->only(['title', 'description', 'starts_at', 'ends_at', 'location', 'category_id'])));
        $event->is_all_day = $request->boolean('is_all_day');
        $event->is_public = $request->boolean('is_public');
        $event->save();
        AuditLog::record('event.updated', $event, ['public' => $event->is_public], $request->user());

        return redirect()->route('newsroom.events.index')->with('success', 'Event saved.');
    }

    public function archive(Request $request, CalendarEvent $event)
    {
        $data = $request->validate(['archived' => ['required', 'boolean']]);
        $event->archived_at = $data['archived'] ? ($event->archived_at ?? now()) : null;
        $event->save();
        AuditLog::record(
            $data['archived'] ? 'event.archived' : 'event.restored',
            $event,
            ['archived' => $data['archived']],
            $request->user(),
        );

        return back()->with('success', $data['archived'] ? 'Event archived.' : 'Event restored.');
    }

    private function categories(): array
    {
        return Category::orderBy('sort_order')->get(['id', 'name'])->map(fn ($c) => ['id' => $c->id, 'name' => $c->name])->all();
    }

    private function eventData(array $data): array
    {
        foreach (['starts_at', 'ends_at'] as $field) {
            if (! empty($data[$field])) {
                $data[$field] = Carbon::parse($data[$field], config('app.display_timezone'))->utc();
            }
        }

        return $data;
    }
}
