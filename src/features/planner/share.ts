import { getPlaceById } from '../../data/places'
import type { Trip } from './types'

/**
 * Compact share format in the URL hash: options + place ids per day (no personal data).
 * Example: #chia-se=<base64url(JSON)>
 */
interface Shared {
  v: 1
  t: string
  o: Trip['options']
  d: { p: string; k: string; s: number; m: number; c: number; ck: 0 | 1 }[][]
}

const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))

export function encodeTrip(trip: Trip): string {
  const data: Shared = {
    v: 1,
    t: trip.title,
    o: trip.options,
    d: trip.days.map((d) => d.stops.map((s) => ({ p: s.placeId, k: s.kind, s: s.start, m: s.duration, c: s.cost, ck: s.costKnown ? 1 : 0 }))),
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
      options: data.o,
      createdAt: new Date().toISOString(),
      days: data.d.map((day) => ({
        stops: day
          .filter((s) => getPlaceById(s.p))
          .map((s, i) => ({
            uid: `sh${i}${Math.random().toString(36).slice(2, 7)}`,
            placeId: s.p,
            kind: s.k as Trip['days'][number]['stops'][number]['kind'],
            start: Number(s.s) || 0,
            duration: Number(s.m) || 60,
            travelMin: null,
            cost: Number(s.c) || 0,
            costKnown: s.ck === 1,
          })),
      })),
    }
  } catch {
    return null
  }
}
