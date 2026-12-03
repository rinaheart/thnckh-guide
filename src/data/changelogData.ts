export type ChangelogCategoryKey = 'features' | 'improvements' | 'fixes';

export interface ChangelogItem {
  lead: string;
  detail: string;
}

export interface ChangelogSection {
  category: ChangelogCategoryKey;
  label: string;
  items: ChangelogItem[];
}

export interface ChangelogRelease {
  version: string;
  dateLabel: string;
  sections: ChangelogSection[];
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    version: '#20261203-1111',
    dateLabel: '03/12/2026',
    sections: [
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Đồng bộ Favicon, Logo & Bộ biểu tượng PWA theo giao diện Sáng / Tối',
            detail:
              'Cập nhật biểu tượng vector mới tự động chuyển màu theo chế độ Sáng (#FFFFFF / #0F172A) và Tối (#1c1c1e / #FFFFFF) trên thanh đầu trang, ngăn kéo mục lục, favicon trình duyệt và bộ ảnh đại diện PWA (180px, 192px, 512px, maskable).',
          },
        ],
      },
    ],
  },
  {
    version: '#20261203-0852',
    dateLabel: '03/12/2026',
    sections: [
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Trì hoãn tải Firebase SDK cho đến khi cuộn tới mục Thảo luận',
            detail:
              'Sử dụng IntersectionObserver (kèm nút mở chủ động và hỗ trợ liên kết #sec-thao-luan) để không tải trước các gói Firebase ở lần hiển thị đầu, tăng tốc độ tải trang trên mạng di động.',
          },
          {
            lead: 'Khóa phiên bản công cụ CI & bổ sung script xác minh header thực tế',
            detail:
              'Pin cố định phiên bản Bun (1.4.5) và Firebase CLI (15.37.0) trong GitHub Actions CI, bổ sung lệnh verify:headers kiểm tra trực tiếp tiêu đề bảo mật trên domain production và mở rộng kiểm thử bảo mật frontend.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261203-0650',
    dateLabel: '03/12/2026',
    sections: [
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Làm sạch toàn bộ cảnh báo lỗ hổng phụ thuộc & siết chặt CI',
            detail:
              'Tách rõ gói build/lint sang devDependencies, cập nhật overrides an toàn cho các gói bắc cầu (@grpc/grpc-js, glob) đưa bun audit về 0 lỗ hổng, bật chặn CI khi có lỗ hổng High/Critical và nâng cấp GitHub Actions lên bản chạy Node 24.',
          },
          {
            lead: 'Tối ưu tốc độ tải trang bằng tách gói (code-splitting)',
            detail:
              'Tách Firebase SDK khỏi gói khởi chạy chính của ứng dụng và chia riêng nhóm chunk React, Lucide, Firebase Auth và Cloud Firestore, giảm dung lượng gói chính xuống dưới 180 kB (~40 kB gzip).',
          },
          {
            lead: 'Mở rộng kiểm thử quy tắc bảo mật & đồng bộ tài liệu',
            detail:
              'Bổ sung bộ kiểm thử Emulator cho sửa bình luận, khóa bình luận đã ẩn, tính bất biến trường dữ liệu, vòng đời lượt thích, hồ sơ /users và đồng bộ đặc tả security_spec.md.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261203-0612',
    dateLabel: '03/12/2026',
    sections: [
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Bắt buộc xác thực bằng Google trong quy tắc Firestore',
            detail:
              'Bổ sung kiểm tra sign_in_provider == google.com ngay trong Firestore Rules để đồng nhất hoàn toàn với đặc tả bảo mật.',
          },
          {
            lead: 'Siết chặt CSP, chuẩn hóa bản dựng Bun & kiểm thử CI tự động',
            detail:
              'Gỡ unsafe-inline khỏi script-src trong tiêu đề bảo mật Cloudflare, thống nhất lệnh dựng bằng Bun frozen lockfile, thêm bộ kiểm thử tích hợp Firebase Emulator và GitHub Actions CI.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261203-0603',
    dateLabel: '03/12/2026',
    sections: [
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Chống spam bình luận bằng giới hạn 15 giây phía cơ sở dữ liệu',
            detail:
              'Đồng bộ nguyên tử thời điểm gửi bài theo từng tài khoản trong Firestore Rules kết hợp thông báo đếm chờ trên giao diện để ngăn gửi hàng loạt.',
          },
          {
            lead: 'Khóa tên hiển thị & ảnh đại diện theo danh tính Google',
            detail:
              'Quy tắc Firestore đối chiếu tên hiển thị và ảnh đại diện trực tiếp với token Google đã xác thực, đồng thời chỉ chấp nhận nguồn ảnh chính thức của Google.',
          },
          {
            lead: 'Tiêu đề bảo mật HTTP & gọn nhẹ gói phụ thuộc',
            detail:
              'Bổ sung cấu hình bảo mật tiêu đề HTTP (CSP, Referrer-Policy, Permissions-Policy) cho Cloudflare, dọn các thư viện không sử dụng và khóa bản dựng theo bun.lock.',
          },
        ],
      },
      {
        category: 'fixes',
        label: 'Sửa lỗi',
        items: [
          {
            lead: 'Loại bỏ thông tin cá nhân khỏi nhật ký lỗi & đồng bộ quyền quản trị',
            detail:
              'Ẩn hoàn toàn địa chỉ email khỏi log lỗi trình duyệt và đồng bộ nhận diện tài khoản quản trị giữa giao diện với danh sách /admins trên Firestore.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261202-1950',
    dateLabel: '02/12/2026',
    sections: [
      {
        category: 'features',
        label: 'Tính năng mới',
        items: [
          {
            lead: 'Khu vực Thảo luận & Góp ý dùng chung',
            detail:
              'Tích hợp mục bình luận dùng chung ở cuối cả 3 thẻ (Hướng dẫn, Tự kiểm, Công cụ) với đăng nhập tài khoản Google (giữ kín địa chỉ email), gắn mục hướng dẫn liên quan, trả lời 1 cấp, thả lượt thích, sửa/xóa bình luận của mình và lọc theo mục.',
          },
        ],
      },
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Chuẩn hóa tiêu đề & nút chức năng trên cả 3 thẻ',
            detail:
              'Cập nhật tiêu đề chính không ngắt rời cụm từ, lược bỏ dòng thông tin phụ ở thẻ Tự kiểm và Công cụ, căn giữa 2 nút Tải PDF và In đồng kích thước, sắp xếp 4 nút thao tác Bảng tự kiểm (Tất cả, Chưa kiểm, Thu gọn, Đặt lại) gọn vừa màn hình di động.',
          },
          {
            lead: 'Tinh chỉnh giao diện khung bình luận trên di động',
            detail:
              'Phân biệt rõ ô gắn mục khi soạn với bộ lọc danh sách (tự ẩn khi chưa có bình luận), tự động bỏ lọc lệch mục sau khi gửi bài và hiển thị thông báo gọn khi thiết bị ngoại tuyến.',
          },
        ],
      },
      {
        category: 'fixes',
        label: 'Sửa lỗi',
        items: [
          {
            lead: 'Ổn định kết nối Firestore & tăng cường bảo mật',
            detail:
              'Chuyển kết nối Cloud Firestore trên trình duyệt sang chế độ Long Polling tránh lỗi quá thời gian chờ, loại trừ các endpoint Firebase khỏi bộ nhớ đệm PWA và rà soát siết chặt quy tắc bảo mật Firestore.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261202-1200',
    dateLabel: '02/12/2026',
    sections: [
      {
        category: 'features',
        label: 'Tính năng mới',
        items: [
          {
            lead: 'Bảng tự kiểm hợp nhất 20 mục (3 nhóm)',
            detail:
              'Loại bỏ các mục trùng lặp, gộp thành 20 mục theo đúng trình tự Nội dung (12 mục), Hình thức & TLTK (5 mục) và Thuyết trình (3 mục); hỗ trợ lọc nhanh mục chưa kiểm, chạm toàn hàng để đánh dấu và tự thu gọn ý phụ khi hoàn thành.',
          },
          {
            lead: 'Nhật ký cập nhật',
            detail:
              'Bấm vào dòng cập nhật ở cuối trang để xem tóm tắt các thay đổi mới nhất của ứng dụng.',
          },
        ],
      },
      {
        category: 'improvements',
        label: 'Cải tiến',
        items: [
          {
            lead: 'Chuẩn hóa dấu chấm đề mục & Mô phỏng A4 Phụ lục 2',
            detail:
              'Tất cả các mục x.x. và tiểu mục x.x.x. đều có dấu chấm cuối đúng chuẩn in ấn; Phụ lục 2 hiển thị trên khung giấy A4 căn trái giống bản PDF gốc.',
          },
          {
            lead: 'Thanh tiến độ gọn trên di động',
            detail:
              'Tối ưu bố cục một hàng trên màn hình nhỏ (360px–390px) và bổ sung nền che khi cuộn để nội dung phía sau không bị ló qua góc bo.',
          },
        ],
      },
    ],
  },
  {
    version: '#20261201-0900',
    dateLabel: '01/12/2026',
    sections: [
      {
        category: 'features',
        label: 'Tính năng mới',
        items: [
          {
            lead: 'Hướng dẫn viết Đề cương NCKH tương tác',
            detail:
              'Trình bày đầy đủ Phần I (Nội dung), Phần II (Hình thức, trích dẫn Vancouver), mô phỏng trang bìa Phụ lục 1 và cho phép tải PDF hướng dẫn.',
          },
          {
            lead: 'Bảng tự kiểm 34 mục lưu trên thiết bị',
            detail:
              'Chuyển sang dạng rà soát từng mục (Phần A, 20 mục Phần B, 5 lỗi cần tránh, Thuyết trình & Slide) tự động lưu cục bộ và sao chép nhanh kết quả.',
          },
          {
            lead: 'Công cụ tính cỡ mẫu',
            detail:
              'Hỗ trợ tính nhanh cỡ mẫu ước lượng một tỷ lệ và ước lượng một trung bình kèm đoạn mẫu diễn giải ngắn gọn.',
          },
          {
            lead: 'Tìm kiếm nhanh & Ngoại tuyến (PWA)',
            detail:
              'Tìm kiếm tiếng Việt có dấu hoặc không dấu (Ctrl+K), chuyển đổi giao diện Sáng/Tối và cài đặt dùng ngoại tuyến.',
          },
        ],
      },
      {
        category: 'fixes',
        label: 'Sửa lỗi',
        items: [
          {
            lead: 'Tối ưu hiển thị di động & Khả năng truy cập',
            detail:
              'Cân chỉnh tiêu đề, thẻ tóm tắt tiến độ 4 cột đều hàng và bảo đảm độ tương phản theo chuẩn trợ năng.',
          },
        ],
      },
    ],
  },
];
