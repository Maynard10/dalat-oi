#!/usr/bin/env node
/**
 * Validates src/data/places.json: required fields, duplicates, coordinates,
 * enum values, image credits and source URLs. Exits 1 on any error.
 *   node scripts/validate-data.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const places = JSON.parse(readFileSync(join(root, 'src/data/places.json'), 'utf8'))
const credits = JSON.parse(readFileSync(join(root, 'src/data/image-credits.json'), 'utf8'))

// Đà Lạt city + nearby districts commonly visited (Cầu Đất, Langbiang, Tuyền Lâm)
const BBOX = { minLat: 11.7, maxLat: 12.1, minLng: 108.3, maxLng: 108.65 }
const CATEGORIES = ['attraction', 'viewpoint', 'food', 'cafe', 'nightlife', 'stay']
const AREAS = ['center', 'tuyen-lam', 'south', 'north', 'east', 'west']
const REQUIRED = ['id', 'slug', 'name', 'category', 'shortDescription', 'description', 'address', 'area', 'lat', 'lng', 'coordSource', 'bestTime', 'durationMin', 'sources', 'lastChecked']
const MINIMUMS = { attraction: 25, food: 25, cafe: 20, viewpoint: 10, nightlife: 10, stay: 10 }

const errors = []
const warnings = []
const err = (p, m) => errors.push(`${p?.id ?? '?'} ${p?.name ?? ''}: ${m}`)
const warn = (p, m) => warnings.push(`${p?.id ?? '?'} ${p?.name ?? ''}: ${m}`)

const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const km = (a, b) => {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

const seen = { id: new Map(), slug: new Map(), name: new Map() }
for (const p of places) {
  for (const f of REQUIRED) {
    const v = p[f]
    if (v == null || v === '' || (Array.isArray(v) && v.length === 0)) err(p, `missing field "${f}"`)
  }
  if (!CATEGORIES.includes(p.category)) err(p, `bad category "${p.category}"`)
  if (!AREAS.includes(p.area)) err(p, `bad area "${p.area}"`)
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug ?? '')) err(p, `bad slug "${p.slug}"`)
  if (typeof p.lat !== 'number' || typeof p.lng !== 'number' || Number.isNaN(p.lat) || Number.isNaN(p.lng)) err(p, 'non-numeric coordinates')
  else if (p.lat < BBOX.minLat || p.lat > BBOX.maxLat || p.lng < BBOX.minLng || p.lng > BBOX.maxLng) err(p, `coordinates outside Đà Lạt bbox (${p.lat}, ${p.lng})`)
  if (p.rating != null) err(p, 'rating must stay null until a republishable source exists')
  if (p.priceMin != null && p.priceMax != null && p.priceMin > p.priceMax) err(p, 'priceMin > priceMax')
  if ((p.priceMin != null || p.priceMax != null) && !p.priceNote) warn(p, 'price without priceNote/source')
  if (p.hours && !/^\d{2}:\d{2}$/.test(p.hours.open + '') ) err(p, `bad hours.open "${p.hours.open}"`)
  if (p.hours && !/^\d{2}:\d{2}$/.test(p.hours.close + '')) err(p, `bad hours.close "${p.hours.close}"`)
  if (Number.isNaN(Date.parse(p.lastChecked))) err(p, `bad lastChecked "${p.lastChecked}"`)
  for (const s of p.sources ?? []) {
    try {
      const u = new URL(s.url)
      if (u.protocol !== 'https:' && u.protocol !== 'http:') err(p, `bad source protocol ${s.url}`)
    } catch {
      err(p, `bad source url "${s.url}"`)
    }
    if (!s.title) warn(p, `source without title ${s.url}`)
  }
  ;(p.images ?? []).forEach((img, i) => {
    if (!img.commons?.startsWith('File:')) err(p, `image ${i} is not a Commons file`)
    const key = `${p.id}-${i}`
    if (!credits[key]) warn(p, `image ${key} not downloaded yet (run npm run images)`)
    else if (!existsSync(join(root, 'public/images', `${key}-${credits[key].widths[0]}.webp`))) err(p, `image file missing for ${key}`)
  })
  for (const k of ['id', 'slug']) {
    if (seen[k].has(p[k])) err(p, `duplicate ${k} "${p[k]}" (also ${seen[k].get(p[k])})`)
    seen[k].set(p[k], p.id)
  }
  const fn = fold(p.name)
  if (seen.name.has(fn)) err(p, `duplicate name (also ${seen.name.get(fn)})`)
  seen.name.set(fn, p.id)
}

// Near-identical coordinates with similar names = likely duplicate entry
for (let i = 0; i < places.length; i++)
  for (let j = i + 1; j < places.length; j++) {
    const a = places[i]
    const b = places[j]
    const d = km(a, b)
    if (d < 0.03) {
      const fa = fold(a.name)
      const fb = fold(b.name)
      if (fa.includes(fb) || fb.includes(fa)) err(a, `possible duplicate of ${b.id} ${b.name} (${Math.round(d * 1000)} m)`)
      else warn(a, `very close to ${b.id} ${b.name} (${Math.round(d * 1000)} m)`)
    }
  }

for (const [key, c] of Object.entries(credits)) {
  if (!c.license || !c.credit || !c.sourceUrl) errors.push(`credit ${key}: missing license/credit/source`)
  if (!/^(CC0|Public domain|PD|CC BY)/i.test(c.license)) errors.push(`credit ${key}: unexpected license "${c.license}"`)
}

const byCat = Object.fromEntries(CATEGORIES.map((c) => [c, places.filter((p) => p.category === c).length]))
console.log(`Places: ${places.length}`, byCat)
console.log(`Images credited: ${Object.keys(credits).length}`)
for (const [c, min] of Object.entries(MINIMUMS)) if (byCat[c] < min) warnings.push(`category ${c}: ${byCat[c]} < target ${min}`)
if (warnings.length) console.log(`\n${warnings.length} warning(s):\n  ` + warnings.join('\n  '))
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n  ` + errors.join('\n  '))
  process.exit(1)
}
console.log('\nData OK')
