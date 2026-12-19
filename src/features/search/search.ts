import Fuse from 'fuse.js'
import { CATEGORY_BY_ID, subLabel } from '../../data/categories'
import { PLACES } from '../../data/places'
import type { Place } from '../../types/place'
import { fold } from '../../utils/text'

/**
 * Synonym groups (accent-folded). A query word or phrase from one group matches any other member,
 * so "cf chill" finds cafés tagged "yên tĩnh", and "lau ga la e" finds "Lẩu gà lá é".
 */
const SYNONYM_GROUPS: string[][] = [
  ['cf', 'cafe', 'ca phe', 'coffee', 'caphe'],
  ['chill', 'yen tinh', 'quiet', 'acoustic', 'thu gian', 'thong tha'],
  ['bbq', 'do nuong', 'barbecue', 'quan nuong', 'tiem nuong'],
  ['an sang', 'breakfast', 'buoi sang'],
  ['an khuya', 'an dem', 'late night', 'khuya'],
  ['san may', 'cloud', 'cloud hunting', 'bien may'],
  ['homestay', 'luu tru', 'khach san', 'ks', 'hotel', 'resort', 'hostel'],
  ['view', 'ngam canh', 'canh dep', 'view dep'],
  ['hoang hon', 'sunset'],
  ['thac', 'waterfall'],
  ['ho', 'lake'],
  ['cho dem', 'night market'],
  ['bar', 'pub', 'cocktail'],
  ['che', 'kem', 'trang mieng', 'dessert'],
  ['an vat', 'snack', 'do an vat'],
  ['mien phi', 'free', 'khong mat phi'],
  ['check in', 'checkin', 'song ao'],
  ['lau ga la e', 'lau ga'],
  ['sua dau nanh', 'sua dau'],
  ['banh mi xiu mai', 'xiu mai'],
]

const SYN = new Map<string, string[]>()
for (const g of SYNONYM_GROUPS) for (const w of g) SYN.set(w, [...new Set([...(SYN.get(w) ?? []), ...g])])
const MAX_PHRASE = Math.max(...[...SYN.keys()].map((k) => k.split(' ').length))

interface Doc {
  place: Place
  name: string
  alt: string
  labels: string
  tags: string
  text: string
}

const docs: Doc[] = PLACES.map((p) => ({
  place: p,
  name: fold(p.name),
  alt: fold(p.nameEn ?? ''),
  labels: fold(
    [
      CATEGORY_BY_ID[p.category].vi,
      CATEGORY_BY_ID[p.category].en,
      ...p.subcategories.map((s) => subLabel(s, 'vi')),
      ...p.subcategories.map((s) => s.replace(/-/g, ' ')),
    ].join(' | '),
  ),
  tags: fold([...p.tags, ...p.mustTry].join(' | ')),
  text: fold(`${p.address} ${p.shortDescription}`),
}))

/** Split a query into terms, joining known multi-word phrases ("ca phe", "lau ga la e"). */
export function queryTerms(query: string): string[][] {
  const words = fold(query)
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const terms: string[][] = []
  for (let i = 0; i < words.length; ) {
    let took = false
    for (let n = Math.min(MAX_PHRASE, words.length - i); n >= 2; n--) {
      const phrase = words.slice(i, i + n).join(' ')
      if (SYN.has(phrase)) {
        terms.push(SYN.get(phrase)!)
        i += n
        took = true
        break
      }
    }
    if (took) continue
    const w = words[i++]
    terms.push(SYN.get(w) ?? [w])
  }
  return terms
}

const hasWord = (field: string, alt: string) => new RegExp(`(^|[^a-z0-9])${alt.replace(/ /g, '\\s+')}([^a-z0-9]|$)`).test(field)

/** Best field weight a term matches in, or 0. Long descriptions are not used for exact matches. */
function termWeight(d: Doc, alts: string[]): number {
  let w = 0
  for (const a of alts) {
    if (hasWord(d.name, a)) w = Math.max(w, 5)
    else if (hasWord(d.alt, a) || hasWord(d.labels, a)) w = Math.max(w, 3)
    else if (hasWord(d.tags, a)) w = Math.max(w, 2)
  }
  return w
}

const fuse = new Fuse(docs, {
  includeScore: true,
  ignoreLocation: true,
  threshold: 0.45,
  minMatchCharLength: 3,
  keys: [
    { name: 'name', weight: 4 },
    { name: 'alt', weight: 1.5 },
    { name: 'labels', weight: 2 },
    { name: 'tags', weight: 1.5 },
    { name: 'text', weight: 0.25 },
  ],
})

export interface SearchResult {
  /** Every query word (or a synonym) appears in the name, category, style or tags. */
  exact: Place[]
  /** Close but not complete matches (typos, words only in the description). Shown separately. */
  related: Place[]
}

/** Accent-insensitive search with exact and related tiers. "banh can" → the bánh căn stalls, not hostels. */
export function searchDetailed(query: string, limit = 50): SearchResult {
  const q = fold(query)
  if (!q) return { exact: [], related: [] }
  const terms = queryTerms(q)
  if (!terms.length) return { exact: [], related: [] }
  const phrase = q.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()

  const scored: { d: Doc; score: number }[] = []
  for (const d of docs) {
    let score = 0
    let all = true
    for (const t of terms) {
      const w = termWeight(d, t)
      if (!w) {
        all = false
        break
      }
      score += w
    }
    if (!all) continue
    if (d.name.includes(phrase)) score += 10
    if (d.name.startsWith(phrase)) score += 3
    score += Math.min(d.place.sources.length, 4) * 0.1
    scored.push({ d, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const exact = scored.slice(0, limit).map((x) => x.d.place)
  const seen = new Set(exact.map((p) => p.id))

  const related: Place[] = []
  // Phrase in the short description or address ("…gần quán bánh căn…"), then close spellings.
  for (const d of docs) if (!seen.has(d.place.id) && phrase.length >= 3 && d.text.includes(phrase)) related.push(d.place)
  // Close spellings: stricter when there are exact hits, looser for typos ("banh cn") when there are none.
  const cutoff = exact.length ? 0.3 : 0.45
  for (const r of fuse.search(phrase, { limit: limit * 2 })) {
    if ((r.score ?? 1) > cutoff) continue
    related.push(r.item.place)
  }
  const relatedUnique: Place[] = []
  for (const p of related) {
    if (seen.has(p.id)) continue
    seen.add(p.id)
    relatedUnique.push(p)
    if (relatedUnique.length >= limit) break
  }
  return { exact, related: relatedUnique }
}

/** Results for lists: exact matches, or close matches only when nothing matches exactly. */
export function searchPlaces(query: string, limit = 50): Place[] {
  const r = searchDetailed(query, limit)
  return r.exact.length ? r.exact : r.related
}
