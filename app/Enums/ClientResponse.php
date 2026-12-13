<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

/** The client's answer from the buttons in the confirmation email. */
enum ClientResponse: string implements HasColor, HasLabel
{
    case Attending = 'attending';
    case Reschedule = 'reschedule';

    public function getLabel(): string
    {
        return match ($this) {
            self::Attending => 'Client confirmed',
            self::Reschedule => 'Client asks for another time',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Attending => 'success',
            self::Reschedule => 'warning',
        };
    }
}
