import { LocateFixed } from 'lucide-react'
import { AREAS, CATEGORIES, subLabel } from '../../data/categories'
import { PLACES } from '../../data/places'
import { useT } from '../../i18n/useT'
import { useLocation as useGeo } from '../../stores/location'
import type { TimeTag } from '../../types/place'
import { availableFilters, filterCoverage, type Filters } from './filters'

const AVAILABLE = availableFilters(PLACES)
const COVERAGE = filterCoverage(PLACES)

interface Props {
  f: Filters
  set: (patch: Partial<Filters>) => void
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 border-b border-line py-5 first:pt-0 last:border-b-0">
      <legend className="mb-3 text-sm font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="chip" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  )
}

const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

export function FilterPanel({ f, set }: Props) {
  const t = useT()
  const geo = useGeo()
  const L = (vi: string, en: string) => t.pick(vi, en)

  // Sub-categories available for the chosen categories (only ones that exist in the data).
  const subs = [...new Set(PLACES.filter((p) => !f.cats.length || f.cats.includes(p.category)).flatMap((p) => p.subcategories))]
    .map((s) => ({ s, n: PLACES.filter((p) => p.subcategories.includes(s) && (!f.cats.length || f.cats.includes(p.category))).length }))
    .filter((x) => x.n >= 2)
    .sort((a, b) => b.n - a.n)
    .slice(0, 18)

  const times: [TimeTag, string, string][] = [
    ['sunrise', 'Bình minh', 'Sunrise'],
    ['morning', 'Buổi sáng', 'Morning'],
    ['afternoon', 'Buổi chiều', 'Afternoon'],
    ['sunset', 'Hoàng hôn', 'Sunset'],
    ['evening', 'Buổi tối', 'Evening'],
    ['night', 'Đêm khuya', 'Late night'],
  ]

  return (
    <div>
      <Group title={L('Danh mục', 'Category')}>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} on={f.cats.includes(c.id)} onClick={() => set({ cats: toggle(f.cats, c.id), sub: null })}>
            <c.icon className="h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
            {t.lang === 'en' ? c.en : c.vi}
          </Chip>
        ))}
      </Group>

      {subs.length > 0 && (
        <Group title={L('Phong cách & món', 'Style & dishes')}>
          {subs.map(({ s }) => (
            <Chip key={s} on={f.sub === s} onClick={() => set({ sub: f.sub === s ? null : s })}>
              {subLabel(s, t.lang)}
            </Chip>
          ))}
        </Group>
      )}

      <Group title={L('Khoảng giá (mỗi người)', 'Price (per person)')}>
        {[
          [0, L('Miễn phí', 'Free')],
          [1, L('Dưới 60k', 'Under 60k')],
          [2, '60k – 250k'],
          [3, L('Trên 250k', 'Over 250k')],
        ].map(([v, label]) => (
          <Chip key={v} on={f.tiers.includes(v as number)} onClick={() => set({ tiers: toggle(f.tiers, v as number) })}>
            {label}
          </Chip>
        ))}
        <p className="w-full text-xs text-muted">{L('Chỉ gồm nơi đã có giá tham khảo từ nguồn.', 'Only places with a sourced price.')}</p>
      </Group>

      <Group title={L('Khu vực', 'Area')}>
        {AREAS.map((a) => (
          <Chip key={a.id} on={f.areas.includes(a.id)} onClick={() => set({ areas: toggle(f.areas, a.id) })}>
            {t.lang === 'en' ? a.en : a.vi}
          </Chip>
        ))}
      </Group>

      <Group title={L('Khoảng cách từ bạn', 'Distance from you')}>
        {!geo.position ? (
          <div className="w-full">
            <button type="button" className="btn btn-ghost" onClick={() => geo.locate()} disabled={geo.status === 'locating'}>
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              {geo.status === 'locating' ? t('common.locating') : L('Dùng vị trí của tôi', 'Use my location')}
            </button>
            {geo.status === 'denied' && <p className="mt-2 text-sm text-accent-ink">{t('common.locDenied')}</p>}
            {geo.status === 'error' && <p className="mt-2 text-sm text-accent-ink">{t('common.locError')}</p>}
            <p className="mt-2 text-xs text-muted">{L('Vị trí chỉ dùng trên máy bạn, không được lưu hay gửi đi.', 'Your location stays on your device.')}</p>
          </div>
        ) : (
          [1, 3, 5, 10].map((km) => (
            <Chip key={km} on={f.maxKm === km} onClick={() => set({ maxKm: f.maxKm === km ? null : km })}>
              {L(`Trong ${km} km`, `Within ${km} km`)}
            </Chip>
          ))
        )}
      </Group>

      <Group title={L('Tiện ích & phù hợp', 'Good to know')}>
        <Chip on={f.openNow} onClick={() => set({ openNow: !f.openNow })}>{L('Đang mở cửa', 'Open now')}</Chip>
        <Chip on={f.free} onClick={() => set({ free: !f.free })}>{L('Miễn phí', 'Free')}</Chip>
        {AVAILABLE.parking && (
          <Chip on={f.parking} onClick={() => set({ parking: !f.parking })}>{L('Có chỗ đậu xe', 'Parking')}</Chip>
        )}
        <Chip on={f.couple} onClick={() => set({ couple: !f.couple })}>{L('Cho cặp đôi', 'Couples')}</Chip>
        <Chip on={f.family} onClick={() => set({ family: !f.family })}>{L('Cho gia đình', 'Families')}</Chip>
        <Chip on={f.view} onClick={() => set({ view: !f.view })}>{L('Có view đẹp', 'Great view')}</Chip>
        <p className="w-full text-xs text-muted">
          {AVAILABLE.parking
            ? L('“Đang mở cửa” và “chỗ đậu xe” chỉ áp dụng với nơi đã xác minh thông tin.', '“Open now” and “parking” only include verified places.')
            : L(`“Đang mở cửa” chỉ tính ${COVERAGE.openNow}/${PLACES.length} nơi đã có giờ mở cửa xác minh. Bộ lọc chỗ đậu xe tạm ẩn vì mới có dữ liệu cho ${COVERAGE.parking} nơi.`, `“Open now” only covers the ${COVERAGE.openNow}/${PLACES.length} places with verified hours. The parking filter is hidden until more places have data.`)}
        </p>
      </Group>

      <Group title={L('Thời điểm nên đến', 'Best time')}>
        {times.map(([v, vi, en]) => (
          <Chip key={v} on={f.time === v} onClick={() => set({ time: f.time === v ? null : v })}>
            {L(vi, en)}
          </Chip>
        ))}
      </Group>

      <Group title={L('Trong nhà hay ngoài trời', 'Indoor or outdoor')}>
        <Chip on={f.indoor === 'indoor'} onClick={() => set({ indoor: f.indoor === 'indoor' ? null : 'indoor' })}>{L('Trong nhà', 'Indoor')}</Chip>
        <Chip on={f.indoor === 'outdoor'} onClick={() => set({ indoor: f.indoor === 'outdoor' ? null : 'outdoor' })}>{L('Ngoài trời', 'Outdoor')}</Chip>
      </Group>

      <Group title={L('Điểm đánh giá', 'Rating')}>
        <p className="text-sm text-muted">
          {L(
            'Chúng tôi chưa hiển thị điểm đánh giá vì chưa có nguồn được phép dùng lại. Bộ lọc này sẽ mở khi có dữ liệu xác minh.',
            'Ratings are not shown yet: we have no source we may republish. This filter opens once verified data exists.',
          )}
        </p>
      </Group>
    </div>
  )
}
