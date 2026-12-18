import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { PlaceCard } from '../../components/place/PlaceCard'
import { Reveal } from '../../components/ui/Reveal'
import { featuredPlaces } from '../../data/places'
import { useT } from '../../i18n/useT'

/** Draggable (mouse) / swipeable (touch) strip of editor's picks, with button and keyboard alternatives. */
export function FeaturedCarousel() {
  const t = useT()
  const places = featuredPlaces(12)
  const [ref, api] = useEmblaCarousel({ align: 'start', dragFree: true, containScroll: 'trimSnaps' })
  const [canPrev, setPrev] = useState(false)
  const [canNext, setNext] = useState(true)
  const sync = useCallback(() => {
    if (!api) return
    setPrev(api.canScrollPrev())
    setNext(api.canScrollNext())
  }, [api])
  useEffect(() => {
    if (!api) return
    sync()
    api.on('select', sync).on('reInit', sync).on('scroll', sync)
  }, [api, sync])

  return (
    <section className="pt-24 md:pt-32" aria-labelledby="featured-title">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 id="featured-title" className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02]">
              {t.pick('Gợi ý nổi bật', 'Editor’s picks')}
            </h2>
            <p className="mt-4 text-muted">
              {t.pick(
                'Những nơi được nhiều nguồn du lịch độc lập cùng giới thiệu. Kéo ngang hoặc vuốt để xem thêm.',
                'Places recommended by several independent travel sources. Drag or swipe for more.',
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => api?.scrollPrev()}
              disabled={!canPrev}
              className="btn btn-ghost btn-icon disabled:opacity-35"
              aria-label={t.pick('Xem địa điểm trước', 'Previous places')}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => api?.scrollNext()}
              disabled={!canNext}
              className="btn btn-ghost btn-icon disabled:opacity-35"
              aria-label={t.pick('Xem thêm địa điểm', 'More places')}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </Reveal>
      </div>
      <div
        className="mt-10 cursor-grab overflow-hidden pl-[max(1.25rem,calc((100vw-82.5rem)/2+2rem))] active:cursor-grabbing"
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label={t.pick('Gợi ý nổi bật', 'Editor’s picks')}
      >
        <ul className="flex gap-4 pr-5 md:gap-5">
          {places.map((p, i) => (
            <li key={p.id} className="w-[72vw] shrink-0 xs:w-[58vw] sm:w-[40vw] lg:w-[22rem]">
              <PlaceCard place={p} variant="portrait" priority={i < 2} />
            </li>
          ))}
          <li className="flex w-[60vw] shrink-0 items-center justify-center sm:w-[16rem]">
            <Link to="/kham-pha" className="font-display text-2xl underline decoration-1 underline-offset-8 hover:decoration-2">
              {t.pick('Xem tất cả địa điểm', 'See all places')}
            </Link>
          </li>
        </ul>
      </div>
    </section>
  )
}
