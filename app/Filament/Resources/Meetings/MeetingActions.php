<?php

namespace App\Filament\Resources\Meetings;

use App\Enums\MailStatus;
use App\Enums\MeetingStatus;
use App\Enums\SchedulingStatus;
use App\Filament\Resources\Meetings\Schemas\MeetingForm;
use App\Models\Meeting;
use App\Models\User;
use App\Scheduling\Availability;
use Carbon\CarbonImmutable;
use Filament\Actions\Action;
use Filament\Forms\Components\Radio;
use Filament\Forms\Components\Textarea;
use Filament\Notifications\Notification;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Utilities\Set;
use Filament\Support\Icons\Heroicon;

/**
 * Actions on AI proposals and client emails, shared by the meetings table, the edit page, the dashboard widget and
 * the calendar. Confirming goes through the Meeting model, which sends the client email (Meeting::booted()).
 */
class MeetingActions
{
    public static function confirm(): Action
    {
        return Action::make('confirmProposal')
            ->label('Confirm')
            ->icon(Heroicon::OutlinedCheck)
            ->color('success')
            ->visible(fn (Meeting $record): bool => $record->status === MeetingStatus::Proposed)
            ->requiresConfirmation()
            ->modalHeading('Confirm this meeting?')
            ->modalDescription(fn (Meeting $record): string => $record->notify_client && $record->client_email
                ? "It is booked and {$record->client_email} gets the confirmation email with a calendar invite."
                : 'It is booked. No email is sent (no client email, or emails are turned off for this meeting).')
            ->modalSubmitActionLabel('Confirm')
            ->action(function (Meeting $record, Action $action) {
                if ($clash = self::clash($record, $record->user_id, CarbonImmutable::parse($record->starts_at), CarbonImmutable::parse($record->ends_at))) {
                    Notification::make()->danger()->title('Not confirmed')->body($clash.' Use "Change and confirm".')->send();
                    $action->halt();
                }
                $record->status = MeetingStatus::Scheduled;
                $record->save();
                $action->success();
            })
            ->successNotificationTitle('Meeting confirmed');
    }

    public static function changeAndConfirm(): Action
    {
        return Action::make('changeAndConfirm')
            ->label('Change and confirm')
            ->icon(Heroicon::OutlinedPencilSquare)
            ->color('warning')
            ->visible(fn (Meeting $record): bool => $record->status === MeetingStatus::Proposed)
            ->modalWidth('5xl')
            ->modalSubmitActionLabel('Confirm meeting')
            ->fillForm(fn (Meeting $record): array => [...$record->attributesToArray(), 'pick' => 'proposal'])
            ->schema(fn (Meeting $record): array => [
                Radio::make('pick')->label('Quick picks')
                    ->options(self::picks($record))
                    ->visible(fn (): bool => count(self::picks($record)) > 1)
                    ->live()
                    ->afterStateUpdated(function (?string $state, Set $set) use ($record) {
                        $slot = self::slots($record)[$state] ?? null;
                        if ($slot) {
                            $tz = config('rem.display_timezone');
                            $set('starts_at', $slot['starts_at']->setTimezone($tz)->format('Y-m-d H:i:s'));
                            $set('ends_at', $slot['ends_at']->setTimezone($tz)->format('Y-m-d H:i:s'));
                            $set('user_id', $slot['user_id']);
                        }
                    }),
                Grid::make(3)->schema(MeetingForm::components()),
            ])
            ->action(function (Meeting $record, array $data, Action $action) {
                unset($data['pick']);
                $record->fill($data);
                $record->status = MeetingStatus::Scheduled;
                if ($clash = self::clash($record, (int) $record->user_id, CarbonImmutable::parse($record->starts_at), CarbonImmutable::parse($record->ends_at))) {
                    Notification::make()->danger()->title('Not confirmed')->body($clash)->send();
                    $action->halt();
                }
                $record->save();
                $action->success();
            })
            ->successNotificationTitle('Meeting confirmed');
    }

    public static function reject(): Action
    {
        return Action::make('rejectProposal')
            ->label('Reject')
            ->icon(Heroicon::OutlinedXMark)
            ->color('danger')
            ->visible(fn (Meeting $record): bool => $record->status === MeetingStatus::Proposed)
            ->modalHeading('Reject this proposal?')
            ->modalDescription('Nothing is sent to the client. The inquiry stays open for manual scheduling.')
            ->schema([Textarea::make('reason')->label('Reason (optional)')->maxLength(500)->rows(3)])
            ->modalSubmitActionLabel('Reject')
            ->action(function (Meeting $record, array $data, Action $action) {
                $record->forceFill([
                    'status' => MeetingStatus::Rejected,
                    'rejected_by' => auth()->id(),
                    'rejected_at' => now(),
                    'reject_reason' => $data['reason'] ?? null,
                ])->save();
                $record->inquiry?->forceFill(['scheduling_status' => SchedulingStatus::NeedsManual])->save();
                $action->success();
            })
            ->successNotificationTitle('Proposal rejected');
    }

    public static function resend(): Action
    {
        return Action::make('resendEmail')
            ->label('Resend email')
            ->icon(Heroicon::OutlinedEnvelope)
            ->color('gray')
            ->visible(fn (Meeting $record): bool => $record->notify_client && filled($record->client_email)
                && $record->currentEmailKind() !== null && $record->mail_status !== null && $record->mail_status !== MailStatus::Pending)
            ->requiresConfirmation()
            ->modalDescription(fn (Meeting $record): string => "Send the {$record->currentEmailKind()?->value} email to {$record->client_email} again?")
            ->action(function (Meeting $record, Action $action) {
                $record->queueClientEmail($record->currentEmailKind());
                $action->success();
            })
            ->successNotificationTitle('Email queued');
    }

    /** @return array<string, string> radio options: the proposal and its alternatives */
    private static function picks(Meeting $record): array
    {
        $tz = config('rem.display_timezone');
        $names = User::query()->pluck('name', 'id');

        return collect(self::slots($record))->mapWithKeys(fn (array $slot, string $key) => [
            $key => ($key === 'proposal' ? 'Proposed: ' : 'Alternative: ')
                .$slot['starts_at']->setTimezone($tz)->format('D d M, H:i').'–'.$slot['ends_at']->setTimezone($tz)->format('H:i')
                .' · '.($names[$slot['user_id']] ?? '?'),
        ])->all();
    }

    /** @return array<string, array{starts_at: CarbonImmutable, ends_at: CarbonImmutable, user_id: int}> */
    private static function slots(Meeting $record): array
    {
        $slots = ['proposal' => [
            'starts_at' => CarbonImmutable::parse($record->getOriginal('starts_at') ?? $record->starts_at),
            'ends_at' => CarbonImmutable::parse($record->getOriginal('ends_at') ?? $record->ends_at),
            'user_id' => (int) ($record->getOriginal('user_id') ?? $record->user_id),
        ]];
        foreach ($record->ai_alternatives ?? [] as $i => $alt) {
            $slots['alt'.$i] = [
                'starts_at' => CarbonImmutable::parse($alt['starts_at']),
                'ends_at' => CarbonImmutable::parse($alt['ends_at']),
                'user_id' => (int) $alt['user_id'],
            ];
        }

        return $slots;
    }

    private static function clash(Meeting $record, int $userId, CarbonImmutable $start, CarbonImmutable $end): ?string
    {
        if ($start->isPast()) {
            return 'The meeting time has already passed.';
        }

        return app(Availability::class)->clash($userId, $start, $end, $record->id);
    }
}
