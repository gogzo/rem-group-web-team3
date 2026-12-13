<?php

namespace App\Jobs;

use App\Enums\MailStatus;
use App\Enums\MeetingEmailKind;
use App\Mail\MeetingEmail;
use App\Models\Meeting;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

/**
 * Sends one client email for a meeting. Runs on the queue, after the meeting is saved: a mail problem never undoes
 * the meeting; it shows as "Failed" on the meeting, with a Resend action.
 */
class SendMeetingEmail implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var list<int> */
    public array $backoff = [30, 120];

    public function __construct(public int $meetingId, public MeetingEmailKind $kind, public int $sequence) {}

    public function handle(): void
    {
        $meeting = Meeting::find($this->meetingId);
        // Gone, no consent/address any more, or a newer change has queued a newer email: nothing to send.
        if (! $meeting || ! $meeting->notify_client || blank($meeting->client_email) || $this->sequence < $meeting->ics_sequence) {
            return;
        }

        Mail::to($meeting->client_email, $meeting->client_name)->send(new MeetingEmail($meeting, $this->kind));

        Meeting::query()->whereKey($meeting->id)->update([
            'mail_status' => MailStatus::Sent, 'mail_error' => null, 'mail_sent_at' => now(),
        ]);
    }

    public function failed(Throwable $e): void
    {
        report($e);
        Meeting::query()->whereKey($this->meetingId)->update([
            'mail_status' => MailStatus::Failed, 'mail_error' => Str::limit($e->getMessage(), 490),
        ]);
    }
}
