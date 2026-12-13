<?php

namespace Database\Seeders;

use App\Models\Review;
use Illuminate\Database\Seeder;

class ReviewSeeder extends Seeder
{
    /** The design's reviews are placeholders: stored for the admin to replace, never shown on the site. */
    public function run(): void
    {
        foreach (DesignData::get('reviews') as $i => $r) {
            Review::updateOrCreate(['sort_order' => $i + 1], [
                'text' => $r['text'],
                'name' => $r['name'],
                'category' => $r['category'],
                'rating' => $r['rating'] ?? null,
                'is_placeholder' => true,
                'is_published' => false,
            ]);
        }
    }
}
