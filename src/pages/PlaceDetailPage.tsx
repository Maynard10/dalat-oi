import { CalendarClock, Clock, ExternalLink, MapPin, Timer, Users, Wallet } from 'lucide-react'
import { MapBoundary } from '../features/map/MapBoundary'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Lightbox } from '../components/media/Lightbox'
import { PlaceCover } from '../components/media/PlaceCover'
import { Picture } from '../components/media/Picture'
import { OpenBadge, PlaceCard, placePath } from '../components/place/PlaceCard'
import { PlaceActions } from '../components/place/PlaceActions'
import { Seo, SITE_URL } from '../components/Seo'
import { Reveal } from '../components/ui/Reveal'
import { AREAS, CATEGORY_BY_ID, subLabel } from '../data/categories'
import { getPlace, illustrationFor, IMAGE_CREDITS, nearby, similar } from '../data/places'
import { useT } from '../i18n/useT'
import type { Place } from '../types/place'
import { priceLabel } from '../utils/format'
import { formatDistance } from '../utils/geo'
import { hoursLabel } from '../utils/hours'
import NotFoundPage from './NotFoundPage'

const PlaceMap = lazy(() => import('../features/map/PlaceMap'))

const SCHEMA_TYPE: Record<Place['category'], string> = {
  attraction: 'TouristAttraction',
  viewpoint: 'TouristAttraction',
  food: 'Restaurant',
  cafe: 'CafeOrCoffeeShop',
  nightlife: 'TouristAttraction',
  stay: 'LodgingBusiness',
}

function Fact({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return (
    // dt/dd must be direct children of the group div inside <dl>; the icon lives inside dt.
    <div className="relative py-3 pl-8">
      <dt className="text-sm text-muted">
        <Icon className="absolute left-0 top-3.5 h-5 w-5 text-pine dark:text-sage" strokeWidth={1.6} aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  )
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null
  return (
    <section className="mt-10">
      <h2 className="text-[1.75rem] leading-tight">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((x) => (
          <li key={x} className="flex gap-3 leading-relaxed">
            <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" aria-hidden="true" />
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function PlaceDetailPage() {
  const { slug } = useParams()
  const place = slug ? getPlace(slug) : undefined
  const t = useT()
  const [lb, setLb] = useState<number | null>(null)
  const near = useMemo(() => (place ? nearby(place, 4) : []), [place])
  const like = useMemo(() => (place ? similar(place, 4) : []), [place])
  if (!place) return <NotFoundPage />

  const cat = CATEGORY_BY_ID[place.category]
  const area = AREAS.find((a) => a.id === place.area)
  const keys = place.images.map((i) => i.src)
  const ill = keys.length ? null : illustrationFor(place)
  const price = priceLabel(place, t('common.free'))
  const updating = t('common.updating')
  const ogKey = keys[0] ?? ill
  const ogImage = ogKey && IMAGE_CREDITS[ogKey] ? `${SITE_URL}/images/${ogKey}-960.webp` : undefined

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[place.category],
    name: place.name,
    description: place.shortDescription,
    address: { '@type': 'PostalAddress', streetAddress: place.address, addressLocality: 'Đà Lạt', addressRegion: 'Lâm Đồng', addressCountry: 'VN' },
    geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng },
    url: `${SITE_URL}${placePath(place)}/`,
    ...(place.isFree ? { isAccessibleForFree: true } : {}),
    ...(ogImage ? { image: ogImage } : {}),
  }

  return (
    <article className="pb-10">
      <Seo title={`${place.name} – ${t.lang === 'en' ? cat.en : cat.vi} Đà Lạt`} description={`${place.shortDescription} Địa chỉ: ${place.address}.`} image={ogImage} jsonLd={jsonLd} />

      {/* Gallery */}
      <div className="container-page pt-20 md:pt-24">
        <nav aria-label="Breadcrumb" className="py-4 text-sm text-muted">
          <ol className="flex flex-wrap gap-1.5">
            <li>
              <Link to="/" className="hover:text-ink">{t('nav.home')}</Link> /
            </li>
            <li>
              <Link to={`/kham-pha?danh-muc=${place.category}`} className="hover:text-ink">
                {t.lang === 'en' ? cat.en : cat.vi}
              </Link>{' '}
              /
            </li>
            <li aria-current="page" className="text-ink">{place.name}</li>
          </ol>
        </nav>
        {keys.length > 0 ? (
          <div className={`grid gap-2 overflow-hidden rounded-[1.5rem] ${keys.length > 1 ? 'md:grid-cols-3 md:grid-rows-2' : ''}`}>
            {keys.slice(0, 3).map((k, i) => (
              <button
                key={k}
                type="button"
                onClick={() => setLb(i)}
                className={`group relative block overflow-hidden ${i === 0 ? (keys.length > 1 ? 'md:col-span-2 md:row-span-2' : '') : 'hidden md:block'}`}
                aria-label={t.pick(`Xem ảnh lớn: ${place.images[i].alt}`, `View photo: ${place.images[i].alt}`)}
              >
                <Picture imageKey={k} alt={place.images[i].alt} priority={i === 0} sizes="(min-width: 768px) 66vw, 100vw" className={`w-full ${i === 0 ? 'aspect-[16/9] md:aspect-auto md:h-[34rem]' : 'h-full'}`} imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
              </button>
            ))}
          </div>
        ) : (
          <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] md:aspect-[21/8]">
            <PlaceCover place={place} priority size="lg" sizes="100vw" className="h-full w-full" />
          </div>
        )}
        <p className="mt-2 text-xs text-muted">
          {keys.length > 0 ? (
            <>
              {t('common.photo')}: {place.images[0].credit}, {place.images[0].license} ({' '}
              <a href={place.images[0].sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Wikimedia Commons</a> ).
            </>
          ) : ill ? (
            t.pick('Ảnh minh họa món ăn, không phải ảnh chụp tại quán. Chúng tôi chưa có ảnh được cấp phép của địa điểm này.', 'Illustrative dish photo, not taken at this venue.')
          ) : (
            t.pick('Chưa có ảnh được cấp phép của địa điểm này.', 'No licensed photo of this place yet.')
          )}
        </p>
      </div>

      <div className="container-page mt-10 grid gap-12 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <p className="text-muted">
            {t.lang === 'en' ? cat.en : cat.vi}
            {place.subcategories.length > 0 && `, ${place.subcategories.slice(0, 3).map((s) => subLabel(s, t.lang).toLowerCase()).join(', ')}`}
          </p>
          <h1 className="mt-2 text-[clamp(2.5rem,6vw,4.75rem)] leading-[0.98]">{place.name}</h1>
          <p className="mt-5 max-w-2xl font-display text-xl leading-snug text-muted md:text-2xl">
            {t.lang === 'en' && place.shortDescriptionEn ? place.shortDescriptionEn : place.shortDescription}
          </p>
          <div className="mt-7">
            <PlaceActions place={place} />
          </div>

          <section className="prose-dl mt-12 max-w-[68ch] text-[1.0625rem] leading-[1.75]">
            <h2 className="mb-4 text-[1.75rem] leading-tight">{t.pick('Giới thiệu', 'About')}</h2>
            <p>{place.description}</p>
            {t.lang === 'en' && <p className="mt-3 text-sm text-muted">Full description available in Vietnamese.</p>}
          </section>

          <Bullets title={place.category === 'food' || place.category === 'cafe' ? t.pick('Món nên thử', 'What to order') : ''} items={place.mustTry} />
          <Bullets title={t.pick('Trải nghiệm nổi bật', 'Highlights')} items={place.highlights} />
          <Bullets title={t.pick('Kinh nghiệm tổng hợp từ nguồn', 'Tips from our sources')} items={place.pros} />
          <Bullets title={t.pick('Những điều cần lưu ý', 'Good to know')} items={place.notes} />
        </div>

        <aside className="min-w-0 lg:col-span-4 lg:col-start-9">
          <div className="lg:sticky lg:top-28">
            <dl className="divide-y divide-line rounded-[1.25rem] bg-surface px-5 py-2">
              <Fact icon={MapPin} label={t.pick('Địa chỉ', 'Address')}>
                {place.address}
                {area && <span className="block text-sm text-muted">{t.lang === 'en' ? area.en : area.vi}</span>}
              </Fact>
              <Fact icon={Clock} label={t.pick('Giờ mở cửa', 'Opening hours')}>
                <span className="block">{hoursLabel(place, updating)}</span>
                {place.hours && place.hoursText && <span className="block text-sm text-muted">{place.hoursText}</span>}
                <OpenBadge place={place} />
              </Fact>
              <Fact icon={Wallet} label={t.pick('Giá tham khảo', 'Price guide')}>
                {price ?? updating}
                {place.priceNote && <span className="mt-1 block text-sm text-muted">{place.priceNote}</span>}
              </Fact>
              <Fact icon={CalendarClock} label={t.pick('Thời điểm nên ghé', 'Best time')}>
                {place.bestTime || updating}
              </Fact>
              <Fact icon={Timer} label={t.pick('Thời gian gợi ý', 'Suggested time')}>
                {place.durationMin >= 60 ? `${Math.round((place.durationMin / 60) * 10) / 10} ${t('common.hours')}` : `${place.durationMin} ${t('common.minutes')}`}
              </Fact>
              {place.suitableFor.length > 0 && (
                <Fact icon={Users} label={t.pick('Phù hợp với', 'Good for')}>
                  {place.suitableFor
                    .map((s) => ({ couple: t.pick('cặp đôi', 'couples'), family: t.pick('gia đình', 'families'), friends: t.pick('nhóm bạn', 'friends'), solo: t.pick('đi một mình', 'solo') })[s])
                    .join(', ')}
                </Fact>
              )}
            </dl>
            <p className="mt-3 px-1 text-xs text-muted">
              {t.pick('Đánh giá', 'Rating')}: {t.pick('chưa hiển thị (chưa có nguồn được phép dùng lại).', 'not shown (no republishable source).')}
            </p>
            <div className="mt-6 h-64 overflow-hidden rounded-[1.25rem] shadow-[0_0_0_1px_var(--line)]">
              <MapBoundary>
              <Suspense fallback={<div className="skeleton h-full w-full" />}>
                <PlaceMap places={[place]} cluster={false} quiet />
              </Suspense>
              </MapBoundary>
            </div>
          </div>
        </aside>
      </div>

      {/* Nearby + similar */}
      <div className="container-page mt-20">
        <Reveal>
          <h2 className="text-[clamp(1.875rem,3.5vw,2.75rem)] leading-tight">{t.pick('Gần đây', 'Nearby')}</h2>
        </Reveal>
        <ul className="mt-6 grid gap-x-6 sm:grid-cols-2">
          {near.map(({ place: p, km }) => (
            <li key={p.id} className="relative">
              <span className="absolute right-0 top-4 z-10 rounded-full bg-surface px-2.5 py-1 text-xs text-muted tabular-nums">{formatDistance(km, t.lang)}</span>
              <PlaceCard place={p} variant="row" />
            </li>
          ))}
        </ul>

        {like.length > 0 && (
          <>
            <Reveal>
              <h2 className="mt-16 text-[clamp(1.875rem,3.5vw,2.75rem)] leading-tight">{t.pick('Có thể bạn cũng thích', 'You may also like')}</h2>
            </Reveal>
            <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {like.map((p) => (
                <li key={p.id}>
                  <PlaceCard place={p} />
                </li>
              ))}
            </ul>
          </>
        )}

        <section className="mt-16 border-t border-line pt-8 text-sm text-muted">
          <h2 className="font-sans text-base font-semibold text-ink">{t.pick('Nguồn tham khảo', 'Sources')}</h2>
          <ul className="mt-3 space-y-1.5">
            {place.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-ink hover:underline">
                  {s.title}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            {t.pick('Tọa độ', 'Coordinates')}: {place.lat.toFixed(5)}, {place.lng.toFixed(5)} ({place.coordSource.startsWith('osm') ? 'OpenStreetMap' : place.coordSource}).{' '}
            {t.pick('Kiểm tra thông tin lần cuối', 'Last checked')}: {new Date(place.lastChecked).toLocaleDateString(t.lang === 'en' ? 'en-GB' : 'vi-VN')}.{' '}
            {t.pick('Thông tin có thể thay đổi, hãy xác nhận với địa điểm trước khi đến.', 'Details change; confirm with the venue before you go.')}
          </p>
        </section>
      </div>

      <Lightbox keys={keys} index={lb} onClose={() => setLb(null)} onIndex={setLb} />
    </article>
  )
}
