import { Link } from 'react-router'
import { Picture } from '../../components/media/Picture'
import { Reveal } from '../../components/ui/Reveal'
import { STORIES } from '../../data/editorial'
import { useT } from '../../i18n/useT'

/** "Có một Đà Lạt rất khác" — magazine spreads, image and text alternate sides. */
export function Stories() {
  const t = useT()
  const [lead, ...rest] = STORIES
  return (
    <section className="pt-28 md:pt-40" aria-labelledby="stories-title">
      <div className="container-page">
        <Reveal>
          <h2 id="stories-title" className="max-w-3xl text-[clamp(2.5rem,6.5vw,5.25rem)] leading-[0.98]">
            {t.pick('Có một Đà Lạt rất khác', 'Another side of Đà Lạt')}
          </h2>
        </Reveal>
      </div>

      {/* Lead story: full-bleed photograph with text set on the image */}
      <Reveal className="relative mt-12 md:mt-16">
        <div className="relative h-[78svh] min-h-[30rem] overflow-hidden">
          <Picture imageKey={lead.image} sizes="100vw" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d211a]/80 via-[#0d211a]/35 to-transparent" />
          <div className="container-page relative flex h-full items-end pb-14 md:items-center md:pb-0">
            <div className="max-w-lg text-cream">
              <h3 className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02]">{t.pick(lead.title.vi, lead.title.en)}</h3>
              <p className="mt-5 text-lg leading-relaxed text-cream/90">{t.pick(lead.body.vi, lead.body.en)}</p>
              <Link to={lead.link} className="mt-6 inline-block border-b border-cream/60 pb-1 font-medium hover:border-cream">
                {t.pick(lead.linkLabel.vi, lead.linkLabel.en)}
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="container-page mt-20 space-y-20 md:mt-28 md:space-y-32">
        {rest.map((s, i) => {
          const flip = i % 2 === 1
          return (
            <article key={s.id} className="grid items-center gap-8 md:grid-cols-12 md:gap-10">
              <Reveal className={`md:col-span-7 ${flip ? 'md:order-2 md:col-start-6' : ''} ${i === 2 ? 'md:col-span-6' : ''}`}>
                <Picture
                  imageKey={s.image}
                  sizes="(min-width: 768px) 58vw, 100vw"
                  className={`w-full overflow-hidden rounded-[1.5rem] ${i % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[3/2]'}`}
                />
              </Reveal>
              <Reveal delay={0.1} className={`md:col-span-4 ${flip ? 'md:order-1 md:col-start-1' : 'md:col-start-9'}`}>
                <h3 className="text-[clamp(1.875rem,3.4vw,2.75rem)] leading-[1.05]">{t.pick(s.title.vi, s.title.en)}</h3>
                <p className="mt-5 leading-relaxed text-muted">{t.pick(s.body.vi, s.body.en)}</p>
                <Link to={s.link} className="mt-6 inline-block border-b border-ink/40 pb-1 font-medium hover:border-ink">
                  {t.pick(s.linkLabel.vi, s.linkLabel.en)}
                </Link>
              </Reveal>
            </article>
          )
        })}
      </div>
    </section>
  )
}
