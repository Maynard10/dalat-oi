import type { Area } from '../../types/place'
import type { TravelMode } from '../../utils/geo'

export type Interest = 'food' | 'photo' | 'nature' | 'coffee' | 'relax' | 'explore' | 'clouds' | 'night'
export type Pace = 'relaxed' | 'balanced' | 'packed'
export type Slot = 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'evening'
export type StopKind = 'breakfast' | 'sight' | 'lunch' | 'coffee' | 'snack' | 'dinner' | 'night' | 'clouds' | 'custom'

export interface PlanOptions {
  days: number
  startDate: string | null // yyyy-mm-dd
  people: number
  /** Budget per person per day for food, drinks and tickets (VND), lodging excluded. */
  budget: number
  transport: TravelMode
  base: Area
  interests: Interest[]
  pace: Pace
  /** Longest single leg allowed (straight-line km). Absent = default for the transport. */
  maxLegKm?: number
}

export interface TripStop {
  uid: string
  placeId: string
  kind: StopKind
  /** Minutes since midnight. */
  start: number
  duration: number
  /** Estimated travel from the previous stop (straight line × detour ÷ average speed). */
  travelMin: number | null
  /** Straight-line distance from the previous stop, km. */
  travelKm?: number | null
  /** Per-person share used for the budget; `costKnown` false when it is an estimate. */
  cost: number
  costKnown: boolean
  /** What the whole group pays (a hotpot is shared, so this is not cost × people). */
  groupCost?: number
  /** Added by the user: never dropped to save money. */
  pinned?: boolean
}

export interface TripDay {
  stops: TripStop[]
}

export interface Trip {
  id: string
  title: string
  options: PlanOptions
  days: TripDay[]
  createdAt: string
}

export const DEFAULT_OPTIONS: PlanOptions = {
  days: 3,
  startDate: null,
  people: 2,
  budget: 500_000,
  transport: 'motorbike',
  base: 'center',
  interests: ['food', 'coffee', 'nature', 'photo'],
  pace: 'balanced',
}
