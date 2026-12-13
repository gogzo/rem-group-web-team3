<?php

namespace App\Models;

use App\Enums\InquiryStatus;
use App\Enums\InquiryTopic;
use App\Enums\SchedulingStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Inquiry extends Model
{
    protected $fillable = ['topic', 'property_id', 'lang', 'name', 'email', 'phone', 'message', 'details', 'status'];

    protected $attributes = [
        'details' => '{}',
        'status' => 'new',
    ];

    protected function casts(): array
    {
        return [
            'topic' => InquiryTopic::class,
            'status' => InquiryStatus::class,
            'details' => 'array',
            'scheduling_status' => SchedulingStatus::class,
        ];
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class);
    }
}
