# Security Policy

## Phiên bản được hỗ trợ

Các bản vá bảo mật được áp dụng trực tiếp trên nhánh `main` và phát hành liên tục lên [https://decuong.tdy.io.vn/](https://decuong.tdy.io.vn/).

| Nhánh / Phiên bản | Hỗ trợ bảo mật |
| --- | --- |
| `main` (mới nhất) | Có |
| Các commit cũ hơn | Không |

## Mô hình bảo mật

Ứng dụng sử dụng kiến trúc SPA tĩnh (Cloudflare Workers Static Assets) kết hợp Firebase Authentication (chỉ Google Sign-In) và Cloud Firestore:

- **Kiểm soát truy cập tại máy chủ cơ sở dữ liệu (`firestore.rules`):** Mặc định từ chối (`default-deny`), bắt buộc xác thực Google (`sign_in_provider == 'google.com'`) kèm `email_verified == true` cho mọi thao tác ghi.
- **Chống spam phía cơ sở dữ liệu:** Giới hạn 15 giây/lượt gửi bình luận theo từng tài khoản bằng ghi đồng bộ nguyên tử vào `/rateLimits/{uid}`.
- **Bảo vệ danh tính & quyền riêng tư:** Khóa tên hiển thị và ảnh đại diện đối chiếu trực tiếp với Google Auth token, chỉ cho phép ảnh đại diện từ `lh*.googleusercontent.com`, không lưu email trong dữ liệu công khai và không ghi email vào log trình duyệt.
- **Tiêu đề bảo mật HTTP (`public/_headers`):** Thiết lập CSP (không dùng `'unsafe-inline'` cho `script-src`), HSTS, `nosniff`, `Referrer-Policy` và `Permissions-Policy`. Có thể xác minh trực tiếp trên production bằng lệnh `bun run verify:headers`.
- **Kiểm soát toolchain CI:** Khóa phiên bản Bun (`1.4.5`) và Firebase CLI (`15.37.0`) trong `.github/workflows/ci.yml` kết hợp cổng chặn `bun audit --audit-level=high`.

## Giới hạn kiến trúc & Lộ trình nâng cấp dài hạn

- **Quyền quản trị (`isBootstrappedAdmin` + `/admins/{uid}`):** Dự án hiện vận hành trên gói Spark (không chạy backend Firebase Admin SDK / Cloud Functions riêng), nên duy trì một tài khoản quản trị khởi tạo kết hợp collection `/admins/{uid}` chỉ sửa được từ Firebase Console. Khi nâng cấp lên gói Blaze có Cloud Functions/Admin SDK, thực hiện chuyển đổi theo thứ tự: (1) cấp Custom Claim `admin: true` cho tối thiểu 2 tài khoản quản trị dự phòng, (2) cập nhật `firestore.rules` kiểm tra `request.auth.token.admin == true`, (3) xác minh trên Emulator và production, sau đó mới gỡ bỏ kiểm tra email khởi tạo.
- **Định danh UID công khai & giới hạn spam đa tài khoản:** UID trong tài liệu bình luận/lượt thích là chuỗi định danh ẩn danh không chứa email dùng cho luồng sửa/xóa của chủ sở hữu; giới hạn 15 giây áp dụng theo từng UID. Khi phát sinh nhu cầu chống spam liên tài khoản theo IP, có thể bổ sung Cloudflare Turnstile + Workers API phía trước Firestore.

## Báo cáo lỗ hổng bảo mật

Nếu bạn phát hiện lỗ hổng bảo mật hoặc cấu hình chưa an toàn:

1. **Không** tạo Issue công khai chứa chi tiết khai thác.
2. Sử dụng tính năng **GitHub Security Advisories** (`Security → Advisories → Report a vulnerability`) trên repository này hoặc liên hệ trực tiếp quản trị viên dự án.
3. Cung cấp các bước tái hiện tối thiểu và mức độ ảnh hưởng dự kiến. Phản hồi xác nhận thường được gửi trong vòng 72 giờ.
