import type { Area, Category, Place, TimeTag } from '../../types/place'
import { priceTier, typicalCost } from '../../utils/format'
import { distanceKm, type LatLng } from '../../utils/geo'
import { isOpenNow } from '../../utils/hours'
import { searchPlaces } from '../search/search'

/**
 * A yes/no filter is only offered when enough places carry that data; otherwise ticking it would hide
 * almost everything for lack of information rather than because places lack the feature.
 */
export const MIN_FILTER_COVERAGE = 15
export function filterCoverage(all: Place[]) {
  return {
    openNow: all.filter((p) => p.schedule || p.hours).length,
    parking: all.filter((p) => p.parking != null).length,
  }
}
export function availableFilters(all: Place[]) {
  const c = filterCoverage(all)
  return { openNow: c.openNow >= MIN_FILTER_COVERAGE, parking: c.parking >= MIN_FILTER_COVERAGE }
}

export type SortKey = 'featured' | 'near' | 'price-asc' | 'price-desc'
export type ViewMode = 'grid' | 'list' | 'map'

export interface Filters {
  q: string
  cats: Category[]
  sub: string | null
  tiers: number[]
  areas: Area[]
  maxKm: number | null
  openNow: boolean
  free: boolean
  parking: boolean
  couple: boolean
  family: boolean
  view: boolean
  time: TimeTag | null
  indoor: 'indoor' | 'outdoor' | null
  sort: SortKey
  mode: ViewMode
}

/** URL parameter names (Vietnamese, shareable). */
const P = {
  q: 'q',
  cats: 'danh-muc',
  sub: 'loai',
  tiers: 'gia',
  areas: 'khu-vuc',
  maxKm: 'ban-kinh',
  openNow: 'dang-mo',
  free: 'mien-phi',
  parking: 'do-xe',
  couple: 'cap-doi',
  family: 'gia-dinh',
  view: 'view-dep',
  time: 'thoi-diem',
  indoor: 'trong-nha',
  sort: 'sap-xep',
  mode: 'che-do',
} as const

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export function parseFilters(sp: URLSearchParams): Filters {
  const km = Number(sp.get(P.maxKm))
  return {
    q: sp.get(P.q) ?? '',
    cats: list(sp.get(P.cats)) as Category[],
    sub: sp.get(P.sub),
    tiers: list(sp.get(P.tiers)).map(Number).filter((n) => n >= 0 && n <= 3),
    areas: list(sp.get(P.areas)) as Area[],
    maxKm: km > 0 ? km : null,
    openNow: sp.get(P.openNow) === '1',
    free: sp.get(P.free) === '1',
    parking: sp.get(P.parking) === '1',
    couple: sp.get(P.couple) === '1',
    family: sp.get(P.family) === '1',
    view: sp.get(P.view) === '1',
    time: (sp.get(P.time) as TimeTag) || null,
    indoor: (sp.get(P.indoor) as Filters['indoor']) || null,
    sort: (sp.get(P.sort) as SortKey) || 'featured',
    mode: (sp.get(P.mode) as ViewMode) || 'grid',
  }
}

export function toParams(f: Filters): URLSearchParams {
  const sp = new URLSearchParams()
  if (f.q.trim()) sp.set(P.q, f.q.trim())
  if (f.cats.length) sp.set(P.cats, f.cats.join(','))
  if (f.sub) sp.set(P.sub, f.sub)
  if (f.tiers.length) sp.set(P.tiers, f.tiers.join(','))
  if (f.areas.length) sp.set(P.areas, f.areas.join(','))
  if (f.maxKm) sp.set(P.maxKm, String(f.maxKm))
  if (f.openNow) sp.set(P.openNow, '1')
  if (f.free) sp.set(P.free, '1')
  if (f.parking) sp.set(P.parking, '1')
  if (f.couple) sp.set(P.couple, '1')
  if (f.family) sp.set(P.family, '1')
  if (f.view) sp.set(P.view, '1')
  if (f.time) sp.set(P.time, f.time)
  if (f.indoor) sp.set(P.indoor, f.indoor)
  if (f.sort !== 'featured') sp.set(P.sort, f.sort)
  if (f.mode !== 'grid') sp.set(P.mode, f.mode)
  return sp
}

/** Number of active narrowing filters (excludes sort, view mode and the text query). */
export function activeCount(f: Filters): number {
  return (
    f.cats.length +
    (f.sub ? 1 : 0) +
    f.tiers.length +
    f.areas.length +
    (f.maxKm ? 1 : 0) +
    [f.openNow, f.free, f.parking, f.couple, f.family, f.view].filter(Boolean).length +
    (f.time ? 1 : 0) +
    (f.indoor ? 1 : 0)
  )
}

export function applyFilters(all: Place[], f: Filters, user: LatLng | null, now = new Date()): Place[] {
  const available = availableFilters(all)
  let out = f.q.trim() ? searchPlaces(f.q, 500) : [...all]
  out = out.filter((p) => {
    if (f.cats.length && !f.cats.includes(p.category)) return false
    if (f.sub && !p.subcategories.includes(f.sub)) return false
    if (f.tiers.length) {
      const tier = priceTier(p)
      if (tier == null || !f.tiers.includes(tier)) return false
    }
    if (f.areas.length && !f.areas.includes(p.area)) return false
    if (f.maxKm && user && distanceKm(user, p) > f.maxKm) return false
    if (f.openNow && isOpenNow(p, now) !== true) return false
    if (f.free && p.isFree !== true) return false
    // A stale link with a hidden filter must not silently empty the list.
    if (f.parking && available.parking && p.parking !== true) return false
    if (f.couple && !p.suitableFor.includes('couple')) return false
    if (f.family && !p.suitableFor.includes('family')) return false
    if (f.view && !p.view) return false
    if (f.time && !p.bestTimeTags.includes(f.time)) return false
    if (f.indoor && p.indoor !== f.indoor && p.indoor !== 'both') return false
    return true
  })
  const cost = (p: Place) => typicalCost(p)
  // Unknown prices always go last, whichever direction.
  const byCost = (x: number | null, y: number | null, dir: 1 | -1) => (x == null ? (y == null ? 0 : 1) : y == null ? -1 : (x - y) * dir)
  switch (f.sort) {
    case 'near':
      if (user) out.sort((a, b) => distanceKm(user, a) - distanceKm(user, b))
      break
    case 'price-asc':
      out.sort((a, b) => byCost(cost(a), cost(b), 1))
      break
    case 'price-desc':
      out.sort((a, b) => byCost(cost(a), cost(b), -1))
      break
    default:
      if (!f.q.trim()) {
        out.sort(
          (a, b) => b.sources.length + (b.images.length ? 1.5 : 0) - (a.sources.length + (a.images.length ? 1.5 : 0)),
        )
      }
  }
  return out
}
