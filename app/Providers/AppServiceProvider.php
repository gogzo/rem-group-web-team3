<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Inquiry form: per IP, 3 a minute and 20 a day. Instead of a bare 429 page, send the visitor
        // back with an error the form shows ("form" key), like a validation error.
        RateLimiter::for('inquiries', function (Request $request) {
            $tooMany = fn () => back()->withErrors(['form' => 'too_many_requests']);

            return [
                Limit::perMinute(3)->by('minute:'.$request->ip())->response($tooMany),
                Limit::perDay(20)->by('day:'.$request->ip())->response($tooMany),
            ];
        });
    }
}
