<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A single row with REM's contact details. Read it with SiteSetting::current(). */
class SiteSetting extends Model
{
    protected $fillable = ['phone', 'email', 'instagram', 'whatsapp', 'address', 'service_area'];

    protected function casts(): array
    {
        return ['address' => 'array', 'service_area' => 'array'];
    }

    /** The settings row, loaded once per request. */
    public static function current(): self
    {
        return once(fn () => static::query()->firstOrFail());
    }
}
