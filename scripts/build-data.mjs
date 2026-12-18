// Merge research files into the app dataset (src/data/places.json).
//
//   node scripts/build-data.mjs
//
// - Reads research/places-*.json (one array per research batch).
// - Assigns stable ids/slugs (existing ids are kept so URLs never change).
// - Drops duplicates (same name, or < 60 m apart with similar names).
// - Converts Commons image URLs into File: titles for scripts/fetch-images.mjs.
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const RESEARCH = path.join(ROOT, 'research')
const OUT = path.join(ROOT, 'src', 'data', 'places.json')

const fold = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim()
const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const km = (a, b) => {
  const r = (d) => (d * Math.PI) / 180
  const h =
    Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}
const words = (s) => new Set(fold(s).split(/[^a-z0-9]+/).filter((w) => w.length > 2))
const similar = (a, b) => {
  const A = words(a)
  const B = words(b)
  const inter = [...A].filter((w) => B.has(w)).length
  return inter / Math.max(1, Math.min(A.size, B.size)) >= 0.6
}

const PREFIX = { attraction: 'tq', viewpoint: 'nc', food: 'an', cafe: 'cf', nightlife: 'dem', stay: 'lt' }
/** Category priority when the same place appears in two batches. */
const PRIORITY = ['attraction', 'viewpoint', 'stay', 'cafe', 'food', 'nightlife']

let previous = []
try {
  previous = JSON.parse(await fs.readFile(OUT, 'utf8'))
} catch {
  /* first build */
}
const prevBySlug = new Map(previous.map((p) => [p.slug, p]))

const files = (await fs.readdir(RESEARCH)).filter((f) => /^places-.*\.json$/.test(f)).sort()
let raw = []
for (const f of files) {
  const arr = JSON.parse(await fs.readFile(path.join(RESEARCH, f), 'utf8'))
  console.log(`${f}: ${arr.length}`)
  raw.push(...arr.map((p) => ({ ...p, _file: f })))
}
raw.sort((a, b) => PRIORITY.indexOf(a.category) - PRIORITY.indexOf(b.category))

const kept = []
for (const p of raw) {
  const dup = kept.find(
    (k) => fold(k.name) === fold(p.name) || (km(k, p) < 0.06 && similar(k.name, p.name)),
  )
  if (dup) {
    console.log(`  dup: "${p.name}" (${p._file}) ≈ "${dup.name}" (${dup._file})`)
    // keep extra sources from the duplicate
    for (const s of p.sources ?? []) if (!dup.sources.some((x) => x.url === s.url)) dup.sources.push(s)
    continue
  }
  kept.push(p)
}

const counters = {}
const usedIds = new Set(previous.map((p) => p.id))
const places = kept.map((p) => {
  let slug = slugify(p.name)
  while (kept.some((k) => k !== p && slugify(k.name) === slug && kept.indexOf(k) < kept.indexOf(p))) slug += '-2'
  const prev = prevBySlug.get(slug)
  let id = prev?.id
  if (!id) {
    const pre = PREFIX[p.category] ?? 'dd'
    do {
      counters[pre] = (counters[pre] ?? 0) + 1
      id = `${pre}-${String(counters[pre]).padStart(3, '0')}`
    } while (usedIds.has(id))
    usedIds.add(id)
  }
  const images = (p.images ?? [])
    .map((img) => {
      const m = /commons\.wikimedia\.org\/wiki\/(File:[^?#]+)/.exec(img.sourceUrl ?? '')
      if (!m) return null
      return {
        commons: decodeURIComponent(m[1]).replace(/_/g, ' '),
        alt: img.alt || p.name,
        credit: img.credit ?? '',
        license: img.license ?? '',
        sourceUrl: img.sourceUrl,
      }
    })
    .filter(Boolean)
  const { _file, ...rest } = p
  return {
    id,
    slug,
    ...rest,
    rating: null,
    subcategories: [...new Set(p.subcategories ?? [])],
    bestTimeTags: p.bestTimeTags ?? [],
    suitableFor: p.suitableFor ?? [],
    highlights: p.highlights ?? [],
    mustTry: p.mustTry ?? [],
    pros: p.pros ?? [],
    notes: p.notes ?? [],
    tags: p.tags ?? [],
    durationMin: p.durationMin ?? 60,
    images,
  }
})

await fs.writeFile(OUT, JSON.stringify(places, null, 1))
const byCat = places.reduce((m, p) => ({ ...m, [p.category]: (m[p.category] ?? 0) + 1 }), {})
console.log(`→ ${places.length} places`, byCat)
