import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Picture } from '../../components/media/Picture'
import { placePath } from '../../components/place/PlaceCard'
import { Reveal } from '../../components/ui/Reveal'
import { DISHES } from '../../data/editorial'
import { IMAGE_CREDITS, PLACES } from '../../data/places'
import { useT } from '../../i18n/useT'

/** "Hôm nay ăn gì?" set like a menu card: dish names on the left, the photo and eateries on the right. */
export function FoodMenu() {
  const t = useT()
  const dishes = DISHES.map((d) => ({ ...d, places: PLACES.filter((p) => p.subcategories.includes(d.sub)) })).filter(
    (d) => d.places.length > 0,
  )
  const [active, setActive] = useState(0)
  const cur = dishes[active] ?? dishes[0]
  if (!cur) return null

  return (
    <section className="mt-28 bg-surface py-20 md:mt-40 md:py-28" aria-labelledby="food-title">
      <div className="container-page grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <h2 id="food-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">
              {t.pick('Hôm nay ăn gì?', 'What to eat today?')}
            </h2>
            <p className="mt-4 max-w-md text-muted">
              {t.pick('Những món làm nên hương vị Đà Lạt, kèm các quán được giới thiệu nhiều.', 'The dishes that taste of Đà Lạt, with well-recommended places to try them.')}
            </p>
          </Reveal>
          <ul className="mt-10 border-t border-line" role="tablist" aria-label={t.pick('Món ăn', 'Dishes')}>
            {dishes.map((d, i) => (
              <li key={d.sub} className="border-b border-line" role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-controls="dish-panel"
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex w-full items-baseline gap-4 py-4 text-left"
                >
                  <span
                    className={`font-display text-[1.75rem] leading-tight transition-colors md:text-4xl ${
                      i === active ? 'text-ink' : 'text-muted group-hover:text-ink'
                    }`}
                  >
                    {t.pick(d.name.vi, d.name.en)}
                  </span>
                  <span className="mx-2 hidden flex-1 border-b border-dotted border-line sm:block" aria-hidden="true" />
                  <span className="ml-auto shrink-0 text-sm text-muted tabular-nums">
                    {d.places.length} {t.pick('quán', 'places')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div id="dish-panel" role="tabpanel" className="lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8 lg:self-start">
          <AnimatePresence mode="wait">
            <motion.div
              key={cur.sub}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {IMAGE_CREDITS[cur.image] && (
                <div className="relative">
                  <Picture imageKey={cur.image} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] w-full rounded-[1.5rem]" />
                  {IMAGE_CREDITS[cur.image].illustrative && (
                    <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs text-white">{t('common.illustrative')}</span>
                  )}
                </div>
              )}
              <p className="mt-5 font-display text-xl leading-snug">{t.pick(cur.note.vi, cur.note.en)}</p>
              <ul className="mt-5 divide-y divide-line">
                {cur.places.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <Link to={placePath(p)} className="flex items-baseline justify-between gap-4 py-3 hover:text-pine dark:hover:text-sage">
                      <span className="font-medium">{p.name}</span>
                      <span className="truncate text-sm text-muted">{p.address.split(',')[0]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to={`/kham-pha?danh-muc=food&loai=${cur.sub}`}
                className="mt-4 inline-block border-b border-ink/40 pb-1 text-sm font-medium hover:border-ink"
              >
                {t.pick(`Tất cả quán ${cur.name.vi.toLowerCase()}`, `All places for ${cur.name.en.toLowerCase()}`)}
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
