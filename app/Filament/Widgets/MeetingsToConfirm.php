<?php

namespace App\Filament\Widgets;

use App\Enums\MeetingStatus;
use App\Filament\Resources\Meetings\MeetingActions;
use App\Filament\Resources\Meetings\MeetingResource;
use App\Models\Meeting;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

/** AI proposals waiting for an admin: confirm, change or reject them right from the dashboard. */
class MeetingsToConfirm extends TableWidget
{
    protected static ?int $sort = 0; // above the stats: what needs a decision comes first

    protected int|string|array $columnSpan = 'full';

    protected static ?string $heading = 'Meetings to confirm';

    public static function canView(): bool
    {
        return Meeting::query()->where('status', MeetingStatus::Proposed)->exists();
    }

    public function table(Table $table): Table
    {
        $tz = config('rem.display_timezone');

        return $table
            ->query(Meeting::query()->with(['user', 'inquiry'])->where('status', MeetingStatus::Proposed)->orderBy('starts_at'))
            ->paginated(false)
            ->columns([
                TextColumn::make('starts_at')->label('Proposed time')
                    ->dateTime('D d M, H:i', $tz)
                    ->description(fn (Meeting $record): string => 'until '.$record->ends_at->copy()->setTimezone($tz)->format('H:i')),
                TextColumn::make('title')->wrap()
                    ->description(fn (Meeting $record): string => $record->client_name),
                TextColumn::make('ai_explanation')->label('Why')->wrap()->limit(160)->color('gray'),
                TextColumn::make('user.name')->label('Owner'),
            ])
            ->recordUrl(fn (Meeting $record): string => MeetingResource::getUrl('edit', ['record' => $record]))
            ->recordActions([
                MeetingActions::confirm(),
                MeetingActions::changeAndConfirm(),
                MeetingActions::reject(),
            ]);
    }
}
