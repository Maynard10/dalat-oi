import { CloudOff, Droplets, Umbrella, Wind } from 'lucide-react'
import { Link } from 'react-router'
import { Seo } from '../components/Seo'
import { MOOD_SUGGESTIONS } from '../features/home/WeatherNudge'
import { WeatherIcon } from '../features/weather/WeatherIcon'
import { useT } from '../i18n/useT'
import { describeCode, useWeather, weatherMood } from '../services/weather'

export default function WeatherPage() {
  const t = useT()
  const { data, error, loading } = useWeather()
  const mood = data ? weatherMood(data) : null
  const s = mood ? MOOD_SUGGESTIONS[mood] : null
  const day = (iso: string, i: number) =>
    i === 0 ? t.pick('Hôm nay', 'Today') : new Date(`${iso}T12:00:00+07:00`).toLocaleDateString(t.lang === 'en' ? 'en-GB' : 'vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' })

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Thời tiết Đà Lạt hôm nay và 7 ngày tới" description="Nhiệt độ, độ ẩm, khả năng mưa và dự báo 7 ngày ở Đà Lạt, kèm gợi ý nên đi đâu theo thời tiết. Dữ liệu từ Open-Meteo." />
      <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1]">{t.pick('Thời tiết Đà Lạt', 'Đà Lạt weather')}</h1>

      {loading && (
        <div className="mt-10 grid gap-4 md:grid-cols-2" aria-busy="true">
          <div className="skeleton h-56 rounded-[1.5rem]" />
          <div className="skeleton h-56 rounded-[1.5rem]" />
        </div>
      )}

      {error && !data && (
        <div className="mt-10 flex gap-4 rounded-[1.5rem] bg-surface p-6">
          <CloudOff className="h-6 w-6 shrink-0 text-muted" aria-hidden="true" />
          <div>
            <p className="font-medium">{t.pick('Chưa tải được dữ liệu thời tiết.', 'Weather data is unavailable right now.')}</p>
            <p className="mt-1 text-muted">
              {t.pick('Đà Lạt thường mát quanh năm, sáng tối se lạnh. Mang theo áo khoác và áo mưa mỏng là yên tâm.', 'Đà Lạt is cool all year with chilly mornings and evenings. Pack a jacket and a light raincoat.')}
            </p>
          </div>
        </div>
      )}

      {data && (
        <>
          <section className="mt-10 grid gap-6 md:grid-cols-12">
            <div className="rounded-[1.5rem] bg-forest p-6 text-cream md:col-span-5 md:p-8">
              <p className="text-sage">{t.pick('Bây giờ', 'Now')}</p>
              <div className="mt-2 flex items-center gap-4">
                <WeatherIcon code={data.current.code} isDay={data.current.isDay} className="h-14 w-14" />
                <p className="font-display text-[5rem] leading-none tabular-nums">{Math.round(data.current.temp)}°</p>
              </div>
              <p className="mt-3 text-xl">{describeCode(data.current.code, t.lang)}</p>
              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-cream/20 pt-5 text-sm">
                <div>
                  <dt className="flex items-center gap-1.5 text-sage"><Droplets className="h-4 w-4" aria-hidden="true" />{t.pick('Độ ẩm', 'Humidity')}</dt>
                  <dd className="mt-1 text-lg tabular-nums">{data.current.humidity}%</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-sage"><Umbrella className="h-4 w-4" aria-hidden="true" />{t.pick('Khả năng mưa', 'Rain chance')}</dt>
                  <dd className="mt-1 text-lg tabular-nums">{data.rainChanceToday}%</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1.5 text-sage"><Wind className="h-4 w-4" aria-hidden="true" />{t.pick('Gió', 'Wind')}</dt>
                  <dd className="mt-1 text-lg tabular-nums">{Math.round(data.current.wind)} km/h</dd>
                </div>
              </dl>
            </div>
            {s && (
              <div className="flex flex-col justify-between rounded-[1.5rem] bg-surface p-6 md:col-span-7 md:p-8">
                <div>
                  <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">{t.pick('Gợi ý hôm nay', 'Today’s idea')}</h2>
                  <p className="mt-4 max-w-xl text-lg leading-relaxed">{t.pick(s.vi, s.en)}</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to={s.link} className="btn btn-primary">{t.pick(s.cta.vi, s.cta.en)}</Link>
                  <Link to="/hom-nay-di-dau" className="btn btn-ghost">{t.pick('Để may mắn chọn giúp', 'Let luck decide')}</Link>
                </div>
              </div>
            )}
          </section>

          <section className="mt-12" aria-labelledby="forecast">
            <h2 id="forecast" className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight">{t.pick('Dự báo 7 ngày', '7-day forecast')}</h2>
            <ol className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {data.daily.slice(0, 7).map((d, i) => (
                <li key={d.date} className={`rounded-2xl p-4 ${i === 0 ? 'bg-sage/30 dark:bg-pine/40' : 'bg-surface'}`}>
                  <p className="text-sm font-medium capitalize">{day(d.date, i)}</p>
                  <WeatherIcon code={d.code} className="my-3 h-8 w-8 text-pine dark:text-sage" />
                  <p className="text-sm text-muted">{describeCode(d.code, t.lang)}</p>
                  <p className="mt-2 tabular-nums">
                    <span className="font-semibold">{Math.round(d.max)}°</span> <span className="text-muted">/ {Math.round(d.min)}°</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted tabular-nums">
                    <Umbrella className="h-3.5 w-3.5" aria-hidden="true" />
                    {d.rainChance}%
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted">
              {t.pick('Dữ liệu', 'Data')}:{' '}
              <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline">Open-Meteo</a> (CC BY 4.0).{' '}
              {t.pick('Cập nhật', 'Updated')} {new Date(data.current.time).toLocaleTimeString(t.lang === 'en' ? 'en-GB' : 'vi-VN', { hour: '2-digit', minute: '2-digit' })}.
            </p>
          </section>
        </>
      )}
    </div>
  )
}
