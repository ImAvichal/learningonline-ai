import { useState, useEffect } from 'react'
import { regionForChoice } from './commercial-region.mjs'

// A new session-only key avoids restoring old, possibly misleading preferences.
// The URL override remains a non-persistent diagnostic preview, never checkout.
const CHOICE_KEY = 'leo-billing-country-v1'
const CHANGE_EVENT = 'leon-region-change'
let inMemoryChoice = null

function savedChoice() {
  try {
    const choice = sessionStorage.getItem(CHOICE_KEY)
    if (regionForChoice(choice)) return choice
  } catch {}
  return inMemoryChoice
}

export function useRegion({ allowPreview = true } = {}) {
  const [geo, setGeo] = useState({ country: null, region: null })
  const [choice, setChoice] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [initial, setInitial] = useState(true)

  useEffect(() => {
    let active = true
    let request = 0
    setChoice(savedChoice())
    const urlRegion = new URLSearchParams(window.location.search).get('region')
    setPreview(allowPreview && urlRegion !== 'OTHER' && regionForChoice(urlRegion) ? urlRegion : null)

    const refresh = async () => {
      const ticket = ++request
      // During a refresh a detected quote is not safe to submit. A manual
      // selection remains explicit and is revalidated at checkout.
      setLoading(true)
      try {
        const response = await fetch('/api/region', { cache: 'no-store', signal: AbortSignal.timeout(7000) })
        if (!response.ok) throw Error('Region lookup failed')
        const data = await response.json()
        if (active && ticket === request) {
          setGeo({ country: data.country || null, region: data.region !== 'OTHER' ? regionForChoice(data.region) : null })
        }
      } catch {
        if (active && ticket === request) setGeo({ country: null, region: null })
      } finally {
        if (active && ticket === request) { setLoading(false); setInitial(false) }
      }
    }

    const onVisibility = () => { if (document.visibilityState === 'visible') refresh() }
    const onChoice = event => {
      setChoice(regionForChoice(event.detail) ? event.detail : null)
      setPreview(null)
    }
    refresh()
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener(CHANGE_EVENT, onChoice)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener(CHANGE_EVENT, onChoice)
    }
  }, [allowPreview])

  const setRegion = next => {
    const value = regionForChoice(next) ? next : null
    inMemoryChoice = value
    try {
      if (value) sessionStorage.setItem(CHOICE_KEY, value)
      else sessionStorage.removeItem(CHOICE_KEY)
    } catch {}
    setChoice(value)
    setPreview(null)
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: value }))
  }

  const region = preview || regionForChoice(choice) || geo.region
  return {
    region, choice, country: geo.country, detectedRegion: geo.region,
    loading: initial && !choice && !preview, checking: loading && !choice && !preview,
    source: preview ? 'url' : choice ? 'manual' : geo.region ? 'geo' : 'unknown',
    setRegion,
  }
}
