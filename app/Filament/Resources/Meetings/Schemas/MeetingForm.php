<?php

namespace App\Filament\Resources\Meetings\Schemas;

use App\Enums\GoogleSyncStatus;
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
            Section::make('Meeting')->columnSpan(2)->schema([
                TextInput::make('title')->required()->maxLength(255)
                    ->placeholder('e.g. Viewing: Penthouse Vodno'),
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
                TextEntry::make('sync_status')->label('Google Calendar')
                    ->badge()
                    ->placeholder('Not connected')
                    ->state(fn ($record): ?GoogleSyncStatus => $record instanceof Meeting ? $record->sync_status : null)
                    ->helperText(fn ($record): ?string => $record instanceof Meeting ? $record->sync_error : null)
                    ->visible(fn ($record): bool => $record instanceof Meeting && $record->exists),
            ]),

            Section::make('Client')->columnSpan(2)->columns(2)->schema([
                TextInput::make('client_name')->label('Name')->required()->maxLength(255),
                TextInput::make('client_email')->label('Email')->email()->maxLength(255)
                    ->required(fn (Get $get): bool => (bool) $get('invite_client'))
                    ->validationMessages(['required' => 'An email is needed to invite the client.']),
                TextInput::make('client_phone')->label('Phone')->tel()->maxLength(50),
                Toggle::make('invite_client')->label('Invite the client')
                    ->helperText('Google emails the client an invitation and any changes.')
                    ->live()
                    ->inline(false),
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
