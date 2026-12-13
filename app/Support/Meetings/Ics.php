<?php

namespace App\Support\Meetings;

use App\Enums\MeetingStatus;
use App\Models\Meeting;
use App\Models\SiteSetting;

/**
 * An iCalendar (RFC 5545) invite for one meeting, built by hand: METHOD:REQUEST for a confirmed or changed meeting,
 * METHOD:CANCEL for a cancelled one. UID stays the same for the meeting's whole life; SEQUENCE goes up on every
 * change, so calendar apps replace the event instead of adding a second one.
 */
class Ics
{
    public static function forMeeting(Meeting $meeting, string $summary, string $description, ?string $location): string
    {
        $cancelled = $meeting->status === MeetingStatus::Cancelled;
        $organizer = $meeting->user?->email ?: SiteSetting::current()->email;

        $lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//REM Real Estate//Meetings//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:'.($cancelled ? 'CANCEL' : 'REQUEST'),
            'BEGIN:VEVENT',
            'UID:'.self::uid($meeting),
            'SEQUENCE:'.$meeting->ics_sequence,
            'DTSTAMP:'.self::utc(now()),
            'DTSTART:'.self::utc($meeting->starts_at),
            'DTEND:'.self::utc($meeting->ends_at),
            'SUMMARY:'.self::text($summary),
            'DESCRIPTION:'.self::text($description),
            ...(filled($location) ? ['LOCATION:'.self::text($location)] : []),
            'ORGANIZER;CN='.self::param('REM Real Estate').':mailto:'.$organizer,
            'ATTENDEE;CN='.self::param($meeting->client_name).';ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=FALSE:mailto:'.$meeting->client_email,
            'STATUS:'.($cancelled ? 'CANCELLED' : 'CONFIRMED'),
            'END:VEVENT',
            'END:VCALENDAR',
        ];

        return implode("\r\n", array_map(self::fold(...), $lines))."\r\n";
    }

    public static function uid(Meeting $meeting): string
    {
        return 'meeting-'.$meeting->id.'@'.(parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'rem.mk');
    }

    /** UTC date-time, "20261215T150000Z". */
    public static function utc(\DateTimeInterface $time): string
    {
        return (new \DateTimeImmutable('@'.$time->getTimestamp()))->format('Ymd\THis\Z');
    }

    /** TEXT value escaping: backslash, semicolon, comma, newline. */
    public static function text(string $value): string
    {
        $value = str_replace(["\r\n", "\r"], "\n", $value);

        return str_replace(['\\', ';', ',', "\n"], ['\\\\', '\;', '\,', '\n'], $value);
    }

    /** A parameter value: quoted, with characters that cannot appear in one removed. */
    private static function param(string $value): string
    {
        return '"'.str_replace(['"', "\r", "\n"], ['', ' ', ' '], $value).'"';
    }

    /** Lines longer than 75 octets continue on the next line after CRLF + space, never inside a UTF-8 character. */
    public static function fold(string $line): string
    {
        $out = '';
        $length = 0;
        foreach (mb_str_split($line) as $char) {
            $bytes = strlen($char);
            if ($length + $bytes > 75) {
                $out .= "\r\n ";
                $length = 1;
            }
            $out .= $char;
            $length += $bytes;
        }

        return $out;
    }
}
