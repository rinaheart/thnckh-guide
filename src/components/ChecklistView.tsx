import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  RotateCcw,
} from 'lucide-react';
import {
  AI_USAGE_OPTIONS,
  CHECKLIST_PARTS,
  ChecklistCriterion,
} from '../data/rubricData';
import {
  ChecklistStorageState,
  buildSummaryText,
  evaluateChecklist,
  isCriterionChecked,
  toggleCriterionState,
} from '../utils/rubricEngine';

interface ChecklistViewProps {
  state: ChecklistStorageState;
  onChangeState: React.Dispatch<React.SetStateAction<ChecklistStorageState>>;
  onResetState: () => void;
  onOpenGuideSection: (sectionId: string) => void;
}

type FilterMode = 'all' | 'unchecked';

/**
 * Tách phần đầu mục (ví dụ "2.2.1. Đối tượng nghiên cứu:" hoặc "4.1. Trích dẫn trong văn bản:")
 * để in đậm rõ ràng dấu chấm đề mục theo chuẩn bản in PDF.
 */
function renderSubBulletText(text: string): React.ReactNode {
  const match = text.match(/^(\d+(?:\.\d+)+\.\s+[^:]+:)\s*(.*)$/);
  if (!match) return text;
  return (
    <>
      <strong className="font-semibold text-slate-900 dark:text-slate-100">
        {match[1]}
      </strong>{' '}
      <span>{match[2]}</span>
    </>
  );
}

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  state,
  onChangeState,
  onResetState,
  onOpenGuideSection,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [collapsedParts, setCollapsedParts] = useState<Record<number, boolean>>(
    {}
  );
  const [expandedDoneIds, setExpandedDoneIds] = useState<
    Record<string, boolean>
  >({});

  const progress = useMemo(() => evaluateChecklist(state), [state]);
  const remainingCount = progress.overallTotal - progress.overallCompleted;

  const handleToggleCriterion = (criterion: ChecklistCriterion) => {
    onChangeState((prev) => toggleCriterionState(prev, criterion));
  };

  const handleTogglePartCollapse = (partNumber: number) => {
    setCollapsedParts((prev) => ({
      ...prev,
      [partNumber]: !prev[partNumber],
    }));
  };

  const allPartsCollapsed = CHECKLIST_PARTS.every(
    (p) => Boolean(collapsedParts[p.partNumber])
  );

  const handleToggleAllParts = () => {
    if (allPartsCollapsed) {
      setCollapsedParts({});
    } else {
      const next: Record<number, boolean> = {};
      for (const p of CHECKLIST_PARTS) {
        next[p.partNumber] = true;
      }
      setCollapsedParts(next);
    }
  };

  const handleToggleDoneDetail = (id: string) => {
    setExpandedDoneIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopySummary = async () => {
    const summary = buildSummaryText(state, progress);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2500);
  };

  const handleConfirmReset = () => {
    onResetState();
    setExpandedDoneIds({});
    setConfirmingReset(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-6 py-3.5 sm:py-6 lg:py-8 space-y-4 sm:space-y-5">
      {/* Compact Header */}
      <div className="space-y-1.5">
        <p className="text-xs text-slate-600 dark:text-slate-400">
          <span>Lộ trình rà soát 20 mục</span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span>Lưu tự động trên thiết bị</span>
        </p>

        <h1 className="font-serif text-lg sm:text-[22px] font-bold text-slate-950 dark:text-slate-50 leading-tight text-balance">
          Bảng tự kiểm Đề cương NCKH
        </h1>

        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          Bám sát trình tự Nội dung, Hình thức và Slide báo cáo. Chạm vào từng mục để đánh dấu; các ý phụ sẽ tự thu gọn khi mục đó hoàn thành.
        </p>
      </div>

      {/* Pinned Overall Progress Bar (3 Proportional Segments) */}
      <div className="no-print sticky top-[102px] md:top-[57px] z-20 -mx-3 px-3 sm:-mx-6 sm:px-6 pt-1.5 pb-1 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div
          data-testid="pinned-progress-bar"
          className={`rounded-xl border shadow-md transition-colors duration-200 px-3.5 py-2 sm:px-5 sm:py-2.5 ${
            progress.overallPercent === 100
              ? 'bg-emerald-800 dark:bg-emerald-950 border-emerald-700 dark:border-emerald-800 text-white shadow-emerald-950/15'
              : 'bg-[#1B365D] dark:bg-slate-900 border-[#152B4A] dark:border-slate-700 text-white shadow-slate-950/15'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-baseline gap-2 sm:gap-3 min-w-0">
              <span
                data-testid="overall-progress-percent"
                className="font-mono text-lg sm:text-xl font-bold tabular-nums tracking-tight text-white leading-none shrink-0"
              >
                {progress.overallPercent}%
              </span>

              <span className="text-xs sm:text-[13px] text-blue-100 dark:text-slate-300 truncate">
                <span className="font-semibold text-white">
                  {progress.overallPercent === 100 ? 'Hoàn tất' : 'Tổng tiến độ'}
                </span>
                <span
                  className="mx-1.5 text-blue-200/70 dark:text-slate-500"
                  aria-hidden="true"
                >
                  ·
                </span>
                <span
                  data-testid="overall-progress-label"
                  className="font-mono font-medium tabular-nums text-blue-100 dark:text-slate-200"
                >
                  {progress.overallCompleted}/{progress.overallTotal} mục
                </span>
              </span>

              <span className="hidden md:inline text-xs text-blue-200/90 dark:text-slate-400 tabular-nums whitespace-nowrap">
                ({progress.contentCompleted}/{progress.contentTotal} nội dung ·{' '}
                {progress.formatCompleted}/{progress.formatTotal} hình thức ·{' '}
                {progress.presentationCompleted}/{progress.presentationTotal}{' '}
                slide)
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center justify-center gap-1.5 min-h-10 sm:min-h-8 px-2.5 sm:px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 text-white text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {copiedSummary ? (
                <>
                  <Check
                    className="w-3.5 h-3.5 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sao chép</span>
                </>
              )}
            </button>
          </div>

          {/* 3-Segment Proportional Track (Nội dung 12 · Hình thức 5 · Slide 3) */}
          <div
            className="mt-1.5 flex items-center gap-1 h-1.5 w-full"
            role="progressbar"
            aria-valuenow={progress.overallCompleted}
            aria-valuemin={0}
            aria-valuemax={progress.overallTotal}
            aria-label="Tổng tiến độ rà soát đề cương"
          >
            {[
              {
                id: 'content',
                weight: progress.contentTotal,
                completed: progress.contentCompleted,
                total: progress.contentTotal,
                label: 'Nội dung',
              },
              {
                id: 'format',
                weight: progress.formatTotal,
                completed: progress.formatCompleted,
                total: progress.formatTotal,
                label: 'Hình thức & TLTK',
              },
              {
                id: 'presentation',
                weight: progress.presentationTotal,
                completed: progress.presentationCompleted,
                total: progress.presentationTotal,
                label: 'Thuyết trình & Slide',
              },
            ].map((seg) => {
              const segPct = Math.round((seg.completed / seg.total) * 100);
              const segDone = seg.completed === seg.total;
              return (
                <div
                  key={seg.id}
                  title={`${seg.label}: ${seg.completed}/${seg.total}`}
                  style={{ flexGrow: seg.weight, flexBasis: 0 }}
                  className="h-full rounded-full bg-white/20 overflow-hidden"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      segDone
                        ? 'bg-emerald-400'
                        : 'bg-sky-300 dark:bg-blue-400'
                    }`}
                    style={{ width: `${segPct}%` }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Card Summary Strip & 4-Button Balanced Control Grid */}
      <section
        id="sec-checklist-summary"
        aria-label="Tóm tắt tiến độ 3 nhóm và bộ lọc"
        className="space-y-2.5 sm:space-y-3 scroll-mt-40"
      >
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[
            {
              partNumber: 1,
              targetSectionId: 'sec-checklist-part-1',
              tag: 'Phần I',
              title: 'Nội dung',
              completed: progress.contentCompleted,
              total: progress.contentTotal,
              testId: 'content-check-count',
            },
            {
              partNumber: 2,
              targetSectionId: 'sec-checklist-part-2',
              tag: 'Phần II',
              title: 'Hình thức',
              completed: progress.formatCompleted,
              total: progress.formatTotal,
              testId: 'format-check-count',
            },
            {
              partNumber: 3,
              targetSectionId: 'sec-checklist-part-3',
              tag: 'Báo cáo',
              title: 'Slide',
              completed: progress.presentationCompleted,
              total: progress.presentationTotal,
              testId: 'presentation-check-count',
            },
          ].map((card) => {
            const isComplete = card.completed === card.total;
            const pct = Math.round((card.completed / card.total) * 100);
            const jumpToPart = () => {
              setCollapsedParts((prev) => ({
                ...prev,
                [card.partNumber]: false,
              }));
              window.setTimeout(() => {
                document
                  .getElementById(card.targetSectionId)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 30);
            };

            return (
              <button
                key={card.partNumber}
                type="button"
                onClick={jumpToPart}
                className={`group flex flex-col justify-between text-left rounded-xl border p-2.5 sm:p-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                  isComplete
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-full space-y-1.5">
                  <div className="flex items-baseline justify-between gap-1">
                    <span
                      data-testid={card.testId}
                      className={`font-mono text-base sm:text-xl font-bold tabular-nums leading-none ${
                        isComplete
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-950 dark:text-slate-50'
                      }`}
                    >
                      {card.completed}
                      <span className="text-[11px] sm:text-xs font-normal text-slate-600 dark:text-slate-400">
                        /{card.total}
                      </span>
                    </span>

                    <span
                      className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap shrink-0 ${
                        isComplete
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {isComplete && (
                        <CheckCircle2
                          className="w-3 h-3 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{card.tag}</span>
                    </span>
                  </div>

                  <div className="h-1 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        isComplete
                          ? 'bg-emerald-600 dark:bg-emerald-500'
                          : 'bg-[#1B365D] dark:bg-blue-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate w-full group-hover:text-[#1B365D] dark:group-hover:text-blue-400 transition-colors">
                  {card.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* 4 Equal-Width Functional Cards/Buttons: Tất cả · Chưa kiểm · Thu gọn · Đặt lại */}
        <div
          role="toolbar"
          aria-label="Bộ lọc và thao tác nhanh bảng tự kiểm"
          className="no-print grid grid-cols-4 gap-1.5 sm:gap-2.5"
        >
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            aria-pressed={filterMode === 'all'}
            className={`min-h-10 sm:min-h-9 px-1.5 sm:px-3 py-1.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
              filterMode === 'all'
                ? 'bg-[#1B365D] dark:bg-blue-600 border-[#1B365D] dark:border-blue-500 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            Tất cả
          </button>

          <button
            type="button"
            onClick={() => setFilterMode('unchecked')}
            aria-pressed={filterMode === 'unchecked'}
            className={`min-h-10 sm:min-h-9 px-1.5 sm:px-3 py-1.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
              filterMode === 'unchecked'
                ? 'bg-[#1B365D] dark:bg-blue-600 border-[#1B365D] dark:border-blue-500 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            Chưa kiểm
          </button>

          <button
            type="button"
            onClick={handleToggleAllParts}
            aria-pressed={allPartsCollapsed}
            className={`min-h-10 sm:min-h-9 px-1.5 sm:px-3 py-1.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
              allPartsCollapsed
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            {allPartsCollapsed ? (
              <>
                <ChevronDown className="hidden sm:inline w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Mở nhóm</span>
              </>
            ) : (
              <>
                <ChevronUp className="hidden sm:inline w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Thu gọn</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setConfirmingReset((prev) => !prev)}
            aria-expanded={confirmingReset}
            className={`min-h-10 sm:min-h-9 px-1.5 sm:px-3 py-1.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
              confirmingReset
                ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-700 dark:text-red-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <RotateCcw className="hidden sm:inline w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Đặt lại</span>
          </button>
        </div>

        {/* Inline Reset Confirmation Strip */}
        {confirmingReset && (
          <div className="no-print flex items-center justify-between gap-2 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/80 dark:bg-red-950/30 px-3 py-2">
            <p className="text-xs text-red-900 dark:text-red-200">
              Đặt lại toàn bộ 20 mục tự kiểm về trạng thái chưa đánh dấu?
            </p>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-8 px-2.5 py-1 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-8 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
              >
                Hủy
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Empty State when filterMode === 'unchecked' and all 20 items are complete */}
      {filterMode === 'unchecked' && remainingCount === 0 && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/25 p-5 text-center space-y-2">
          <p className="text-sm sm:text-base font-semibold text-emerald-900 dark:text-emerald-200">
            Nhóm đã hoàn tất rà soát cả 20/20 mục đề cương!
          </p>
          <p className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
            Bạn có thể sao chép bản tóm tắt ở thanh trên cùng hoặc chuyển sang chế độ “Tất cả” để xem lại chi tiết.
          </p>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className="mt-1 inline-flex items-center justify-center min-h-10 px-3.5 py-1.5 rounded-lg bg-emerald-800 text-white text-xs font-medium hover:bg-emerald-900 transition-colors cursor-pointer"
          >
            Xem tất cả 20 mục
          </button>
        </div>
      )}

      {/* 3 Unified Checklist Groups */}
      <div className="space-y-4">
        {CHECKLIST_PARTS.map((part) => {
          const pProgress = progress.partProgress[part.partNumber] ?? {
            completed: 0,
            total: part.criteria.length,
          };
          const isPartComplete = pProgress.completed === pProgress.total;
          const isCollapsed = Boolean(collapsedParts[part.partNumber]);

          const visibleCriteria =
            filterMode === 'unchecked'
              ? part.criteria.filter((c) => !isCriterionChecked(state, c))
              : part.criteria;

          if (filterMode === 'unchecked' && visibleCriteria.length === 0) {
            return null;
          }

          return (
            <section
              key={part.partNumber}
              id={`sec-checklist-part-${part.partNumber}`}
              aria-labelledby={`heading-part-${part.partNumber}`}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden scroll-mt-40"
            >
              {/* Collapsible Group Header Button */}
              <button
                type="button"
                onClick={() => handleTogglePartCollapse(part.partNumber)}
                aria-expanded={!isCollapsed}
                className={`w-full px-3.5 py-3 sm:px-5 sm:py-3.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white ${
                  isPartComplete
                    ? 'bg-emerald-800 dark:bg-emerald-950 text-white'
                    : 'bg-[#1B365D] dark:bg-slate-800/95 text-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <h2
                    id={`heading-part-${part.partNumber}`}
                    className="font-serif text-sm sm:text-base font-bold leading-snug"
                  >
                    Phần {part.partNumber}. {part.title}
                  </h2>
                  <p className="text-[11px] sm:text-xs text-blue-100/90 dark:text-slate-300 mt-0.5 truncate">
                    {part.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap">
                    {pProgress.completed}/{pProgress.total}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown
                      className="w-4 h-4 text-blue-100 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronUp
                      className="w-4 h-4 text-blue-100 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>

              {/* Criteria Rows */}
              {!isCollapsed && (
                <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
                  {visibleCriteria.map((criterion) => {
                    const checked = isCriterionChecked(state, criterion);
                    const showDetails =
                      !checked || Boolean(expandedDoneIds[criterion.id]);
                    const isNumericCode = /^\d/.test(criterion.code);

                    return (
                      <div
                        key={criterion.id}
                        id={`criterion-${criterion.id}`}
                        className={`px-3.5 py-2.5 sm:px-5 sm:py-3.5 scroll-mt-40 transition-colors ${
                          checked
                            ? 'bg-emerald-50/35 dark:bg-emerald-950/15'
                            : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        {/* Top Row: Full-Touch Label + Isolated Right Action Buttons */}
                        <div className="flex items-start justify-between gap-2">
                          <label className="min-w-0 flex-1 flex items-start gap-2.5 sm:gap-3 cursor-pointer select-none min-h-11 py-1">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => handleToggleCriterion(criterion)}
                              className="mt-0.5 h-5 w-5 rounded border-slate-400 dark:border-slate-500 text-emerald-700 focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500 cursor-pointer shrink-0"
                            />
                            <span
                              className={`text-sm sm:text-[15px] leading-snug transition-colors ${
                                checked
                                  ? 'text-slate-600 dark:text-slate-400'
                                  : 'text-slate-950 dark:text-slate-100'
                              }`}
                            >
                              <span
                                className={`${
                                  isNumericCode ? 'font-mono tabular-nums' : 'font-sans'
                                } font-bold mr-1.5 ${
                                  checked
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-[#1B365D] dark:text-blue-400'
                                }`}
                              >
                                {criterion.code}
                              </span>
                              <span
                                className={`font-semibold ${
                                  checked
                                    ? 'line-through decoration-slate-400/70 dark:decoration-slate-500/70'
                                    : ''
                                }`}
                              >
                                {criterion.title}
                              </span>
                            </span>
                          </label>

                          <div className="no-print flex items-center gap-0.5 shrink-0 -mr-1 sm:mr-0">
                            {checked && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleDoneDetail(criterion.id)
                                }
                                aria-expanded={showDetails}
                                aria-label={`${
                                  showDetails ? 'Ẩn ý' : 'Chi tiết'
                                } mục ${criterion.code}`}
                                className="inline-flex items-center justify-center gap-1 min-h-11 sm:min-h-8 px-2 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                <span>{showDetails ? 'Ẩn ý' : 'Chi tiết'}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                onOpenGuideSection(criterion.relatedSectionId)
                              }
                              aria-label={`Hướng dẫn mục ${criterion.code}`}
                              title="Mở mục hướng dẫn tương ứng"
                              className="inline-flex items-center justify-center gap-1 min-h-11 min-w-11 sm:min-h-8 sm:min-w-0 px-2 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#1B365D] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
                            >
                              <BookOpen
                                className="w-3.5 h-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span className="hidden sm:inline">
                                Hướng dẫn
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Sub-Bullets: Auto-collapsed when checked unless manually toggled open */}
                        {showDetails && (
                          <ul className="mt-1.5 pl-7 sm:pl-8 pr-1 space-y-1 text-xs sm:text-[13.5px] text-slate-700 dark:text-slate-300 leading-relaxed list-disc marker:text-slate-400 dark:marker:text-slate-500">
                            {criterion.checklist.map((item, idx) => (
                              <li key={idx}>{renderSubBulletText(item)}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Consolidated Optional Disclosure: Group Info & AI Declaration */}
      <details className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 group">
        <summary className="px-4 py-3.5 sm:px-5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer list-none flex items-center justify-between gap-2 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400">
          <span>Thông tin nhóm & Khai báo sử dụng AI (tùy chọn)</span>
          <span className="text-xs font-normal text-slate-600 dark:text-slate-400 group-open:hidden shrink-0">
            Mở rộng
          </span>
          <span className="text-xs font-normal text-slate-600 dark:text-slate-400 hidden group-open:inline shrink-0">
            Thu gọn
          </span>
        </summary>

        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-5">
          {/* Group Metadata Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="input-group-class"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Lớp
              </label>
              <input
                id="input-group-class"
                type="text"
                value={state.groupClass}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    groupClass: e.target.value,
                  }))
                }
                placeholder="VD: CĐ Dược K25A"
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
            <div>
              <label
                htmlFor="input-group-leader"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Nhóm trưởng
              </label>
              <input
                id="input-group-leader"
                type="text"
                value={state.groupLeader}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    groupLeader: e.target.value,
                  }))
                }
                placeholder="Họ và tên nhóm trưởng"
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
            <div>
              <label
                htmlFor="input-submission-date"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Ngày dự kiến nộp
              </label>
              <input
                id="input-submission-date"
                type="text"
                value={state.submissionDate}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    submissionDate: e.target.value,
                  }))
                }
                placeholder="dd/mm/2026"
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-3">
              <label
                htmlFor="input-topic-title"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Tên đề tài
              </label>
              <input
                id="input-topic-title"
                type="text"
                value={state.topicTitle}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    topicTitle: e.target.value,
                  }))
                }
                placeholder="Nhập tên đề tài nghiên cứu của nhóm..."
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
          </div>

          {/* AI Usage & Source Commitment */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
            <fieldset className="space-y-1.5">
              <legend className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Khai báo mức độ sử dụng AI (nếu học phần yêu cầu)
              </legend>
              <div className="space-y-1">
                {AI_USAGE_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-start gap-2.5 min-h-10 py-1 text-xs sm:text-sm text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="ai-usage-level"
                      value={opt.value}
                      checked={state.aiUsageLevel === opt.value}
                      onChange={() =>
                        onChangeState((prev) => ({
                          ...prev,
                          aiUsageLevel: opt.value,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 text-[#1B365D] focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="input-ai-tool"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Công cụ AI đã sử dụng (nếu có)
              </label>
              <input
                id="input-ai-tool"
                type="text"
                value={state.aiToolName}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    aiToolName: e.target.value,
                  }))
                }
                placeholder="Ví dụ: Không sử dụng / Tên công cụ hỗ trợ chính tả..."
                className="w-full sm:max-w-md min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>

            <label className="flex items-start gap-2.5 min-h-11 pt-2 border-t border-slate-100 dark:border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={state.sourceCommitted}
                onChange={(e) =>
                  onChangeState((prev) => ({
                    ...prev,
                    sourceCommitted: e.target.checked,
                  }))
                }
                className="mt-0.5 h-5 w-5 rounded border-slate-400 text-[#1B365D] focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
              />
              <span className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                <strong>Cam kết nguồn:</strong> Nhóm đã kiểm tra tài liệu gốc và bảo đảm 100% nguồn trích dẫn hỗ trợ đúng nội dung được trích; không đính kèm dữ liệu định danh người tham gia.
              </span>
            </label>
          </div>
        </div>
      </details>
    </div>
  );
};
