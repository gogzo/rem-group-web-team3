<?php

namespace App\Http\Controllers;

use App\Enums\InquiryTopic;
use App\Jobs\ProposeMeeting;
use App\Mail\NewInquiry;
use App\Models\Inquiry;
use App\Models\Property;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Throwable;

use function Illuminate\Support\defer;

class InquiryController extends Controller
{
    /** Name of the hidden field bots tend to fill in (see InquiryForm.tsx). */
    public const HONEYPOT = 'website';

    /**
     * POST /inquiries (and /mk/inquiries): saves an inquiry from the site's form and notifies REM.
     * Rate limited by the "inquiries" limiter (AppServiceProvider). On success Inertia gets a redirect
     * back to the same page; validation errors come back in the shared `errors` prop.
     */
    public function store(Request $request): RedirectResponse
    {
        // A filled honeypot means a bot: answer like a success, so it learns nothing, but save nothing.
        if (filled($request->input(self::HONEYPOT))) {
            return back();
        }

        $data = $request->validate([
            'topic' => ['required', Rule::enum(InquiryTopic::class)],
            'property' => [
                'nullable', 'string', 'required_if:topic,property',
                Rule::exists('properties', 'slug')->where('is_published', true),
            ],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:190'],
            'phone' => ['nullable', 'string', 'max:50'],
            'message' => ['nullable', 'string', 'max:5000'],
            'details' => ['nullable', 'array'],
            'details.*' => ['nullable', 'string', 'max:200'],
        ]);

        $topic = InquiryTopic::from($data['topic']);

        // Keep only the fields that belong to this topic, and drop empty ones.
        $details = array_filter(
            Arr::only($data['details'] ?? [], array_keys($topic->fields())),
            fn ($value) => $value !== null && $value !== '',
        );

        $inquiry = Inquiry::create([
            'topic' => $topic,
            'property_id' => $topic === InquiryTopic::Property
                ? Property::where('slug', $data['property'])->value('id')
                : null,
            'lang' => app()->getLocale(),
            'name' => trim($data['name']),
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'message' => $data['message'] ?? null,
            'details' => $details,
        ]);

        // AI scheduler: a queued job proposes a meeting for an admin to confirm. Queuing is one insert; if even that
        // fails, the inquiry is saved anyway and REM schedules by hand.
        if (config('rem.ai.enabled')) {
            try {
                ProposeMeeting::dispatch($inquiry->id);
            } catch (Throwable $e) {
                report($e);
            }
        }

        // Notify REM after the response has been sent (defer), so the visitor does not wait for the mail.
        // The inquiry is already saved: a mail problem is logged and does not cost the visitor their message.
        defer(function () use ($inquiry) {
            try {
                Mail::to(SiteSetting::current()->email)->send(new NewInquiry($inquiry));
            } catch (Throwable $e) {
                report($e);
            }
        });

        return back();
    }
}
