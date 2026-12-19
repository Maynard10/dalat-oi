#!/usr/bin/env node
/**
 * Post-build static prerender for GitHub Pages.
 * For every route writes dist/<route>/index.html with its own <title>, description,
 * canonical, Open Graph tags, JSON-LD and a readable content snapshot inside #root
 * (React's createRoot replaces it on load). Also writes sitemap.xml.
 * Direct visits/reloads of these URLs return 200 instead of going through 404.html.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE = (process.env.SITE_URL ?? 'https://maynard10.github.io/dalat-oi').replace(/\/$/, '')
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const places = JSON.parse(readFileSync(join(root, 'src/data/places.json'), 'utf8'))
const credits = JSON.parse(readFileSync(join(root, 'src/data/image-credits.json'), 'utf8'))

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const CAT_VI = { attraction: 'Điểm tham quan', viewpoint: 'Săn mây & ngắm cảnh', food: 'Quán ăn', cafe: 'Cà phê', nightlife: 'Về đêm', stay: 'Lưu trú' }
const SCHEMA = { attraction: 'TouristAttraction', viewpoint: 'TouristAttraction', food: 'Restaurant', cafe: 'CafeOrCoffeeShop', nightlife: 'TouristAttraction', stay: 'LodgingBusiness' }

function page({ path, title, description, image, jsonLd, body, noindex }) {
  const full = title.includes('Đà Lạt Ơi!') ? title : `${title} | Đà Lạt Ơi!`
  const url = `${SITE}${path}/`
  const img = image ?? `${SITE}/og-image.jpg`
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(full)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(full)}" />`)
    .replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(description)}" />`)
    .replace(/<meta property="og:image" [^>]*>/, `<meta property="og:image" content="${esc(img)}" />`)
  const head = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : '',
    jsonLd ? `<script type="application/ld+json" id="ld-json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '',
  ].join('\n    ')
  html = html.replace('</head>', `    ${head}\n  </head>`)
  html = html.replace('<div id="root"></div>', `<div id="root"><main style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${body}</main></div>`)
  const file = join(dist, path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const link = (href, text) => `<a href="${esc(SITE + href)}">${esc(text)}</a>`
const nav = `<p>${link('/', 'Trang chủ')} / ${link('/kham-pha', 'Khám phá')} / ${link('/ban-do', 'Bản đồ')} / ${link('/lich-trinh', 'Lịch trình')} / ${link('/cam-nang', 'Cẩm nang')}</p>`

const STATIC = [
  ['/kham-pha', 'Khám phá địa điểm Đà Lạt', `Tìm địa điểm ở Đà Lạt theo khu vực, giá, giờ mở cửa và khoảng cách. ${places.length} địa điểm có địa chỉ và nguồn tham khảo.`],
  ['/ban-do', 'Bản đồ du lịch Đà Lạt', `Bản đồ tương tác ${places.length} địa điểm ở Đà Lạt: quán ăn, cà phê, săn mây, lưu trú. Tìm quanh vị trí của bạn và chỉ đường bằng Google Maps.`],
  ['/lich-trinh', 'Lên lịch trình du lịch Đà Lạt', 'Tạo lịch trình Đà Lạt theo số ngày, ngân sách và sở thích từ địa điểm thật. Kéo thả để chỉnh, xem trên bản đồ, xuất PDF và chia sẻ.'],
  ['/cam-nang', 'Cẩm nang du lịch Đà Lạt', 'Kinh nghiệm du lịch Đà Lạt: thời điểm nên đi, di chuyển, trang phục, an toàn và công cụ tính chi phí chuyến đi.'],
  ['/thoi-tiet', 'Thời tiết Đà Lạt hôm nay và 7 ngày tới', 'Nhiệt độ, độ ẩm, khả năng mưa và dự báo 7 ngày ở Đà Lạt, kèm gợi ý nên đi đâu theo thời tiết. Dữ liệu từ Open-Meteo.'],
  ['/hom-nay-di-dau', 'Hôm nay đi đâu ở Đà Lạt?', 'Không biết đi đâu? Chọn ngẫu nhiên một quán ăn, quán cà phê hay điểm vui chơi ở Đà Lạt chỉ với một lần bấm.'],
  ['/nguon', 'Nguồn dữ liệu và bản quyền hình ảnh', 'Nguồn dữ liệu địa điểm, bản đồ, thời tiết và giấy phép của từng hình ảnh trên Đà Lạt Ơi!'],
]
for (const [path, title, description] of STATIC) page({ path, title, description, body: `<h1>${esc(title)}</h1><p>${esc(description)}</p>${nav}` })
page({ path: '/yeu-thich', title: 'Địa điểm yêu thích', description: 'Bộ sưu tập địa điểm Đà Lạt bạn đã lưu.', noindex: true, body: '<h1>Yêu thích</h1>' })

// Home: list categories with links so crawlers can reach every place page
const byCat = Object.entries(CAT_VI)
  .map(([c, label]) => `<h2>${esc(label)}</h2><ul>${places.filter((p) => p.category === c).map((p) => `<li>${link(`/dia-diem/${p.slug}`, p.name)}</li>`).join('')}</ul>`)
  .join('')
writeFileSync(
  join(dist, 'index.html'),
  template
    .replace('</head>', `    <link rel="canonical" href="${SITE}/" />\n    <meta property="og:url" content="${SITE}/" />\n    <script type="application/ld+json" id="ld-json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Đà Lạt Ơi!', url: `${SITE}/`, inLanguage: 'vi', potentialAction: { '@type': 'SearchAction', target: `${SITE}/kham-pha?q={search_term_string}`, 'query-input': 'required name=search_term_string' } })}</script>\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root"><main style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"><h1>Đà Lạt Ơi!</h1><p>Một chút bình yên giữa thành phố ngàn hoa. Đi qua những con dốc nhỏ, tìm một chút bình yên giữa ngàn thông.</p>${nav}${byCat}</main></div>`),
)

for (const p of places) {
  const key = p.images?.length ? `${p.id}-0` : null
  const image = key && credits[key] ? `${SITE}/images/${key}-960.webp` : undefined
  const path = `/dia-diem/${p.slug}`
  const price = p.isFree ? 'Miễn phí' : p.priceMin != null ? `${p.priceMin.toLocaleString('vi-VN')}${p.priceMax && p.priceMax !== p.priceMin ? `–${p.priceMax.toLocaleString('vi-VN')}` : ''} đ` : null
  page({
    path,
    title: `${p.name} – ${CAT_VI[p.category]} Đà Lạt`,
    description: `${p.shortDescription} Địa chỉ: ${p.address}.`,
    image,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': SCHEMA[p.category],
      name: p.name,
      description: p.shortDescription,
      address: { '@type': 'PostalAddress', streetAddress: p.address, addressLocality: 'Đà Lạt', addressRegion: 'Lâm Đồng', addressCountry: 'VN' },
      geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lng },
      url: `${SITE}${path}`,
      ...(p.isFree ? { isAccessibleForFree: true } : {}),
      ...(image ? { image } : {}),
    },
    body: [
      `<p>${link('/', 'Đà Lạt Ơi!')} / ${link(`/kham-pha?danh-muc=${p.category}`, CAT_VI[p.category])}</p>`,
      `<h1>${esc(p.name)}</h1>`,
      `<p><strong>${esc(p.shortDescription)}</strong></p>`,
      `<p>${esc(p.description)}</p>`,
      `<p>Địa chỉ: ${esc(p.address)}</p>`,
      `<p>Giờ mở cửa: ${esc(p.hoursText || 'Đang cập nhật')}</p>`,
      `<p>Giá tham khảo: ${esc(price ?? 'Đang cập nhật')}</p>`,
      p.highlights?.length ? `<h2>Trải nghiệm nổi bật</h2><ul>${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : '',
      `<h2>Nguồn tham khảo</h2><ul>${p.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>`,
    ].join(''),
  })
}

const today = new Date().toISOString().slice(0, 10)
const urls = ['/', ...STATIC.map((s) => s[0]), ...places.map((p) => `/dia-diem/${p.slug}`)]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => {
      const p = places.find((x) => `/dia-diem/${x.slug}` === u)
      return `  <url><loc>${SITE}${u === '/' ? '/' : `${u}/`}</loc><lastmod>${p?.lastChecked?.slice(0, 10) ?? today}</lastmod></url>`
    })
    .join('\n')}\n</urlset>\n`,
)
if (!existsSync(join(dist, '404.html'))) console.warn('warning: dist/404.html missing')
console.log(`prerendered ${urls.length + 1} pages, sitemap with ${urls.length} URLs`)

// Stamp the service worker with this build's id (hash of the built entry HTML, which names every hashed
// asset). A new deploy therefore installs a new worker that drops the old caches.
{
  const swFile = join(dist, 'sw.js')
  const sw = readFileSync(swFile, 'utf8')
  if (!sw.includes('__BUILD_ID__')) throw new Error('sw.js has no __BUILD_ID__ placeholder')
  const id = createHash('sha256').update(template).digest('hex').slice(0, 10)
  writeFileSync(swFile, sw.replace('__BUILD_ID__', id))
  console.log(`sw.js version ${id}`)
}
