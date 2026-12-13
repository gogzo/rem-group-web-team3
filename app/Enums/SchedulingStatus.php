<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

/** Where an inquiry stands with the AI scheduler. Null = the scheduler has not looked at it. */
enum SchedulingStatus: string implements HasColor, HasLabel
{
    case Proposed = 'proposed';
    case NeedsManual = 'needs_manual';
    case Scheduled = 'scheduled';

    public function getLabel(): string
    {
        return match ($this) {
            self::Proposed => 'Meeting proposed',
            self::NeedsManual => 'Needs manual scheduling',
            self::Scheduled => 'Meeting scheduled',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Proposed => 'warning',
            self::NeedsManual => 'danger',
            self::Scheduled => 'success',
        };
    }
}
