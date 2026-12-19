export type Category = 'attraction' | 'food' | 'cafe' | 'viewpoint' | 'nightlife' | 'stay'

export type Area = 'center' | 'tuyen-lam' | 'south' | 'north' | 'east' | 'west'

export type TimeTag = 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'evening' | 'night'

export type Audience = 'couple' | 'family' | 'friends' | 'solo'

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'dessert' | 'drink' | 'late-night'

/** What one published price buys. person/dish: one portion each; item: a small piece (bánh tráng…);
 *  pot/group/room/vehicle: shared by servingsMin–servingsMax people. */
export type PriceUnit = 'person' | 'dish' | 'item' | 'pot' | 'group' | 'room' | 'vehicle'

/** One opening period. close may be past midnight ("01:00"); days 0 = Sunday … 6 = Saturday, absent = every day. */
export interface OpeningShift {
  open: string
  close: string
  days?: number[]
}

export interface PlaceImage {
  /** Local path (relative to /images/) without size suffix, or a remote URL. */
  src: string
  alt: string
  credit: string
  license: string
  sourceUrl: string
  /** Generic photo of the dish/area, not this exact venue. */
  illustrative?: boolean
  width?: number
  height?: number
}

export interface Source {
  title: string
  url: string
}

export interface Place {
  id: string
  slug: string
  name: string
  nameEn?: string
  category: Category
  subcategories: string[]
  shortDescription: string
  shortDescriptionEn?: string
  description: string
  address: string
  area: Area
  lat: number
  lng: number
  coordSource: string
  priceMin: number | null
  priceMax: number | null
  priceNote: string | null
  isFree: boolean | null
  /** First shift of `schedule`, kept for older readers. */
  hours: { open: string; close: string } | null
  /** All verified opening shifts; null when unknown. */
  schedule: OpeningShift[] | null
  scheduleSource: string | null
  hoursText: string | null
  rating: null
  priceUnit: PriceUnit | null
  servingsMin: number | null
  servingsMax: number | null
  /** Source named in priceNote and the month/year it gives, when it gives one. */
  priceSource: string | null
  priceLastVerified: string | null
  /** Which meals a food place can stand in for; drinks, desserts and snacks are never main meals. */
  mealTypes: MealType[]
  highlights: string[]
  mustTry: string[]
  bestTime: string
  bestTimeTags: TimeTag[]
  durationMin: number
  pros: string[]
  notes: string[]
  suitableFor: Audience[]
  tags: string[]
  indoor: 'indoor' | 'outdoor' | 'both'
  parking: boolean | null
  view: boolean
  images: PlaceImage[]
  sources: Source[]
  lastChecked: string
  featured?: boolean
}
