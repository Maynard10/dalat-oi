import { Coffee, Compass, LocateFixed, Shuffle, Sparkles, UtensilsCrossed } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { PlaceCover } from '../components/media/PlaceCover'
import { FavoriteButton } from '../components/place/FavoriteButton'
import { OpenBadge, placePath } from '../components/place/PlaceCard'
import { Seo } from '../components/Seo'
import { CATEGORY_BY_ID } from '../data/categories'
import { PLACES } from '../data/places'
import { useT } from '../i18n/useT'
import { useLocation as useGeo } from '../stores/location'
import type { Place } from '../types/place'
import { priceLabel } from '../utils/format'
import { distanceKm, formatDistance } from '../utils/geo'
import { directionsUrl } from '../utils/maps'

type Mode = 'eat' | 'cafe' | 'play' | 'any' | 'near'

const MODES: [Mode, typeof Coffee, string, string][] = [
  ['eat', UtensilsCrossed, 'Đi ăn', 'Eat'],
  ['cafe', Coffee, 'Đi cà phê', 'Coffee'],
  ['play', Compass, 'Đi chơi', 'Go out'],
  ['any', Sparkles, 'Đi đâu cũng được', 'Anywhere'],
  ['near', LocateFixed, 'Gần tôi', 'Near me'],
]

export function poolFor(mode: Mode, all: Place[], pos: { lat: number; lng: number } | null): Place[] {
  switch (mode) {
    case 'eat':
      return all.filter((p) => p.category === 'food' || (p.category === 'nightlife' && p.subcategories.includes('street-food')))
    case 'cafe':
      return all.filter((p) => p.category === 'cafe')
    case 'play':
      return all.filter((p) => p.category === 'attraction' || p.category === 'viewpoint' || p.category === 'nightlife')
    case 'near':
      return pos ? all.filter((p) => p.category !== 'stay' && distanceKm(pos, p) <= 5) : []
    default:
      return all.filter((p) => p.category !== 'stay')
  }
}

export default function RandomPage() {
  const t = useT()
  const reduce = useReducedMotion()
  const geo = useGeo()
  const [mode, setMode] = useState<Mode>('any')
  const [rolling, setRolling] = useState(false)
  const [flash, setFlash] = useState<Place | null>(null)
  const [pick, setPick] = useState<Place | null>(null)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const roll = async () => {
    let pos = geo.position
    if (mode === 'near' && !pos) {
      pos = await geo.locate()
      if (!pos) return
    }
    const pool = poolFor(mode, PLACES, pos)
    if (!pool.length) {
      setPick(null)
      setFlash(null)
      return
    }
    const winner = pool[Math.floor(Math.random() * pool.length)]
    if (reduce) {
      setPick(winner)
      return
    }
    setRolling(true)
    setPick(null)
    // Slot-machine style: fast at first, slowing down before landing on the winner.
    let i = 0
    const steps = 14
    const tick = () => {
      i++
      if (i >= steps) {
        setFlash(null)
        setPick(winner)
        setRolling(false)
        return
      }
      setFlash(pool[Math.floor(Math.random() * pool.length)])
      timer.current = window.setTimeout(tick, 50 + i * i * 2.2)
    }
    tick()
  }

  const shown = pick ?? flash
  const emptyNear = mode === 'near' && geo.position && poolFor('near', PLACES, geo.position).length === 0

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Hôm nay đi đâu ở Đà Lạt?" description="Không biết đi đâu? Chọn ngẫu nhiên một quán ăn, quán cà phê hay điểm vui chơi ở Đà Lạt chỉ với một lần bấm." />
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="min-w-0 lg:col-span-5">
          <h1 className="text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95]">{t.pick('Hôm nay đi đâu?', 'Where to today?')}</h1>
          <p className="mt-5 max-w-md text-lg text-muted">{t.pick('Phân vân quá thì để may mắn quyết định. Chọn kiểu bạn muốn rồi bấm nút.', 'Can’t decide? Pick a mood and let luck choose.')}</p>
          <div className="mt-8 flex flex-wrap gap-2" role="radiogroup" aria-label={t.pick('Bạn muốn', 'You want to')}>
            {MODES.map(([m, Icon, vi, en]) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} className="chip" data-active={mode === m} onClick={() => setMode(m)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {t.pick(vi, en)}
              </button>
            ))}
          </div>
          <button type="button" onClick={roll} disabled={rolling || geo.status === 'locating'} className="btn btn-accent mt-8 h-14 px-8 text-lg">
            <motion.span animate={rolling ? { rotate: 360 } : { rotate: 0 }} transition={rolling ? { repeat: Infinity, duration: 0.6, ease: 'linear' } : { duration: 0 }} className="inline-flex">
              <Shuffle className="h-5 w-5" aria-hidden="true" />
            </motion.span>
            {rolling ? t.pick('Đang chọn…', 'Choosing…') : pick ? t.pick('Chọn lại', 'Again') : t.pick('Chọn giúp tôi', 'Pick for me')}
          </button>
          {mode === 'near' && (
            <p className="mt-3 text-sm text-muted">
              {geo.status === 'denied'
                ? t('common.locDenied')
                : geo.status === 'error'
                  ? t('common.locError')
                  : t.pick('Tìm trong bán kính 5 km. Vị trí chỉ dùng trên máy bạn.', 'Within 5 km. Your location stays on your device.')}
            </p>
          )}
          {emptyNear && <p className="mt-3 text-sm text-accent-ink">{t.pick('Không có địa điểm nào trong 5 km quanh bạn. Bạn đang ở Đà Lạt chứ?', 'Nothing within 5 km. Are you in Đà Lạt?')}</p>}
        </div>

        <div className="min-w-0 lg:col-span-6 lg:col-start-7" aria-live="polite" aria-atomic="true">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-surface sm:aspect-[4/3] lg:aspect-[4/5]">
            <AnimatePresence mode="popLayout">
              {shown ? (
                <motion.div
                  key={shown.id + (pick ? '-final' : '')}
                  initial={reduce ? false : { opacity: 0, scale: pick ? 1.06 : 1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: pick ? 0.6 : 0.08, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <PlaceCover place={shown} size="lg" sizes="(min-width: 1024px) 45vw, 100vw" className="h-full w-full" showIllustrativeTag={!!pick} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-24 text-cream md:p-8">
                    <p className="text-sm text-cream/80">{t.lang === 'en' ? CATEGORY_BY_ID[shown.category].en : CATEGORY_BY_ID[shown.category].vi}</p>
                    <p className="font-display text-[clamp(1.75rem,4vw,2.75rem)] leading-tight">{shown.name}</p>
                    {pick && (
                      <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                        <p className="mt-2 line-clamp-2 text-cream/85">{shown.shortDescription}</p>
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-cream/80">
                          {priceLabel(shown, t('common.free')) && <span>{priceLabel(shown, t('common.free'))}</span>}
                          {geo.position && <span>{formatDistance(distanceKm(geo.position, shown), t.lang)}</span>}
                          <OpenBadge place={shown} />
                        </p>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center p-10 text-center">
                  <p className="font-display text-2xl text-muted">{t.pick('Bấm “Chọn giúp tôi” để bắt đầu', 'Press “Pick for me” to start')}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {pick && (
            <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-5 flex flex-wrap gap-2">
              <Link to={placePath(pick)} className="btn btn-primary">{t('common.details')}</Link>
              <a href={directionsUrl(pick)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">{t('common.directions')}</a>
              <FavoriteButton placeId={pick.id} placeName={pick.name} variant="labelled" />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}
