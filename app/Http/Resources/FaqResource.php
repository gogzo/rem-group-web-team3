<?php

namespace App\Http\Resources;

use App\Models\Faq;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Faq — shape of the design's FAQS entries. */
class FaqResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['q' => $this->question, 'a' => $this->answer];
    }
}
