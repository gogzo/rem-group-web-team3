<?php

namespace App\Http\Controllers;

use App\Enums\Deal;
use App\Enums\PropertyType;
use App\Http\Resources\PropertyResource;
use App\Models\Property;
use App\Support\Seo;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    private const PER_PAGE = 12;

    /** Upper bound for the "Saved" view, which is filtered in the browser (the saved list lives in localStorage). */
    private const SAVED_LIMIT = 200;

    /**
     * /properties with the design's filters, read from the query string:
     * deal, area, type, max (budget), beds (minimum), sort, saved=1 and page.
     * Unknown values are ignored rather than rejected, like the design did.
     */
    public function index(Request $request): Response
    {
        $deal = Deal::tryFrom((string) $request->query('deal'));
        $type = PropertyType::tryFrom((string) $request->query('type'));
        $area = $request->string('area')->limit(100, '')->toString();
        $max = filter_var($request->query('max'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $beds = filter_var($request->query('beds'), FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 20]]);
        $sort = $request->query('sort');

        $query = Property::published()
            ->with('area')
            ->when($deal, fn (Builder $q) => $q->where('deal', $deal))
            ->when($area !== '', fn (Builder $q) => $q->whereRelation('area', 'slug', $area))
            ->when($type, fn (Builder $q) => $q->where('type', $type))
            // As in the design, "Price on request" listings stay in the results under any budget.
            ->when($max, fn (Builder $q) => $q->where(fn (Builder $q) => $q->whereNull('price')->orWhere('price', '<=', $max)))
            ->when($beds, fn (Builder $q) => $q->where('beds', '>=', $beds));

        // Listings without a price go last in both price orders (as in the design); ties keep the featured order.
        match ($sort) {
            'price-asc' => $query->orderByRaw('price asc nulls last'),
            'price-desc' => $query->orderByRaw('price desc nulls last'),
            'size' => $query->orderByDesc('size'),
            default => null,
        };
        $query->ordered();

        if ($request->query('saved') === '1') {
            $items = $query->limit(self::SAVED_LIMIT)->get();
            $page = ['currentPage' => 1, 'lastPage' => 1, 'perPage' => self::SAVED_LIMIT, 'total' => $items->count()];
        } else {
            $paginator = $query->paginate(self::PER_PAGE)->withQueryString();
            $items = $paginator->getCollection();
            $page = [
                'currentPage' => $paginator->currentPage(),
                'lastPage' => $paginator->lastPage(),
                'perPage' => $paginator->perPage(),
                'total' => $paginator->total(),
            ];
        }

        return Inertia::render('Properties', [
            // The saved view depends on the visitor's own list: keep it out of search results.
            'meta' => Seo::page('properties', index: ! $request->boolean('saved')),
            'properties' => ['data' => PropertyResource::collection($items)->resolve(), ...$page],
            'dealCounts' => fn () => self::dealCounts(),
        ]);
    }

    public function show(string $slug): Response
    {
        $property = Property::published()->where('slug', $slug)->with(['area', 'amenities'])->firstOrFail();

        // Previous / next wrap around the full list in the site order, like the design's arrows.
        $slugs = Property::published()->ordered()->pluck('slug');
        $i = $slugs->search($property->slug);
        $count = $slugs->count();

        $similar = Property::published()
            ->with('area')
            ->where('deal', $property->deal)
            ->whereKeyNot($property->id)
            ->ordered()->limit(3)->get();

        $lang = app()->getLocale();

        return Inertia::render('PropertyDetail', [
            'meta' => Seo::make(
                title: $property->name[$lang] ?? $property->name['en'],
                description: $property->description[$lang] ?? $property->description['en'] ?? '',
                image: $property->images[0] ?? null,
            ),
            'property' => PropertyResource::detail($property)->resolve(),
            'prevId' => $slugs[($i - 1 + $count) % $count],
            'nextId' => $slugs[($i + 1) % $count],
            'similar' => PropertyResource::collection($similar)->resolve(),
        ]);
    }

    /** Number of published listings per deal tab, e.g. ['all' => 8, 'sale' => 2, 'rent' => 2, 'short' => 4]. */
    public static function dealCounts(): array
    {
        $counts = Property::published()->toBase()->selectRaw('deal, count(*) as n')->groupBy('deal')->pluck('n', 'deal');

        $result = ['all' => (int) $counts->sum()];
        foreach (Deal::cases() as $deal) {
            $result[$deal->value] = (int) ($counts[$deal->value] ?? 0);
        }

        return $result;
    }
}
