<?php

namespace App\Filament\Resources\Inquiries\Tables;

use App\Enums\InquiryStatus;
use App\Enums\InquiryTopic;
use App\Filament\Resources\Inquiries\InquiryResource;
use Filament\Actions\ViewAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class InquiriesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('property'))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('created_at')
                    ->label('Received')
                    ->dateTime('d.m.Y H:i', timezone: config('rem.display_timezone'))
                    ->sortable(),
                TextColumn::make('status')->badge()->sortable(),
                TextColumn::make('scheduling_status')->label('Meeting')->badge()->placeholder('—')->toggleable(),
                TextColumn::make('name')
                    ->description(fn ($record): string => $record->email)
                    ->searchable(['name', 'email', 'phone']),
                TextColumn::make('topic')->badge()->color('gray'),
                TextColumn::make('property.name.en')->label('Property')->placeholder('—')->limit(30),
                TextColumn::make('lang')->label('Lang')->formatStateUsing(fn (string $state): string => strtoupper($state)),
            ])
            ->filters([
                SelectFilter::make('status')->options(InquiryStatus::class),
                SelectFilter::make('topic')->options(InquiryTopic::class),
                SelectFilter::make('lang')->label('Language')->options(['en' => 'English', 'mk' => 'Macedonian']),
            ])
            ->recordActions([
                ViewAction::make(),
                InquiryResource::statusAction(),
                InquiryResource::scheduleMeetingAction(),
                InquiryResource::suggestMeetingAction(),
            ]);
    }
}
