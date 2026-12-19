# Tiến độ dự án Đà Lạt Ơi!

## Đã hoàn thành

- [x] Phase 1–2: Môi trường và nghiên cứu dữ liệu.
  - 119 địa điểm từ 4 nhóm nghiên cứu: 30 tham quan, 10 săn mây/ngắm cảnh, 30 quán ăn, 26 cà phê, 11 về đêm, 12 lưu trú.
  - Tọa độ lấy từ OSM, mỗi nơi có nguồn tham khảo.
- [x] Phase 3: Design system "Sổ tay đi trốn" (`design-system/MASTER.md`).
- [x] Phase 4: Khởi tạo dự án Vite, React, TS, Tailwind 4, Motion, Router, Zustand.
- [x] Phase 5: Trang chủ.
  - Hero sương mù có nhiệt độ thật.
  - Các mục: sở thích, Gợi ý nổi bật, Có một Đà Lạt rất khác, Hôm nay ăn gì, lịch trình mẫu, bản đồ, cẩm nang.
- [x] Phase 6: Trang Khám phá (bộ lọc lưu trên URL, ba chế độ xem) và trang Chi tiết (gallery, lightbox, hành động, JSON-LD).
- [x] Phase 7: Bản đồ Leaflet với cluster, hover đồng bộ, định vị và bán kính.
- [x] Phase 8: Lịch trình thông minh: thuật toán, timeline kéo thả, đổi địa điểm, bản đồ lộ trình, PDF tiếng Việt, link chia sẻ.
- [x] Phase 9: Hôm nay đi đâu, Thời tiết 7 ngày, Yêu thích nhiều bộ sưu tập, Tính chi phí, Dark mode, PWA.
- [x] SEO: prerender từng trang (meta, OG, canonical, JSON-LD), sitemap.xml, robots.txt, ảnh OG, favicon.
- [x] Kiểm thử:
  - Script kiểm tra dữ liệu, 27 unit test, bộ Playwright E2E cho desktop và mobile.
  - Workflow GitHub Actions.

- [x] Phase 12–13: Push lên GitHub (Maynard10/dalat-oi), deploy GitHub Pages bằng Actions. Build, E2E (desktop + mobile) và deploy đều xanh.
- [x] Phase 14: Kiểm tra bản live.
  - Đã sửa: bản đồ (markercluster v2, tile OSM vì CARTO đòi API key, chiều cao bản đồ), tràn ngang trên mobile (bộ lọc, Yêu thích, Nguồn), so sánh giá.
  - E2E kiểm tra không tràn ngang trên 11 trang ở mobile.
- [x] Ảnh: 61 ảnh Wikimedia Commons đã tải và ghi nguồn (`IMAGE_CREDITS.md`).
- [x] Lighthouse: workflow `lighthouse.yml` (chạy thủ công) đo bản live, kết quả ở tab Actions.

## Ghi chú môi trường

Máy phát triển (Windows) bật Smart App Control, chặn binary native của rolldown và oxlint.
Lint, build, Vitest và E2E vì vậy chạy trên GitHub Actions (Ubuntu). Ở máy local chỉ chạy được typecheck (`tsc -b`) và các script Node.

## Còn lại / hạn chế

- Lighthouse (đo 19/12/2026 trên bản live, Lighthouse 12, workflow `lighthouse.yml`):
  - Desktop: Performance 99, Accessibility 100, Best Practices 100, SEO 100 (4 trang).
  - Mobile: Performance 76–82, Accessibility 100, Best Practices 100, SEO 100.
  - Mobile chưa đạt 90 vì bundle JS chính ~245 kB gzip (React, Motion, Router và dữ liệu 119 địa điểm) phải tải xong mới hiển thị. Hướng cải thiện: prerender HTML hiển thị được (SSR), tách dữ liệu chi tiết địa điểm ra file JSON tải theo trang.
- Ảnh thật mới có cho một phần địa điểm, chủ yếu điểm tham quan.
  - Quán ăn và cà phê phần lớn chưa có ảnh Commons đúng địa điểm, nên dùng ảnh minh họa món ăn (có ghi rõ) hoặc bìa postcard.
- Chưa có điểm đánh giá: không tìm được nguồn cho phép tái sử dụng.
- Danh mục về đêm và lưu trú mới vừa đủ chỉ tiêu tối thiểu.
- Thời gian di chuyển trong lịch trình chỉ là ước tính theo đường chim bay. Lộ trình thực tế xem qua link Google Maps.

## Đợt sửa lỗi 12/2026 (theo báo cáo kiểm thử thực tế)

### Phase 1 – Thuật toán (xong)
- Ngân sách là ràng buộc cứng: mỗi lựa chọn chừa tiền cho các bữa chính còn lại (theo quán rẻ nhất chưa dùng); điểm tùy chọn bị bỏ thay vì vượt; nếu không có bữa chính vừa túi tiền thì quay lui bỏ điểm tham quan ngay trước để tìm lại; sau cùng đổi sang nơi rẻ hơn hoặc bỏ điểm tùy chọn. Điểm ghim không bao giờ bị bỏ.
- `analyzeTrip` tính lại sau mỗi chỉnh sửa: tổng theo ngày và cả chuyến, phần trăm, số tiền còn lại hoặc vượt, chặng quá xa, giờ đóng cửa, bữa chính sai loại. Giao diện có thanh ngân sách và cảnh báo số tiền vượt.
- Bữa ăn: trường `mealTypes` (breakfast, lunch, dinner, snack, dessert, drink, late-night). Bữa chính chỉ nhận quán phục vụ bữa đó; kem, chè, sữa đậu nành vào mục "Ăn vặt, tráng miệng".
- Giá theo đơn vị: `priceUnit` (person, dish, item, pot, group, room, vehicle), `servingsMin/Max`, `priceSource`, `priceLastVerified`. Lẩu 668 cho 2 người: 250.000đ/nồi → 125.000đ/người.
- Giá chưa biết: ước tính theo trung vị subcategory/loại bữa (≥ 3 mẫu) hoặc mức mặc định, luôn ghi "ước tính".
- Di chuyển: giới hạn mỗi chặng theo phương tiện (đi bộ 1,2 km, xe máy 20 km, ô tô 25 km, chỉnh được), đi bộ giữ trong bán kính quanh nơi ở, phạt quay ngược hướng, mỗi ngày (xe) gom quanh một khu.
- Giờ mở cửa: `schedule` nhiều ca/ngày, nghỉ trưa, qua nửa đêm, theo thứ trong tuần; kiểm tra cả thời lượng ghé, chờ tới giờ mở khi tính lại.
- Tìm kiếm: chia khớp chính xác (tên, loại, phong cách, tags) và gợi ý liên quan (tách riêng), từ đồng nghĩa (cf → cà phê, chill → yên tĩnh…), không còn trả hostel/đồi cho "banh can".
- Link chia sẻ được kiểm tra và giới hạn giá trị (dữ liệu từ URL là không tin cậy).

### Kiểm thử
- 92 unit test, gồm test hồi quy cho từng lỗi đã báo và 1.000 lịch trình ngẫu nhiên (`tests/unit/planner-fuzz.test.ts`, đổi số lượng bằng `FUZZ_CASES`).
- Kết quả fuzz: 3.920 ngày, 252 ngày vượt ngân sách. Tất cả đều có cảnh báo, không còn điểm tùy chọn nào để bỏ. Toàn bộ thuộc chuyến dài (5–7 ngày) với ngân sách thấp: dữ liệu chỉ có 30 quán ăn và không xếp trùng, nên các quán rẻ hết dần.

### Phase 2 – Chuẩn hóa dữ liệu (xong)
- `scripts/audit-data.mjs` kiểm tra:
  - dữ liệu thiếu, tọa độ ngoài Đà Lạt, trùng id/slug/tên/tọa độ (quán chung một địa chỉ chỉ là cảnh báo);
  - giá: đơn vị, giá trị vô lý, min > max, miễn phí mà có giá, miễn phí hay chưa biết giá, nguồn và ngày của giá;
  - giờ mở cửa: định dạng ca và thứ, `hours` khớp `schedule`;
  - ảnh: giấy phép và file .webp đủ kích cỡ;
  - URL nguồn; dữ liệu cũ (kiểm tra > 12 tháng, giá > 2 năm);
  - lặp từ (bỏ qua từ láy đúng như "xa xa"), khoảng trắng, ngoặc; cấm rating chưa có nguồn.
- Lệnh:
  - `npm run data:audit` ghi `research/data-audit.md`;
  - `npm run data:validate` (CI) dừng khi audit có lỗi.
- Đã sửa 3 lỗi lặp từ "nên nên".
- Thêm giờ có cấu trúc cho 10 nơi: 65 → 75/119.
  - Khi các nguồn ghi khác nhau thì lấy phần giao nhau (giờ mà mọi nguồn đều nói đang mở).
  - Ví dụ: Miến gà Nga 17:00–00:00.
- Bộ lọc "Có chỗ đậu xe" tạm ẩn vì mới 3/119 nơi có dữ liệu (ngưỡng hiện bộ lọc: 15 nơi). Link cũ có `do-xe=1` không làm rỗng danh sách.
- "Đang mở cửa" ghi rõ số nơi đã có giờ xác minh.
- `npm run data:build` chạy luôn `enrich-data.mjs`.
- Độ phủ hiện tại:
  - ảnh đúng địa điểm 28/119
  - giá dạng số 55/119
  - có phí nhưng chưa biết giá 39
  - rating 0, không bịa

### Phase 3 – Vận hành (xong)
- Bản đồ:
  - lỗi khi hiển thị (`SafePlaceMap`, error boundary) hoặc không tải được chunk (`LazyPlaceMap`) chỉ hiện thông báo trong khung bản đồ;
  - danh sách, bộ lọc và lịch trình vẫn hoạt động.
- Thời tiết:
  - cache localStorage 30 phút;
  - API lỗi thì dùng bản gần nhất (≤ 6 giờ), trang vẫn ghi giờ cập nhật thật.
- Service worker:
  - version theo từng build (hash của index.html, gắn trong `prerender.mjs`), nên mỗi lần deploy xóa cache cũ;
  - ảnh dùng stale-while-revalidate; chỉ cache trang trả 200;
  - đăng ký với `updateViaCache: 'none'`.
- Analytics (`src/services/analytics.ts`):
  - tắt mặc định, chỉ gửi khi build có `VITE_ANALYTICS_ENDPOINT`;
  - tôn trọng Do Not Track/GPC; chỉ giữ thuộc tính trong danh sách cho phép, không vị trí, không định danh;
  - event: search, plan_generated, favorite_toggle, add_to_trip, share, pdf_export, directions.
- Bundle: các trang, bản đồ (Leaflet), PDF (jsPDF) và phần dưới màn hình đầu đã lazy-load từ trước.

### Phase 4 – E2E bổ sung (`tests/e2e/regression.spec.ts`)
- Ca báo lỗi 150k/2 người/đi bộ; ghim vượt ngân sách có cảnh báo; lẩu tính theo nồi; tìm "banh can", "lau ga la e", "cf chill".
- Bản đồ lỗi thì danh sách vẫn chạy; link chia sẻ mở đúng lịch trình; tải trực tiếp mọi URL.
- Kiểm tra tràn ngang và chụp ảnh ở 360/390/430/768/1440/1920 px. Ảnh nằm trong artifact `playwright-report` của CI, thư mục `test-results/screens`.

### Phase 5 – Deploy (xong, 19/12/2026)
- CI xanh: lint, typecheck, kiểm tra và audit dữ liệu, 96 unit test (Vitest), build, 40 E2E (desktop + mobile), deploy.
- Production: https://maynard10.github.io/dalat-oi/. Các trang chính trả 200; sw.js đã có version theo build.
- Ảnh chụp 6 kích thước đã xem lại, không tràn ngang. Đã sửa nhãn bị cắt ở ô "Mỗi chặng tối đa".
- Còn lại:
  - Lighthouse chưa đo lại sau đợt này: chạy workflow `lighthouse.yml`.
  - Performance trên mobile ở lần đo trước là 76–82.
  - Dữ liệu còn thiếu: ảnh đúng địa điểm 28/119, giá dạng số 55/119, rating 0, chỗ đậu xe 3/119.
  - Lịch trình 5–7 ngày với ngân sách thấp (150–200k) có thể vượt ngân sách vì chỉ có 30 quán ăn và không xếp trùng. Khi đó luôn có cảnh báo.
