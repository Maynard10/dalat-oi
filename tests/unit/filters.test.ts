import { describe, expect, it } from 'vitest'
import { PLACES } from '../../src/data/places'
import { activeCount, applyFilters, parseFilters, toParams } from '../../src/features/explore/filters'
import { typicalCost } from '../../src/utils/format'

describe('explore filters', () => {
  it('round-trips through the URL', () => {
    const f = parseFilters(new URLSearchParams('danh-muc=food,cafe&mien-phi=1&sap-xep=price-asc&q=banh'))
    expect(f.cats).toEqual(['food', 'cafe'])
    expect(f.free).toBe(true)
    expect(parseFilters(toParams(f))).toEqual(f)
    expect(activeCount(f)).toBeGreaterThan(0)
  })
  it('filters by category', () => {
    const r = applyFilters(PLACES, parseFilters(new URLSearchParams('danh-muc=cafe')), null)
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((p) => p.category === 'cafe')).toBe(true)
  })
  it('free filter only returns free places', () => {
    const r = applyFilters(PLACES, parseFilters(new URLSearchParams('mien-phi=1')), null)
    expect(r.every((p) => p.isFree)).toBe(true)
  })
  it('sorts by price ascending, unknown prices last', () => {
    const r = applyFilters(PLACES, parseFilters(new URLSearchParams('danh-muc=food&sap-xep=price-asc')), null)
    const costs = r.map(typicalCost)
    const known = costs.filter((c) => c != null) as number[]
    expect([...known].sort((a, b) => a - b)).toEqual(known)
    const firstUnknown = costs.indexOf(null)
    if (firstUnknown >= 0) expect(costs.slice(firstUnknown).every((c) => c == null)).toBe(true)
  })
  it('radius filter needs a position', () => {
    const f = parseFilters(new URLSearchParams('ban-kinh=1'))
    const near = applyFilters(PLACES, f, { lat: 11.9416, lng: 108.4419 })
    expect(near.length).toBeGreaterThan(0)
    expect(near.length).toBeLessThan(PLACES.length)
  })
})

describe('data integrity', () => {
  it('has at least 100 places, no ratings', () => {
    expect(PLACES.length).toBeGreaterThanOrEqual(100)
    expect(PLACES.every((p) => p.rating == null)).toBe(true)
  })
})
