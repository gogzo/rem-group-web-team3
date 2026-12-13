<?php

namespace App\Filament\Resources\Properties\Tables;

use App\Enums\Deal;
use App\Enums\PropertyType;
use App\Filament\Support\Translatable;
use App\Models\Area;
use App\Models\Property;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

class PropertiesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->with('area'))
            // Drag to reorder = the site's "Featured" order (featured listings still come first on the site).
            ->reorderable('sort_order')
            ->defaultSort(fn (Builder $query) => $query->ordered())
            ->columns([
                ImageColumn::make('images')->label('')->disk('public')->limit(1)->square()->imageSize(56),
                Translatable::column('name', 'Name'),
                TextColumn::make('deal')->badge(),
                TextColumn::make('type'),
                TextColumn::make('area.label.en')->label('Area'),
                TextColumn::make('price')
                    ->money('EUR', locale: 'de')
                    ->placeholder('On request')
                    ->sortable(),
                ToggleColumn::make('is_featured')->label('Featured'),
                ToggleColumn::make('is_published')->label('Published'),
                TextColumn::make('is_sample')
                    ->label('')
                    ->badge()
                    ->formatStateUsing(fn (bool $state): ?string => $state ? 'Sample' : null)
                    ->color('gray'),
            ])
            ->filters([
                SelectFilter::make('deal')->options(Deal::class),
                SelectFilter::make('type')->options(PropertyType::class),
                SelectFilter::make('area_id')
                    ->label('Area')
                    ->options(fn () => Area::ordered()->get()->mapWithKeys(fn (Area $a) => [$a->id => $a->label['en'] ?? $a->slug])),
                TernaryFilter::make('is_published')->label('Published'),
                TernaryFilter::make('is_featured')->label('Featured'),
                TernaryFilter::make('is_sample')->label('Sample'),
            ])
            ->recordActions([
                Action::make('view')
                    ->label('View on site')
                    ->icon('heroicon-o-arrow-top-right-on-square')
                    ->url(fn (Property $record): string => route('en.property', $record->slug))
                    ->openUrlInNewTab()
                    ->visible(fn (Property $record): bool => $record->is_published),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
