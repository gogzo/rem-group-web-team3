<?php

namespace App\Models;

use App\Enums\ServiceGroup;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $fillable = [
        'slug', 'icon', 'group', 'name', 'short', 'intro', 'for_whom', 'price', 'includes', 'image',
        'is_core', 'is_coming_soon', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'group' => ServiceGroup::class,
            'name' => 'array',
            'short' => 'array',
            'intro' => 'array',
            'for_whom' => 'array',
            'price' => 'array',
            'includes' => 'array',
            'is_core' => 'boolean',
            'is_coming_soon' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        // The admin form always sends price.en / price.mk; two empty fields mean "no fixed price" (null),
        // which the site shows as "Tailored proposal".
        static::saving(function (Service $service) {
            $price = $service->price;
            if (is_array($price) && blank($price['en'] ?? null) && blank($price['mk'] ?? null)) {
                $service->price = null;
            }
        });
    }

    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }
}
