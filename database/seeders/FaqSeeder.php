<?php

namespace Database\Seeders;

use App\Models\Faq;
use Illuminate\Database\Seeder;

class FaqSeeder extends Seeder
{
    public function run(): void
    {
        foreach (DesignData::get('faqs') as $i => $f) {
            Faq::updateOrCreate(['sort_order' => $i + 1], ['question' => $f['q'], 'answer' => $f['a'], 'is_published' => true]);
        }
    }
}
