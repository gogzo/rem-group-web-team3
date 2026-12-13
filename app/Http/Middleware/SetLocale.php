<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sets the app language from the route group it is attached to:
 * `locale:en` on the unprefixed routes, `locale:mk` on the /mk routes.
 */
class SetLocale
{
    public const LOCALES = ['en', 'mk'];

    public function handle(Request $request, Closure $next, string $locale = 'en'): Response
    {
        app()->setLocale(in_array($locale, self::LOCALES, true) ? $locale : 'en');

        return $next($request);
    }
}
