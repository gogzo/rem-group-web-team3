<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->jsonb('name');
            $table->jsonb('location');
            $table->jsonb('description');
            $table->foreignId('area_id')->constrained()->restrictOnDelete(); // also creates an index
            // enum() on Postgres = varchar + CHECK constraint. Values mirror App\Enums\PropertyType / Deal.
            $table->enum('type', ['apartment', 'house', 'penthouse', 'studio']);
            $table->enum('deal', ['sale', 'rent', 'short']);
            $table->unsignedSmallInteger('beds');
            $table->unsignedSmallInteger('baths');
            $table->unsignedInteger('size'); // m²
            $table->unsignedInteger('price')->nullable(); // EUR; null = "Price on request"
            $table->string('floor', 20)->nullable(); // e.g. "5 / 9"
            $table->unsignedSmallInteger('year')->nullable();
            $table->string('external_url', 2048)->nullable(); // e.g. the Airbnb listing
            $table->boolean('is_sample')->default(false);
            $table->boolean('is_managed')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->jsonb('images')->default('[]'); // ordered list of paths on the public disk
            $table->timestamps();

            // Columns used by the /properties filters and default ordering.
            $table->index(['is_published', 'deal']);
            $table->index('type');
            $table->index('beds');
            $table->index('price');
            $table->index(['is_featured', 'sort_order']);
        });

        DB::statement('ALTER TABLE properties ADD CONSTRAINT properties_beds_baths_check CHECK (beds >= 0 AND baths >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
