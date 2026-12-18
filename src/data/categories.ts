import type { LucideIcon } from 'lucide-react'
import { BedDouble, Coffee, Landmark, MoonStar, CloudSun, UtensilsCrossed } from 'lucide-react'
import type { Area, Category } from '../types/place'

export interface CategoryMeta {
  id: Category
  vi: string
  en: string
  icon: LucideIcon
  /** Marker colour (pairs with white glyph, ≥ 3:1 against map tiles). */
  color: string
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'attraction', vi: 'Tham quan', en: 'Sights', icon: Landmark, color: '#285943' },
  { id: 'viewpoint', vi: 'Săn mây & ngắm cảnh', en: 'Clouds & views', icon: CloudSun, color: '#3F6E8C' },
  { id: 'food', vi: 'Quán ăn', en: 'Eateries', icon: UtensilsCrossed, color: '#B4532A' },
  { id: 'cafe', vi: 'Cà phê', en: 'Cafés', icon: Coffee, color: '#7A5634' },
  { id: 'nightlife', vi: 'Về đêm', en: 'After dark', icon: MoonStar, color: '#4B3F72' },
  { id: 'stay', vi: 'Lưu trú', en: 'Stays', icon: BedDouble, color: '#183D32' },
]

export const CATEGORY_BY_ID = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<Category, CategoryMeta>

export const AREAS: { id: Area; vi: string; en: string }[] = [
  { id: 'center', vi: 'Trung tâm & Hồ Xuân Hương', en: 'Centre & Xuân Hương Lake' },
  { id: 'tuyen-lam', vi: 'Hồ Tuyền Lâm', en: 'Tuyền Lâm Lake' },
  { id: 'south', vi: 'Phía Nam (đèo Prenn, Datanla)', en: 'South (Prenn Pass)' },
  { id: 'north', vi: 'Phía Bắc (Lạc Dương, Langbiang)', en: 'North (Lạc Dương)' },
  { id: 'east', vi: 'Phía Đông (Trại Mát, Cầu Đất)', en: 'East (Trại Mát, Cầu Đất)' },
  { id: 'west', vi: 'Phía Tây (Tà Nung, Thung lũng)', en: 'West (Tà Nung)' },
]

/** Human labels for sub-category slugs used in the data. */
export const SUBCATEGORY_LABELS: Record<string, { vi: string; en: string }> = {
  friends: { vi: 'Nhóm bạn', en: 'Friends' },
  luxury: { vi: 'Cao cấp', en: 'Luxury' },
  hostel: { vi: 'Hostel', en: 'Hostel' },
  budget: { vi: 'Bình dân', en: 'Budget' },
  specialty: { vi: 'Cà phê đặc sản', en: 'Specialty coffee' },
  'japanese-style': { vi: 'Phong cách Nhật', en: 'Japanese style' },
  farm: { vi: 'Nông trại', en: 'Farm' },
  'lake-view': { vi: 'View hồ', en: 'Lake view' },
  'pet-friendly': { vi: 'Thân thiện thú cưng', en: 'Pet friendly' },
  'banh-can': { vi: 'Bánh căn', en: 'Bánh căn' },
  'banh-mi-xiu-mai': { vi: 'Bánh mì xíu mại', en: 'Meatball bánh mì' },
  'lau-ga-la-e': { vi: 'Lẩu gà lá é', en: 'Chicken hotpot with lá é' },
  'lau-bo': { vi: 'Lẩu bò', en: 'Beef hotpot' },
  'banh-trang-nuong': { vi: 'Bánh tráng nướng', en: 'Grilled rice paper' },
  'nem-nuong': { vi: 'Nem nướng', en: 'Grilled pork rolls' },
  bbq: { vi: 'Nướng & BBQ', en: 'BBQ' },
  'an-vat': { vi: 'Ăn vặt', en: 'Snacks' },
  'an-sang': { vi: 'Ăn sáng', en: 'Breakfast' },
  'an-khuya': { vi: 'Ăn khuya', en: 'Late night' },
  'dia-phuong': { vi: 'Quán địa phương', en: 'Local favourite' },
  che: { vi: 'Chè', en: 'Sweet soup' },
  'sua-dau-nanh': { vi: 'Sữa đậu nành', en: 'Soy milk' },
  'bun-pho': { vi: 'Bún & phở', en: 'Noodles' },
  'pine-view': { vi: 'View rừng thông', en: 'Pine view' },
  'valley-view': { vi: 'View thung lũng', en: 'Valley view' },
  cloud: { vi: 'Săn mây', en: 'Cloud hunting' },
  'cloud-hunting': { vi: 'Săn mây', en: 'Cloud hunting' },
  vintage: { vi: 'Vintage', en: 'Vintage' },
  korean: { vi: 'Phong cách Hàn', en: 'Korean style' },
  sunset: { vi: 'Ngắm hoàng hôn', en: 'Sunset' },
  acoustic: { vi: 'Acoustic', en: 'Acoustic' },
  quiet: { vi: 'Yên tĩnh', en: 'Quiet' },
  lake: { vi: 'Hồ', en: 'Lake' },
  waterfall: { vi: 'Thác nước', en: 'Waterfall' },
  'pine-hill': { vi: 'Đồi thông', en: 'Pine hill' },
  'flower-garden': { vi: 'Vườn hoa', en: 'Flower garden' },
  checkin: { vi: 'Check-in', en: 'Photo spot' },
  heritage: { vi: 'Kiến trúc cổ', en: 'Heritage' },
  free: { vi: 'Miễn phí', en: 'Free' },
  couple: { vi: 'Cặp đôi', en: 'Couples' },
  family: { vi: 'Gia đình', en: 'Families' },
  camping: { vi: 'Cắm trại', en: 'Camping' },
  nature: { vi: 'Thiên nhiên', en: 'Nature' },
  'pagoda-church': { vi: 'Chùa & nhà thờ', en: 'Pagodas & churches' },
  museum: { vi: 'Bảo tàng', en: 'Museum' },
  market: { vi: 'Chợ', en: 'Market' },
  'tea-hill': { vi: 'Đồi chè', en: 'Tea hills' },
  'night-market': { vi: 'Chợ đêm', en: 'Night market' },
  'street-food': { vi: 'Ăn đêm vỉa hè', en: 'Street food' },
  bar: { vi: 'Bar & pub', en: 'Bars' },
  'live-music': { vi: 'Nhạc sống', en: 'Live music' },
  'walking-street': { vi: 'Phố đi bộ', en: 'Walking street' },
  hotel: { vi: 'Khách sạn', en: 'Hotel' },
  homestay: { vi: 'Homestay', en: 'Homestay' },
  resort: { vi: 'Resort', en: 'Resort' },
  villa: { vi: 'Biệt thự', en: 'Villa' },
}

export function subLabel(slug: string, lang: 'vi' | 'en'): string {
  return SUBCATEGORY_LABELS[slug]?.[lang] ?? slug.replace(/-/g, ' ')
}
