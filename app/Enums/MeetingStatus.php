<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum MeetingStatus: string implements HasColor, HasLabel
{
    case Scheduled = 'scheduled';
    case Done = 'done';
    case Cancelled = 'cancelled';
    case NoShow = 'no_show';

    public function getLabel(): string
    {
        return match ($this) {
            self::Scheduled => 'Scheduled',
            self::Done => 'Done',
            self::Cancelled => 'Cancelled',
            self::NoShow => 'No-show',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Scheduled => 'primary',
            self::Done => 'success',
            self::Cancelled => 'gray',
            self::NoShow => 'warning',
        };
    }
}
