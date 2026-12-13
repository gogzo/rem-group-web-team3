<?php

namespace App\Http\Resources;

use App\Models\Area;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Area — shape of the design's AREAS entries. */
class AreaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['value' => $this->slug, 'label' => $this->label];
    }
}
