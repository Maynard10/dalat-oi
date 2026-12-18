export interface LatLng {
  lat: number
  lng: number
}

/** Centre of Đà Lạt (Hồ Xuân Hương), used as a default reference point. */
export const DALAT_CENTER: LatLng = { lat: 11.9416, lng: 108.4419 }

const R = 6371 // km

/** Great-circle distance in kilometres. */
export function distanceKm(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export type TravelMode = 'motorbike' | 'car' | 'walk'

/** Average speeds in Đà Lạt's hilly streets (assumption, not routing data). */
const SPEED_KMH: Record<TravelMode, number> = { motorbike: 22, car: 20, walk: 4.5 }
/** Roads wind around hills: straight-line distance × detour factor ≈ road distance. */
const DETOUR = 1.35

/** Estimated travel minutes. Always labelled as an estimate in the UI. */
export function estimateTravelMinutes(a: LatLng, b: LatLng, mode: TravelMode): number {
  const km = distanceKm(a, b) * DETOUR
  return Math.max(3, Math.round((km / SPEED_KMH[mode]) * 60))
}

export function formatDistance(km: number, lang: 'vi' | 'en' = 'vi'): string {
  if (km < 1) return `${Math.round(km * 1000)} m`
  const v = km < 10 ? km.toFixed(1) : Math.round(km).toString()
  return `${lang === 'vi' ? v.replace('.', ',') : v} km`
}
