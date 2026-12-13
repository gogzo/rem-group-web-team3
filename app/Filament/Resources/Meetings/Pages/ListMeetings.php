<?php

namespace App\Filament\Resources\Meetings\Pages;

use App\Enums\MeetingStatus;
use App\Filament\Resources\Meetings\MeetingResource;
use App\Models\Meeting;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ListRecords;
use Filament\Schemas\Components\Tabs\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListMeetings extends ListRecords
{
    protected static string $resource = MeetingResource::class;

    public function getTabs(): array
    {
        return [
            'all' => Tab::make('All'),
            'proposals' => Tab::make('Proposals')
                ->badge(fn () => Meeting::query()->where('status', MeetingStatus::Proposed)->count() ?: null)
                ->badgeColor('warning')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('status', MeetingStatus::Proposed)),
            'upcoming' => Tab::make('Upcoming')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('status', MeetingStatus::Scheduled)->where('starts_at', '>=', now())),
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            CreateAction::make(),
        ];
    }
}
