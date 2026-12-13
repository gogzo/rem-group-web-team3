<?php

namespace App\Jobs;

use App\Enums\AiRunOutcome;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Enums\SchedulingStatus;
use App\Models\AiRun;
use App\Models\Inquiry;
use App\Models\Meeting;
use App\Models\SiteSetting;
use App\Scheduling\AiRateLimited;
use App\Scheduling\InvalidProposal;
use App\Scheduling\MeetingAgent;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Str;
use Throwable;

/**
 * Asks the AI scheduler for a meeting proposal for one inquiry and saves it as a Meeting with status "proposed"
 * (no email: an admin confirms first). Runs on the queue, so the public form never waits for it. Any failure leaves
 * the inquiry as "needs manual scheduling"; every run is logged in ai_runs.
 */
class ProposeMeeting implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 1; // retries happen inside (AiClient backoff, one validation retry)

    public int $timeout = 180;

    public function __construct(public int $inquiryId, public bool $manual = false) {}

    public function uniqueId(): string
    {
        return (string) $this->inquiryId;
    }

    public function handle(MeetingAgent $agent): void
    {
        $inquiry = Inquiry::with('property')->find($this->inquiryId);
        if (! $inquiry) {
            return;
        }
        $started = hrtime(true);
        $log = fn (AiRunOutcome $outcome, ?string $error = null, ?Meeting $meeting = null) => AiRun::create([
            'inquiry_id' => $inquiry->id,
            'meeting_id' => $meeting?->id,
            'model' => $agent->client->model(),
            'prompt_tokens' => $agent->client->promptTokens,
            'completion_tokens' => $agent->client->completionTokens,
            'requests' => $agent->client->requests,
            'duration_ms' => (int) ((hrtime(true) - $started) / 1e6),
            'outcome' => $outcome,
            'error' => $error ? Str::limit($error, 990) : null,
        ]);

        if (! config('rem.ai.enabled') || blank(config('rem.ai.api_key'))) {
            $log(AiRunOutcome::Skipped, 'The AI scheduler is turned off (AI_SCHEDULER_ENABLED / AI_API_KEY).');

            return;
        }
        $hasMeeting = $inquiry->meetings()->whereIn('status', [MeetingStatus::Proposed, MeetingStatus::Scheduled])->exists();
        if ($hasMeeting || (! $this->manual && MeetingAgent::skips($inquiry))) {
            $log(AiRunOutcome::Skipped, $hasMeeting ? 'The inquiry already has a meeting.' : 'No meeting needed for this topic.');

            return;
        }

        try {
            $result = $agent->propose($inquiry);
        } catch (AiRateLimited $e) {
            $this->manualScheduling($inquiry);
            $log(AiRunOutcome::RateLimited, $e->getMessage());

            return;
        } catch (InvalidProposal $e) {
            $this->manualScheduling($inquiry);
            $log(AiRunOutcome::Invalid, $e->getMessage());

            return;
        } catch (Throwable $e) {
            report($e);
            $this->manualScheduling($inquiry);
            $log(AiRunOutcome::Error, $e->getMessage());

            return;
        }

        $meeting = $this->save($inquiry, $result);
        $log(AiRunOutcome::Proposed, null, $meeting);
    }

    /** Timeout or a crash outside handle(): the inquiry still ends up with a human. */
    public function failed(?Throwable $e): void
    {
        if ($inquiry = Inquiry::find($this->inquiryId)) {
            $this->manualScheduling($inquiry);
        }
    }

    private function save(Inquiry $inquiry, array $result): Meeting
    {
        $p = $result['proposal'];
        $property = $p['property'];
        $address = match ($p['location']) {
            MeetingLocation::Office => SiteSetting::current()->address['en'] ?? null,
            MeetingLocation::Property => $property?->location['en'] ?? null,
            MeetingLocation::Online => null,
        };

        $meeting = new Meeting([
            'user_id' => $p['user_id'],
            'inquiry_id' => $inquiry->id,
            'property_id' => $property?->id,
            'title' => $p['title'],
            'client_name' => $inquiry->name,
            'client_email' => $inquiry->email,
            'client_phone' => $inquiry->phone,
            'starts_at' => $p['starts_at']->utc(),
            'ends_at' => $p['ends_at']->utc(),
            'location' => $p['location'],
            'address' => $address,
            'status' => MeetingStatus::Proposed,
            'add_meet_link' => $p['location'] === MeetingLocation::Online,
            'locale' => $inquiry->lang,
            'notify_client' => true,
        ]);
        $meeting->forceFill([
            'proposed_by_ai' => true,
            'ai_explanation' => $p['explanation'],
            'ai_alternatives' => array_map(fn ($a) => [
                'starts_at' => $a['starts_at']->utc()->toIso8601String(),
                'ends_at' => $a['ends_at']->utc()->toIso8601String(),
                'user_id' => $a['user_id'],
            ], $result['alternatives']),
        ])->save();

        $inquiry->forceFill(['scheduling_status' => SchedulingStatus::Proposed])->save();

        return $meeting;
    }

    private function manualScheduling(Inquiry $inquiry): void
    {
        $inquiry->forceFill(['scheduling_status' => SchedulingStatus::NeedsManual])->save();
    }
}
