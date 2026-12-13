<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Browser cache for the public pages (HTML and Inertia's JSON visits).
 *
 * Each page gets an ETag (a hash of its content) and "Cache-Control: no-cache, private": the browser keeps
 * the page but asks the server before showing it again. When nothing changed the answer is an empty
 * 304 Not Modified and the browser shows its saved copy, so a returning visitor downloads only what changed.
 * "no-cache" (always ask) rather than a max-age, so a page is never older than the database, and the page
 * shown after the inquiry form's redirect always carries that request's validation errors.
 * "private": only the visitor's browser keeps it, never a shared proxy (the responses set session cookies).
 *
 * Static files (/build, fonts, images) never reach Laravel; their cache headers are set by the web server:
 * public/.htaccess for Apache, docs/deployment.md for nginx.
 */
class RevalidatePages
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $content = $response->getContent();
        if (! $request->isMethodCacheable() || $response->getStatusCode() !== 200 || ! is_string($content) || $content === '') {
            return $response;
        }

        // Weak: the page means the same after the server compresses it (nginx turns strong ETags weak).
        $response->setEtag(hash('xxh128', $content), true);
        $response->headers->addCacheControlDirective('no-cache');
        $response->setPrivate();

        // Apache's mod_deflate sends the ETag back as "<hash>-gzip" (or -br); compare without that suffix.
        $ifNoneMatch = $request->headers->get('If-None-Match');
        if ($ifNoneMatch !== null) {
            $request->headers->set('If-None-Match', preg_replace('/-(gzip|br|zstd)"/', '"', $ifNoneMatch));
        }
        $response->isNotModified($request);

        return $response;
    }
}
