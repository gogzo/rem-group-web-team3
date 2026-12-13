<?php

namespace Tests\Feature\Meetings;

use App\Enums\MeetingStatus;
use App\Models\Meeting;
use App\Models\SiteSetting;
use App\Models\User;
use App\Scheduling\Availability;
use App\Scheduling\BusyTimes;
use Carbon\CarbonImmutable;
use Illuminate\Support\Once;

class AvailabilityTest extends MeetingTestCase
{
    private function availability(): Availability
    {
        return app(Availability::class);
    }

    private function day(string $date): array
    {
        $from = $this->at($date);

        return $this->availability()->freeRanges($from, $from, [$this->admin->id])[$this->admin->id][$date] ?? [];
    }

    public function test_business_hours_lunch_and_notice(): void
    {
        // Monday: inside the 24-hour notice. Tuesday: the full day minus lunch.
        $this->assertSame([], $this->day('2027-01-04'));
        $this->assertSame([['09:00', '13:00'], ['14:00', '18:00']], $this->day('2027-01-05'));
        // Saturday is not a working day.
        $this->assertSame([], $this->day('2027-01-09'));
    }

    public function test_meetings_block_time_with_the_buffer_and_proposals_count_too(): void
    {
        $this->meeting(); // Tue 10:00–11:00
        $this->meeting(['status' => MeetingStatus::Proposed, 'starts_at' => $this->at('2027-01-05 15:00')->utc(), 'ends_at' => $this->at('2027-01-05 16:00')->utc()]);
        $this->meeting(['status' => MeetingStatus::Cancelled, 'starts_at' => $this->at('2027-01-05 16:30')->utc(), 'ends_at' => $this->at('2027-01-05 17:30')->utc()]);

        $this->assertSame([['09:00', '09:45'], ['11:15', '13:00'], ['14:00', '14:45'], ['16:15', '18:00']], $this->day('2027-01-05'));
    }

    public function test_problem_explains_why_a_slot_cannot_be_booked(): void
    {
        $this->meeting(); // Tue 10:00–11:00
        $a = $this->availability();
        $id = $this->admin->id;

        $this->assertNull($a->problem($id, $this->at('2027-01-05 11:30'), $this->at('2027-01-05 12:30')));
        $this->assertStringContainsString('busy', $a->problem($id, $this->at('2027-01-05 11:00'), $this->at('2027-01-05 11:30')));
        $this->assertStringContainsString('busy', $a->problem($id, $this->at('2027-01-05 09:30'), $this->at('2027-01-05 10:30')));
        $this->assertStringContainsString('outside business hours', $a->problem($id, $this->at('2027-01-05 12:30'), $this->at('2027-01-05 13:30')));
        $this->assertStringContainsString('outside business hours', $a->problem($id, $this->at('2027-01-05 17:30'), $this->at('2027-01-05 18:30')));
        $this->assertStringContainsString('24 hours', $a->problem($id, $this->at('2027-01-04 15:00'), $this->at('2027-01-04 16:00')));
        $this->assertStringContainsString('grid', $a->problem($id, $this->at('2027-01-05 11:40'), $this->at('2027-01-05 12:10')));
        $this->assertStringContainsString('does not exist', $a->problem(99999, $this->at('2027-01-05 11:30'), $this->at('2027-01-05 12:30')));

        // Another admin is free at the same time.
        $other = $this->makeAdmin('Boris Admin', 'boris@rem.test');
        $this->assertNull($a->problem($other->id, $this->at('2027-01-05 10:00'), $this->at('2027-01-05 11:00')));
        // Moving a meeting does not clash with itself.
        $own = Meeting::first();
        $this->assertNull($a->clash($id, $this->at('2027-01-05 10:30'), $this->at('2027-01-05 11:30'), $own->id));
        $this->assertNotNull($a->clash($id, $this->at('2027-01-05 10:30'), $this->at('2027-01-05 11:30')));
    }

    public function test_settings_change_days_hours_holidays_and_grid(): void
    {
        SiteSetting::current()->update(['business_hours' => [
            'days' => [2, 6], 'open' => '10:00:00', 'close' => '14:00:00', 'lunch_from' => null, 'lunch_to' => null,
            'slot_minutes' => 60, 'buffer_minutes' => 0, 'min_notice_hours' => 0, 'holidays' => ['2027-01-12'],
        ]]);
        $this->forgetSettings();

        $this->assertSame([['10:00', '14:00']], $this->day('2027-01-05')); // Tuesday
        $this->assertSame([['10:00', '14:00']], $this->day('2027-01-09')); // Saturday
        $this->assertSame([], $this->day('2027-01-06'));                    // Wednesday
        $this->assertSame([], $this->day('2027-01-12'));                    // holiday
        $this->assertStringContainsString('grid', $this->availability()->problem($this->admin->id, $this->at('2027-01-05 10:30'), $this->at('2027-01-05 11:30')));
    }

    public function test_google_busy_times_are_subtracted(): void
    {
        $this->app->instance(BusyTimes::class, new class($this) implements BusyTimes
        {
            public function __construct(private MeetingTestCase $test) {}

            public function busy(User $user, CarbonImmutable $from, CarbonImmutable $to): array
            {
                return [[CarbonImmutable::parse('2027-01-05 11:00', 'Europe/Skopje')->utc(), CarbonImmutable::parse('2027-01-05 12:00', 'Europe/Skopje')->utc()]];
            }
        });

        $this->assertSame([['09:00', '10:45'], ['12:15', '13:00'], ['14:00', '18:00']], $this->day('2027-01-05'));
    }

    /** SiteSetting::current() is memoised with once(); tests that change settings start a fresh lookup. */
    private function forgetSettings(): void
    {
        Once::flush();
    }
}
