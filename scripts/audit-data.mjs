// Data audit for src/data/places.json: coverage, consistency and freshness.
//
//   node scripts/audit-data.mjs            report to stdout
//   node scripts/audit-data.mjs --md FILE  also write a Markdown report
//   node scripts/audit-data.mjs --strict   exit 1 on errors (CI); warnings never fail
//
// Errors are things that would mislead users (impossible prices, bad hours, broken images, places
// outside Đà Lạt). Warnings are gaps to research. The audit never edits data and never fetches
// anything from third-party sites.
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const places = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/places.json'), 'utf8'))
const credits = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/image-credits.json'), 'utf8'))
const args = process.argv.slice(2)
const mdOut = args.includes('--md') ? args[args.indexOf('--md') + 1] : null
const strict = args.includes('--strict')
const TODAY = new Date(process.env.AUDIT_TODAY ?? Date.now())

const errors = []
const warnings = []
const err = (p, m) => errors.push(`${p.id} ${p.name}: ${m}`)
const warn = (p, m) => warnings.push(`${p.id} ${p.name}: ${m}`)

const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim()
const HHMM = /^([01]\d|2[0-4]):[0-5]\d$/
const UNITS = ['person', 'dish', 'item', 'pot', 'group', 'room', 'vehicle']
const MEALS = ['breakfast', 'lunch', 'dinner', 'snack', 'dessert', 'drink', 'late-night']
const km = (a, b) => {
  const r = (d) => (d * Math.PI) / 180
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
const monthsSince = (iso) => {
  const d = new Date(iso.length === 4 ? `${iso}-07-01` : iso.length === 7 ? `${iso}-01` : iso)
  return Number.isNaN(d.getTime()) ? null : (TODAY - d) / (30.44 * 86400_000)
}

// Reduplication that is correct Vietnamese, not a typo.
const OK_REPEATS = ['xa xa', 'thành thành phố', 'giá giá', 'nho nhỏ', 'xinh xinh', 'cao cao', 'thấp thấp', 'lâu lâu', 'từ từ']
const REQUIRED = ['id', 'slug', 'name', 'category', 'shortDescription', 'description', 'address', 'area', 'lat', 'lng', 'sources', 'lastChecked']

for (const p of places) {
  // Missing data
  for (const k of REQUIRED) if (p[k] == null || p[k] === '' || (Array.isArray(p[k]) && !p[k].length)) err(p, `missing ${k}`)
  if (!p.images?.length) warn(p, 'no photo of this exact place (illustration or postcard cover shown)')
  if (!p.schedule && !p.hoursText && p.category !== 'stay') warn(p, 'opening hours unknown')
  if (!p.schedule && p.hoursText) warn(p, `hours only as text, not structured: "${p.hoursText.slice(0, 60)}"`)

  // Coordinates
  if (!(p.lat > 11.7 && p.lat < 12.1 && p.lng > 108.3 && p.lng < 108.65)) err(p, `coordinates outside Đà Lạt: ${p.lat}, ${p.lng}`)
  if (!p.coordSource) warn(p, 'coordinate source not recorded')

  // Prices and units
  const priced = p.priceMin != null || p.priceMax != null
  if (p.isFree === true && priced) err(p, 'marked free but has a price')
  if (p.priceMin != null && p.priceMax != null && p.priceMin > p.priceMax) err(p, `priceMin ${p.priceMin} > priceMax ${p.priceMax}`)
  for (const v of [p.priceMin, p.priceMax]) if (v != null && (v < 1000 || v > 50_000_000)) err(p, `implausible price ${v}`)
  if (priced && !p.priceUnit) err(p, 'price without unit')
  if (p.priceUnit && !UNITS.includes(p.priceUnit)) err(p, `unknown price unit ${p.priceUnit}`)
  if (['pot', 'group', 'room', 'vehicle'].includes(p.priceUnit) && priced && p.servingsMax == null) warn(p, `shared unit "${p.priceUnit}" without servings (planner uses a default)`)
  if (p.servingsMin != null && p.servingsMax != null && p.servingsMin > p.servingsMax) err(p, 'servingsMin > servingsMax')
  if (priced && !p.priceSource) warn(p, 'price has no named source')
  if (priced && !p.priceLastVerified) warn(p, 'price has no date')
  if (p.isFree == null) warn(p, 'free or paid is unknown')
  else if (p.isFree === false && !priced) warn(p, 'paid but price unknown (shown as "Đang cập nhật")')
  if (p.priceUnit === 'room' && p.category !== 'stay') err(p, 'per-room price on a non-stay place')

  // Meals
  for (const m of p.mealTypes ?? []) if (!MEALS.includes(m)) err(p, `unknown meal type ${m}`)
  if (p.category === 'food' && !p.mealTypes?.length) err(p, 'food place without meal types')

  // Hours
  for (const s of p.schedule ?? []) {
    if (!HHMM.test(s.open) || !HHMM.test(s.close)) err(p, `bad hours ${s.open}–${s.close}`)
    if (s.open === s.close) err(p, `shift opens and closes at ${s.open}`)
    if (s.days && !s.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)) err(p, `bad weekdays ${s.days}`)
  }
  if (p.hours && p.schedule && (p.hours.open !== p.schedule[0].open || p.hours.close !== p.schedule[0].close)) err(p, 'hours and schedule disagree')

  // Images
  for (const [i] of (p.images ?? []).entries()) {
    const key = `${p.id}-${i}`
    const c = credits[key]
    if (!c) {
      warn(p, `image ${key} not downloaded`)
      continue
    }
    if (!/^(CC0|Public domain|PD|CC BY)/i.test(c.license)) err(p, `image ${key} has licence "${c.license}"`)
    for (const w of c.widths ?? []) if (!fs.existsSync(path.join(ROOT, 'public/images', `${key}-${w}.webp`))) err(p, `image file ${key}-${w}.webp missing`)
  }

  // Sources
  const urls = (p.sources ?? []).map((s) => s.url)
  for (const u of urls) if (!/^https:\/\/[^\s]+$/.test(u)) err(p, `bad source URL ${u}`)
  if (new Set(urls).size !== urls.length) warn(p, 'duplicate source URL')
  if ((p.sources ?? []).length < 2) warn(p, 'only one source')

  // Freshness
  const age = monthsSince(p.lastChecked)
  if (age == null) err(p, `bad lastChecked ${p.lastChecked}`)
  else if (age > 12) warn(p, `last checked ${Math.round(age)} months ago`)
  if (p.priceLastVerified) {
    const pa = monthsSince(p.priceLastVerified)
    if (pa != null && pa > 24) warn(p, `price from ${p.priceLastVerified} (over 2 years old)`)
  }

  // Text quality: repeated words, stray spaces, unbalanced brackets
  for (const k of ['name', 'shortDescription', 'description', 'address', 'priceNote', 'hoursText', 'bestTime']) {
    const v = p[k]
    if (typeof v !== 'string' || !v) continue
    const rep = v.match(/(^|[\s,.;:])([\p{L}]{2,})\s+\2(?=[\s,.;:]|$)/iu)
    if (rep && !OK_REPEATS.some((w) => v.toLowerCase().includes(w) && w.startsWith(rep[2].toLowerCase() + ' ' + rep[2].toLowerCase()))) warn(p, `repeated word "${rep[2]} ${rep[2]}" in ${k}`)
    if (/ {2,}|\s[,.;:](?!\d)/.test(v)) warn(p, `spacing in ${k}`)
    if ((v.match(/\(/g) ?? []).length !== (v.match(/\)/g) ?? []).length) warn(p, `unbalanced brackets in ${k}`)
  }
  if (p.rating != null) err(p, 'rating present: ratings must come from a source that allows reuse')
}

// Duplicates
const seen = new Map()
for (const p of places) {
  for (const [k, v] of [['id', p.id], ['slug', p.slug], ['name', fold(p.name)]]) {
    const key = `${k}:${v}`
    if (seen.has(key)) errors.push(`duplicate ${k} "${v}": ${seen.get(key)} and ${p.id}`)
    else seen.set(key, p.id)
  }
}
for (let i = 0; i < places.length; i++)
  for (let j = i + 1; j < places.length; j++) {
    const d = km(places[i], places[j])
    if (d >= 0.005) continue
    // Stalls sharing one address (a food court or row of shops) may share a pin; anything else is a likely duplicate.
    if (fold(places[i].address) === fold(places[j].address)) warnings.push(`${places[i].id} and ${places[j].id} share ${places[i].address} (same building)`)
    else errors.push(`same coordinates, different address: ${places[i].id} and ${places[j].id}`)
  }

// Coverage, used to decide which filters are useful
const count = (f) => places.filter(f).length
const coverage = {
  'ảnh đúng địa điểm': count((p) => p.images?.length),
  'giờ mở cửa có cấu trúc': count((p) => p.schedule),
  'giá dạng số': count((p) => p.priceMin != null || p.priceMax != null),
  'miễn phí (xác nhận)': count((p) => p.isFree === true),
  'có phí, chưa biết giá': count((p) => p.isFree === false && p.priceMin == null && p.priceMax == null),
  'chưa biết miễn phí hay không': count((p) => p.isFree == null),
  'chỗ đậu xe (có dữ liệu)': count((p) => p.parking != null),
  'điểm đánh giá': count((p) => p.rating != null),
  'nguồn giá có ngày': count((p) => p.priceLastVerified),
}

const lines = []
lines.push(`# Audit dữ liệu địa điểm`, '', `Ngày chạy: ${TODAY.toISOString().slice(0, 10)}. Tổng: ${places.length} địa điểm.`, '', '## Độ phủ', '')
for (const [k, v] of Object.entries(coverage)) lines.push(`- ${k}: ${v}/${places.length}`)
lines.push('', `## Lỗi (${errors.length})`, '', ...(errors.length ? errors.map((e) => `- ${e}`) : ['Không có.']))
const grouped = {}
for (const w of warnings) {
  const kind = w.replace(/^[^:]+: /, '').replace(/".*"|\d+/g, '…')
  grouped[kind] = (grouped[kind] ?? 0) + 1
}
lines.push('', `## Cảnh báo (${warnings.length})`, '', ...Object.entries(grouped).sort((a, b) => b[1] - a[1]).map(([k, n]) => `- ${n} × ${k}`))
lines.push('', '<details><summary>Chi tiết cảnh báo</summary>', '', ...warnings.map((w) => `- ${w}`), '', '</details>', '')

const out = lines.join('\n')
console.log(out.split('<details>')[0])
if (mdOut) fs.writeFileSync(path.resolve(mdOut), out)
if (strict && errors.length) process.exit(1)
