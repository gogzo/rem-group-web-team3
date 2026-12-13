<?php

namespace App\Filament\Resources\Properties\Schemas;

use App\Enums\Deal;
use App\Enums\PropertyType;
use App\Filament\Support\Translatable;
use App\Models\Amenity;
use App\Models\Area;
use App\Models\Property;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Illuminate\Support\Str;

class PropertyForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make('Listing')->columnSpan(2)->schema([
                Translatable::fields('name', 'Name')->schema([
                    TextInput::make('name.en')->label('English')->required()->maxLength(255)
                        // New listing: suggest a slug from the English name.
                        ->live(onBlur: true)
                        ->afterStateUpdated(function (?string $state, Get $get, Set $set, string $operation) {
                            if ($operation === 'create' && blank($get('slug'))) {
                                $set('slug', Str::slug((string) $state));
                            }
                        }),
                    TextInput::make('name.mk')->label('Macedonian')->required()->maxLength(255),
                ]),
                TextInput::make('slug')
                    ->required()
                    ->maxLength(255)
                    ->alphaDash()
                    ->unique(ignoreRecord: true)
                    ->prefix('/property/')
                    ->helperText('The same in both languages. Changing it breaks old links.'),
                Translatable::fields('location', 'Location line (e.g. "Centar · Exact address on request")'),
                Translatable::fields('description', 'Description', textarea: true, rows: 6),
            ]),

            Section::make('Visibility')->columnSpan(1)->schema([
                Toggle::make('is_published')->label('Published')->default(true)
                    ->helperText('Unpublished listings are hidden from the site (their page returns 404).'),
                Toggle::make('is_featured')->label('Featured')
                    ->helperText('Shown first in the "Featured" order.'),
                Toggle::make('is_managed')->label('Managed by REM')
                    ->helperText('Shows the red "Managed by REM" tag.'),
                Toggle::make('is_sample')->label('Sample listing')
                    ->helperText('Demonstration content: shows the "Sample content" tag.'),
                TextInput::make('external_url')
                    ->label('Airbnb / booking link')
                    ->url()
                    ->maxLength(2048)
                    ->placeholder('https://www.airbnb.com/rooms/...')
                    ->helperText('When set, the property page shows a "Book on Airbnb" button.'),
            ]),

            Section::make('Details')->columnSpan(2)->columns(3)->schema([
                Select::make('deal')->options(Deal::class)->required(),
                Select::make('type')->options(PropertyType::class)->required(),
                Select::make('area_id')
                    ->label('Area')
                    ->relationship('area', 'slug', fn ($query) => $query->ordered())
                    ->getOptionLabelFromRecordUsing(fn (Area $record): string => $record->label['en'] ?? $record->slug)
                    ->required(),
                TextInput::make('beds')->label('Bedrooms')->numeric()->integer()->minValue(0)->maxValue(100)->required(),
                TextInput::make('baths')->label('Bathrooms')->numeric()->integer()->minValue(0)->maxValue(100)->required(),
                TextInput::make('size')->label('Size')->suffix('m²')->numeric()->integer()->minValue(1)->required(),
                TextInput::make('price')
                    ->numeric()->integer()->minValue(0)
                    ->prefix('€')
                    ->helperText('Per month for rent, per night for short stays. Empty = "Price on request".'),
                TextInput::make('floor')->maxLength(20)->placeholder('e.g. 5 / 9'),
                TextInput::make('year')->label('Year built')->numeric()->integer()->minValue(1800)->maxValue(2100),
            ]),

            Section::make('Amenities')->columnSpan(1)->schema([
                Select::make('amenities')
                    ->hiddenLabel()
                    ->multiple()
                    ->preload()
                    ->relationship('amenities', 'id')
                    ->getOptionLabelFromRecordUsing(fn (Amenity $record): string => $record->label['en'] ?? '')
                    ->helperText('Listed on the property page in the order selected here.')
                    // Keep the selection order in the pivot's sort_order.
                    ->saveRelationshipsUsing(function (Property $record, ?array $state) {
                        $record->amenities()->sync(
                            collect($state ?? [])->values()->mapWithKeys(fn ($id, $i) => [$id => ['sort_order' => $i + 1]])->all()
                        );
                    }),
            ]),

            Section::make('Photos')->columnSpanFull()->schema([
                FileUpload::make('images')
                    ->hiddenLabel()
                    ->multiple()
                    ->reorderable()
                    ->appendFiles()
                    ->image()
                    ->maxSize(8192)
                    ->disk('public')
                    ->directory('properties')
                    ->visibility('public')
                    ->panelLayout('grid')
                    ->helperText('Drag to reorder. The first photo is the cover on cards and in link previews.'),
            ]),
        ]);
    }
}
