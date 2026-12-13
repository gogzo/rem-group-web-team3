<?php

namespace App\Filament\Widgets;

use App\Enums\InquiryStatus;
use App\Filament\Resources\Inquiries\InquiryResource;
use App\Filament\Resources\Properties\PropertyResource;
use App\Models\Inquiry;
use App\Models\Property;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $new = Inquiry::where('status', InquiryStatus::New)->count();

        return [
            Stat::make('New inquiries', $new)
                ->description($new === 1 ? 'Waiting for a reply' : 'Waiting for replies')
                ->color($new > 0 ? 'danger' : 'gray')
                ->url(InquiryResource::getUrl('index', ['filters' => ['status' => ['value' => InquiryStatus::New->value]]])),
            Stat::make('Inquiries this month', Inquiry::where('created_at', '>=', now()->startOfMonth())->count()),
            Stat::make('Published properties', Property::published()->count())
                ->description(Property::where('is_published', false)->count().' unpublished')
                ->url(PropertyResource::getUrl('index')),
        ];
    }
}
