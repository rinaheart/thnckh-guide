import React from 'react';
import { BookOpen, CheckSquare, Menu, Moon, Search, Sun, Wrench } from 'lucide-react';
import { ThemeMode } from '../hooks/useTheme';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

export type ActiveTab = 'guide' | 'checklist' | 'tools';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenSearch: () => void;
  onToggleMenu: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  checklistCompleted: number;
  checklistTotal: number;
}

const TABS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
  {
    id: 'guide',
    label: 'Hướng dẫn',
    icon: <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
  {
    id: 'checklist',
    label: 'Tự kiểm',
    icon: <CheckSquare className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
  {
    id: 'tools',
    label: 'Công cụ',
    icon: <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />,
  },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onOpenSearch,
  onToggleMenu,
  theme,
  onToggleTheme,
  checklistCompleted,
  checklistTotal,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      {/* Main 1-row 3-zone header bar (56px height) */}
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 h-14 flex items-center justify-between gap-4 md:gap-8">
        {/* Zone 1: Always-visible Menu icon + Brand Logo & Single-line Brand Wordmark */}
        <div className="flex items-center gap-1.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onToggleMenu}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 -ml-2.5 sm:-ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
            aria-label="Mở hoặc ẩn mục lục tài liệu"
            title="Mục lục"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onTabChange('guide')}
            className="inline-flex items-center gap-2 min-h-11 sm:min-h-9 px-1 text-left font-serif text-base sm:text-lg font-bold tracking-tight text-[#1B365D] dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 rounded"
          >
            <BrandLogo className="w-7 h-7 sm:w-7 sm:h-7 shrink-0" />
            <span>Đề cương NCKH</span>
          </button>
        </div>

        {/* Zone 2: Desktop Single-line Tab Navigation (clean underline typography, zero pills) */}
        <nav
          className="hidden md:flex items-center gap-8 h-full"
          role="tablist"
          aria-label="Chức năng chính"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`desktop-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="main-tab-panel"
                onClick={() => onTabChange(tab.id)}
                className={`relative h-full inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                  isActive
                    ? 'text-[#1B365D] dark:text-blue-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                {tab.id === 'checklist' && checklistCompleted > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    ({checklistCompleted}/{checklistTotal})
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1B365D] dark:bg-blue-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Subtle Icon-only Search + Theme + PWA Install */}
        <div className="flex items-center gap-0.5 sm:gap-1 -mr-1.5 sm:mr-0 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
            aria-label="Tìm kiếm trong tài liệu (Ctrl+K)"
            title="Tìm kiếm (Ctrl+K)"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <div className="hidden sm:block">
            <PWAInstallButton />
          </div>
        </div>
      </div>

      {/* Mobile Tab Strip (< md): compact 44px height (total sticky height = 100px = 11.8% of 844px) */}
      <nav
        className="md:hidden grid grid-cols-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
        role="tablist"
        aria-label="Chuyển mục trên điện thoại"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`mobile-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="main-tab-panel"
              onClick={() => onTabChange(tab.id)}
              className={`relative min-h-11 px-2 flex items-center justify-center gap-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                isActive
                  ? 'text-[#1B365D] dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#1B365D] dark:bg-blue-400"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
