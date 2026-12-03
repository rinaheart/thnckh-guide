# Hướng dẫn Viết Đề cương NCKH — ĐHYD Huế

Ứng dụng web tương tác (PWA) hỗ trợ sinh viên Hệ Cao đẳng (Điều dưỡng, Hộ sinh, Dược sĩ, Kỹ thuật Xét nghiệm) **Trường Đại học Y - Dược, Đại học Huế** trong học phần **Thực hành Nghiên cứu khoa học**.

- **Trang triển khai:** [https://decuong.tdy.io.vn/](https://decuong.tdy.io.vn/)
- **Phiên bản tài liệu:** `#2026-12-01`
- **Phiên bản ứng dụng:** `#20261203-1111`

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-DD2C00?logo=firebase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Offline_Ready-1B365D)

---

## Tính năng chính

### 1. Hướng dẫn viết báo cáo đề cương NCKH
- Trình bày đầy đủ **Phần I (Nội dung đề cương)**, **Phần II (Hình thức trình bày & trích dẫn Vancouver)** cùng mô phỏng khổ giấy A4 cho **Phụ lục 1 (Trang bìa)** và **Phụ lục 2**.
- Hỗ trợ mục lục điều hướng nhanh trên máy tính và ngăn kéo mục lục trên di động.
- Tích hợp sẵn nút **Tải PDF** tài liệu gốc và **In** tối ưu định dạng trang in.

### 2. Bảng tự kiểm Đề cương NCKH
- Gồm **20 mục hợp nhất theo 3 nhóm**: Nội dung (12 mục), Hình thức & Tài liệu tham khảo (5 mục), Thuyết trình (3 mục).
- Tự động lưu tiến độ rà soát cục bộ qua `localStorage` (không mất dữ liệu khi tải lại trang hoặc dùng ngoại tuyến).
- Hỗ trợ lọc **Tất cả / Chưa kiểm**, **Thu gọn**, **Đặt lại**, chạm toàn hàng để đánh dấu và sao chép nhanh tóm tắt tiến độ rà soát.

### 3. Công cụ hỗ trợ nghiên cứu
- **Tính cỡ mẫu nhanh:** ước lượng một tỷ lệ và ước lượng một trung bình (có dự phòng tỷ lệ không phản hồi và đoạn diễn giải mẫu).
- **Trích dẫn Vancouver:** cấu trúc mẫu và hướng dẫn tra cứu chuẩn trích dẫn Tạp chí Y Dược Huế.

### 4. Thảo luận & Góp ý (dùng chung trên cả 3 thẻ)
- Đăng nhập trực tiếp bằng **tài khoản Google** (Firebase Authentication); chỉ hiển thị tên và ảnh đại diện, **giữ kín hoàn toàn địa chỉ email**.
- Hỗ trợ gắn mục hướng dẫn liên quan, trả lời 1 cấp, thả lượt thích, chỉnh sửa/xóa bình luận của chính mình, lọc theo mục và kiểm duyệt dành cho quản trị viên.

### 5. Trải nghiệm học tập & PWA
- **Tìm kiếm nhanh (`Ctrl+K` / `Cmd+K`):** hỗ trợ tiếng Việt có dấu và không dấu trên cả Hướng dẫn và Bảng tự kiểm.
- **Giao diện Sáng / Tối** và tối ưu Responsive **Mobile-first**.
- **Cài đặt PWA & Dùng ngoại tuyến:** precache tài nguyên ứng dụng bằng Workbox, đồng thời loại trừ các endpoint Firebase Auth/Firestore khỏi bộ nhớ đệm Service Worker.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
| --- | --- |
| Giao diện & Logic | React 19, TypeScript, Vite 8 |
| Styling & Icons | Tailwind CSS 4 (`@tailwindcss/vite`), Lucide React |
| Xác thực & Dữ liệu thảo luận | Firebase Authentication (Google Sign-In), Cloud Firestore |
| Lưu trữ cục bộ & Ngoại tuyến | `localStorage`, `vite-plugin-pwa` (Workbox) |
| Kiểm thử & Bảo mật Rules | Node Test Runner (`tsx --test`), ESLint + `@firebase/eslint-plugin-security-rules` |
| Triển khai tĩnh | Cloudflare Workers (Static Assets qua `wrangler.jsonc`) |

---

## Cấu trúc dự án

```text
.
├── public/                     # Tài nguyên tĩnh (icons PWA, PDF hướng dẫn, _headers bảo mật Cloudflare)
├── src/
│   ├── components/             # Giao diện Hướng dẫn, Tự kiểm, Công cụ, Thảo luận, Modal
│   ├── data/                   # Dữ liệu hướng dẫn, bảng tự kiểm, mẫu Vancouver, changelog
│   ├── hooks/                  # Custom hooks (localStorage, theme Sáng/Tối)
│   ├── services/               # Tầng truy vấn & ghi nhận bình luận/lượt thích Firestore
│   ├── utils/                  # Logic tính cỡ mẫu, chấm tiến độ, tìm kiếm, validate bình luận + unit tests
│   ├── App.tsx                 # Bố cục chính và khu vực Thảo luận dùng chung
│   ├── config.ts               # Siêu dữ liệu ứng dụng & phiên bản
│   └── firebase.ts             # Khởi tạo Firebase Auth & Cloud Firestore (Long Polling)
├── firebase-blueprint.json     # Lược đồ cấu trúc dữ liệu Firestore
├── firestore.rules             # Quy tắc bảo mật Cloud Firestore đã kiểm duyệt
├── security_spec.md            # Đặc tả bất biến bảo mật và kịch bản kiểm tra
├── eslint.config.mjs           # Cấu hình ESLint kiểm tra bảo mật Firestore Rules
├── vite.config.ts              # Cấu hình Vite & PWA Workbox
└── wrangler.jsonc              # Cấu hình triển khai Cloudflare Workers Static Assets
```

---

## Cài đặt & Phát triển cục bộ

### Yêu cầu môi trường
- Node.js `>= 20` (khuyến nghị `22.x`)
- `npm` hoặc `bun`

### Các lệnh thường dùng

```bash
# Cài đặt phụ thuộc
npm install

# Chạy máy chủ phát triển (cổng 3000)
npm run dev

# Kiểm tra kiểu TypeScript
npm run lint

# Biên dịch bản phát hành production (xuất ra thư mục dist/)
npm run build

# Xem trước bản build production
npm run preview
```

### Kiểm thử & Kiểm tra bảo mật Rules

```bash
# Chạy toàn bộ kiểm thử đơn vị và kiểm tra bất biến bảo mật (28 tests)
bun run test

# Kiểm tra cú pháp & lỗ hổng Firestore Security Rules
bun run lint:rules

# Kiểm tra lỗ hổng gói phụ thuộc (mức High/Critical)
bun audit --audit-level=high

# Xác minh tiêu đề bảo mật HTTP trực tiếp trên production
bun run verify:headers

# Chạy bộ kiểm thử tích hợp thực tế trên Firebase Emulator (23 tests, yêu cầu Java 21 + Firebase CLI)
bun run test:rules
```

---

## Cấu hình Firebase & Bảo mật

1. **Cấu hình SDK:** Tệp `firebase-applet-config.json` chứa thông tin kết nối công khai phía client (Project ID, Database ID, Auth Domain). Không lưu khóa bí mật (service account / private key) trong mã nguồn frontend.
2. **Authorized domains:** Khi triển khai lên tên miền mới (ví dụ `decuong.tdy.io.vn`), thêm tên miền vào **Firebase Console → Authentication → Settings → Authorized domains** để đăng nhập Google hoạt động.
3. **Quy tắc bảo mật (`firestore.rules`):**
   - Áp dụng mô hình mặc định từ chối (`default-deny`).
   - Mọi thao tác ghi yêu cầu tài khoản đăng nhập bằng **Google** (`sign_in_provider == 'google.com'`) đã xác minh email (`email_verified == true`), ràng buộc `displayName` và `photoURL` theo Google Auth token và giới hạn ảnh đại diện trên CDN chính thức của Google (`lh*.googleusercontent.com`).
   - Áp dụng giới hạn chống spam 15 giây/lượt bình luận theo từng UID bằng ghi đồng bộ nguyên tử vào `/rateLimits/{userId}`.
   - Khách chưa đăng nhập chỉ đọc được bình luận có trạng thái `published`; chặn hoàn toàn việc đọc danh sách hồ sơ cá nhân `/users`, `/admins`, `/rateLimits` hoặc thu thập bình luận ẩn.
   - Bổ sung tiêu đề bảo mật HTTP tại [`public/_headers`](./public/_headers) (CSP không dùng `'unsafe-inline'` cho `script-src`) và chính sách bảo mật tại [`SECURITY.md`](./SECURITY.md).
   - Xem chi tiết tại [`security_spec.md`](./security_spec.md) và [`firebase-blueprint.json`](./firebase-blueprint.json).

---

## Triển khai lên Cloudflare Workers (Static Assets)

Dự án đã cấu hình sẵn [`wrangler.jsonc`](./wrangler.jsonc) để triển khai SPA tĩnh từ thư mục `./dist`:

- **Build command:** `bun install --frozen-lockfile && bun run build`
- **Output directory:** `dist`
- **SPA Fallback:** `not_found_handling: "single-page-application"`

Khi kết nối GitHub với Cloudflare Workers / Pages, mỗi lần push lên nhánh chính hệ thống sẽ tự động build và phát hành bản cập nhật mới.

---

## Lịch sử thay đổi

Xem chi tiết toàn bộ các phiên bản phát hành tại [`CHANGELOG.md`](./CHANGELOG.md).
