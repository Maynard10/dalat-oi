import { Link } from 'react-router'
import { Seo } from '../components/Seo'
import { IMAGE_CREDITS, PLACES } from '../data/places'
import { useT } from '../i18n/useT'

export default function CreditsPage() {
  const t = useT()
  const credits = Object.entries(IMAGE_CREDITS).sort(([a], [b]) => a.localeCompare(b))
  const domains = new Map<string, number>()
  for (const p of PLACES) for (const s of p.sources) {
    try {
      const h = new URL(s.url).hostname.replace(/^www\./, '')
      domains.set(h, (domains.get(h) ?? 0) + 1)
    } catch {
      /* ignore malformed */
    }
  }
  const topDomains = [...domains.entries()].sort((a, b) => b[1] - a[1])
  const lastChecked = PLACES.map((p) => p.lastChecked).sort().at(-1)

  return (
    <div className="container-page pb-10 pt-24 md:pt-32">
      <Seo title="Nguồn dữ liệu và bản quyền hình ảnh" description="Nguồn dữ liệu địa điểm, bản đồ, thời tiết và giấy phép của từng hình ảnh trên Đà Lạt Ơi!" />
      <div className="max-w-3xl">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] leading-[1]">{t.pick('Nguồn & bản quyền', 'Sources & credits')}</h1>
        <div className="mt-8 space-y-5 text-[1.0625rem] leading-[1.8]">
          <p>
            {t.pick(
              `Đà Lạt Ơi! có ${PLACES.length} địa điểm. Mỗi nơi đều có địa chỉ, tọa độ từ OpenStreetMap và ít nhất một nguồn tham khảo công khai, ghi ở cuối trang chi tiết. Mô tả do chúng tôi tự viết lại, không sao chép nguyên văn. Thông tin chưa xác minh được (giá, giờ mở cửa) sẽ hiện “Đang cập nhật” hoặc không hiện.`,
              `Đà Lạt Ơi! lists ${PLACES.length} places. Each has an address, OpenStreetMap coordinates and at least one public source, listed on its page. Descriptions are our own words. Unverified details (price, hours) show as “updating” or are hidden.`,
            )}
          </p>
          <p>
            {t.pick(
              'Chúng tôi không hiển thị điểm đánh giá hay lượt review vì chưa có nguồn cho phép dùng lại, và không gắn nhãn “đang hot” khi không có số liệu. Mục “Gợi ý nổi bật” được xếp theo số nguồn độc lập nhắc đến địa điểm.',
              'We show no ratings or review counts (no republishable source) and never label places “trending” without data. “Recommended” is ordered by how many independent sources mention a place.',
            )}
          </p>
          {lastChecked && (
            <p className="text-muted">
              {t.pick('Lần kiểm tra dữ liệu gần nhất', 'Data last checked')}: {new Date(lastChecked).toLocaleDateString(t.lang === 'en' ? 'en-GB' : 'vi-VN')}.
            </p>
          )}
        </div>

        <h2 className="mt-14 text-[2rem] leading-tight">{t.pick('Bản đồ và dữ liệu mở', 'Maps and open data')}</h2>
        <ul className="mt-4 space-y-2 leading-relaxed">
          <li>
            {t.pick('Tọa độ và địa chỉ', 'Coordinates and addresses')}: ©{' '}
            <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, ODbL.
          </li>
          <li>
            {t.pick('Nền bản đồ', 'Basemap')}: ©{' '}
            <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> {t.pick('(tile chuẩn)', '(standard tiles)')}.
          </li>
          <li>
            {t.pick('Thời tiết', 'Weather')}:{' '}
            <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>, CC BY 4.0.
          </li>
          <li>
            {t.pick('Phông chữ', 'Fonts')}: Fraunces, Be Vietnam Pro (SIL Open Font License). {t.pick('Biểu tượng', 'Icons')}: Lucide (ISC).
          </li>
        </ul>

        <h2 className="mt-14 text-[2rem] leading-tight">{t.pick('Nguồn tham khảo địa điểm', 'Place sources')}</h2>
        <p className="mt-3 text-muted">{t.pick('Các trang được trích dẫn nhiều nhất (số địa điểm):', 'Most cited sites (number of places):')}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {topDomains.slice(0, 40).map(([d, n]) => (
            <li key={d} className="rounded-full bg-surface px-3 py-1.5 text-sm">
              {d} <span className="text-muted tabular-nums">{n}</span>
            </li>
          ))}
        </ul>
      </div>

      <h2 className="mt-16 text-[2rem] leading-tight">{t.pick(`Hình ảnh (${credits.length})`, `Photos (${credits.length})`)}</h2>
      <p className="mt-3 max-w-3xl text-muted">
        {t.pick(
          'Toàn bộ ảnh lấy từ Wikimedia Commons theo giấy phép CC0, phạm vi công cộng, CC BY hoặc CC BY-SA, đã được nén lại sang WebP. Ảnh ghi “minh họa” chỉ thể hiện món ăn hoặc không khí chung, không phải ảnh chụp tại địa điểm cụ thể.',
          'All photos come from Wikimedia Commons under CC0, public domain, CC BY or CC BY-SA, re-encoded as WebP. Photos marked “illustrative” show a dish or mood, not the specific venue.',
        )}
      </p>
      <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-3 text-sm md:grid-cols-2">
        {credits.map(([key, c]) => (
          <li key={key} className="flex min-w-0 gap-3 border-b border-line pb-3">
            <img src={c.blur} alt="" className="h-12 w-16 shrink-0 rounded object-cover" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-medium">
                {c.alt}
                {c.illustrative && <span className="ml-2 text-xs font-normal text-muted">({t('common.illustrative')})</span>}
              </p>
              <p className="text-muted [overflow-wrap:anywhere]">
                {c.credit}, {c.license},{' '}
                <a className="underline" href={c.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {t.pick('nguồn', 'source')}
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-sm text-muted">
        {t.pick('Phát hiện thông tin sai hoặc ảnh cần gỡ? Hãy mở issue trên ', 'Spotted an error or a photo to remove? Open an issue on ')}
        <a className="underline" href="https://github.com/Maynard10/dalat-oi/issues" target="_blank" rel="noopener noreferrer">GitHub</a>.{' '}
        <Link to="/" className="underline">{t.pick('Về trang chủ', 'Back home')}</Link>
      </p>
    </div>
  )
}
