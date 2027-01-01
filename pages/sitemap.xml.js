// pages/sitemap.xml.js
//
// Serves /sitemap.xml dynamically. Listing only public, indexable marketing/
// content pages — deliberately excluding auth (login/signup), transactional
// (checkout/success/course-complete) and app (dashboard) pages, which we don't
// want in search results.
//
// changefreq/priority are hints to crawlers, not guarantees. Home + pricing +
// choose-ai are the highest-priority entry points.

const SITE = 'https://www.learningonline.ai'

// path, changefreq, priority
const PAGES = [
  ['/',                'weekly',  '1.0'],
  ['/pricing',         'weekly',  '0.9'],
  ['/curriculum',      'weekly',  '0.9'],
  ['/parent-guide',    'monthly', '0.8'],
  ['/playground', 'monthly', '0.8'],
  ['/preview', 'monthly', '0.8'],
  ['/prompt-lab', 'monthly', '0.8'],
  ['/practical-toolkit', 'monthly', '0.8'],
  ['/ai-model-guide', 'weekly', '0.7'],
  ['/enterprise', 'weekly', '0.9'],
  ['/alignment', 'weekly', '0.9'],
  ['/ai-design-principles', 'monthly', '0.8'],
  ['/ai-responsibility-assessment', 'monthly', '0.8'],
  ['/simulation-lab', 'monthly', '0.8'],
  ['/ai-readiness', 'monthly', '0.8'],
  ['/use-cases', 'monthly', '0.8'],
  ['/about',           'monthly', '0.7'],
  ['/career-readiness','monthly', '0.8'],
  ['/career-risk-assessment','monthly','0.9'],
  ['/ai-career-readiness-checklist','monthly','0.8'],
  ['/business-intelligence','monthly','0.7'],
  ['/choose-ai',       'weekly',  '0.9'],
  ['/mindset',         'monthly', '0.7'],
  ['/roadmap',         'monthly', '0.6'],
  ['/model-selection', 'monthly', '0.7'],
  ['/roi-calculator',  'monthly', '0.7'],
  ['/glossary',        'monthly', '0.6'],
  ['/contact',         'monthly', '0.5'],
  ['/terms',           'yearly',  '0.3'],
  ['/privacy',         'yearly',  '0.3'],
]

function buildSitemap() {
  const urls = PAGES.map(([path, freq, pri]) => `  <url>
    <loc>${SITE}${path}</loc>
    <changefreq>${freq}</changefreq>
    <priority>${pri}</priority>
  </url>`).join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`
}

export async function getServerSideProps({ res }) {
  res.setHeader('Content-Type', 'application/xml')
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate')
  res.write(buildSitemap())
  res.end()
  return { props: {} }
}

// Page component never renders (response is written above), but Next requires a default export.
export default function Sitemap() { return null }
