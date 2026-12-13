<?php

namespace App\Filament\Resources\Services\Tables;

use App\Enums\ServiceGroup;
use App\Filament\Support\Translatable;
use App\Models\Service;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class ServicesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            // Drag to reorder: the order of the services list, header menu and footer.
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->columns([
                ImageColumn::make('image')->label('')->disk('public')->square()->imageSize(56),
                Translatable::column('name', 'Name'),
                TextColumn::make('group')->badge()->color('gray'),
                TextColumn::make('price.en')->label('Price')->placeholder('Tailored'),
                IconColumn::make('is_core')->label('Core')->boolean(),
                IconColumn::make('is_coming_soon')->label('Soon')->boolean(),
            ])
            ->filters([
                SelectFilter::make('group')->options(ServiceGroup::class),
            ])
            ->recordActions([
                Action::make('view')
                    ->label('View on site')
                    ->icon('heroicon-o-arrow-top-right-on-square')
                    ->url(fn (Service $record): string => route('en.service', $record->slug))
                    ->openUrlInNewTab(),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
