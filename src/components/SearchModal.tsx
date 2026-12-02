import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, CheckSquare, Search, X } from 'lucide-react';
import { SearchHit, searchDocuments } from '../utils/search';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectHit: (hit: SearchHit) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectHit,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const hits = useMemo(() => searchDocuments(query, 12), [query]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-[2px] p-3 sm:p-4 pt-6 sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm trong Hướng dẫn và Bảng kiểm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-600 dark:text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm mục hướng dẫn, biến số, cỡ mẫu, Vancouver, lỗi cần tránh..."
            aria-label="Nhập từ khóa tìm kiếm"
            className="w-full h-14 bg-transparent text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-11 h-11 -mr-1.5 sm:mr-0 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
            aria-label="Đóng hộp thoại tìm kiếm"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {hits.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Không tìm thấy mục nào khớp với “{query}”. Hãy thử từ khóa ngắn hơn (ví dụ: cỡ mẫu, biến số, đạo đức, Vancouver, L1).
            </div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() => {
                  onSelectHit(hit);
                  onClose();
                }}
                className="w-full text-left px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:bg-slate-100 dark:focus-visible:bg-slate-800"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    {hit.targetTab === 'guide' ? (
                      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{hit.category}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {hit.title}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {hit.snippet}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-slate-400 shrink-0 mt-1"
                  aria-hidden="true"
                />
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>Hỗ trợ tìm tiếng Việt có dấu hoặc không dấu</span>
          <span className="hidden sm:inline">Nhấn Esc để đóng</span>
        </div>
      </div>
    </div>
  );
};
