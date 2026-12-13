<?php

namespace Tests\Feature\Meetings;

use App\Enums\MailStatus;
use App\Enums\MeetingEmailKind;
use App\Enums\MeetingStatus;
use App\Jobs\SendMeetingEmail;
use App\Mail\MeetingEmail;
use Illuminate\Support\Facades\Mail;
use RuntimeException;

class MeetingEmailTest extends MeetingTestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
    }

    private function assertKinds(array $kinds): void
    {
        $sent = Mail::sent(MeetingEmail::class)->map(fn (MeetingEmail $m) => $m->emailKind)->all();
        $this->assertSame($kinds, $sent);
    }

    public function test_confirmed_meeting_created_by_an_admin_is_emailed_once(): void
    {
        $this->actingAs($this->admin);
        $meeting = $this->meeting([], events: true);

        $this->assertKinds([MeetingEmailKind::Confirmed]);
        Mail::assertSent(MeetingEmail::class, fn (MeetingEmail $m) => $m->hasTo('luka@example.com'));
        $fresh = $meeting->fresh();
        $this->assertSame(MailStatus::Sent, $fresh->mail_status);
        $this->assertSame($this->admin->id, $fresh->confirmed_by);
    }

    public function test_proposals_are_never_emailed_until_confirmed(): void
    {
        $meeting = $this->meeting(['status' => MeetingStatus::Proposed], events: true);
        $meeting->update(['starts_at' => $this->at('2027-01-05 12:00')->utc(), 'ends_at' => $this->at('2027-01-05 13:00')->utc()]);
        $this->assertKinds([]);

        $meeting->update(['status' => MeetingStatus::Scheduled]);
        $this->assertKinds([MeetingEmailKind::Confirmed]);
    }

    public function test_time_or_place_change_sends_an_update_and_cancelling_a_cancellation(): void
    {
        $meeting = $this->meeting();
        $meeting->update(['notes' => 'internal', 'title' => 'Renamed']);
        $this->assertKinds([]);

        $meeting->update(['address' => 'Another street 1']);
        $meeting->update(['status' => MeetingStatus::Cancelled]);
        $meeting->update(['notes' => 'after cancelling']);
        $this->assertKinds([MeetingEmailKind::Updated, MeetingEmailKind::Cancelled]);
    }

    public function test_no_email_without_consent_or_address_or_for_done_meetings(): void
    {
        $this->meeting(['notify_client' => false], events: true);
        $this->meeting(['client_email' => null], events: true);
        $this->meeting()->update(['status' => MeetingStatus::Done]);
        $this->assertKinds([]);
    }

    public function test_email_is_in_the_clients_language(): void
    {
        $inquiry = $this->inquiry(['lang' => 'mk', 'name' => 'Ана Трајковска']);
        $meeting = $this->meeting(['inquiry_id' => $inquiry->id, 'locale' => null, 'client_name' => 'Ана Трајковска'], events: true);
        $this->assertSame('mk', $meeting->locale);

        $mail = new MeetingEmail($meeting->fresh(), MeetingEmailKind::Confirmed);
        $this->assertSame('mk', $mail->locale);
        $html = $mail->render();
        $this->assertStringContainsString('Вашата средба е потврдена', $html);
        $this->assertStringContainsString('вторник, 5 јануари 2027, 10:00–11:00', $html);
        $this->assertStringContainsString('Св. Кирил и Методиј 3, Скопје', $html); // office address in Macedonian
        $this->assertStringContainsString('calendar.google.com/calendar/render', $html);
        $mail->assertHasSubject('Потврдена средба: 5 јануари 2027, 10:00');

        $en = new MeetingEmail($this->meeting(['locale' => 'en']), MeetingEmailKind::Updated);
        $this->assertStringContainsString('Your meeting has changed', $en->render());
        $invite = $en->attachments()[0];
        $this->assertSame('invite.ics', $invite->as);
        $this->assertSame('text/calendar; charset=UTF-8; method=REQUEST', $invite->mime);
        $ics = $invite->attachWith(fn () => null, fn ($data) => $data());
        $this->assertStringContainsString("METHOD:REQUEST\r\n", $ics);
    }

    public function test_cancellation_has_no_calendar_button_and_a_cancel_invite(): void
    {
        $meeting = $this->meeting(['status' => MeetingStatus::Cancelled]);
        $mail = new MeetingEmail($meeting, MeetingEmailKind::Cancelled);
        $html = $mail->render();

        $this->assertStringContainsString('Your meeting is cancelled', $html);
        $this->assertStringNotContainsString('calendar.google.com', $html);
        $this->assertStringNotContainsString('/respond', $html);
    }

    public function test_client_text_cannot_inject_links_or_html_into_the_email(): void
    {
        $meeting = $this->meeting(['client_name' => '[Click](https://evil.test) <b>x</b>', 'title' => '**Free** <script>alert(1)</script>']);
        $html = (new MeetingEmail($meeting, MeetingEmailKind::Confirmed))->render();

        $this->assertStringNotContainsString('href="https://evil.test"', $html);
        $this->assertStringNotContainsString('<script>', $html);
        $this->assertStringNotContainsString('<b>x</b>', $html);
        $this->assertStringNotContainsString('<strong>Free</strong>', $html);
        $this->assertStringContainsString('[Click](https://evil.test)', $html);
    }

    public function test_a_mail_failure_keeps_the_meeting_and_is_shown_as_failed(): void
    {
        $meeting = $this->meeting();
        $job = new SendMeetingEmail($meeting->id, MeetingEmailKind::Confirmed, 0);
        $job->failed(new RuntimeException('SMTP down'));

        $fresh = $meeting->fresh();
        $this->assertSame(MeetingStatus::Scheduled, $fresh->status);
        $this->assertSame(MailStatus::Failed, $fresh->mail_status);
        $this->assertSame('SMTP down', $fresh->mail_error);
    }

    public function test_an_outdated_queued_email_is_skipped(): void
    {
        $meeting = $this->meeting();
        $meeting->forceFill(['ics_sequence' => 2])->saveQuietly();
        (new SendMeetingEmail($meeting->id, MeetingEmailKind::Confirmed, 1))->handle();
        $this->assertKinds([]);
    }
}
