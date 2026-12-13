<?php

namespace App\Filament\Resources\Inquiries;

use App\Enums\InquiryStatus;
use App\Filament\Resources\Inquiries\Pages\ListInquiries;
use App\Filament\Resources\Inquiries\Pages\ViewInquiry;
use App\Filament\Resources\Inquiries\Schemas\InquiryInfolist;
use App\Filament\Resources\Inquiries\Tables\InquiriesTable;
use App\Models\Inquiry;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

/**
 * Inquiries sent from the site's form. Read-only: the only change an admin makes is the status
 * (new → contacted → closed).
 */
class InquiryResource extends Resource
{
    protected static ?string $model = Inquiry::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInboxArrowDown;

    protected static ?int $navigationSort = -1; // first in the menu, above the groups

    public static function infolist(Schema $schema): Schema
    {
        return InquiryInfolist::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return InquiriesTable::configure($table);
    }

    public static function canCreate(): bool
    {
        return false;
    }

    /** Number of new inquiries, shown next to "Inquiries" in the menu. */
    public static function getNavigationBadge(): ?string
    {
        $count = Inquiry::where('status', InquiryStatus::New)->count();

        return $count > 0 ? (string) $count : null;
    }

    public static function getNavigationBadgeColor(): string
    {
        return 'danger';
    }

    public static function getNavigationBadgeTooltip(): string
    {
        return 'New inquiries';
    }

    /** "Change status" action, used in the table and on the inquiry page. */
    public static function statusAction(): Action
    {
        return Action::make('status')
            ->label('Change status')
            ->icon(Heroicon::OutlinedCheckCircle)
            ->modalWidth('sm')
            ->fillForm(fn (Inquiry $record): array => ['status' => $record->status])
            ->schema([
                Select::make('status')->options(InquiryStatus::class)->required()->native(false),
            ])
            ->action(function (Inquiry $record, array $data): void {
                $record->update(['status' => $data['status']]);
                Notification::make()->success()->title('Status: '.$record->status->label())->send();
            });
    }

    public static function getPages(): array
    {
        return [
            'index' => ListInquiries::route('/'),
            'view' => ViewInquiry::route('/{record}'),
        ];
    }
}
