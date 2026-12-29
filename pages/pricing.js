import Head from 'next/head'
import Link from 'next/link'
import Footer from '../components/Footer'
import { Nav } from '../components/ui'
import PublicOfferCards from '../components/PublicOfferCards'
import { useTranslation } from '../lib/i18n'

const FAQS = [
  {q:'Is there a free option?',a:'Yes. The Parents & Caregivers course and the public starter resources are free. You can use the practical toolkit without an account.'},
  {q:'Is this a subscription?',a:'No. New Professionals enrolments are a one-time payment, with 12 months of content updates included. Existing subscriptions are not changed.'},
  {q:'What is included in Professionals?',a:'All 20 professional modules, from AI foundations and everyday work to workflows, governance, security, orchestration and the 90-day execution plan.'},
  {q:'What if I already purchased Starting the Journey?',a:'Your existing access remains. Eligible completed Journey purchases in the same currency are credited towards Professionals; Stripe confirms the exact amount before payment.'},
  {q:'Does pricing differ by country?',a:'Yes. Local pricing is available for Australia, the United States, India and the Philippines. The final local currency and amount are confirmed before payment.'},
  {q:'What is your refund policy?',a:'You may request a full refund within 7 days of purchase if the platform does not deliver value. See the Terms & Refund Policy for details.'},
]

export default function Pricing(){
  const {t}=useTranslation()
  return <>
    <Head>
      <title>Pricing — LeO AI</title>
      <meta name="description" content="Free Parents & Caregivers AI course and practical tools. Learn to apply AI at work with the complete Professionals course. Find the right path before you pay."/>
      <link rel="canonical" href="https://www.learningonline.ai/pricing"/>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:FAQS.map(({q,a})=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))})}}/>
    </Head>
    <Nav/>
    <main className="pt-24 sm:pt-28 pb-12 px-4 sm:px-6 bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-5 sm:mb-7">
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">{t('offers.pricingHeading')}</h1>
          <p className="text-base sm:text-lg mt-3 text-slate-600">{t('offers.pricingIntro')}</p>
        </header>
        <PublicOfferCards headingLevel="h2"/>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-6 text-sm text-slate-600">
          <span>7-day money-back guarantee</span><span>Secure Stripe payment</span><Link href="/terms" className="font-semibold text-indigo-700 hover:underline">View Terms &amp; Refund Policy</Link>
        </div>
        <section className="mt-10 sm:mt-14 max-w-3xl mx-auto" aria-labelledby="pricing-questions">
          <h2 id="pricing-questions" className="font-display font-bold text-2xl mb-4 text-slate-900">Common questions</h2>
          {FAQS.map(({q,a})=><details key={q} className="border-b border-slate-200 py-4"><summary className="cursor-pointer font-semibold text-slate-900">{q}</summary><p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p></details>)}
          <p className="mt-6 text-sm text-slate-600">Need bespoke enterprise support? <Link href="/contact" className="font-semibold text-indigo-700 hover:underline">Contact us →</Link></p>
        </section>
      </div>
    </main>
    <Footer variant="dark"/>
  </>
}
