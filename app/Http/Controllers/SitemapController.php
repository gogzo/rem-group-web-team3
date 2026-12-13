<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Service;
use App\Support\Seo;
use Illuminate\Http\Response;

/** /sitemap.xml (every public page in both languages, from the database) and /robots.txt. */
class SitemapController extends Controller
{
    private const STATIC_PAGES = ['/', '/properties', '/services', '/management', '/pricing', '/about', '/contact'];

    public function sitemap(): Response
    {
        // [path, last modified or null]
        $pages = collect(self::STATIC_PAGES)->map(fn (string $p) => [$p, null])
            ->concat(Service::ordered()->get(['slug', 'updated_at'])->map(fn (Service $s) => ['/services/'.$s->slug, $s->updated_at]))
            ->concat(Property::published()->ordered()->get(['slug', 'updated_at'])->map(fn (Property $p) => ['/property/'.$p->slug, $p->updated_at]));

        // One <url> per page and language; each lists both language versions (hreflang), as Google recommends.
        $urls = $pages->flatMap(fn (array $page) => collect(['en', 'mk'])->map(fn (string $lang) => [
            'loc' => Seo::url($lang, $page[0]),
            'lastmod' => $page[1]?->toAtomString(),
            'alternates' => ['en' => Seo::url('en', $page[0]), 'mk' => Seo::url('mk', $page[0]), 'x-default' => Seo::url('en', $page[0])],
        ]));

        return response()->view('sitemap', ['urls' => $urls], 200)->header('Content-Type', 'application/xml; charset=UTF-8');
    }

    public function robots(): Response
    {
        $lines = [
            'User-agent: *',
            'Disallow: /admin',
            '',
            'Sitemap: '.rtrim((string) config('app.url'), '/').'/sitemap.xml',
        ];

        return response(implode("\n", $lines)."\n", 200)->header('Content-Type', 'text/plain; charset=UTF-8');
    }
}
