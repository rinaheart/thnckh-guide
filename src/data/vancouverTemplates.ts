/**
 * Mẫu trích dẫn chuẩn Vancouver tham khảo hướng dẫn Tạp chí Y Dược Huế (HueJMP).
 * Quy tắc bám sát Phần II.4 của tài liệu gốc (#2026-12-01):
 * - Đánh số [1] theo thứ tự xuất hiện lần đầu trong bài (cho phép gộp khoảng [19-23], [25], [41]).
 * - Không xếp theo tên tác giả (ABC), không tách riêng theo ngôn ngữ.
 * - Giữ nguyên tên tài liệu bằng ngôn ngữ gốc; không phiên âm hoặc dịch.
 */

export interface VancouverTemplate {
  id: string;
  category: string;
  structure: string;
  example: string;
  note: string;
}

export const VANCOUVER_TEMPLATES: VancouverTemplate[] = [
  {
    id: 'journal-en',
    category: 'Bài báo tạp chí khoa học (Tiếng Anh)',
    structure:
      '[STT]. Tác giả (tối đa 6 tác giả; nếu >6 ghi 6 tác giả đầu rồi "et al."). Tên bài báo (giữ nguyên ngôn ngữ gốc). Tên viết tắt tạp chí. Năm;Tập(Số):Trang đầu-Trang cuối. doi:...',
    example:
      '1. Rose ME, Huerbin MB, Melick J, Marion DW, Palmer AM, Schiding JK, et al. Regulation of interstitial excitatory amino acid concentrations after cortical contusion injury. Brain Res. 2002;935(1-2):40-46.',
    note: 'Giữ nguyên tên bài báo bằng tiếng Anh, không dịch sang tiếng Việt.',
  },
  {
    id: 'journal-vi',
    category: 'Bài báo tạp chí khoa học (Tiếng Việt)',
    structure:
      '[STT]. Họ và tên tác giả (giữ nguyên thứ tự tên tiếng Việt hoặc theo quy ước Tạp chí Y Dược Huế). Tên bài báo. Tên tạp chí. Năm;Tập(Số):Trang đầu-Trang cuối.',
    example:
      '2. Nguyễn Văn A, Trần Thị B. Kiến thức về sử dụng thuốc giảm đau không kê đơn của sinh viên khối ngành sức khỏe. Tạp chí Y Dược học - Trường Đại học Y Dược Huế. 2025;15(2):45-52.',
    note: 'Xếp chung trong một danh mục duy nhất theo thứ tự xuất hiện lần đầu, không tách mục Tiếng Việt / Tiếng Anh.',
  },
  {
    id: 'book',
    category: 'Sách / Giáo trình chuyên ngành',
    structure:
      '[STT]. Tác giả/Chủ biên. Tên sách (giữ nguyên ngôn ngữ gốc). Lần xuất bản (nếu từ lần 2 trở đi). Nơi xuất bản: Nhà xuất bản; Năm xuất bản.',
    example:
      '3. Bộ Y tế. Dược thư Quốc gia Việt Nam. Lần xuất bản thứ 3. Hà Nội: Nhà xuất bản Y học; 2022.',
    note: 'Nếu trích một chương cụ thể, bổ sung tác giả chương, tên chương và số trang sau tên sách.',
  },
  {
    id: 'guideline-web',
    category: 'Tài liệu trực tuyến / Tổ chức (WHO, Bộ Y tế)',
    structure:
      '[STT]. Tên tổ chức/Tác giả. Tên tài liệu [Internet]. Nơi xuất bản: Cơ quan phát hành; Năm [trích dẫn ngày/tháng/năm]. Địa chỉ: URL',
    example:
      '4. World Health Organization. Guidelines for the management of common illnesses [Internet]. Geneva: WHO; 2024 [cited 2026 Nov 15]. Available from: https://www.who.int/',
    note: 'Luôn kiểm tra tài liệu gốc và ghi ngày truy cập để bảo đảm độ tin cậy nguồn trích.',
  },
  {
    id: 'in-text-range',
    category: 'Cách chèn số trích dẫn trong văn bản',
    structure:
      'Đặt số trong ngoặc vuông [1] theo thứ tự xuất hiện lần đầu; trích lại dùng số cũ; nhiều nguồn xếp tăng dần, gộp số liên tiếp thành khoảng [19-23], [25], [41].',
    example:
      'Nhiều nghiên cứu gần đây ghi nhận tỷ lệ tự sử dụng thuốc giảm đau ở sinh viên còn cao [1], [4-6], đặc biệt là nhóm thuốc không kê đơn [19-23], [25], [41].',
    note: 'Đặt trích dẫn nhất quán trước dấu chấm câu; bảo đảm khớp 100% với Danh mục tài liệu tham khảo.',
  },
];
