/**
 * Bảng tự kiểm đề cương NCKH theo từng mục — đồng bộ với
 * "Hướng dẫn viết Đề cương NCKH_SV_2026.pdf" (#2026-12-01).
 * Học phần: Thực hành NCKH | Trường Đại học Y - Dược, Đại học Huế | Hệ Cao đẳng: ĐD, HS, DS, XN.
 *
 * Lưu ý: Phần tự kiểm trình bày thuần dạng checklist rà soát theo từng mục (không gắn barem chấm điểm).
 */

export interface QuickCheckItem {
  id: string;
  text: string;
}

export interface ChecklistCriterion {
  code: string;
  title: string;
  checklist: string[];
  relatedSectionId: string;
}

export interface ChecklistPart {
  partNumber: number;
  title: string;
  subtitle: string;
  criteria: ChecklistCriterion[];
}

export type CriticalPitfallId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export interface CriticalPitfall {
  id: CriticalPitfallId;
  name: string;
  conditionText: string;
  checkPrompt: string;
  relatedSectionId: string;
}

export interface PresentationCheckItem {
  id: string;
  stt: number;
  title: string;
  requirement: string;
}

export type AiUsageLevel = 'none' | 'proofread' | 'assist';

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
    title: 'Đặt vấn đề & Mục tiêu nghiên cứu',
    subtitle: 'Kiểm tra lý do chọn đề tài, tên đề tài và mục tiêu',
    criteria: [
      {
        code: '1.1',
        title: 'Đặt vấn đề & Lý do chọn đề tài',
        checklist: [
          'Giới thiệu rõ vấn đề và lý do đáng nghiên cứu',
          'Tóm tắt bằng chứng hiện có kèm dẫn nguồn số liệu',
          'Chỉ rõ thông tin đề tài có thể bổ sung (khoảng 1–2 trang)',
        ],
        relatedSectionId: 'sec-dat-van-de',
      },
      {
        code: '1.2',
        title: 'Tên đề tài & Mục tiêu nghiên cứu',
        checklist: [
          'Viết 1 hoặc 2 mục tiêu cụ thể bằng động từ đo lường được',
          'Phù hợp với tên đề tài và phạm vi nghiên cứu',
          'Không thêm mục tiêu phân tích mối liên quan nếu đề tài chỉ nhằm mô tả',
        ],
        relatedSectionId: 'sec-dat-van-de',
      },
      {
        code: '1.3',
        title: 'Nhất quán giữa mục tiêu và câu hỏi nghiên cứu',
        checklist: [
          'Mục tiêu rõ ràng, khả thi theo thiết kế nghiên cứu',
          'Nếu có trình bày câu hỏi nghiên cứu riêng thì phải tương ứng chặt chẽ 1–1 với mục tiêu',
        ],
        relatedSectionId: 'sec-dat-van-de',
      },
    ],
  },
  {
    partNumber: 2,
    title: 'Tổng quan tài liệu',
    subtitle: 'Kiểm tra khái niệm, tổng hợp nghiên cứu và khoảng trống thông tin',
    criteria: [
      {
        code: '2.1',
        title: 'Khái niệm và định nghĩa cốt lõi',
        checklist: [
          'Giải thích chính xác, đầy đủ các khái niệm cần dùng trong đề tài, có dẫn nguồn tin cậy',
        ],
        relatedSectionId: 'sec-chuong-1',
      },
      {
        code: '2.2',
        title: 'Tổng hợp nghiên cứu trong và ngoài nước',
        checklist: [
          'Tổng hợp các nghiên cứu liên quan trực tiếp (nghiên cứu trên đối tượng nào, đo lường thế nào, kết quả chính gì)',
          'Nêu rõ nếu chưa tìm được nghiên cứu sát đề tài thay vì đưa thêm nguồn ít liên quan',
        ],
        relatedSectionId: 'sec-chuong-1',
      },
      {
        code: '2.3',
        title: 'So sánh và chỉ ra thông tin còn thiếu',
        checklist: [
          'So sánh các điểm giống, khác có ý nghĩa (không chỉ tóm tắt lần lượt từng bài)',
          'Kết thúc bằng khoảng trống hoặc thông tin còn thiếu mà nhóm sẽ bổ sung',
        ],
        relatedSectionId: 'sec-chuong-1',
      },
    ],
  },
  {
    partNumber: 3,
    title: 'Đối tượng & Phương pháp nghiên cứu',
    subtitle: 'Phần trọng tâm — rà soát kỹ từ Mục 2.1 đến Mục 2.6',
    criteria: [
      {
        code: '3.1',
        title: 'Thiết kế, địa điểm và thời gian nghiên cứu (Mục 2.1)',
        checklist: [
          'Ghi rõ thiết kế nghiên cứu, địa điểm và tháng/năm dự kiến thu thập dữ liệu (ở thời điểm tương lai)',
          'Nếu dùng hồ sơ có sẵn, phân biệt rõ thời kỳ của hồ sơ với thời gian dự kiến trích lục',
        ],
        relatedSectionId: 'sec-chuong-2-1',
      },
      {
        code: '3.2',
        title: 'Đối tượng & Tiêu chuẩn lựa chọn/loại trừ (Mục 2.2.1)',
        checklist: [
          'Nêu rõ nhóm muốn nghiên cứu và nhóm có thể tiếp cận',
          'Ghi rõ tiêu chuẩn lựa chọn và tiêu chuẩn loại trừ (nếu có)',
          'Ghi nhận trường hợp từ chối tham gia riêng với trường hợp không đủ tiêu chuẩn',
        ],
        relatedSectionId: 'sec-chuong-2-2',
      },
      {
        code: '3.3',
        title: 'Cỡ mẫu & Phương pháp chọn mẫu (Mục 2.2.2–2.2.3)',
        checklist: [
          'Nêu số đối tượng cần và căn cứ xác định (công thức, tham số, lý do chọn, làm tròn; hoặc số người đủ điều kiện nếu mời toàn bộ)',
          'Phân biệt rõ số cần có dữ liệu hợp lệ với số dự kiến mời tham gia',
          'Chỉ gọi là "chọn mẫu ngẫu nhiên" khi thực tế có bước chọn ngẫu nhiên',
        ],
        relatedSectionId: 'sec-chuong-2-2',
      },
      {
        code: '3.4',
        title: 'Biến số & Cách đo lường — Bảng 4 cột (Mục 2.3)',
        checklist: [
          'Kẻ bảng đủ 4 cột chuẩn (Biến số | Định nghĩa/cách đo | Loại biến | Giá trị/đơn vị)',
          'Nêu rõ quy tắc chấm điểm và cách xử lý câu bỏ trống',
          'Chỉ phân loại "đạt/chưa đạt" khi có căn cứ xác định ngưỡng',
        ],
        relatedSectionId: 'sec-chuong-2-3-bien-so',
      },
      {
        code: '3.5',
        title: 'Công cụ & Quy trình thu thập dữ liệu (Mục 2.4)',
        checklist: [
          'Nêu loại công cụ, nguồn gốc, các phần chính, cách sử dụng và đính kèm bản công cụ ở Phụ lục',
          'Mô tả rõ các bước thu thập, kiểm tra dữ liệu (và mục đích thử công cụ hoặc quy trình kỹ thuật nếu có)',
        ],
        relatedSectionId: 'sec-chuong-2-4',
      },
      {
        code: '3.6',
        title: 'Xử lý & Phân tích dữ liệu (Mục 2.5)',
        checklist: [
          'Nêu phần mềm dự kiến sử dụng, cách kiểm tra bản ghi trùng/sai/thiếu và cách phân tích theo từng mục tiêu',
          'Không dùng kết quả về mối liên quan ở nghiên cứu cắt ngang để khẳng định nguyên nhân',
        ],
        relatedSectionId: 'sec-chuong-2-5',
      },
      {
        code: '3.7',
        title: 'Đạo đức nghiên cứu (Mục 2.6)',
        checklist: [
          'Nêu kế hoạch xin phép cơ sở và trình thẩm định đạo đức theo yêu cầu áp dụng',
          'Mô tả cách cung cấp thông tin, bảo đảm tham gia tự nguyện, quyền từ chối/rút lui và giảm bất tiện cho người tham gia',
          'Ghi rõ dữ liệu nào được thu thập, ai có quyền truy cập và thời gian lưu giữ',
          'Không tự ý tuyển người tham gia hoặc thu thập dữ liệu khi chưa hoàn tất các thủ tục cần thiết',
        ],
        relatedSectionId: 'sec-chuong-2-6',
      },
    ],
  },
  {
    partNumber: 4,
    title: 'Kết quả nghiên cứu dự kiến',
    subtitle: 'Kiểm tra bảng trống và khung biểu đồ ở Chương 3',
    criteria: [
      {
        code: '4.1',
        title: 'Cấu trúc bảng/biểu đồ theo từng mục tiêu',
        checklist: [
          'Lập bảng trống hoặc khung biểu đồ tương ứng với từng mục tiêu (có thể thêm bảng đặc điểm đối tượng nếu cần)',
        ],
        relatedSectionId: 'sec-chuong-3',
      },
      {
        code: '4.2',
        title: 'Bảng trống / Khung biểu đồ đúng quy định',
        checklist: [
          'Ghi rõ chỉ số và đơn vị đo',
          'Để trống toàn bộ các ô kết quả',
          'Không điền số liệu giả hoặc viết nhận xét như thể đã thu thập dữ liệu',
        ],
        relatedSectionId: 'sec-chuong-3',
      },
    ],
  },
  {
    partNumber: 5,
    title: 'Kế hoạch thực hiện & Dự trù kinh phí',
    subtitle: 'Kiểm tra tiến độ triển khai và dự toán kinh phí ở Chương 4',
    criteria: [
      {
        code: '5.1',
        title: 'Kế hoạch thực hiện (Mục 4.1)',
        checklist: [
          'Bảng đủ 4 cột (công việc, thời gian, người phụ trách, sản phẩm dự kiến)',
          'Không xếp lịch tuyển người tham gia hoặc thu thập dữ liệu trước khi hoàn tất thủ tục áp dụng',
        ],
        relatedSectionId: 'sec-chuong-4-1',
      },
      {
        code: '5.2',
        title: 'Dự trù kinh phí (Mục 4.2)',
        checklist: [
          'Bảng dự toán đủ các cột (hạng mục, đơn vị tính, số lượng, đơn giá, thành tiền, tổng cộng)',
          'Hoặc ghi rõ nếu không dự kiến phát sinh chi phí',
        ],
        relatedSectionId: 'sec-chuong-4-2',
      },
    ],
  },
  {
    partNumber: 6,
    title: 'Hình thức trình bày, Tài liệu tham khảo & Trung thực khoa học',
    subtitle: 'Kiểm tra thể thức văn bản, trích dẫn Vancouver và bảo mật thông tin',
    criteria: [
      {
        code: '6.1',
        title: 'Cấu trúc & Định dạng văn bản (Phần II.1–II.3)',
        checklist: [
          'Đủ trình tự (Bìa theo Phụ lục 1, Danh mục chữ viết tắt nếu có, Mục lục, Nội dung chính, Tài liệu tham khảo, Phụ lục)',
          'Khổ A4, phông Times New Roman cỡ 13, lề Trên 3,5 – Dưới 3 – Trái 3,5 – Phải 2 cm, giãn dòng 1,5, căn đều, đánh số trang giữa lề trên từ trang Đặt vấn đề',
          'Đánh số đề mục tối đa 4 cấp; đặt tên bảng ở phía trên, tên hình/biểu đồ ở phía dưới',
        ],
        relatedSectionId: 'sec-hinh-thuc-dinh-dang',
      },
      {
        code: '6.2',
        title: 'Trích dẫn & Tài liệu tham khảo chuẩn Vancouver (Phần II.4)',
        checklist: [
          'Đánh số [1] theo thứ tự xuất hiện lần đầu (cho phép gộp khoảng [19-23]), khớp 100% với danh mục',
          'Không xếp theo tên tác giả (ABC), không tách riêng theo ngôn ngữ và giữ nguyên tên tài liệu bằng ngôn ngữ gốc',
          'Mật độ hợp lý (khoảng 0,6–1 tài liệu tham khảo/trang), ưu tiên nguồn phù hợp',
        ],
        relatedSectionId: 'sec-trich-dan-vancouver',
      },
      {
        code: '6.3',
        title: 'Văn phong, Chính tả & Trung thực khoa học',
        checklist: [
          'Văn phong khoa học, ít lỗi chính tả',
          'Đã kiểm tra tài liệu gốc, bảo đảm nguồn trích hỗ trợ đúng nội dung được nêu',
          'Không đính kèm thông tin nhận dạng cá nhân (họ tên, số điện thoại, mã định danh...) ở Phụ lục',
          'Khai báo việc sử dụng công cụ AI (nếu học phần có yêu cầu)',
        ],
        relatedSectionId: 'sec-phu-luc',
      },
    ],
  },
];

export const CRITICAL_PITFALLS: CriticalPitfall[] = [
  {
    id: 'L1',
    name: 'Thiếu nhất quán mục tiêu – phương pháp – tiến độ',
    conditionText:
      'Mục tiêu không khớp với Tên đề tài hoặc phạm vi nghiên cứu; suy diễn nguyên nhân – kết quả ở nghiên cứu cắt ngang; hoặc xếp lịch thu thập dữ liệu trước khi hoàn tất các thủ tục cần thiết.',
    checkPrompt: 'Đã kiểm tra: Mục tiêu khớp tên đề tài và tiến độ đúng trình tự thủ tục',
    relatedSectionId: 'sec-dat-van-de',
  },
  {
    id: 'L2',
    name: 'Thiếu căn cứ cỡ mẫu hoặc ghi sai cách chọn mẫu',
    conditionText:
      'Không nêu căn cứ xác định cỡ mẫu hoặc gọi là "chọn mẫu ngẫu nhiên" khi thực tế không có bước chọn ngẫu nhiên.',
    checkPrompt: 'Đã kiểm tra: Có căn cứ cỡ mẫu và gọi đúng tên phương pháp chọn mẫu',
    relatedSectionId: 'sec-chuong-2-2',
  },
  {
    id: 'L3',
    name: 'Điền sẵn số liệu hoặc viết nhận xét kết quả trong đề cương',
    conditionText:
      'Điền số liệu giả vào bảng trống ở Chương 3 hoặc viết nhận xét như thể đã thu thập dữ liệu.',
    checkPrompt: 'Đã kiểm tra: Toàn bộ ô kết quả Chương 3 để trống, không có nhận xét giả định',
    relatedSectionId: 'sec-chuong-3',
  },
  {
    id: 'L4',
    name: 'Vi phạm đạo đức nghiên cứu hoặc trung thực khoa học',
    conditionText:
      'Thiếu mục Đạo đức nghiên cứu; tự ý tuyển người/thu thập dữ liệu khi chưa xong thủ tục; đính kèm thông tin nhận dạng cá nhân ở Phụ lục; không trích dẫn nguồn; hoặc dùng tài liệu tham khảo bịa đặt/sai nguồn.',
    checkPrompt: 'Đã kiểm tra: Đầy đủ đạo đức nghiên cứu, ẩn danh dữ liệu và nguồn trích chính xác',
    relatedSectionId: 'sec-chuong-2-6',
  },
  {
    id: 'L5',
    name: 'Sắp xếp danh mục tài liệu tham khảo sai quy định Vancouver',
    conditionText:
      'Sắp xếp danh mục tài liệu tham khảo theo tên tác giả (A–B–C) hoặc tách riêng theo ngôn ngữ (Tiếng Việt / Tiếng Anh) thay vì theo thứ tự xuất hiện lần đầu.',
    checkPrompt: 'Đã kiểm tra: Danh mục đánh số [1] theo thứ tự xuất hiện, không tách ngôn ngữ',
    relatedSectionId: 'sec-trich-dan-vancouver',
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

export const PRESENTATION_CHECK_ITEMS: PresentationCheckItem[] = [
  {
    id: 'pres-1',
    stt: 1,
    title: 'Thiết kế Slide báo cáo',
    requirement:
      'Bố cục thoáng, cỡ chữ dễ đọc (≥20pt), sơ đồ/bảng rõ ràng, không chép nguyên văn bản Word',
  },
  {
    id: 'pres-2',
    stt: 2,
    title: 'Kỹ năng trình bày & Thời gian',
    requirement:
      'Nói rõ ràng, làm chủ nội dung (không đọc slide), phân công nhóm hợp lý, đúng thời lượng',
  },
  {
    id: 'pres-3',
    stt: 3,
    title: 'Trả lời câu hỏi phản biện',
    requirement:
      'Hiểu rõ thiết kế, cỡ mẫu, biến số và đạo đức của đề tài; trả lời đúng trọng tâm',
  },
];

export const ALL_CRITERIA_CODES: string[] = CHECKLIST_PARTS.flatMap((part) =>
  part.criteria.map((c) => c.code)
);
