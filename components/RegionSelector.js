import { useTranslation } from '../lib/i18n'

const REGIONS = [
  ['AU','Australia · AUD'], ['US','United States · USD'],
  ['IN','India · INR'], ['PH','Philippines · PHP'],
]

export default function RegionSelector({ state, className = '', checkout = false }) {
  const { t } = useTranslation()
  const { region, choice, setRegion, source } = state
  const value = choice || ''
  const detectedLabel = region && source === 'geo' ? REGIONS.find(([code])=>code===region)?.[1] : null
  return (
    <label className={`flex flex-wrap items-center gap-2 text-sm font-semibold text-gray-700 ${className}`}>
      <span>{checkout ? 'Billing country' : t('offers.countryLabel')}</span>
      <select
        value={value}
        onChange={e => setRegion(e.target.value)}
        aria-label={checkout ? 'Billing country' : 'Select your pricing region'}
        className="max-w-full bg-white border border-gray-300 rounded-lg px-2.5 py-2 min-h-[44px] text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue cursor-pointer"
      >
        <option value="">{checkout ? 'Use detected country' : t('offers.detectCountry')}{detectedLabel ? ' — '+detectedLabel : ''}</option>
        {REGIONS.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
        <option value="OTHER">{checkout ? 'Other country · AUD' : t('offers.otherCountry')}</option>
      </select>
    </label>
  )
}
