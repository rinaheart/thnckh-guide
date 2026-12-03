# Changelog

Tất cả các thay đổi đáng chú ý của ứng dụng **Hướng dẫn Viết Đề cương NCKH — ĐHYD Huế** được ghi nhận tại tệp này.

Định dạng tuân theo chuẩn [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/) và đồng bộ với mục **Nhật ký cập nhật** trong ứng dụng (`src/data/changelogData.ts`).

---

## [Unreleased]

---

## [#20261203-1111] - 2026-12-03

### Changed (Cải tiến)
- **Đồng bộ Favicon, Logo & Bộ biểu tượng PWA theo giao diện Sáng / Tối (`public/icon.svg`, `src/components/BrandLogo.tsx`, `src/hooks/useTheme.ts`):**
  - Cập nhật `public/icon.svg` theo mẫu vector mới tích hợp `@media (prefers-color-scheme: dark)` và đồng bộ trực tiếp favicon trên thẻ trình duyệt cùng `meta[name="theme-color"]` khi người dùng chuyển đổi nút Sáng/Tối.
  - Bổ sung biểu tượng `<BrandLogo />` chuyển màu mượt theo theme tại thanh tiêu đề chính (`Header.tsx`) và ngăn kéo mục lục (`GuideToc.tsx`).
  - Tạo lại toàn bộ bộ ảnh đại diện PWA độ phân giải cao (`apple-touch-icon.png` 180×180, `pwa-192x192.png` 192×192, `pwa-512x512.png` 512×512, `pwa-maskable-512x512.png` 512×512) theo thiết kế mới.

---

## [#20261203-0852] - 2026-12-03

### Changed (Cải tiến)
- **Trì hoãn tải các chunk Firebase khi chưa cuộn tới khu vực Thảo luận (`src/App.tsx`):** Dùng `IntersectionObserver` (`rootMargin: 360px`) kết hợp hỗ trợ deep link `#sec-thao-luan` và nút **Mở khu vực thảo luận** để trang không tải các gói `firebase-firestore`, `firebase-auth`, `DiscussionSection` ngay lúc hiển thị màn hình đầu tiên.
- **Khóa phiên bản toolchain CI (`CFG-05`, `CFG-06`):** Cố định `bun-version: '1.4.5'` và `firebase-tools@15.37.0` trong `.github/workflows/ci.yml` giúp bản dựng và bộ kiểm thử Emulator tái lập ổn định.

### Added (Tính năng mới)
- **Script xác minh HTTP Security Headers trên production (`scripts/verify-prod-headers.mjs` / `bun run verify:headers`):** Kiểm tra tự động 7 tiêu chí tiêu đề bảo mật trực tiếp trên `https://decuong.tdy.io.vn/` (`CSP` không có `'unsafe-inline'` trong `script-src`, `img-src`, `HSTS`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`).
- **Mở rộng kiểm thử bảo mật frontend (`src/utils/commentValidation.test.ts`, `src/utils/securityRulesAudit.test.ts`):** Bổ sung kiểm tra chặn URI nguy hiểm (`javascript:`, `data:image/svg+xml`, ký tự xuống dòng), kiểm tra phân loại lỗi hạn mức/chống spam, xác minh không dùng sink HTML thô trong `DiscussionSection` và kiểm tra cơ chế trì hoãn tải Firebase (28 unit/invariant tests + 23 Emulator tests = 51 tests).

### Security (Bảo mật)
- **Cập nhật `SECURITY.md`:** Bổ sung hướng dẫn chạy `bun run verify:headers`, nêu rõ giới hạn gói Spark và quy trình từng bước chuyển sang Firebase Custom Claims khi nâng cấp backend.

---

## [#20261203-0650] - 2026-12-03

### Security (Bảo mật)
- **Khắc phục toàn bộ cảnh báo lỗ hổng phụ thuộc (`bun audit`: 5 → 0):** Tách các gói chỉ phục vụ build/lint (`vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `eslint`, `@firebase/eslint-plugin-security-rules`) sang `devDependencies`, đồng thời thiết lập `overrides` tương thích cho `@grpc/grpc-js` (`^1.14.0`) và `glob` (`^15.0.0`), loại bỏ hoàn toàn 1 cảnh báo High, 3 Moderate và 1 Low.
- **Chặn CI khi phát sinh lỗ hổng mức High/Critical:** Thay `bun audit || true` bằng `bun audit --audit-level=high` trong `.github/workflows/ci.yml` và nâng cấp `actions/checkout@v6`, `actions/setup-java@v5` tương thích Node 24.
- **Đồng bộ `security_spec.md`:** Bổ sung rõ ràng ràng buộc `request.auth.token.firebase.sign_in_provider == 'google.com'` và kịch bản kiểm tra nhà cung cấp đăng nhập ngoài Google.

### Added (Tính năng mới)
- **Mở rộng bộ kiểm thử Firestore Emulator (`tests/firestore.rules.test.ts`):** Bổ sung 9 nhóm kiểm thử nhánh mới (tổng 23 bài kiểm thử Emulator + 26 bài kiểm thử đơn vị/bất biến = 49 tests) phủ toàn diện việc chủ sở hữu sửa bình luận `published`, khóa chỉnh sửa bình luận `hidden`, chặn thay đổi trường bất biến (`displayName`, `authorRole`, `userId`, `createdAt`), chặn admin sửa nội dung bình luận người dùng, trả lời cấp 1/mồ côi, vòng đời `/reactions`, hồ sơ riêng tư `/users/{uid}`, truy vấn danh sách của admin/chủ sở hữu và khóa xóa `/rateLimits/{uid}`.

### Changed (Cải tiến)
- **Tối ưu phân tách gói JavaScript (`vite.config.ts`, `FirebaseErrorBoundary.tsx`):** Đọc `projectId`/`firestoreDatabaseId` trực tiếp từ `firebase-applet-config.json` để không kéo Firebase SDK vào gói khởi chạy chính, đồng thời cấu hình `build.rolldownOptions.output.codeSplitting` tách riêng `react-vendor`, `lucide-icons`, `firebase-auth`, `firebase-firestore` — giảm chunk khởi chạy chính từ ~1,172 kB xuống 171.3 kB (39.5 kB gzip) và loại bỏ cảnh báo chunk lớn hơn 500 kB.

---

## [#20261203-0612] - 2026-12-03

### Security (Bảo mật)
- **Bắt buộc Google Sign-In provider trong `firestore.rules`:** Bổ sung `request.auth.token.firebase.sign_in_provider == 'google.com'` vào `isVerifiedUser()`, đảm bảo chỉ tài khoản đăng nhập bằng Google đã xác minh email mới được ghi dữ liệu.
- **Siết chặt `Content-Security-Policy` (`public/_headers`):** Loại bỏ `'unsafe-inline'` khỏi `script-src` vì bản build Vite không sử dụng inline script.
- **Tối giản thêm định danh trong chuỗi lỗi client (`src/firebase.ts`):** Loại bỏ UID thô và `tenantId` khỏi đối tượng lỗi serialize.
- **Bổ sung `SECURITY.md`:** Công bố chính sách hỗ trợ phiên bản, mô hình bảo mật và quy trình báo cáo lỗ hổng qua GitHub Security Advisories.

### Added (Tính năng mới)
- **Bộ kiểm thử tích hợp Firestore Emulator (`tests/firestore.rules.test.ts` + `firebase.json`):** Bao phủ đầy đủ các kịch bản thực tế (chặn ẩn danh, email chưa xác minh, provider ngoài Google, giả mạo UID/tên/avatar, kiểm thử đồng thời giới hạn 15 giây, phản hồi cấp 2, key lượt thích, hồ sơ riêng tư và quyền kiểm duyệt của cả bootstrap admin lẫn `/admins/{uid}`).
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Tự động chạy kiểm tra TypeScript, ESLint Rules, unit tests, build production, báo cáo `bun audit` và kiểm thử Firestore Emulator trên mỗi push/PR vào `main`.

### Changed (Cải tiến)
- **Thống nhất pipeline bản dựng (`wrangler.jsonc`):** Dùng trực tiếp `bun install --frozen-lockfile && bun run build` theo `bun.lock` duy nhất.

---

## [#20261203-0603] - 2026-12-03

### Security (Bảo mật)
- **Giới hạn tần suất gửi bình luận phía cơ sở dữ liệu (15 giây/lượt):** Bổ sung collection `/rateLimits/{userId}` ghi đồng bộ nguyên tử (`writeBatch` + `existsAfter`/`getAfter`) cùng thao tác tạo bình luận trong `firestore.rules`, ngăn spam ngay cả khi bỏ qua giao diện React.
- **Chống giả mạo tên hiển thị & nguồn ảnh đại diện:** Ràng buộc `displayName` và `photoURL` trực tiếp theo Google Auth token (`request.auth.token.name`, `request.auth.token.picture`), giới hạn `photoURL` chỉ chấp nhận CDN ảnh đại diện chính thức của Google (`lh*.googleusercontent.com`) ở cả Firestore Rules và lớp hiển thị frontend.
- **Loại bỏ email khỏi log lỗi phía trình duyệt:** Chuẩn hóa hàm xử lý lỗi Firestore và `FirebaseErrorBoundary` chỉ ghi mã lỗi và ngữ cảnh kỹ thuật, không ghi email tài khoản hay provider email vào console.
- **Bổ sung tiêu đề bảo mật HTTP cho Cloudflare (`public/_headers`):** Thiết lập `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` và `Permissions-Policy` tương thích với Firebase Authentication, Cloud Firestore và Google Fonts.

### Changed (Cải tiến)
- **Đồng bộ nhận diện quyền quản trị viên:** Bổ sung `checkUserAdminCapabilities()` kiểm tra thống nhất cả tài khoản quản trị khởi tạo và danh sách `/admins/{uid}` trên Firestore.
- **Dọn phụ thuộc dư & khóa bản dựng:** Gỡ các gói không sử dụng (`express`, `dotenv`, `@google/genai`, `motion`, `@types/express`), đồng bộ `bun.lock`, cập nhật lệnh build trên `wrangler.jsonc` ưu tiên `bun install --frozen-lockfile` và bổ sung script `npm test`, `npm run lint:rules`.
- **Mở rộng bộ kiểm thử bảo mật tự động:** Nâng lên 22 bài kiểm thử (bao gồm kiểm tra bất biến `firestore.rules`, kiểm tra loại bỏ PII trong log, kiểm tra nguồn ảnh đại diện và kiểm tra `public/_headers`).

---

## [#20261202-1950] - 2026-12-02

### Added (Tính năng mới)
- **Khu vực Thảo luận & Góp ý dùng chung:** Tích hợp hệ thống bình luận trực tiếp ở cuối cả 3 thẻ (**Hướng dẫn**, **Tự kiểm**, **Công cụ**) sử dụng Firebase Authentication (đăng nhập bằng Google, giữ kín địa chỉ email) và Cloud Firestore.
- Hỗ trợ gắn mục hướng dẫn liên quan, trả lời 1 cấp, thả lượt thích, sửa/xóa bình luận của chính mình, lọc bình luận theo mục và công cụ ẩn/hiện kiểm duyệt cho quản trị viên.

### Changed (Cải tiến)
- **Chuẩn hóa tiêu đề & nút chức năng trên cả 3 thẻ:**
  - Cập nhật tiêu đề chính (`Hướng dẫn viết báo cáo đề cương NCKH`, `Bảng tự kiểm Đề cương NCKH`, `Công cụ`), tránh ngắt dòng giữa các cụm từ đi liền.
  - Lược bỏ dòng tiêu đề phụ thừa ở thẻ Tự kiểm và Công cụ.
  - Căn giữa 2 nút **Tải PDF** và **In** với kích thước đồng đều.
  - Sắp xếp 4 nút thao tác Bảng tự kiểm (**Tất cả**, **Chưa kiểm**, **Thu gọn**, **Đặt lại**) cân đối trên màn hình di động.
- **Tinh chỉnh giao diện khung bình luận trên di động:** Tách rõ nhãn ô **Gắn mục liên quan (tùy chọn)** trong khung soạn và thanh **Lọc theo mục** ngay trên danh sách bình luận (tự ẩn khi chưa có bình luận), tự động bỏ lọc lệch mục sau khi gửi bài mới, bổ sung nút **Xem tất cả bình luận** ở trạng thái rỗng khi đang lọc và hiển thị trạng thái ngoại tuyến gọn gàng.

### Fixed (Sửa lỗi)
- **Ổn định kết nối Cloud Firestore:** Chuyển chế độ kết nối Firestore trên trình duyệt sang Long Polling (`experimentalForceLongPolling`) nhằm khắc phục lỗi quá thời gian chờ 10 giây khi chạy qua iframe/proxy hoặc mạng hạn chế.
- **Tương thích PWA Service Worker:** Loại trừ các endpoint của Firebase Authentication (`/__/auth`, `identitytoolkit`, `securetoken`) và Cloud Firestore khỏi bộ nhớ đệm Service Worker.
- Hiển thị thông báo lỗi rõ ràng trên giao diện khi gặp `auth/unauthorized-domain`.

### Security (Bảo mật)
- Rà soát và siết chặt `firestore.rules`: loại bỏ lệnh đọc cơ sở dữ liệu thừa khỏi hàm kiểm tra tĩnh bình luận (chống tấn công tiêu hao lượt đọc), chặn lưu chuỗi dạng email vào `displayName` ngay ở tầng quy tắc Firestore và chuẩn hóa so khớp email quản trị không phân biệt hoa thường.

---

## [#20261202-1200] - 2026-12-02

### Added (Tính năng mới)
- **Bảng tự kiểm hợp nhất 20 mục (3 nhóm):** Loại bỏ các mục trùng lặp, gộp thành 20 mục theo trình tự Nội dung (12 mục), Hình thức & TLTK (5 mục) và Thuyết trình (3 mục); hỗ trợ lọc nhanh mục chưa kiểm, chạm toàn hàng để đánh dấu và tự thu gọn ý phụ khi hoàn thành.
- **Nhật ký cập nhật trong ứng dụng:** Bấm vào dòng phiên bản ở cuối trang để xem nhanh các thay đổi mới nhất.

### Changed (Cải tiến)
- **Chuẩn hóa dấu chấm đề mục & Mô phỏng A4 Phụ lục 2:** Tất cả các mục `x.x.` và tiểu mục `x.x.x.` có dấu chấm cuối đúng chuẩn in ấn; Phụ lục 2 hiển thị trên khung giấy A4 căn trái đồng nhất bản PDF gốc.
- **Thanh tiến độ gọn trên di động:** Tối ưu bố cục một hàng trên màn hình nhỏ (`360px–390px`) và bổ sung nền che khi cuộn.

---

## [#20261201-0900] - 2026-12-01

### Added (Tính năng mới)
- **Hướng dẫn viết Đề cương NCKH tương tác:** Đầy đủ Phần I (Nội dung), Phần II (Hình thức, trích dẫn Vancouver), mô phỏng trang bìa Phụ lục 1 và tải PDF hướng dẫn.
- **Bảng tự kiểm lưu trên thiết bị:** Rà soát từng mục tự động lưu cục bộ qua `localStorage` và sao chép nhanh kết quả.
- **Công cụ tính cỡ mẫu:** Hỗ trợ tính nhanh cỡ mẫu ước lượng một tỷ lệ và ước lượng một trung bình kèm đoạn mẫu diễn giải.
- **Tìm kiếm nhanh & Ngoại tuyến (PWA):** Tìm kiếm tiếng Việt có dấu/không dấu (`Ctrl+K`), chuyển đổi giao diện Sáng/Tối và cài đặt sử dụng ngoại tuyến.

### Fixed (Sửa lỗi)
- Tối ưu hiển thị di động, cân chỉnh tiêu đề, thẻ tóm tắt tiến độ 4 cột đều hàng và đảm bảo độ tương phản theo chuẩn trợ năng.
