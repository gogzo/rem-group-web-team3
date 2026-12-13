<?php

namespace App\Filament\Pages;

use App\Filament\Support\Translatable;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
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
        $this->form->fill(SiteSetting::current()->attributesToArray());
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
