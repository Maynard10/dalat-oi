import { Link } from 'react-router'
import { Seo } from '../components/Seo'
import { SearchBox } from '../features/search/SearchBox'
import { useT } from '../i18n/useT'

export default function NotFoundPage() {
  const t = useT()
  return (
    <div className="relative overflow-hidden">
      <Seo title="Không tìm thấy trang" description="Trang bạn tìm không tồn tại." noindex />
      <svg className="pointer-events-none absolute inset-0 h-full w-full text-sage/30 dark:text-pine/40" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M-50 ${420 - i * 34} C 150 ${340 - i * 40}, 300 ${470 - i * 30}, 450 ${380 - i * 36} S 750 ${300 - i * 28}, 860 ${360 - i * 34}`} fill="none" stroke="currentColor" strokeWidth="1.2" />
        ))}
      </svg>
      <div className="container-page relative flex min-h-[80svh] flex-col justify-center py-32">
        <p className="font-display text-[clamp(5rem,16vw,11rem)] leading-none text-pine/80 dark:text-sage/80">404</p>
        <h1 className="mt-4 max-w-xl text-[clamp(2rem,4.5vw,3.25rem)] leading-tight">{t.pick('Lạc giữa sương mù rồi', 'Lost in the fog')}</h1>
        <p className="mt-4 max-w-lg text-lg text-muted">
          {t.pick('Trang này không có, hoặc địa điểm đã được đổi đường dẫn. Thử tìm lại nhé.', 'This page doesn’t exist, or the place moved. Try searching.')}
        </p>
        <div className="mt-8 max-w-xl">
          <SearchBox placeholder={t('hero.search')} />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-primary">{t.pick('Về trang chủ', 'Go home')}</Link>
          <Link to="/kham-pha" className="btn btn-ghost">{t('nav.explore')}</Link>
        </div>
      </div>
    </div>
  )
}
