<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum PropertyType: string implements HasLabel
{
    case Apartment = 'apartment';
    case House = 'house';
    case Penthouse = 'penthouse';
    case Studio = 'studio';

    public function label(): string
    {
        return match ($this) {
            self::Apartment => 'Apartment',
            self::House => 'House / Villa',
            self::Penthouse => 'Penthouse',
            self::Studio => 'Studio',
        };
    }

    /** Label in the admin (Filament). */
    public function getLabel(): string
    {
        return $this->label();
    }
}
