import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, Car, GripVertical, MoreHorizontal, Repeat, Trash2 } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PlaceCover } from '../../components/media/PlaceCover'
import { placePath } from '../../components/place/PlaceCard'
import { getPlaceById } from '../../data/places'
import { useT } from '../../i18n/useT'
import { useTrip } from '../../stores/trip'
import { formatVnd } from '../../utils/format'
import { hoursLabel } from '../../utils/hours'
import { analyzeTrip, formatClock, maxLegKm } from './plan'
import type { StopKind, TripStop } from './types'

export const KIND_LABEL: Record<StopKind, [string, string]> = {
  breakfast: ['Ăn sáng', 'Breakfast'],
  sight: ['Tham quan', 'Sightseeing'],
  lunch: ['Ăn trưa', 'Lunch'],
  coffee: ['Cà phê', 'Coffee'],
  snack: ['Ăn vặt, tráng miệng', 'Snack & dessert'],
  dinner: ['Ăn tối', 'Dinner'],
  night: ['Về đêm', 'Night'],
  clouds: ['Săn mây', 'Cloud hunting'],
  custom: ['Tự thêm', 'Added'],
}

interface ItemProps {
  stop: TripStop
  index: number
  count: number
  dayIdx: number
  days: number
  onReplace: (uid: string) => void
  flags: { longLeg: boolean; closed: boolean; mealMismatch: boolean }
  people: number
  legMax: number
}

const UNIT_VI: Record<string, string> = { pot: 'nồi', room: 'phòng', group: 'nhóm', vehicle: 'xe' }

function StopItem({ stop, index, count, dayIdx, days, onReplace, flags, people, legMax }: ItemProps) {
  const t = useT()
  const p = getPlaceById(stop.placeId)
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.uid })
  const removeStop = useTrip((s) => s.removeStop)
  const moveStop = useTrip((s) => s.moveStop)
  const moveToDay = useTrip((s) => s.moveToDay)
  const [menu, setMenu] = useState(false)
  if (!p) return null
  const shared = p.priceUnit && UNIT_VI[p.priceUnit] && stop.costKnown && people > 1
  const [kvi, ken] = KIND_LABEL[stop.kind]

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`relative ${isDragging ? 'z-20' : ''}`}>
      {stop.travelMin != null && index > 0 && (
        <p className="flex items-center gap-2 py-2 pl-[4.75rem] text-xs text-muted">
          <Car className="h-3.5 w-3.5" aria-hidden="true" />~{stop.travelMin} {t('common.minutes')}
          {stop.travelKm != null && ` · ${t.pick('khoảng', 'about')} ${stop.travelKm.toFixed(1).replace('.', t.lang === 'en' ? '.' : ',')} km`}{' '}
          {t.pick('(ước tính đường chim bay, chưa phải định tuyến thật)', '(straight-line estimate, not real routing)')}
        </p>
      )}
      <div className={`flex gap-3 rounded-2xl bg-raised p-3 shadow-[0_0_0_1px_var(--line)] transition-shadow ${isDragging ? 'shadow-xl' : ''}`}>
        <div className="flex w-14 shrink-0 flex-col items-center pt-1">
          <span className="font-display text-lg leading-none tabular-nums">{formatClock(stop.start)}</span>
          <button
            type="button"
            className="mt-2 inline-flex h-10 w-10 cursor-grab touch-none items-center justify-center rounded-full text-muted hover:bg-surface active:cursor-grabbing"
            aria-label={t.pick(`Kéo để đổi thứ tự: ${p.name}`, `Drag to reorder: ${p.name}`)}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-5 w-5" />
          </button>
        </div>
        <Link to={placePath(p)} className="hidden h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:block" tabIndex={-1} aria-hidden="true">
          <PlaceCover place={p} sizes="96px" size="sm" className="h-full w-full" showIllustrativeTag={false} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-pine dark:text-sage">{t.pick(kvi, ken)}</p>
          <Link to={placePath(p)} className="block font-display text-xl leading-tight hover:underline hover:decoration-1 hover:underline-offset-4">
            {p.name}
          </Link>
          <p className="mt-1 text-sm text-muted">
            {stop.duration} {t('common.minutes')}, {stop.costKnown ? '' : '~'}
            {formatVnd(stop.cost)}/{t.pick('người', 'person')}
            {!stop.costKnown && <span className="ml-1 text-xs">({t.pick('ước tính', 'estimate')})</span>}
            {shared && stop.groupCost != null && (
              <span className="block text-xs">
                {t.pick(`Giá theo ${UNIT_VI[p.priceUnit!]}, cả nhóm ${people} người khoảng ${formatVnd(stop.groupCost)}`, `Priced per ${p.priceUnit}, about ${formatVnd(stop.groupCost)} for ${people}`)}
              </span>
            )}
            {stop.pinned && <span className="block text-xs">{t.pick('Bạn đã ghim, luôn được giữ lại', 'Pinned by you, always kept')}</span>}
          </p>
          {flags.closed && (
            <p className="mt-1 text-xs text-accent-ink">
              {t.pick(`Có thể đóng cửa vào giờ này (giờ mở: ${hoursLabel(p, '')})`, `May be closed at this time (${hoursLabel(p, '')})`)}
            </p>
          )}
          {flags.longLeg && (
            <p className="mt-1 text-xs text-accent-ink">
              {t.pick(`Chặng này xa hơn giới hạn ${String(legMax).replace('.', ',')} km của phương tiện đã chọn`, `This leg is longer than the ${legMax} km limit for your transport`)}
            </p>
          )}
          {flags.mealMismatch && (
            <p className="mt-1 text-xs text-accent-ink">{t.pick('Nơi này không phục vụ bữa chính này', 'This place does not serve this meal')}</p>
          )}
        </div>
        <div className="relative flex shrink-0 flex-col items-end">
          <button type="button" onClick={() => setMenu((v) => !v)} className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface" aria-expanded={menu} aria-label={t.pick(`Tùy chọn cho ${p.name}`, `Options for ${p.name}`)}>
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {menu && (
            <div className="absolute right-0 top-11 z-30 w-56 rounded-2xl bg-raised p-1.5 text-sm shadow-[0_18px_40px_-12px_rgb(0_0_0/0.35),0_0_0_1px_var(--line)]" onMouseLeave={() => setMenu(false)}>
              <button type="button" disabled={index === 0} onClick={() => { moveStop(dayIdx, index, index - 1); setMenu(false) }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-surface disabled:opacity-40">
                <ArrowUp className="h-4 w-4" aria-hidden="true" />{t.pick('Lên trước', 'Move up')}
              </button>
              <button type="button" disabled={index === count - 1} onClick={() => { moveStop(dayIdx, index, index + 1); setMenu(false) }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-surface disabled:opacity-40">
                <ArrowDown className="h-4 w-4" aria-hidden="true" />{t.pick('Xuống sau', 'Move down')}
              </button>
              <button type="button" onClick={() => { onReplace(stop.uid); setMenu(false) }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-surface">
                <Repeat className="h-4 w-4" aria-hidden="true" />{t.pick('Đổi địa điểm khác', 'Swap for another')}
              </button>
              {days > 1 &&
                Array.from({ length: days }, (_, d) => d)
                  .filter((d) => d !== dayIdx)
                  .map((d) => (
                    <button key={d} type="button" onClick={() => { moveToDay(dayIdx, stop.uid, d); setMenu(false) }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-surface">
                      <span className="inline-block w-4 text-center text-xs">{d + 1}</span>{t.pick(`Chuyển sang ngày ${d + 1}`, `Move to day ${d + 1}`)}
                    </button>
                  ))}
              <button type="button" onClick={() => { removeStop(dayIdx, stop.uid); setMenu(false) }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-accent-ink hover:bg-surface">
                <Trash2 className="h-4 w-4" aria-hidden="true" />{t.pick('Xóa khỏi lịch trình', 'Remove')}
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export function Timeline({ dayIdx, onReplace }: { dayIdx: number; onReplace: (uid: string) => void }) {
  const t = useT()
  const trip = useTrip((s) => s.trip)
  const moveStop = useTrip((s) => s.moveStop)
  const reduce = useReducedMotion()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  if (!trip) return null
  const day = trip.days[dayIdx]
  if (!day) return null
  const check = analyzeTrip(trip, getPlaceById).days[dayIdx]
  const legMax = maxLegKm(trip.options)

  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    const from = day.stops.findIndex((s) => s.uid === e.active.id)
    const to = day.stops.findIndex((s) => s.uid === e.over!.id)
    if (from >= 0 && to >= 0) moveStop(dayIdx, from, to)
  }

  if (!day.stops.length)
    return <p className="rounded-2xl bg-surface p-6 text-muted">{t.pick('Ngày này chưa có điểm nào. Thêm địa điểm ở ô bên dưới.', 'No stops yet. Add a place below.')}</p>

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={day.stops.map((s) => s.uid)} strategy={verticalListSortingStrategy}>
        <motion.ol
          key={`${trip.id}-${dayIdx}`}
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } }}
          aria-label={t.pick(`Lịch trình ngày ${dayIdx + 1}`, `Day ${dayIdx + 1} plan`)}
        >
          {day.stops.map((s, i) => (
            <motion.div key={s.uid} variants={{ hidden: { opacity: 0, x: -14 }, show: { opacity: 1, x: 0 } }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              <StopItem
                stop={s}
                index={i}
                count={day.stops.length}
                dayIdx={dayIdx}
                days={trip.days.length}
                onReplace={onReplace}
                people={trip.options.people}
                legMax={legMax}
                flags={{ longLeg: check.longLegs.includes(s.uid), closed: check.closed.includes(s.uid), mealMismatch: check.mealMismatch.includes(s.uid) }}
              />
            </motion.div>
          ))}
        </motion.ol>
      </SortableContext>
    </DndContext>
  )
}
