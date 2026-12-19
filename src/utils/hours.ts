import type { OpeningShift, Place } from '../types/place'

const DAY = 24 * 60

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + (m || 0)
}

/** Current minutes since midnight in Đà Lạt (UTC+7), independent of the visitor's timezone. */
export function dalatMinutesNow(now = new Date()): number {
  const utcMin = now.getUTCHours() * 60 + now.getUTCMinutes()
  return (utcMin + 7 * 60) % DAY
}

/** Weekday in Đà Lạt, 0 = Sunday. */
export function dalatWeekdayNow(now = new Date()): number {
  return new Date(now.getTime() + 7 * 3600_000).getUTCDay()
}

/** A shift as [open, close) in minutes, close > open (past-midnight closes are pushed to the next day). */
function span(s: OpeningShift): [number, number] {
  const open = toMin(s.open)
  let close = toMin(s.close)
  if (close <= open) close += DAY // "17:00–01:00", "17:30–00:00"
  return [open, close]
}

/** Is a time (minutes since midnight) within opening hours? Handles past-midnight closing. */
export function isWithinHours(hours: { open: string; close: string }, minute: number): boolean {
  return fitsShifts([hours], minute, 0, null)
}

/** The place's opening shifts, or null when hours are not verified. */
export function shiftsOf(place: Pick<Place, 'schedule' | 'hours'>): OpeningShift[] | null {
  if (place.schedule?.length) return place.schedule
  return place.hours ? [place.hours] : null
}

/**
 * Is the place open for the whole visit [start, start + duration]?
 * - Several shifts a day (lunch breaks): the visit must sit inside one shift.
 * - Past midnight: a 17:00–01:00 bar fits a 00:15 visit (it belongs to the previous day's shift).
 * - Weekday-only shifts (0 = Sunday) count only when the weekday is known.
 */
export function fitsShifts(shifts: OpeningShift[], start: number, duration: number, weekday: number | null): boolean {
  for (const s of shifts) {
    const [open, close] = span(s)
    // Same-day reading, and the after-midnight tail of the previous day's shift.
    for (const [t, day] of [
      [start, weekday],
      [start + DAY, weekday == null ? null : (weekday + 6) % 7],
    ] as const) {
      if (s.days && (day == null || !s.days.includes(day))) continue
      if (t >= open && t + duration <= close) return true
    }
  }
  return false
}

/**
 * Earliest start ≥ `start` (waiting at most `maxWait` minutes) at which the whole visit fits a shift.
 * Used when re-timing: arriving at 13:20 at a place that reopens at 13:30 means waiting 10 minutes.
 */
export function nextFit(shifts: OpeningShift[], start: number, duration: number, weekday: number | null, maxWait = 180): number | null {
  if (fitsShifts(shifts, start, duration, weekday)) return start
  let best: number | null = null
  for (const s of shifts) {
    const [open] = span(s)
    if (open > start && open - start <= maxWait && fitsShifts(shifts, open, duration, weekday)) best = best == null ? open : Math.min(best, open)
  }
  return best
}

/** true / false when hours are verified, null when unknown. */
export function isOpenNow(place: Place, now = new Date()): boolean | null {
  const shifts = shiftsOf(place)
  if (!shifts) return null
  return fitsShifts(shifts, dalatMinutesNow(now), 0, dalatWeekdayNow(now))
}

const WEEKDAY_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export function hoursLabel(place: Place, unknown: string): string {
  const shifts = shiftsOf(place)
  if (!shifts) return place.hoursText ?? unknown
  if (shifts.length === 1 && shifts[0].open === '00:00' && ['24:00', '23:59'].includes(shifts[0].close) && !shifts[0].days) return '24/7'
  return shifts
    .map((s) => `${s.open} – ${s.close}${s.days ? ` (${s.days.map((d) => WEEKDAY_VI[d]).join(', ')})` : ''}`)
    .join(', ')
}

export { toMin }
