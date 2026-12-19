/**
 * Product analytics, off by default.
 *
 * Nothing is sent anywhere unless the site is built with VITE_ANALYTICS_ENDPOINT set to an endpoint
 * the owner controls (e.g. a self-hosted Plausible/Umami collector or their own API). With no endpoint,
 * events only go to an in-memory buffer (window.__dalatoiEvents in development) for debugging.
 *
 * Privacy rules enforced here, whatever the caller passes:
 * - Respects Do Not Track / Global Privacy Control.
 * - Only whitelisted, non-identifying properties are kept (no coordinates, no free text beyond a
 *   short search query, no user id, no cookies).
 */
export type AnalyticsEvent =
  | { name: 'search'; props: { query: string; results: number } }
  | { name: 'filter_change'; props: { active: number } }
  | { name: 'plan_generated'; props: { days: number; people: number; transport: string; budget: number; overBudget: boolean } }
  | { name: 'favorite_toggle'; props: { placeId: string; on: boolean } }
  | { name: 'add_to_trip'; props: { placeId: string } }
  | { name: 'share'; props: { what: 'place' | 'trip'; method: 'native' | 'copy' } }
  | { name: 'pdf_export'; props: { days: number } }
  | { name: 'directions'; props: { placeId: string } }

// import.meta.env is replaced at build time; the fallback keeps plain Node (scripts, tests) working.
const env: Record<string, unknown> = (import.meta as { env?: Record<string, unknown> }).env ?? {}
const ENDPOINT = typeof env.VITE_ANALYTICS_ENDPOINT === 'string' ? env.VITE_ANALYTICS_ENDPOINT.trim() || null : null
const ALLOWED = new Set(['query', 'results', 'active', 'days', 'people', 'transport', 'budget', 'overBudget', 'placeId', 'on', 'what', 'method'])
const buffer: { name: string; props: Record<string, unknown>; path: string; t: number }[] = []

function optedOut() {
  if (typeof navigator === 'undefined') return true
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true
}

function clean(props: Record<string, unknown>) {
  const out: Record<string, string | number | boolean> = {}
  for (const [k, v] of Object.entries(props)) {
    if (!ALLOWED.has(k)) continue
    if (typeof v === 'number' && Number.isFinite(v)) out[k] = v
    else if (typeof v === 'boolean') out[k] = v
    else if (typeof v === 'string') out[k] = v.slice(0, 60)
  }
  return out
}

export function track<E extends AnalyticsEvent>(name: E['name'], props: E['props']) {
  try {
    if (optedOut()) return
    const event = { name, props: clean(props as Record<string, unknown>), path: location.pathname, t: Date.now() }
    buffer.push(event)
    if (buffer.length > 100) buffer.shift()
    if (env.DEV) (window as unknown as { __dalatoiEvents: typeof buffer }).__dalatoiEvents = buffer
    if (!ENDPOINT) return
    const body = JSON.stringify(event)
    if (!navigator.sendBeacon?.(ENDPOINT, body)) void fetch(ENDPOINT, { method: 'POST', body, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {})
  } catch {
    /* analytics must never break the page */
  }
}

export const analyticsEnabled = () => ENDPOINT != null && !optedOut()
