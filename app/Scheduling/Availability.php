<?php

namespace App\Scheduling;

use App\Models\Meeting;
use App\Models\SiteSetting;
use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * Free time per admin: business hours (Site settings) minus lunch, holidays and the minimum notice, minus every
 * scheduled or proposed meeting (widened by the buffer) and outside busy times (Google, later).
 * Dates and times in and out are Skopje time; the database is UTC.
 */
class Availability
{
    public function __construct(private BusyTimes $external) {}

    /** @return array<string, mixed> business hours with defaults, times as "HH:MM" */
    public function rules(): array
    {
        $rules = SiteSetting::current()->businessHours();
        foreach (['open', 'close', 'lunch_from', 'lunch_to'] as $key) {
            $rules[$key] = filled($rules[$key] ?? null) ? substr((string) $rules[$key], 0, 5) : null;
        }
        $rules['days'] = array_map('intval', (array) $rules['days']);
        $rules['holidays'] = array_values((array) ($rules['holidays'] ?? []));

        return $rules;
    }

    /**
     * Free ranges per admin and day, e.g. [3 => ['2026-12-15' => [['09:00', '12:15'], ['15:15', '18:00']]]].
     * Ranges shorter than the time grid are left out.
     *
     * @param  list<int>  $userIds
     * @return array<int, array<string, list<array{0: string, 1: string}>>>
     */
    public function freeRanges(CarbonImmutable $fromDate, CarbonImmutable $toDate, array $userIds): array
    {
        $tz = $this->tz();
        $rules = $this->rules();
        $from = $fromDate->setTimezone($tz)->startOfDay();
        $to = $toDate->setTimezone($tz)->endOfDay();
        $out = [];

        foreach (User::query()->whereIn('id', $userIds)->where('is_admin', true)->get() as $user) {
            $busy = $this->busyIntervals($user, $from, $to, null, $rules);
            for ($day = $from; $day <= $to; $day = $day->addDay()) {
                $free = $this->subtract($this->windows($day, $rules), $busy);
                $ranges = [];
                foreach ($free as [$start, $end]) {
                    if ($end - $start >= $rules['slot_minutes'] * 60) {
                        $ranges[] = [$this->hm($start), $this->hm($end)];
                    }
                }
                if ($ranges) {
                    $out[$user->id][$day->toDateString()] = $ranges;
                }
            }
        }

        return $out;
    }

    /** Null when an admin can take a meeting at this time, otherwise the reason (fed back to the AI). */
    public function problem(int $userId, CarbonImmutable $start, CarbonImmutable $end, ?int $ignoreMeetingId = null): ?string
    {
        $tz = $this->tz();
        $rules = $this->rules();
        $start = $start->setTimezone($tz);
        $end = $end->setTimezone($tz);
        $user = User::query()->where('is_admin', true)->find($userId);

        if (! $user) {
            return "Admin {$userId} does not exist.";
        }
        if ($end <= $start) {
            return 'The meeting must end after it starts.';
        }
        if ($start->lt(now()->addHours((int) $rules['min_notice_hours']))) {
            return "The start must be at least {$rules['min_notice_hours']} hours from now.";
        }
        if ($start->toDateString() !== $end->toDateString()) {
            return 'The meeting must start and end on the same day.';
        }
        $minutes = $start->hour * 60 + $start->minute;
        if ($minutes % (int) $rules['slot_minutes'] !== 0) {
            return "The start must be on the {$rules['slot_minutes']}-minute grid (e.g. 10:00, 10:{$rules['slot_minutes']}).";
        }

        $s = $start->getTimestamp();
        $e = $end->getTimestamp();
        $inside = false;
        foreach ($this->windows($start->startOfDay(), $rules) as [$ws, $we]) {
            $inside = $inside || ($s >= $ws && $e <= $we);
        }
        if (! $inside) {
            return 'The time is outside business hours (working days '.implode(',', $rules['days']).", {$rules['open']}–{$rules['close']}"
                .($rules['lunch_from'] ? ", lunch {$rules['lunch_from']}–{$rules['lunch_to']}" : '').', holidays closed).';
        }
        foreach ($this->busyIntervals($user, $start->startOfDay(), $start->endOfDay(), $ignoreMeetingId, $rules) as [$bs, $be]) {
            if ($s < $be && $e > $bs) {
                return "Admin {$userId} is busy then (including the {$rules['buffer_minutes']}-minute buffer between meetings).";
            }
        }

        return null;
    }

    /**
     * Null when the admin has no other scheduled or proposed meeting (with buffer) at that time. Used when an admin
     * confirms: unlike problem(), business hours and notice do not apply to a human decision.
     */
    public function clash(int $userId, CarbonImmutable $start, CarbonImmutable $end, ?int $ignoreMeetingId = null): ?string
    {
        $user = User::query()->find($userId);
        if (! $user) {
            return 'The owner does not exist.';
        }
        $rules = $this->rules();
        foreach ($this->busyIntervals($user, $start->subDay(), $end->addDay(), $ignoreMeetingId, $rules) as [$bs, $be]) {
            if ($start->getTimestamp() < $be && $end->getTimestamp() > $bs) {
                return "{$user->name} has another meeting then (or within the {$rules['buffer_minutes']}-minute buffer).";
            }
        }

        return null;
    }

    /** Business-hours windows of one Skopje day as [start, end] Unix timestamps. */
    private function windows(CarbonImmutable $day, array $rules): array
    {
        if (! in_array($day->dayOfWeekIso, $rules['days'], true) || in_array($day->toDateString(), $rules['holidays'], true)) {
            return [];
        }
        $at = fn (string $hm) => $day->setTimeFromTimeString($hm)->getTimestamp();
        $windows = [[$at($rules['open']), $at($rules['close'])]];
        if ($rules['lunch_from'] && $rules['lunch_to']) {
            $windows = $this->subtract($windows, [[$at($rules['lunch_from']), $at($rules['lunch_to'])]]);
        }
        // Minimum notice, rounded up to the grid.
        $grid = (int) $rules['slot_minutes'] * 60;
        $earliest = (int) (ceil(now()->addHours((int) $rules['min_notice_hours'])->getTimestamp() / $grid) * $grid);

        return $this->subtract($windows, [[PHP_INT_MIN, $earliest]]);
    }

    /** Busy intervals (UTC timestamps) of one admin, widened by the buffer on both sides. */
    private function busyIntervals(User $user, CarbonImmutable $from, CarbonImmutable $to, ?int $ignoreMeetingId, array $rules): array
    {
        $buffer = (int) $rules['buffer_minutes'] * 60;
        $intervals = Meeting::query()->blocking()
            ->where('user_id', $user->id)
            ->when($ignoreMeetingId, fn ($q) => $q->whereKeyNot($ignoreMeetingId))
            ->where('starts_at', '<', $to->utc())
            ->where('ends_at', '>', $from->utc())
            ->get(['starts_at', 'ends_at'])
            ->map(fn (Meeting $m) => [$m->starts_at->getTimestamp() - $buffer, $m->ends_at->getTimestamp() + $buffer])
            ->all();

        foreach ($this->external->busy($user, $from->utc(), $to->utc()) as [$s, $e]) {
            $intervals[] = [$s->getTimestamp() - $buffer, $e->getTimestamp() + $buffer];
        }

        return $intervals;
    }

    /** $windows minus $holes; both lists of [start, end]. */
    private function subtract(array $windows, array $holes): array
    {
        foreach ($holes as [$hs, $he]) {
            $next = [];
            foreach ($windows as [$ws, $we]) {
                if ($he <= $ws || $hs >= $we) {
                    $next[] = [$ws, $we];

                    continue;
                }
                if ($hs > $ws) {
                    $next[] = [$ws, $hs];
                }
                if ($he < $we) {
                    $next[] = [$he, $we];
                }
            }
            $windows = $next;
        }

        return $windows;
    }

    private function hm(int $timestamp): string
    {
        return CarbonImmutable::createFromTimestamp($timestamp, $this->tz())->format('H:i');
    }

    private function tz(): string
    {
        return config('rem.display_timezone');
    }
}
