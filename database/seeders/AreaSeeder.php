<?php

namespace Database\Seeders;

use App\Models\Area;
use Illuminate\Database\Seeder;

class AreaSeeder extends Seeder
{
    public function run(): void
    {
        foreach (DesignData::get('areas') as $i => $a) {
            Area::updateOrCreate(['slug' => $a['value']], ['label' => $a['label'], 'sort_order' => $i + 1]);
        }
    }
}
