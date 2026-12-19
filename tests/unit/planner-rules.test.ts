import { describe, expect, it } from 'vitest'
import { PLACES, getPlaceById } from '../../src/data/places'
import { analyzeTrip, buildPlan, fitsKind, isMainMeal, kindFor, maxLegKm, stopCost } from '../../src/features/planner/plan'
import { decodeTrip, encodeTrip } from '../../src/features/planner/share'
import { DEFAULT_OPTIONS, type PlanOptions } from '../../src/features/planner/types'
import type { Place } from '../../src/types/place'
import { distanceKm } from '../../src/utils/geo'
import { fitsShifts, nextFit, shiftsOf } from '../../src/utils/hours'
import { priceForGroup } from '../../src/utils/price'

const byId = (id: string) => getPlaceById(id)
const place = (id: string) => getPlaceById(id)!
const opts = (o: Partial<PlanOptions>): PlanOptions => ({ ...DEFAULT_OPTIONS, ...o })

describe('reported case: 1 day, 2 people, walking, 150k, centre, pinned Bánh căn Lệ', () => {
  const o = opts({ days: 1, people: 2, transport: 'walk', budget: 150_000, base: 'center' })
  for (const seed of [1, 2, 3, 4, 5]) {
    const trip = buildPlan(PLACES, o, ['an-001'], seed)
    const check = analyzeTrip(trip, byId)
    it(`stays within budget (seed ${seed})`, () => {
      expect(check.cost).toBeLessThanOrEqual(150_000)
      expect(check.overBy).toBe(0)
      expect(check.group).toBeLessThanOrEqual(300_000)
    })
    it(`keeps the pinned stall (seed ${seed})`, () => {
      expect(trip.days[0].stops.some((s) => s.placeId === 'an-001' && s.pinned)).toBe(true)
    })
    it(`walks short legs only (seed ${seed})`, () => {
      expect(check.days[0].longLegs).toEqual([])
      for (const s of trip.days[0].stops) if (s.travelMin != null) expect(s.travelMin).toBeLessThanOrEqual(30)
    })
  }
})

describe('meal types', () => {
  it('never plans ice cream, chè or soy milk as a main meal', () => {
    for (const id of ['an-029', 'an-030', 'an-022']) {
      const p = place(id)
      for (const k of ['breakfast', 'lunch', 'dinner'] as const) expect(fitsKind(p, k)).toBe(false)
      expect(fitsKind(p, 'snack')).toBe(true)
      expect(isMainMeal(kindFor(p))).toBe(false)
    }
  })
  it('a dessert place added by the user becomes a snack stop', () => {
    expect(kindFor(place('an-029'))).toBe('snack')
    expect(kindFor(place('an-001'))).toBe('breakfast')
  })
  it('soy milk is estimated as a drink, not a 150.000đ dinner', () => {
    const c = stopCost(PLACES, place('an-022'), 'snack', 2)
    expect(c.known).toBe(false)
    expect(c.perPerson).toBeLessThanOrEqual(40_000)
  })
  it('generated plans only put real meals in meal slots', () => {
    for (const seed of [1, 2, 3, 4]) {
      const trip = buildPlan(PLACES, opts({ days: 3, interests: ['food', 'coffee', 'night'] }), [], seed)
      for (const d of trip.days)
        for (const s of d.stops) if (isMainMeal(s.kind)) expect(place(s.placeId).mealTypes).toContain(s.kind)
    }
  })
})

describe('price units', () => {
  it('a 200–300k hotpot for 2–4 is shared, not charged per person', () => {
    const p = place('an-009') // Lẩu gà lá é 668
    expect(p.priceUnit).toBe('pot')
    expect(priceForGroup(p, 2)).toEqual({ perPerson: 125_000, group: 250_000, units: 1 })
    expect(priceForGroup(p, 4)!.group).toBe(250_000)
    expect(priceForGroup(p, 6)).toMatchObject({ group: 500_000, units: 2 })
    expect(priceForGroup(p, 10)).toMatchObject({ group: 750_000, units: 3 })
    expect(priceForGroup(p, 1)).toMatchObject({ perPerson: 250_000, group: 250_000 })
  })
  it('rooms are shared by their guests', () => {
    const room: Place = { ...place('lt-001'), priceMin: 1_000_000, priceMax: 1_000_000, priceUnit: 'room', servingsMax: 2, isFree: false }
    expect(priceForGroup(room, 2)).toMatchObject({ group: 1_000_000, perPerson: 500_000, units: 1 })
    expect(priceForGroup(room, 3)).toMatchObject({ group: 2_000_000, units: 2 })
  })
  it('per-person prices scale with the group', () => {
    expect(priceForGroup(place('an-001'), 4)).toMatchObject({ perPerson: 35_000, group: 140_000 })
  })
  it('free places cost nothing; unknown prices are flagged as estimates', () => {
    expect(priceForGroup(place('tq-001'), 6)).toMatchObject({ perPerson: 0, group: 0 })
    const unknown = PLACES.find((p) => p.isFree === false && p.priceMin == null && p.priceMax == null)!
    expect(priceForGroup(unknown, 2)).toBeNull()
    expect(stopCost(PLACES, unknown, kindFor(unknown), 2).known).toBe(false)
  })
})

describe('opening hours', () => {
  const s = (open: string, close: string, days?: number[]) => ({ open, close, days })
  it('handles lunch breaks', () => {
    const shifts = [s('07:00', '10:30'), s('15:30', '18:00')]
    expect(fitsShifts(shifts, 8 * 60, 45, null)).toBe(true)
    expect(fitsShifts(shifts, 12 * 60, 45, null)).toBe(false)
    expect(fitsShifts(shifts, 10 * 60, 45, null)).toBe(false) // would run past 10:30
    expect(nextFit(shifts, 14 * 60 + 50, 30, null)).toBe(15 * 60 + 30)
  })
  it('handles closing past midnight', () => {
    const bar = [s('17:00', '01:00')]
    expect(fitsShifts(bar, 23 * 60, 90, null)).toBe(true)
    expect(fitsShifts(bar, 30, 20, null)).toBe(true) // 00:30
    expect(fitsShifts(bar, 2 * 60, 20, null)).toBe(false)
    expect(fitsShifts([s('17:30', '00:00')], 23 * 60 + 30, 30, null)).toBe(true)
  })
  it('handles weekday-only schedules', () => {
    const weekend = [s('19:00', '22:00', [6, 0])]
    expect(fitsShifts(weekend, 20 * 60, 60, 6)).toBe(true)
    expect(fitsShifts(weekend, 20 * 60, 60, 2)).toBe(false)
    expect(fitsShifts(weekend, 20 * 60, 60, null)).toBe(false)
  })
  it('planned stops are open for the visit on the actual weekday', () => {
    for (const start of ['2027-01-04', '2027-01-09']) {
      const trip = buildPlan(PLACES, opts({ days: 2, startDate: start, interests: ['night', 'food', 'explore'] }), [], 2)
      const check = analyzeTrip(trip, byId)
      for (const d of check.days) expect(d.closed).toEqual([])
    }
  })
  it('a place closed all day is never planned (Saturday-only walking street on a Tuesday)', () => {
    const trip = buildPlan(PLACES, opts({ days: 1, startDate: '2027-01-05', interests: ['night'] }), [], 1)
    expect(trip.days[0].stops.some((x) => x.placeId === 'dem-002')).toBe(false)
  })
  it('the data has split-shift and past-midnight places to exercise', () => {
    expect(shiftsOf(place('an-001'))).toHaveLength(2)
    expect(shiftsOf(place('dem-007'))![0].close).toBe('02:00')
  })
})

describe('transport limits', () => {
  it('uses 1.2 km legs for walking by default and allows a custom limit', () => {
    expect(maxLegKm({ transport: 'walk' })).toBe(1.2)
    expect(maxLegKm({ transport: 'walk', maxLegKm: 2 })).toBe(2)
  })
  for (const transport of ['walk', 'motorbike', 'car'] as const) {
    it(`never plans a leg longer than the ${transport} limit`, () => {
      for (const seed of [1, 2, 3]) {
        const trip = buildPlan(PLACES, opts({ days: 2, transport }), [], seed)
        const check = analyzeTrip(trip, byId)
        for (const d of check.days) expect(d.longLegs).toEqual([])
      }
    })
  }
  it('walking plans stay around the base area', () => {
    const trip = buildPlan(PLACES, opts({ days: 1, transport: 'walk' }), [], 3)
    for (const s of trip.days[0].stops) expect(distanceKm({ lat: 11.9416, lng: 108.4383 }, place(s.placeId))).toBeLessThanOrEqual(3)
  })
})

describe('budgets and group sizes', () => {
  for (const budget of [150_000, 300_000, 500_000, 1_000_000])
    for (const people of [1, 2, 4, 6, 10]) {
      it(`${budget / 1000}k × ${people} people stays within budget without pins`, () => {
        const trip = buildPlan(PLACES, opts({ days: 2, people, budget }), [], budget + people)
        const check = analyzeTrip(trip, byId)
        expect(check.overBy).toBe(0)
        for (const d of check.days) expect(d.overBy).toBe(0)
      })
    }
  it('reports the overage when pinned places alone exceed the budget', () => {
    const trip = buildPlan(PLACES, opts({ days: 1, people: 1, budget: 150_000 }), ['an-009', 'an-020', 'tq-017'], 1)
    const check = analyzeTrip(trip, byId)
    for (const id of ['an-009', 'an-020', 'tq-017']) expect(trip.days[0].stops.some((s) => s.placeId === id)).toBe(true)
    expect(check.overBy).toBeGreaterThan(0)
    expect(check.days[0].overBy).toBe(check.overBy)
    expect(check.remaining).toBe(-check.overBy)
  })
  it('one to seven days, no repeated places', () => {
    for (let days = 1; days <= 7; days++) {
      const trip = buildPlan(PLACES, opts({ days }), [], days)
      expect(trip.days).toHaveLength(days)
      const ids = trip.days.flatMap((d) => d.stops.map((s) => s.placeId))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('share links', () => {
  it('keep group costs and pins, and reject tampered values', () => {
    const trip = buildPlan(PLACES, opts({ days: 1, people: 4 }), ['an-009'], 1)
    const back = decodeTrip(encodeTrip(trip))!
    expect(back.days[0].stops.map((s) => s.groupCost)).toEqual(trip.days[0].stops.map((s) => s.groupCost))
    expect(back.days[0].stops.find((s) => s.placeId === 'an-009')?.pinned).toBe(true)
    const evil = btoa(JSON.stringify({ v: 1, t: 'x', o: { days: 999, people: -3, budget: 'a', transport: 'jet' }, d: [[{ p: 'an-001', k: 'hack', s: 1, m: 1, c: 1, ck: 1 }]] }))
    const t = decodeTrip(evil)!
    expect(t.options.days).toBe(7)
    expect(t.options.people).toBe(1)
    expect(t.options.transport).toBe(DEFAULT_OPTIONS.transport)
    expect(t.days[0].stops).toHaveLength(0)
  })
})
