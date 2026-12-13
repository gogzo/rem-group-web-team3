<?php

namespace App\Filament\Pages;

use App\Filament\Resources\Meetings\Widgets\MeetingsCalendar;
use BackedEnum;
use Filament\Pages\Page;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

class Calendar extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCalendarDays;

    protected static string|UnitEnum|null $navigationGroup = 'Schedule';

    protected static ?int $navigationSort = 1;

    protected static ?string $title = 'Calendar';

    protected function getHeaderWidgets(): array
    {
        return [
            MeetingsCalendar::class,
        ];
    }

    public function getHeaderWidgetsColumns(): int|array
    {
        return 1;
    }
}
