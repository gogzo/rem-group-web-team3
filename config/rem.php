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

    /*
     * AI meeting scheduler: any OpenAI-compatible Chat Completions API (Groq by default; OpenRouter, Ollama or a
     * paid provider by changing .env only). Off unless AI_SCHEDULER_ENABLED=true and a key is set.
     */
    'ai' => [
        'enabled' => (bool) env('AI_SCHEDULER_ENABLED', false),
        'base_url' => rtrim((string) env('AI_BASE_URL', 'https://api.groq.com/openai/v1'), '/'),
        'api_key' => env('AI_API_KEY'),
        'model' => env('AI_MODEL', 'openai/gpt-oss-120b'),
        // Sent as reasoning_effort when set (gpt-oss models on Groq); leave empty for models without it.
        'reasoning_effort' => env('AI_REASONING_EFFORT', 'low'),
        // strict json_schema answers; set false for providers/models that only support JSON mode.
        'strict_schema' => (bool) env('AI_STRICT_SCHEMA', true),
        'timeout' => (int) env('AI_TIMEOUT', 30), // seconds per request
        'max_retry_wait' => 30, // longest wait honoured from a retry-after header, in seconds
    ],
];
