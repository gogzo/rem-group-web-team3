<?php

namespace App\Enums;

use Filament\Support\Contracts\HasLabel;

enum ServiceGroup: string implements HasLabel
{
    case Transactions = 'transactions';
    case Management = 'management';
    case Care = 'care';

    public function label(): string
    {
        return match ($this) {
            self::Transactions => 'Transactions',
            self::Management => 'Management',
            self::Care => 'Property care',
        };
    }

    /** Label in the admin (Filament). */
    public function getLabel(): string
    {
        return $this->label();
    }
}
