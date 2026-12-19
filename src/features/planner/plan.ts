import type { Area, MealType, Place } from '../../types/place'
import { distanceKm, estimateTravelMinutes, type LatLng, type TravelMode } from '../../utils/geo'
import { fitsShifts, nextFit, shiftsOf } from '../../utils/hours'
import { costModel, type CostEstimate } from '../../utils/price'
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

/** Longest straight-line leg by default: a walker stays within ~15 minutes on foot. */
export const DEFAULT_MAX_LEG_KM: Record<TravelMode, number> = { walk: 1.2, motorbike: 20, car: 25 }
export const maxLegKm = (o: Pick<PlanOptions, 'maxLegKm' | 'transport'>) => o.maxLegKm ?? DEFAULT_MAX_LEG_KM[o.transport]

export const MAIN_MEALS = ['breakfast', 'lunch', 'dinner'] as const
export const isMainMeal = (k: StopKind): k is (typeof MAIN_MEALS)[number] => k === 'breakfast' || k === 'lunch' || k === 'dinner'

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

/** Which places may fill a stop of this kind. Main meals only take places that serve that meal. */
export function fitsKind(p: Place, kind: StopKind): boolean {
  switch (kind) {
    case 'breakfast':
    case 'lunch':
    case 'dinner':
      return p.category === 'food' && p.mealTypes.includes(kind)
    case 'snack':
      return p.category === 'food' && p.mealTypes.some((m) => m === 'snack' || m === 'dessert' || m === 'drink')
    case 'coffee':
      return p.category === 'cafe'
    case 'night':
      return p.category === 'nightlife'
    case 'clouds':
      return INTEREST_MATCH.clouds(p) && (p.category === 'viewpoint' || p.category === 'attraction')
    case 'sight':
      return p.category === 'attraction' || p.category === 'viewpoint'
    case 'custom':
      return p.category !== 'stay'
  }
}

/** The natural stop kind for a place the user adds: a soy-milk stall becomes a snack, never dinner. */
export function kindFor(p: Place): StopKind {
  switch (p.category) {
    case 'food':
      return MAIN_MEALS.find((m) => p.mealTypes.includes(m)) ?? 'snack'
    case 'cafe':
      return 'coffee'
    case 'nightlife':
      return 'night'
    case 'viewpoint':
      return p.bestTimeTags.includes('sunrise') ? 'clouds' : 'sight'
    case 'attraction':
      return 'sight'
    default:
      return 'custom'
  }
}

/** Earliest sensible start per kind, used when stops are re-timed after edits. */
const KIND_EARLIEST: Partial<Record<StopKind, number>> = {
  clouds: 5 * 60,
  breakfast: 6 * 60 + 30,
  lunch: 11 * 60,
  snack: 14 * 60,
  dinner: 17 * 60 + 30,
  night: 19 * 60,
}
const KIND_DEFAULT_AT: Record<StopKind, number> = {
  clouds: 5 * 60 + 15,
  breakfast: 7 * 60 + 15,
  sight: 9 * 60,
  lunch: 11 * 60 + 45,
  coffee: 13 * 60 + 30,
  snack: 16 * 60 + 45,
  dinner: 18 * 60,
  night: 19 * 60 + 45,
  custom: 10 * 60,
}

interface SlotSpec {
  kind: StopKind
  at: number // preferred start, minutes
  required: boolean
}

function daySlots(opts: PlanOptions, dayIndex: number): SlotSpec[] {
  const has = (i: Interest) => opts.interests.includes(i)
  const s: SlotSpec[] = []
  if (has('clouds') && dayIndex === 0) s.push({ kind: 'clouds', at: KIND_DEFAULT_AT.clouds, required: false })
  s.push({ kind: 'breakfast', at: KIND_DEFAULT_AT.breakfast, required: true })
  const sightsAm = opts.pace === 'relaxed' ? 1 : 2
  for (let i = 0; i < sightsAm; i++) s.push({ kind: 'sight', at: 8 * 60 + 30 + i * 105, required: false })
  s.push({ kind: 'lunch', at: KIND_DEFAULT_AT.lunch, required: true })
  if (has('coffee') || opts.pace !== 'packed') s.push({ kind: 'coffee', at: KIND_DEFAULT_AT.coffee, required: false })
  const sightsPm = opts.pace === 'packed' ? 2 : 1
  for (let i = 0; i < sightsPm; i++) s.push({ kind: 'sight', at: 15 * 60 + i * 100, required: false })
  if (has('food') && opts.pace !== 'relaxed') s.push({ kind: 'snack', at: KIND_DEFAULT_AT.snack, required: false })
  s.push({ kind: 'dinner', at: KIND_DEFAULT_AT.dinner, required: true })
  if (has('night') || opts.pace === 'packed') s.push({ kind: 'night', at: KIND_DEFAULT_AT.night, required: false })
  return s
}

export function slotDuration(kind: StopKind, p: Place, pace: PlanOptions['pace']): number {
  const base = Math.min(Math.max(p.durationMin || 60, 30), 180)
  const fixed: Partial<Record<StopKind, number>> = { breakfast: 45, lunch: 60, dinner: 75, coffee: 60, snack: 30 }
  const d = fixed[kind] ?? base
  return pace === 'relaxed' ? Math.round(d * 1.2) : pace === 'packed' ? Math.round(d * 0.85) : d
}

/** Weekday (0 = Sunday) of day `d` of the trip, or null without a start date. */
export function weekdayOf(opts: PlanOptions, d: number): number | null {
  if (!opts.startDate) return null
  const t = new Date(`${opts.startDate}T00:00:00Z`)
  if (Number.isNaN(t.getTime())) return null
  return (t.getUTCDay() + d) % 7
}

/** Open for the whole visit when hours are verified; otherwise the place's recommended times. */
export function fitsTime(p: Place, start: number, duration: number, kind: StopKind, weekday: number | null): boolean {
  const shifts = shiftsOf(p)
  if (shifts) return fitsShifts(shifts, start, duration, weekday)
  const tags = p.bestTimeTags
  if (!tags.length) return true
  const h = start / 60
  if (kind === 'clouds') return tags.includes('sunrise') || tags.includes('morning')
  if (h < 10) return tags.some((t) => t === 'sunrise' || t === 'morning')
  if (h < 14) return tags.some((t) => t === 'morning' || t === 'noon' || t === 'afternoon')
  if (h < 18) return tags.some((t) => t === 'afternoon' || t === 'sunset' || t === 'noon')
  return tags.some((t) => t === 'evening' || t === 'night' || t === 'sunset')
}

const mealAs = (kind: StopKind, p: Place): MealType | null =>
  isMainMeal(kind) ? kind : kind === 'snack' ? (p.mealTypes.find((m) => m === 'snack' || m === 'dessert' || m === 'drink') ?? null) : null

/** Cost of a place as a stop of `kind` for the group (honours pots, rooms, free entry). */
export function stopCost(all: readonly Place[], p: Place, kind: StopKind, people: number): CostEstimate {
  return costModel(all).estimate(p, people, mealAs(kind, p))
}

/** Build a stop with consistent cost fields. */
export function makeStop(all: readonly Place[], p: Place, kind: StopKind, opts: PlanOptions, extra: Partial<TripStop> = {}): TripStop {
  const c = stopCost(all, p, kind, opts.people)
  return {
    uid: newUid(),
    placeId: p.id,
    kind,
    start: KIND_DEFAULT_AT[kind],
    duration: slotDuration(kind, p, opts.pace),
    travelMin: null,
    travelKm: null,
    cost: c.perPerson,
    costKnown: c.known,
    groupCost: c.group,
    ...extra,
  }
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

/** Rough heading change: < 0 means the next leg turns back towards where we came from. */
function turnCos(a: LatLng | null, b: LatLng, c: LatLng): number {
  if (!a) return 1
  const v1 = [b.lat - a.lat, b.lng - a.lng]
  const v2 = [c.lat - b.lat, c.lng - b.lng]
  const n = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1])
  return n === 0 ? 1 : (v1[0] * v2[0] + v1[1] * v2[1]) / n
}

interface Candidate {
  p: Place
  arrive: number
  travel: number
  km: number
  cost: CostEstimate
}

const DAY_FOCUS: Area[] = ['center', 'tuyen-lam', 'south', 'north', 'east', 'west']

/**
 * Greedy day-by-day planner with hard constraints.
 * - Budget (per person per day) is a hard limit: each pick must leave enough for the cheapest remaining
 *   main meals; optional stops are skipped rather than overspent. If pinned places alone break the
 *   budget, the plan keeps them and `analyzeTrip` reports the overage.
 * - Legs longer than the transport's limit are never planned (walking: 1.2 km by default).
 * - A stop is placed only if the place is open for the whole visit (split shifts, past midnight, weekdays).
 * - Main meals only take places that serve that meal; snacks, desserts and drinks go to the snack slot.
 * - Pinned places are always kept, each once.
 */
export function buildPlan(all: Place[], opts: PlanOptions, pinnedIds: string[] = [], seed = 1): Trip {
  const rand = rng(seed)
  const used = new Set<string>()
  const byId = new Map(all.map((p) => [p.id, p]))
  const pool = all.filter((p) => p.category !== 'stay')
  const nDays = Math.max(1, opts.days)
  const legMax = maxLegKm(opts)
  const walk = opts.transport === 'walk'
  const base = AREA_CENTER[opts.base]
  const budget = opts.budget
  const people = Math.max(1, opts.people)

  // Cheapest per-person cost per kind among places not used yet, to reserve money for meals still to come.
  const mealCost = new Map(MAIN_MEALS.map((k) => [k, pool.filter((p) => fitsKind(p, k)).map((p) => ({ id: p.id, c: stopCost(all, p, k, people).perPerson })).sort((a, b) => a.c - b.c)]))
  const cheapestUnused = (k: StopKind) => (isMainMeal(k) ? (mealCost.get(k)!.find((x) => !used.has(x.id))?.c ?? 0) : 0)

  // Pinned places, spread over the days in the order they were added.
  const pinnedPlaces = [...new Set(pinnedIds)].map((id) => byId.get(id)).filter((p): p is Place => !!p && p.category !== 'stay')
  const pinnedByDay: Place[][] = Array.from({ length: nDays }, () => [])
  pinnedPlaces.forEach((p, i) => pinnedByDay[i % nDays].push(p))
  // Reserved from the start so an earlier day cannot take a place pinned for a later one.
  for (const p of pinnedPlaces) used.add(p.id)

  const days: TripDay[] = []
  for (let d = 0; d < nDays; d++) {
    const weekday = weekdayOf(opts, d)
    const anchor = AREA_CENTER[d === 0 || walk ? opts.base : DAY_FOCUS[(DAY_FOCUS.indexOf(opts.base) + d) % DAY_FOCUS.length]]
    const slots = daySlots(opts, d)
    // Make room for pinned places: reuse a slot of the same kind or add one.
    const forced = new Map<SlotSpec, Place>()
    for (const p of pinnedByDay[d]) {
      const kind = kindFor(p)
      let slot = slots.find((s) => s.kind === kind && !forced.has(s))
      if (!slot) {
        slot = { kind, at: KIND_DEFAULT_AT[kind], required: true }
        slots.push(slot)
      }
      forced.set(slot, p)
    }
    slots.sort((a, b) => a.at - b.at)

    const reserveAfter = (si: number) =>
      slots.slice(si + 1).reduce((sum, s) => {
        const f = forced.get(s)
        if (f) return sum + stopCost(all, f, s.kind, people).perPerson
        return sum + (s.required ? cheapestUnused(s.kind) : 0)
      }, 0)

    let pos: LatLng = base
    let prev: LatLng | null = null
    let clock = slots[0].at
    let spent = 0
    const stops: TripStop[] = []

    for (const [si, slot] of slots.entries()) {
      const start = Math.max(clock, slot.at)
      const f = forced.get(slot)
      let pick: Candidate | null = null
      const reserve = reserveAfter(si)
      // Best unused place for this slot from a given position; within budget always beats over budget.
      const search = (from: LatLng, fromPrev: LatLng | null, fromClock: number, nStops: number, spentSoFar: number) => {
        let best: { score: number; within: boolean; c: Candidate } | null = null
        for (const p of pool) {
          if (used.has(p.id) || !fitsKind(p, slot.kind)) continue
          const km = distanceKm(from, p)
          if (km > legMax) continue
          if (walk && distanceKm(base, p) > Math.max(legMax * 2.5, 2)) continue
          const travel = estimateTravelMinutes(from, p, opts.transport)
          const arrive = nStops ? Math.max(Math.max(fromClock, slot.at), fromClock + travel) : Math.max(fromClock, slot.at)
          const duration = slotDuration(slot.kind, p, opts.pace)
          if (arrive + duration > 23 * 60 + 59 && slot.kind !== 'night') continue
          if (!fitsTime(p, arrive, duration, slot.kind, weekday)) continue
          const cost = stopCost(all, p, slot.kind, people)
          const within = spentSoFar + cost.perPerson + reserve <= budget
          let score = 0
          for (const i of opts.interests) if (INTEREST_MATCH[i](p)) score += 2
          score += Math.min(p.sources.length, 4) * 0.4
          if (p.images.length) score += 0.3
          score -= km * (walk ? 2.5 : 0.35)
          if (!walk) score -= distanceKm(anchor, p) * 0.15
          if (km > 0.4 && turnCos(fromPrev, from, p) < -0.3) score -= 1.5 // doubling back
          score -= (cost.perPerson / Math.max(budget, 1)) * 3
          if (!cost.known) score -= 0.3
          score += rand() * 0.8
          const c: Candidate = { p, arrive, travel, km, cost }
          // Within budget always beats over budget; among over-budget picks (required meals only) take the cheapest.
          if (
            !best ||
            (within && !best.within) ||
            (within === best.within && (within ? score > best.score : cost.perPerson < best.c.cost.perPerson))
          ) {
            best = { score, within, c }
          }
        }
        return best
      }


      if (f) {
        const km = distanceKm(pos, f)
        const travel = estimateTravelMinutes(pos, f, opts.transport)
        pick = { p: f, arrive: stops.length ? Math.max(start, clock + travel) : start, travel, km, cost: stopCost(all, f, slot.kind, people) }
      } else {
        let best = search(pos, prev, clock, stops.length, spent)
        // No affordable meal from here (walking: the cheap stalls are > 1.2 km away)? Step back over the
        // optional stops just before it and look again from where we were.
        if (slot.required && (!best || !best.within)) {
          for (let k = stops.length - 1; k >= 0 && !stops[k].pinned && !isMainMeal(stops[k].kind); k--) {
            const back = stops.slice(k)
            const fromPos = k > 0 ? byId.get(stops[k - 1].placeId)! : base
            const fromPrev = k > 1 ? byId.get(stops[k - 2].placeId)! : k === 1 ? base : null
            const fromClock = k > 0 ? stops[k - 1].start + stops[k - 1].duration : slots[0].at
            const spentK = spent - back.reduce((x, y) => x + y.cost, 0)
            back.forEach((x) => used.delete(x.placeId))
            const alt = search(fromPos, fromPrev, fromClock, k, spentK)
            if (alt?.within) {
              stops.splice(k)
              spent = spentK
              pos = fromPos
              prev = fromPrev
              clock = fromClock
              best = alt
              break
            }
            back.forEach((x) => used.add(x.placeId))
          }
        }
        if (best && (best.within || slot.required)) pick = best.c
      }
      if (!pick) continue
      const { p, arrive, travel, km, cost } = pick
      const duration = slotDuration(slot.kind, p, opts.pace)
      stops.push({
        uid: newUid(),
        placeId: p.id,
        kind: slot.kind,
        start: arrive,
        duration,
        travelMin: stops.length ? travel : null,
        travelKm: stops.length ? Math.round(km * 100) / 100 : null,
        cost: cost.perPerson,
        costKnown: cost.known,
        groupCost: cost.group,
        pinned: !!f || undefined,
      })
      used.add(p.id)
      spent += cost.perPerson
      prev = pos
      pos = p
      clock = arrive + duration
    }

    days.push(repairBudget(all, { stops }, opts, used, weekday, byId))
  }

  return {
    id: `trip-${Date.now().toString(36)}`,
    title: `Đà Lạt ${opts.days} ngày`,
    options: opts,
    days,
    createdAt: new Date().toISOString(),
  }
}

/**
 * If a day still costs more than the budget (pinned places, unavoidable meals), swap non-pinned stops
 * for cheaper ones nearby, then drop optional non-pinned stops, most expensive first.
 */
function repairBudget(all: Place[], day: TripDay, opts: PlanOptions, used: Set<string>, weekday: number | null, byId: Map<string, Place>): TripDay {
  const total = (s: TripStop[]) => s.reduce((a, x) => a + x.cost, 0)
  let stops = [...day.stops]
  let changed = false
  const legMax = maxLegKm(opts)
  const at = (i: number): LatLng => (i < 0 ? AREA_CENTER[opts.base] : (byId.get(stops[i].placeId) ?? AREA_CENTER[opts.base]))
  for (let guard = 0; guard < 20 && total(stops) > opts.budget; guard++) {
    let best: { i: number; p: Place; saving: number } | null = null
    for (const [i, s] of stops.entries()) {
      if (s.pinned) continue
      for (const p of all) {
        if (used.has(p.id) || !fitsKind(p, s.kind)) continue
        if (distanceKm(at(i - 1), p) > legMax) continue
        if (i + 1 < stops.length && distanceKm(p, at(i + 1)) > legMax) continue
        // Check the hours at the real arrival time: a farther replacement arrives later.
        const prevEnd = i > 0 ? stops[i - 1].start + stops[i - 1].duration : s.start
        const arrive = i > 0 ? Math.max(s.start, prevEnd + estimateTravelMinutes(at(i - 1), p, opts.transport)) : s.start
        if (!fitsTime(p, arrive, s.duration, s.kind, weekday)) continue
        if (i + 1 < stops.length && arrive + s.duration + estimateTravelMinutes(p, at(i + 1), opts.transport) > stops[i + 1].start) continue
        const saving = s.cost - stopCost(all, p, s.kind, opts.people).perPerson
        if (saving > 0 && (!best || saving > best.saving)) best = { i, p, saving }
      }
    }
    if (best) {
      const old = stops[best.i]
      used.delete(old.placeId)
      used.add(best.p.id)
      const c = stopCost(all, best.p, old.kind, opts.people)
      stops[best.i] = { ...old, placeId: best.p.id, cost: c.perPerson, costKnown: c.known, groupCost: c.group }
      changed = true
      continue
    }
    // Drop an optional stop only if its neighbours stay within the leg limit.
    const drop = stops
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => !s.pinned && !isMainMeal(s.kind) && s.cost > 0)
      .filter(({ i }) => i === 0 || i === stops.length - 1 || distanceKm(at(i - 1), at(i + 1)) <= legMax)
      .sort((a, b) => b.s.cost - a.s.cost)[0]
    if (!drop) break
    used.delete(drop.s.placeId)
    stops = stops.filter((_, i) => i !== drop.i)
    changed = true
  }
  // Planned times already respect opening hours: keep them, only refresh travel after swaps or drops.
  return changed ? refreshTravel(stops, byId, opts, weekday) : { stops }
}

/** Recompute travel between stops, moving a start later only when the new leg needs more time. */
function refreshTravel(stops: TripStop[], byId: Map<string, Place>, opts: PlanOptions, weekday: number | null): TripDay {
  let pos: LatLng = AREA_CENTER[opts.base]
  let end = 0
  const out = stops.map((s, i) => {
    const p = byId.get(s.placeId)
    if (!p) return s
    const travel = estimateTravelMinutes(pos, p, opts.transport)
    let start = i === 0 ? s.start : Math.max(s.start, end + travel)
    const shifts = shiftsOf(p)
    if (start !== s.start && shifts) start = nextFit(shifts, start, s.duration, weekday) ?? start
    const km = Math.round(distanceKm(pos, p) * 100) / 100
    pos = p
    end = start + s.duration
    return { ...s, start, travelMin: i === 0 ? null : travel, travelKm: i === 0 ? null : km }
  })
  return { stops: out }
}

/** Recompute start times and travel after the user reorders, adds or removes stops. */
export function retimeDay(day: TripDay, byId: (id: string) => Place | undefined, opts: PlanOptions, weekday: number | null = null): TripDay {
  let pos: LatLng = AREA_CENTER[opts.base]
  const s0 = day.stops[0]?.start ?? 0
  const first = s0 >= 5 * 60 ? s0 : 7 * 60 + 30
  let clock = first
  const stops = day.stops.map((s, i) => {
    const p = byId(s.placeId)
    if (!p) return s
    const travel = estimateTravelMinutes(pos, p, opts.transport)
    const km = Math.round(distanceKm(pos, p) * 100) / 100
    // Meals stay at meal times: lunch does not move to 09:40 because the morning ran short.
    let start = i === 0 ? Math.min(first, 23 * 60) : Math.max(clock + travel, KIND_EARLIEST[s.kind] ?? 0)
    // Arriving before opening time: wait for it (up to 3 hours) instead of scheduling a closed visit.
    const shifts = shiftsOf(p)
    if (i > 0 && shifts) start = nextFit(shifts, start, Math.min(s.duration, 60), weekday) ?? start
    pos = p
    clock = start + s.duration
    return { ...s, start, travelMin: i === 0 ? null : travel, travelKm: i === 0 ? null : km }
  })
  return { stops }
}

const groupOf = (s: TripStop, people: number) => s.groupCost ?? s.cost * people

export function dayTotals(day: TripDay, people = 1) {
  return day.stops.reduce(
    (acc, s) => ({
      cost: acc.cost + s.cost,
      group: acc.group + groupOf(s, people),
      unknown: acc.unknown + (s.costKnown ? 0 : 1),
      travel: acc.travel + (s.travelMin ?? 0),
    }),
    { cost: 0, group: 0, unknown: 0, travel: 0 },
  )
}

export interface DayCheck {
  cost: number
  group: number
  unknown: number
  travel: number
  /** Per person over the daily budget (0 when within). */
  overBy: number
  /** Stops whose leg from the previous stop is longer than the transport limit. */
  longLegs: string[]
  /** Stops scheduled outside verified opening hours. */
  closed: string[]
  /** Main-meal stops holding a place that does not serve that meal. */
  mealMismatch: string[]
}

export interface TripCheck {
  days: DayCheck[]
  cost: number
  group: number
  unknown: number
  budgetTotal: number
  /** Per person, whole trip; negative when over. */
  remaining: number
  overBy: number
  /** Share of the budget used, 0…∞. */
  used: number
}

/** Live checks for the current plan, recomputed after every edit. */
export function analyzeTrip(trip: Trip, byId: (id: string) => Place | undefined): TripCheck {
  const o = trip.options
  const legMax = maxLegKm(o)
  const days = trip.days.map((d, di): DayCheck => {
    const tot = dayTotals(d, o.people)
    const weekday = weekdayOf(o, di)
    const longLegs: string[] = []
    const closed: string[] = []
    const mealMismatch: string[] = []
    let pos: LatLng = AREA_CENTER[o.base]
    d.stops.forEach((s, i) => {
      const p = byId(s.placeId)
      if (!p) return
      if (i > 0 && distanceKm(pos, p) > legMax) longLegs.push(s.uid)
      const shifts = shiftsOf(p)
      if (shifts && !fitsShifts(shifts, s.start, Math.min(s.duration, 60), weekday)) closed.push(s.uid)
      if (isMainMeal(s.kind) && !fitsKind(p, s.kind)) mealMismatch.push(s.uid)
      pos = p
    })
    return { ...tot, overBy: Math.max(0, tot.cost - o.budget), longLegs, closed, mealMismatch }
  })
  const cost = days.reduce((a, d) => a + d.cost, 0)
  const group = days.reduce((a, d) => a + d.group, 0)
  const unknown = days.reduce((a, d) => a + d.unknown, 0)
  const budgetTotal = o.budget * trip.days.length
  return {
    days,
    cost,
    group,
    unknown,
    budgetTotal,
    remaining: budgetTotal - cost,
    overBy: Math.max(0, cost - budgetTotal),
    used: budgetTotal > 0 ? cost / budgetTotal : 0,
  }
}

/** Replacements for one stop: same role, unused, open at that time, within the leg limit; cheapest first when over budget. */
export function alternativesFor(all: Place[], trip: Trip, dayIdx: number, stopIdx: number, limit = 4): Place[] {
  const o = trip.options
  const day = trip.days[dayIdx]
  const stop = day.stops[stopIdx]
  const current = all.find((p) => p.id === stop.placeId)
  const used = new Set(trip.days.flatMap((d) => d.stops.map((s) => s.placeId)))
  const prevPlace = stopIdx > 0 ? all.find((p) => p.id === day.stops[stopIdx - 1].placeId) : null
  const ref: LatLng = prevPlace ?? current ?? AREA_CENTER[o.base]
  const legMax = maxLegKm(o)
  const weekday = weekdayOf(o, dayIdx)
  const overBudget = dayTotals(day).cost > o.budget
  const fits = (p: Place) =>
    stop.kind === 'custom' || stop.kind === 'sight' ? !!current && p.category === current.category : fitsKind(p, stop.kind)
  const cands = all
    .filter((p) => !used.has(p.id) && fits(p) && distanceKm(ref, p) <= legMax * 1.5)
    .filter((p) => fitsTime(p, stop.start, stop.duration, stop.kind, weekday))
    .map((p) => ({ p, km: distanceKm(ref, p), cost: stopCost(all, p, stop.kind, o.people).perPerson }))
  cands.sort((a, b) => (overBudget ? a.cost - b.cost || a.km - b.km : a.km - b.km))
  return cands.slice(0, limit).map((x) => x.p)
}

export function formatClock(min: number): string {
  const m = ((Math.round(min) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
