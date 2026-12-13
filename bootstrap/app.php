<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetLocale;
use App\Support\Seo;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);
        $middleware->alias([
            'locale' => SetLocale::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Public-site 404s render the design's NotFound page (with header/footer) in the URL's language.
        // An unmatched URL never ran the route middleware, so locale and shared props are set here.
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            if ($response->getStatusCode() !== 404 || $request->expectsJson() || $request->is('admin', 'admin/*')) {
                return $response;
            }
            app()->setLocale($request->segment(1) === 'mk' ? 'mk' : 'en');
            Inertia::share(app(HandleInertiaRequests::class)->share($request));

            return Inertia::render('NotFound', ['meta' => Seo::page('not_found', index: false)])->toResponse($request)->setStatusCode(404);
        });
    })->create();
