<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>{{ __('meeting.response_title') }} · REM</title>
    <style>
        body { margin: 0; background: #f2f1ef; color: #222; font-family: Manrope, 'Segoe UI', Helvetica, Arial, sans-serif; }
        main { max-width: 520px; margin: 56px auto; padding: 0 20px; }
        .logo { display: block; margin: 0 auto 28px; width: 122px; height: 36px; }
        .card { background: #fff; border: 2px solid #222; box-shadow: 6px 6px 0 #c8102e; padding: 32px; }
        h1 { margin: 0 0 18px; font-size: 22px; font-weight: 800; text-transform: uppercase; letter-spacing: -0.01em; }
        .meta { margin: 0 0 22px; padding: 14px 16px; background: #f2f1ef; border-left: 4px solid #c8102e; line-height: 1.5; }
        p { line-height: 1.6; }
        button, .link { display: inline-block; border: 0; background: #c8102e; color: #fff; font: 700 13px/1 inherit; font-family: inherit; text-transform: uppercase; letter-spacing: .04em; padding: 14px 22px; cursor: pointer; text-decoration: none; }
        .link { background: #fff; color: #222; border: 2px solid #222; padding: 12px 20px; }
    </style>
</head>
<body>
<main>
    <img class="logo" src="{{ asset('images/email-logo.png') }}" alt="REM Real Estate">
    <div class="card">
        <h1>{{ __('meeting.response_title') }}</h1>
        <div class="meta"><strong>{{ $meeting->title }}</strong><br>{{ $when }} ({{ __('meeting.tz') }})</div>
        @if (! $open && ! $done)
            <p>{{ __('meeting.response_inactive') }}</p>
        @elseif ($done)
            <p role="status">{{ $open ? __('meeting.response_'.$answer->value.'_done') : __('meeting.response_inactive') }}</p>
        @else
            <p>{{ __('meeting.response_'.$answer->value.'_question') }}</p>
            <form method="post" action="{{ $action }}">
                @csrf
                <button type="submit">{{ __('meeting.response_'.$answer->value.'_button') }}</button>
            </form>
        @endif
        <p style="margin-top:26px"><a class="link" href="{{ url(app()->getLocale() === 'mk' ? '/mk' : '/') }}">{{ __('meeting.back') }}</a></p>
    </div>
</main>
</body>
</html>
