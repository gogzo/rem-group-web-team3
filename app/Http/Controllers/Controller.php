<?php

namespace App\Http\Controllers;

use App\Http\Resources\FaqResource;
use App\Models\Faq;

abstract class Controller
{
    /** Published FAQs for the pages that show the FAQ section (Home, Management, Pricing, service pages). */
    protected function faqs(): array
    {
        return FaqResource::collection(Faq::published()->ordered()->get())->resolve();
    }
}
