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
    version: '#20261202',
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
    version: '#20261201',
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
