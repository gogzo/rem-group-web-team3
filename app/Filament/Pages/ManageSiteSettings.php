<?php

namespace App\Filament\Pages;

use App\Filament\Support\Translatable;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\TimePicker;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

/** Edits the single site_settings row: the contact details shown in the footer, Contact and About pages. */
class ManageSiteSettings extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static string|UnitEnum|null $navigationGroup = 'Settings';

    protected static ?string $navigationLabel = 'Site settings';

    protected static ?string $title = 'Site settings';

    protected static ?string $slug = 'site-settings';

    /** @var array<string, mixed> */
    public ?array $data = [];

    public function mount(): void
    {
        $settings = SiteSetting::current();
        // Business hours: show the defaults until they are saved once.
        $this->form->fill([...$settings->attributesToArray(), 'business_hours' => $settings->businessHours()]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->model(SiteSetting::current())
            ->statePath('data')
            ->components([
                Section::make('Contact')->columns(2)->schema([
                    TextInput::make('phone')->tel()->required()->maxLength(50)->placeholder('+389 70 886 624'),
                    TextInput::make('email')->email()->required()->maxLength(255)
                        ->helperText('Shown on the site and receives the inquiry notifications.'),
                    TextInput::make('instagram')->maxLength(100)->placeholder('@remrealestate.mk'),
                    TextInput::make('whatsapp')
                        ->label('WhatsApp number')
                        ->maxLength(30)
                        ->regex('/^\d{8,15}$/')
                        ->placeholder('389XXXXXXXX')
                        ->helperText('International format, digits only. Empty: the footer icon links to the contact page.'),
                ]),
                Section::make('Office')->schema([
                    Translatable::fields('address', 'Address'),
                    Translatable::fields('service_area', 'Service area line (footer and contact page)', textarea: true, rows: 2),
                ]),
                // Used by the AI scheduler to find free times (App\Scheduling\Availability). Times are Skopje time.
                Section::make('Business hours')
                    ->description('When meetings can be booked. The AI scheduler only proposes times inside these hours.')
                    ->columns(4)
                    ->schema([
                        CheckboxList::make('business_hours.days')->label('Working days')->columnSpanFull()->columns(7)->required()
                            ->options([1 => 'Monday', 2 => 'Tuesday', 3 => 'Wednesday', 4 => 'Thursday', 5 => 'Friday', 6 => 'Saturday', 7 => 'Sunday']),
                        TimePicker::make('business_hours.open')->label('Opens')->seconds(false)->required(),
                        TimePicker::make('business_hours.close')->label('Closes')->seconds(false)->required()->after('business_hours.open'),
                        TimePicker::make('business_hours.lunch_from')->label('Lunch break from')->seconds(false),
                        TimePicker::make('business_hours.lunch_to')->label('Lunch break until')->seconds(false)
                            ->after('business_hours.lunch_from')->requiredWith('business_hours.lunch_from'),
                        TextInput::make('business_hours.slot_minutes')->label('Time grid (minutes)')->numeric()->required()
                            ->in([15, 30, 60])->helperText('15, 30 or 60: meetings start on this grid.'),
                        TextInput::make('business_hours.buffer_minutes')->label('Buffer between meetings (minutes)')->numeric()->required()->minValue(0)->maxValue(120),
                        TextInput::make('business_hours.min_notice_hours')->label('Minimum notice (hours)')->numeric()->required()->minValue(0)->maxValue(336),
                        TagsInput::make('business_hours.holidays')->label('Holidays (closed)')->columnSpanFull()
                            ->placeholder('YYYY-MM-DD, then Enter')
                            ->nestedRecursiveRules(['date_format:Y-m-d']),
                    ]),
            ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([
                    Actions::make([
                        Action::make('save')->label('Save')->submit('save')->keyBindings(['mod+s']),
                    ]),
                ]),
        ]);
    }

    public function save(): void
    {
        SiteSetting::current()->update($this->form->getState());

        Notification::make()->success()->title('Settings saved')->send();
    }
}
