import { billingRegion } from '../../lib/commercial-region.mjs'
export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()
  res.setHeader('Cache-Control','private, no-store')
  return res.status(200).json(billingRegion(req.headers))
}
