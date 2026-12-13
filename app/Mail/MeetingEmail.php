<?php

namespace App\Mail;

use App\Enums\MeetingEmailKind;
use App\Enums\MeetingLocation;
use App\Models\Meeting;
use App\Models\SiteSetting;
use App\Support\Meetings\GoogleCalendarLink;
use App\Support\Meetings\Ics;
use App\Support\Meetings\MailText;
use Illuminate\Mail\Attachment;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\URL;

/** The client's email about a meeting: confirmed, changed or cancelled, in the client's language, with an ICS invite. */
class MeetingEmail extends Mailable
{
    /** resources/views/vendor/mail/html/themes/rem.css */
    public $theme = 'rem';

    public function __construct(public Meeting $meeting, public MeetingEmailKind $emailKind)
    {
        $this->locale($meeting->locale ?: 'en');
    }

    public function envelope(): Envelope
    {
        $site = SiteSetting::current();
        $agent = $this->meeting->user;

        return new Envelope(
            // Replies reach the admin who owns the meeting, or the office.
            replyTo: [$agent?->email ? new Address($agent->email, $agent->name) : new Address($site->email, 'REM Real Estate')],
            subject: __('meeting.subject_'.$this->emailKind->value, ['date' => $this->start()->translatedFormat('j F Y, H:i')]),
        );
    }

    public function content(): Content
    {
        $m = $this->meeting->loadMissing('user', 'property');
        $site = SiteSetting::current();
        $locale = $this->locale;
        $address = $m->clientAddress($locale);
        $active = $this->emailKind !== MeetingEmailKind::Cancelled;

        return new Content(markdown: 'mail.meeting', with: [
            'kind' => $this->emailKind->value,
            'firstName' => MailText::md(strtok($m->client_name, ' ') ?: $m->client_name),
            'about' => MailText::md($m->title),
            'when' => MailText::md($this->writtenOutTime()),
            'duration' => $this->duration(),
            'where' => $m->location === MeetingLocation::Online
                ? ($m->google_meet_url ? __('meeting.online') : __('meeting.online_link_later'))
                : MailText::md($address),
            'meetUrl' => $active && $m->location === MeetingLocation::Online ? $m->google_meet_url : null,
            'agent' => MailText::md($m->user?->name ?? 'REM Real Estate'),
            'googleUrl' => $active ? GoogleCalendarLink::for($m, $this->eventTitle(), $this->eventDetails(), $this->eventLocation()) : null,
            'attendingUrl' => $active && $m->starts_at->isFuture() ? $this->responseUrl('attending') : null,
            'rescheduleUrl' => $active && $m->starts_at->isFuture() ? $this->responseUrl('reschedule') : null,
            'office' => MailText::md($site->address[$locale] ?? $site->address['en'] ?? ''),
            'phone' => MailText::md($site->phone),
            'email' => $site->email,
        ]);
    }

    public function attachments(): array
    {
        $method = $this->emailKind === MeetingEmailKind::Cancelled ? 'CANCEL' : 'REQUEST';

        return [
            Attachment::fromData(fn () => Ics::forMeeting($this->meeting, $this->eventTitle(), $this->eventDetails(), $this->eventLocation()), 'invite.ics')
                ->withMime("text/calendar; charset=UTF-8; method={$method}"),
        ];
    }

    /** Signed link to the attendance page, valid until the meeting starts. */
    public function responseUrl(string $answer): string
    {
        return URL::temporarySignedRoute('meeting.respond', $this->meeting->starts_at, ['meeting' => $this->meeting->id, 'answer' => $answer]);
    }

    private function start()
    {
        return $this->meeting->starts_at->copy()->setTimezone(config('rem.display_timezone'))->locale($this->locale ?: 'en');
    }

    /** "Tuesday, 15 December 2026, 16:00–17:00 (Skopje time)", written out in the client's language. */
    private function writtenOutTime(): string
    {
        $start = $this->start();
        $end = $this->meeting->ends_at->copy()->setTimezone(config('rem.display_timezone'));

        return $start->translatedFormat('l, j F Y').', '.$start->format('H:i').'–'.$end->format('H:i').' ('.__('meeting.tz').')';
    }

    private function duration(): string
    {
        $minutes = $this->meeting->durationMinutes();

        return match (true) {
            $minutes === 60 => __('meeting.hour'),
            $minutes > 60 && $minutes % 60 === 0 => __('meeting.hours', ['count' => $minutes / 60]),
            default => __('meeting.minutes', ['count' => $minutes]),
        };
    }

    private function eventTitle(): string
    {
        return __('meeting.event_title', ['title' => $this->meeting->title]);
    }

    private function eventDetails(): string
    {
        $site = SiteSetting::current();

        return __('meeting.ics_details', ['agent' => $this->meeting->user?->name ?? 'REM', 'phone' => $site->phone, 'email' => $site->email])
            .($this->meeting->google_meet_url ? "\n".$this->meeting->google_meet_url : '');
    }

    private function eventLocation(): ?string
    {
        return $this->meeting->location === MeetingLocation::Online
            ? ($this->meeting->google_meet_url ?: __('meeting.online'))
            : $this->meeting->clientAddress($this->locale ?: 'en');
    }
}
