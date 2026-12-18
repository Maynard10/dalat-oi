import { lazy, Suspense } from 'react'
import { Seo } from '../components/Seo'
import { PLACES } from '../data/places'
import { Hero } from '../features/home/Hero'

// Sections under the hero load as a separate chunk, requested when the home page first renders.
const BelowFold = lazy(() => import('../features/home/BelowFold'))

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
      <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}>
        <BelowFold />
      </Suspense>
    </>
  )
}
