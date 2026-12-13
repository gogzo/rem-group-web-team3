<?php

namespace App\Support\Meetings;

use App\Models\Meeting;

/** Google Calendar's "add event" link (no API, no login on our side): the client adds the event themselves. */
class GoogleCalendarLink
{
    public static function for(Meeting $meeting, string $text, string $details, ?string $location): string
    {
        $params = [
            'action' => 'TEMPLATE',
            'text' => $text,
            // UTC start/end; the slash between them must stay literal.
            'dates' => Ics::utc($meeting->starts_at).'/'.Ics::utc($meeting->ends_at),
            'details' => $details,
            'location' => $location ?? '',
            'ctz' => config('rem.display_timezone'),
        ];

        $query = [];
        foreach ($params as $key => $value) {
            $query[] = $key.'='.($key === 'dates' ? $value : rawurlencode($value));
        }

        return 'https://calendar.google.com/calendar/render?'.implode('&', $query);
    }
}
