import { Sparkles } from 'lucide-react'
import { AREAS } from '../../data/categories'
import { getPlaceById } from '../../data/places'
import { useT } from '../../i18n/useT'
import { useTrip } from '../../stores/trip'
import type { Area } from '../../types/place'
import type { TravelMode } from '../../utils/geo'
import { formatVndFull } from '../../utils/format'
import { DEFAULT_MAX_LEG_KM } from './plan'
import type { Interest, Pace, PlanOptions } from './types'

const LEG_CHOICES: Record<TravelMode, number[]> = { walk: [0.8, 1.2, 2], motorbike: [10, 20, 30], car: [15, 25, 40] }

export const INTERESTS: [Interest, string, string][] = [
  ['food', 'Ăn uống', 'Food'],
  ['photo', 'Chụp ảnh', 'Photos'],
  ['nature', 'Thiên nhiên', 'Nature'],
  ['coffee', 'Cà phê', 'Coffee'],
  ['relax', 'Nghỉ dưỡng', 'Relaxing'],
  ['explore', 'Khám phá', 'Exploring'],
  ['clouds', 'Săn mây', 'Cloud hunting'],
  ['night', 'Vui chơi về đêm', 'Nightlife'],
]

export function PlannerForm({ o, set, onBuild, building }: { o: PlanOptions; set: (p: Partial<PlanOptions>) => void; onBuild: () => void; building: boolean }) {
  const t = useT()
  const pinned = useTrip((s) => s.pinned)
  const togglePin = useTrip((s) => s.togglePin)
  const L = (vi: string, en: string) => t.pick(vi, en)

  return (
    <form
      className="space-y-7"
      onSubmit={(e) => {
        e.preventDefault()
        onBuild()
      }}
    >
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="days">{L('Số ngày', 'Days')}</label>
          <select id="days" className="field" value={o.days} onChange={(e) => set({ days: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>{d} {L('ngày', d > 1 ? 'days' : 'day')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="start">{L('Ngày bắt đầu', 'Start date')}</label>
          <input id="start" type="date" className="field" value={o.startDate ?? ''} onChange={(e) => set({ startDate: e.target.value || null })} />
        </div>
        <div>
          <label className="label" htmlFor="people">{L('Số người', 'People')}</label>
          <input id="people" type="number" inputMode="numeric" min={1} max={30} className="field" value={o.people} onChange={(e) => set({ people: Math.max(1, Math.min(30, Number(e.target.value) || 1)) })} />
        </div>
        <div>
          <label className="label" htmlFor="transport">{L('Phương tiện', 'Transport')}</label>
          <select id="transport" className="field" value={o.transport} onChange={(e) => set({ transport: e.target.value as TravelMode, maxLegKm: undefined })}>
            <option value="motorbike">{L('Xe máy', 'Motorbike')}</option>
            <option value="car">{L('Ô tô / taxi', 'Car / taxi')}</option>
            <option value="walk">{L('Đi bộ (gom quanh trung tâm)', 'Walking (central only)')}</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="maxleg">{L('Mỗi chặng tối đa', 'Longest leg')}</label>
          <select
            id="maxleg"
            className="field"
            value={o.maxLegKm ?? DEFAULT_MAX_LEG_KM[o.transport]}
            onChange={(e) => set({ maxLegKm: Number(e.target.value) })}
          >
            {LEG_CHOICES[o.transport].map((km) => (
              <option key={km} value={km}>
                {String(km).replace('.', t.lang === 'en' ? '.' : ',')} km{km === DEFAULT_MAX_LEG_KM[o.transport] ? L(' (mặc định)', ' (default)') : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor="budget">
          {L('Ngân sách ăn uống & vé mỗi người/ngày', 'Food & tickets budget per person/day')}: <span className="font-semibold tabular-nums">{formatVndFull(o.budget)}</span>
        </label>
        <input id="budget" type="range" min={150000} max={2000000} step={50000} value={o.budget} onChange={(e) => set({ budget: Number(e.target.value) })} className="w-full accent-[var(--brand)]" />
        <p className="mt-1 text-xs text-muted">{L('Giới hạn cứng: lịch trình không vượt mức này trừ khi các điểm bạn ghim đã vượt. Chưa gồm lưu trú và thuê xe.', 'Hard limit: the plan stays within it unless your pinned places already exceed it. Excludes lodging and vehicle rental.')}</p>
      </div>

      <div>
        <label className="label" htmlFor="base">{L('Khu vực lưu trú', 'Where you stay')}</label>
        <select id="base" className="field" value={o.base} onChange={(e) => set({ base: e.target.value as Area })}>
          {AREAS.map((a) => (
            <option key={a.id} value={a.id}>{t.lang === 'en' ? a.en : a.vi}</option>
          ))}
        </select>
      </div>

      <fieldset className="min-w-0">
        <legend className="label">{L('Sở thích', 'Interests')}</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map(([id, vi, en]) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={o.interests.includes(id)}
              onClick={() => set({ interests: o.interests.includes(id) ? o.interests.filter((x) => x !== id) : [...o.interests, id] })}
            >
              {L(vi, en)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0">
        <legend className="label">{L('Phong cách du lịch', 'Travel style')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ['relaxed', 'Thong thả', 'Slow'],
              ['balanced', 'Vừa phải', 'Balanced'],
              ['packed', 'Đi nhiều', 'Packed'],
            ] as [Pace, string, string][]
          ).map(([id, vi, en]) => (
            <button key={id} type="button" className="chip justify-center" aria-pressed={o.pace === id} onClick={() => set({ pace: id })}>
              {L(vi, en)}
            </button>
          ))}
        </div>
      </fieldset>

      {pinned.length > 0 && (
        <div>
          <p className="label">{L('Địa điểm bạn đã ghim', 'Your pinned places')}</p>
          <ul className="flex flex-wrap gap-2">
            {pinned.map((id) => {
              const p = getPlaceById(id)
              return p ? (
                <li key={id}>
                  <button type="button" className="chip" data-active="true" onClick={() => togglePin(id)} aria-label={L(`Bỏ ghim ${p.name}`, `Unpin ${p.name}`)}>
                    {p.name} ×
                  </button>
                </li>
              ) : null
            })}
          </ul>
        </div>
      )}

      <button type="submit" className="btn btn-accent w-full text-base" disabled={building}>
        <Sparkles className="h-5 w-5" aria-hidden="true" />
        {building ? L('Đang sắp xếp…', 'Arranging…') : L('Tạo lịch trình', 'Build my plan')}
      </button>
    </form>
  )
}
