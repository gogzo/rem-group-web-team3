<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $c = DesignData::get('contact');

        $settings = SiteSetting::query()->first() ?? new SiteSetting;
        $settings->fill([
            'phone' => $c['phone'],
            'email' => $c['email'],
            'instagram' => $c['instagram'],
            'whatsapp' => $c['whatsapp'] ?: null,
            'address' => $c['address'],
            'service_area' => $c['area'],
        ])->save();
    }
}
