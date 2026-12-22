<?php

namespace App\Http\Controllers;

use App\Enums\Role;
use App\Models\Category;
use App\Services\ReportService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function __invoke(Request $request, ReportService $reports)
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        abort_unless($user->hasRole(Role::Admin, Role::EditorInChief, Role::CategoryHead, Role::EditorialBoard), 403);

        $filters = $this->filters($request);

        return Inertia::render('reports/index', $reports->build($filters['from'], $filters['to'], $filters['scope']) + [
            'category' => $filters['category'],
            'categories' => Category::query()->when($filters['allowed'] !== null, fn ($q) => $q->whereIn('id', $filters['allowed']))
                ->orderBy('sort_order')->get(['id', 'name']),
            'overdue_days' => ReportService::OVERDUE_DAYS,
        ]);
    }

    public function export(Request $request, ReportService $reports): StreamedResponse
    {
        $user = $request->user();
        abort_unless($user && $user->hasRole(Role::Admin, Role::EditorInChief, Role::CategoryHead, Role::EditorialBoard), 403);

        $filters = $this->filters($request);
        $report = $reports->build($filters['from'], $filters['to'], $filters['scope']);
        $filename = 'newsroom-report-'.$report['period']['from'].'-'.$report['period']['to'].'.csv';

        return response()->streamDownload(function () use ($report): void {
            $handle = fopen('php://output', 'wb');
            if ($handle === false) {
                throw new \RuntimeException('The report export stream could not be opened.');
            }

            $writeRow = function (array $row) use ($handle): void {
                fputcsv($handle, array_map(fn ($value) => $this->safeCsvCell($value), $row));
            };

            $writeRow(['section', 'date', 'category', 'metric', 'value']);
            $writeRow(['period', $report['period']['from'].' to '.$report['period']['to'], '', 'range', '']);
            $writeRow(['summary', '', '', 'published_total', $report['published_total']]);
            $writeRow(['summary', '', '', 'average_turnaround_hours', $report['turnaround']['hours'] ?? 'not recorded']);
            $writeRow(['summary', '', '', 'turnaround_sample', $report['turnaround']['sample']]);
            $writeRow(['summary', '', '', 'overdue_stories', count(array_filter($report['stuck'], fn (array $story) => $story['overdue']))]);
            $writeRow(['summary', '', '', 'readership_recorded', $report['readership']['recorded'] ? 'yes' : 'no']);
            $writeRow(['summary', '', '', 'page_views', $report['readership']['recorded'] ? $report['readership']['total'] : 'not recorded']);

            foreach ($report['published_by_day'] as $day) {
                $writeRow(['publishing_by_day', $day['date'], '', 'published', $day['count']]);
            }
            foreach ($report['by_category'] as $category) {
                foreach (['total', 'published', 'pending', 'rejected'] as $metric) {
                    $writeRow(['by_category', '', $category['category'], $metric, $category[$metric]]);
                }
            }
            foreach ($report['stuck'] as $story) {
                $writeRow(['waiting_stories', '', $story['category'], $story['status'], $story['title'].' ('.$story['author'].')']);
            }
            foreach ($report['readership']['popular'] as $story) {
                $writeRow(['most_read', '', $story['category'], 'views', $story['title'].' ('.$story['views'].')']);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    /**
     * @return array{from:Carbon,to:Carbon,scope:?array,allowed:?array,category:?int}
     */
    private function filters(Request $request): array
    {
        $user = $request->user();
        $to = $this->day($request->query('to')) ?? now();
        $from = $this->day($request->query('from')) ?? $to->copy()->subDays(29);
        if ($from->gt($to)) {
            [$from, $to] = [$to, $from];
        }
        if ($from->diffInDays($to) > 366) {
            $from = $to->copy()->subDays(366);
        }

        $allowed = $user && $user->hasRole(Role::CategoryHead, Role::EditorialBoard)
            ? $user->categories()->pluck('categories.id')->all()
            : null;
        $chosen = $request->integer('category') ?: null;
        $scope = $allowed;
        if ($chosen && ($allowed === null || in_array($chosen, $allowed, true))) {
            $scope = [$chosen];
        }

        return [
            'from' => $from,
            'to' => $to,
            'scope' => $scope,
            'allowed' => $allowed,
            'category' => $chosen && $scope === [$chosen] ? $chosen : null,
        ];
    }

    private function day(mixed $value): ?Carbon
    {
        try {
            return $value ? Carbon::createFromFormat('!Y-m-d', (string) $value) ?: null : null;
        } catch (\Throwable) {
            return null;
        }
    }

    private function safeCsvCell(mixed $value): string|int|float
    {
        if ($value === null) {
            return '';
        }

        if (is_string($value) && preg_match('/^[=+\-@\t\r]/', $value)) {
            return "'".$value;
        }

        if (is_bool($value)) {
            return $value ? '1' : '0';
        }

        return is_int($value) || is_float($value) ? $value : (is_string($value) ? $value : '');
    }
}
