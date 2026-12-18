import type { Place } from '../types/place'

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Current minutes since midnight in Đà Lạt (UTC+7), independent of the visitor's timezone. */
export function dalatMinutesNow(now = new Date()): number {
  const utcMin = now.getUTCHours() * 60 + now.getUTCMinutes()
  return (utcMin + 7 * 60) % (24 * 60)
}

/** Is a time (minutes since midnight) within opening hours? Handles past-midnight closing. */
export function isWithinHours(hours: { open: string; close: string }, minute: number): boolean {
  const open = toMin(hours.open)
  let close = toMin(hours.close)
  if (close === 0) close = 24 * 60
  if (close > open) return minute >= open && minute < close
  return minute >= open || minute < close // closes after midnight
}

/** true / false when hours are verified, null when unknown. */
export function isOpenNow(place: Place, now = new Date()): boolean | null {
  if (!place.hours) return null
  return isWithinHours(place.hours, dalatMinutesNow(now))
}

export function hoursLabel(place: Place, unknown: string): string {
  if (place.hours) {
    const { open, close } = place.hours
    if (open === '00:00' && (close === '24:00' || close === '23:59')) return '24/7'
    return `${open} – ${close}`
  }
  return place.hoursText ?? unknown
}

export { toMin }
