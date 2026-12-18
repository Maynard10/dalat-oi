import { Dices } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal } from '../../components/ui/Reveal'
import { useT } from '../../i18n/useT'
import { describeCode, useWeather, weatherMood, type WeatherMood } from '../../services/weather'
import { WeatherIcon } from '../weather/WeatherIcon'

export const MOOD_SUGGESTIONS: Record<WeatherMood, { vi: string; en: string; link: string; cta: { vi: string; en: string } }> = {
  rain: {
    vi: 'Trời đang mưa hoặc sắp mưa. Hợp để ngồi một quán cà phê trong nhà, rồi tối làm nồi lẩu gà lá é.',
    en: 'Rain now or soon. Settle into an indoor café, then a hotpot for dinner.',
    link: '/kham-pha?trong-nha=indoor',
    cta: { vi: 'Địa điểm trong nhà', en: 'Indoor places' },
  },
  cold: {
    vi: 'Trời lạnh rồi. Tối nay ngồi quanh bếp nướng hoặc ăn bánh căn nóng là đúng bài.',
    en: "It's cold. Tonight is for charcoal grills and hot bánh căn.",
    link: '/kham-pha?danh-muc=food&loai=bbq',
    cta: { vi: 'Quán nướng & đồ nóng', en: 'Grills and hot food' },
  },
  fog: {
    vi: 'Sương đang xuống. Nếu kịp, hãy lên một điểm cao ngắm thành phố chìm trong mây.',
    en: 'Fog is rolling in. Head somewhere high to watch the city disappear.',
    link: '/kham-pha?danh-muc=viewpoint',
    cta: { vi: 'Điểm săn mây', en: 'Cloud spots' },
  },
  sunny: {
    vi: 'Nắng đẹp, trời trong. Ra thác, lên đồi chè hay đạp xe quanh hồ đều hợp.',
    en: 'Clear and sunny. Waterfalls, tea hills or a lap around the lake.',
    link: '/kham-pha?trong-nha=outdoor',
    cta: { vi: 'Đi chơi ngoài trời', en: 'Outdoor places' },
  },
  mild: {
    vi: 'Trời dễ chịu. Đi bộ qua những con dốc trung tâm rồi dừng ở một quán quen.',
    en: 'Mild weather. Walk the central slopes and stop at a café.',
    link: '/kham-pha?danh-muc=attraction',
    cta: { vi: 'Gợi ý tham quan', en: 'Sights to see' },
  },
}

/** Forest band: today's weather → what to do, plus the random picker. */
export function WeatherNudge() {
  const t = useT()
  const { data, error } = useWeather()
  const mood = data ? weatherMood(data) : null
  const s = mood ? MOOD_SUGGESTIONS[mood] : null
  return (
    <section className="bg-forest py-20 text-cream md:py-24" aria-labelledby="today-title">
      <div className="container-page grid gap-12 md:grid-cols-12 md:items-center">
        <Reveal className="md:col-span-7">
          <h2 id="today-title" className="text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05]">
            {t.pick('Hôm nay ở Đà Lạt nên làm gì?', 'What to do in Đà Lạt today?')}
          </h2>
          {data && s ? (
            <>
              <p className="mt-6 flex items-center gap-3 text-sage">
                <WeatherIcon code={data.current.code} isDay={data.current.isDay} className="h-6 w-6" />
                <span className="text-lg">
                  <span className="tabular-nums">{Math.round(data.current.temp)}°C</span>, {describeCode(data.current.code, t.lang).toLowerCase()},{' '}
                  {t.pick('khả năng mưa', 'chance of rain')} {data.rainChanceToday}%
                </span>
              </p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-cream/90">{t.pick(s.vi, s.en)}</p>
              <Link to={s.link} className="btn mt-7 bg-cream text-forest hover:bg-white">
                {t.pick(s.cta.vi, s.cta.en)}
              </Link>
            </>
          ) : error ? (
            <p className="mt-6 max-w-xl text-lg text-cream/85">
              {t.pick(
                'Chưa tải được thời tiết lúc này. Đà Lạt thường mát quanh năm, sáng sớm và tối khá lạnh, hãy mang theo áo khoác.',
                "Couldn't load the weather right now. Đà Lạt is cool all year with chilly mornings and nights, so bring a jacket.",
              )}
            </p>
          ) : (
            <div className="mt-6 space-y-3" aria-busy="true">
              <div className="h-6 w-64 rounded bg-white/10" />
              <div className="h-6 w-96 max-w-full rounded bg-white/10" />
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-4 md:col-start-9">
          <Link
            to="/hom-nay-di-dau"
            className="group block rounded-[1.5rem] p-7 shadow-[inset_0_0_0_1px_rgb(168_187_162/0.45)] transition-colors hover:bg-white/5"
          >
            <Dices className="h-8 w-8 text-terracotta transition-transform duration-500 group-hover:rotate-[24deg]" strokeWidth={1.5} aria-hidden="true" />
            <p className="mt-5 font-display text-3xl">{t.pick('Hôm nay đi đâu?', 'Where to today?')}</p>
            <p className="mt-3 text-cream/80">
              {t.pick('Chưa nghĩ ra? Để chúng tôi bốc thăm giúp bạn một địa điểm.', "Can't decide? Let us draw a place for you.")}
            </p>
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
