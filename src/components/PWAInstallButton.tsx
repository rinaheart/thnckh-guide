import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'action';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isAction = variant === 'action';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          isAction
            ? 'inline-flex items-center justify-center gap-2 w-full min-h-11 sm:min-h-10 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400'
            : 'inline-flex items-center gap-1.5 min-h-11 sm:min-h-10 px-3.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1B365D] text-white hover:bg-[#152B4A] dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
        aria-label="Cài đặt ứng dụng vào màn hình chính"
      >
        <Download
          className={isAction ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5'}
          aria-hidden="true"
        />
        <span>Cài App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            isAction
              ? 'inline-flex items-center justify-center gap-2 w-full min-h-11 sm:min-h-10 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400'
              : 'inline-flex items-center gap-1.5 min-h-11 sm:min-h-10 px-3.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
          }
          aria-label="Hướng dẫn thêm vào màn hình chính trên iOS"
        >
          <Share
            className={isAction ? 'w-4 h-4 shrink-0' : 'w-3.5 h-3.5'}
            aria-hidden="true"
          />
          <span>{isAction ? 'Cài App' : 'Cài iOS'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-100"
                >
                  Thêm vào màn hình chính (iOS)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Đóng hướng dẫn cài đặt"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 list-decimal pl-5">
                <li>
                  Chạm biểu tượng <strong>Chia sẻ (Share)</strong> trên thanh công cụ trình duyệt Safari.
                </li>
                <li>
                  Cuộn xuống và chọn <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
                </li>
                <li>
                  Nhấn <strong>Thêm</strong> để mở nhanh và đọc tài liệu ngay cả khi không có mạng.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-11 rounded-lg bg-[#1B365D] dark:bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-[#152B4A] dark:hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
