<?php

namespace App\Http\Middleware;

use App\Http\Resources\AreaResource;
use App\Http\Resources\ServiceResource;
use App\Http\Resources\SiteSettingResource;
use App\Models\Area;
use App\Models\Service;
use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Closures are resolved when the page renders, i.e. after SetLocale has run.
        return [
            ...parent::share($request),
            'lang' => fn () => app()->getLocale(),
            'alternates' => fn () => $this->alternates($request),
            'site' => fn () => $this->site($request),
        ];
    }

    /**
     * Data the layout and many pages need: contact details (the design's CONTACT), the areas (AREAS)
     * and a summary of every service (SERVICES without the long texts) for the header, footer and lists.
     * Three small queries per request.
     */
    private function site(Request $request): array
    {
        return [
            'contact' => (new SiteSettingResource(SiteSetting::current()))->resolve($request),
            'areas' => AreaResource::collection(Area::ordered()->get())->resolve($request),
            'services' => ServiceResource::collection(Service::ordered()->get())->resolve($request),
        ];
    }

    /**
     * The current URL in each language, e.g. /properties?deal=sale and /mk/properties?deal=sale.
     *
     * @return array{en: string, mk: string}
     */
    private function alternates(Request $request): array
    {
        $path = trim($request->path(), '/');
        $rest = preg_replace('#^mk(/|$)#', '', $path);
        $query = $request->getQueryString() ? '?'.$request->getQueryString() : '';

        return [
            'en' => '/'.$rest.$query,
            'mk' => '/mk'.($rest !== '' ? '/'.$rest : '').$query,
        ];
    }
}
