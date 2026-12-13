<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seeds the content of the design's data.ts and the admin user. Safe to run again: rows are
     * matched by slug (or position) and updated instead of duplicated.
     */
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            SiteSettingSeeder::class,
            AreaSeeder::class,
            ServiceSeeder::class,
            PropertySeeder::class,
            FaqSeeder::class,
            ReviewSeeder::class,
        ]);
    }
}
