<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('topic', 30)->index(); // App\Enums\InquiryTopic (validated in the app)
            $table->foreignId('property_id')->nullable()->constrained()->nullOnDelete();
            $table->enum('lang', ['en', 'mk']);
            $table->string('name');
            $table->string('email');
            $table->string('phone', 50)->nullable();
            $table->text('message')->nullable();
            $table->jsonb('details')->default('{}'); // topic-specific fields from the form
            $table->enum('status', ['new', 'contacted', 'closed'])->default('new'); // App\Enums\InquiryStatus
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inquiries');
    }
};
