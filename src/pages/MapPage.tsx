import { ExternalLink, List, LocateFixed, Map as MapIcon } from 'lucide-react'
import { MapBoundary } from '../features/map/MapBoundary'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PlaceCard } from '../components/place/PlaceCard'
import { Seo } from '../components/Seo'
import { CATEGORIES } from '../data/categories'
import { PLACES } from '../data/places'
import { searchPlaces } from '../features/search/search'
import { SearchBox } from '../features/search/SearchBox'
import { useT } from '../i18n/useT'
import { useLocation as useGeo } from '../stores/location'
import type { Category } from '../types/place'
import { distanceKm, formatDistance } from '../utils/geo'
import { directionsUrl } from '../utils/maps'

const PlaceMap = lazy(() => import('../features/map/PlaceMap'))
const RADII = [1, 3, 5, 10]

export default function MapPage() {
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const geo = useGeo()
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(sp.get('chon'))
  const [mobileList, setMobileList] = useState(false)
  const cats = (sp.get('danh-muc')?.split(',').filter(Boolean) ?? []) as Category[]
  const radius = Number(sp.get('ban-kinh')) || null

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp)
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
    setSp(next, { replace: true })
  }
  const toggleCat = (c: Category) => {
    const next = cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c]
    update({ 'danh-muc': next.join(',') || null })
  }

  const places = useMemo(() => {
    let list = q.trim() ? searchPlaces(q, 500) : PLACES
    if (cats.length) list = list.filter((p) => cats.includes(p.category))
    if (radius && geo.position) {
      const pos = geo.position
      list = list.filter((p) => distanceKm(pos, p) <= radius).sort((a, b) => distanceKm(pos, a) - distanceKm(pos, b))
    }
    return list
  }, [q, cats, radius, geo.position])

  const onRadius = async (km: number) => {
    if (!geo.position && !(await geo.locate())) return
    update({ 'ban-kinh': radius === km ? null : String(km) })
  }

  return (
    <div className="pt-16 md:pt-[4.5rem]">
      <Seo title="Bản đồ du lịch Đà Lạt" description={`Bản đồ tương tác ${PLACES.length} địa điểm ở Đà Lạt: quán ăn, cà phê, săn mây, lưu trú. Tìm quanh vị trí của bạn và chỉ đường bằng Google Maps.`} />
      <h1 className="sr-only">{t.pick('Bản đồ khám phá Đà Lạt', 'Map of Đà Lạt')}</h1>
      <div className="relative grid grid-rows-[minmax(0,1fr)] h-[calc(100svh-4rem-4rem)] lg:h-[calc(100svh-4.5rem)] lg:grid-cols-[26rem_1fr]">
        {/* Side panel */}
        <div className={`absolute inset-0 z-20 flex min-h-0 flex-col bg-bg lg:static lg:z-auto lg:border-r lg:border-line ${mobileList ? '' : 'pointer-events-none invisible lg:pointer-events-auto lg:visible'}`}>
          <div className="space-y-3 border-b border-line p-4">
            <SearchBox value={q} onChange={setQ} onSubmit={setQ} onPick={(p) => { setSelected(p.id); setMobileList(false) }} placeholder={t.pick('Tìm trên bản đồ…', 'Search the map…')} />
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.pick('Lọc theo loại', 'Filter by type')}>
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" className="chip" aria-pressed={cats.includes(c.id)} onClick={() => toggleCat(c.id)}>
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} aria-hidden="true" />
                  {t.lang === 'en' ? c.en : c.vi}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="chip" onClick={() => geo.locate()} disabled={geo.status === 'locating'}>
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                {geo.status === 'locating' ? t('common.locating') : t('common.locate')}
              </button>
              {RADII.map((km) => (
                <button key={km} type="button" className="chip" aria-pressed={radius === km} onClick={() => onRadius(km)}>
                  {km} km
                </button>
              ))}
            </div>
            {geo.status === 'denied' && <p className="text-sm text-accent-ink">{t('common.locDenied')}</p>}
            {geo.status === 'error' && <p className="text-sm text-accent-ink">{t('common.locError')}</p>}
            <p className="text-sm text-muted" aria-live="polite">
              <span className="font-semibold text-ink">{places.length}</span> {t.pick('địa điểm', 'places')}
              {radius && geo.position ? t.pick(` trong bán kính ${radius} km`, ` within ${radius} km`) : ''}
            </p>
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto px-4 pb-24 lg:pb-4">
            {places.slice(0, 80).map((p) => (
              <li key={p.id} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSelected(p.id)
                    setMobileList(false)
                  }}
                  onMouseEnter={() => setHovered(p.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(p.id)}
                  className="absolute inset-0 z-10"
                  aria-label={t.pick(`Xem ${p.name} trên bản đồ`, `Show ${p.name} on the map`)}
                />
                <PlaceCard place={p} variant="row" />
                {geo.position && (
                  <span className="pointer-events-none absolute bottom-4 right-0 z-20 text-xs text-muted">{formatDistance(distanceKm(geo.position, p), t.lang)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Map */}
        <div className="relative z-10 h-full min-h-0">
          <MapBoundary>
          <Suspense fallback={<div className="skeleton h-full w-full" />}>
            <PlaceMap places={places} hoveredId={hovered} selectedId={selected} onSelect={setSelected} user={geo.position} radiusKm={radius} />
          </Suspense>
          </MapBoundary>
          {selected && (() => {
            const p = PLACES.find((x) => x.id === selected)
            return p ? (
              <a href={directionsUrl(p)} target="_blank" rel="noopener noreferrer" className="btn btn-primary absolute right-3 top-3 z-[500] shadow-lg">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {t.pick(`Chỉ đường tới ${p.name}`, `Directions to ${p.name}`)}
              </a>
            ) : null
          })()}
        </div>

        <button
          type="button"
          onClick={() => setMobileList((v) => !v)}
          className="btn btn-primary absolute bottom-5 left-1/2 z-30 -translate-x-1/2 shadow-xl lg:hidden"
        >
          {mobileList ? <MapIcon className="h-4 w-4" aria-hidden="true" /> : <List className="h-4 w-4" aria-hidden="true" />}
          {mobileList ? t.pick('Xem bản đồ', 'Show map') : t.pick(`Danh sách (${places.length})`, `List (${places.length})`)}
        </button>
      </div>
    </div>
  )
}
