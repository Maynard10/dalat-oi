import { describe, expect, it } from 'vitest'
import { PLACES, getPlaceById } from '../../src/data/places'
import { calcTripCost } from '../../src/features/guide/cost'
import { buildPlan, dayTotals } from '../../src/features/planner/plan'
import { decodeTrip, encodeTrip } from '../../src/features/planner/share'
import { DEFAULT_OPTIONS } from '../../src/features/planner/types'
import { fitsShifts, shiftsOf } from '../../src/utils/hours'

describe('buildPlan', () => {
  const trip = buildPlan(PLACES, { ...DEFAULT_OPTIONS, days: 3 }, [], 7)
  const stops = trip.days.flatMap((d) => d.stops)

  it('creates one timeline per day with several stops', () => {
    expect(trip.days).toHaveLength(3)
    for (const d of trip.days) expect(d.stops.length).toBeGreaterThanOrEqual(4)
  })
  it('never repeats a place', () => {
    const ids = stops.map((s) => s.placeId)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('keeps each day in chronological order', () => {
    for (const d of trip.days) for (let i = 1; i < d.stops.length; i++) expect(d.stops[i].start).toBeGreaterThan(d.stops[i - 1].start)
  })
  it('only uses real places and respects verified hours', () => {
    for (const s of stops) {
      const p = getPlaceById(s.placeId)
      expect(p).toBeDefined()
      const shifts = p && shiftsOf(p)
      if (shifts) expect(fitsShifts(shifts, s.start, Math.min(s.duration, 60), null)).toBe(true)
    }
  })
  it('includes meals each day', () => {
    for (const d of trip.days) {
      const kinds = d.stops.map((s) => s.kind)
      expect(kinds).toContain('lunch')
      expect(kinds).toContain('dinner')
    }
  })
  it('includes pinned places', () => {
    const pin = PLACES.find((p) => p.category === 'attraction')!.id
    const t = buildPlan(PLACES, DEFAULT_OPTIONS, [pin], 3)
    expect(t.days.flatMap((d) => d.stops).some((s) => s.placeId === pin)).toBe(true)
  })
  it('sums costs', () => {
    const t = dayTotals(trip.days[0])
    expect(t.cost).toBe(trip.days[0].stops.reduce((a, s) => a + s.cost, 0))
  })
  it('round-trips through a share link', () => {
    const back = decodeTrip(encodeTrip(trip))
    expect(back?.days.map((d) => d.stops.map((s) => s.placeId))).toEqual(trip.days.map((d) => d.stops.map((s) => s.placeId)))
    expect(back?.title).toBe(trip.title)
    expect(decodeTrip('not-valid')).toBeNull()
  })
})

describe('calcTripCost', () => {
  it('computes totals and per-person cost', () => {
    const r = calcTripCost(4, 3, { stay: 800000, food: 300000, bike: 120000, tickets: 200000, other: 400000 })
    // 2 nights × 800k + 4×3×300k + 3×120k + 4×200k + 400k
    expect(r.total).toBe(1600000 + 3600000 + 360000 + 800000 + 400000)
    expect(r.perPerson).toBe(Math.round(r.total / 4))
  })
})
