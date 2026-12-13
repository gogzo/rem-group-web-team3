<x-mail::message>
# New inquiry

**Topic:** {{ $inquiry->topic->label() }}
@if ($inquiry->property)
**Property:** {{ $inquiry->property->name['en'] ?? $inquiry->property->slug }}
@endif
**Sent in:** {{ $language }} · {{ $inquiry->created_at->timezone(config('rem.display_timezone'))->format('d.m.Y H:i') }}

<x-mail::table>
| | |
|:--|:--|
| Name | {{ $inquiry->name }} |
| Email | {{ $inquiry->email }} |
| Phone | {{ $inquiry->phone ?: '—' }} |
@foreach ($details as $label => $value)
| {{ $label }} | {{ $value }} |
@endforeach
</x-mail::table>

@if ($inquiry->message)
**Message**

{{ $inquiry->message }}
@endif

Reply to this email to answer {{ $inquiry->name }} directly.
</x-mail::message>
