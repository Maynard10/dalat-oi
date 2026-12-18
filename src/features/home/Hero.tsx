import { CalendarDays, Compass } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { Picture } from '../../components/media/Picture'
import { useT } from '../../i18n/useT'
import { describeCode, useWeather } from '../../services/weather'
import { SearchBox } from '../search/SearchBox'
import { WeatherIcon } from '../weather/WeatherIcon'

function LiveWeather() {
  const t = useT()
  const { data } = useWeather()
  if (!data) return <span className="inline-block h-5 w-40" aria-hidden="true" />
  return (
    <Link to="/thoi-tiet" className="inline-flex items-center gap-2 text-sm text-cream/90 hover:text-cream">
      <WeatherIcon code={data.current.code} isDay={data.current.isDay} className="h-4 w-4" />
      <span>
        {t('hero.now')}: <span className="tabular-nums">{Math.round(data.current.temp)}°C</span>, {describeCode(data.current.code, t.lang).toLowerCase()}
      </span>
    </Link>
  )
}

export function Hero() {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%'])
  const scale = useTransform(scrollYProgress, [0, 1], [1.04, reduce ? 1.04 : 1.12])

  // fade=false for large text: Lighthouse counts LCP only once an element is visible, so headline copy
  // slides in without starting transparent.
  const rise = (d: number, fade = true) =>
    reduce
      ? {}
      : {
          initial: { opacity: fade ? 0 : 1, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1.1, delay: d, ease: [0.22, 1, 0.36, 1] as const },
        }

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-forest text-cream" aria-labelledby="hero-title">
      <motion.div className="absolute inset-0 -z-10" style={{ y, scale }}>
        <Picture imageKey="hero-mist-town" priority sizes="100vw" className="h-full w-full" alt="" />
      </motion.div>
      {/* Mist drifts over the photo; contrast scrim keeps text ≥ 4.5:1 */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="mist mist-a" />
        <div className="mist mist-b" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0d211a] via-[#0d211a]/55 to-[#0d211a]/10" aria-hidden="true" />

      <div className="container-page mt-auto pb-28 pt-32 md:pb-24">
        <motion.p {...rise(0.1, false)} className="mb-5">
          <LiveWeather />
        </motion.p>
        {/* The title is the LCP element: it slides up inside a mask but never fades, so it paints on the first frame. */}
        <div className="overflow-hidden pb-[0.06em]">
          <motion.h1
            {...(reduce ? {} : { initial: { y: '0.4em' }, animate: { y: 0 }, transition: { duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] as const } })}
            id="hero-title"
            className="font-display text-[clamp(4rem,15vw,11.5rem)] font-[420] leading-[0.86] tracking-[-0.035em] text-cream"
          >
            {t('hero.title')}
          </motion.h1>
        </div>
        <motion.p {...rise(0.45, false)} className="mt-6 max-w-xl font-display text-xl leading-snug text-cream/90 md:text-[1.75rem]">
          {t('hero.line1')}
          <br />
          {t('hero.line2')}
        </motion.p>
        <motion.div {...rise(0.65)} className="mt-9 max-w-2xl">
          <SearchBox size="hero" />
          <p className="mt-3 pl-6 text-sm text-cream/75">{t('hero.searchHint')}</p>
        </motion.div>
        <motion.div {...rise(0.8)} className="mt-7 flex flex-wrap gap-3">
          <Link to="/kham-pha" className="btn bg-cream text-forest hover:bg-white">
            <Compass className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
            {t('hero.explore')}
          </Link>
          <Link to="/lich-trinh" className="btn text-cream shadow-[inset_0_0_0_1px_rgb(250_248_242/0.55)] hover:bg-white/10">
            <CalendarDays className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
            {t('hero.plan')}
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
