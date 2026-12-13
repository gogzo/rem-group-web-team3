<?php

namespace App\Http\Resources;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The design's CONTACT constant, built from the settings row.
 *
 * @mixin SiteSetting
 */
class SiteSettingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $handle = ltrim((string) $this->instagram, '@');

        return [
            'phone' => $this->phone,
            'phoneHref' => 'tel:'.preg_replace('/[^\d+]/', '', $this->phone),
            'email' => $this->email,
            'instagram' => $this->instagram ?? '',
            'instagramHref' => $handle !== '' ? "https://www.instagram.com/{$handle}/" : '',
            'whatsapp' => $this->whatsapp ?? '',
            'address' => $this->address,
            'area' => $this->service_area,
        ];
    }
}
