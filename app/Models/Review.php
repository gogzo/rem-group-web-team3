<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = ['text', 'name', 'category', 'rating', 'is_placeholder', 'is_published', 'sort_order'];

    protected function casts(): array
    {
        return [
            'text' => 'array',
            'name' => 'array',
            'category' => 'array',
            'rating' => 'integer',
            'is_placeholder' => 'boolean',
            'is_published' => 'boolean',
        ];
    }

    /** What the public site may show: published, and never a placeholder. */
    public function scopeVisible(Builder $query): void
    {
        $query->where('is_published', true)->where('is_placeholder', false);
    }

    public function scopeOrdered(Builder $query): void
    {
        $query->orderBy('sort_order')->orderBy('id');
    }
}
