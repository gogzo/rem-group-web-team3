<?php

namespace App\Filament\Resources\Meetings\Widgets;

use App\Enums\MeetingStatus;
use App\Filament\Resources\Meetings\MeetingActions;
use App\Models\Meeting;
use Carbon\CarbonImmutable;
use Filament\Actions\Action;
use Filament\Actions\CreateAction;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Illuminate\Database\Eloquent\Model;
use Saade\FilamentFullCalendar\Data\DateSelectInfo;
use Saade\FilamentFullCalendar\Data\EventClickInfo;
use Saade\FilamentFullCalendar\Data\EventData;
use Saade\FilamentFullCalendar\Data\FetchInfo;
use Saade\FilamentFullCalendar\Widgets\FullCalendarWidget;

/**
 * Month/week/day calendar of all meetings (shown on Pages\Calendar). Uses the Meetings resource's form.
 * Click a free slot → create; click a meeting → edit; drag or resize → new time, saved at once.
 */
class MeetingsCalendar extends FullCalendarWidget
{
    public Model|string|null $model = Meeting::class;

    protected int|string|array $columnSpan = 'full';

    // Dragging and resizing write these attributes (converted from the calendar's timezone to UTC by the plugin).
    protected ?string $startAttribute = 'starts_at';

    protected ?string $endAttribute = 'ends_at';

    /** A meeting clicked in the month view (a whole day) starts at this time. */
    private const DEFAULT_START = '10:00';

    public function config(): array
    {
        return [
            'initialView' => 'timeGridWeek',
            'mobileInitialView' => 'timeGridDay', // one wide column; the list view squeezes times and titles on phones
            'firstDay' => 1, // Monday
            'slotMinTime' => '07:00:00',
            'slotMaxTime' => '21:00:00',
            'scrollTime' => '08:00:00',
            'snapDuration' => '00:15:00',
            // Taller half-hour rows (px): a one-hour meeting has room for its time and ~3 lines of title.
            'slotMinHeight' => 44,
            // Fixed grid height (px). FullCalendar's default follows the width, which leaves phones a tiny grid.
            'contentHeight' => 640,
            'allDaySlot' => false, // meetings always have a time
            'nowIndicator' => true,
            'dayMaxEvents' => 4,
            'eventTimeFormat' => ['hour' => '2-digit', 'minute' => '2-digit', 'hour12' => false],
            'slotLabelFormat' => ['hour' => '2-digit', 'minute' => '2-digit', 'hour12' => false],
            // Hooks for the admin theme (theme.css, "Calendar"): FullCalendar's own class names are not stable.
            'eventClass' => 'rem-fc-event',
            'dayHeaderInnerClass' => 'rem-fc-label',
            'slotHeaderInnerClass' => 'rem-fc-label',
            'listDayHeaderClass' => 'rem-fc-label',
            'nowIndicatorLineClass' => 'rem-fc-now',
        ];
    }

    public function getTimezone(): string
    {
        return config('rem.display_timezone');
    }

    public function fetchEvents(FetchInfo $info): array
    {
        // Rejected AI proposals stay in the Meetings list for the record, but not in the calendar.
        return $info->overlapping(Meeting::query()->with('user')->where('status', '!=', MeetingStatus::Rejected), 'starts_at', 'ends_at')
            ->get()
            ->map(fn (Meeting $m): EventData => EventData::make()
                ->id($m->id)
                ->title($m->title)
                ->start($m->starts_at)
                ->end($m->ends_at)
                ->color($m->status->getColor())
                ->tooltip(array_filter([
                    $m->client_name.($m->client_phone ? ' · '.$m->client_phone : ''),
                    $m->location->getLabel().($m->address ? ': '.$m->address : ''),
                    $m->status->getLabel().' · '.$m->user->name,
                ]))
                ->extraProperties(match ($m->status) {
                    MeetingStatus::Cancelled => ['className' => 'rem-cancelled'],
                    MeetingStatus::Proposed => ['className' => 'rem-proposed'],
                    default => [],
                }))
            ->all();
    }

    protected function headerActions(): array
    {
        return [
            CreateAction::make()->label('New meeting')->modalWidth('5xl'),
        ];
    }

    /** Clicking a meeting opens it for editing straight away (the plugin's default is a read-only view). */
    protected function onEventClick(EventClickInfo $info): void
    {
        if (! $this->getEventRecord()) {
            return;
        }

        $this->mountAction('edit', ['type' => 'click', 'event' => $info->event->toArray()]);
    }

    protected function modalActions(): array
    {
        return [
            MeetingActions::confirm()->cancelParentActions(),
            MeetingActions::reject()->cancelParentActions(),
            EditAction::make()
                ->modalWidth('5xl')
                ->extraModalFooterActions([
                    DeleteAction::make()->cancelParentActions(),
                ])
                ->cancelParentActions(),
            DeleteAction::make()->cancelParentActions(),
        ];
    }

    protected function viewAction(): Action
    {
        return parent::viewAction()->modalWidth('5xl');
    }

    /**
     * The plugin fills the create form with the selection in UTC, but the meeting form's pickers hold
     * Skopje time. Give it Skopje time instead. A whole day (month view) becomes 10:00–11:00 on its first day,
     * and a single click on a time slot (one 15-minute slot) becomes a one-hour meeting; a dragged range is kept.
     */
    protected function getSelectionRecordAttributes(DateSelectInfo $info): array
    {
        $tz = $this->getTimezone();
        $start = $info->allDay
            ? CarbonImmutable::parse($info->start->toDateString().' '.self::DEFAULT_START, $tz)
            : $info->start->setTimezone($tz);
        $end = $info->allDay || ! $info->end || $info->end->diffInMinutes($info->start, true) < 30
            ? $start->addHour()
            : $info->end->setTimezone($tz);

        return [
            'starts_at' => $start->format('Y-m-d H:i:s'),
            'ends_at' => $end->format('Y-m-d H:i:s'),
        ];
    }
}
