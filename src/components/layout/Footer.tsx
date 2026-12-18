import { Link } from 'react-router'
import { useT } from '../../i18n/useT'
import { PLACES } from '../../data/places'
import { Logo } from './Logo'

function Contours() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          d={`M-50 ${330 - i * 18} C 150 ${250 - i * 22}, 260 ${360 - i * 14}, 420 ${270 - i * 20} S 700 ${190 - i * 12}, 860 ${260 - i * 19}`}
          fill="none"
          stroke="#a8bba2"
          strokeWidth="1"
        />
      ))}
    </svg>
  )
}

export function Footer() {
  const t = useT()
  const year = new Date().getFullYear()
  const cols = [
    {
      title: t.pick('Khám phá', 'Explore'),
      links: [
        ['/kham-pha?danh-muc=attraction', t.pick('Tham quan', 'Sights')],
        ['/kham-pha?danh-muc=viewpoint', t.pick('Săn mây & ngắm cảnh', 'Clouds & views')],
        ['/kham-pha?danh-muc=food', t.pick('Quán ăn', 'Eateries')],
        ['/kham-pha?danh-muc=cafe', t.pick('Cà phê', 'Cafés')],
        ['/kham-pha?danh-muc=nightlife', t.pick('Đà Lạt về đêm', 'After dark')],
        ['/kham-pha?danh-muc=stay', t.pick('Lưu trú', 'Stays')],
      ],
    },
    {
      title: t.pick('Công cụ', 'Tools'),
      links: [
        ['/ban-do', t.pick('Bản đồ', 'Map')],
        ['/lich-trinh', t.pick('Lên lịch trình', 'Trip planner')],
        ['/hom-nay-di-dau', t.pick('Hôm nay đi đâu?', 'Where to today?')],
        ['/thoi-tiet', t.pick('Thời tiết Đà Lạt', 'Weather')],
        ['/cam-nang#chi-phi', t.pick('Tính chi phí chuyến đi', 'Trip cost calculator')],
        ['/yeu-thich', t.pick('Bộ sưu tập của bạn', 'Your collections')],
      ],
    },
    {
      title: t.pick('Về trang này', 'About'),
      links: [
        ['/cam-nang', t.pick('Cẩm nang du lịch', 'Travel guide')],
        ['/nguon', t.pick('Nguồn dữ liệu & ảnh', 'Data & photo credits')],
      ],
    },
  ]
  return (
    <footer className="relative isolate mt-24 overflow-hidden bg-forest pb-28 pt-16 text-cream lg:pb-12">
      <Contours />
      <div className="container-page relative grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-5 max-w-sm font-display text-2xl leading-snug text-cream/90">{t('site.slogan')}</p>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-cream/70">
            {t.pick(
              `${PLACES.length} địa điểm được tổng hợp từ nguồn công khai và đối chiếu tọa độ với OpenStreetMap. Giá và giờ mở cửa có thể thay đổi, hãy kiểm tra lại trước khi đi.`,
              `${PLACES.length} places compiled from public sources and cross-checked against OpenStreetMap. Prices and hours change, so check before you go.`,
            )}
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="md:col-span-2 first-of-type:md:col-start-7">
            <h2 className="font-sans text-sm font-semibold text-sage">{c.title}</h2>
            <ul className="mt-4 space-y-1">
              {c.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-1.5 text-sm text-cream/85 hover:text-cream hover:underline hover:underline-offset-4">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page relative mt-14 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-cream/60 md:flex-row md:justify-between">
        <p>© {year} Đà Lạt Ơi! {t.pick('Dự án cộng đồng, phi lợi nhuận.', 'A non-commercial community project.')}</p>
        <p>
          {t.pick('Bản đồ', 'Maps')} © OpenStreetMap contributors, © CARTO. {t.pick('Thời tiết', 'Weather')}: Open-Meteo.{' '}
          {t.pick('Ảnh', 'Photos')}: Wikimedia Commons.
        </p>
      </div>
    </footer>
  )
}
