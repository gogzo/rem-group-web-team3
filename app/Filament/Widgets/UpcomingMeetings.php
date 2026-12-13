<?php

namespace App\Filament\Widgets;

use App\Filament\Pages\Calendar;
use App\Filament\Resources\Meetings\MeetingResource;
use App\Models\Meeting;
use Filament\Actions\Action;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Database\Eloquent\Builder;

/** Scheduled meetings in the next 7 days, next to "Latest inquiries" on the dashboard. */
class UpcomingMeetings extends TableWidget
{
    protected static ?int $sort = 3;

    protected static ?string $heading = 'Upcoming meetings (7 days)';

    public function table(Table $table): Table
    {
        $tz = config('rem.display_timezone');

        return $table
            ->query(fn (): Builder => Meeting::query()->upcoming(7)->with('user'))
            ->paginated(false)
            ->emptyStateHeading('No meetings in the next 7 days')
            ->emptyStateIcon('heroicon-o-calendar-days')
            ->columns([
                TextColumn::make('starts_at')->label('When')->dateTime('D d M, H:i', $tz),
                TextColumn::make('title')->description(fn (Meeting $record): string => $record->client_name)->wrap(),
                TextColumn::make('location')->badge()->color('gray'),
                TextColumn::make('user.name')->label('Owner')
                    ->toggleable(isToggledHiddenByDefault: true), // half-width widget: shown on demand
            ])
            ->recordUrl(fn (Meeting $record): string => MeetingResource::getUrl('edit', ['record' => $record]))
            ->headerActions([
                Action::make('calendar')->label('Calendar')->url(Calendar::getUrl())->link(),
            ]);
    }
}
