<?php

namespace App\Models;

use App\Enums\Deal;
use App\Enums\PropertyType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Property extends Model
{
    protected $fillable = [
        'slug', 'name', 'location', 'description', 'area_id', 'type', 'deal', 'beds', 'baths', 'size', 'price',
        'floor', 'year', 'external_url', 'is_sample', 'is_managed', 'is_featured', 'is_published', 'sort_order', 'images',
    ];

    protected function casts(): array
    {
        return [
            'name' => 'array',
            'location' => 'array',
            'description' => 'array',
            'images' => 'array',
            'type' => PropertyType::class,
            'deal' => Deal::class,
            'beds' => 'integer',
            'baths' => 'integer',
            'size' => 'integer',
            'price' => 'integer',
            'year' => 'integer',
            'is_sample' => 'boolean',
            'is_managed' => 'boolean',
            'is_featured' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    /** Amenities in this property's own display order. */
    public function amenities(): BelongsToMany
    {
        return $this->belongsToMany(Amenity::class)->withPivot('sort_order')->orderByPivot('sort_order');
    }

    public function scopePublished(Builder $query): void
    {
        $query->where('is_published', true);
    }

    /** The site's default ("Featured") order: REM's own listings first, then the admin's order. */
    public function scopeOrdered(Builder $query): void
    {
        $query->orderByDesc('is_featured')->orderBy('sort_order')->orderBy('id');
    }
}
