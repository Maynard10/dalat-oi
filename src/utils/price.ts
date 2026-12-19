import type { MealType, Place, PriceUnit } from '../types/place'

/** How many people share one unit when the source gives no number (planner assumption, shown as an estimate). */
const DEFAULT_SERVINGS: Partial<Record<PriceUnit, number>> = { pot: 3, group: 4, room: 2, vehicle: 4 }
/** Small priced items (one bánh tráng nướng): a person usually has two. */
const ITEMS_PER_PERSON = 2

/**
 * Fallback per-person spend by meal type when a place has no published price and the dataset has too
 * few priced places of the same kind to take a median. Always labelled "ước tính" in the UI.
 */
const MEAL_DEFAULT: Record<MealType, number> = {
  breakfast: 35_000,
  lunch: 60_000,
  dinner: 80_000,
  snack: 25_000,
  dessert: 25_000,
  drink: 25_000,
  'late-night': 40_000,
}
const CATEGORY_DEFAULT: Record<Place['category'], number> = {
  attraction: 50_000,
  viewpoint: 30_000,
  food: 50_000,
  cafe: 45_000,
  nightlife: 100_000,
  stay: 0,
}

export interface CostEstimate {
  /** Share per person, rounded to 1.000đ. */
  perPerson: number
  /** What the whole group pays. */
  group: number
  /** false: no published price, the number comes from similar places or a default. */
  known: boolean
  unit: PriceUnit | null
  /** Units bought (pots, rooms…), for the label "2 nồi". */
  units: number
}

const mid = (p: Place): number | null => {
  const { priceMin: a, priceMax: b } = p
  if (a != null && b != null) return (a + b) / 2
  return a ?? b ?? null
}

const round1k = (n: number) => Math.round(n / 1000) * 1000

/** Cost of one place for a group, honouring the price unit: a 250.000đ pot for 2–4 is not 250.000đ each. */
export function priceForGroup(p: Place, people: number): { perPerson: number; group: number; units: number } | null {
  const n = Math.max(1, people)
  if (p.isFree) return { perPerson: 0, group: 0, units: 0 }
  const m = mid(p)
  if (m == null) return null
  const unit = p.priceUnit ?? 'person'
  if (unit === 'pot' || unit === 'group' || unit === 'room' || unit === 'vehicle') {
    const cap = Math.max(1, p.servingsMax ?? DEFAULT_SERVINGS[unit] ?? 1)
    const units = Math.ceil(n / cap)
    const group = units * m
    return { perPerson: round1k(group / n), group: round1k(group), units }
  }
  const each = unit === 'item' ? m * ITEMS_PER_PERSON : m
  return { perPerson: round1k(each), group: round1k(each * n), units: n }
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b)
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null
}

export interface CostModel {
  estimate(p: Place, people: number, as?: MealType | null): CostEstimate
}

const models = new WeakMap<readonly Place[], CostModel>()

/**
 * Builds the estimator once per dataset. Unknown prices use, in order: the median of priced places
 * sharing a subcategory (≥ 3 samples), the median for the same main meal type (≥ 3), then a default.
 */
export function costModel(all: readonly Place[]): CostModel {
  const hit = models.get(all)
  if (hit) return hit
  const bySub = new Map<string, number[]>()
  const byMeal = new Map<MealType, number[]>()
  for (const p of all) {
    if (p.isFree) continue
    const one = priceForGroup(p, 1)
    if (!one) continue
    for (const s of p.subcategories) bySub.set(s, [...(bySub.get(s) ?? []), one.perPerson])
    if (p.category === 'food' || p.category === 'cafe') {
      const m = p.mealTypes[0]
      if (m) byMeal.set(m, [...(byMeal.get(m) ?? []), one.perPerson])
    }
  }
  const subMedian = new Map([...bySub].filter(([, v]) => v.length >= 3).map(([k, v]) => [k, median(v)!]))
  const mealMedian = new Map([...byMeal].filter(([, v]) => v.length >= 3).map(([k, v]) => [k, median(v)!]))

  const model: CostModel = {
    estimate(p, people, as) {
      const n = Math.max(1, people)
      const priced = priceForGroup(p, n)
      if (priced) return { ...priced, known: true, unit: p.isFree ? null : (p.priceUnit ?? 'person') }
      const meal = as ?? p.mealTypes[0] ?? null
      // Specific subcategory first (sữa đậu nành, chè), skipping broad ones like "dia-phuong".
      const sub = p.subcategories.map((s) => subMedian.get(s)).find((v) => v != null)
      const each =
        (p.category === 'food' && meal && ['drink', 'dessert', 'snack'].includes(meal) ? MEAL_DEFAULT[meal] : undefined) ??
        sub ??
        (meal ? (mealMedian.get(meal) ?? MEAL_DEFAULT[meal]) : undefined) ??
        CATEGORY_DEFAULT[p.category]
      const perPerson = round1k(each)
      return { perPerson, group: perPerson * n, known: false, unit: null, units: n }
    },
  }
  models.set(all, model)
  return model
}
