<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

/** State of a meeting's copy in its owner's Google Calendar. Null on the meeting = owner has not connected Google. */
enum GoogleSyncStatus: string implements HasColor, HasLabel
{
    case Pending = 'pending';
    case Synced = 'synced';
    case Failed = 'failed';

    public function getLabel(): string
    {
        return match ($this) {
            self::Pending => 'Sync pending',
            self::Synced => 'Synced',
            self::Failed => 'Sync failed',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Pending => 'warning',
            self::Synced => 'success',
            self::Failed => 'danger',
        };
    }
}
