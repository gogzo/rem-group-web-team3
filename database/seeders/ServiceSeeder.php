<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        foreach (DesignData::get('services') as $i => $s) {
            Service::updateOrCreate(['slug' => $s['slug']], [
                'icon' => $s['icon'],
                'group' => $s['group'],
                'name' => $s['name'],
                'short' => $s['short'],
                'intro' => $s['intro'],
                'for_whom' => $s['forWhom'],
                'price' => $s['price'] ?? null,
                'includes' => $s['includes'],
                'image' => DesignData::storeImage($s['image'], 'services'),
                'is_core' => $s['core'] ?? false,
                'is_coming_soon' => $s['comingSoon'] ?? false,
                'sort_order' => $i + 1,
            ]);
        }
    }
}
