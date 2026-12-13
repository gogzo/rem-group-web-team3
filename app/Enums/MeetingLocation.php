<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum MeetingLocation: string implements HasLabel
{
    case Office = 'office';
    case Property = 'property';
    case Online = 'online';

    public function getLabel(): string
    {
        return match ($this) {
            self::Office => 'REM office',
            self::Property => 'At the property',
            self::Online => 'Online',
        };
    }
}
