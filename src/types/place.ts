export type Category = 'attraction' | 'food' | 'cafe' | 'viewpoint' | 'nightlife' | 'stay'

export type Area = 'center' | 'tuyen-lam' | 'south' | 'north' | 'east' | 'west'

export type TimeTag = 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'evening' | 'night'

export type Audience = 'couple' | 'family' | 'friends' | 'solo'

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
  hours: { open: string; close: string } | null
  hoursText: string | null
  rating: null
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
