import { Head, usePage } from '@inertiajs/react'

/**
 * Page <head> tags from the `meta` prop. The server already printed the same tags with the same keys
 * (resources/views/partials/seo.blade.php); each `head-key` becomes data-inertia="<key>", which is how
 * Inertia matches them and updates them in place when you navigate.
 */
export default function Seo() {
  const { meta } = usePage().props
  if (!meta) return null

  return (
    <Head>
      <title>{meta.title}</title>
      <meta head-key="description" name="description" content={meta.description} />
      {meta.robots && <meta head-key="robots" name="robots" content={meta.robots} />}
      <link head-key="canonical" rel="canonical" href={meta.canonical} />
      {Object.entries(meta.alternates).map(([lang, href]) => (
        // Spelled `hreflang` (not React's hrefLang): <Head> writes prop names into the HTML as they are.
        <link key={lang} head-key={`alternate-${lang}`} rel="alternate" {...{ hreflang: lang }} href={href} />
      ))}
      <meta head-key="og:type" property="og:type" content={meta.type} />
      <meta head-key="og:site_name" property="og:site_name" content={meta.siteName} />
      <meta head-key="og:title" property="og:title" content={meta.title} />
      <meta head-key="og:description" property="og:description" content={meta.description} />
      <meta head-key="og:url" property="og:url" content={meta.canonical} />
      <meta head-key="og:image" property="og:image" content={meta.image} />
      <meta head-key="og:locale" property="og:locale" content={meta.locale} />
      <meta head-key="og:locale:alternate" property="og:locale:alternate" content={meta.localeAlternate} />
      <meta head-key="twitter:card" name="twitter:card" content="summary_large_image" />
      {meta.jsonLd && <script head-key="jsonld" type="application/ld+json" dangerouslySetInnerHTML={{ __html: meta.jsonLd }} />}
    </Head>
  )
}
