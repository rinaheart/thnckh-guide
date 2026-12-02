import {
  ALL_CRITERIA_CODES,
  AiUsageLevel,
  CHECKLIST_PARTS,
  CRITICAL_PITFALLS,
  CriticalPitfallId,
  PRESENTATION_CHECK_ITEMS,
  QUICK_CHECK_ITEMS,
} from '../data/rubricData';

export interface ChecklistStorageState {
  groupClass: string;
  groupLeader: string;
  submissionDate: string;
  topicTitle: string;
  quickChecks: Record<string, boolean>;
  checkedCriteria: Record<string, boolean>;
  checkedPitfalls: Record<CriticalPitfallId, boolean>;
  aiUsageLevel: AiUsageLevel | null;
  aiToolName: string;
  sourceCommitted: boolean;
  checkedPresentation: Record<string, boolean>;
}

export interface PartProgress {
  completed: number;
  total: number;
}

export interface ChecklistProgress {
  quickCheckCompleted: number;
  quickCheckTotal: number;
  criteriaCompleted: number;
  criteriaTotal: number;
  partProgress: Record<number, PartProgress>;
  pitfallsCompleted: number;
  pitfallsTotal: number;
  presentationCompleted: number;
  presentationTotal: number;
  overallCompleted: number;
  overallTotal: number;
  overallPercent: number;
}

export function createInitialChecklistState(): ChecklistStorageState {
  return {
    groupClass: '',
    groupLeader: '',
    submissionDate: '',
    topicTitle: '',
    quickChecks: {},
    checkedCriteria: {},
    checkedPitfalls: {
      L1: false,
      L2: false,
      L3: false,
      L4: false,
      L5: false,
    },
    aiUsageLevel: null,
    aiToolName: '',
    sourceCommitted: false,
    checkedPresentation: {},
  };
}

/**
 * Tổng hợp tiến độ rà soát bảng kiểm theo từng phần (không gắn điểm/barem).
 */
export function evaluateChecklist(state: ChecklistStorageState): ChecklistProgress {
  const quickCheckCompleted = QUICK_CHECK_ITEMS.filter(
    (item) => Boolean(state.quickChecks?.[item.id])
  ).length;
  const quickCheckTotal = QUICK_CHECK_ITEMS.length;

  let criteriaCompleted = 0;
  const partProgress: Record<number, PartProgress> = {};

  for (const part of CHECKLIST_PARTS) {
    let completed = 0;
    for (const criterion of part.criteria) {
      if (state.checkedCriteria?.[criterion.code]) {
        completed += 1;
        criteriaCompleted += 1;
      }
    }
    partProgress[part.partNumber] = {
      completed,
      total: part.criteria.length,
    };
  }
  const criteriaTotal = ALL_CRITERIA_CODES.length;

  const pitfallsCompleted = CRITICAL_PITFALLS.filter(
    (rule) => Boolean(state.checkedPitfalls?.[rule.id])
  ).length;
  const pitfallsTotal = CRITICAL_PITFALLS.length;

  const presentationCompleted = PRESENTATION_CHECK_ITEMS.filter(
    (item) => Boolean(state.checkedPresentation?.[item.id])
  ).length;
  const presentationTotal = PRESENTATION_CHECK_ITEMS.length;

  const overallCompleted =
    quickCheckCompleted + criteriaCompleted + pitfallsCompleted + presentationCompleted;
  const overallTotal =
    quickCheckTotal + criteriaTotal + pitfallsTotal + presentationTotal;
  const overallPercent =
    overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0;

  return {
    quickCheckCompleted,
    quickCheckTotal,
    criteriaCompleted,
    criteriaTotal,
    partProgress,
    pitfallsCompleted,
    pitfallsTotal,
    presentationCompleted,
    presentationTotal,
    overallCompleted,
    overallTotal,
    overallPercent,
  };
}

export function buildSummaryText(
  state: ChecklistStorageState,
  progress: ChecklistProgress
): string {
  const lines: string[] = [];
  lines.push('TÓM TẮT RÀ SOÁT ĐỀ CƯƠNG NCKH');
  lines.push('Học phần: Thực hành NCKH — Trường ĐH Y - Dược, ĐH Huế');
  lines.push('--------------------------------------------------');
  if (state.topicTitle.trim()) lines.push(`Tên đề tài: ${state.topicTitle.trim()}`);
  if (state.groupClass.trim() || state.groupLeader.trim()) {
    lines.push(
      `Lớp: ${state.groupClass.trim() || '...'} | Nhóm trưởng: ${state.groupLeader.trim() || '...'}`
    );
  }
  if (state.submissionDate.trim()) {
    lines.push(`Ngày dự kiến nộp: ${state.submissionDate.trim()}`);
  }

  lines.push(
    `Tổng tiến độ rà soát: ${progress.overallCompleted}/${progress.overallTotal} mục (${progress.overallPercent}%)`
  );
  lines.push(
    `1. Tự kiểm nhanh: ${progress.quickCheckCompleted}/${progress.quickCheckTotal} mục`
  );
  lines.push(
    `2. Rà soát nội dung & hình thức: ${progress.criteriaCompleted}/${progress.criteriaTotal} mục`
  );

  for (const part of CHECKLIST_PARTS) {
    const p = progress.partProgress[part.partNumber] ?? {
      completed: 0,
      total: part.criteria.length,
    };
    const uncheckedCodes = part.criteria
      .filter((c) => !state.checkedCriteria?.[c.code])
      .map((c) => c.code);
    const suffix =
      uncheckedCodes.length > 0 ? ` (chưa xong: ${uncheckedCodes.join(', ')})` : ' (đủ)';
    lines.push(
      `   - Phần ${part.partNumber} (${part.title}): ${p.completed}/${p.total}${suffix}`
    );
  }

  const uncheckedPitfalls = CRITICAL_PITFALLS.filter(
    (rule) => !state.checkedPitfalls?.[rule.id]
  ).map((r) => r.id);
  lines.push(
    `3. Rà soát 5 lỗi nghiêm trọng cần tránh: ${progress.pitfallsCompleted}/${progress.pitfallsTotal}${
      uncheckedPitfalls.length > 0
        ? ` (chưa rà: ${uncheckedPitfalls.join(', ')})`
        : ' (đã kiểm tra đủ L1–L5)'
    }`
  );

  lines.push(
    `4. Chuẩn bị Thuyết trình & Slide: ${progress.presentationCompleted}/${progress.presentationTotal} mục`
  );

  if (state.sourceCommitted) {
    lines.push('5. Cam kết nguồn & bảo mật dữ liệu: Đã xác nhận');
  }

  return lines.join('\n');
}
