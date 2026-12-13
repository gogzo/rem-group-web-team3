<?php

namespace App\Scheduling;

use App\Models\User;
use Carbon\CarbonImmutable;

/** Busy times from outside REM's own meetings (Google Calendar free/busy once an admin connects Google). */
interface BusyTimes
{
    /** @return list<array{0: CarbonImmutable, 1: CarbonImmutable}> UTC start/end pairs */
    public function busy(User $user, CarbonImmutable $from, CarbonImmutable $to): array;
}
