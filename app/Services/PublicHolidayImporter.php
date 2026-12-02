<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\CalendarEvent;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use UnexpectedValueException;

class PublicHolidayImporter
{
    /**
     * @return array{created:int, skipped:int}
     */
    public function import(int $year, User $actor): array
    {
        $response = Http::acceptJson()
            ->connectTimeout(3)
            ->timeout(8)
            ->get("https://date.nager.at/api/v3/PublicHolidays/{$year}/PH")
            ->throw();

        $holidays = $response->json();
        if (! is_array($holidays) || ! array_is_list($holidays) || $holidays === []) {
            throw new UnexpectedValueException('The national holiday provider returned an invalid response.');
        }

        $events = [];
        foreach ($holidays as $holiday) {
            if (! is_array($holiday)
                || ! is_string($holiday['date'] ?? null)
                || ! is_string($holiday['name'] ?? null)
                || ! is_bool($holiday['global'] ?? null)
                || ! is_array($holiday['types'] ?? null)) {
                throw new UnexpectedValueException('The national holiday provider returned an invalid response.');
            }

            if (! $holiday['global'] || ! in_array('Public', $holiday['types'], true)) {
                continue;
            }

            $date = $holiday['date'];
            $title = trim($holiday['name']);
            if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)
                || (int) substr($date, 0, 4) !== $year
                || ! checkdate((int) substr($date, 5, 2), (int) substr($date, 8, 2), $year)
                || $title === ''
                || mb_strlen($title) > 150) {
                throw new UnexpectedValueException('The national holiday provider returned an invalid holiday entry.');
            }

            $localName = $holiday['localName'] ?? null;
            $description = 'National public holiday in the Philippines.';
            if (is_string($localName) && trim($localName) !== '' && trim($localName) !== $title) {
                $description .= ' Local name: '.trim($localName).'.';
            }

            $events[] = [
                'title' => $title,
                'description' => $description,
                'date' => $date,
                'location' => 'Philippines',
                'source' => 'Nager.Date',
            ];
        }

        $events[] = [
            'title' => 'Dasmariñas City Holiday',
            'description' => 'Local holiday observed in Dasmariñas City, Cavite.',
            'date' => "{$year}-11-26",
            'location' => 'Dasmariñas City, Cavite',
            'source' => 'Dasmariñas City',
        ];

        return DB::transaction(function () use ($events, $actor): array {
            $created = 0;
            $skipped = 0;

            foreach ($events as $holiday) {
                $day = Carbon::createFromFormat('!Y-m-d', $holiday['date'], config('app.display_timezone'));
                $alreadyExists = CalendarEvent::query()
                    ->whereBetween('starts_at', [$day->copy()->utc(), $day->copy()->endOfDay()->utc()])
                    ->where('title', $holiday['title'])
                    ->exists();

                if ($alreadyExists) {
                    $skipped++;

                    continue;
                }

                $event = new CalendarEvent([
                    'title' => $holiday['title'],
                    'description' => $holiday['description'],
                    'starts_at' => $day->utc(),
                    'location' => $holiday['location'],
                ]);
                $event->created_by = $actor->id;
                $event->is_all_day = true;
                $event->is_public = true;
                $event->save();

                AuditLog::record('event.created', $event, [
                    'source' => 'holiday_import',
                    'provider' => $holiday['source'],
                    'holiday_year' => (int) substr($holiday['date'], 0, 4),
                ], $actor);

                $created++;
            }

            return ['created' => $created, 'skipped' => $skipped];
        });
    }
}
