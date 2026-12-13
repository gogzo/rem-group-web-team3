<?php

namespace App\Filament\Resources\Meetings\Tables;

use App\Enums\GoogleSyncStatus;
use App\Enums\MailStatus;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Filament\Resources\Meetings\MeetingActions;
use App\Models\Meeting;
use App\Models\User;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\Filter;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class MeetingsTable
{
    public static function configure(Table $table): Table
    {
        $tz = config('rem.display_timezone');

        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with(['user', 'property']))
            ->defaultSort('starts_at', 'desc')
            ->columns([
                TextColumn::make('starts_at')->label('When')
                    ->dateTime('D d M Y, H:i', $tz)
                    ->description(fn (Meeting $record): string => 'until '.$record->ends_at->copy()->setTimezone(config('rem.display_timezone'))->format('H:i'))
                    ->sortable(),
                TextColumn::make('title')->searchable()->wrap(),
                TextColumn::make('client_name')->label('Client')
                    ->description(fn (Meeting $record): ?string => $record->client_email)
                    ->searchable(['client_name', 'client_email', 'client_phone']),
                TextColumn::make('location')->badge()->color('gray'),
                TextColumn::make('status')->badge()
                    ->icon(fn (Meeting $record) => $record->proposed_by_ai ? Heroicon::OutlinedSparkles : null)
                    ->tooltip(fn (Meeting $record): ?string => $record->proposed_by_ai ? 'Proposed by the AI scheduler' : null),
                TextColumn::make('mail_status')->label('Email')->badge()->placeholder('—')
                    ->tooltip(fn (Meeting $record): ?string => $record->mail_error)
                    ->toggleable(),
                TextColumn::make('client_response')->label('Answer')->badge()->placeholder('—')->toggleable(),
                TextColumn::make('user.name')->label('Owner')->toggleable(),
                TextColumn::make('sync_status')->label('Google')
                    ->badge()
                    ->placeholder('Not connected')
                    ->tooltip(fn (Meeting $record): ?string => $record->sync_error),
            ])
            ->filters([
                Filter::make('upcoming')->label('Upcoming only')
                    ->query(fn (Builder $query) => $query->where('starts_at', '>=', now())),
                SelectFilter::make('status')->options(MeetingStatus::class),
                SelectFilter::make('location')->options(MeetingLocation::class),
                SelectFilter::make('user_id')->label('Owner')
                    ->options(fn () => User::query()->where('is_admin', true)->orderBy('name')->pluck('name', 'id')),
                SelectFilter::make('mail_status')->label('Email')->options(MailStatus::class),
                SelectFilter::make('sync_status')->label('Google')->options(GoogleSyncStatus::class),
            ])
            ->recordActions([
                MeetingActions::confirm(),
                MeetingActions::changeAndConfirm(),
                MeetingActions::reject(),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
