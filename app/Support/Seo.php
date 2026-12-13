<?php

namespace App\Support;

use App\Models\SiteSetting;
use Illuminate\Support\Str;

/**
 * Builds the `meta` prop: everything that goes into <head> for one page (title, description, canonical,
 * hreflang, Open Graph, JSON-LD). The same array is rendered twice with the same keys: by Blade
 * (resources/views/partials/seo.blade.php, so crawlers see it in the HTML) and by the React <Seo> component
 * (resources/js/components/Seo.tsx, so Inertia updates it on every visit without a reload).
 *
 * All URLs are absolute and built from APP_URL, so canonical links don't depend on how the site was reached.
 */
final class Seo
{
    /** Meta for a page whose texts live in lang/{en,mk}/seo.php under $key. */
    public static function page(string $key, ?string $jsonLd = null, bool $index = true): array
    {
        return self::make(
            title: __("seo.$key.title"),
            description: __("seo.$key.description"),
            jsonLd: $jsonLd,
            index: $index,
            // The home title already contains the brand name.
            withSuffix: $key !== 'home',
        );
    }

    /**
     * @param  string|null  $image  path on the public disk ("properties/x.jpg") or a site path ("/images/x.jpg")
     */
    public static function make(
        string $title,
        string $description,
        ?string $image = null,
        string $type = 'website',
        ?string $jsonLd = null,
        bool $index = true,
        bool $withSuffix = true,
    ): array {
        $lang = app()->getLocale();
        $path = self::pathWithoutLocale();

        return [
            'title' => $withSuffix ? $title.' — '.__('seo.site_name') : $title,
            'description' => Str::limit(trim(preg_replace('/\s+/', ' ', $description)), 160),
            'robots' => $index ? null : 'noindex, follow',
            'canonical' => self::url($lang, $path),
            'alternates' => [
                'en' => self::url('en', $path),
                'mk' => self::url('mk', $path),
                'x-default' => self::url('en', $path),
            ],
            'siteName' => __('seo.site_name'),
            'type' => $type,
            'image' => self::absolute($image ?? '/images/hero.jpg'),
            'locale' => $lang === 'mk' ? 'mk_MK' : 'en_US',
            'localeAlternate' => $lang === 'mk' ? 'en_US' : 'mk_MK',
            'jsonLd' => $jsonLd,
        ];
    }

    /** RealEstateAgent structured data from the site settings, as a JSON string safe to put inside <script>. */
    public static function agentJsonLd(): string
    {
        $s = SiteSetting::current();
        $lang = app()->getLocale();
        $address = (string) ($s->address[$lang] ?? $s->address['en'] ?? '');
        // "Sv. Kiril i Metodij 3, Skopje" → street + city.
        [$street, $city] = str_contains($address, ',')
            ? [trim(Str::beforeLast($address, ',')), trim(Str::afterLast($address, ','))]
            : [$address, $lang === 'mk' ? 'Скопје' : 'Skopje'];
        $handle = ltrim((string) $s->instagram, '@');

        $data = array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'RealEstateAgent',
            'name' => __('seo.site_name'),
            'url' => self::url($lang, ''),
            'image' => self::absolute('/images/hero.jpg'),
            'telephone' => $s->phone,
            'email' => $s->email,
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => $street,
                'addressLocality' => $city,
                'addressCountry' => 'MK',
            ],
            'sameAs' => $handle !== '' ? ["https://www.instagram.com/{$handle}/"] : null,
        ]);

        // JSON_HEX_TAG turns < and > into < / >, so a value can never close the <script> tag.
        return json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_THROW_ON_ERROR);
    }

    /** Absolute URL of a page in a language: url('mk', '/about') → https://rem.mk/mk/about. */
    public static function url(string $lang, string $path): string
    {
        $path = '/'.ltrim($path, '/');
        $localized = $lang === 'mk' ? '/mk'.($path === '/' ? '' : $path) : $path;

        return rtrim((string) config('app.url'), '/').$localized;
    }

    /** The current path without /mk and without the query string (filters and pages share one canonical URL). */
    private static function pathWithoutLocale(): string
    {
        $path = trim(request()->path(), '/');

        return '/'.preg_replace('#^mk(/|$)#', '', $path);
    }

    private static function absolute(string $image): string
    {
        $path = str_starts_with($image, '/') ? $image : storage_url($image);

        return rtrim((string) config('app.url'), '/').$path;
    }
}
