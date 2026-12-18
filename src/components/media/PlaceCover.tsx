import { useT } from '../../i18n/useT'
import { illustrationFor } from '../../data/places'
import type { Place } from '../../types/place'
import { Picture } from './Picture'
import { PostcardCover } from './PostcardCover'

interface Props {
  place: Place
  sizes?: string
  className?: string
  priority?: boolean
  size?: 'sm' | 'md' | 'lg'
  showIllustrativeTag?: boolean
}

/** A place's own photo; else a labelled illustrative dish photo; else a designed postcard. */
export function PlaceCover({ place, sizes, className = '', priority, size, showIllustrativeTag = true }: Props) {
  const t = useT()
  const fallback = <PostcardCover place={place} size={size} className={className} />
  const own = place.images[0]
  if (own) {
    return <Picture imageKey={own.src} alt={own.alt} sizes={sizes} priority={priority} className={className} fallback={fallback} />
  }
  const ill = illustrationFor(place)
  if (ill) {
    return (
      <div className={`relative ${className}`}>
        <Picture imageKey={ill} sizes={sizes} priority={priority} className="h-full w-full" fallback={fallback} />
        {showIllustrativeTag && (
          <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white backdrop-blur-sm">
            {t('common.illustrative')}
          </span>
        )}
      </div>
    )
  }
  return fallback
}
