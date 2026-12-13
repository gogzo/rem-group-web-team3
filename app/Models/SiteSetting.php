<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/** A single row with REM's contact details. Read it with SiteSetting::current(). */
class SiteSetting extends Model
{
    protected $fillable = ['phone', 'email', 'instagram', 'whatsapp', 'address', 'service_area', 'business_hours'];

    protected function casts(): array
    {
        return ['address' => 'array', 'service_area' => 'array', 'business_hours' => 'array'];
    }

    /** Defaults for business hours; times are Skopje time. Days are ISO weekdays (1 = Monday). */
    public const BUSINESS_HOURS = [
        'days' => [1, 2, 3, 4, 5],
        'open' => '09:00',
        'close' => '18:00',
        'slot_minutes' => 30,
        'buffer_minutes' => 15,
        'lunch_from' => '13:00',
        'lunch_to' => '14:00',
        'min_notice_hours' => 24,
        'holidays' => [],
    ];

    /** Business hours, with defaults for keys that were never saved. */
    public function businessHours(): array
    {
        // Saved values win, also empty ones (an empty lunch break means no lunch break); defaults fill missing keys.
        return array_merge(self::BUSINESS_HOURS, $this->business_hours ?? []);
    }

    /** The settings row, loaded once per request. */
    public static function current(): self
    {
        return once(fn () => static::query()->firstOrFail());
    }
}
