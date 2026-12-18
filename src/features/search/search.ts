import Fuse from 'fuse.js'
import { CATEGORY_BY_ID, subLabel } from '../../data/categories'
import { PLACES } from '../../data/places'
import type { Place } from '../../types/place'
import { fold } from '../../utils/text'

interface Doc {
  place: Place
  name: string
  alt: string
  tags: string
  text: string
}

const docs: Doc[] = PLACES.map((p) => ({
  place: p,
  name: fold(p.name),
  alt: fold(p.nameEn ?? ''),
  tags: fold(
    [
      CATEGORY_BY_ID[p.category].vi,
      ...p.subcategories.map((s) => subLabel(s, 'vi')),
      ...p.tags,
      ...p.mustTry,
    ].join(' '),
  ),
  text: fold(`${p.address} ${p.shortDescription}`),
}))

const fuse = new Fuse(docs, {
  includeScore: true,
  ignoreLocation: true,
  threshold: 0.34,
  minMatchCharLength: 2,
  keys: [
    { name: 'name', weight: 3 },
    { name: 'alt', weight: 1.5 },
    { name: 'tags', weight: 2 },
    { name: 'text', weight: 0.6 },
  ],
})

/** Accent-insensitive fuzzy search. "banh can" finds "Bánh căn", "da phu" finds "Đồi Đa Phú". */
export function searchPlaces(query: string, limit = 50): Place[] {
  const q = fold(query)
  if (!q) return []
  // Exact substring hits first (more predictable for short queries), then fuzzy.
  const exact = docs.filter((d) => d.name.includes(q) || d.tags.includes(q)).map((d) => d.place)
  const fuzzy = fuse.search(q, { limit: limit * 2 }).map((r) => r.item.place)
  const seen = new Set<string>()
  const out: Place[] = []
  for (const p of [...exact, ...fuzzy]) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    out.push(p)
    if (out.length >= limit) break
  }
  return out
}
