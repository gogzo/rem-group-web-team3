<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum Deal: string implements HasColor, HasLabel
{
    case Sale = 'sale';
    case Rent = 'rent';
    case Short = 'short';

    public function label(): string
    {
        return match ($this) {
            self::Sale => 'For Sale',
            self::Rent => 'For Rent',
            self::Short => 'Short Stay',
        };
    }

    /** Label in the admin (Filament). */
    public function getLabel(): string
    {
        return $this->label();
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Sale => 'danger',
            self::Rent => 'gray',
            self::Short => 'warning',
        };
    }
}
