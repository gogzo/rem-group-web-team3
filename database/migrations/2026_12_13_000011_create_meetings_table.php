<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meetings', function (Blueprint $table) {
            $table->id();
            // Owner: the admin whose Google Calendar gets the event. Restrict: delete or reassign meetings first.
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('inquiry_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('property_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title');
            $table->string('client_name');
            $table->string('client_email')->nullable();
            $table->string('client_phone', 50)->nullable();
            $table->timestamp('starts_at'); // UTC; shown in config('rem.display_timezone')
            $table->timestamp('ends_at');
            $table->enum('location', ['office', 'property', 'online']); // App\Enums\MeetingLocation
            $table->string('address')->nullable();
            $table->text('notes')->nullable();
            $table->enum('status', ['scheduled', 'done', 'cancelled', 'no_show'])->default('scheduled'); // App\Enums\MeetingStatus
            $table->boolean('add_meet_link')->default(false);
            $table->boolean('invite_client')->default(false);
            // Google Calendar copy (phase c). sync_status null = the owner has not connected Google.
            $table->string('google_event_id')->nullable();
            $table->string('google_meet_url', 2048)->nullable();
            $table->enum('sync_status', ['pending', 'synced', 'failed'])->nullable(); // App\Enums\GoogleSyncStatus
            $table->string('sync_error', 500)->nullable(); // short message only, never a token
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();

            $table->index('starts_at');
            $table->index(['user_id', 'starts_at']);
            $table->index(['status', 'starts_at']);
        });

        DB::statement('ALTER TABLE meetings ADD CONSTRAINT meetings_ends_after_starts CHECK (ends_at > starts_at)');
    }

    public function down(): void
    {
        Schema::dropIfExists('meetings');
    }
};
