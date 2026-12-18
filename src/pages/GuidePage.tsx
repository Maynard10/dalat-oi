import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { Seo } from '../components/Seo'
import { Reveal } from '../components/ui/Reveal'
import { GUIDE } from '../data/editorial'
import { CostCalculator } from '../features/guide/CostCalculator'
import { useT } from '../i18n/useT'

export default function GuidePage() {
  const t = useT()
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' })
  }, [hash])

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Cẩm nang du lịch Đà Lạt" description="Kinh nghiệm du lịch Đà Lạt: thời điểm nên đi, di chuyển, trang phục, an toàn và công cụ tính chi phí chuyến đi." />
      <div className="grid gap-12 lg:grid-cols-12">
        <header className="min-w-0 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1]">{t.pick('Cẩm nang', 'Travel guide')}</h1>
            <p className="mt-4 text-lg text-muted">{t.pick('Những điều nên biết trước khi lên đường.', 'What to know before you go.')}</p>
            <nav className="mt-8" aria-label={t.pick('Mục lục', 'Contents')}>
              <ol className="space-y-2 text-sm">
                {GUIDE.map((g, i) => (
                  <li key={g.id}>
                    <a href={`#${g.id}`} className="flex gap-3 hover:text-pine dark:hover:text-sage">
                      <span className="w-5 text-muted tabular-nums">{i + 1}</span>
                      {t.pick(g.title.vi, g.title.en)}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#chi-phi" className="flex gap-3 hover:text-pine dark:hover:text-sage">
                    <span className="w-5 text-muted tabular-nums">{GUIDE.length + 1}</span>
                    {t.pick('Tính chi phí chuyến đi', 'Trip cost calculator')}
                  </a>
                </li>
              </ol>
            </nav>
          </div>
        </header>
        <div className="max-w-[68ch] lg:col-span-7 lg:col-start-6">
          {GUIDE.map((g) => (
            <Reveal key={g.id}>
              <section id={g.id} className="scroll-mt-28 border-b border-line py-10 first:pt-0">
                <h2 className="text-[clamp(1.75rem,3vw,2.375rem)] leading-tight">{t.pick(g.title.vi, g.title.en)}</h2>
                <p className="mt-4 text-[1.0625rem] leading-[1.8]">{t.pick(g.body.vi, g.body.en)}</p>
              </section>
            </Reveal>
          ))}
          <p className="py-8 text-sm text-muted">
            {t.pick('Muốn biết hôm nay trời thế nào? Xem ', 'Checking today’s weather? See the ')}
            <Link to="/thoi-tiet" className="underline underline-offset-4">{t.pick('dự báo 7 ngày', '7-day forecast')}</Link>.
          </p>
        </div>
      </div>
      <section id="chi-phi" className="mt-16 scroll-mt-24">
        <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight">{t.pick('Tính chi phí chuyến đi', 'Trip cost calculator')}</h2>
        <p className="mt-3 max-w-2xl text-muted">{t.pick('Nhập chi phí dự kiến của nhóm, công cụ tự tính tổng và bình quân mỗi người.', 'Enter your expected costs; we total them and split per person.')}</p>
        <div className="mt-8">
          <CostCalculator />
        </div>
      </section>
    </div>
  )
}
