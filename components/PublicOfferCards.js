import Link from 'next/link'
import { useAuth } from '../lib/auth'
import { useRegion } from '../lib/region'
import { REGIONAL_PRICING, getPriceLabel } from '../data/tiers'
import { useTranslation } from '../lib/i18n'

export default function PublicOfferCards({ headingLevel = 'h3' }) {
  const { user } = useAuth()
  const { region, loading, source } = useRegion()
  const { t, lang, setLang } = useTranslation()
  const H = headingLevel
  const config = REGIONAL_PRICING[region] || REGIONAL_PRICING.AU
  const pro = user?.tier === 'pro'
  // Existing Journey customers can continue learning; the server independently
  // calculates any credit against the Professionals purchase.
  const journey = user?.tier === 'journey'
  return <>
    <div className="flex items-center justify-end gap-2 mb-3 text-sm text-slate-700 flex-wrap">
      <label htmlFor="offer-language">{t('offers.language')}</label>
      <select id="offer-language" aria-label="Offer language" value={lang} onChange={event=>setLang(event.target.value)} className="rounded-lg border border-slate-300 bg-white text-slate-900 px-3 py-2 min-h-[40px] text-sm">
        <option value="en">English</option><option value="hi">हिन्दी</option><option value="tl">Filipino</option>
      </select>
      {lang!=='en' && <p className="w-full text-right text-xs text-slate-600">{t('offers.englishLessons')}</p>}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5"  data-testid="public-offer-cards">
      <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col text-slate-900" data-testid="offer-parents">
        <div className="text-sm font-semibold text-teal-700 mb-2">{t('offers.freeTag')}</div>
        <H data-testid="pricing-title-parents" className="font-display font-bold text-2xl tracking-tight mb-2 text-slate-900">{t('offers.freeTitle')}</H>
        <div className="text-3xl font-display font-bold text-slate-900" data-testid="offer-price-parents">{t('offers.freePrice')}</div>
        <p className="text-sm text-slate-600 mt-2">{t('offers.freeDescription')}</p>
        <ul className="text-sm text-slate-700 leading-relaxed space-y-1.5 my-4 flex-1">{t('offers.freeFeatures').map(f=><li key={f} className="flex gap-2"><span aria-hidden="true" className="font-bold text-teal-700">✓</span>{f}</li>)}</ul>
        <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-sm font-semibold">
          <Link href="/parent-guide" className="text-teal-700 hover:underline">{t('offers.familyGuide')} →</Link>
          <Link href="/practical-toolkit" className="text-teal-700 hover:underline">{t('offers.toolkit')} →</Link>
        </div>
        <Link href={user ? '/parents' : '/signup?redirect=/parents'} className="rounded-xl text-center px-4 py-3 font-semibold text-sm bg-teal-700 text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700">{user?t('offers.continue'):t('offers.freeCTA')} →</Link>
      </article>
      <article className="rounded-2xl border-2 border-[#3458e8] bg-white p-5 sm:p-6 flex flex-col text-slate-900" data-testid="offer-pro">
        <div className="text-sm font-semibold text-indigo-700 mb-2">{t('offers.professionalTag')}</div>
        <H data-testid="pricing-title-pro" className="font-display font-bold text-2xl tracking-tight mb-2 text-slate-900">{t('offers.professionalTitle')}</H>
        <div className="text-3xl font-display font-bold text-slate-900" data-testid="offer-price-pro" aria-live="polite">{loading ? '—' : <>{getPriceLabel('pro',region)} <span className="text-sm text-slate-600 font-medium">{config.currency}</span></>}</div>
        <p className="text-xs font-medium text-indigo-700 mt-1">{t('offers.oneTime')}</p>
        <p className="text-sm text-slate-600 mt-2">{t('offers.professionalDescription')}</p>
        <ul className="text-sm text-slate-700 leading-relaxed space-y-1.5 my-4 flex-1">{t('offers.professionalFeatures').map(f=><li key={f} className="flex gap-2"><span aria-hidden="true" className="font-bold text-indigo-700">✓</span>{f}</li>)}</ul>
        <div className="flex flex-wrap gap-x-4 gap-y-2 mb-4 text-sm font-semibold">
          <Link href="/curriculum#full-syllabus" className="text-indigo-700 hover:underline">{t('offers.syllabus')} →</Link>
          <Link href={user?'/dashboard':'/signup?redirect=/dashboard'} className="text-indigo-700 hover:underline">{t('offers.trial')} →</Link>
        </div>
        <Link href={pro?'/dashboard':'/checkout?tier=pro'} className="rounded-xl text-center px-4 py-3 font-semibold text-sm bg-[#3458e8] text-white hover:bg-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700">{pro?t('offers.continue'):journey?t('offers.upgrade'):t('offers.professionalCTA')} →</Link>
      </article>
    </div>
    {source==='url' && <p role="status" className="text-xs text-slate-600 mt-3">{t('offers.regionalPreview')}</p>}
  </>
}
