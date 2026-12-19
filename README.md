# Đà Lạt Ơi!

> Một chút bình yên giữa thành phố ngàn hoa.

Website du lịch Đà Lạt: tìm địa điểm tham quan, quán ăn, cà phê, điểm săn mây và chỗ ở; xem tất cả trên bản đồ; tự tạo lịch trình nhiều ngày rồi xuất PDF hoặc gửi link cho bạn bè. Chạy hoàn toàn tĩnh trên GitHub Pages, không cần backend, không dùng dịch vụ trả phí.

**Website:** https://maynard10.github.io/dalat-oi/

## Tính năng

- **Trang chủ:** hero toàn màn hình có lớp sương động và nhiệt độ Đà Lạt theo thời gian thực. Ô tìm kiếm gợi ý ngay khi gõ. Ngoài ra có: 8 nhóm sở thích, carousel "Gợi ý nổi bật" kéo/vuốt được, chuyên mục tạp chí "Có một Đà Lạt rất khác", "Hôm nay ăn gì?", 8 lịch trình mẫu, bản đồ thu nhỏ và cẩm nang.
- **Khám phá:**
  - Tìm kiếm có hoặc không dấu, chấp nhận gõ sai nhẹ (Fuse.js).
  - Lọc theo danh mục, phong cách, giá, khu vực, khoảng cách, đang mở cửa, miễn phí, chỗ đậu xe, cặp đôi, gia đình, view đẹp, thời điểm, trong nhà/ngoài trời. Lọc được nhiều điều kiện cùng lúc.
  - Mọi bộ lọc lưu trên URL, nên chia sẻ hay tải lại đều giữ nguyên.
  - Ba kiểu xem: lưới, danh sách, bản đồ.
- **Chi tiết địa điểm:**
  - URL riêng, mở trực tiếp được (đã prerender), có gallery và lightbox.
  - Thông tin: giờ mở cửa, giá, thời điểm nên ghé, lưu ý, địa điểm gần đó và tương tự, nguồn tham khảo, ngày kiểm tra.
  - Nút: chỉ đường Google Maps, lưu, thêm vào lịch trình, chia sẻ, sao chép link.
- **Bản đồ:**
  - Leaflet, nền tile chuẩn của OpenStreetMap (không cần API key).
  - Marker theo danh mục, gom cụm, popup có ảnh.
  - Danh sách đồng bộ với bản đồ: rê chuột vào một mục thì marker tương ứng sáng lên.
  - Định vị chỉ khi bạn bấm, lọc bán kính 1/3/5/10 km.
- **Lịch trình thông minh** (thuật toán chạy trên trình duyệt, không dùng AI trả phí):
  - Gom điểm gần nhau trong cùng một buổi, hạn chế đi vòng ngược.
  - Ưu tiên theo sở thích, kiểm tra giờ mở cửa khi có dữ liệu, cân ngân sách.
  - Chia bữa ăn và nghỉ ngơi theo sáng, trưa, chiều, tối.
  - Timeline kéo thả (dnd-kit, có nút thay thế cho người không kéo được); thêm, xóa, đổi địa điểm; xem lộ trình trên bản đồ; tổng chi phí.
  - Tự lưu LocalStorage, xuất PDF tiếng Việt, chia sẻ bằng link.
- **Tính năng thêm:**
  - "Hôm nay đi đâu?" chọn ngẫu nhiên có hiệu ứng.
  - Thời tiết và dự báo 7 ngày (Open-Meteo) kèm gợi ý theo thời tiết.
  - Bộ sưu tập yêu thích: Muốn đi, Đã đi, Quán ăn yêu thích, Chuyến đi sắp tới, và bộ sưu tập tự tạo.
  - Công cụ tính chi phí chuyến đi; chế độ sáng/tối có ghi nhớ; tiếng Việt và tiếng Anh.
  - PWA: cài lên màn hình và mở lịch trình đã lưu khi offline.
- **Trung thực dữ liệu:**
  - Không hiển thị điểm đánh giá vì chưa có nguồn cho phép dùng lại.
  - Không gắn nhãn "đang hot" khi thiếu bằng chứng.
  - Giá và giờ chưa xác minh hiện "Đang cập nhật".
  - Ảnh minh họa được ghi rõ là minh họa.

## Công nghệ

React 19, Vite 8, TypeScript, Tailwind CSS 4, Motion, React Router, Zustand, Fuse.js, Embla Carousel, dnd-kit, Leaflet + markercluster, jsPDF, Lucide. Kiểm thử bằng Vitest và Playwright. CI/CD bằng GitHub Actions và GitHub Pages.

## Chạy trên máy

Cần Node.js 20.19 trở lên.

```bash
npm install
npm run dev          # http://localhost:5173/dalat-oi/
npm run lint
npm run typecheck
npm test             # unit test (Vitest)
npm run build        # build + prerender từng trang + sitemap.xml vào dist/
npx playwright install chromium && npm run test:e2e
```

## Cấu trúc

```
src/
  components/   UI dùng chung (ảnh, thẻ địa điểm, sheet, SEO, layout)
  data/         places.json, image-credits.json, danh mục, nội dung biên tập
  features/     home, explore, map, planner, search, weather, guide
  pages/        các trang (lazy-load theo route)
  stores/       Zustand: yêu thích, lịch trình, tùy chọn, vị trí (không lưu)
  services/     thời tiết (Open-Meteo)
  utils/ types/ styles/ i18n/ layouts/
scripts/        build-data, validate-data, fetch-images, prerender, make-icons
research/       dữ liệu nghiên cứu gốc theo nhóm danh mục
tests/unit      Vitest
tests/e2e       Playwright
```

## Cập nhật địa điểm

1. Thêm hoặc sửa địa điểm trong file `research/places-*.json` phù hợp, theo đúng cấu trúc của các mục đã có (xem `research/BRIEF.md`).
   - Tọa độ nên lấy từ OpenStreetMap, ghi vào `coordSource`.
   - Phải có ít nhất một nguồn trong `sources`.
   - Không có giá hoặc giờ đã xác minh thì để `null`.
   - Luôn để `rating` là `null`.
2. `npm run data:build`: gộp vào `src/data/places.json`, loại trùng và giữ nguyên ID cũ, rồi chạy `scripts/enrich-data.mjs`.
   - Script này suy ra đơn vị giá, nguồn và ngày của giá, loại bữa ăn và giờ mở cửa theo ca.
   - Nguồn đầu vào: `priceNote` và `hoursText` đã có nguồn, cùng các chỉnh tay trong `research/enrichment.json`.
3. `npm run images`: tải ảnh Commons đã khai báo, chuyển sang WebP và ghi giấy phép. Chỉ nhận CC0, PD, CC BY, CC BY-SA.
4. `npm run data:validate`: kiểm tra thiếu trường, trùng tên, slug hoặc ID, tọa độ ngoài khu vực Đà Lạt, và ảnh thiếu, rồi chạy audit ở chế độ nghiêm ngặt (CI dừng nếu có lỗi).
   - `npm run data:audit` ghi báo cáo đầy đủ, gồm độ phủ và cảnh báo, vào `research/data-audit.md`.
5. `node scripts/credits-md.mjs`: cập nhật `IMAGE_CREDITS.md`.

## Cách tính chi phí lịch trình

- Ngân sách là giới hạn cứng, tính theo người cho mỗi ngày.
  - Gồm ăn uống và vé; không gồm lưu trú và di chuyển.
  - Mỗi lựa chọn luôn chừa tiền cho các bữa chính còn lại. Nếu thiếu tiền thì đổi sang nơi rẻ hơn hoặc bỏ điểm tùy chọn.
- Điểm bạn ghim không bao giờ bị bỏ. Nếu riêng chúng đã vượt ngân sách, trang hiện số tiền vượt của từng ngày.
- Giá có đơn vị (`priceUnit`):
  - người, món: theo đầu người;
  - cái: 2 cái mỗi người;
  - nồi: mặc định 3 người/nồi. Các quán lẩu đã chỉnh tay dùng giả định 2–4 người/nồi (nguồn VnExpress chỉ nói một nồi đủ cho 2 người), nên nhóm 2 người tính 1 nồi, nhóm 6 người tính 2 nồi;
  - phòng: 2 người; nhóm, xe: 4 người.
  - Ví dụ: lẩu 250.000đ/nồi cho 2 người là 125.000đ/người, không phải 250.000đ/người.
- Nơi chưa có giá được ước tính và luôn ghi rõ là ước tính.
  - Cách ước tính: lấy trung vị của nơi cùng loại (cần ít nhất 3 mẫu), nếu không thì dùng mức mặc định theo bữa.
  - Mức mặc định: sáng 35k, trưa 60k, tối 80k; ăn vặt, tráng miệng, đồ uống 25k.
- Thời gian và quãng đường di chuyển là ước tính: khoảng cách đường chim bay nhân hệ số đường phố, chưa phải định tuyến thật.
  - Giới hạn mỗi chặng: đi bộ 1,2 km (chỉnh được), xe máy 20 km, ô tô 25 km.
- Giờ mở cửa có thể nhiều ca (nghỉ trưa), qua nửa đêm hoặc theo thứ.
  - Khi các nguồn ghi khác nhau, lịch trình chỉ dùng khoảng giờ mà mọi nguồn đều nói đang mở.

## Phân tích sử dụng (tùy chọn)

Mặc định website không gửi dữ liệu sử dụng đi đâu.

- Muốn bật: build với `VITE_ANALYTICS_ENDPOINT` trỏ tới máy chủ thống kê của bạn (ví dụ Plausible hoặc Umami tự host).
- Trình duyệt bật Do Not Track hoặc Global Privacy Control thì không gửi.
- Không bao giờ gửi vị trí hay thông tin định danh.

## Deploy

Mỗi lần push lên nhánh `main`, GitHub Actions (`.github/workflows/deploy.yml`) chạy lint, typecheck, kiểm tra dữ liệu, unit test, build, E2E, rồi deploy lên GitHub Pages.

```bash
git add -A
git commit -m "Cập nhật địa điểm"
git push
```

Base path mặc định là `/dalat-oi/`. Để deploy dưới tên repository khác, đặt biến `BASE_PATH` khi build và sửa `SITE_URL` (`src/components/Seo.tsx`, `scripts/prerender.mjs`) cùng `public/404.html`.

## Nguồn dữ liệu

- Tọa độ và địa chỉ: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), đối chiếu Wikidata khi có.
- Mô tả: tự viết lại từ các nguồn công khai (trang chính thức, báo, blog du lịch). Danh sách nguồn ghi trên từng trang địa điểm.
- Nền bản đồ: tile chuẩn © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), dùng theo [chính sách tile](https://operations.osmfoundation.org/policies/tiles/).
- Thời tiết: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).
- Phông chữ: Fraunces, Be Vietnam Pro (SIL OFL). Biểu tượng: Lucide (ISC).

## Nguồn hình ảnh

Toàn bộ ảnh lấy từ Wikimedia Commons theo giấy phép mở. Danh sách tác giả và giấy phép của từng ảnh nằm trong [IMAGE_CREDITS.md](IMAGE_CREDITS.md) và trang `/nguon` của website.

## Giấy phép

Mã nguồn: MIT. Ảnh và dữ liệu giữ nguyên giấy phép gốc như đã ghi ở trên.
