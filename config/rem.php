<?php

return [
    /*
     * Timezone for showing dates to REM (emails, admin). Timestamps are stored in UTC (app.timezone).
     */
    'display_timezone' => env('REM_DISPLAY_TIMEZONE', 'Europe/Skopje'),

    /*
     * The admin account created by `php artisan db:seed` (AdminUserSeeder).
     * Read through config (not env()) so it still works when the config is cached.
     */
    'admin' => [
        'name' => env('ADMIN_NAME', 'REM Admin'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
];
