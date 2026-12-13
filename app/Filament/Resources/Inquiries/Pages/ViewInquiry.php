<?php

namespace App\Filament\Resources\Inquiries\Pages;

use App\Filament\Resources\Inquiries\InquiryResource;
use Filament\Actions\Action;
use Filament\Resources\Pages\ViewRecord;

class ViewInquiry extends ViewRecord
{
    protected static string $resource = InquiryResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('reply')
                ->label('Reply by email')
                ->icon('heroicon-o-envelope')
                ->color('gray')
                ->url(fn (): string => 'mailto:'.$this->record->email),
            InquiryResource::scheduleMeetingAction(),
            InquiryResource::suggestMeetingAction(),
            InquiryResource::statusAction(),
        ];
    }
}
