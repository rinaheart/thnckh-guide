import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  AI_USAGE_OPTIONS,
  CHECKLIST_PARTS,
  CRITICAL_PITFALLS,
  CriticalPitfallId,
  PRESENTATION_CHECK_ITEMS,
  QUICK_CHECK_ITEMS,
} from '../data/rubricData';
import {
  ChecklistStorageState,
  buildSummaryText,
  evaluateChecklist,
} from '../utils/rubricEngine';

interface ChecklistViewProps {
  state: ChecklistStorageState;
  onChangeState: React.Dispatch<React.SetStateAction<ChecklistStorageState>>;
  onResetState: () => void;
  onOpenGuideSection: (sectionId: string) => void;
}

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  state,
  onChangeState,
  onResetState,
  onOpenGuideSection,
}) => {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const progress = useMemo(() => evaluateChecklist(state), [state]);

  const toggleQuickCheck = (id: string) => {
    onChangeState((prev) => ({
      ...prev,
      quickChecks: {
        ...prev.quickChecks,
        [id]: !prev.quickChecks[id],
      },
    }));
  };

  const toggleCriterion = (code: string) => {
    onChangeState((prev) => ({
      ...prev,
      checkedCriteria: {
        ...prev.checkedCriteria,
        [code]: !prev.checkedCriteria[code],
      },
    }));
  };

  const togglePitfallCheck = (ruleId: CriticalPitfallId) => {
    onChangeState((prev) => ({
      ...prev,
      checkedPitfalls: {
        ...prev.checkedPitfalls,
        [ruleId]: !prev.checkedPitfalls[ruleId],
      },
    }));
  };

  const togglePresentationCheck = (id: string) => {
    onChangeState((prev) => ({
      ...prev,
      checkedPresentation: {
        ...prev.checkedPresentation,
        [id]: !prev.checkedPresentation[id],
      },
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
    setConfirmingReset(false);
  };

  const quickProgressPct = Math.round(
    (progress.quickCheckCompleted / progress.quickCheckTotal) * 100
  );

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-4 sm:py-6 lg:py-10 space-y-5 sm:space-y-7">
      {/* Page Title & Metadata (unified h1 scale matching GuideView and ToolsView) */}
      <div className="space-y-2.5">
        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400">
          <span>Rà soát theo từng mục</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Lưu tự động trên thiết bị này</span>
        </p>

        <h1 className="font-serif text-xl sm:text-[22px] font-bold text-slate-950 dark:text-slate-50 leading-tight max-w-2xl text-balance">
          Bảng tự kiểm Đề cương Nghiên cứu khoa học
        </h1>

        <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
          Đề cương trình bày kế hoạch nghiên cứu, không phải báo cáo kết quả. Sinh viên đánh dấu lần lượt từng mục để kiểm tra độ đầy đủ, tính nhất quán và hình thức trước khi nộp bài.
        </p>
      </div>

      {/* Always-Pinned Overall Progress Bar at Top */}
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
                <span className="mx-1.5 text-blue-200/70 dark:text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span
                  data-testid="overall-progress-label"
                  className="font-mono font-medium tabular-nums text-blue-100 dark:text-slate-200"
                >
                  {progress.overallCompleted}/{progress.overallTotal} mục
                </span>
              </span>

              <span className="hidden lg:inline text-xs text-blue-200/90 dark:text-slate-400 tabular-nums whitespace-nowrap">
                ({progress.quickCheckCompleted}/{progress.quickCheckTotal} nhanh ·{' '}
                {progress.criteriaCompleted}/{progress.criteriaTotal} nội dung ·{' '}
                {progress.pitfallsCompleted}/{progress.pitfallsTotal} lỗi ·{' '}
                {progress.presentationCompleted}/{progress.presentationTotal} slide)
              </span>
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              aria-label="Sao chép kết quả rà soát"
              className="inline-flex items-center justify-center gap-1.5 min-h-9 sm:min-h-8 px-2.5 sm:px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 text-white text-xs font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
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

          {/* 4-Segment Proportional Track (Phần A · Phần B · L1–L5 · Slide) */}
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
                id: 'quick',
                weight: progress.quickCheckTotal,
                completed: progress.quickCheckCompleted,
                total: progress.quickCheckTotal,
                label: 'Phần A',
              },
              {
                id: 'criteria',
                weight: progress.criteriaTotal,
                completed: progress.criteriaCompleted,
                total: progress.criteriaTotal,
                label: 'Phần B',
              },
              {
                id: 'pitfalls',
                weight: progress.pitfallsTotal,
                completed: progress.pitfallsCompleted,
                total: progress.pitfallsTotal,
                label: 'Lỗi L1–L5',
              },
              {
                id: 'presentation',
                weight: progress.presentationTotal,
                completed: progress.presentationCompleted,
                total: progress.presentationTotal,
                label: 'Slide',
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
                      segDone ? 'bg-emerald-400' : 'bg-sky-300 dark:bg-blue-400'
                    }`}
                    style={{ width: `${segPct}%` }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Checklist Breakdown Summary & Reset Actions */}
      <section
        id="sec-checklist-summary"
        aria-label="Chi tiết tiến độ từng phần"
        className="space-y-3 scroll-mt-44"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {[
            {
              id: 'quick',
              targetSectionId: 'sec-checklist-phan-a',
              tag: 'Phần A',
              title: 'Tự kiểm nhanh',
              completed: progress.quickCheckCompleted,
              total: progress.quickCheckTotal,
              subtitle:
                progress.quickCheckCompleted === progress.quickCheckTotal
                  ? 'Đã rà đủ 6 mục'
                  : '6 mục cốt lõi',
              testId: 'quick-check-count',
            },
            {
              id: 'criteria',
              targetSectionId: 'sec-checklist-phan-b',
              tag: 'Phần B',
              title: 'Nội dung & Hình thức',
              completed: progress.criteriaCompleted,
              total: progress.criteriaTotal,
              subtitle:
                progress.criteriaCompleted === progress.criteriaTotal
                  ? 'Đã rà đủ 20 mục'
                  : '20 mục chi tiết',
              testId: 'criteria-check-count',
            },
            {
              id: 'pitfalls',
              targetSectionId: 'sec-loi-can-tranh',
              tag: 'L1–L5',
              title: 'Lỗi cần tránh',
              completed: progress.pitfallsCompleted,
              total: progress.pitfallsTotal,
              subtitle:
                progress.pitfallsCompleted === progress.pitfallsTotal
                  ? 'Đã rà đủ 5 lỗi'
                  : 'Rà trước khi nộp',
              testId: 'pitfalls-check-count',
            },
            {
              id: 'presentation',
              targetSectionId: 'sec-presentation',
              tag: 'Slide',
              title: 'Thuyết trình & Slide',
              completed: progress.presentationCompleted,
              total: progress.presentationTotal,
              subtitle:
                progress.presentationCompleted === progress.presentationTotal
                  ? 'Đã chuẩn bị đủ'
                  : 'Chuẩn bị báo cáo nhóm',
              testId: 'presentation-check-count',
            },
          ].map((card) => {
            const isComplete = card.completed === card.total;
            const pct = Math.round((card.completed / card.total) * 100);
            const jumpToSection = () => {
              document
                .getElementById(card.targetSectionId)
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            };

            return (
              <button
                key={card.id}
                type="button"
                onClick={jumpToSection}
                className={`group flex flex-col justify-between text-left h-full rounded-xl border p-3 sm:p-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                  isComplete
                    ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-full space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      data-testid={card.testId}
                      className={`font-mono text-xl sm:text-2xl font-bold tabular-nums leading-none ${
                        isComplete
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-950 dark:text-slate-50'
                      }`}
                    >
                      {card.completed}
                      <span className="text-xs sm:text-sm font-normal text-slate-600 dark:text-slate-400">
                        /{card.total}
                      </span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 ${
                        isComplete
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {isComplete && (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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

                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 w-full space-y-0.5">
                  <p className="text-[12.5px] sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug tracking-[-0.01em] sm:tracking-normal group-hover:text-[#1B365D] dark:group-hover:text-blue-400 transition-colors">
                    {card.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-snug">
                    {card.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Toolbar: Copy Detailed Summary & Inline Reset */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-2 min-h-11 sm:min-h-10 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#1B365D] dark:text-blue-300 text-xs sm:text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
          >
            {copiedSummary ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Sao chép kết quả rà soát</span>
              </>
            )}
          </button>

          <div>
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-10 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Đặt lại</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-700 dark:text-slate-300">
                  Xóa toàn bộ?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="min-h-11 sm:min-h-10 px-3.5 py-1.5 rounded-lg bg-red-700 text-white text-xs font-medium hover:bg-red-800 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                >
                  Xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="min-h-11 sm:min-h-10 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Group Info (Optional collapsible disclosure) */}
      <details className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 group">
        <summary className="px-5 py-3.5 sm:px-6 text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer list-none flex items-center justify-between gap-2 select-none rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400">
          <span>Thông tin nhóm (tùy chọn)</span>
          <span className="text-xs font-normal text-slate-600 dark:text-slate-400 group-open:hidden">
            Mở rộng
          </span>
          <span className="text-xs font-normal text-slate-600 dark:text-slate-400 hidden group-open:inline">
            Thu gọn
          </span>
        </summary>
        <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="input-group-class"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Lớp
            </label>
            <input
              id="input-group-class"
              type="text"
              value={state.groupClass}
              onChange={(e) =>
                onChangeState((prev) => ({ ...prev, groupClass: e.target.value }))
              }
              placeholder="VD: CĐ Dược K25A"
              className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="input-group-leader"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Nhóm trưởng
            </label>
            <input
              id="input-group-leader"
              type="text"
              value={state.groupLeader}
              onChange={(e) =>
                onChangeState((prev) => ({ ...prev, groupLeader: e.target.value }))
              }
              placeholder="Họ và tên nhóm trưởng"
              className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
            />
          </div>
          <div>
            <label
              htmlFor="input-submission-date"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Ngày dự kiến nộp
            </label>
            <input
              id="input-submission-date"
              type="text"
              value={state.submissionDate}
              onChange={(e) =>
                onChangeState((prev) => ({ ...prev, submissionDate: e.target.value }))
              }
              placeholder="dd/mm/2026"
              className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
            />
          </div>
          <div className="sm:col-span-3">
            <label
              htmlFor="input-topic-title"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Tên đề tài
            </label>
            <input
              id="input-topic-title"
              type="text"
              value={state.topicTitle}
              onChange={(e) =>
                onChangeState((prev) => ({ ...prev, topicTitle: e.target.value }))
              }
              placeholder="Nhập tên đề tài nghiên cứu của nhóm..."
              className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
            />
          </div>
        </div>
      </details>

      {/* PHẦN A: 6-Item Quick Check from Page 6 */}
      <section
        id="sec-checklist-phan-a"
        aria-labelledby="heading-phan-a"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5 scroll-mt-44"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2
              id="heading-phan-a"
              className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50"
            >
              Phần A. Tự kiểm nhanh trước khi nộp
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              6 mục cốt lõi cần kiểm tra — chỉ dùng để tự rà soát, không cần nộp kèm đề cương.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#1B365D] dark:text-blue-400 shrink-0">
            Hoàn thành: {progress.quickCheckCompleted}/{progress.quickCheckTotal} ({quickProgressPct}%)
          </span>
        </div>

        {/* Progress Bar */}
        <div
          className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress.quickCheckCompleted}
          aria-valuemin={0}
          aria-valuemax={progress.quickCheckTotal}
          aria-label="Tiến độ hoàn thành tự kiểm nhanh"
        >
          <div
            className="h-full bg-[#1B365D] dark:bg-blue-500 transition-all duration-200"
            style={{ width: `${quickProgressPct}%` }}
          />
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {QUICK_CHECK_ITEMS.map((item, idx) => {
            const checked = Boolean(state.quickChecks[item.id]);
            return (
              <li key={item.id} className="py-3 first:pt-1 last:pb-0">
                <label className="flex items-start gap-3.5 cursor-pointer select-none min-h-11 py-1">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleQuickCheck(item.id)}
                    className="mt-1 h-5 w-5 rounded border-slate-400 dark:border-slate-500 text-[#1B365D] focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <span
                    className={`text-base leading-relaxed transition-colors ${
                      checked
                        ? 'text-slate-600 dark:text-slate-400 line-through decoration-slate-400 dark:decoration-slate-500'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400 mr-1.5">
                      {idx + 1}.
                    </span>
                    {item.text}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* PHẦN B: 20 Criteria Pure Checklist */}
      <section
        id="sec-checklist-phan-b"
        aria-labelledby="heading-phan-b"
        className="space-y-6 scroll-mt-44"
      >
        <div className="space-y-1.5">
          <h2
            id="heading-phan-b"
            className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50"
          >
            Phần B. Rà soát chi tiết nội dung & hình thức (20 mục)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Đánh dấu từng mục sau khi đã kiểm tra đầy đủ các gạch đầu dòng tương ứng. Nhấn “Hướng dẫn” để xem lại quy định chi tiết của mục đó.
          </p>
        </div>

        <div className="space-y-6">
          {CHECKLIST_PARTS.map((part) => {
            const pProgress = progress.partProgress[part.partNumber] ?? {
              completed: 0,
              total: part.criteria.length,
            };
            return (
              <div
                key={part.partNumber}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
              >
                {/* Part Header Bar */}
                <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-[#1B365D] text-white flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-serif text-base font-bold">
                      {part.partNumber}. {part.title}
                    </h3>
                    <p className="text-xs text-blue-100 mt-0.5">{part.subtitle}</p>
                  </div>
                  <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap shrink-0 pt-0.5">
                    {pProgress.completed}/{pProgress.total} mục
                  </span>
                </div>

                {/* Criteria Checklist Rows */}
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {part.criteria.map((criterion) => {
                    const checked = Boolean(state.checkedCriteria[criterion.code]);

                    return (
                      <div
                        key={criterion.code}
                        id={`criterion-${criterion.code}`}
                        className={`p-4 sm:p-5 scroll-mt-44 transition-colors ${
                          checked
                            ? 'bg-emerald-50/40 dark:bg-emerald-950/15'
                            : 'bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
                          <label className="min-w-0 flex-1 flex items-start gap-3 cursor-pointer select-none min-h-11 py-0.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCriterion(criterion.code)}
                              aria-label={`Đánh dấu đã kiểm mục ${criterion.code}: ${criterion.title}`}
                              className="mt-1 h-5 w-5 rounded border-slate-400 dark:border-slate-500 text-emerald-700 focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500 cursor-pointer shrink-0"
                            />
                            <div className="min-w-0 flex-1 space-y-2">
                              <h4 className="text-[15px] sm:text-base font-semibold text-slate-950 dark:text-slate-100 leading-snug">
                                <span className="font-mono text-[#1B365D] dark:text-blue-400 mr-2">
                                  {criterion.code}
                                </span>
                                <span>{criterion.title}</span>
                              </h4>
                            </div>
                          </label>

                          <div className="no-print flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 shrink-0">
                            <span
                              className={`text-xs font-medium whitespace-nowrap ${
                                checked
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {checked ? 'Đã kiểm tra' : 'Chưa kiểm'}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenGuideSection(criterion.relatedSectionId)}
                              aria-label={`Xem hướng dẫn mục ${criterion.code}`}
                              className="inline-flex items-center justify-center gap-1 min-h-11 sm:min-h-8 px-2.5 sm:px-2 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#1B365D] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
                            >
                              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hướng dẫn</span>
                            </button>
                          </div>
                        </div>

                        <ul className="mt-2.5 pl-12 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-disc marker:text-slate-500 dark:marker:text-slate-400">
                          {criterion.checklist.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* MỤC 2: 5 lỗi nghiêm trọng cần tránh */}
      <section
        id="sec-loi-can-tranh"
        aria-labelledby="heading-loi-can-tranh"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden scroll-mt-44"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="heading-loi-can-tranh"
              className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50"
            >
              5 lỗi nghiêm trọng cần tránh
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Kiểm tra và đánh dấu xác nhận bài viết không mắc các lỗi phổ biến dưới đây trước khi nộp.
            </p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#1B365D] dark:text-blue-400">
            {progress.pitfallsCompleted}/{progress.pitfallsTotal} đã rà
          </span>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {CRITICAL_PITFALLS.map((rule) => {
            const checked = Boolean(state.checkedPitfalls[rule.id]);

            return (
              <div
                key={rule.id}
                id={`pitfall-${rule.id}`}
                className={`p-4 sm:p-5 scroll-mt-44 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                  checked ? 'bg-emerald-50/40 dark:bg-emerald-950/15' : ''
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <span className="font-mono text-sm font-bold text-[#1B365D] dark:text-blue-400">
                        {rule.id}
                      </span>
                      <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                        {rule.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenGuideSection(rule.relatedSectionId)}
                      aria-label={`Xem hướng dẫn tránh lỗi ${rule.id}`}
                      className="no-print inline-flex items-center justify-center gap-1 min-h-11 sm:min-h-8 px-2.5 sm:px-2 -mr-2 sm:mr-0 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#1B365D] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hướng dẫn</span>
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rule.conditionText}
                  </p>
                </div>

                <label
                  className={`shrink-0 w-full md:w-auto inline-flex items-center justify-between md:justify-start gap-2.5 min-h-11 px-3.5 py-2 rounded-lg border text-sm cursor-pointer select-none transition-colors ${
                    checked
                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePitfallCheck(rule.id)}
                      aria-label={`Xác nhận đã kiểm tra lỗi ${rule.id}: ${rule.name}`}
                      className="h-5 w-5 rounded border-slate-400 text-emerald-700 focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
                    />
                    <span className="font-medium whitespace-nowrap">
                      {checked ? 'Đã kiểm tra, không mắc' : 'Xác nhận không mắc'}
                    </span>
                  </span>
                  {checked && <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* MỤC 3: Khai báo AI & Cam kết nguồn */}
      <section
        aria-labelledby="heading-ai-declare"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-5"
      >
        <div>
          <h2
            id="heading-ai-declare"
            className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50"
          >
            Khai báo sử dụng AI & Cam kết kiểm chứng nguồn
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 italic">
            Áp dụng nếu học phần có yêu cầu.
          </p>
        </div>

        <fieldset className="space-y-2.5">
          <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
            Mức độ sử dụng AI
          </legend>
          <div className="space-y-2">
            {AI_USAGE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-start gap-3 min-h-11 py-1.5 text-sm sm:text-base text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <input
                  type="radio"
                  name="ai-usage-level"
                  value={opt.value}
                  checked={state.aiUsageLevel === opt.value}
                  onChange={() =>
                    onChangeState((prev) => ({ ...prev, aiUsageLevel: opt.value }))
                  }
                  className="mt-1 h-4 w-4 text-[#1B365D] focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="input-ai-tool"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Công cụ AI đã sử dụng (nếu có)
          </label>
          <input
            id="input-ai-tool"
            type="text"
            value={state.aiToolName}
            onChange={(e) =>
              onChangeState((prev) => ({ ...prev, aiToolName: e.target.value }))
            }
            placeholder="Ví dụ: Không sử dụng / Tên công cụ hỗ trợ chính tả..."
            className="w-full sm:max-w-md min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
          />
        </div>

        <label className="flex items-start gap-3 min-h-11 pt-3 border-t border-slate-100 dark:border-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={state.sourceCommitted}
            onChange={(e) =>
              onChangeState((prev) => ({
                ...prev,
                sourceCommitted: e.target.checked,
              }))
            }
            className="mt-1 h-5 w-5 rounded border-slate-400 text-[#1B365D] focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
          />
          <span className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
            <strong>Cam kết nguồn:</strong> Nhóm đã kiểm tra tài liệu gốc và bảo đảm 100% nguồn trích dẫn hỗ trợ đúng nội dung được trích; không đính kèm dữ liệu định danh người tham gia.
          </span>
        </label>
      </section>

      {/* MỤC 4: Chuẩn bị Thuyết trình & Slide (Checklist thuần) */}
      <section
        id="sec-presentation"
        aria-labelledby="heading-presentation"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden scroll-mt-44"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-950/70">
          <div>
            <h2
              id="heading-presentation"
              className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50"
            >
              Chuẩn bị Thuyết trình & Slide
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Rà soát slide, phân công trình bày và nội dung bảo vệ trước hội đồng.
            </p>
          </div>
          <span
            data-testid="presentation-total"
            className="font-mono text-sm sm:text-base font-bold tabular-nums text-[#1B365D] dark:text-blue-400"
          >
            {progress.presentationCompleted}/{progress.presentationTotal} đã chuẩn bị
          </span>
        </div>

        <ul className="divide-y divide-slate-200 dark:divide-slate-800">
          {PRESENTATION_CHECK_ITEMS.map((item) => {
            const checked = Boolean(state.checkedPresentation[item.id]);
            return (
              <li
                key={item.id}
                className={`p-4 sm:p-5 transition-colors ${
                  checked ? 'bg-emerald-50/40 dark:bg-emerald-950/15' : ''
                }`}
              >
                <label className="flex items-start gap-3.5 min-h-11 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePresentationCheck(item.id)}
                    aria-label={`Đánh dấu đã chuẩn bị mục ${item.stt}: ${item.title}`}
                    className="mt-1 h-5 w-5 rounded border-slate-400 dark:border-slate-500 text-emerald-700 focus:ring-2 focus:ring-[#1B365D] cursor-pointer shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-base font-semibold text-slate-950 dark:text-slate-100">
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 mr-2">
                        {item.stt}.
                      </span>
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.requirement}
                    </p>
                  </div>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
