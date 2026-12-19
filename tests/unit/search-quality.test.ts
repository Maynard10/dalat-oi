import { describe, expect, it } from 'vitest'
import { searchDetailed, searchPlaces } from '../../src/features/search/search'

const names = (q: string) => searchPlaces(q, 50).map((p) => p.name)

describe('search quality', () => {
  it('"banh can" returns the bánh căn stalls, not hostels or hills', () => {
    const r = searchDetailed('banh can')
    expect(r.exact.length).toBeGreaterThanOrEqual(5)
    expect(r.exact.length).toBeLessThanOrEqual(8)
    expect(r.exact[0].name).toMatch(/^Bánh căn/)
    for (const bad of ['Hostel', 'Langbiang', 'Mongo Land', 'Đồi Đa Phú', 'Cầu Đất Farm', 'Thung lũng Tình Yêu'])
      expect(r.exact.some((p) => p.name.includes(bad))).toBe(false)
  })
  it('accented and plain queries give the same results', () => {
    expect(names('bánh căn')).toEqual(names('banh can'))
    expect(names('Lẩu gà lá é')).toEqual(names('lau ga la e'))
  })
  it('"lau ga la e" finds the two lẩu gà lá é places first', () => {
    const r = searchDetailed('lau ga la e').exact
    expect(r.slice(0, 2).every((p) => p.name.startsWith('Lẩu gà lá é'))).toBe(true)
  })
  it('"cf chill" (slang + synonym) finds only cafés', () => {
    const r = searchDetailed('cf chill').exact
    expect(r.length).toBeGreaterThan(3)
    expect(r.every((p) => p.category === 'cafe')).toBe(true)
  })
  it('typos fall back to clearly separated close matches', () => {
    const r = searchDetailed('banh cn')
    expect(r.exact).toHaveLength(0)
    expect(r.related.some((p) => p.name.startsWith('Bánh căn'))).toBe(true)
  })
  it('exact and related never overlap', () => {
    for (const q of ['banh can', 'ho', 'cafe', 'bbq', 'san may']) {
      const r = searchDetailed(q)
      const ids = new Set(r.exact.map((p) => p.id))
      expect(r.related.some((p) => ids.has(p.id))).toBe(false)
    }
  })
  it('"bbq" finds grills, not rice-paper snacks', () => {
    expect(searchDetailed('bbq').exact.some((p) => p.name.startsWith('Bánh tráng'))).toBe(false)
  })
})
