<?php

namespace App\Scheduling;

use App\Models\User;
use Carbon\CarbonImmutable;

/** Used until Google Calendar sync exists (calendar phase c): no outside busy times. */
class NoExternalBusyTimes implements BusyTimes
{
    public function busy(User $user, CarbonImmutable $from, CarbonImmutable $to): array
    {
        return [];
    }
}
