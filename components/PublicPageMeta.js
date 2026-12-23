import Head from 'next/head'

const SITE = 'https://www.learningonline.ai'
const IMAGE = SITE + '/og-image.png'

// For public, independently useful landing pages. Keep visible copy and metadata
// aligned, and do not use this component for authenticated or checkout routes.
export default function PublicPageMeta({ title, description, path }) {
  const url = SITE + path
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    inLanguage: 'en-AU',
    isPartOf: { '@type': 'WebSite', name: 'LeO AI', url: SITE + '/' },
  }
  return <Head>
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="canonical" href={url} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="LeO AI" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={IMAGE} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="LeO AI — practical AI education" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    <meta name="twitter:image" content={IMAGE} />
    <script type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
    />
  </Head>
}
