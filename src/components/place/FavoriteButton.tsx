import { Heart } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useT } from '../../i18n/useT'
import { useFavorites } from '../../stores/favorites'
import { track } from '../../services/analytics'
import { toast } from '../ui/toast'

interface Props {
  placeId: string
  placeName: string
  variant?: 'overlay' | 'plain' | 'labelled'
  className?: string
}

export function FavoriteButton({ placeId, placeName, variant = 'overlay', className = '' }: Props) {
  const t = useT()
  const saved = useFavorites((s) => s.collections.some((c) => c.placeIds.includes(placeId)))
  const toggle = useFavorites((s) => s.toggle)
  const reduce = useReducedMotion()

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const now = toggle(placeId)
    track('favorite_toggle', { placeId, on: now })
    toast(now ? t.pick(`Đã lưu “${placeName}” vào Muốn đi`, `Saved “${placeName}”`) : t.pick('Đã bỏ khỏi danh sách yêu thích', 'Removed from saved'))
  }

  const base =
    variant === 'overlay'
      ? 'h-11 w-11 rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/45'
      : variant === 'labelled'
        ? 'btn btn-ghost'
        : 'h-11 w-11 rounded-full hover:bg-surface'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? t.pick(`Bỏ lưu ${placeName}`, `Unsave ${placeName}`) : t.pick(`Lưu ${placeName}`, `Save ${placeName}`)}
      className={`inline-flex items-center justify-center gap-2 transition-colors ${base} ${className}`}
    >
      <motion.span
        key={saved ? 'on' : 'off'}
        initial={reduce ? false : { scale: saved ? 0.4 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 14 }}
        className="inline-flex"
      >
        <Heart
          aria-hidden="true"
          className={`h-5 w-5 ${saved ? 'fill-terracotta text-terracotta' : ''}`}
          strokeWidth={1.75}
        />
      </motion.span>
      {variant === 'labelled' && <span>{saved ? t('common.saved') : t('common.save')}</span>}
    </button>
  )
}
