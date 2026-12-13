<?php

namespace App\Filament\Resources\Services\Schemas;

use App\Enums\ServiceGroup;
use App\Filament\Support\Translatable;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Illuminate\Support\HtmlString;

class ServiceForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make('Service')->columnSpan(2)->schema([
                Translatable::fields('name', 'Name'),
                TextInput::make('slug')
                    ->required()
                    ->maxLength(100)
                    ->alphaDash()
                    ->unique(ignoreRecord: true)
                    ->prefix('/services/')
                    ->helperText('Some pages (Home, Management, Pricing) link to services by slug: keep the existing ones.'),
                Translatable::fields('short', 'Short description (lists and menu)', textarea: true, rows: 2),
                Translatable::fields('intro', 'Introduction (service page)', textarea: true, rows: 4),
                Translatable::fields('for_whom', 'Who it is for', textarea: true, rows: 2),
                Translatable::fields('price', 'Fixed price (leave both empty for "Tailored proposal")', required: false),
            ]),

            Section::make('Settings')->columnSpan(1)->schema([
                Select::make('group')->options(ServiceGroup::class)->required(),
                TextInput::make('icon')
                    ->required()
                    ->maxLength(50)
                    ->placeholder('CalendarDays')
                    ->helperText(new HtmlString('A <a href="https://lucide.dev/icons/" target="_blank" rel="noopener" class="underline">Lucide icon</a> name in PascalCase, e.g. KeyRound.')),
                Toggle::make('is_core')->label('Core service'),
                Toggle::make('is_coming_soon')->label('Coming soon'),
                FileUpload::make('image')
                    ->image()
                    ->maxSize(8192)
                    ->disk('public')
                    ->directory('services')
                    ->visibility('public'),
            ]),

            Section::make('What is included')->columnSpanFull()->schema([
                Repeater::make('includes')
                    ->hiddenLabel()
                    ->schema([
                        TextInput::make('en')->label('English')->required()->maxLength(255),
                        TextInput::make('mk')->label('Macedonian')->required()->maxLength(255),
                    ])
                    ->columns(2)
                    ->reorderable()
                    ->addActionLabel('Add item')
                    ->defaultItems(0)
                    // Store a plain list [{"en","mk"}, ...] like the design's data.
                    ->dehydrateStateUsing(fn (?array $state): array => array_values($state ?? [])),
            ]),
        ]);
    }
}
