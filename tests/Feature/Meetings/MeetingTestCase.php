<?php

namespace Tests\Feature\Meetings;

use App\Enums\InquiryTopic;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Models\Area;
use App\Models\Inquiry;
use App\Models\Meeting;
use App\Models\Property;
use App\Models\SiteSetting;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Shared fixtures. The clock is frozen on Monday 4 January 2027, 08:00 in Skopje (07:00 UTC) with the default
 * business hours (Mon–Fri 09:00–18:00, lunch 13–14, 30-minute grid, 15-minute buffer, 24 h notice), so the
 * earliest bookable slot is Tuesday 5 January, 09:00.
 */
abstract class MeetingTestCase extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(CarbonImmutable::parse('2027-01-04 08:00', 'Europe/Skopje'));
        SiteSetting::create([
            'phone' => '+389 70 000 000',
            'email' => 'office@rem.test',
            'address' => ['en' => 'Sv. Kiril i Metodij 3, Skopje', 'mk' => 'Св. Кирил и Методиј 3, Скопје'],
            'service_area' => ['en' => 'Skopje', 'mk' => 'Скопје'],
        ]);
        $this->admin = $this->makeAdmin('Ana Admin', 'ana@rem.test');
    }

    protected function makeAdmin(string $name, string $email): User
    {
        $user = User::factory()->create(['name' => $name, 'email' => $email]);
        $user->forceFill(['is_admin' => true])->save();

        return $user;
    }

    /** A Skopje-time moment. */
    protected function at(string $time): CarbonImmutable
    {
        return CarbonImmutable::parse($time, 'Europe/Skopje');
    }

    protected function property(): Property
    {
        $area = Area::create(['slug' => 'centar', 'label' => ['en' => 'Centar', 'mk' => 'Центар']]);

        return Property::create([
            'slug' => 'river-view', 'area_id' => $area->id, 'type' => 'apartment', 'deal' => 'sale',
            'name' => ['en' => 'River View Apartment', 'mk' => 'Стан со поглед на реката'],
            'location' => ['en' => 'Centar, Skopje', 'mk' => 'Центар, Скопје'],
            'description' => ['en' => '-', 'mk' => '-'],
            'beds' => 2, 'baths' => 1, 'size' => 70, 'price' => 150000,
        ]);
    }

    protected function inquiry(array $attributes = []): Inquiry
    {
        return Inquiry::create([
            'topic' => InquiryTopic::Buy, 'lang' => 'en', 'name' => 'Luka Novak', 'email' => 'luka@example.com',
            'phone' => '+386 41 222 333', 'message' => 'We want to buy a flat.', 'details' => ['area' => 'centar'],
            ...$attributes,
        ]);
    }

    /** A meeting saved quietly (no model events, so no email) unless $events. */
    protected function meeting(array $attributes = [], bool $events = false): Meeting
    {
        $meeting = new Meeting([
            'user_id' => $this->admin->id, 'title' => 'Viewing: River View', 'client_name' => 'Luka Novak',
            'client_email' => 'luka@example.com', 'starts_at' => $this->at('2027-01-05 10:00')->utc(),
            'ends_at' => $this->at('2027-01-05 11:00')->utc(), 'location' => MeetingLocation::Office,
            'status' => MeetingStatus::Scheduled, 'locale' => 'en', ...$attributes,
        ]);
        $events ? $meeting->save() : $meeting->saveQuietly();

        return $meeting;
    }
}
