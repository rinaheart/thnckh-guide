import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { APP_META } from './config';
import { ChecklistView } from './components/ChecklistView';
import { FirebaseErrorBoundary } from './components/FirebaseErrorBoundary';
import { GuideTocDrawer } from './components/GuideToc';
import { GuideView } from './components/GuideView';
import { ActiveTab, Header } from './components/Header';
import { ChangelogModal } from './components/ChangelogModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SearchModal } from './components/SearchModal';
import { ToolsView } from './components/ToolsView';
import { GUIDE_SECTIONS } from './data/guideData';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { useTheme } from './hooks/useTheme';
import {
  ChecklistStorageState,
  createInitialChecklistState,
  evaluateChecklist,
} from './utils/rubricEngine';
import { SearchHit } from './utils/search';

const DiscussionSection = React.lazy(() =>
  import('./components/DiscussionSection').then((m) => ({
    default: m.DiscussionSection,
  }))
);

const CHECKLIST_STORAGE_KEY = 'thnckh_checklist_pure_v1_state';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('guide');
  const [searchOpen, setSearchOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [tocDrawerOpen, setTocDrawerOpen] = useState(false);
  const [desktopTocOpen, setDesktopTocOpen] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    GUIDE_SECTIONS[0].sectionId
  );
  const { theme, toggleTheme } = useTheme();

  const [checklistState, setChecklistState] =
    useLocalStorageState<ChecklistStorageState>(
      CHECKLIST_STORAGE_KEY,
      createInitialChecklistState
    );

  const checklistProgress = useMemo(
    () => evaluateChecklist(checklistState),
    [checklistState]
  );

  // Scroll smoothly to a section after switching tabs
  const scrollToElementId = useCallback((elementId: string) => {
    window.setTimeout(() => {
      const target = document.getElementById(elementId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  }, []);

  // Support deep linking via URL hash (#sec-...) on initial load and hashchange
  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (!hash) return;
      if (hash.startsWith('sec-')) {
        setActiveTab('guide');
        setActiveSectionId(hash);
        scrollToElementId(hash);
      } else if (hash.startsWith('criterion-') || hash.startsWith('pitfall-')) {
        setActiveTab('checklist');
        scrollToElementId(hash);
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [scrollToElementId]);

  // Global Ctrl+K / Cmd+K shortcut to open quick search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTabChange = (nextTab: ActiveTab) => {
    setActiveTab(nextTab);
    setTocDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleToggleMenu = () => {
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    if (isDesktop && activeTab === 'guide') {
      setDesktopTocOpen((prev) => !prev);
    } else {
      setTocDrawerOpen((prev) => !prev);
    }
  };

  const handleSelectSearchHit = (hit: SearchHit) => {
    setActiveTab(hit.targetTab);
    setTocDrawerOpen(false);
    window.history.replaceState(null, '', `#${hit.sectionId}`);
    if (hit.targetTab === 'guide') {
      setActiveSectionId(hit.sectionId);
    }
    scrollToElementId(hit.sectionId);
  };

  const handleOpenGuideSection = (sectionId: string) => {
    if (sectionId === 'sec-thao-luan') {
      window.history.replaceState(null, '', '#sec-thao-luan');
      scrollToElementId('sec-thao-luan');
      return;
    }
    setActiveTab('guide');
    setActiveSectionId(sectionId);
    window.history.replaceState(null, '', `#${sectionId}`);
    scrollToElementId(sectionId);
  };

  const handleResetChecklist = () => {
    setChecklistState(createInitialChecklistState());
  };

  const tabPanelLabel =
    activeTab === 'guide'
      ? 'Hướng dẫn viết đề cương'
      : activeTab === 'checklist'
        ? 'Bảng tự kiểm đề cương'
        : 'Công cụ hỗ trợ nghiên cứu';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#1B365D] focus:text-white focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        Chuyển tới nội dung chính
      </a>

      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenSearch={() => setSearchOpen(true)}
        onToggleMenu={handleToggleMenu}
        theme={theme}
        onToggleTheme={toggleTheme}
        checklistCompleted={checklistProgress.overallCompleted}
        checklistTotal={checklistProgress.overallTotal}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <div
          id="main-tab-panel"
          role="tabpanel"
          aria-label={tabPanelLabel}
        >
          {activeTab === 'guide' && (
            <GuideView
              desktopTocOpen={desktopTocOpen}
              activeSectionId={activeSectionId}
              onActiveSectionChange={setActiveSectionId}
              onJumpToChecklist={() => handleTabChange('checklist')}
            />
          )}

          {activeTab === 'checklist' && (
            <ChecklistView
              state={checklistState}
              onChangeState={setChecklistState}
              onResetState={handleResetChecklist}
              onOpenGuideSection={handleOpenGuideSection}
            />
          )}

          {activeTab === 'tools' && <ToolsView />}
        </div>

        {/* Shared Discussion & Feedback Section visible across all 3 views */}
        <div
          className={`no-print ${
            activeTab === 'guide'
              ? 'mx-auto max-w-[1320px] px-2.5 sm:px-6 pb-4 sm:pb-8'
              : activeTab === 'checklist'
                ? 'mx-auto max-w-4xl px-3 sm:px-6 pb-4 sm:pb-8'
                : 'mx-auto max-w-5xl px-3 sm:px-6 pb-4 sm:pb-8'
          }`}
        >
          <div
            className={
              activeTab === 'guide' ? 'flex items-start gap-8 lg:gap-12' : ''
            }
          >
            {activeTab === 'guide' && desktopTocOpen && (
              <div className="hidden lg:block w-72 shrink-0" aria-hidden="true" />
            )}
            <div className={activeTab === 'guide' ? 'min-w-0 flex-1' : ''}>
              <div
                className={`${
                  activeTab === 'guide' ? 'mx-auto max-w-[74ch]' : ''
                } rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 px-4 py-5 sm:px-8 sm:py-7`}
              >
                <FirebaseErrorBoundary>
                  <React.Suspense
                    fallback={
                      <section
                        id="sec-thao-luan"
                        className="text-sm text-slate-500 dark:text-slate-400"
                      >
                        Đang tải khu vực thảo luận & góp ý...
                      </section>
                    }
                  >
                    <DiscussionSection
                      onJumpToSection={handleOpenGuideSection}
                    />
                  </React.Suspense>
                </FirebaseErrorBoundary>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="no-print border-t border-slate-200/80 dark:border-slate-800/80 py-1.5 mt-6">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={() => setChangelogOpen(true)}
            aria-label={`Cập nhật #${APP_META.updatedYmd} — xem nhật ký thay đổi`}
            className="inline-flex items-center min-h-10 sm:min-h-8 px-2 text-xs text-slate-600 dark:text-slate-400 hover:text-[#1B365D] dark:hover:text-blue-400 hover:underline underline-offset-4 transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
          >
            Cập nhật #{APP_META.updatedYmd}
          </button>
        </div>
      </footer>

      <GuideTocDrawer
        isOpen={tocDrawerOpen}
        activeSectionId={activeSectionId}
        onClose={() => setTocDrawerOpen(false)}
        onSelectSection={handleOpenGuideSection}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectHit={handleSelectSearchHit}
      />

      <ChangelogModal
        isOpen={changelogOpen}
        onClose={() => setChangelogOpen(false)}
      />

      <OfflineIndicator />
    </div>
  );
}
