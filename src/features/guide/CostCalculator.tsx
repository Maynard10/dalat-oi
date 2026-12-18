import { useMemo, useState } from 'react'
import { useT } from '../../i18n/useT'
import { formatVndFull } from '../../utils/format'
import { calcTripCost, type CostKey } from './cost'

interface Field {
  key: CostKey
  vi: string
  en: string
  hintVi: string
  hintEn: string
  per: 'night' | 'personDay' | 'day' | 'person' | 'trip'
}

const FIELDS: Field[] = [
  { key: 'stay', vi: 'Lưu trú mỗi đêm (cả phòng)', en: 'Lodging per night (whole room)', hintVi: 'Tổng tiền phòng một đêm', hintEn: 'Room price per night', per: 'night' },
  { key: 'food', vi: 'Ăn uống mỗi người/ngày', en: 'Food per person/day', hintVi: 'Gồm cà phê, ăn vặt', hintEn: 'Incl. coffee and snacks', per: 'personDay' },
  { key: 'bike', vi: 'Thuê xe mỗi ngày (tổng)', en: 'Vehicle rental per day (total)', hintVi: 'Xe máy, ô tô hoặc taxi', hintEn: 'Motorbike, car or taxi', per: 'day' },
  { key: 'tickets', vi: 'Vé tham quan mỗi người (cả chuyến)', en: 'Tickets per person (whole trip)', hintVi: 'Cộng các vé dự định mua', hintEn: 'Sum of planned tickets', per: 'person' },
  { key: 'other', vi: 'Phát sinh (cả nhóm)', en: 'Extras (whole group)', hintVi: 'Quà, xăng, dự phòng', hintEn: 'Gifts, fuel, buffer', per: 'trip' },
]

export function CostCalculator() {
  const t = useT()
  const [people, setPeople] = useState(2)
  const [days, setDays] = useState(3)
  // Starting values are blank on purpose: the user enters their own figures.
  const [v, setV] = useState<Record<CostKey, number>>({ stay: 0, food: 0, bike: 0, tickets: 0, other: 0 })
  const r = useMemo(() => calcTripCost(people, days, v), [people, days, v])

  return (
    <div className="grid gap-8 rounded-[1.5rem] bg-surface p-5 md:grid-cols-2 md:p-8">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="cc-people">{t.pick('Số người', 'People')}</label>
            <input id="cc-people" type="number" min={1} max={50} inputMode="numeric" className="field" value={people} onChange={(e) => setPeople(Math.max(1, Number(e.target.value) || 1))} />
          </div>
          <div>
            <label className="label" htmlFor="cc-days">{t.pick('Số ngày', 'Days')}</label>
            <input id="cc-days" type="number" min={1} max={30} inputMode="numeric" className="field" value={days} onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))} />
          </div>
        </div>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={`cc-${f.key}`}>{t.pick(f.vi, f.en)}</label>
            <div className="relative">
              <input
                id={`cc-${f.key}`}
                type="number"
                min={0}
                step={10000}
                inputMode="numeric"
                className="field pr-12"
                placeholder="0"
                value={v[f.key] || ''}
                onChange={(e) => setV((o) => ({ ...o, [f.key]: Math.max(0, Number(e.target.value) || 0) }))}
                aria-describedby={`cc-${f.key}-hint`}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted">đ</span>
            </div>
            <p id={`cc-${f.key}-hint`} className="mt-1 text-xs text-muted">{t.pick(f.hintVi, f.hintEn)}</p>
          </div>
        ))}
      </form>
      <div className="md:sticky md:top-28 md:self-start">
        <div className="rounded-[1.25rem] bg-forest p-6 text-cream" aria-live="polite">
          <p className="text-sage">{t.pick('Tổng chi phí dự kiến', 'Estimated total')}</p>
          <p className="mt-1 font-display text-[clamp(2.25rem,5vw,3.25rem)] leading-none tabular-nums">{formatVndFull(r.total)}</p>
          <p className="mt-5 text-sage">{t.pick('Bình quân mỗi người', 'Per person')}</p>
          <p className="font-display text-3xl tabular-nums">{formatVndFull(r.perPerson)}</p>
          <dl className="mt-6 space-y-2 border-t border-cream/20 pt-4 text-sm">
            {[
              [t.pick(`Lưu trú (${r.nights} đêm)`, `Lodging (${r.nights} nights)`), r.parts.stay],
              [t.pick('Ăn uống', 'Food'), r.parts.food],
              [t.pick('Thuê xe', 'Vehicle'), r.parts.bike],
              [t.pick('Vé tham quan', 'Tickets'), r.parts.tickets],
              [t.pick('Phát sinh', 'Extras'), r.parts.other],
            ].map(([k, val]) => (
              <div key={k as string} className="flex justify-between gap-4">
                <dt className="text-cream/80">{k}</dt>
                <dd className="tabular-nums">{formatVndFull(val as number)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-3 text-xs text-muted">{t.pick('Bạn tự nhập số liệu, công cụ chỉ cộng giúp. Giá thực tế thay đổi theo mùa.', 'You enter the figures; we just add them up.')}</p>
      </div>
    </div>
  )
}
