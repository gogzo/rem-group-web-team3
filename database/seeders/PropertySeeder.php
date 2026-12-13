<?php

namespace Database\Seeders;

use App\Models\Amenity;
use App\Models\Area;
use App\Models\Property;
use Illuminate\Database\Seeder;

class PropertySeeder extends Seeder
{
    public function run(): void
    {
        $areas = Area::pluck('id', 'slug');
        $amenityOrder = 0;

        foreach (DesignData::get('properties') as $i => $p) {
            $property = Property::updateOrCreate(['slug' => $p['id']], [
                'name' => $p['name'],
                'location' => $p['location'],
                'description' => $p['description'],
                'area_id' => $areas[$p['area']],
                'type' => $p['type'],
                'deal' => $p['deal'],
                'beds' => $p['beds'],
                'baths' => $p['baths'],
                'size' => $p['size'],
                'price' => $p['price'],
                'floor' => $p['floor'] ?? null,
                'year' => isset($p['year']) ? (int) $p['year'] : null,
                // REM's three real listings are featured; their Airbnb links are filled in from the admin.
                'is_sample' => $p['sample'],
                'is_featured' => ! $p['sample'],
                'is_managed' => $p['managed'] ?? false,
                'is_published' => true,
                'sort_order' => $i + 1,
                'images' => array_map(fn ($img) => DesignData::storeImage($img, 'properties'), $p['images']),
            ]);

            // Amenities are shared rows (matched by their English label); the pivot keeps this listing's order.
            $sync = [];
            foreach ($p['amenities'] as $j => $label) {
                $amenity = Amenity::query()->where('label->en', $label['en'])->first()
                    ?? Amenity::create(['label' => $label, 'sort_order' => ++$amenityOrder]);
                $sync[$amenity->id] = ['sort_order' => $j + 1];
            }
            $property->amenities()->sync($sync);
        }
    }
}
