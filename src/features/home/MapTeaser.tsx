import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { MapBoundary } from '../map/MapBoundary'
import { Link } from 'react-router'
import { Reveal } from '../../components/ui/Reveal'
import { CATEGORIES } from '../../data/categories'
import { PLACES } from '../../data/places'
import { useT } from '../../i18n/useT'

const PlaceMap = lazy(() => import('../map/PlaceMap'))

/** Loads Leaflet only when the section scrolls near the viewport. */
export function MapTeaser() {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setShow(true), { rootMargin: '400px' })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return (
    <section className="container-page pt-28 md:pt-36" aria-labelledby="map-title">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-4">
          <h2 id="map-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">
            {t.pick('Bản đồ khám phá Đà Lạt', 'Map of Đà Lạt')}
          </h2>
          <p className="mt-4 text-muted">
            {t.pick(
              `${PLACES.length} địa điểm trên một bản đồ. Lọc theo loại, tìm quanh vị trí của bạn và mở chỉ đường chỉ với một chạm.`,
              `${PLACES.length} places on one map. Filter by type, search around you and get directions in one tap.`,
            )}
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.id} className="inline-flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                {t.lang === 'en' ? c.en : c.vi}
              </li>
            ))}
          </ul>
          <Link to="/ban-do" className="btn btn-primary mt-8">
            {t.pick('Mở bản đồ', 'Open the map')}
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-8">
          <div ref={ref} className="relative h-[26rem] overflow-hidden rounded-[1.5rem] bg-surface shadow-[0_0_0_1px_var(--line)] md:h-[34rem]">
            {show && (
              <MapBoundary>
              <Suspense fallback={<div className="skeleton h-full w-full" />}>
                <PlaceMap places={PLACES} quiet />
              </Suspense>
              </MapBoundary>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
