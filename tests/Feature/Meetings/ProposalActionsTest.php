<?php

namespace Tests\Feature\Meetings;

use App\Enums\ClientResponse;
use App\Enums\MeetingEmailKind;
use App\Enums\MeetingStatus;
use App\Enums\SchedulingStatus;
use App\Filament\Resources\Meetings\Pages\EditMeeting;
use App\Filament\Resources\Meetings\Pages\ListMeetings;
use App\Mail\MeetingEmail;
use App\Models\Meeting;
use App\Models\User;
use Filament\Actions\Testing\TestAction;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;

class ProposalActionsTest extends MeetingTestCase
{
    private Meeting $proposal;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $inquiry = $this->inquiry(['scheduling_status' => SchedulingStatus::Proposed]);
        $this->proposal = $this->meeting(['status' => MeetingStatus::Proposed, 'inquiry_id' => $inquiry->id]);
        $this->proposal->forceFill([
            'proposed_by_ai' => true, 'ai_explanation' => 'First free slot.',
            'ai_alternatives' => [['starts_at' => $this->at('2027-01-06 14:00')->utc()->toIso8601String(), 'ends_at' => $this->at('2027-01-06 15:00')->utc()->toIso8601String(), 'user_id' => $this->admin->id]],
        ])->saveQuietly();
        $this->actingAs($this->admin);
    }

    public function test_confirm_books_it_records_who_and_emails_the_client(): void
    {
        Livewire::test(ListMeetings::class)
            ->callAction(TestAction::make('confirmProposal')->table($this->proposal))
            ->assertHasNoErrors();

        $m = $this->proposal->fresh();
        $this->assertSame(MeetingStatus::Scheduled, $m->status);
        $this->assertSame($this->admin->id, $m->confirmed_by);
        $this->assertNotNull($m->confirmed_at);
        $this->assertSame(SchedulingStatus::Scheduled, $m->inquiry->scheduling_status);
        Mail::assertSent(MeetingEmail::class, fn (MeetingEmail $mail) => $mail->emailKind === MeetingEmailKind::Confirmed && $mail->hasTo('luka@example.com'));
    }

    public function test_confirm_is_refused_when_the_slot_was_taken_meanwhile(): void
    {
        $this->meeting(['title' => 'Other', 'starts_at' => $this->at('2027-01-05 10:30')->utc(), 'ends_at' => $this->at('2027-01-05 11:30')->utc()]);

        Livewire::test(ListMeetings::class)->callAction(TestAction::make('confirmProposal')->table($this->proposal));

        $this->assertSame(MeetingStatus::Proposed, $this->proposal->fresh()->status);
        Mail::assertNothingSent();
    }

    public function test_change_and_confirm_saves_the_new_time_and_who_changed_it(): void
    {
        Livewire::test(EditMeeting::class, ['record' => $this->proposal->id])
            ->callAction('changeAndConfirm', data: [
                'starts_at' => '2027-01-06 14:00:00',
                'ends_at' => '2027-01-06 15:00:00',
            ])
            ->assertHasNoFormErrors();

        $m = $this->proposal->fresh();
        $this->assertSame(MeetingStatus::Scheduled, $m->status);
        $this->assertSame('2027-01-06 13:00', $m->starts_at->utc()->format('Y-m-d H:i')); // 14:00 Skopje
        $this->assertSame($this->admin->id, $m->changed_by);
        $this->assertSame($this->admin->id, $m->confirmed_by);
        Mail::assertSent(MeetingEmail::class, 1);
    }

    public function test_reject_keeps_the_record_and_reopens_the_inquiry_without_email(): void
    {
        Livewire::test(ListMeetings::class)
            ->callAction(TestAction::make('rejectProposal')->table($this->proposal), data: ['reason' => 'Client prefers a call']);

        $m = $this->proposal->fresh();
        $this->assertSame(MeetingStatus::Rejected, $m->status);
        $this->assertSame('Client prefers a call', $m->reject_reason);
        $this->assertSame($this->admin->id, $m->rejected_by);
        $this->assertSame(SchedulingStatus::NeedsManual, $m->inquiry->scheduling_status);
        Mail::assertNothingSent();
    }

    public function test_proposal_actions_are_hidden_on_confirmed_meetings(): void
    {
        $scheduled = $this->meeting(['title' => 'Booked', 'starts_at' => $this->at('2027-01-07 10:00')->utc(), 'ends_at' => $this->at('2027-01-07 11:00')->utc()]);

        Livewire::test(ListMeetings::class)
            ->assertActionHidden(TestAction::make('confirmProposal')->table($scheduled))
            ->assertActionHidden(TestAction::make('rejectProposal')->table($scheduled))
            ->assertActionVisible(TestAction::make('confirmProposal')->table($this->proposal));
    }

    public function test_only_admins_reach_the_meetings_pages(): void
    {
        $this->get('/admin/meetings')->assertOk();

        $user = User::factory()->create(); // not an admin
        $this->actingAs($user)->get('/admin/meetings')->assertForbidden();
        $this->actingAs($user)->get('/admin/meetings/'.$this->proposal->id.'/edit')->assertForbidden();

        auth()->logout();
        $this->get('/admin/meetings')->assertRedirect('/admin/login');
    }

    public function test_attendance_link_is_signed_answers_only_on_post_and_expires(): void
    {
        $meeting = $this->meeting(['title' => 'Booked', 'locale' => 'mk', 'starts_at' => $this->at('2027-01-07 10:00')->utc(), 'ends_at' => $this->at('2027-01-07 11:00')->utc()]);
        $url = (new MeetingEmail($meeting, MeetingEmailKind::Confirmed))->responseUrl('attending');
        auth()->logout();

        // Opening the link (as a mail scanner would) only shows the question, in the meeting's language.
        $this->get($url)->assertOk()->assertSee('Да, ќе дојдам');
        $this->assertNull($meeting->fresh()->client_response);

        $this->post($url)->assertOk()->assertSee('забележавме');
        $this->assertSame(ClientResponse::Attending, $meeting->fresh()->client_response);

        // Tampered or unsigned links are refused; so is another meeting's id with this signature.
        $this->get(str_replace('answer=attending', 'answer=reschedule', $url))->assertForbidden();
        $this->get('/meetings/'.$meeting->id.'/respond?answer=attending')->assertForbidden();
        $this->get(str_replace('/meetings/'.$meeting->id.'/', '/meetings/'.$this->proposal->id.'/', $url))->assertForbidden();

        // After the meeting starts the link has expired.
        $this->travelTo($this->at('2027-01-07 10:01'));
        $this->get($url)->assertForbidden();
    }
}
