<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('icon', 50); // lucide-react icon name, e.g. "CalendarDays"
            $table->enum('group', ['transactions', 'management', 'care']); // App\Enums\ServiceGroup
            $table->jsonb('name');
            $table->jsonb('short');
            $table->jsonb('intro');
            $table->jsonb('for_whom');
            $table->jsonb('price')->nullable(); // e.g. {"en": "€50 / month", "mk": "€50 / месечно"}
            $table->jsonb('includes')->default('[]'); // list of {"en", "mk"}
            $table->string('image')->nullable(); // path on the public disk
            $table->boolean('is_core')->default(false);
            $table->boolean('is_coming_soon')->default(false);
            $table->unsignedInteger('sort_order')->default(0)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
