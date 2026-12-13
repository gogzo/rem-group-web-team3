<?php

namespace App\Http\Controllers;

use App\Enums\Deal;
use App\Http\Resources\PropertyResource;
use App\Http\Resources\ReviewResource;
use App\Http\Resources\ServiceResource;
use App\Models\Property;
use App\Models\Review;
use App\Models\Service;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

/** Pages whose content is mostly in the React components; the services list comes from the shared `site` prop. */
class PageController extends Controller
{
    public function home(): Response
    {
        return Inertia::render('Home', [
            'meta' => Seo::page('home', jsonLd: Seo::agentJsonLd()),
            'properties' => fn () => $this->homeProperties(),
            'dealCounts' => fn () => PropertyController::dealCounts(),
            'reviews' => fn () => ReviewResource::collection(Review::visible()->ordered()->get())->resolve(),
            'faqs' => fn () => $this->faqs(),
        ]);
    }

    public function services(): Response
    {
        return Inertia::render('Services', ['meta' => Seo::page('services')]);
    }

    public function management(): Response
    {
        return Inertia::render('Management', [
            'meta' => Seo::page('management'),
            'faqs' => fn () => $this->faqs(),
        ]);
    }

    public function pricing(): Response
    {
        return Inertia::render('Pricing', [
            'meta' => Seo::page('pricing'),
            // Pricing lists what each service includes, so it needs the full records.
            'services' => fn () => Service::ordered()->get()->map(fn ($s) => ServiceResource::full($s)->resolve())->all(),
            'faqs' => fn () => $this->faqs(),
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('About', ['meta' => Seo::page('about')]);
    }

    /**
     * Motion and interaction prototype (resources/js/pages/Prototype.tsx): a showcase of animations and interactive
     * features on real listings. Not linked from the menu and kept out of search results (noindex, not in the sitemap).
     */
    public function prototype(): Response
    {
        return Inertia::render('Prototype', [
            'meta' => Seo::page('prototype', index: false),
            'properties' => fn () => PropertyResource::collection(
                Property::with('area')->published()->ordered()->limit(12)->get()
            )->resolve(),
            'propertyCount' => fn () => Property::published()->count(),
        ]);
    }

    /**
     * The home page has deal tabs (All / Sale / Rent / Short stay) that each show the first 5 listings.
     * Send the union of those four top-5 lists, in the site order: filtering it by deal in the browser
     * then gives exactly each tab's first 5, without loading every property.
     */
    private function homeProperties(): array
    {
        $ids = collect([null, ...Deal::cases()])
            ->flatMap(fn (?Deal $deal) => Property::published()
                ->when($deal, fn ($q) => $q->where('deal', $deal))
                ->ordered()->limit(5)->pluck('id'))
            ->unique();

        return PropertyResource::collection(
            Property::with('area')->whereKey($ids)->ordered()->get()
        )->resolve();
    }
}
