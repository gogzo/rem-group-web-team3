<?php

namespace App\Http\Controllers;

use App\Http\Resources\PropertyResource;
use App\Models\Property;
use App\Support\Seo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    /** /contact?property=<slug> preselects an inquiry about that (published) property. */
    public function show(Request $request): Response
    {
        $slug = $request->query('property');
        $property = is_string($slug) && $slug !== ''
            ? Property::published()->with('area')->where('slug', $slug)->first()
            : null;

        return Inertia::render('Contact', [
            'meta' => Seo::page('contact', jsonLd: Seo::agentJsonLd()),
            'inquiryProperty' => $property ? (new PropertyResource($property))->resolve() : null,
        ]);
    }
}
