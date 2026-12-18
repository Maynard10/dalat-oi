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
  - Desktop: Performance 99–99, Accessibility 100, Best Practices 100, SEO 100 (4 trang).
  - Mobile: Performance 76–82, Accessibility 100, Best Practices 100, SEO 100.
  - Mobile chưa đạt 90 vì bundle JS chính ~245 kB gzip (React, Motion, Router và dữ liệu 119 địa điểm) phải tải xong mới hiển thị. Hướng cải thiện: prerender HTML hiển thị được (SSR), tách dữ liệu chi tiết địa điểm ra file JSON tải theo trang.
- Ảnh thật mới có cho một phần địa điểm, chủ yếu điểm tham quan.
  - Quán ăn và cà phê phần lớn chưa có ảnh Commons đúng địa điểm, nên dùng ảnh minh họa món ăn (có ghi rõ) hoặc bìa postcard.
- Chưa có điểm đánh giá: không tìm được nguồn cho phép tái sử dụng.
- Danh mục về đêm và lưu trú mới vừa đủ chỉ tiêu tối thiểu.
- Thời gian di chuyển trong lịch trình chỉ là ước tính theo đường chim bay. Lộ trình thực tế xem qua link Google Maps.
