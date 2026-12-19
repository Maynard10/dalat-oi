import { LayoutGrid, List, Map as MapIcon, SlidersHorizontal } from 'lucide-react'
import { MapBoundary } from '../features/map/MapBoundary'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PlaceCard } from '../components/place/PlaceCard'
import { Seo } from '../components/Seo'
import { Sheet } from '../components/ui/Sheet'
import { CATEGORY_BY_ID } from '../data/categories'
import { PLACES } from '../data/places'
import { searchDetailed } from '../features/search/search'
import { activeCount, applyFilters, parseFilters, toParams, type Filters, type SortKey, type ViewMode } from '../features/explore/filters'
import { FilterPanel } from '../features/explore/FilterPanel'
import { SearchBox } from '../features/search/SearchBox'
import { useT } from '../i18n/useT'
import PlaceMap from '../features/map/LazyPlaceMap'
import { track } from '../services/analytics'
import { useLocation as useGeo } from '../stores/location'


const PAGE = 24

export default function ExplorePage() {
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const f = useMemo(() => parseFilters(sp), [sp])
  const user = useGeo((s) => s.position)
  const locate = useGeo((s) => s.locate)
  const [sheet, setSheet] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [limit, setLimit] = useState(PAGE)
  const reduce = useReducedMotion()

  const set = (patch: Partial<Filters>) => {
    setLimit(PAGE)
    setSp(toParams({ ...f, ...patch }), { replace: true, preventScrollReset: true })
  }
  const results = useMemo(() => applyFilters(PLACES, f, user), [f, user])
  // Close-but-not-exact matches are shown apart from the results, never mixed into them.
  const related = useMemo(() => {
    if (!f.q.trim()) return []
    const shown = new Set(results.map((p) => p.id))
    return searchDetailed(f.q, 12).related.filter((p) => !shown.has(p.id)).slice(0, 6)
  }, [f.q, results])
  const approximate = useMemo(() => !!f.q.trim() && searchDetailed(f.q, 1).exact.length === 0, [f.q])
  const n = activeCount(f)

  // One event per settled query (not per keystroke).
  useEffect(() => {
    const q = f.q.trim()
    if (!q) return
    const id = setTimeout(() => track('search', { query: q, results: results.length }), 1200)
    return () => clearTimeout(id)
  }, [f.q, results.length])

  const singleCat = f.cats.length === 1 ? CATEGORY_BY_ID[f.cats[0]] : null
  const heading = singleCat ? (t.lang === 'en' ? singleCat.en : singleCat.vi) : t.pick('Khám phá Đà Lạt', 'Explore Đà Lạt')

  const onSort = async (v: SortKey) => {
    if (v === 'near' && !user) await locate()
    set({ sort: v })
  }

  const modes: [ViewMode, typeof List, string][] = [
    ['grid', LayoutGrid, t.pick('Lưới', 'Grid')],
    ['list', List, t.pick('Danh sách', 'List')],
    ['map', MapIcon, t.pick('Bản đồ', 'Map')],
  ]

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo
        title={singleCat ? `${heading} ở Đà Lạt` : 'Khám phá địa điểm Đà Lạt'}
        description={`Tìm ${singleCat ? heading.toLowerCase() : 'địa điểm'} ở Đà Lạt theo khu vực, giá, giờ mở cửa và khoảng cách. ${PLACES.length} địa điểm có địa chỉ và nguồn tham khảo.`}
      />
      <header className="grid gap-6 md:grid-cols-12 md:items-end">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1] md:col-span-6">{heading}</h1>
        <div className="min-w-0 md:col-span-6">
          <SearchBox
            value={f.q}
            onChange={(q) => set({ q })}
            onSubmit={(q) => set({ q })}
            placeholder={t.pick('Tên quán, món ăn, khu vực… (gõ không dấu cũng được)', 'Name, dish, area…')}
          />
        </div>
      </header>

      {approximate && results.length > 0 && (
        <p className="mt-6 rounded-xl bg-surface px-4 py-3 text-sm text-muted" role="status">
          {t.pick(`Không có nơi nào khớp chính xác “${f.q}”. Dưới đây là kết quả gần đúng.`, `Nothing matches “${f.q}” exactly. Showing close matches.`)}
        </p>
      )}

      <div className="sticky top-16 z-30 -mx-5 mt-8 flex flex-wrap items-center gap-3 border-b border-line bg-bg/95 px-5 py-3 backdrop-blur md:top-[4.5rem] md:mx-0 md:px-0">
        <button type="button" className="btn btn-ghost lg:hidden" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          {t.pick('Bộ lọc', 'Filters')}
          {n > 0 && <span className="rounded-full bg-forest px-2 text-xs leading-5 text-cream dark:bg-sage dark:text-forest">{n}</span>}
        </button>
        <p className="text-sm text-muted" aria-live="polite">
          <span className="font-semibold text-ink tabular-nums">{results.length}</span> {t('common.results')}
        </p>
        {n > 0 && (
          <button type="button" className="text-sm font-medium underline underline-offset-4" onClick={() => setSp(toParams({ ...parseFilters(new URLSearchParams()), q: f.q, mode: f.mode, sort: f.sort }), { replace: true })}>
            {t('common.clearFilters')}
          </button>
        )}
        <div className="flex w-full min-w-0 items-center gap-2 sm:ml-auto sm:w-auto">
          <label className="sr-only" htmlFor="sort">
            {t.pick('Sắp xếp', 'Sort')}
          </label>
          <select id="sort" value={f.sort} onChange={(e) => onSort(e.target.value as SortKey)} className="field h-11 min-h-0 w-auto min-w-0 flex-1 py-0 pr-8 text-sm sm:max-w-[16rem] sm:flex-none">
            <option value="featured">{t.pick('Gợi ý nổi bật', 'Recommended')}</option>
            <option value="near">{t.pick('Gần tôi nhất', 'Nearest to me')}</option>
            <option value="price-asc">{t.pick('Giá thấp đến cao', 'Price: low to high')}</option>
            <option value="price-desc">{t.pick('Giá cao đến thấp', 'Price: high to low')}</option>
            <option value="rating" disabled>
              {t.pick('Đánh giá cao nhất (chưa có dữ liệu)', 'Top rated (no data yet)')}
            </option>
          </select>
          <div className="flex shrink-0 rounded-full p-1 shadow-[inset_0_0_0_1px_var(--line)]" role="group" aria-label={t.pick('Kiểu hiển thị', 'View')}>
            {modes.map(([m, Icon, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => set({ mode: m })}
                aria-pressed={f.mode === m}
                aria-label={label}
                title={label}
                className={`inline-flex h-9 w-10 items-center justify-center rounded-full transition-colors ${f.mode === m ? 'bg-forest text-cream dark:bg-sage dark:text-forest' : 'text-muted hover:text-ink'}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block" aria-label={t.pick('Bộ lọc', 'Filters')}>
          <div className="sticky top-40 max-h-[calc(100vh-11rem)] overflow-y-auto pb-8 pr-2">
            <FilterPanel f={f} set={set} />
          </div>
        </aside>

        <section className="min-w-0 lg:col-span-9" aria-labelledby="results-title">
          <h2 id="results-title" className="sr-only">{t.pick('Kết quả', 'Results')}</h2>
          {results.length === 0 ? (
            <div className="rounded-[1.5rem] bg-surface px-6 py-16 text-center">
              <p className="font-display text-3xl">{t.pick('Chưa có nơi nào khớp', 'Nothing matches yet')}</p>
              <p className="mx-auto mt-3 max-w-md text-muted">
                {t.pick('Bỏ bớt một vài bộ lọc hoặc thử từ khóa ngắn hơn, không dấu cũng được.', 'Remove a filter or try a shorter word.')}
              </p>
              <button type="button" className="btn btn-primary mt-6" onClick={() => setSp(new URLSearchParams(), { replace: true })}>
                {t('common.clearFilters')}
              </button>
            </div>
          ) : f.mode === 'map' ? (
            <div className="grid gap-6 xl:grid-cols-5">
              <div className="order-1 h-[60svh] overflow-hidden rounded-[1.25rem] shadow-[0_0_0_1px_var(--line)] xl:order-2 xl:col-span-3 xl:h-[calc(100vh-12rem)] xl:sticky xl:top-40">
                <MapBoundary>
                <Suspense fallback={<div className="skeleton h-full w-full" />}>
                  <PlaceMap places={results} hoveredId={hovered} user={user} radiusKm={f.maxKm} />
                </Suspense>
                </MapBoundary>
              </div>
              <div className="order-2 xl:order-1 xl:col-span-2">
                {results.slice(0, limit).map((p) => (
                  <PlaceCard key={p.id} place={p} variant="row" onHover={setHovered} />
                ))}
              </div>
            </div>
          ) : (
            <motion.ul
              layout={!reduce}
              className={f.mode === 'list' ? 'divide-y-0' : 'grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3'}
            >
              <AnimatePresence initial={false}>
                {results.slice(0, limit).map((p, i) => (
                  <motion.li
                    key={p.id}
                    layout={!reduce ? 'position' : false}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.35, delay: Math.min(i, 8) * 0.03 }}
                  >
                    <PlaceCard place={p} variant={f.mode === 'list' ? 'row' : 'grid'} priority={i < 3} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
          {related.length > 0 && results.length > 0 && (
            <aside className="mt-14 border-t border-line pt-8" aria-labelledby="related-title" data-testid="related-results">
              <h2 id="related-title" className="font-display text-2xl">{t.pick('Gợi ý liên quan', 'Related suggestions')}</h2>
              <p className="mt-1 text-sm text-muted">{t.pick('Không khớp hoàn toàn với từ khóa, nhưng có thể bạn quan tâm.', 'Not an exact match, but possibly relevant.')}</p>
              <div className="mt-4">
                {related.map((p) => (
                  <PlaceCard key={p.id} place={p} variant="row" />
                ))}
              </div>
            </aside>
          )}
          {results.length > limit && (
            <div className="mt-12 text-center">
              <button type="button" className="btn btn-ghost" onClick={() => setLimit((l) => l + PAGE)}>
                {t.pick(`Xem thêm (${results.length - limit} nơi)`, `Show more (${results.length - limit})`)}
              </button>
            </div>
          )}
        </section>
      </div>

      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title={t.pick('Bộ lọc', 'Filters')}
        footer={
          <div className="flex gap-3">
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setSp(new URLSearchParams(f.q ? { q: f.q } : {}), { replace: true })}>
              {t('common.clearFilters')}
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={() => setSheet(false)}>
              {t.pick(`Xem ${results.length} kết quả`, `Show ${results.length} results`)}
            </button>
          </div>
        }
      >
        <FilterPanel f={f} set={set} />
      </Sheet>
    </div>
  )
}
