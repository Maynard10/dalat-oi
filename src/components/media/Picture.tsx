import { useState } from 'react'
import { IMAGE_CREDITS } from '../../data/places'

export const imageUrl = (key: string, w: number) => `${import.meta.env.BASE_URL}images/${key}-${w}.webp`

interface Props {
  /** Key in image-credits.json */
  imageKey: string
  alt?: string
  sizes?: string
  className?: string
  imgClassName?: string
  priority?: boolean
  /** Rendered if the file fails to load. */
  fallback?: React.ReactNode
}

/** Responsive WebP with a blurred preview while loading and a designed fallback on error. */
export function Picture({ imageKey, alt, sizes = '100vw', className = '', imgClassName = '', priority, fallback }: Props) {
  const c = IMAGE_CREDITS[imageKey]
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!c || failed) return <>{fallback ?? null}</>
  const largest = c.widths[c.widths.length - 1]
  return (
    <div
      className={`relative overflow-hidden bg-surface ${className}`}
      style={{ backgroundImage: `url(${c.blur})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <img
        src={imageUrl(imageKey, c.widths.includes(960) ? 960 : largest)}
        srcSet={c.widths.map((w) => `${imageUrl(imageKey, w)} ${w}w`).join(', ')}
        sizes={sizes}
        alt={alt ?? c.alt}
        width={c.width}
        height={c.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  )
}
