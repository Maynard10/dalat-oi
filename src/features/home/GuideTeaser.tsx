import { Link } from 'react-router'
import { Picture } from '../../components/media/Picture'
import { Reveal } from '../../components/ui/Reveal'
import { GUIDE } from '../../data/editorial'
import { useT } from '../../i18n/useT'

export function GuideTeaser() {
  const t = useT()
  return (
    <section className="container-page pt-28 md:pt-36" aria-labelledby="guide-title">
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <Picture imageKey="villa-street" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] w-full rounded-[1.5rem]" />
        </Reveal>
        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <h2 id="guide-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">
              {t.pick('Cẩm nang trước khi đi', 'Before you go')}
            </h2>
          </Reveal>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {GUIDE.slice(0, 4).map((g) => (
              <Reveal key={g.id}>
                <details className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-2xl leading-tight [&::-webkit-details-marker]:hidden">
                    {t.pick(g.title.vi, g.title.en)}
                    <span className="text-2xl text-muted transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-muted">{t.pick(g.body.vi, g.body.en)}</p>
                </details>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/cam-nang" className="btn btn-primary">
              {t.pick('Đọc toàn bộ cẩm nang', 'Read the full guide')}
            </Link>
            <Link to="/cam-nang#chi-phi" className="btn btn-ghost">
              {t.pick('Tính chi phí chuyến đi', 'Estimate trip cost')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
