<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum MeetingStatus: string implements HasColor, HasLabel
{
    /** Suggested by the AI scheduler; nothing is sent to the client until an admin confirms it. */
    case Proposed = 'proposed';
    case Scheduled = 'scheduled';
    case Done = 'done';
    case Cancelled = 'cancelled';
    case NoShow = 'no_show';
    /** A proposal an admin turned down (kept for the record, hidden from the calendar). */
    case Rejected = 'rejected';

    public function getLabel(): string
    {
        return match ($this) {
            self::Proposed => 'Proposed',
            self::Scheduled => 'Scheduled',
            self::Done => 'Done',
            self::Cancelled => 'Cancelled',
            self::NoShow => 'No-show',
            self::Rejected => 'Rejected',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Proposed => 'warning',
            self::Scheduled => 'primary',
            self::Done => 'success',
            self::Cancelled, self::Rejected => 'gray',
            self::NoShow => 'danger',
        };
    }
}
