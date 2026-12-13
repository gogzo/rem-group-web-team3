<?php

namespace App\Models;

use App\Enums\GoogleSyncStatus;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Meeting extends Model
{
    protected $fillable = [
        'user_id', 'inquiry_id', 'property_id', 'title', 'client_name', 'client_email', 'client_phone',
        'starts_at', 'ends_at', 'location', 'address', 'notes', 'status', 'add_meet_link', 'invite_client',
    ];

    protected $attributes = [
        'status' => 'scheduled',
        'add_meet_link' => false,
        'invite_client' => false,
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'location' => MeetingLocation::class,
            'status' => MeetingStatus::class,
            'add_meet_link' => 'boolean',
            'invite_client' => 'boolean',
            'sync_status' => GoogleSyncStatus::class,
            'synced_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function inquiry(): BelongsTo
    {
        return $this->belongsTo(Inquiry::class);
    }

    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /** Scheduled meetings starting between now and $days days from now. */
    public function scopeUpcoming(Builder $query, int $days = 7): void
    {
        $query->where('status', MeetingStatus::Scheduled)
            ->whereBetween('starts_at', [now(), now()->addDays($days)])
            ->orderBy('starts_at');
    }
}
