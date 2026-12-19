import { Download, ExternalLink, Link2, Map as MapIcon, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { MapBoundary } from '../features/map/MapBoundary'
import { AnimatePresence, motion } from 'motion/react'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PlaceCover } from '../components/media/PlaceCover'
import { copyText } from '../components/place/PlaceActions'
import { Seo } from '../components/Seo'
import { Sheet } from '../components/ui/Sheet'
import { toast } from '../components/ui/toast'
import { PRESET_PLANS } from '../data/editorial'
import { getPlaceById, PLACES } from '../data/places'
import { alternativesFor, analyzeTrip, buildPlan } from '../features/planner/plan'
import { PlannerForm } from '../features/planner/PlannerForm'
import { decodeTrip, encodeTrip } from '../features/planner/share'
import { Timeline } from '../features/planner/Timeline'
import { DEFAULT_OPTIONS, type Pace, type PlanOptions } from '../features/planner/types'
import { SearchBox } from '../features/search/SearchBox'
import { useT } from '../i18n/useT'
import { useTrip } from '../stores/trip'
import { formatVndFull } from '../utils/format'
import PlaceMap from '../features/map/LazyPlaceMap'
import { track } from '../services/analytics'
import { routeUrl } from '../utils/maps'


export default function PlannerPage() {
  const t = useT()
  const [sp, setSp] = useSearchParams()
  const trip = useTrip((s) => s.trip)
  const setTrip = useTrip((s) => s.setTrip)
  const pinned = useTrip((s) => s.pinned)
  const addPlace = useTrip((s) => s.addPlace)
  const replaceStop = useTrip((s) => s.replaceStop)
  const [opts, setOpts] = useState<PlanOptions>(trip?.options ?? DEFAULT_OPTIONS)
  const [building, setBuilding] = useState(false)
  const [day, setDay] = useState(0)
  const [seed, setSeed] = useState(1)
  const [showMap, setShowMap] = useState(false)
  const [replacing, setReplacing] = useState<string | null>(null)
  const [pdfBusy, setPdfBusy] = useState(false)

  // Presets (?mau=) and pace links (?nhip=) from the home page; shared plans (#chia-se=).
  useEffect(() => {
    const preset = PRESET_PLANS.find((p) => p.id === sp.get('mau'))
    const pace = sp.get('nhip') as Pace | null
    if (preset) setOpts((o) => ({ ...o, days: preset.days, pace: preset.pace, interests: preset.interests, budget: preset.budget }))
    else if (pace) setOpts((o) => ({ ...o, pace }))
    const m = /chia-se=([^&]+)/.exec(window.location.hash)
    if (m) {
      const shared = decodeTrip(m[1])
      if (shared && (!useTrip.getState().trip || window.confirm(t.pick('Mở lịch trình được chia sẻ? Lịch trình hiện tại của bạn sẽ được thay thế.', 'Open the shared plan? It will replace your current plan.')))) {
        setTrip(shared)
        setOpts(shared.options)
        setDay(0)
        toast(t.pick('Đã mở lịch trình được chia sẻ', 'Shared plan opened'))
      }
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const build = (nextSeed = seed) => {
    setBuilding(true)
    // A short pause lets the "arranging" state register before the timeline animates in.
    setTimeout(() => {
      const plan = buildPlan(PLACES, opts, pinned, nextSeed)
      setTrip(plan)
      track('plan_generated', { days: opts.days, people: opts.people, transport: opts.transport, budget: opts.budget, overBudget: analyzeTrip(plan, getPlaceById).overBy > 0 })
      setDay(0)
      setBuilding(false)
      if (sp.get('mau') || sp.get('nhip')) setSp({}, { replace: true })
      document.getElementById('plan-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 450)
  }

  // Recomputed after every edit (reorder, add, swap, remove), so the budget bar is always current.
  const totals = useMemo(() => (trip ? analyzeTrip(trip, getPlaceById) : null), [trip])

  const dayPlaces = trip?.days[day]?.stops.map((s) => getPlaceById(s.placeId)!).filter(Boolean) ?? []
  const replaceUid = replacing
  const replaceIdx = trip && replaceUid ? trip.days[day].stops.findIndex((s) => s.uid === replaceUid) : -1
  const alts = trip && replaceIdx >= 0 ? alternativesFor(PLACES, trip, day, replaceIdx, 5) : []

  const share = async () => {
    if (!trip) return
    const url = `${window.location.origin}${window.location.pathname}#chia-se=${encodeTrip(trip)}`
    if (navigator.share) {
      try {
        await navigator.share({ title: trip.title, url })
        track('share', { what: 'trip', method: 'native' })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    if (await copyText(url)) {
      track('share', { what: 'trip', method: 'copy' })
      toast(t.pick('Đã sao chép đường dẫn lịch trình', 'Plan link copied'))
    }
  }

  const pdf = async () => {
    if (!trip) return
    setPdfBusy(true)
    try {
      const { exportTripPdf } = await import('../features/planner/exportPdf')
      await exportTripPdf(trip)
      track('pdf_export', { days: trip.days.length })
    } catch {
      toast(t.pick('Chưa xuất được PDF, hãy thử lại', 'Could not create the PDF, try again'))
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Lên lịch trình du lịch Đà Lạt" description="Tạo lịch trình Đà Lạt theo số ngày, ngân sách và sở thích từ địa điểm thật. Kéo thả để chỉnh, xem trên bản đồ, xuất PDF và chia sẻ." />
      <header className="max-w-3xl">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1]">{t.pick('Lên lịch trình', 'Plan your trip')}</h1>
        <p className="mt-4 text-lg text-muted">
          {t.pick(
            'Chọn số ngày, ngân sách và sở thích. Hệ thống gom các địa điểm gần nhau trong cùng một buổi, tránh đi vòng ngược và kiểm tra giờ mở cửa khi có dữ liệu.',
            'Choose days, budget and interests. We group nearby places into the same half-day, avoid backtracking and check opening hours when known.',
          )}
        </p>
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <section className="min-w-0 lg:col-span-4" aria-label={t.pick('Tùy chọn', 'Options')}>
          <div className="rounded-[1.5rem] bg-surface p-5 md:p-6 lg:sticky lg:top-28">
            <PlannerForm o={opts} set={(p) => setOpts((o) => ({ ...o, ...p }))} onBuild={() => build()} building={building} />
          </div>
        </section>

        <section id="plan-result" className="min-w-0 scroll-mt-24 lg:col-span-8" aria-live="polite">
          <AnimatePresence mode="wait">
            {building ? (
              <motion.div key="building" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="skeleton h-24 rounded-2xl" style={{ animationDelay: `${i * 80}ms` }} />
                ))}
              </motion.div>
            ) : !trip ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative overflow-hidden rounded-[1.5rem]">
                <PlaceCover place={PLACES.find((p) => p.images.length) ?? PLACES[0]} className="h-80 w-full" showIllustrativeTag={false} sizes="60vw" />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-6 text-cream">
                  <p className="max-w-md font-display text-2xl leading-snug">
                    {t.pick('Lịch trình của bạn sẽ hiện ở đây, chia theo sáng, trưa, chiều và tối.', 'Your plan appears here, split into morning, noon, afternoon and evening.')}
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div key={trip.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-[clamp(1.875rem,3.6vw,2.75rem)] leading-tight">{trip.title}</h2>
                    <p className="mt-1 text-sm text-muted">
                      {trip.options.people} {t.pick('người', 'people')}
                      {trip.options.startDate ? `, ${t.pick('từ', 'from')} ${new Date(trip.options.startDate).toLocaleDateString(t.lang === 'en' ? 'en-GB' : 'vi-VN')}` : ''}.{' '}
                      {t.pick('Tự động lưu trên thiết bị này.', 'Saved on this device automatically.')}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn btn-ghost" onClick={() => { const s = seed + 1; setSeed(s); build(s) }}>
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      {t.pick('Gợi ý khác', 'Shuffle')}
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={pdf} disabled={pdfBusy}>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {pdfBusy ? t.pick('Đang tạo PDF…', 'Creating PDF…') : t.pick('Xuất PDF', 'Export PDF')}
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={share}>
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                      {t.pick('Chia sẻ', 'Share')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      onClick={() => {
                        if (window.confirm(t.pick('Xóa lịch trình hiện tại?', 'Delete this plan?'))) setTrip(null)
                      }}
                      aria-label={t.pick('Xóa lịch trình', 'Delete plan')}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {totals && <BudgetSummary check={totals} people={trip.options.people} budget={trip.options.budget} days={trip.days.length} />}

                <div className="mt-8 flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label={t.pick('Chọn ngày', 'Choose day')}>
                  {trip.days.map((d, i) => (
                    <button
                      key={i}
                      type="button"
                      role="tab"
                      aria-selected={i === day}
                      onClick={() => setDay(i)}
                      className="chip shrink-0"
                      data-active={i === day}
                    >
                      {t.pick(`Ngày ${i + 1}`, `Day ${i + 1}`)}
                      <span className="text-xs opacity-75">{d.stops.length}</span>
                    </button>
                  ))}
                  <button type="button" className="chip ml-auto shrink-0" aria-pressed={showMap} onClick={() => setShowMap((v) => !v)}>
                    <MapIcon className="h-4 w-4" aria-hidden="true" />
                    {t.pick('Bản đồ', 'Map')}
                  </button>
                </div>

                {showMap && dayPlaces.length > 0 && (
                  <div className="mt-5">
                    <div className="h-80 overflow-hidden rounded-[1.25rem] shadow-[0_0_0_1px_var(--line)] md:h-96">
                      <MapBoundary>
                      <Suspense fallback={<div className="skeleton h-full w-full" />}>
                        <PlaceMap places={dayPlaces} route cluster={false} quiet />
                      </Suspense>
                      </MapBoundary>
                    </div>
                    <a href={routeUrl(dayPlaces)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4">
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      {t.pick('Mở cả lộ trình ngày này trong Google Maps (định tuyến thực tế)', 'Open this day’s route in Google Maps (real routing)')}
                    </a>
                  </div>
                )}

                <div className="mt-6">
                  <Timeline dayIdx={day} onReplace={setReplacing} />
                </div>

                <div className="mt-6">
                  <p className="label">{t.pick(`Thêm địa điểm vào ngày ${day + 1}`, `Add a place to day ${day + 1}`)}</p>
                  <SearchBox
                    placeholder={t.pick('Tìm quán, điểm tham quan…', 'Search places…')}
                    onPick={(p) => {
                      const r = addPlace(p.id, day)
                      toast(r === 'added' ? t.pick(`Đã thêm ${p.name}`, `Added ${p.name}`) : t.pick('Địa điểm đã có trong lịch trình', 'Already in your plan'))
                    }}
                    onSubmit={() => undefined}
                  />
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.pick('Kéo biểu tượng ⋮⋮ để đổi thứ tự, hoặc dùng menu “…” để di chuyển bằng nút bấm.', 'Drag the handle to reorder, or use the “…” menu.')}
                  </p>
                </div>

                <p className="mt-8 rounded-2xl bg-surface p-4 text-sm text-muted">
                  {t.pick(
                    'Thời gian di chuyển là ước tính từ khoảng cách đường chim bay và tốc độ trung bình trên đường đèo dốc, không phải dữ liệu định tuyến. Dùng liên kết Google Maps để xem lộ trình thực tế. Chi phí có dấu ~ là ước tính theo loại hình khi chưa có giá từ nguồn.',
                    'Travel times are estimates from straight-line distance and average hill-road speeds, not routing data. Use the Google Maps link for real routes. Costs marked ~ are category estimates.',
                  )}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      <Sheet open={!!replacing} onClose={() => setReplacing(null)} title={t.pick('Đổi sang địa điểm khác', 'Swap this stop')} variant="dialog">
        {alts.length === 0 ? (
          <p className="text-muted">{t.pick('Chưa có gợi ý cùng loại ở gần.', 'No similar places nearby.')}</p>
        ) : (
          <ul className="divide-y divide-line">
            {alts.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 py-3 text-left hover:text-pine dark:hover:text-sage"
                  onClick={() => {
                    replaceStop(day, replacing!, p.id)
                    setReplacing(null)
                    toast(t.pick(`Đã đổi sang ${p.name}`, `Swapped to ${p.name}`))
                  }}
                >
                  <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                    <PlaceCover place={p} size="sm" sizes="48px" className="h-full w-full" showIllustrativeTag={false} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium">{p.name}</span>
                    <span className="block truncate text-sm text-muted">{p.address}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Link to="/kham-pha" className="mt-4 inline-block text-sm underline underline-offset-4">
          {t.pick('Tìm thêm ở trang Khám phá', 'Find more in Explore')}
        </Link>
      </Sheet>
    </div>
  )
}

function BudgetSummary({ check, people, budget, days }: { check: ReturnType<typeof analyzeTrip>; people: number; budget: number; days: number }) {
  const t = useT()
  const over = check.overBy > 0
  const pct = Math.min(100, Math.round(check.used * 100))
  const overDays = check.days.map((d, i) => ({ d, i })).filter(({ d }) => d.overBy > 0)
  return (
    <section className="mt-6 rounded-[1.25rem] bg-forest p-5 text-cream" aria-label={t.pick('Ngân sách', 'Budget')}>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-sage">{t.pick('Mỗi người', 'Per person')}</dt>
          <dd className="font-display text-2xl tabular-nums" data-testid="cost-per-person">{formatVndFull(check.cost)}</dd>
        </div>
        <div>
          <dt className="text-sm text-sage">{t.pick(`Cả nhóm ${people} người`, `Group of ${people}`)}</dt>
          <dd className="font-display text-2xl tabular-nums">{formatVndFull(check.group)}</dd>
        </div>
        <div>
          <dt className="text-sm text-sage">{over ? t.pick('Vượt ngân sách', 'Over budget') : t.pick('Còn lại mỗi người', 'Left per person')}</dt>
          <dd className={`font-display text-2xl tabular-nums ${over ? 'text-terracotta' : ''}`} data-testid="budget-remaining">
            {formatVndFull(Math.abs(check.remaining))}
          </dd>
        </div>
      </dl>
      <div className="mt-4">
        <div
          className="h-2.5 overflow-hidden rounded-full bg-cream/15"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={t.pick('Mức dùng ngân sách', 'Budget used')}
        >
          <div className={`h-full rounded-full transition-[width] duration-500 ${over ? 'bg-terracotta' : 'bg-sage'}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-sm text-cream/80">
          {t.pick(
            `Đã dùng ${Math.round(check.used * 100)}% ngân sách ${formatVndFull(budget)}/người/ngày × ${days} ngày. Ăn uống và vé, chưa gồm lưu trú, xe.`,
            `${Math.round(check.used * 100)}% of ${formatVndFull(budget)} per person per day × ${days}. Food and tickets; excludes lodging and transport.`,
          )}
          {check.unknown > 0 && t.pick(` ${check.unknown} mục là ước tính.`, ` ${check.unknown} items are estimates.`)}
        </p>
      </div>
      {overDays.length > 0 && (
        <p className="mt-3 rounded-xl bg-terracotta/20 px-3 py-2 text-sm" role="alert" data-testid="budget-warning">
          {overDays
            .map(({ d, i }) =>
              t.pick(`Ngày ${i + 1} vượt ${formatVndFull(d.overBy)}/người.`, `Day ${i + 1} is ${formatVndFull(d.overBy)} per person over.`),
            )
            .join(' ')}{' '}
          {t.pick(
            'Các điểm bạn ghim được giữ nguyên; hãy đổi hoặc bỏ bớt một điểm, hoặc tăng ngân sách.',
            'Your pinned places are kept; swap or remove a stop, or raise the budget.',
          )}
        </p>
      )}
    </section>
  )
}
