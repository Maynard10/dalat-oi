import type { Place } from '../types/place'

/** Opens the place in Google Maps (search by name + coordinates). */
export function googleMapsUrl(place: Pick<Place, 'name' | 'lat' | 'lng'>): string {
  const q = encodeURIComponent(`${place.name}, Đà Lạt`)
  return `https://www.google.com/maps/search/?api=1&query=${q}&center=${place.lat},${place.lng}`
}

/** Turn-by-turn directions to the exact coordinates. */
export function directionsUrl(place: Pick<Place, 'lat' | 'lng'>): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
}

/** Multi-stop route in Google Maps (max 10 points incl. destination). */
export function routeUrl(points: Pick<Place, 'lat' | 'lng'>[]): string {
  const pts = points.slice(0, 10)
  if (pts.length === 0) return 'https://www.google.com/maps'
  const dest = pts[pts.length - 1]
  const way = pts.slice(1, -1).map((p) => `${p.lat},${p.lng}`).join('|')
  const origin = pts[0]
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest.lat},${dest.lng}${
    way ? `&waypoints=${encodeURIComponent(way)}` : ''
  }`
}
