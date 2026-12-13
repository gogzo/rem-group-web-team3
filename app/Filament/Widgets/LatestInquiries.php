<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Inquiries\InquiryResource;
use App\Models\Inquiry;
use Filament\Actions\Action;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;
use Illuminate\Database\Eloquent\Builder;

class LatestInquiries extends TableWidget
{
    protected static ?int $sort = 2;

    // Half width: "Upcoming meetings" sits next to it (topic and property are hidden columns, shown on demand).
    protected int|string|array $columnSpan = 1;

    protected static ?string $heading = 'Latest inquiries';

    public function table(Table $table): Table
    {
        return $table
            ->query(fn (): Builder => Inquiry::query()->with('property')->latest()->limit(5))
            ->paginated(false)
            ->columns([
                TextColumn::make('created_at')->label('Received')->since(),
                TextColumn::make('status')->badge(),
                TextColumn::make('name')->description(fn (Inquiry $record): string => $record->email),
                TextColumn::make('topic')->badge()->color('gray')
                    ->toggleable(isToggledHiddenByDefault: true), // half-width widget: shown on demand
                TextColumn::make('property.name.en')->label('Property')->placeholder('—')
                    ->toggleable(isToggledHiddenByDefault: true), // half-width widget: shown on demand
            ])
            ->recordUrl(fn (Inquiry $record): string => InquiryResource::getUrl('view', ['record' => $record]))
            ->headerActions([
                Action::make('all')->label('All inquiries')->url(InquiryResource::getUrl('index'))->link(),
            ]);
    }
}
