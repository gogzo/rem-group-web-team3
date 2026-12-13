<?php

namespace App\Http\Resources;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A property in the shape of the design's `Property` type (resources/js/types/models.ts).
 * `id` is the slug, as in data.ts. Lists use the summary; the detail page adds the long fields
 * via PropertyResource::detail().
 *
 * @mixin Property
 */
class PropertyResource extends JsonResource
{
    private bool $detail = false;

    public static function detail(Property $property): self
    {
        $resource = new self($property);
        $resource->detail = true;

        return $resource;
    }

    public function toArray(Request $request): array
    {
        $data = [
            'id' => $this->slug,
            'name' => $this->name,
            'location' => $this->location,
            'area' => $this->area->slug,
            'type' => $this->type->value,
            'deal' => $this->deal->value,
            'beds' => $this->beds,
            'baths' => $this->baths,
            'size' => $this->size,
            'price' => $this->price,
            'sample' => $this->is_sample,
            'managed' => $this->is_managed,
            'images' => array_map(fn (string $path) => storage_url($path), $this->images ?? []),
        ];

        if ($this->detail) {
            $data += [
                'description' => $this->description,
                'amenities' => $this->amenities->map(fn ($a) => $a->label)->values()->all(),
                'floor' => $this->floor,
                'year' => $this->year !== null ? (string) $this->year : null,
                'externalUrl' => $this->external_url ?: null,
                // Shown as "Reference". The design used the list position + 101; the id keeps the same numbers
                // for the seeded listings but stays stable when listings are reordered.
                'reference' => 'REM-'.(100 + $this->id),
            ];
        }

        return $data;
    }
}
