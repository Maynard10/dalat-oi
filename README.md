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
2. `npm run data:build`: gộp vào `src/data/places.json`, loại trùng và giữ nguyên ID cũ.
3. `npm run images`: tải ảnh Commons đã khai báo, chuyển sang WebP và ghi giấy phép. Chỉ nhận CC0, PD, CC BY, CC BY-SA.
4. `npm run data:validate`: kiểm tra thiếu trường, trùng tên, slug hoặc ID, tọa độ ngoài khu vực Đà Lạt, và ảnh thiếu.
5. `node scripts/credits-md.mjs`: cập nhật `IMAGE_CREDITS.md`.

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
