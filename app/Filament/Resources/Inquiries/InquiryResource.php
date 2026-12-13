<?php

namespace App\Filament\Resources\Inquiries;

use App\Enums\InquiryStatus;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Filament\Resources\Inquiries\Pages\ListInquiries;
use App\Filament\Resources\Inquiries\Pages\ViewInquiry;
use App\Filament\Resources\Inquiries\Schemas\InquiryInfolist;
use App\Filament\Resources\Inquiries\Tables\InquiriesTable;
use App\Filament\Resources\Meetings\MeetingResource;
use App\Filament\Resources\Meetings\Schemas\MeetingForm;
use App\Jobs\ProposeMeeting;
use App\Models\Inquiry;
use App\Models\Meeting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;

/**
 * Inquiries sent from the site's form. Read-only: an admin changes the status (new → contacted → closed)
 * or schedules a meeting from it.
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

    /**
     * "Schedule meeting": the meeting form, filled from the inquiry. Saving links the meeting to the inquiry
     * and moves a New inquiry to Contacted (Contacted/Closed stay as they are).
     */
    public static function scheduleMeetingAction(): Action
    {
        return Action::make('scheduleMeeting')
            ->label('Schedule meeting')
            ->icon(Heroicon::OutlinedCalendarDays)
            ->modalHeading(fn (Inquiry $record): string => 'Schedule a meeting with '.$record->name)
            ->modalSubmitActionLabel('Schedule')
            ->modalWidth('5xl')
            ->schema([Grid::make(3)->schema(MeetingForm::components())])
            ->mountUsing(function (Schema $schema, Inquiry $record): void {
                $schema->fill(); // keep the form's defaults (owner, status, office address)
                $property = $record->property;
                $prefill = [
                    // The title is shown to the client, so it is in their language and has no name in it.
                    'title' => $property
                        ? ($record->lang === 'mk' ? 'Разгледување: ' : 'Viewing: ').($property->name[$record->lang] ?? $property->name['en'] ?? $property->slug)
                        : $record->topic->label(),
                    'locale' => $record->lang,
                    'client_name' => $record->name,
                    'client_email' => $record->email,
                    'client_phone' => $record->phone,
                    'inquiry_id' => $record->id,
                    'property_id' => $property?->id,
                ];
                if ($property) { // a viewing happens at the property
                    $prefill['location'] = MeetingLocation::Property->value;
                    $prefill['address'] = $property->location['en'] ?? null;
                }
                $schema->fillPartially($prefill, array_keys($prefill));
            })
            ->action(function (Inquiry $record, array $data): void {
                $meeting = Meeting::create([...$data, 'inquiry_id' => $record->id]);
                if ($record->status === InquiryStatus::New) {
                    $record->update(['status' => InquiryStatus::Contacted]);
                }
                Notification::make()->success()
                    ->title('Meeting scheduled')
                    ->body($meeting->starts_at->setTimezone(config('rem.display_timezone'))->format('D d M Y, H:i'))
                    ->actions([Action::make('open')->label('Open meeting')->url(MeetingResource::getUrl('edit', ['record' => $meeting]))])
                    ->send();
            });
    }

    /** Ask the AI scheduler for a proposal now (queued). It never books or emails anything by itself. */
    public static function suggestMeetingAction(): Action
    {
        return Action::make('suggestMeeting')
            ->label('Suggest a meeting')
            ->icon(Heroicon::OutlinedSparkles)
            ->color('gray')
            ->visible(fn (Inquiry $record): bool => config('rem.ai.enabled')
                && ! $record->meetings()->whereIn('status', [MeetingStatus::Proposed, MeetingStatus::Scheduled])->exists())
            ->action(function (Inquiry $record): void {
                ProposeMeeting::dispatch($record->id, manual: true);
                Notification::make()->success()
                    ->title('The AI scheduler is on it')
                    ->body('The proposal appears under Meetings → Proposals in a minute. Nothing is sent to the client until you confirm it.')
                    ->send();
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
