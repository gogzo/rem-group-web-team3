<?php

namespace App\Filament\Resources\Meetings\Schemas;

use App\Enums\ClientResponse;
use App\Enums\GoogleSyncStatus;
use App\Enums\MailStatus;
use App\Enums\MeetingLocation;
use App\Enums\MeetingStatus;
use App\Models\Inquiry;
use App\Models\Meeting;
use App\Models\Property;
use App\Models\SiteSetting;
use App\Models\User;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Infolists\Components\TextEntry;
use Filament\Schemas\Components\Component;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Illuminate\Support\Carbon;

/**
 * The meeting form. components() is also used by the calendar's create/edit modals and the
 * "Schedule meeting" action on inquiries (phase b), so all three stay the same.
 */
class MeetingForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema->columns(3)->components(self::components());
    }

    /** @return array<int, Component> */
    public static function components(): array
    {
        $tz = config('rem.display_timezone');

        return [
            // The AI scheduler's reasoning, shown on its proposals (App\Jobs\ProposeMeeting).
            Section::make('AI proposal')->columnSpanFull()
                ->icon(Heroicon::OutlinedSparkles)
                ->visible(fn ($record): bool => $record instanceof Meeting && $record->proposed_by_ai)
                ->schema([
                    TextEntry::make('ai_explanation')->hiddenLabel()
                        ->state(fn ($record): ?string => $record instanceof Meeting ? $record->ai_explanation : null),
                    TextEntry::make('ai_alternatives_text')->label('Alternatives')
                        ->state(fn ($record): array => $record instanceof Meeting ? self::alternatives($record) : [])
                        ->listWithLineBreaks()
                        ->placeholder('None'),
                    TextEntry::make('reject_reason')->label('Rejection reason')
                        ->state(fn ($record): ?string => $record instanceof Meeting ? $record->reject_reason : null)
                        ->visible(fn ($record): bool => $record instanceof Meeting && filled($record->reject_reason)),
                ]),

            Section::make('Meeting')->columnSpan(2)->schema([
                TextInput::make('title')->required()->maxLength(255)
                    ->placeholder('e.g. Viewing: Penthouse Vodno')
                    ->helperText('Shown to the client in the email and calendar invite.'),
                Grid::make(2)->schema([
                    // Shown and entered in Skopje time, stored in UTC.
                    DateTimePicker::make('starts_at')->label('Starts')
                        ->timezone($tz)->seconds(false)->minutesStep(15)->required()
                        // Filament's picker, not the browser's: same 24-hour format for everyone, like the calendar.
                        ->native(false)->displayFormat('d.m.Y H:i')->firstDayOfWeek(1)
                        ->live(onBlur: true)
                        // New start: end one hour later, unless an end is already set after it.
                        ->afterStateUpdated(function (?string $state, Get $get, Set $set) {
                            if (blank($state)) {
                                return;
                            }
                            $end = $get('ends_at');
                            if (blank($end) || Carbon::parse($end)->lte(Carbon::parse($state))) {
                                $set('ends_at', Carbon::parse($state)->addHour()->format('Y-m-d H:i:s'));
                            }
                        }),
                    DateTimePicker::make('ends_at')->label('Ends')
                        ->timezone($tz)->seconds(false)->minutesStep(15)->required()
                        // Filament's picker, not the browser's: same 24-hour format for everyone, like the calendar.
                        ->native(false)->displayFormat('d.m.Y H:i')->firstDayOfWeek(1)
                        ->after('starts_at'),
                ]),
                Grid::make(2)->schema([
                    Select::make('location')->options(MeetingLocation::class)->required()->native(false)
                        ->default(MeetingLocation::Office->value)
                        ->live()
                        ->afterStateUpdated(fn (Get $get, Set $set) => self::suggestAddress($get, $set, force: true)),
                    TextInput::make('address')->maxLength(255)
                        ->default(fn (): ?string => SiteSetting::current()->address['en'] ?? null)
                        ->hidden(fn (Get $get): bool => self::is($get('location'), MeetingLocation::Online)),
                ]),
                Toggle::make('add_meet_link')->label('Add a Google Meet link')
                    ->helperText('Created with the Google Calendar event (once Google Calendar is connected).')
                    ->visible(fn (Get $get): bool => self::is($get('location'), MeetingLocation::Online)),
                Textarea::make('notes')->rows(4),
            ]),

            Section::make('Status')->columnSpan(1)->schema([
                Select::make('status')->options(MeetingStatus::class)->required()->native(false)
                    ->default(MeetingStatus::Scheduled->value),
                Select::make('user_id')->label('Owner')
                    ->helperText('The meeting goes into this admin\'s Google Calendar.')
                    ->options(fn () => User::query()->where('is_admin', true)->orderBy('name')->pluck('name', 'id'))
                    ->default(fn () => auth()->id())
                    ->required()->native(false),
                Select::make('locale')->label('Email language')
                    ->options(['en' => 'English', 'mk' => 'Macedonian'])
                    ->default('en')->required()->native(false)
                    ->helperText('Meetings from an inquiry use its language.'),
                Toggle::make('notify_client')->label('Email the client')
                    ->default(true)
                    ->helperText('Confirmation, changes and cancellation, with a calendar invite. Needs the client\'s email.'),
                TextEntry::make('mail_status')->label('Client email')
                    ->badge()
                    ->placeholder('Not sent')
                    ->state(fn ($record): ?MailStatus => $record instanceof Meeting ? $record->mail_status : null)
                    ->helperText(fn ($record): ?string => ! $record instanceof Meeting ? null
                        : ($record->mail_error ?: ($record->mail_sent_at ? 'Last sent '.$record->mail_sent_at->setTimezone(config('rem.display_timezone'))->format('d.m.Y H:i') : null)))
                    ->visible(fn ($record): bool => $record instanceof Meeting && $record->exists),
                TextEntry::make('client_response')->label('Client\'s answer')
                    ->badge()
                    ->state(fn ($record): ?ClientResponse => $record instanceof Meeting ? $record->client_response : null)
                    ->helperText(fn ($record): ?string => $record instanceof Meeting && $record->responded_at ? $record->responded_at->setTimezone(config('rem.display_timezone'))->format('d.m.Y H:i') : null)
                    ->visible(fn ($record): bool => $record instanceof Meeting && $record->client_response !== null),
                TextEntry::make('history')->label('History')
                    ->state(fn ($record): array => $record instanceof Meeting ? self::history($record) : [])
                    ->listWithLineBreaks()
                    ->visible(fn ($record): bool => $record instanceof Meeting && $record->exists && self::history($record) !== []),
                TextEntry::make('sync_status')->label('Google Calendar')
                    ->badge()
                    ->placeholder('Not connected')
                    ->state(fn ($record): ?GoogleSyncStatus => $record instanceof Meeting ? $record->sync_status : null)
                    ->helperText(fn ($record): ?string => $record instanceof Meeting ? $record->sync_error : null)
                    ->visible(fn ($record): bool => $record instanceof Meeting && $record->exists),
            ]),

            Section::make('Client')->columnSpan(2)->columns(2)->schema([
                TextInput::make('client_name')->label('Name')->required()->maxLength(255),
                TextInput::make('client_email')->label('Email')->email()->maxLength(255),
                TextInput::make('client_phone')->label('Phone')->tel()->maxLength(50),
            ]),

            Section::make('Linked to')->columnSpan(1)->schema([
                Select::make('inquiry_id')->label('Inquiry')
                    ->searchable()
                    ->getSearchResultsUsing(fn (string $search): array => Inquiry::query()
                        ->where(fn ($q) => $q->where('name', 'ilike', "%{$search}%")->orWhere('email', 'ilike', "%{$search}%"))
                        ->latest()->limit(20)->get()
                        ->mapWithKeys(fn (Inquiry $i): array => [$i->id => self::inquiryLabel($i)])->all())
                    ->getOptionLabelUsing(fn ($value): ?string => ($i = Inquiry::find($value)) ? self::inquiryLabel($i) : null)
                    ->exists('inquiries', 'id')
                    ->native(false),
                Select::make('property_id')->label('Property')
                    ->options(fn () => Property::query()->ordered()->get()
                        ->mapWithKeys(fn (Property $p) => [$p->id => $p->name['en'] ?? $p->slug]))
                    ->searchable()
                    ->live()
                    ->afterStateUpdated(fn (Get $get, Set $set) => self::suggestAddress($get, $set)),
            ]),
        ];
    }

    /** @return list<string> who confirmed, changed or rejected the meeting, and when */
    public static function history(Meeting $record): array
    {
        $tz = config('rem.display_timezone');
        $line = fn (string $what, $by, $at) => $at ? $what.' by '.($by?->name ?? 'system').', '.$at->setTimezone($tz)->format('d.m.Y H:i') : null;

        return array_values(array_filter([
            $record->proposed_by_ai ? 'Proposed by the AI scheduler, '.$record->created_at?->setTimezone($tz)->format('d.m.Y H:i') : null,
            $line('Confirmed', $record->confirmedBy, $record->confirmed_at),
            $line('Last changed', $record->changedBy, $record->changed_at),
            $line('Rejected', $record->rejectedBy, $record->rejected_at),
        ]));
    }

    /** @return list<string> */
    private static function alternatives(Meeting $record): array
    {
        $tz = config('rem.display_timezone');
        $names = User::query()->pluck('name', 'id');

        return array_map(fn (array $alt) => Carbon::parse($alt['starts_at'])->setTimezone($tz)->format('D d M, H:i')
            .'–'.Carbon::parse($alt['ends_at'])->setTimezone($tz)->format('H:i').' · '.($names[$alt['user_id']] ?? '?'), $record->ai_alternatives ?? []);
    }

    private static function inquiryLabel(Inquiry $i): string
    {
        return "{$i->name} · {$i->email} · ".$i->created_at->setTimezone(config('rem.display_timezone'))->format('d M Y');
    }

    /** Fill the address from the office (Site settings) or the property's location line. */
    private static function suggestAddress(Get $get, Set $set, bool $force = false): void
    {
        if (! $force && filled($get('address'))) {
            return;
        }
        $address = match (true) {
            self::is($get('location'), MeetingLocation::Office) => SiteSetting::current()->address['en'] ?? null,
            self::is($get('location'), MeetingLocation::Property) && filled($get('property_id')) => Property::find($get('property_id'))?->location['en'] ?? null,
            default => null,
        };
        $set('address', $address);
    }

    /** Form state holds either the enum or its value, depending on where it came from. */
    private static function is(mixed $state, MeetingLocation $location): bool
    {
        return $state === $location || $state === $location->value;
    }
}
