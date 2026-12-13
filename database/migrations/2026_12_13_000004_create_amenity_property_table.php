<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('amenity_property', function (Blueprint $table) {
            $table->foreignId('property_id')->constrained()->cascadeOnDelete();
            $table->foreignId('amenity_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('sort_order')->default(0); // amenities are listed in a per-property order
            $table->primary(['property_id', 'amenity_id']);
            $table->index('amenity_id'); // the primary key covers lookups by property_id
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('amenity_property');
    }
};
