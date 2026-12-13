{{--
  Server-rendered <head> tags from the page's `meta` prop (App\Support\Seo), so crawlers and link previews
  get them in the HTML. Every tag carries data-inertia="<key>": the React <Seo> component renders the same
  keys with <Head head-key="...">, and Inertia then updates these tags in place on each visit.
--}}
@php($meta = $page['props']['meta'] ?? null)
@if ($meta)
<title data-inertia="">{{ $meta['title'] }}</title>
<meta data-inertia="description" name="description" content="{{ $meta['description'] }}" />
@if ($meta['robots'])
<meta data-inertia="robots" name="robots" content="{{ $meta['robots'] }}" />
@endif
<link data-inertia="canonical" rel="canonical" href="{{ $meta['canonical'] }}" />
@foreach ($meta['alternates'] as $hreflang => $href)
<link data-inertia="alternate-{{ $hreflang }}" rel="alternate" hreflang="{{ $hreflang }}" href="{{ $href }}" />
@endforeach
<meta data-inertia="og:type" property="og:type" content="{{ $meta['type'] }}" />
<meta data-inertia="og:site_name" property="og:site_name" content="{{ $meta['siteName'] }}" />
<meta data-inertia="og:title" property="og:title" content="{{ $meta['title'] }}" />
<meta data-inertia="og:description" property="og:description" content="{{ $meta['description'] }}" />
<meta data-inertia="og:url" property="og:url" content="{{ $meta['canonical'] }}" />
<meta data-inertia="og:image" property="og:image" content="{{ $meta['image'] }}" />
<meta data-inertia="og:locale" property="og:locale" content="{{ $meta['locale'] }}" />
<meta data-inertia="og:locale:alternate" property="og:locale:alternate" content="{{ $meta['localeAlternate'] }}" />
<meta data-inertia="twitter:card" name="twitter:card" content="summary_large_image" />
@if ($meta['jsonLd'])
<script data-inertia="jsonld" type="application/ld+json">{!! $meta['jsonLd'] !!}</script>
@endif
@else
<title data-inertia="">{{ __('seo.site_name') }}</title>
@endif
