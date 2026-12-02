import React, { useEffect, useRef } from 'react';
import { PlusCircle, Wrench, CheckCircle2, X } from 'lucide-react';
import {
  CHANGELOG_RELEASES,
  ChangelogCategoryKey,
} from '../data/changelogData';
import { APP_META } from '../config';

interface ChangelogModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_ICON: Record<ChangelogCategoryKey, React.ReactNode> = {
  features: (
    <PlusCircle
      className="w-3.5 h-3.5 text-[#1B365D] dark:text-blue-400 shrink-0"
      aria-hidden="true"
    />
  ),
  improvements: (
    <Wrench
      className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0"
      aria-hidden="true"
    />
  ),
  fixes: (
    <CheckCircle2
      className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0"
      aria-hidden="true"
    />
  ),
};

export const ChangelogModal: React.FC<ChangelogModalProps> = ({
  isOpen,
  onClose,
}) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 backdrop-blur-[2px] p-3 sm:p-4 pt-8 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-labelledby="changelog-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <h2
              id="changelog-modal-title"
              className="font-serif text-base sm:text-lg font-bold text-slate-950 dark:text-slate-50"
            >
              Nhật ký cập nhật
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
              Phiên bản hiện tại: #{APP_META.updatedYmd}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
            aria-label="Đóng nhật ký cập nhật"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div
          tabIndex={0}
          aria-label="Danh sách phiên bản cập nhật"
          className="max-h-[68vh] overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
        >
          {CHANGELOG_RELEASES.map((release) => (
            <section
              key={release.version}
              aria-label={`Phiên bản ${release.version}`}
              className="px-4 sm:px-5 py-4 sm:py-5 space-y-3.5"
            >
              <div className="flex items-baseline gap-2 text-sm">
                <h3 className="font-mono font-bold text-[#1B365D] dark:text-blue-400">
                  {release.version}
                </h3>
                <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  {release.dateLabel}
                </span>
              </div>

              <div className="space-y-3">
                {release.sections.map((section) => (
                  <div key={section.category} className="space-y-1.5">
                    <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {CATEGORY_ICON[section.category]}
                      <span>{section.label}</span>
                    </h4>
                    <ul className="space-y-1.5 pl-5 list-disc marker:text-slate-400 dark:marker:text-slate-500 text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed">
                      {section.items.map((item) => (
                        <li key={item.lead}>
                          <strong className="font-semibold text-slate-900 dark:text-slate-100">
                            {item.lead}:
                          </strong>{' '}
                          {item.detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="px-4 sm:px-5 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <span>Tài liệu hướng dẫn {APP_META.guideVersion}</span>
          <span className="hidden sm:inline">Nhấn Esc để đóng</span>
        </div>
      </div>
    </div>
  );
};
