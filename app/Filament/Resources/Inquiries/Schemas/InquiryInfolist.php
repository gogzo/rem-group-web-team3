<?php

namespace App\Filament\Resources\Inquiries\Schemas;

use App\Enums\PropertyType;
use App\Models\Area;
use App\Models\Inquiry;
use Filament\Infolists\Components\KeyValueEntry;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;

class InquiryInfolist
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make('Contact')->columnSpan(2)->columns(2)->schema([
                TextEntry::make('name'),
                TextEntry::make('email')->copyable()->url(fn (Inquiry $record): string => 'mailto:'.$record->email),
                TextEntry::make('phone')->placeholder('—')->copyable(),
                TextEntry::make('lang')
                    ->label('Language')
                    ->formatStateUsing(fn (string $state): string => $state === 'mk' ? 'Macedonian' : 'English'),
                TextEntry::make('message')->columnSpanFull()->placeholder('No message')->prose(),
            ]),

            Section::make('Inquiry')->columnSpan(1)->schema([
                TextEntry::make('status')->badge(),
                TextEntry::make('topic')->badge()->color('gray'),
                TextEntry::make('property.name.en')
                    ->label('Property')
                    ->visible(fn (Inquiry $record): bool => $record->property_id !== null)
                    ->url(fn (Inquiry $record): ?string => $record->property ? route('en.property', $record->property->slug) : null, shouldOpenInNewTab: true),
                TextEntry::make('created_at')->label('Received')->dateTime('d.m.Y H:i', timezone: config('rem.display_timezone')),
            ]),

            // The topic-specific answers, labelled like the form (InquiryTopic::fields()).
            Section::make('Details')->columnSpan(2)->schema([
                KeyValueEntry::make('details')
                    ->hiddenLabel()
                    ->keyLabel('Field')
                    ->valueLabel('Answer')
                    ->state(fn (Inquiry $record): array => self::labelledDetails($record))
                    ->placeholder('No extra details for this topic.'),
            ]),
        ]);
    }

    /** @return array<string, string> label => readable value */
    public static function labelledDetails(Inquiry $record): array
    {
        $labels = $record->topic->fields();

        return collect($record->details ?? [])
            ->mapWithKeys(fn ($value, $key) => [
                $labels[$key] ?? $key => match ($key) {
                    'area' => Area::where('slug', $value)->first()?->label['en'] ?? $value,
                    'ptype' => PropertyType::tryFrom((string) $value)?->label() ?? $value,
                    'abroad', 'plans' => $value === '1' ? 'Yes' : $value,
                    default => (string) $value,
                },
            ])
            ->all();
    }
}
