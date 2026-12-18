import { Link } from 'react-router'
import { Picture } from '../../components/media/Picture'
import { Reveal } from '../../components/ui/Reveal'
import { IMAGE_CREDITS, PLACES } from '../../data/places'
import { useT } from '../../i18n/useT'

const nightKey = () => {
  const p = PLACES.find((x) => x.category === 'nightlife' && x.images.length)
  return p?.images[0].src ?? 'lake-dusk'
}

export function InterestMosaic() {
  const t = useT()
  const count = (fn: (p: (typeof PLACES)[number]) => boolean) => PLACES.filter(fn).length
  const tiles = [
    { to: '/kham-pha?danh-muc=food', img: 'dish-banh-trang-nuong', vi: 'Ăn gì ngon?', en: 'What to eat', n: count((p) => p.category === 'food'), span: 'col-span-2 row-span-2 md:col-span-5' },
    { to: '/kham-pha?danh-muc=cafe', img: 'pine-road', vi: 'Cà phê chill', en: 'Café time', n: count((p) => p.category === 'cafe'), span: 'md:col-span-4' },
    { to: '/kham-pha?danh-muc=attraction', img: 'waterfall-pongour', vi: 'Đi đâu chơi?', en: 'Where to go', n: count((p) => p.category === 'attraction'), span: 'md:col-span-3' },
    { to: '/kham-pha?danh-muc=viewpoint', img: 'cloud-valley', vi: 'Săn mây', en: 'Cloud hunting', n: count((p) => p.category === 'viewpoint'), span: 'md:col-span-3' },
    { to: '/kham-pha?thoi-diem=sunset', img: 'lake-dusk', vi: 'Ngắm hoàng hôn', en: 'Sunsets', n: count((p) => p.bestTimeTags.includes('sunset')), span: 'md:col-span-4' },
    { to: '/kham-pha?danh-muc=stay', img: 'tea-sky', vi: 'Nghỉ dưỡng', en: 'Stay a while', n: count((p) => p.category === 'stay'), span: 'md:col-span-4' },
    { to: '/kham-pha?danh-muc=nightlife', img: nightKey(), vi: 'Đà Lạt về đêm', en: 'After dark', n: count((p) => p.category === 'nightlife'), span: 'md:col-span-4' },
    { to: '/kham-pha?mien-phi=1', img: 'cherry', vi: 'Địa điểm miễn phí', en: 'Free places', n: count((p) => p.isFree === true), span: 'col-span-2 md:col-span-4' },
  ].filter((x) => IMAGE_CREDITS[x.img])

  return (
    <section className="container-page pt-24 md:pt-32" aria-labelledby="interests-title">
      <Reveal className="grid gap-6 md:grid-cols-12 md:items-end">
        <h2 id="interests-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] md:col-span-7">
          {t.pick('Hôm nay bạn thích điều gì?', 'What are you in the mood for?')}
        </h2>
        <p className="max-w-md text-muted md:col-span-4 md:col-start-9">
          {t.pick(
            'Chọn một tâm trạng, chúng tôi gom sẵn những địa điểm phù hợp. Mỗi nơi đều có địa chỉ, bản đồ và nguồn tham khảo.',
            'Pick a mood and we gather the matching places, each with an address, map and sources.',
          )}
        </p>
      </Reveal>
      <div className="mt-10 grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[14rem] md:grid-cols-12 md:gap-4">
        {tiles.map((tile, i) => (
          <Reveal key={tile.to} delay={Math.min(i, 4) * 0.05} className={tile.span}>
            <Link to={tile.to} className="group relative block h-full overflow-hidden rounded-[1.25rem]">
              <Picture
                imageKey={tile.img}
                alt=""
                sizes="(min-width: 768px) 40vw, 50vw"
                className="absolute inset-0 h-full w-full"
                imgClassName="transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-white md:p-5">
                <span className="font-display text-[1.375rem] leading-tight md:text-3xl">{t.lang === 'en' ? tile.en : tile.vi}</span>
                <span className="shrink-0 text-sm text-white/80 tabular-nums">
                  {tile.n} {t.pick('nơi', 'places')}
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
