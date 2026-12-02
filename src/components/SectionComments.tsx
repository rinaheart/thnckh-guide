import React, { useEffect, useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { COMMENTS_API_ENDPOINT, ENABLE_COMMENTS } from '../config';

export interface SectionCommentItem {
  id: string;
  sectionId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

interface SectionCommentsProps {
  sectionId: string;
  sectionTitle?: string;
}

/**
 * Extension Hook cho tính năng Bình luận / Hỏi đáp theo từng mục.
 * - Khi ENABLE_COMMENTS = false (mặc định ở bản MVP): ẩn hoàn toàn, không tải hay tạo dữ liệu giả.
 * - Khi bật ENABLE_COMMENTS = true: kết nối API `/api/comments?sectionId=...` (Cloudflare Workers + D1).
 */
export const SectionComments: React.FC<SectionCommentsProps> = ({
  sectionId,
  sectionTitle,
}) => {
  const [comments, setComments] = useState<SectionCommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!ENABLE_COMMENTS) return;
    let active = true;

    async function loadComments() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${COMMENTS_API_ENDPOINT}?sectionId=${encodeURIComponent(sectionId)}`
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as { comments?: SectionCommentItem[] };
        if (active) {
          setComments(Array.isArray(data.comments) ? data.comments : []);
        }
      } catch {
        if (active) {
          setError('Không thể tải mục hỏi đáp lúc này. Vui lòng thử lại sau.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadComments();
    return () => {
      active = false;
    };
  }, [sectionId]);

  if (!ENABLE_COMMENTS) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(COMMENTS_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionId,
          authorName: authorName.trim() || 'Sinh viên',
          content: content.trim(),
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const created = (await res.json()) as SectionCommentItem;
      setComments((prev) => [...prev, created]);
      setContent('');
    } catch {
      setError('Không gửi được câu hỏi. Vui lòng kiểm tra kết nối mạng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="no-print mt-8 pt-6 border-t border-slate-200 dark:border-slate-800"
      data-comments-section={sectionId}
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
        <MessageSquare className="w-4 h-4 text-slate-500" aria-hidden="true" />
        <span>
          Hỏi đáp mục này{sectionTitle ? `: ${sectionTitle}` : ''} ({comments.length})
        </span>
      </div>

      {loading && (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Đang tải thảo luận...</p>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-700 dark:text-red-400" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && comments.length === 0 && (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Chưa có câu hỏi nào ở mục này.
        </p>
      )}

      {comments.length > 0 && (
        <ul className="mt-4 space-y-3">
          {comments.map((item) => (
            <li
              key={item.id}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5 text-sm"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {item.authorName}
                </span>
                <span>{item.createdAt}</span>
              </div>
              <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.content}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <input
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Họ tên / Lớp (tùy chọn)"
          className="w-full sm:w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
        />
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Đặt câu hỏi về mục này..."
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={submitting || !content.trim()}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 py-2 rounded-lg bg-[#1B365D] text-white text-sm font-medium hover:bg-[#152B4A] disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Gửi</span>
          </button>
        </div>
      </form>
    </div>
  );
};
