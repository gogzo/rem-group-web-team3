<?php

namespace App\Filament\Resources\Reviews;

use App\Filament\Resources\Reviews\Pages\ManageReviews;
use App\Filament\Support\Translatable;
use App\Models\Review;
use BackedEnum;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use UnitEnum;

/**
 * Client reviews. The site shows only reviews that are published AND not placeholders; with none,
 * the reviews section on the home page is hidden.
 */
class ReviewResource extends Resource
{
    protected static ?string $model = Review::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedStar;

    protected static string|UnitEnum|null $navigationGroup = 'Content';

    protected static ?int $navigationSort = 3;

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(1)->components([
            Translatable::fields('text', 'Review', textarea: true, rows: 4),
            Translatable::fields('name', 'Client name'),
            Translatable::fields('category', 'Category (e.g. "Property owner · Management")'),
            Grid::make(3)->schema([
                Select::make('rating')->options([1 => '1', 2 => '2', 3 => '3', 4 => '4', 5 => '5'])->placeholder('No rating'),
                Toggle::make('is_placeholder')
                    ->label('Placeholder')
                    ->default(false)
                    ->helperText('Example text from the design. Placeholders are never shown on the site.'),
                Toggle::make('is_published')->label('Published')->default(false),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->reorderable('sort_order')
            ->defaultSort('sort_order')
            ->columns([
                TextColumn::make('is_placeholder')
                    ->label('Type')
                    ->badge()
                    ->formatStateUsing(fn (bool $state): string => $state ? 'Placeholder' : 'Real')
                    ->color(fn (bool $state): string => $state ? 'danger' : 'success'),
                Translatable::column('name', 'Client'),
                TextColumn::make('text.en')->label('Review')->limit(80)->wrap(),
                TextColumn::make('rating')->placeholder('—'),
                ToggleColumn::make('is_published')->label('Published'),
                TextColumn::make('visible')
                    ->label('On site')
                    ->state(fn (Review $record): string => $record->is_published && ! $record->is_placeholder ? 'Visible' : 'Hidden')
                    ->badge()
                    ->color(fn (string $state): string => $state === 'Visible' ? 'success' : 'gray'),
            ])
            ->filters([
                TernaryFilter::make('is_placeholder')->label('Placeholder'),
                TernaryFilter::make('is_published')->label('Published'),
            ])
            ->recordActions([
                EditAction::make(),
                DeleteAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageReviews::route('/'),
        ];
    }
}
