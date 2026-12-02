import {
  ALL_CRITERIA_ITEMS,
  AiUsageLevel,
  CHECKLIST_PARTS,
  ChecklistCriterion,
} from '../data/rubricData';

export interface ChecklistStorageState {
  groupClass: string;
  groupLeader: string;
  submissionDate: string;
  topicTitle: string;
  checkedCriteria: Record<string, boolean>;
  aiUsageLevel: AiUsageLevel | null;
  aiToolName: string;
  sourceCommitted: boolean;
  /** Giữ tương thích ngược với dữ liệu đã lưu trên thiết bị từ phiên bản trước */
  quickChecks?: Record<string, boolean>;
  checkedPitfalls?: Record<string, boolean>;
  checkedPresentation?: Record<string, boolean>;
}

export interface PartProgress {
  completed: number;
  total: number;
}

export interface ChecklistProgress {
  contentCompleted: number;
  contentTotal: number;
  formatCompleted: number;
  formatTotal: number;
  presentationCompleted: number;
  presentationTotal: number;
  partProgress: Record<number, PartProgress>;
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
    checkedCriteria: {},
    aiUsageLevel: null,
    aiToolName: '',
    sourceCommitted: false,
  };
}

/**
 * Kiểm tra trạng thái hoàn thành của một mục tự kiểm (tương thích ngược với khóa cũ trong localStorage).
 */
export function isCriterionChecked(
  state: ChecklistStorageState,
  criterion: ChecklistCriterion
): boolean {
  const map = state.checkedCriteria ?? {};
  if (typeof map[criterion.id] === 'boolean') {
    return map[criterion.id];
  }
  if (typeof map[criterion.code] === 'boolean') {
    return map[criterion.code];
  }
  if (criterion.legacyKeys) {
    for (const key of criterion.legacyKeys) {
      if (map[key] === true) return true;
      if (state.checkedPresentation?.[key] === true) return true;
    }
  }
  return false;
}

/**
 * Đảo trạng thái đánh dấu của một mục tự kiểm và đồng bộ khóa lưu trữ.
 */
export function toggleCriterionState(
  prev: ChecklistStorageState,
  criterion: ChecklistCriterion
): ChecklistStorageState {
  const nextVal = !isCriterionChecked(prev, criterion);
  const nextCriteria: Record<string, boolean> = {
    ...(prev.checkedCriteria ?? {}),
    [criterion.id]: nextVal,
  };

  if (criterion.code in nextCriteria) {
    delete nextCriteria[criterion.code];
  }
  if (criterion.legacyKeys) {
    for (const key of criterion.legacyKeys) {
      if (key in nextCriteria) delete nextCriteria[key];
    }
  }

  return {
    ...prev,
    checkedCriteria: nextCriteria,
  };
}

/**
 * Tổng hợp tiến độ rà soát bảng kiểm 20 mục chia theo 3 nhóm (Nội dung · Hình thức & TLTK · Thuyết trình).
 */
export function evaluateChecklist(state: ChecklistStorageState): ChecklistProgress {
  const partProgress: Record<number, PartProgress> = {};
  let overallCompleted = 0;

  for (const part of CHECKLIST_PARTS) {
    let completed = 0;
    for (const criterion of part.criteria) {
      if (isCriterionChecked(state, criterion)) {
        completed += 1;
        overallCompleted += 1;
      }
    }
    partProgress[part.partNumber] = {
      completed,
      total: part.criteria.length,
    };
  }

  const contentProgress = partProgress[1] ?? { completed: 0, total: 12 };
  const formatProgress = partProgress[2] ?? { completed: 0, total: 5 };
  const presentationProgress = partProgress[3] ?? { completed: 0, total: 3 };

  const overallTotal = ALL_CRITERIA_ITEMS.length;
  const overallPercent =
    overallTotal > 0 ? Math.round((overallCompleted / overallTotal) * 100) : 0;

  return {
    contentCompleted: contentProgress.completed,
    contentTotal: contentProgress.total,
    formatCompleted: formatProgress.completed,
    formatTotal: formatProgress.total,
    presentationCompleted: presentationProgress.completed,
    presentationTotal: presentationProgress.total,
    partProgress,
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

  for (const part of CHECKLIST_PARTS) {
    const p = progress.partProgress[part.partNumber] ?? {
      completed: 0,
      total: part.criteria.length,
    };
    const uncheckedCodes = part.criteria
      .filter((c) => !isCriterionChecked(state, c))
      .map((c) => c.code);
    const suffix =
      uncheckedCodes.length > 0
        ? ` (chưa xong: ${uncheckedCodes.join(', ')})`
        : ' (đã hoàn tất)';
    lines.push(
      `${part.partNumber}. ${part.title}: ${p.completed}/${p.total} mục${suffix}`
    );
  }

  if (state.sourceCommitted) {
    lines.push('Cam kết nguồn & bảo mật dữ liệu: Đã xác nhận');
  }

  return lines.join('\n');
}
