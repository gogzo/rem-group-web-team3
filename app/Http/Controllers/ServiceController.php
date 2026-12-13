<?php

namespace App\Http\Controllers;

use App\Http\Resources\ServiceResource;
use App\Models\Service;
use App\Support\Seo;
use Inertia\Inertia;
use Inertia\Response;

class ServiceController extends Controller
{
    public function show(string $slug): Response
    {
        $service = Service::where('slug', $slug)->firstOrFail();

        $lang = app()->getLocale();

        return Inertia::render('ServiceDetail', [
            'meta' => Seo::make(
                title: $service->name[$lang] ?? $service->name['en'],
                description: $service->short[$lang] ?? $service->short['en'] ?? '',
                image: $service->image,
            ),
            'service' => ServiceResource::full($service)->resolve(),
            'faqs' => fn () => $this->faqs(),
        ]);
    }
}
