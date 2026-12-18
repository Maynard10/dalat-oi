import { Clock, MapPin, Navigation } from 'lucide-react'
import { Link } from 'react-router'
import { CATEGORY_BY_ID, subLabel } from '../../data/categories'
import { useT } from '../../i18n/useT'
import { useLocation as useGeo } from '../../stores/location'
import type { Place } from '../../types/place'
import { priceLabel } from '../../utils/format'
import { distanceKm, formatDistance } from '../../utils/geo'
import { isOpenNow } from '../../utils/hours'
import { directionsUrl } from '../../utils/maps'
import { PlaceCover } from '../media/PlaceCover'
import { FavoriteButton } from './FavoriteButton'

export const placePath = (p: Place) => `/dia-diem/${p.slug}`

export function OpenBadge({ place }: { place: Place }) {
  const t = useT()
  const open = isOpenNow(place)
  if (open == null) return null
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm ${open ? 'text-pine dark:text-sage' : 'text-muted'}`}>
      <span className={`h-2 w-2 rounded-full ${open ? 'bg-pine dark:bg-sage' : 'bg-muted/60'}`} aria-hidden="true" />
      {open ? t('common.open') : t('common.closed')}
    </span>
  )
}

function Meta({ place }: { place: Place }) {
  const t = useT()
  const pos = useGeo((s) => s.position)
  const price = priceLabel(place, t('common.free'))
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
      {price && <span className="text-ink">{price}</span>}
      <OpenBadge place={place} />
      {pos && (
        <span className="inline-flex items-center gap-1">
          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
          {formatDistance(distanceKm(pos, place), t.lang)}
        </span>
      )}
    </div>
  )
}

interface Props {
  place: Place
  variant?: 'portrait' | 'grid' | 'row'
  onHover?: (id: string | null) => void
  priority?: boolean
}

export function PlaceCard({ place, variant = 'grid', onHover, priority }: Props) {
  const t = useT()
  const cat = CATEGORY_BY_ID[place.category]
  const sub = place.subcategories[0]
  const kicker = sub ? subLabel(sub, t.lang) : t.lang === 'en' ? cat.en : cat.vi
  const hover = onHover ? { onMouseEnter: () => onHover(place.id), onMouseLeave: () => onHover(null), onFocus: () => onHover(place.id) } : {}

  if (variant === 'portrait') {
    return (
      <article className="group relative h-full" {...hover}>
        <Link to={placePath(place)} className="block h-full overflow-hidden rounded-[1.25rem]" aria-label={place.name}>
          <div className="relative aspect-[3/4] h-full overflow-hidden">
            <PlaceCover
              place={place}
              sizes="(min-width: 1024px) 22vw, 70vw"
              className="h-full w-full transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
              size="md"
              showIllustrativeTag={false}
              priority={priority}
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <p className="text-sm text-white/80">{kicker}</p>
              <h3 className="mt-1 text-2xl leading-tight">{place.name}</h3>
            </div>
          </div>
        </Link>
        <div className="absolute right-3 top-3">
          <FavoriteButton placeId={place.id} placeName={place.name} />
        </div>
      </article>
    )
  }

  if (variant === 'row') {
    return (
      <article className="group relative flex gap-4 border-b border-line py-4 last:border-b-0" {...hover}>
        <Link to={placePath(place)} className="block w-28 shrink-0 overflow-hidden rounded-xl sm:w-40" tabIndex={-1} aria-hidden="true">
          <div className="aspect-[4/3]">
            <PlaceCover place={place} sizes="160px" size="sm" className="h-full w-full" showIllustrativeTag={false} />
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted">{kicker}</p>
          <h3 className="text-xl leading-snug">
            <Link to={placePath(place)} className="hover:underline hover:decoration-1 hover:underline-offset-4">
              {place.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{place.address}</span>
          </p>
          <div className="mt-2">
            <Meta place={place} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <FavoriteButton placeId={place.id} placeName={place.name} variant="plain" />
          <a
            href={directionsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface"
            aria-label={`${t('common.directions')}: ${place.name}`}
          >
            <Navigation className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </div>
      </article>
    )
  }

  return (
    <article className="group relative flex flex-col" {...hover}>
      <div className="relative overflow-hidden rounded-2xl">
        <Link to={placePath(place)} tabIndex={-1} aria-hidden="true" className="block aspect-[4/3]">
          <PlaceCover
            place={place}
            sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw"
            className="h-full w-full transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]"
            priority={priority}
          />
        </Link>
        <div className="absolute right-3 top-3">
          <FavoriteButton placeId={place.id} placeName={place.name} />
        </div>
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-sm text-muted">{kicker}</p>
        <h3 className="mt-0.5 text-[1.375rem] leading-snug">
          <Link to={placePath(place)} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {place.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="line-clamp-1">{place.address}</span>
        </p>
        <div className="mt-2">
          <Meta place={place} />
        </div>
        {!place.hours && place.hoursText && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="line-clamp-1">{place.hoursText}</span>
          </p>
        )}
        <div className="relative z-10 mt-3 flex gap-2">
          <Link to={placePath(place)} className="btn btn-ghost min-h-10 px-4 py-2 text-sm">
            {t('common.details')}
          </Link>
          <a
            href={directionsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost min-h-10 px-4 py-2 text-sm"
            aria-label={`${t('common.directions')}: ${place.name}`}
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            {t('common.directions')}
          </a>
        </div>
      </div>
    </article>
  )
}
