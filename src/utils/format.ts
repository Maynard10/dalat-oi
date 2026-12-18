import type { Place } from '../types/place'

export function formatVnd(n: number): string {
  if (n >= 1_000_000) {
    const v = n / 1_000_000
    return `${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')} triệu`
  }
  if (n >= 1000) return `${Math.round(n / 1000)}k`
  return `${n}đ`
}

export function formatVndFull(n: number): string {
  return `${Math.round(n).toLocaleString('vi-VN')}đ`
}

/** Price label, or null when no verified price exists. */
export function priceLabel(place: Place, freeLabel: string): string | null {
  if (place.isFree) return freeLabel
  const { priceMin: a, priceMax: b } = place
  if (a != null && b != null && a !== b) return `${formatVnd(a)} – ${formatVnd(b)}`
  if (a != null) return `từ ${formatVnd(a)}`
  if (b != null) return `đến ${formatVnd(b)}`
  return null
}

/** Representative cost per person for budgeting; null when unknown. */
export function typicalCost(place: Place): number | null {
  if (place.isFree) return 0
  const { priceMin: a, priceMax: b } = place
  if (a != null && b != null) return Math.round((a + b) / 2)
  return a ?? b ?? null
}

/** Coarse price tier 0 (free) … 3 (premium); null if unknown. */
export function priceTier(place: Place): 0 | 1 | 2 | 3 | null {
  const c = typicalCost(place)
  if (c == null) return null
  if (c === 0) return 0
  if (c <= 60_000) return 1
  if (c <= 250_000) return 2
  return 3
}
