import { useRegion } from '../lib/region'
export default function RegionBadge({ className = '' }) {
  const { region, source, choice } = useRegion({ allowPreview: false })
  if (!region) return null
  return <span className={className} title={source === 'manual' ? 'Selected pricing region' : 'Detected pricing region'}>· {choice === 'OTHER' ? 'AUD' : region}</span>
}
