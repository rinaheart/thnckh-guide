/**
 * Cấu hình ứng dụng & cờ tính năng (Feature Flags).
 * Sẵn sàng triển khai lên GitHub + Cloudflare Workers (Static Assets + D1).
 */

export const APP_META = {
  title: 'Hướng dẫn Viết Báo cáo Đề cương Nghiên cứu khoa học',
  course: 'Học phần: Thực hành NCKH',
  institution: 'Trường Đại học Y - Dược, Đại học Huế',
  program: 'Hệ Cao đẳng: ĐD, HS, DS, XN',
  guideVersion: '#2026-12-01',
  updatedYmd: '20261203-0603',
  hueJmpUrl: 'https://huejmp.vn/index.php/journal/refercences',
  guidePdfUrl: '/downloads/Huong-dan-viet-De-cuong-NCKH-SV-2026.pdf',
} as const;

/**
 * Extension Hook cho tính năng Bình luận / Hỏi đáp theo từng mục (Cloudflare Workers + D1).
 * Mặc định tắt ở bản MVP (không hiển thị bình luận giả).
 * Khi triển khai backend D1, đổi sang `true` hoặc dùng biến môi trường `VITE_ENABLE_COMMENTS=true`.
 */
export const ENABLE_COMMENTS: boolean =
  typeof import.meta !== 'undefined' &&
  typeof import.meta.env !== 'undefined' &&
  import.meta.env.VITE_ENABLE_COMMENTS === 'true';

export const COMMENTS_API_ENDPOINT = '/api/comments';
