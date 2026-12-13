<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** A single row with REM's contact details (replaces the design's CONTACT constant). */
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('phone', 50);
            $table->string('email');
            $table->string('instagram', 100)->nullable(); // handle, e.g. "@remrealestate.mk"
            $table->string('whatsapp', 30)->nullable(); // digits only, international format
            $table->jsonb('address');
            $table->jsonb('service_area');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};
