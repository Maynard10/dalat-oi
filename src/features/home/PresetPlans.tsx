import { Link } from 'react-router'
import { Reveal } from '../../components/ui/Reveal'
import { PRESET_PLANS } from '../../data/editorial'
import { useT } from '../../i18n/useT'
import { formatVnd } from '../../utils/format'

/** Itinerary presets as a typographic index: the day count is the real organising number. */
export function PresetPlans() {
  const t = useT()
  return (
    <section className="container-page pt-28 md:pt-36" aria-labelledby="plans-title">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <h2 id="plans-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">
            {t.pick('Lịch trình gợi ý', 'Ready-made trips')}
          </h2>
          <p className="mt-4 max-w-sm text-muted">
            {t.pick(
              'Chọn một khung sẵn, hệ thống sẽ xếp địa điểm thật theo khu vực và giờ mở cửa. Bạn vẫn có thể kéo thả để chỉnh lại.',
              'Pick a template; we arrange real places by area and opening hours. You can still drag things around.',
            )}
          </p>
          <Link to="/lich-trinh" className="btn btn-primary mt-7">
            {t.pick('Tự lên lịch trình', 'Build your own')}
          </Link>
        </Reveal>
        <ul className="grid gap-x-8 sm:grid-cols-2 lg:col-span-8">
          {PRESET_PLANS.map((p, i) => (
            <Reveal as="li" key={p.id} delay={(i % 4) * 0.04}>
              <Link to={`/lich-trinh?mau=${p.id}`} className="group flex gap-5 border-t border-line py-6">
                <span className="font-display text-5xl leading-none text-sage tabular-nums transition-colors group-hover:text-terracotta">{p.days}</span>
                <span>
                  <span className="block font-display text-2xl leading-tight">{t.pick(p.title.vi, p.title.en)}</span>
                  <span className="mt-1.5 block text-sm text-muted">{t.pick(p.blurb.vi, p.blurb.en)}</span>
                  <span className="mt-2 block text-xs text-muted">
                    {t.pick('Ngân sách', 'Budget')} ~{formatVnd(p.budget)}/{t.pick('người/ngày', 'person/day')}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
