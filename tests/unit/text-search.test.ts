import { describe, expect, it } from 'vitest'
import { searchPlaces } from '../../src/features/search/search'
import { fold, slugify } from '../../src/utils/text'

describe('fold / slugify', () => {
  it('removes Vietnamese diacritics including đ', () => {
    expect(fold('Đà Lạt Ơi!')).toBe('da lat oi!')
    expect(fold('Bánh căn Nhà Chung')).toBe('banh can nha chung')
  })
  it('slugifies', () => {
    expect(slugify('Hồ Xuân Hương')).toBe('ho-xuan-huong')
  })
})

describe('searchPlaces', () => {
  it('finds the same place with and without accents', () => {
    const a = searchPlaces('Hồ Xuân Hương')[0]
    const b = searchPlaces('ho xuan huong')[0]
    expect(a?.slug).toBe('ho-xuan-huong')
    expect(b?.slug).toBe('ho-xuan-huong')
  })
  it('tolerates small typos (fuzzy)', () => {
    const r = searchPlaces('xuan huogn').map((p) => p.slug)
    expect(r).toContain('ho-xuan-huong')
  })
  it('matches dishes', () => {
    const r = searchPlaces('banh can')
    expect(r.length).toBeGreaterThan(0)
    expect(r.some((p) => p.category === 'food')).toBe(true)
  })
  it('returns nothing for empty query', () => {
    expect(searchPlaces('   ')).toEqual([])
  })
})
