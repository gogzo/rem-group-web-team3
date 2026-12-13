<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    @include('partials.seo')
    {{-- Start the main font while the CSS loads (it is also cached for a year: hashed name in /build). --}}
    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/manrope-latin.woff2') }}" crossorigin />
    @if (app()->getLocale() === 'mk')
    <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/manrope-cyrillic.woff2') }}" crossorigin />
    @endif
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
  </head>
  <body>
    @inertia
  </body>
</html>
