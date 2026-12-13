<?php

namespace App\Filament\Support;

use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Fieldset;
use Filament\Tables\Columns\TextColumn;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * Admin helpers for the translatable jsonb columns ({"en": "...", "mk": "..."}): EN and MK inputs side by side,
 * and a table column that searches both languages with Postgres ilike.
 */
final class Translatable
{
    public const LANGUAGES = ['en' => 'English', 'mk' => 'Macedonian'];

    /** A fieldset with an English and a Macedonian input, both writing into the same jsonb column. */
    public static function fields(string $column, string $label, bool $required = true, bool $textarea = false, int $rows = 3): Fieldset
    {
        $inputs = [];
        foreach (self::LANGUAGES as $lang => $name) {
            $inputs[] = ($textarea
                ? Textarea::make("{$column}.{$lang}")->rows($rows)->maxLength(5000)
                : TextInput::make("{$column}.{$lang}")->maxLength(255))
                ->label($name)
                ->required($required);
        }

        return Fieldset::make($label)->columns(2)->schema($inputs);
    }

    /** The English text, with the Macedonian one below it; searchable in both languages. */
    public static function column(string $column, string $label): TextColumn
    {
        return TextColumn::make("{$column}.en")
            ->label($label)
            ->description(fn (Model $record): ?string => $record->{$column}['mk'] ?? null)
            ->wrap()
            ->searchable(query: fn (Builder $query, string $search) => self::search($query, $column, $search))
            ->sortable(query: fn (Builder $query, string $direction) => $query->orderBy("{$column}->en", $direction));
    }

    /** Case-insensitive search in both languages of a jsonb column: "col"->>'en' ilike ? or "col"->>'mk' ilike ?. */
    public static function search(Builder $query, string $column, string $search): Builder
    {
        $term = '%'.addcslashes($search, '\\%_').'%';

        return $query->where(fn (Builder $q) => $q
            ->where("{$column}->en", 'ilike', $term)
            ->orWhere("{$column}->mk", 'ilike', $term));
    }
}
