import type { Area, Place } from '../../types/place'
import { typicalCost } from '../../utils/format'
import { distanceKm, estimateTravelMinutes, type LatLng } from '../../utils/geo'
import { isWithinHours } from '../../utils/hours'
import type { Interest, PlanOptions, StopKind, Trip, TripDay, TripStop } from './types'

/** Approximate centre of each area, used as the daily starting point (where you sleep). */
export const AREA_CENTER: Record<Area, LatLng> = {
  center: { lat: 11.9416, lng: 108.4383 },
  'tuyen-lam': { lat: 11.8955, lng: 108.4335 },
  south: { lat: 11.9045, lng: 108.4495 },
  north: { lat: 12.0005, lng: 108.4395 },
  east: { lat: 11.9455, lng: 108.4995 },
  west: { lat: 11.9325, lng: 108.4005 },
}

/** Per-person fallback costs when a place has no published price (shown as "ước tính"). */
const FALLBACK_COST: Record<StopKind, number> = {
  breakfast: 40_000,
  lunch: 70_000,
  dinner: 150_000,
  coffee: 50_000,
  night: 80_000,
  sight: 30_000,
  clouds: 30_000,
  custom: 50_000,
}

const INTEREST_MATCH: Record<Interest, (p: Place) => boolean> = {
  food: (p) => p.category === 'food',
  coffee: (p) => p.category === 'cafe',
  night: (p) => p.category === 'nightlife',
  clouds: (p) => p.category === 'viewpoint' || p.subcategories.some((s) => s === 'cloud' || s === 'cloud-hunting'),
  photo: (p) => p.view || p.subcategories.some((s) => ['checkin', 'flower-garden', 'heritage', 'sunset', 'pine-view'].includes(s)),
  nature: (p) => p.subcategories.some((s) => ['waterfall', 'lake', 'pine-hill', 'nature', 'camping', 'tea-hill', 'valley-view'].includes(s)),
  relax: (p) => p.subcategories.some((s) => ['quiet', 'lake', 'flower-garden', 'resort', 'acoustic'].includes(s)),
  explore: (p) => p.subcategories.some((s) => ['heritage', 'museum', 'market', 'pagoda-church', 'walking-street'].includes(s)),
}

interface SlotSpec {
  kind: StopKind
  at: number // preferred start, minutes
  pick: (p: Place) => boolean
}

const isFood = (p: Place) => p.category === 'food'
const isSight = (p: Place) => p.category === 'attraction' || p.category === 'viewpoint'

function daySlots(opts: PlanOptions, dayIndex: number): SlotSpec[] {
  const has = (i: Interest) => opts.interests.includes(i)
  const s: SlotSpec[] = []
  if (has('clouds') && dayIndex === 0) {
    s.push({ kind: 'clouds', at: 5 * 60 + 15, pick: (p) => INTEREST_MATCH.clouds(p) && p.category !== 'cafe' })
  }
  s.push({
    kind: 'breakfast',
    at: 7 * 60 + 15,
    pick: (p) => isFood(p) && p.subcategories.some((x) => ['an-sang', 'banh-can', 'banh-mi-xiu-mai', 'sua-dau-nanh', 'bun-pho'].includes(x)),
  })
  const sightsAm = opts.pace === 'relaxed' ? 1 : 2
  for (let i = 0; i < sightsAm; i++) s.push({ kind: 'sight', at: 8 * 60 + 30 + i * 105, pick: isSight })
  s.push({ kind: 'lunch', at: 11 * 60 + 45, pick: (p) => isFood(p) && !p.subcategories.includes('an-khuya') })
  if (has('coffee') || opts.pace !== 'packed') s.push({ kind: 'coffee', at: 13 * 60 + 30, pick: (p) => p.category === 'cafe' })
  const sightsPm = opts.pace === 'packed' ? 2 : 1
  for (let i = 0; i < sightsPm; i++) s.push({ kind: 'sight', at: 15 * 60 + i * 100, pick: isSight })
  s.push({
    kind: 'dinner',
    at: 18 * 60,
    pick: (p) => isFood(p) && !p.subcategories.every((x) => x === 'an-sang'),
  })
  if (has('night') || opts.pace === 'packed') s.push({ kind: 'night', at: 19 * 60 + 45, pick: (p) => p.category === 'nightlife' })
  return s
}

function slotDuration(kind: StopKind, p: Place, pace: PlanOptions['pace']): number {
  const base = Math.min(Math.max(p.durationMin || 60, 30), 180)
  const meal = { breakfast: 45, lunch: 60, dinner: 75 } as Record<string, number>
  const d = meal[kind] ?? (kind === 'coffee' ? 60 : base)
  return pace === 'relaxed' ? Math.round(d * 1.2) : pace === 'packed' ? Math.round(d * 0.85) : d
}

/** Time-of-day fit using verified hours when present, otherwise the place's recommended times. */
function fitsTime(p: Place, start: number, kind: StopKind): boolean {
  if (p.hours) return isWithinHours(p.hours, start + 10)
  const tags = p.bestTimeTags
  if (!tags.length) return true
  const h = start / 60
  if (kind === 'clouds') return tags.includes('sunrise') || tags.includes('morning')
  if (h < 10) return tags.some((t) => t === 'sunrise' || t === 'morning')
  if (h < 14) return tags.some((t) => t === 'morning' || t === 'noon' || t === 'afternoon')
  if (h < 18) return tags.some((t) => t === 'afternoon' || t === 'sunset' || t === 'noon')
  return tags.some((t) => t === 'evening' || t === 'night' || t === 'sunset')
}

function placeCost(p: Place, kind: StopKind): { cost: number; known: boolean } {
  const c = typicalCost(p)
  return c == null ? { cost: FALLBACK_COST[kind], known: false } : { cost: c, known: true }
}

/** Small deterministic PRNG so "Tạo lại" gives a different but reproducible plan. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let uidCounter = 0
export const newUid = () => `s${Date.now().toString(36)}${(uidCounter++).toString(36)}`

/**
 * Greedy day-by-day planner.
 * - Each slot picks the best unused place: interest match + source count − distance from the
 *   previous stop (keeps a day inside one part of town and avoids doubling back).
 * - Verified opening hours must cover the slot; otherwise recommended times are used.
 * - Food picks are kept within the remaining daily budget when prices are known.
 * - Pinned places (added by the user) are placed first, each once.
 */
export function buildPlan(all: Place[], opts: PlanOptions, pinnedIds: string[] = [], seed = 1): Trip {
  const rand = rng(seed)
  const used = new Set<string>()
  const pinned = new Set(pinnedIds)
  const days: TripDay[] = []
  const walkFactor = opts.transport === 'walk' ? 3 : 1
  const pool = all.filter((p) => p.category !== 'stay')

  for (let d = 0; d < Math.max(1, opts.days); d++) {
    let pos: LatLng = AREA_CENTER[opts.base]
    let spent = 0
    const stops: TripStop[] = []
    const slots = daySlots(opts, d)
    let clock = slots[0].at

    for (const [si, slot] of slots.entries()) {
      const start = Math.max(clock, slot.at)
      const mealsLeft = slots.slice(si).filter((s) => ['breakfast', 'lunch', 'dinner'].includes(s.kind)).length
      let best: { p: Place; score: number } | null = null
      for (const p of pool) {
        if (used.has(p.id) || !slot.pick(p)) continue
        if (!fitsTime(p, start, slot.kind)) continue
        const km = distanceKm(pos, p)
        let score = 0
        if (pinned.has(p.id)) score += 100
        for (const i of opts.interests) if (INTEREST_MATCH[i](p)) score += 2
        score += Math.min(p.sources.length, 4) * 0.4
        if (p.images.length) score += 0.3
        score -= km * 0.55 * walkFactor
        if (opts.transport === 'walk' && km > 3) score -= 20
        const { cost, known } = placeCost(p, slot.kind)
        const remaining = opts.budget - spent
        if (known && mealsLeft > 0 && cost > (remaining / mealsLeft) * 1.6) score -= 4
        if (known && cost > remaining) score -= 8
        score += rand() * 0.8 // variety between regenerations
        if (!best || score > best.score) best = { p, score }
      }
      if (!best) continue
      const p = best.p
      const travel = estimateTravelMinutes(pos, p, opts.transport)
      const arrive = stops.length ? Math.max(start, clock + (travel ?? 0)) : start
      const duration = slotDuration(slot.kind, p, opts.pace)
      const { cost, known } = placeCost(p, slot.kind)
      stops.push({ uid: newUid(), placeId: p.id, kind: slot.kind, start: arrive, duration, travelMin: travel, cost, costKnown: known })
      used.add(p.id)
      spent += cost
      pos = p
      clock = arrive + duration
    }
    days.push({ stops })
  }

  return {
    id: `trip-${Date.now().toString(36)}`,
    title: `Đà Lạt ${opts.days} ngày`,
    options: opts,
    days,
    createdAt: new Date().toISOString(),
  }
}

/** Recompute start times and travel after the user reorders, adds or removes stops. */
export function retimeDay(day: TripDay, byId: (id: string) => Place | undefined, opts: PlanOptions): TripDay {
  let pos: LatLng = AREA_CENTER[opts.base]
  const s0 = day.stops[0]?.start ?? 0
  const first = s0 >= 5 * 60 ? s0 : 7 * 60 + 30
  let clock = first
  const stops = day.stops.map((s, i) => {
    const p = byId(s.placeId)
    if (!p) return s
    const travel = estimateTravelMinutes(pos, p, opts.transport)
    const start = i === 0 ? Math.min(first, 23 * 60) : clock + travel
    pos = p
    clock = start + s.duration
    return { ...s, start, travelMin: travel }
  })
  return { stops }
}

export function dayTotals(day: TripDay) {
  return day.stops.reduce(
    (acc, s) => ({
      cost: acc.cost + s.cost,
      unknown: acc.unknown + (s.costKnown ? 0 : 1),
      travel: acc.travel + (s.travelMin ?? 0),
    }),
    { cost: 0, unknown: 0, travel: 0 },
  )
}

/** Suggest replacements for one stop: same kind, unused, close to the neighbours. */
export function alternativesFor(all: Place[], trip: Trip, dayIdx: number, stopIdx: number, limit = 4): Place[] {
  const day = trip.days[dayIdx]
  const stop = day.stops[stopIdx]
  const current = all.find((p) => p.id === stop.placeId)
  const used = new Set(trip.days.flatMap((d) => d.stops.map((s) => s.placeId)))
  const ref = current ?? AREA_CENTER[trip.options.base]
  return all
    .filter((p) => !used.has(p.id) && current && p.category === current.category)
    .map((p) => ({ p, km: distanceKm(ref, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
    .map((x) => x.p)
}

export function formatClock(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
