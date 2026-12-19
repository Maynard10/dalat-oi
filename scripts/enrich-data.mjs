// Adds structured planning fields to src/data/places.json, derived from data that is already there.
//
//   node scripts/enrich-data.mjs        (also run by `npm run data:build`)
//
// - priceUnit / priceSource / priceLastVerified: read from the sourced priceNote ("…đ/nồi (VinWonders 07/2025)").
// - mealTypes: from subcategories, so drinks, desserts and snacks are never planned as main meals.
// - schedule: opening shifts (several per day, per weekday, past midnight); from `hours`, or from
//   research/enrichment.json where the sourced hoursText lists split shifts.
// Idempotent: running it twice gives the same file. It never invents prices, hours or ratings.
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const FILE = path.join(ROOT, 'src', 'data', 'places.json')
const OVERRIDES = JSON.parse(await fs.readFile(path.join(ROOT, 'research', 'enrichment.json'), 'utf8')).places

const fold = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

/** Unit written right after the first price in the note, e.g. "200.000–300.000đ/nồi". */
export function unitFromNote(note, category) {
  if (category === 'stay') return 'room'
  if (!note) return null
  const n = fold(note)
  const m = n.match(/\d[\d.]*\s*d?\s*\/\s*([a-z ]+)/) || n.match(/\d[\d.]*\s*d\s+(noi|phong)\b/)
  const word = m?.[1]?.trim() ?? ''
  if (/^noi/.test(word)) return 'pot'
  if (/^(phong|dem)/.test(word)) return 'room'
  if (/^cai/.test(word)) return 'item'
  if (/^mon/.test(word) && category === 'food') return 'dish'
  if (/^(xe|chuyen xe)/.test(word)) return 'vehicle'
  if (/^(nhom|ban)/.test(word)) return 'group'
  return 'person' // tô, phần, suất, đĩa, đồ uống, người lớn, lượt, vé, or no unit
}

/** "(VinWonders 07/2025)" → source and month; null when the note has no dated source. */
export function sourceFromNote(note) {
  if (!note) return { priceSource: null, priceLastVerified: null }
  // A source looks like a name (capital letter), a domain or a date; '(gói gồm dịch vụ)' is not one.
  const parens = [...note.matchAll(/\(([^()]+)\)/g)].map((m) => m[1].trim())
  const src = parens.find((x) => /[A-ZĐ]|\.(vn|com)\b|\b20\d{2}\b/.test(x)) ?? null
  const text = src ?? note
  const my = text.match(/\b(\d{1,2})\/(20\d{2})\b/)
  const y = text.match(/\b(20\d{2})\b/)
  const verified = my ? `${my[2]}-${my[1].padStart(2, '0')}` : y ? y[1] : null
  return { priceSource: src, priceLastVerified: verified }
}

const MEAL_RULES = [
  ['an-sang', ['breakfast']],
  ['banh-mi-xiu-mai', ['breakfast']],
  ['banh-can', ['breakfast', 'snack']],
  ['bun-pho', ['breakfast', 'lunch', 'dinner']],
  ['lau-ga-la-e', ['lunch', 'dinner']],
  ['lau-bo', ['lunch', 'dinner']],
  ['bbq', ['dinner']],
  ['nem-nuong', ['lunch', 'dinner', 'snack']],
  ['banh-trang-nuong', ['snack']],
  ['an-vat', ['snack']],
  ['che', ['dessert']],
  ['sua-dau-nanh', ['drink']],
  ['an-khuya', ['late-night']],
  ['street-food', ['snack', 'late-night']],
]

export function mealTypesFor(p) {
  if (p.category === 'cafe') return ['drink']
  if (p.category === 'nightlife') return p.subcategories.includes('bar') ? ['drink', 'late-night'] : []
  if (p.category !== 'food') return []
  const out = new Set()
  for (const [sub, types] of MEAL_RULES) if (p.subcategories.includes(sub)) types.forEach((t) => out.add(t))
  if (!out.size) ['lunch', 'dinner'].forEach((t) => out.add(t))
  return [...out]
}

const ORDER = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drink', 'late-night']

const places = JSON.parse(await fs.readFile(FILE, 'utf8'))
let changed = 0
const next = places.map((p) => {
  const o = OVERRIDES[p.id] ?? {}
  const priceUnit = o.priceUnit ?? unitFromNote(p.priceNote, p.category)
  const shared = priceUnit === 'pot' || priceUnit === 'group' || priceUnit === 'room' || priceUnit === 'vehicle'
  const hasPrice = p.priceMin != null || p.priceMax != null || p.isFree === true
  const { priceSource, priceLastVerified } = hasPrice ? sourceFromNote(p.priceNote) : { priceSource: null, priceLastVerified: null }
  const meal = (o.mealTypes ?? mealTypesFor(p)).slice().sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))
  const schedule = o.schedule ?? (p.hours ? [{ open: p.hours.open, close: p.hours.close }] : null)
  const out = {
    ...p,
    // First shift stays in `hours` for older readers; `schedule` is the full truth.
    hours: schedule ? { open: schedule[0].open, close: schedule[0].close } : p.hours,
    schedule,
    scheduleSource: o.scheduleSource ?? null,
    mealTypes: meal,
    priceUnit: hasPrice ? priceUnit : (o.priceUnit ?? null),
    servingsMin: o.servingsMin ?? (shared ? null : 1),
    servingsMax: o.servingsMax ?? (shared ? null : 1),
    priceSource,
    priceLastVerified,
  }
  if (JSON.stringify(out) !== JSON.stringify(p)) changed++
  return out
})

await fs.writeFile(FILE, `${JSON.stringify(next, null, 1)}\n`)
console.log(`enrich-data: ${next.length} places, ${changed} updated`)
