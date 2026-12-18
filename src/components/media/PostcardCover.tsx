import { CATEGORY_BY_ID } from '../../data/categories'
import type { Place } from '../../types/place'

const PALETTES = [
  { bg: '#183d32', fg: '#faf8f2', line: '#a8bba2' },
  { bg: '#285943', fg: '#faf8f2', line: '#cfdccb' },
  { bg: '#e8dfcf', fg: '#183d32', line: '#b9ab90' },
  { bg: '#a8bba2', fg: '#183d32', line: '#6f8a6a' },
  { bg: '#2b3a32', fg: '#e8dfcf', line: '#5d7466' },
]

function hash(s: string) {
  let h = 2166136261
  for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return h >>> 0
}

/**
 * A designed cover for places without a licensed photo: the place's name set like a
 * postcard over contour lines (Đà Lạt sits on the Lâm Viên plateau). Unique per place.
 */
export function PostcardCover({ place, className = '', size = 'md' }: { place: Place; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const h = hash(place.id)
  const pal = PALETTES[h % PALETTES.length]
  const Icon = CATEGORY_BY_ID[place.category].icon
  const cx = 20 + (h % 60)
  const cy = 30 + ((h >> 8) % 50)
  const rings = Array.from({ length: 9 }, (_, i) => i)
  const fs = size === 'lg' ? 'text-4xl md:text-6xl' : size === 'sm' ? 'text-lg' : 'text-2xl'
  return (
    <div className={`relative flex h-full w-full overflow-hidden ${className}`} style={{ background: pal.bg, color: pal.fg }} role="img" aria-label={place.name}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {rings.map((i) => (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={8 + i * 9 + ((h >> i) % 4)}
            ry={5 + i * 6 + ((h >> (i + 3)) % 3)}
            transform={`rotate(${(h % 40) - 20} ${cx} ${cy})`}
            fill="none"
            stroke={pal.line}
            strokeWidth="0.35"
            opacity={0.55}
          />
        ))}
      </svg>
      <div className="relative mt-auto flex w-full flex-col gap-2 p-5">
        <Icon aria-hidden="true" className="h-5 w-5 opacity-80" strokeWidth={1.5} />
        <span className={`font-display leading-[1.05] ${fs}`}>{place.name}</span>
      </div>
    </div>
  )
}
