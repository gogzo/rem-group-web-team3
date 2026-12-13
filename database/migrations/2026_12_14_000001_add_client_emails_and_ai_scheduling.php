<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Client meeting emails (language, ICS sequence, mail status, attendance answer), the AI scheduler
 * (proposed/rejected statuses, explanation, alternatives, who confirmed/changed/rejected), business hours
 * in Site settings and a log of scheduler runs.
 */
return new class extends Migration
{
    private const STATUSES_BEFORE = ['scheduled', 'done', 'cancelled', 'no_show'];

    private const STATUSES = ['proposed', 'scheduled', 'done', 'cancelled', 'no_show', 'rejected']; // App\Enums\MeetingStatus

    public function up(): void
    {
        $this->statusCheck(self::STATUSES);

        Schema::table('meetings', function (Blueprint $table) {
            $table->enum('locale', ['en', 'mk'])->default('en'); // language of the client emails
            $table->boolean('notify_client')->default(true);
            $table->unsignedInteger('ics_sequence')->default(0); // ICS SEQUENCE: +1 on every update/cancellation
            $table->enum('mail_status', ['pending', 'sent', 'failed'])->nullable(); // App\Enums\MailStatus
            $table->string('mail_error', 500)->nullable();
            $table->timestamp('mail_sent_at')->nullable();
            $table->enum('client_response', ['attending', 'reschedule'])->nullable(); // App\Enums\ClientResponse
            $table->timestamp('responded_at')->nullable();

            $table->boolean('proposed_by_ai')->default(false);
            $table->text('ai_explanation')->nullable();
            $table->jsonb('ai_alternatives')->nullable(); // [{starts_at, ends_at, user_id}] in UTC
            $table->foreignId('confirmed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('confirmed_at')->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('changed_at')->nullable();
            $table->foreignId('rejected_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('rejected_at')->nullable();
            $table->string('reject_reason', 500)->nullable();
        });

        Schema::table('inquiries', function (Blueprint $table) {
            $table->enum('scheduling_status', ['proposed', 'needs_manual', 'scheduled'])->nullable(); // App\Enums\SchedulingStatus
        });

        Schema::table('site_settings', function (Blueprint $table) {
            $table->jsonb('business_hours')->nullable(); // see SiteSetting::businessHours()
        });

        Schema::create('ai_runs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('inquiry_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('meeting_id')->nullable()->constrained()->nullOnDelete();
            $table->string('model', 120);
            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('completion_tokens')->default(0);
            $table->unsignedInteger('duration_ms')->default(0);
            $table->unsignedSmallInteger('requests')->default(0);
            $table->enum('outcome', ['proposed', 'invalid', 'rate_limited', 'error', 'skipped']); // App\Enums\AiRunOutcome
            $table->string('error', 1000)->nullable();
            $table->timestamps();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_runs');
        Schema::table('site_settings', fn (Blueprint $table) => $table->dropColumn('business_hours'));
        Schema::table('inquiries', fn (Blueprint $table) => $table->dropColumn('scheduling_status'));
        Schema::table('meetings', function (Blueprint $table) {
            $table->dropConstrainedForeignId('confirmed_by');
            $table->dropConstrainedForeignId('changed_by');
            $table->dropConstrainedForeignId('rejected_by');
            $table->dropColumn([
                'locale', 'notify_client', 'ics_sequence', 'mail_status', 'mail_error', 'mail_sent_at', 'client_response',
                'responded_at', 'proposed_by_ai', 'ai_explanation', 'ai_alternatives', 'confirmed_at', 'changed_at',
                'rejected_at', 'reject_reason',
            ]);
        });
        DB::table('meetings')->whereIn('status', ['proposed', 'rejected'])->update(['status' => 'cancelled']);
        $this->statusCheck(self::STATUSES_BEFORE);
    }

    /** Laravel's enum() is a varchar with a CHECK constraint named <table>_<column>_check. */
    private function statusCheck(array $values): void
    {
        $list = implode(', ', array_map(fn ($v) => "'{$v}'::character varying", $values));
        DB::statement('ALTER TABLE meetings DROP CONSTRAINT IF EXISTS meetings_status_check');
        DB::statement("ALTER TABLE meetings ADD CONSTRAINT meetings_status_check CHECK (status::text = ANY (ARRAY[{$list}]::text[]))");
    }
};
