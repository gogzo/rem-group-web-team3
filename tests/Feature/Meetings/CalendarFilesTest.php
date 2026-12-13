<?php

namespace Tests\Feature\Meetings;

use App\Enums\MeetingStatus;
use App\Support\Meetings\GoogleCalendarLink;
use App\Support\Meetings\Ics;

class CalendarFilesTest extends MeetingTestCase
{
    public function test_google_link_has_utc_dates_timezone_and_encoded_parameters(): void
    {
        $meeting = $this->meeting();
        $url = GoogleCalendarLink::for($meeting, 'Viewing & tour: "Vodno"', "Line 1\nLine 2 #3", 'Sv. Kiril i Metodij 3, Skopje');

        $this->assertStringStartsWith('https://calendar.google.com/calendar/render?action=TEMPLATE&', $url);
        // 10:00–11:00 Skopje (UTC+1 in winter) = 09:00–10:00 UTC, the slash between them literal.
        $this->assertStringContainsString('&dates=20270105T090000Z/20270105T100000Z&', $url);
        $this->assertStringContainsString('&ctz=Europe%2FSkopje', $url);
        $this->assertStringContainsString('text=Viewing%20%26%20tour%3A%20%22Vodno%22', $url);
        $this->assertStringContainsString('details=Line%201%0ALine%202%20%233', $url);
        parse_str(parse_url($url, PHP_URL_QUERY), $query);
        $this->assertSame('Viewing & tour: "Vodno"', $query['text']);
        $this->assertSame('Sv. Kiril i Metodij 3, Skopje', $query['location']);
    }

    public function test_ics_request_has_stable_uid_sequence_utc_times_and_escaping(): void
    {
        $meeting = $this->meeting(['client_name' => 'Luka "LN" Novak']);
        $ics = Ics::forMeeting($meeting, 'Viewing; River, View', "Two\nlines \\ ok", 'Centar, Skopje');

        $this->assertStringStartsWith("BEGIN:VCALENDAR\r\n", $ics);
        $this->assertStringContainsString("\r\nMETHOD:REQUEST\r\n", $ics);
        $this->assertStringContainsString("\r\nUID:meeting-{$meeting->id}@", $ics);
        $this->assertStringContainsString("\r\nSEQUENCE:0\r\n", $ics);
        $this->assertStringContainsString("\r\nDTSTART:20270105T090000Z\r\n", $ics);
        $this->assertStringContainsString("\r\nDTEND:20270105T100000Z\r\n", $ics);
        $this->assertStringContainsString('SUMMARY:Viewing\; River\, View', $ics);
        $this->assertStringContainsString('DESCRIPTION:Two\nlines \\\\ ok', $ics);
        $this->assertStringContainsString('LOCATION:Centar\, Skopje', $ics);
        $this->assertStringContainsString('ATTENDEE;CN="Luka LN Novak"', $ics);
        $this->assertStringContainsString("\r\nSTATUS:CONFIRMED\r\n", $ics);
        $this->assertStringEndsWith("END:VCALENDAR\r\n", $ics);
        $this->assertSame(Ics::uid($meeting), Ics::uid($meeting->fresh()));
    }

    public function test_ics_cancel_and_sequence_after_changes(): void
    {
        $meeting = $this->meeting([], events: true);
        $meeting->update(['starts_at' => $this->at('2027-01-05 11:00')->utc(), 'ends_at' => $this->at('2027-01-05 12:00')->utc()]);
        $this->assertSame(1, $meeting->ics_sequence);
        $meeting->update(['notes' => 'internal note']);
        $this->assertSame(1, $meeting->fresh()->ics_sequence, 'notes are not sent to the client');
        $meeting->update(['status' => MeetingStatus::Cancelled]);
        $this->assertSame(2, $meeting->ics_sequence);

        $ics = Ics::forMeeting($meeting, 'X', 'Y', null);
        $this->assertStringContainsString("\r\nMETHOD:CANCEL\r\n", $ics);
        $this->assertStringContainsString("\r\nSEQUENCE:2\r\n", $ics);
        $this->assertStringContainsString("\r\nSTATUS:CANCELLED\r\n", $ics);
    }

    public function test_long_lines_fold_at_75_octets_without_splitting_utf8(): void
    {
        $line = 'SUMMARY:'.str_repeat('Разгледување ', 12);
        $folded = Ics::fold($line);

        foreach (explode("\r\n", $folded) as $part) {
            $this->assertLessThanOrEqual(75, strlen($part));
            $this->assertTrue(mb_check_encoding($part, 'UTF-8'));
        }
        $this->assertSame($line, str_replace("\r\n ", '', $folded));
    }
}
