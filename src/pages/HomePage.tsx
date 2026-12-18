import { Seo } from '../components/Seo'
import { PLACES } from '../data/places'
import { FeaturedCarousel } from '../features/home/FeaturedCarousel'
import { FoodMenu } from '../features/home/FoodMenu'
import { GuideTeaser } from '../features/home/GuideTeaser'
import { Hero } from '../features/home/Hero'
import { InterestMosaic } from '../features/home/InterestMosaic'
import { MapTeaser } from '../features/home/MapTeaser'
import { PresetPlans } from '../features/home/PresetPlans'
import { Stories } from '../features/home/Stories'
import { WeatherNudge } from '../features/home/WeatherNudge'

export default function HomePage() {
  return (
    <>
      <Seo
        title="Đà Lạt Ơi! – Cẩm nang du lịch Đà Lạt, bản đồ và lịch trình"
        description={`Khám phá ${PLACES.length} địa điểm Đà Lạt: quán ăn, cà phê, săn mây, homestay, kèm bản đồ, thời tiết và công cụ lên lịch trình miễn phí.`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'Đà Lạt Ơi!',
          url: 'https://maynard10.github.io/dalat-oi/',
          inLanguage: 'vi',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://maynard10.github.io/dalat-oi/kham-pha?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <Hero />
      <InterestMosaic />
      <FeaturedCarousel />
      <Stories />
      <FoodMenu />
      <WeatherNudge />
      <PresetPlans />
      <MapTeaser />
      <GuideTeaser />
    </>
  )
}
