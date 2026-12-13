<?php

namespace App\Filament\Resources\AiRuns;

use App\Enums\AiRunOutcome;
use App\Filament\Resources\AiRuns\Pages\ListAiRuns;
use App\Filament\Resources\Inquiries\InquiryResource;
use App\Models\AiRun;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

/** Read-only log of AI scheduler runs (cost and failures). */
class AiRunResource extends Resource
{
    protected static ?string $model = AiRun::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSparkles;

    protected static string|UnitEnum|null $navigationGroup = 'Settings';

    protected static ?string $navigationLabel = 'AI scheduler runs';

    protected static ?int $navigationSort = 10;

    public static function canCreate(): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn ($query) => $query->with('inquiry'))
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('created_at')->label('When')->dateTime('d.m.Y H:i', config('rem.display_timezone'))->sortable(),
                TextColumn::make('inquiry.name')->label('Inquiry')->placeholder('—')
                    ->url(fn (AiRun $record): ?string => $record->inquiry ? InquiryResource::getUrl('view', ['record' => $record->inquiry]) : null),
                TextColumn::make('outcome')->badge(),
                TextColumn::make('model')->color('gray'),
                TextColumn::make('requests')->numeric(),
                TextColumn::make('prompt_tokens')->label('Tokens in')->numeric(),
                TextColumn::make('completion_tokens')->label('Tokens out')->numeric(),
                TextColumn::make('duration_ms')->label('Time')->formatStateUsing(fn (int $state): string => number_format($state / 1000, 1).' s'),
                TextColumn::make('error')->wrap()->limit(140)->placeholder('—')->color('danger'),
            ])
            ->filters([SelectFilter::make('outcome')->options(AiRunOutcome::class)]);
    }

    public static function getPages(): array
    {
        return ['index' => ListAiRuns::route('/')];
    }
}
