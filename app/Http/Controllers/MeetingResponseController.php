<?php

namespace App\Http\Controllers;

use App\Enums\ClientResponse;
use App\Enums\MeetingStatus;
use App\Models\Meeting;
use Illuminate\Http\Request;
use Illuminate\View\View;

/**
 * The "I will be there" / "Ask for another time" links in the client email. The URL is signed and expires when the
 * meeting starts (middleware `signed`). GET only shows the question: mail scanners open links, so the answer is
 * saved by the button (POST to the same signed URL).
 */
class MeetingResponseController
{
    public function show(Request $request, Meeting $meeting): View
    {
        return $this->page($request, $meeting, done: false);
    }

    public function store(Request $request, Meeting $meeting): View
    {
        $answer = ClientResponse::tryFrom((string) $request->query('answer')) ?? abort(404);
        if ($this->open($meeting)) {
            // Quiet: recording the answer must not send the client another email.
            $meeting->forceFill(['client_response' => $answer, 'responded_at' => now()])->saveQuietly();
        }

        return $this->page($request, $meeting, done: true);
    }

    private function page(Request $request, Meeting $meeting, bool $done): View
    {
        $answer = ClientResponse::tryFrom((string) $request->query('answer'));
        abort_if($answer === null, 404);
        app()->setLocale($meeting->locale ?: 'en');

        $start = $meeting->starts_at->copy()->setTimezone(config('rem.display_timezone'))->locale(app()->getLocale());

        return view('meeting-response', [
            'meeting' => $meeting,
            'answer' => $answer,
            'open' => $this->open($meeting),
            'done' => $done,
            'when' => $start->translatedFormat('l, j F Y, H:i'),
            'action' => $request->fullUrl(),
        ]);
    }

    private function open(Meeting $meeting): bool
    {
        return $meeting->status === MeetingStatus::Scheduled && $meeting->starts_at->isFuture();
    }
}
