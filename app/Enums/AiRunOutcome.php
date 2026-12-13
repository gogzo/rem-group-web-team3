<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum AiRunOutcome: string implements HasColor, HasLabel
{
    case Proposed = 'proposed';
    case Invalid = 'invalid';
    case RateLimited = 'rate_limited';
    case Error = 'error';
    case Skipped = 'skipped';

    public function getLabel(): string
    {
        return match ($this) {
            self::Proposed => 'Proposed',
            self::Invalid => 'Invalid answer',
            self::RateLimited => 'Rate limited',
            self::Error => 'Error',
            self::Skipped => 'Skipped',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::Proposed => 'success',
            self::Invalid, self::RateLimited => 'warning',
            self::Error => 'danger',
            self::Skipped => 'gray',
        };
    }
}
