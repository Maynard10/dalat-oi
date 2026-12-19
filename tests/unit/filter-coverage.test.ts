import { describe, expect, it } from 'vitest'
import { PLACES } from '../../src/data/places'
import { applyFilters, availableFilters, parseFilters } from '../../src/features/explore/filters'

describe('filters without enough data', () => {
  it('hides parking while few places have parking data', () => {
    expect(availableFilters(PLACES).parking).toBe(false)
    expect(availableFilters(PLACES).openNow).toBe(true)
  })
  it('an old link with the hidden parking filter does not empty the list', () => {
    const f = parseFilters(new URLSearchParams('do-xe=1'))
    expect(applyFilters(PLACES, f, null).length).toBe(PLACES.length)
  })
  it('"open now" only keeps places whose verified hours cover the time', () => {
    const noon = new Date('2027-01-05T05:00:00Z') // 12:00 in Đà Lạt
    const open = applyFilters(PLACES, parseFilters(new URLSearchParams('dang-mo=1')), null, noon)
    expect(open.length).toBeGreaterThan(0)
    expect(open.some((p) => p.id === 'an-001')).toBe(false) // lunch break 10:30–15:30
  })
})
