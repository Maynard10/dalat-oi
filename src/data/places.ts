import type { Category, Place, PlaceImage } from '../types/place'
import { distanceKm } from '../utils/geo'
import credits from './image-credits.json'
import raw from './places.json'

export interface ImageCredit {
  file: string
  alt: string
  credit: string
  license: string
  sourceUrl: string
  width: number
  height: number
  widths: number[]
  blur: string
  illustrative?: boolean
}

export const IMAGE_CREDITS = credits as Record<string, ImageCredit>

interface RawImage {
  commons: string
  alt: string
}

/** Places with their downloaded Commons photos resolved to local keys. */
export const PLACES: Place[] = (raw as unknown as (Omit<Place, 'images'> & { images: RawImage[] })[]).map((p) => ({
  ...p,
  images: p.images.flatMap((img, i): PlaceImage[] => {
    const key = `${p.id}-${i}`
    const c = IMAGE_CREDITS[key]
    if (!c) return []
    return [{ src: key, alt: img.alt || p.name, credit: c.credit, license: c.license, sourceUrl: c.sourceUrl, width: c.width, height: c.height }]
  }),
}))

const BY_SLUG = new Map(PLACES.map((p) => [p.slug, p]))
const BY_ID = new Map(PLACES.map((p) => [p.id, p]))

export const getPlace = (slug: string) => BY_SLUG.get(slug)
export const getPlaceById = (id: string) => BY_ID.get(id)
export const placesIn = (cat: Category) => PLACES.filter((p) => p.category === cat)

/** Places sorted by distance from a reference place (excluding itself). */
export function nearby(place: Place, limit = 6): { place: Place; km: number }[] {
  return PLACES.filter((p) => p.id !== place.id)
    .map((p) => ({ place: p, km: distanceKm(place, p) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, limit)
}

/** Same category, sharing sub-categories, closest first. */
export function similar(place: Place, limit = 4): Place[] {
  return PLACES.filter((p) => p.id !== place.id && p.category === place.category)
    .map((p) => ({
      p,
      score: p.subcategories.filter((s) => place.subcategories.includes(s)).length * 2 - distanceKm(place, p) / 3,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p)
}

/**
 * Editor's picks ("Gợi ý nổi bật"): we have no reliable trend data, so we rank by how many
 * independent sources recommend a place, preferring ones with a real photo.
 */
export function featuredPlaces(limit = 12): Place[] {
  return [...PLACES]
    .sort((a, b) => b.sources.length + (b.images.length ? 2 : 0) - (a.sources.length + (a.images.length ? 2 : 0)))
    .slice(0, limit)
}

/** Illustrative image keys by sub-category, used when a venue has no photo of its own. */
const ILLUSTRATIONS: Record<string, string[]> = {
  'banh-trang-nuong': ['dish-banh-trang-nuong'],
  'nem-nuong': ['dish-nem-nuong', 'dish-nem-nuong-2'],
  'banh-mi-xiu-mai': ['dish-banh-mi'],
  'lau-bo': ['dish-lau-bo', 'dish-lau'],
  'lau-ga-la-e': ['dish-lau'],
  'banh-can': ['dish-banh-can'],
}

export function illustrationFor(place: Place): string | null {
  for (const s of place.subcategories) {
    const keys = ILLUSTRATIONS[s]?.filter((k) => IMAGE_CREDITS[k])
    if (keys?.length) {
      const h = [...place.id].reduce((n, ch) => n + ch.charCodeAt(0), 0)
      return keys[h % keys.length]
    }
  }
  return null
}
