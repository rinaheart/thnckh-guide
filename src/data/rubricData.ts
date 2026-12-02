/**
 * Bảng tự kiểm đề cương NCKH hợp nhất (20 mục · 3 nhóm, không trùng lặp) — đồng bộ 100% với
 * "Hướng dẫn viết Đề cương NCKH_SV_2026.pdf" (#2026-12-01).
 * Học phần: Thực hành NCKH | Trường Đại học Y - Dược, Đại học Huế | Hệ Cao đẳng: ĐD, HS, DS, XN.
 *
 * Tất cả các mục x.x. và tiểu mục x.x.x. đều có dấu "." ở cuối chuẩn theo bản in ấn PDF gốc.
 */

export interface QuickCheckItem {
  id: string;
  text: string;
}

export type ChecklistGroupId = 'content' | 'format' | 'presentation';

export interface ChecklistCriterion {
  id: string;
  code: string;
  title: string;
  checklist: string[];
  relatedSectionId: string;
  legacyKeys?: string[];
}

export interface ChecklistPart {
  partNumber: number;
  groupId: ChecklistGroupId;
  shortLabel: string;
  title: string;
  subtitle: string;
  criteria: ChecklistCriterion[];
}

export type AiUsageLevel = 'none' | 'proofread' | 'assist';

/**
 * 6 gạch đầu dòng "TỰ KIỂM TRƯỚC KHI NỘP" ở Trang 6 của bản PDF hướng dẫn
 * (hiển thị nguyên văn tại thẻ Hướng dẫn; trong thẻ Tự kiểm các điểm này đã được
 * tích hợp trực tiếp vào 20 mục rà soát để sinh viên không phải đánh dấu trùng lặp).
 */
export const QUICK_CHECK_ITEMS: QuickCheckItem[] = [
  {
    id: 'qc-1',
    text: 'Vấn đề nghiên cứu, đối tượng, địa điểm và thời kỳ nghiên cứu nhất quán giữa tên đề tài, mục tiêu và phương pháp.',
  },
  {
    id: 'qc-2',
    text: 'Với mỗi mục tiêu, đã xác định thông tin cần thu thập, nguồn dữ liệu, cách phân tích và bảng hoặc biểu đồ dự kiến để trả lời mục tiêu đó.',
  },
  {
    id: 'qc-3',
    text: 'Đã nêu căn cứ xác định cỡ mẫu hoặc số người dự kiến mời; cách chọn đối tượng và tiến độ phù hợp với điều kiện thực hiện.',
  },
  {
    id: 'qc-4',
    text: 'Đã nêu các thủ tục cần hoàn tất trước khi triển khai và cách bảo vệ người tham gia, dữ liệu theo đặc điểm của đề tài.',
  },
  {
    id: 'qc-5',
    text: 'Các ô kết quả dự kiến được để trống; đã đính kèm công cụ thu thập dữ liệu và các phụ lục cần thiết.',
  },
  {
    id: 'qc-6',
    text: 'Trích dẫn trong bài và danh mục tài liệu tham khảo khớp nhau; mục lục và số trang đã được cập nhật.',
  },
];

export const CHECKLIST_PARTS: ChecklistPart[] = [
  {
    partNumber: 1,
    groupId: 'content',
    shortLabel: 'Nội dung',
    title: 'Nội dung Đề cương',
    subtitle: 'Rà soát từ Đặt vấn đề đến Chương 4 theo đúng đề mục bản in',
    criteria: [
      {
        id: 'c-dat-van-de',
        code: 'Đặt vấn đề.',
        title: 'Giới thiệu vấn đề và lý do chọn đề tài',
        checklist: [
          'Giới thiệu vấn đề nghiên cứu và giải thích vì sao vấn đề đáng được nghiên cứu.',
          'Tóm tắt bằng chứng hiện có kèm dẫn nguồn cho các số liệu và nhận định quan trọng.',
          'Chỉ ra thông tin đề tài có thể bổ sung (phần đặt vấn đề và mục tiêu dài khoảng 1–2 trang).',
        ],
        relatedSectionId: 'sec-dat-van-de',
        legacyKeys: ['1.1', 'Đặt vấn đề'],
      },
      {
        id: 'c-muc-tieu',
        code: 'Mục tiêu.',
        title: 'Động từ đo lường và tính nhất quán với tên đề tài',
        checklist: [
          'Viết 1 hoặc 2 mục tiêu cụ thể bằng động từ đo lường được.',
          'Vấn đề, đối tượng, địa điểm và thời kỳ nghiên cứu nhất quán giữa tên đề tài, mục tiêu và phương pháp.',
          'Không thêm mục tiêu phân tích mối liên quan nếu đề tài chỉ nhằm mô tả; câu hỏi nghiên cứu (nếu có) tương ứng với mục tiêu.',
        ],
        relatedSectionId: 'sec-dat-van-de',
        legacyKeys: ['1.2', '1.3', 'Mục tiêu'],
      },
      {
        id: 'c-chuong-1',
        code: 'Chương 1.',
        title: 'Tổng quan tài liệu',
        checklist: [
          'Giải thích rõ các khái niệm cần dùng trong đề tài, có dẫn nguồn tin cậy.',
          'Tổng hợp và so sánh điểm giống, khác có ý nghĩa của các nghiên cứu trong và ngoài nước liên quan trực tiếp (không chỉ tóm tắt lần lượt từng bài).',
          'Kết thúc bằng thông tin còn thiếu mà đề tài sẽ bổ sung (nêu rõ nếu chưa tìm được nghiên cứu sát đề tài).',
        ],
        relatedSectionId: 'sec-chuong-1',
        legacyKeys: ['2.1', '2.2', '2.3'],
      },
      {
        id: 'c-2-1',
        code: '2.1.',
        title: 'Thiết kế, địa điểm và thời gian nghiên cứu',
        checklist: [
          'Ghi rõ thiết kế nghiên cứu (ví dụ: cắt ngang mô tả), địa điểm thực hiện và tháng/năm dự kiến thu thập dữ liệu.',
          'Nếu sử dụng hồ sơ có sẵn, phân biệt rõ thời kỳ của hồ sơ với thời gian dự kiến trích lục.',
        ],
        relatedSectionId: 'sec-chuong-2-1',
        legacyKeys: ['3.1'],
      },
      {
        id: 'c-2-2',
        code: '2.2.',
        title: 'Đối tượng, cỡ mẫu và phương pháp chọn mẫu',
        checklist: [
          '2.2.1. Đối tượng nghiên cứu: Nêu nhóm nghiên cứu và nhóm tiếp cận, tiêu chuẩn lựa chọn và loại trừ; ghi nhận riêng trường hợp từ chối tham gia với không đủ tiêu chuẩn.',
          '2.2.2. Cỡ mẫu: Nêu số đối tượng cần và căn cứ/công thức tính (giải thích tham số, làm tròn); phân biệt số cần có dữ liệu hợp lệ với số dự kiến mời.',
          '2.2.3. Phương pháp chọn mẫu: Nêu nguồn danh sách và cách chọn/mời; chỉ gọi là chọn mẫu ngẫu nhiên khi thực tế có bước chọn ngẫu nhiên.',
        ],
        relatedSectionId: 'sec-chuong-2-2',
        legacyKeys: ['3.2', '3.3'],
      },
      {
        id: 'c-2-3',
        code: '2.3.',
        title: 'Biến số và cách đo lường',
        checklist: [
          'Liệt kê các biến phục vụ mục tiêu (Bảng 4 cột: Biến số, Định nghĩa/cách đo, Loại biến, Giá trị/đơn vị).',
          'Nêu rõ nguồn xây dựng bộ câu hỏi, quy tắc chấm điểm và cách xử lý câu bỏ trống.',
          'Chỉ phân loại “đạt/chưa đạt” khi có căn cứ xác định ngưỡng.',
        ],
        relatedSectionId: 'sec-chuong-2-3-bien-so',
        legacyKeys: ['3.4'],
      },
      {
        id: 'c-2-4',
        code: '2.4.',
        title: 'Công cụ và quy trình thu thập dữ liệu',
        checklist: [
          'Mô tả loại công cụ dự kiến sử dụng, nguồn gốc, các phần chính và cách sử dụng.',
          'Mô tả rõ ai thu thập, thu thập bằng cách nào, kiểm tra và ghi nhận dữ liệu ra sao (kèm mục đích thử công cụ hoặc quy trình kỹ thuật nếu có).',
        ],
        relatedSectionId: 'sec-chuong-2-4',
        legacyKeys: ['3.5'],
      },
      {
        id: 'c-2-5',
        code: '2.5.',
        title: 'Xử lý và phân tích dữ liệu',
        checklist: [
          'Nêu phần mềm dự kiến sử dụng, cách kiểm tra bản ghi trùng, giá trị sai hoặc thiếu.',
          'Trình bày cách phân tích theo từng mục tiêu; không dùng kết quả về mối liên quan ở nghiên cứu cắt ngang để khẳng định nguyên nhân.',
        ],
        relatedSectionId: 'sec-chuong-2-5',
        legacyKeys: ['3.6'],
      },
      {
        id: 'c-2-6',
        code: '2.6.',
        title: 'Đạo đức nghiên cứu',
        checklist: [
          'Nêu kế hoạch xin phép cơ sở và trình thẩm định đạo đức theo yêu cầu áp dụng.',
          'Mô tả cách cung cấp thông tin, bảo đảm tham gia tự nguyện, quyền từ chối/rút lui và bảo mật dữ liệu (dữ liệu thu thập, ai truy cập, lưu bao lâu).',
          'Không tự tuyển người tham gia, thử công cụ hoặc thu thập dữ liệu khi chưa hoàn tất các thủ tục cần thiết.',
        ],
        relatedSectionId: 'sec-chuong-2-6',
        legacyKeys: ['3.7'],
      },
      {
        id: 'c-chuong-3',
        code: 'Chương 3.',
        title: 'Kết quả nghiên cứu dự kiến',
        checklist: [
          'Lập bảng trống hoặc khung biểu đồ theo từng mục tiêu, ghi rõ chỉ số và đơn vị đo.',
          'Để trống hoàn toàn các ô kết quả; không điền số liệu giả hoặc viết nhận xét như thể đã thu thập dữ liệu.',
        ],
        relatedSectionId: 'sec-chuong-3',
        legacyKeys: ['4.1', '4.2'],
      },
      {
        id: 'c-4-1',
        code: '4.1.',
        title: 'Kế hoạch thực hiện',
        checklist: [
          'Lập bảng gồm 4 cột: công việc, thời gian, người phụ trách và sản phẩm dự kiến.',
          'Không xếp lịch tuyển người tham gia hoặc thu thập dữ liệu trước khi hoàn tất các thủ tục áp dụng.',
        ],
        relatedSectionId: 'sec-chuong-4-1',
        legacyKeys: ['5.1'],
      },
      {
        id: 'c-4-2',
        code: '4.2.',
        title: 'Dự trù kinh phí',
        checklist: [
          'Lập bảng dự toán gồm hạng mục, đơn vị tính, số lượng, đơn giá, thành tiền và tổng cộng (hoặc ghi rõ nếu không dự kiến phát sinh chi phí).',
        ],
        relatedSectionId: 'sec-chuong-4-2',
        legacyKeys: ['5.2'],
      },
    ],
  },
  {
    partNumber: 2,
    groupId: 'format',
    shortLabel: 'Hình thức & TLTK',
    title: 'Hình thức trình bày & Tài liệu tham khảo',
    subtitle: 'Rà soát theo Phần II của hướng dẫn: thể thức A4, đề mục, trích dẫn Vancouver và Phụ lục',
    criteria: [
      {
        id: 'f-1',
        code: '1.',
        title: 'Trình tự sắp xếp đề cương và Mục lục',
        checklist: [
          'Đúng trình tự: 01 trang bìa (Phụ lục 1) → Danh mục chữ viết tắt (nếu có) → Mục lục → Nội dung chính → Tài liệu tham khảo → Phụ lục.',
          'Mục lục và số trang đã được cập nhật khớp thực tế.',
        ],
        relatedSectionId: 'sec-hinh-thuc-trinh-tu',
        legacyKeys: ['6.1'],
      },
      {
        id: 'f-2',
        code: '2.',
        title: 'Định dạng chung khổ A4',
        checklist: [
          'Khổ giấy A4, phông Times New Roman cỡ 13, giãn dòng 1,5, căn đều hai lề.',
          'Căn lề chuẩn: Trên 3,5 cm; dưới 3 cm; trái 3,5 cm; phải 2 cm.',
          'Đánh số trang bằng chữ số Ả Rập đặt giữa lề trên, bắt đầu từ trang Đặt vấn đề.',
        ],
        relatedSectionId: 'sec-hinh-thuc-dinh-dang',
      },
      {
        id: 'f-3',
        code: '3.',
        title: 'Chương, mục, bảng, hình và chữ viết tắt',
        checklist: [
          'Đánh số chương, mục (2.1.) và tiểu mục (2.2.1.) bằng chữ số Ả Rập tối đa 4 cấp có dấu chấm cuối; không để tiêu đề đứng một mình ở cuối trang.',
          'Đánh số bảng, hình riêng theo từng chương; đặt tên bảng ở phía trên, đặt tên hình và biểu đồ ở phía dưới.',
          'Viết đầy đủ thuật ngữ ở lần xuất hiện đầu tiên trước khi ghi chữ viết tắt trong ngoặc đơn.',
        ],
        relatedSectionId: 'sec-hinh-thuc-chuong-muc',
      },
      {
        id: 'f-4',
        code: '4.1. & 4.2.',
        title: 'Trích dẫn và Danh mục tài liệu tham khảo Vancouver',
        checklist: [
          '4.1. Trích dẫn trong văn bản: Đánh số [1] theo thứ tự xuất hiện lần đầu (gộp khoảng [19-23]), dùng lại số đã cấp khi trích lại.',
          '4.2. Danh mục TLTK: Khớp 100% với trích dẫn trong bài; trình bày chuẩn Vancouver, giữ nguyên ngôn ngữ gốc (khoảng 0,6–1 tài liệu/trang).',
          'Không xếp theo tên tác giả (A–B–C) và không tách riêng theo ngôn ngữ.',
        ],
        relatedSectionId: 'sec-trich-dan-vancouver',
        legacyKeys: ['6.2'],
      },
      {
        id: 'f-phu-luc',
        code: 'Phụ lục.',
        title: 'Công cụ thu thập, bảo mật dữ liệu và trung thực khoa học',
        checklist: [
          'Đính kèm công cụ dự kiến sử dụng và bản thông tin/chấp thuận tham gia (nếu phù hợp với đề tài).',
          'Không đính kèm dữ liệu định danh của người tham gia; đã kiểm tra tài liệu gốc và khai báo AI nếu học phần yêu cầu.',
        ],
        relatedSectionId: 'sec-phu-luc',
        legacyKeys: ['6.3', 'Phụ lục'],
      },
    ],
  },
  {
    partNumber: 3,
    groupId: 'presentation',
    shortLabel: 'Thuyết trình',
    title: 'Thuyết trình & Slide báo cáo',
    subtitle: 'Chuẩn bị slide, phân công trình bày và nội dung bảo vệ trước hội đồng',
    criteria: [
      {
        id: 'p-1',
        code: '1.',
        title: 'Thiết kế Slide báo cáo',
        checklist: [
          'Bố cục thoáng, cỡ chữ dễ đọc (≥ 20pt), sơ đồ và bảng biểu rõ ràng, không chép nguyên văn bản Word lên slide.',
        ],
        relatedSectionId: 'sec-tu-kiem-nhanh',
        legacyKeys: ['pres-1'],
      },
      {
        id: 'p-2',
        code: '2.',
        title: 'Kỹ năng trình bày và thời lượng',
        checklist: [
          'Phân công nhóm hợp lý, nói rõ ràng, làm chủ nội dung (không đọc slide) và bảo đảm đúng thời lượng.',
        ],
        relatedSectionId: 'sec-tu-kiem-nhanh',
        legacyKeys: ['pres-2'],
      },
      {
        id: 'p-3',
        code: '3.',
        title: 'Trả lời câu hỏi phản biện',
        checklist: [
          'Các thành viên hiểu rõ lý do chọn đề tài, thiết kế, cỡ mẫu, biến số và đạo đức nghiên cứu để trả lời đúng trọng tâm.',
        ],
        relatedSectionId: 'sec-tu-kiem-nhanh',
        legacyKeys: ['pres-3'],
      },
    ],
  },
];

export const AI_USAGE_OPTIONS: { value: AiUsageLevel; label: string }[] = [
  { value: 'none', label: 'Không sử dụng' },
  { value: 'proofread', label: 'Chỉ hỗ trợ rà soát chính tả và cách diễn đạt' },
  {
    value: 'assist',
    label: 'Hỗ trợ gợi ý ý tưởng/công cụ và nhóm đã tự biên tập lại toàn bộ',
  },
];

export const ALL_CRITERIA_ITEMS: ChecklistCriterion[] = CHECKLIST_PARTS.flatMap(
  (part) => part.criteria
);

export const ALL_CRITERIA_IDS: string[] = ALL_CRITERIA_ITEMS.map((c) => c.id);
