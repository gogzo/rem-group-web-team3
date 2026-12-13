<?php

namespace App\Http\Resources;

use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * A service in the shape of the design's `Service` type. The summary (shared with every page for the
 * header, footer and service lists) leaves out the long texts; ServiceResource::full() includes them.
 *
 * @mixin Service
 */
class ServiceResource extends JsonResource
{
    private bool $full = false;

    public static function full(Service $service): self
    {
        $resource = new self($service);
        $resource->full = true;

        return $resource;
    }

    public function toArray(Request $request): array
    {
        $data = [
            'slug' => $this->slug,
            'icon' => $this->icon,
            'group' => $this->group->value,
            'name' => $this->name,
            'short' => $this->short,
            'image' => $this->image ? storage_url($this->image) : '',
            'price' => $this->price,
            'core' => $this->is_core,
            'comingSoon' => $this->is_coming_soon,
        ];

        if ($this->full) {
            $data += [
                'intro' => $this->intro,
                'includes' => $this->includes ?? [],
                'forWhom' => $this->for_whom,
            ];
        }

        return $data;
    }
}
