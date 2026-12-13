<?php

namespace App\Providers;

use App\Scheduling\BusyTimes;
use App\Scheduling\NoExternalBusyTimes;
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
        // Outside busy times for the scheduler. Swap for the Google free/busy source in calendar phase c.
        $this->app->bind(BusyTimes::class, NoExternalBusyTimes::class);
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
