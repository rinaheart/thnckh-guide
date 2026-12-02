/**
 * Nguồn dữ liệu gốc 100% từ: "Hướng dẫn viết Đề cương NCKH_SV_2026.pdf" (#2026-12-01)
 * Trường Đại học Y - Dược, Đại học Huế | Học phần Thực hành NCKH | ĐD, HS, DS, XN.
 * Mọi section đều có sectionId cố định để liên kết sâu (#sectionId) và gắn hook bình luận.
 */

export interface GuideTableData {
  caption: string;
  headers: string[];
  rows: string[][];
  emptyResultColumnIndex?: number;
  note?: string;
}

export interface GuideBulletItem {
  lead?: string;
  text: string;
  linkUrl?: string;
  linkLabel?: string;
}

export interface GuideExampleBox {
  title: string;
  items: { label: string; value: string }[];
}

export interface GuideSubsection {
  sectionId: string;
  tocLabel: string;
  heading: string;
  paragraphs?: string[];
  bullets?: GuideBulletItem[];
  table?: GuideTableData;
  afterTableParagraphs?: string[];
  example?: GuideExampleBox;
}

export interface GuideSection {
  sectionId: string;
  partLabel: 'PHẦN I. NỘI DUNG' | 'PHẦN II. HÌNH THỨC TRÌNH BÀY' | 'RÀ SOÁT & PHỤ LỤC';
  tocLabel: string;
  heading: string;
  paragraphs?: string[];
  bullets?: GuideBulletItem[];
  example?: GuideExampleBox;
  table?: GuideTableData;
  subsections?: GuideSubsection[];
  specialBlock?: 'quick-check' | 'appendix-1' | 'appendix-2';
}

export const GUIDE_INTRO = {
  titleLine1: 'HƯỚNG DẪN VIẾT BÁO CÁO',
  titleLine2: 'ĐỀ CƯƠNG NGHIÊN CỨU',
  title: 'HƯỚNG DẪN VIẾT BÁO CÁO ĐỀ CƯƠNG NGHIÊN CỨU',
  subtitle: 'Học phần: Thực hành NCKH',
  openingNote:
    'Đề cương trình bày kế hoạch nghiên cứu, không phải báo cáo kết quả. Hướng dẫn này minh họa bằng một đề tài cắt ngang đơn giản. Nếu sử dụng thiết kế khác, nhóm thống nhất với giảng viên những nội dung cần điều chỉnh.',
};

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    sectionId: 'sec-dat-van-de',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Đặt vấn đề & Mục tiêu',
    heading: 'ĐẶT VẤN ĐỀ VÀ MỤC TIÊU NGHIÊN CỨU',
    bullets: [
      {
        lead: 'Đặt vấn đề:',
        text: 'Giới thiệu vấn đề nghiên cứu, giải thích vì sao vấn đề đáng được nghiên cứu, tóm tắt bằng chứng hiện có và chỉ ra thông tin đề tài có thể bổ sung. Dẫn nguồn cho các số liệu và nhận định quan trọng. Phần đặt vấn đề và mục tiêu thường dài khoảng 1-2 trang.',
      },
      {
        lead: 'Mục tiêu nghiên cứu:',
        text: 'Viết một hoặc hai mục tiêu cụ thể bằng động từ đo lường được. Mục tiêu phải phù hợp với tên đề tài và phạm vi nghiên cứu. Không cần thêm mục tiêu phân tích mối liên quan nếu đề tài chỉ nhằm mô tả. Nếu trình bày câu hỏi nghiên cứu riêng, bảo đảm câu hỏi và mục tiêu tương ứng với nhau.',
      },
    ],
    example: {
      title: 'Ví dụ minh họa',
      items: [
        {
          label: 'Tên đề tài',
          value: 'Kiến thức về sử dụng paracetamol của sinh viên ngành Dược tại Trường X năm 2027.',
        },
        {
          label: 'Mục tiêu',
          value: 'Mô tả điểm kiến thức về sử dụng paracetamol của sinh viên ngành Dược tại Trường X năm 2027.',
        },
        {
          label: 'Câu hỏi nghiên cứu',
          value: 'Điểm kiến thức về sử dụng paracetamol của nhóm sinh viên này phân bố như thế nào?',
        },
      ],
    },
  },
  {
    sectionId: 'sec-chuong-1',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Chương 1. Tổng quan tài liệu',
    heading: 'Chương 1. TỔNG QUAN TÀI LIỆU',
    paragraphs: [
      'Giải thích các khái niệm cần dùng trong đề tài. Tổng hợp các nghiên cứu trong và ngoài nước có liên quan trực tiếp: nghiên cứu trên đối tượng nào, đo lường bằng cách nào và có kết quả chính gì. So sánh những điểm giống, khác có ý nghĩa đối với đề tài; không chỉ tóm tắt lần lượt từng bài. Kết thúc bằng thông tin còn thiếu mà nghiên cứu của nhóm có thể bổ sung. Nếu chưa tìm được nghiên cứu sát đề tài, nêu rõ điều đó thay vì đưa thêm nguồn ít liên quan.',
    ],
  },
  {
    sectionId: 'sec-chuong-2',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Chương 2. Đối tượng & Phương pháp',
    heading: 'Chương 2. ĐỐI TƯỢNG VÀ PHƯƠNG PHÁP NGHIÊN CỨU',
    paragraphs: [
      'Đây là phần trọng tâm của đề cương, có thể trình bày trong khoảng 5-10 trang tùy đề tài. Mô tả đủ rõ để người đọc hiểu nhóm sẽ nghiên cứu ai, thu thập thông tin gì và phân tích như thế nào.',
    ],
    subsections: [
      {
        sectionId: 'sec-chuong-2-1',
        tocLabel: '2.1. Thiết kế, địa điểm & thời gian',
        heading: '2.1. Thiết kế, địa điểm và thời gian nghiên cứu',
        paragraphs: [
          'Ghi rõ thiết kế nghiên cứu (ví dụ: cắt ngang mô tả), địa điểm thực hiện và tháng/năm dự kiến thu thập dữ liệu. Nếu sử dụng hồ sơ có sẵn, phân biệt thời kỳ của hồ sơ với thời gian dự kiến trích lục.',
        ],
      },
      {
        sectionId: 'sec-chuong-2-2',
        tocLabel: '2.2. Đối tượng, cỡ mẫu & chọn mẫu',
        heading: '2.2. Đối tượng, cỡ mẫu và phương pháp chọn mẫu',
        bullets: [
          {
            lead: 'Đối tượng nghiên cứu:',
            text: 'Nêu nhóm muốn nghiên cứu và nhóm có thể tiếp cận. Ghi rõ tiêu chuẩn lựa chọn và tiêu chuẩn loại trừ, nếu có. Ghi nhận trường hợp từ chối tham gia riêng với trường hợp không đủ tiêu chuẩn.',
          },
          {
            lead: 'Cỡ mẫu:',
            text: 'Nêu số đối tượng cần và căn cứ xác định. Nếu dùng công thức tính cỡ mẫu, ghi rõ công thức, giải thích các tham số, lý do chọn giá trị và kết quả làm tròn. Nếu dự phòng không đáp ứng, phân biệt số cần có dữ liệu hợp lệ với số dự kiến mời. Nếu mời toàn bộ, ghi số người đủ điều kiện dự kiến.',
          },
          {
            lead: 'Phương pháp chọn mẫu:',
            text: 'Nêu nguồn danh sách hoặc cách xác định người đủ điều kiện, cách chọn hoặc mời, và cách ghi nhận trường hợp không tham gia. Chỉ gọi là chọn mẫu ngẫu nhiên khi thực tế có bước chọn ngẫu nhiên.',
          },
        ],
      },
      {
        sectionId: 'sec-chuong-2-3-bien-so',
        tocLabel: '2.3. Biến số và cách đo lường',
        heading: '2.3. Biến số và cách đo lường',
        paragraphs: [
          'Liệt kê các biến phục vụ mục tiêu nghiên cứu. Với mỗi biến, ghi nguồn thông tin, cách đo hoặc cách tính, loại biến, đơn vị hoặc cách phân loại. Với biến tính từ nhiều câu hỏi, nêu quy tắc chấm điểm và xử lý câu bỏ trống.',
        ],
        table: {
          caption: 'Bảng 2.1. Ví dụ về cách trình bày biến số nghiên cứu',
          headers: ['Biến số', 'Định nghĩa/cách đo', 'Loại biến', 'Giá trị/đơn vị'],
          rows: [
            ['Năm học', 'Năm học hiện tại, tự khai.', 'Thứ bậc', 'Năm 1, 2, 3'],
            [
              'Điểm kiến thức',
              'Tổng điểm 10 câu K1-K10. Đúng: 1 điểm; sai hoặc chọn “không biết”: 0 điểm. Không tính tổng nếu có ít nhất một câu bỏ trống.',
              'Định lượng',
              '0-10 điểm',
            ],
          ],
        },
        afterTableParagraphs: [
          'Số câu và cách chấm trên chỉ để minh họa. Nhóm cần ghi rõ nguồn và cơ sở xây dựng bộ câu hỏi. Chỉ phân loại “đạt/chưa đạt” khi có căn cứ xác định ngưỡng.',
        ],
      },
      {
        sectionId: 'sec-chuong-2-4',
        tocLabel: '2.4. Công cụ & quy trình thu thập',
        heading: '2.4. Công cụ và quy trình thu thập dữ liệu',
        paragraphs: [
          'Nêu loại công cụ dự kiến sử dụng, chẳng hạn bộ câu hỏi, bảng kiểm quan sát hoặc phiếu trích lục hồ sơ. Mô tả nguồn gốc, các phần chính và cách sử dụng. Đính kèm bản công cụ dự kiến trong phụ lục.',
          'Mô tả các bước thực hiện: ai thu thập, thu thập bằng cách nào, kiểm tra và ghi nhận dữ liệu ra sao. Nếu dự kiến thử công cụ, nêu mục đích thử, chẳng hạn kiểm tra câu hỏi khó hiểu hoặc thời lượng trả lời.',
          'Nếu có quy trình kỹ thuật, mô tả nguyên tắc, tài liệu quy trình, thiết bị hoặc vật tư chính, các bước thực hiện và tiêu chí đọc kết quả. Chỉ bổ sung thông số chi tiết khi cần để hiểu hoặc thực hiện phép đo.',
        ],
      },
      {
        sectionId: 'sec-chuong-2-5',
        tocLabel: '2.5. Xử lý và phân tích dữ liệu',
        heading: '2.5. Xử lý và phân tích dữ liệu',
        paragraphs: [
          'Nêu phần mềm dự kiến sử dụng, cách kiểm tra bản ghi trùng, giá trị sai hoặc thiếu, và cách phân tích theo từng mục tiêu. Ví dụ, với mục tiêu mô tả điểm kiến thức, dự kiến trình bày số sinh viên có điểm hợp lệ, số sinh viên không tính được điểm do thiếu câu trả lời, trung vị và tứ phân vị thứ nhất, thứ ba.',
          'Nếu có mục tiêu phân tích mối liên quan, ghi rõ kết cục, yếu tố cần xem xét và phương pháp dự kiến. Khi diễn giải nghiên cứu cắt ngang, không dùng kết quả về mối liên quan để khẳng định nguyên nhân.',
        ],
      },
      {
        sectionId: 'sec-chuong-2-6',
        tocLabel: '2.6. Đạo đức nghiên cứu',
        heading: '2.6. Đạo đức nghiên cứu',
        paragraphs: [
          'Nêu kế hoạch xin phép cơ sở và trình thẩm định đạo đức theo yêu cầu áp dụng nếu nghiên cứu được triển khai. Mô tả cách cung cấp thông tin, bảo đảm việc tham gia tự nguyện, quyền từ chối hoặc rút lui, và cách giảm bất tiện cho người tham gia. Nêu dữ liệu nào được thu thập, ai có quyền truy cập và dữ liệu được lưu trong bao lâu.',
          'Nếu học phần chỉ yêu cầu nộp đề cương, sinh viên không tự tuyển người tham gia, thử công cụ trên người tham gia hoặc thu thập dữ liệu khi chưa hoàn tất các thủ tục cần thiết.',
        ],
      },
    ],
  },
  {
    sectionId: 'sec-chuong-3',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Chương 3. Kết quả dự kiến',
    heading: 'Chương 3. KẾT QUẢ NGHIÊN CỨU DỰ KIẾN',
    paragraphs: [
      'Lập bảng trống hoặc khung biểu đồ theo từng mục tiêu. Ghi rõ chỉ số và đơn vị; có thể thêm bảng đặc điểm đối tượng nếu cần. Để trống các ô kết quả. Không điền số liệu giả hoặc viết nhận xét như thể đã thu thập dữ liệu.',
    ],
    table: {
      caption: 'Bảng 3.1. Điểm kiến thức về sử dụng paracetamol của sinh viên',
      headers: ['Chỉ số', 'Kết quả'],
      rows: [
        ['Số sinh viên có điểm hợp lệ', ''],
        ['Số sinh viên không tính được điểm do thiếu câu trả lời', ''],
        ['Trung vị điểm kiến thức (điểm)', ''],
        ['Tứ phân vị thứ nhất (điểm)', ''],
        ['Tứ phân vị thứ ba (điểm)', ''],
      ],
      emptyResultColumnIndex: 1,
      note: 'Lưu ý: Cột Kết quả bắt buộc để trống hoàn toàn trong đề cương.',
    },
  },
  {
    sectionId: 'sec-chuong-4',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Chương 4. Kế hoạch & Kinh phí',
    heading: 'Chương 4. KẾ HOẠCH THỰC HIỆN VÀ DỰ TRÙ KINH PHÍ',
    subsections: [
      {
        sectionId: 'sec-chuong-4-1',
        tocLabel: '4.1. Kế hoạch thực hiện',
        heading: '4.1. Kế hoạch thực hiện',
        paragraphs: [
          'Lập bảng gồm công việc, thời gian, người phụ trách và sản phẩm dự kiến. Các mốc có thể gồm: hoàn thiện đề cương và công cụ; hoàn tất thủ tục cần thiết; thu thập dữ liệu; làm sạch và phân tích dữ liệu; viết báo cáo. Không xếp lịch tuyển người tham gia hoặc thu thập dữ liệu trước khi hoàn tất các thủ tục áp dụng.',
        ],
      },
      {
        sectionId: 'sec-chuong-4-2',
        tocLabel: '4.2. Dự trù kinh phí',
        heading: '4.2. Dự trù kinh phí',
        paragraphs: [
          'Lập bảng dự toán gồm hạng mục, đơn vị tính, số lượng, đơn giá, thành tiền và tổng cộng. Nếu không dự kiến phát sinh chi phí, ghi rõ.',
        ],
      },
    ],
  },
  {
    sectionId: 'sec-tltk',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Tài liệu tham khảo',
    heading: 'TÀI LIỆU THAM KHẢO',
    paragraphs: [
      'Liệt kê các nguồn đã trích dẫn trong đề cương. Kiểm tra tài liệu gốc và bảo đảm nguồn dẫn hỗ trợ đúng nội dung được trích. Trình bày danh mục theo mục 4 của Phần II.',
    ],
  },
  {
    sectionId: 'sec-phu-luc',
    partLabel: 'PHẦN I. NỘI DUNG',
    tocLabel: 'Phụ lục (Nội dung)',
    heading: 'PHỤ LỤC',
    paragraphs: [
      'Đính kèm công cụ dự kiến sử dụng, bản thông tin và chấp thuận tham gia nếu phù hợp với đề tài, cùng các tài liệu hỗ trợ cần thiết. Không đính kèm dữ liệu định danh của người tham gia. Khai báo việc sử dụng AI nếu học phần có yêu cầu.',
    ],
  },
  {
    sectionId: 'sec-hinh-thuc-trinh-tu',
    partLabel: 'PHẦN II. HÌNH THỨC TRÌNH BÀY',
    tocLabel: '1. Trình tự sắp xếp đề cương',
    heading: '1. Trình tự sắp xếp đề cương',
    bullets: [
      { text: 'Bìa đề cương (theo mẫu tại Phụ lục 1).' },
      { text: 'Danh mục chữ viết tắt (nếu có).' },
      { text: 'Mục lục, ghi tên các chương, mục và số trang tương ứng.' },
      { text: 'Nội dung chính: Đặt vấn đề và mục tiêu nghiên cứu, tiếp theo là bốn chương theo Phần I.' },
      { text: 'Tài liệu tham khảo.' },
      { text: 'Phụ lục (nếu có).' },
    ],
  },
  {
    sectionId: 'sec-hinh-thuc-dinh-dang',
    partLabel: 'PHẦN II. HÌNH THỨC TRÌNH BÀY',
    tocLabel: '2. Định dạng chung',
    heading: '2. Định dạng chung',
    bullets: [
      { lead: 'Khổ giấy:', text: 'Trình bày trên khổ A4, ưu tiên in một mặt.' },
      { lead: 'Phông chữ:', text: 'Times New Roman, bảng mã Unicode, cỡ chữ 13 cho phần nội dung chính.' },
      { lead: 'Căn lề:', text: 'Trên 3,5 cm; dưới 3 cm; trái 3,5 cm; phải 2 cm.' },
      { lead: 'Giãn dòng và căn đoạn:', text: 'Giãn dòng 1,5; căn đều hai lề.' },
      {
        lead: 'Đánh số trang:',
        text: 'Dùng chữ số Ả Rập, đặt giữa lề trên; bắt đầu từ trang Đặt vấn đề.',
      },
      {
        lead: 'Độ dài:',
        text: 'Viết đủ nội dung cần thiết, không lặp ý để tăng số trang. Thực hiện theo giới hạn trang của học phần nếu có.',
      },
    ],
  },
  {
    sectionId: 'sec-hinh-thuc-chuong-muc',
    partLabel: 'PHẦN II. HÌNH THỨC TRÌNH BÀY',
    tocLabel: '3. Chương, mục, bảng, hình',
    heading: '3. Chương, mục, bảng, hình và phụ lục',
    bullets: [
      {
        text: 'Đánh số chương, mục và tiểu mục bằng chữ số Ả Rập, tối đa bốn cấp. Ví dụ: Chương 2 → Mục 2.1 → Tiểu mục 2.1.1 → Tiểu mục phụ 2.1.1.1. Xem ví dụ tại Phụ lục 2. Không để tiêu đề đứng một mình ở cuối trang.',
      },
      {
        text: 'Đánh số bảng, hình và biểu đồ riêng theo từng loại và từng chương. Đặt tên bảng ở phía trên; đặt tên hình và biểu đồ ở phía dưới.',
      },
      {
        text: 'Viết đầy đủ thuật ngữ ở lần xuất hiện đầu tiên, sau đó ghi chữ viết tắt trong ngoặc đơn. Sử dụng nhất quán trong toàn văn bản và lập danh mục nếu có chữ viết tắt.',
      },
      {
        text: 'Đánh số và đặt tên cho từng phụ lục. Dẫn đến phụ lục tương ứng trong nội dung đề cương khi cần.',
      },
    ],
  },
  {
    sectionId: 'sec-trich-dan-vancouver',
    partLabel: 'PHẦN II. HÌNH THỨC TRÌNH BÀY',
    tocLabel: '4. Trích dẫn & Tài liệu tham khảo',
    heading: '4. Trích dẫn và tài liệu tham khảo',
    subsections: [
      {
        sectionId: 'sec-trich-dan-4-1',
        tocLabel: '4.1. Trích dẫn trong văn bản',
        heading: '4.1. Trích dẫn trong văn bản',
        bullets: [
          {
            text: 'Dẫn nguồn đầy đủ khi sử dụng ý tưởng, số liệu hoặc kết quả nghiên cứu đã công bố, kể cả công trình mà người viết là đồng tác giả.',
          },
          {
            text: 'Đánh số tài liệu theo thứ tự xuất hiện lần đầu trong đề cương, đặt số trích dẫn trong ngoặc vuông, ví dụ: [1]. Khi trích dẫn lại cùng một tài liệu, dùng lại số đã cấp.',
          },
          {
            text: 'Khi một nội dung có nhiều nguồn, ghi các số trích dẫn theo thứ tự tăng dần; có thể gộp các số liên tiếp thành một khoảng, ví dụ: [19-23], [25], [41].',
          },
        ],
      },
      {
        sectionId: 'sec-trich-dan-4-2',
        tocLabel: '4.2. Danh mục tài liệu tham khảo',
        heading: '4.2. Danh mục tài liệu tham khảo',
        bullets: [
          {
            text: 'Chỉ liệt kê những tài liệu đã được trích dẫn trong đề cương. Sắp xếp theo thứ tự xuất hiện lần đầu, không xếp theo tên tác giả và không tách theo ngôn ngữ.',
          },
          {
            text: 'Giữ nguyên tên tài liệu bằng ngôn ngữ gốc; không phiên âm hoặc dịch.',
          },
          {
            text: 'Trình bày theo chuẩn Vancouver. Tham khảo cách ghi từng loại tài liệu trong hướng dẫn của Tạp chí Y Dược Huế:',
            linkUrl: 'https://huejmp.vn/index.php/journal/refercences',
            linkLabel: 'https://huejmp.vn/index.php/journal/refercences',
          },
          {
            text: 'Số lượng tài liệu tham khảo: Trung bình khoảng 0,6-1 tài liệu trên một trang báo cáo. Có thể sử dụng nhiều hơn tùy theo nội dung đề tài.',
          },
        ],
      },
    ],
  },
  {
    sectionId: 'sec-tu-kiem-nhanh',
    partLabel: 'RÀ SOÁT & PHỤ LỤC',
    tocLabel: 'Tự kiểm trước khi nộp',
    heading: 'TỰ KIỂM TRƯỚC KHI NỘP',
    paragraphs: ['Dùng để rà soát bài; không cần nộp kèm đề cương.'],
    specialBlock: 'quick-check',
  },
  {
    sectionId: 'sec-phu-luc-1',
    partLabel: 'RÀ SOÁT & PHỤ LỤC',
    tocLabel: 'Phụ lục 1. Bố cục trang bìa',
    heading: 'Phụ lục 1. BỐ CỤC TRANG BÌA ĐỀ CƯƠNG',
    paragraphs: [
      'Đề cương chỉ sử dụng 01 trang bìa theo đúng bố cục mẫu dưới đây (trình bày trên khổ A4, phông Times New Roman).',
    ],
    specialBlock: 'appendix-1',
  },
  {
    sectionId: 'sec-phu-luc-2',
    partLabel: 'RÀ SOÁT & PHỤ LỤC',
    tocLabel: 'Phụ lục 2. Ví dụ đánh số đề mục',
    heading: 'Phụ lục 2. VÍ DỤ ĐÁNH SỐ THỨ TỰ CHƯƠNG, MỤC VÀ TIỂU MỤC',
    specialBlock: 'appendix-2',
  },
];

export const APPENDIX_1_COVER = {
  university: 'ĐẠI HỌC HUẾ',
  school: 'TRƯỜNG ĐẠI HỌC Y - DƯỢC',
  groupHeading: 'Nhóm sinh viên thực hiện:',
  members: [
    '1. [Họ và tên] (Nhóm trưởng) - MSSV: …',
    '2. [Họ và tên] - MSSV: …',
    '3. [Họ và tên] - MSSV: …',
  ],
  classLine: 'Lớp: …',
  projectTitle: 'TÊN ĐỀ TÀI NGHIÊN CỨU',
  projectTitleNote: '(In hoa, đậm, cỡ chữ 16-18)',
  reportType: 'BÁO CÁO ĐỀ CƯƠNG NGHIÊN CỨU KHOA HỌC',
  courseLine: 'HỌC PHẦN: [TÊN CHÍNH THỨC CỦA HỌC PHẦN]',
  footerLine: 'Huế, năm 20...',
};

export const APPENDIX_2_NUMBERING = {
  chapterTitle: 'Chương 2',
  chapterHeading: 'ĐỐI TƯỢNG VÀ PHƯƠNG PHÁP NGHIÊN CỨU',
  items: [
    { level: 2, text: '2.1. Thiết kế, địa điểm và thời gian nghiên cứu' },
    { level: 2, text: '2.2. Đối tượng, cỡ mẫu và phương pháp chọn mẫu' },
    { level: 3, text: '2.2.1. Đối tượng nghiên cứu' },
    { level: 3, text: '2.2.2. Cỡ mẫu' },
    { level: 3, text: '2.2.3. Phương pháp chọn mẫu' },
    { level: 2, text: '2.3. Biến số và cách đo lường' },
    { level: 2, text: '2.4. Công cụ và quy trình thu thập dữ liệu' },
    { level: 2, text: '2.5. Xử lý và phân tích dữ liệu' },
    { level: 2, text: '2.6. Đạo đức nghiên cứu' },
  ],
};
