<?php

namespace App\Models;

use App\Enums\ClientResponse;
use App\Enums\GoogleSyncStatus;
use App\Enums\InquiryStatus;
use App\Enums\MailStatus;
use App\Enums\MeetingEmailKind;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Enums\SchedulingStatus;
use App\Jobs\SendMeetingEmail;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Meeting extends Model
{
    /** Changing one of these on a confirmed meeting sends the client an update. */
    public const CLIENT_FIELDS = ['starts_at', 'ends_at', 'location', 'address'];

    protected $fillable = [
        'user_id', 'inquiry_id', 'property_id', 'title', 'client_name', 'client_email', 'client_phone',
        'starts_at', 'ends_at', 'location', 'address', 'notes', 'status', 'add_meet_link', 'invite_client',
        'locale', 'notify_client',
    ];

    protected $attributes = [
        'status' => 'scheduled',
        'add_meet_link' => false,
        'invite_client' => false,
        'notify_client' => true,
        'ics_sequence' => 0,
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
            'notify_client' => 'boolean',
            'ics_sequence' => 'integer',
            'sync_status' => GoogleSyncStatus::class,
            'synced_at' => 'datetime',
            'mail_status' => MailStatus::class,
            'mail_sent_at' => 'datetime',
            'client_response' => ClientResponse::class,
            'responded_at' => 'datetime',
            'proposed_by_ai' => 'boolean',
            'ai_alternatives' => 'array',
            'confirmed_at' => 'datetime',
            'changed_at' => 'datetime',
            'rejected_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Meeting $meeting) {
            // Client emails go out in the language the inquiry was sent in, unless the admin picked one.
            $meeting->locale ??= $meeting->inquiry?->lang ?? 'en';
            if ($meeting->status === MeetingStatus::Scheduled && auth()->check()) {
                $meeting->confirmed_by ??= auth()->id();
                $meeting->confirmed_at ??= now();
            }
        });

        static::updating(function (Meeting $meeting) {
            $was = $meeting->getOriginal('status');
            $now = $meeting->status;

            if ($was === MeetingStatus::Proposed && $now === MeetingStatus::Scheduled) {
                $meeting->confirmed_by ??= auth()->id();
                $meeting->confirmed_at ??= now();
            }
            // The client's calendar replaces an event when SEQUENCE goes up (RFC 5545).
            if ($was === MeetingStatus::Scheduled
                && ($now === MeetingStatus::Cancelled || ($now === MeetingStatus::Scheduled && $meeting->isDirty(self::CLIENT_FIELDS)))) {
                $meeting->ics_sequence++;
            }
            if (auth()->check() && $meeting->isDirty([...self::CLIENT_FIELDS, 'title', 'user_id'])) {
                $meeting->changed_by = auth()->id();
                $meeting->changed_at = now();
            }
        });

        static::saved(function (Meeting $meeting) {
            if ($meeting->status === MeetingStatus::Scheduled && $meeting->inquiry_id) {
                $inquiry = $meeting->inquiry;
                $inquiry->scheduling_status = SchedulingStatus::Scheduled;
                if ($inquiry->status === InquiryStatus::New) {
                    $inquiry->status = InquiryStatus::Contacted;
                }
                $inquiry->save();
            }

            if ($kind = $meeting->clientEmailKind()) {
                $meeting->queueClientEmail($kind);
            }
        });
    }

    /** Which email this save should send the client (null = none). Read inside the saved event. */
    public function clientEmailKind(): ?MeetingEmailKind
    {
        $now = $this->status;
        if ($this->wasRecentlyCreated && ! $this->wasChanged()) {
            return $now === MeetingStatus::Scheduled ? MeetingEmailKind::Confirmed : null;
        }
        $was = $this->getOriginal('status');

        return match (true) {
            $was === MeetingStatus::Proposed && $now === MeetingStatus::Scheduled => MeetingEmailKind::Confirmed,
            $was === MeetingStatus::Scheduled && $now === MeetingStatus::Cancelled => MeetingEmailKind::Cancelled,
            $was === MeetingStatus::Scheduled && $now === MeetingStatus::Scheduled && $this->isDirty(self::CLIENT_FIELDS) => MeetingEmailKind::Updated,
            default => null,
        };
    }

    /** Queue a client email (after the transaction commits). Nothing happens without consent or an address. */
    public function queueClientEmail(MeetingEmailKind $kind): bool
    {
        if (! $this->notify_client || blank($this->client_email)) {
            return false;
        }
        // Quiet update: no model events, so this does not trigger another email.
        static::query()->whereKey($this->id)->update(['mail_status' => MailStatus::Pending, 'mail_error' => null]);
        $this->mail_status = MailStatus::Pending;
        SendMeetingEmail::dispatch($this->id, $kind, $this->ics_sequence)->afterCommit();

        return true;
    }

    /** The email that fits the meeting's current state, for "Resend". */
    public function currentEmailKind(): ?MeetingEmailKind
    {
        return match ($this->status) {
            MeetingStatus::Scheduled => $this->ics_sequence > 0 ? MeetingEmailKind::Updated : MeetingEmailKind::Confirmed,
            MeetingStatus::Cancelled => MeetingEmailKind::Cancelled,
            default => null,
        };
    }

    /**
     * The place, in the client's language: the office or property line from the site data when the address is
     * still the default suggestion (stored in English), otherwise what the admin typed.
     */
    public function clientAddress(string $locale): ?string
    {
        $office = SiteSetting::current()->address ?? [];
        $property = $this->property?->location ?? [];

        return match (true) {
            $this->location === MeetingLocation::Online => null,
            blank($this->address) && $this->location === MeetingLocation::Office => $office[$locale] ?? $office['en'] ?? null,
            blank($this->address) && $this->location === MeetingLocation::Property => $property[$locale] ?? $property['en'] ?? null,
            $this->address === ($office['en'] ?? null) => $office[$locale] ?? $this->address,
            $this->address === ($property['en'] ?? null) => $property[$locale] ?? $this->address,
            default => $this->address,
        };
    }

    public function durationMinutes(): int
    {
        return (int) $this->starts_at->diffInMinutes($this->ends_at);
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

    public function confirmedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }

    public function rejectedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'rejected_by');
    }

    /** Scheduled meetings starting between now and $days days from now. */
    public function scopeUpcoming(Builder $query, int $days = 7): void
    {
        $query->where('status', MeetingStatus::Scheduled)
            ->whereBetween('starts_at', [now(), now()->addDays($days)])
            ->orderBy('starts_at');
    }

    /** Meetings that hold a slot in someone's diary (for availability and double-booking checks). */
    public function scopeBlocking(Builder $query): void
    {
        $query->whereIn('status', [MeetingStatus::Scheduled, MeetingStatus::Proposed]);
    }
}
