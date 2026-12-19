import { describe, expect, it } from 'vitest'
import { PLACES, getPlaceById } from '../../src/data/places'
import { analyzeTrip, buildPlan, isMainMeal } from '../../src/features/planner/plan'
import { DEFAULT_OPTIONS, type Interest, type PlanOptions } from '../../src/features/planner/types'
import type { Area } from '../../src/types/place'
import type { TravelMode } from '../../src/utils/geo'

/**
 * Generates many random trips (1–7 days, 1–10 people, 150k–2M, every transport, random pins and dates)
 * and checks the planner's invariants on each. FUZZ_CASES overrides the count (default 1000).
 */
const CASES = Number(process.env.FUZZ_CASES ?? 1000)

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const INTERESTS: Interest[] = ['food', 'photo', 'nature', 'coffee', 'relax', 'explore', 'clouds', 'night']
const AREAS: Area[] = ['center', 'tuyen-lam', 'south', 'north', 'east', 'west']
const MODES: TravelMode[] = ['walk', 'motorbike', 'car']
const BUDGETS = [150_000, 200_000, 300_000, 500_000, 1_000_000, 2_000_000]
const GROUPS = [1, 2, 3, 4, 6, 10]

describe(`planner fuzz (${CASES} random trips)`, () => {
  it('holds every invariant', () => {
    const r = rng(20261219)
    const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)]
    const problems: string[] = []
    let overDays = 0
    let totalDays = 0
    const candidates = PLACES.filter((p) => p.category !== 'stay')

    for (let n = 0; n < CASES; n++) {
      const o: PlanOptions = {
        ...DEFAULT_OPTIONS,
        days: 1 + Math.floor(r() * 7),
        people: pick(GROUPS),
        budget: pick(BUDGETS),
        transport: pick(MODES),
        base: pick(AREAS),
        pace: pick(['relaxed', 'balanced', 'packed'] as const),
        interests: INTERESTS.filter(() => r() < 0.45),
        startDate: r() < 0.5 ? `2027-0${1 + Math.floor(r() * 9)}-1${Math.floor(r() * 9)}` : null,
      }
      const pins = r() < 0.4 ? Array.from({ length: 1 + Math.floor(r() * 3) }, () => pick(candidates).id) : []
      const trip = buildPlan(PLACES, o, pins, n + 1)
      const check = analyzeTrip(trip, getPlaceById)
      const tag = `#${n} ${JSON.stringify({ ...o, interests: o.interests.join(',') })} pins=${pins.join(',')}`
      const ids = trip.days.flatMap((d) => d.stops.map((s) => s.placeId))

      if (trip.days.length !== o.days) problems.push(`${tag}: ${trip.days.length} days`)
      if (new Set(ids).size !== ids.length) problems.push(`${tag}: repeated place`)
      for (const id of new Set(pins)) if (!ids.includes(id)) problems.push(`${tag}: pinned ${id} dropped`)
      totalDays += trip.days.length
      trip.days.forEach((d, di) => {
        const dc = check.days[di]
        const hasPin = d.stops.some((s) => s.pinned)
        for (let i = 1; i < d.stops.length; i++)
          if (d.stops[i].start < d.stops[i - 1].start + d.stops[i - 1].duration) problems.push(`${tag}: day ${di + 1} overlapping stops`)
        for (const s of d.stops) {
          const p = getPlaceById(s.placeId)!
          if (s.cost < 0 || !Number.isFinite(s.cost)) problems.push(`${tag}: bad cost ${s.cost}`)
          if (isMainMeal(s.kind) && !s.pinned && !p.mealTypes.includes(s.kind)) problems.push(`${tag}: ${p.name} as ${s.kind}`)
          if (!s.pinned && dc.closed.includes(s.uid)) problems.push(`${tag}: ${p.name} closed at ${s.start}`)
        }
        // Long legs and overspend are only allowed around places the user pinned.
        if (!hasPin && dc.longLegs.length) problems.push(`${tag}: day ${di + 1} leg over limit`)
        // Over budget is allowed only when nothing optional is left to drop (the meals themselves cost more
        // than the budget, e.g. 150k for a week once the cheapest stalls are used), and it must be reported.
        if (dc.overBy > 0) {
          overDays++
          const optional = d.stops.filter((s) => !s.pinned && !isMainMeal(s.kind) && s.cost > 0)
          if (!hasPin && optional.length) problems.push(`${tag}: day ${di + 1} over by ${dc.overBy} with optional paid stops left`)
        }
        if (dc.overBy !== Math.max(0, dc.cost - o.budget)) problems.push(`${tag}: overage not reported`)
      })
    }
    console.log(`fuzz: ${CASES} trips, ${totalDays} days, ${overDays} days over budget (all reported, none with optional stops left)`)
    expect(problems.slice(0, 15)).toEqual([])
  })
})
