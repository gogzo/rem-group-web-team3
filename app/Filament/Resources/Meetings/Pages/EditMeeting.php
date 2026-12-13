<?php

namespace App\Filament\Resources\Meetings\Pages;

use App\Filament\Resources\Meetings\MeetingActions;
use App\Filament\Resources\Meetings\MeetingResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditMeeting extends EditRecord
{
    protected static string $resource = MeetingResource::class;

    protected function getHeaderActions(): array
    {
        return [
            ...array_map(
                fn ($action) => $action->successRedirectUrl(fn ($record) => MeetingResource::getUrl('edit', ['record' => $record])),
                [MeetingActions::confirm(), MeetingActions::changeAndConfirm(), MeetingActions::reject(), MeetingActions::resend()],
            ),
            DeleteAction::make(),
        ];
    }
}
