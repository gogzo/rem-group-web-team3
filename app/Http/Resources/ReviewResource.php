<?php

namespace App\Http\Resources;

use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Review — shape of the design's REVIEWS entries (only visible reviews are ever sent). */
class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'text' => $this->text,
            'name' => $this->name,
            'category' => $this->category,
            'rating' => $this->rating,
            'placeholder' => false,
        ];
    }
}
