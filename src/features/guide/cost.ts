export type CostKey = 'stay' | 'food' | 'bike' | 'tickets' | 'other'

/** Pure calculation, exported for unit tests. */
export function calcTripCost(people: number, days: number, v: Record<CostKey, number>) {
  const nights = Math.max(0, days - 1)
  const parts = {
    stay: v.stay * nights,
    food: v.food * people * days,
    bike: v.bike * days,
    tickets: v.tickets * people,
    other: v.other,
  }
  const total = Object.values(parts).reduce((a, b) => a + b, 0)
  return { parts, total, perPerson: people > 0 ? Math.round(total / people) : 0, nights }
}
