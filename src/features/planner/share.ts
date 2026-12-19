import { getPlaceById } from '../../data/places'
import { DEFAULT_OPTIONS, type StopKind, type Trip } from './types'

const KINDS: StopKind[] = ['breakfast', 'sight', 'lunch', 'coffee', 'snack', 'dinner', 'night', 'clouds', 'custom']
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

/**
 * Compact share format in the URL hash: options + place ids per day (no personal data).
 * Example: #chia-se=<base64url(JSON)>
 */
interface Shared {
  v: 1
  t: string
  o: Trip['options']
  d: { p: string; k: string; s: number; m: number; c: number; ck: 0 | 1; g?: number; pn?: 1 }[][]
}

const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))

export function encodeTrip(trip: Trip): string {
  const data: Shared = {
    v: 1,
    t: trip.title,
    o: trip.options,
    d: trip.days.map((d) => d.stops.map((s) => ({ p: s.placeId, k: s.kind, s: s.start, m: s.duration, c: s.cost, ck: s.costKnown ? 1 : 0, g: s.groupCost, pn: s.pinned ? 1 : undefined }))),
  }
  return b64url(JSON.stringify(data))
}

export function decodeTrip(code: string): Trip | null {
  try {
    const data = JSON.parse(unb64url(code)) as Shared
    if (data.v !== 1 || !Array.isArray(data.d)) return null
    return {
      id: `trip-shared-${Date.now().toString(36)}`,
      title: String(data.t).slice(0, 80),
      // The link is untrusted input: clamp every option instead of trusting it.
      options: {
        ...DEFAULT_OPTIONS,
        ...data.o,
        days: num(data.o?.days, 1, 7, 1),
        people: num(data.o?.people, 1, 30, 2),
        budget: num(data.o?.budget, 0, 50_000_000, DEFAULT_OPTIONS.budget),
        maxLegKm: data.o?.maxLegKm == null ? undefined : num(data.o.maxLegKm, 0.3, 100, 1.2),
        transport: (['walk', 'motorbike', 'car'] as const).includes(data.o?.transport) ? data.o.transport : DEFAULT_OPTIONS.transport,
      },
      createdAt: new Date().toISOString(),
      days: data.d.map((day) => ({
        stops: day
          .filter((s) => getPlaceById(s.p) && KINDS.includes(s.k as StopKind))
          .map((s, i) => ({
            uid: `sh${i}${Math.random().toString(36).slice(2, 7)}`,
            placeId: s.p,
            kind: s.k as StopKind,
            start: num(s.s, 0, 1439, 0),
            duration: num(s.m, 10, 600, 60),
            travelMin: null,
            cost: num(s.c, 0, 50_000_000, 0),
            costKnown: s.ck === 1,
            groupCost: s.g == null ? undefined : num(s.g, 0, 500_000_000, 0),
            pinned: s.pn === 1 || undefined,
          })),
      })),
    }
  } catch {
    return null
  }
}
