{{-- Client meeting email. Every client/admin-typed value arrives markdown-escaped (App\Support\Meetings\MailText). --}}
<x-mail::message>
@if ($kind !== 'confirmed')
<span class="tag">{{ __('meeting.tag_'.$kind) }}</span>
@endif

# {{ __('meeting.heading_'.$kind) }}

{{ __('meeting.greeting', ['name' => $firstName]) }}

{{ __('meeting.intro_'.$kind) }}

<x-mail::table>
| | |
|:--|:--|
| {{ __('meeting.about') }} | {{ $about }} |
| {{ __('meeting.when') }} | **{{ $when }}** |
| {{ __('meeting.duration') }} | {{ $duration }} |
| {{ __('meeting.where') }} | {{ $where }} |
| {{ __('meeting.with') }} | {{ $agent }} |
</x-mail::table>

@if ($meetUrl)
<x-mail::button :url="$meetUrl">{{ __('meeting.join') }}</x-mail::button>
@endif

@if ($googleUrl)
<x-mail::button :url="$googleUrl">{{ __('meeting.add_google') }}</x-mail::button>

<p style="text-align:center;font-size:13px;color:#6b6b6b;margin-top:-8px">{{ __('meeting.ics_note') }}</p>
@endif

@if ($attendingUrl)
<table width="100%" role="presentation" style="margin:10px 0 22px"><tr><td align="center">
<a href="{{ $attendingUrl }}" class="button button-secondary" target="_blank" rel="noopener">{{ __('meeting.attending') }}</a>&nbsp;
<a href="{{ $rescheduleUrl }}" class="button button-secondary" target="_blank" rel="noopener">{{ __('meeting.reschedule') }}</a>
</td></tr></table>
@endif

@if ($kind === 'cancelled')
{{ __('meeting.cancel_followup') }}
@endif

{{ __('meeting.reply') }}

{{ __($kind === 'cancelled' ? 'meeting.signoff_cancelled' : 'meeting.signoff') }}<br>
**{{ $agent }}**<br>
REM Real Estate

<x-slot:subcopy>
REM Real Estate · {{ $office }} · {{ $phone }} · [{{ $email }}](mailto:{{ $email }}) · [rem.mk]({{ config('app.url') }})
</x-slot:subcopy>
</x-mail::message>
