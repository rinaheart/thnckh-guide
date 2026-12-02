/**
 * Máy tính cỡ mẫu ước lượng một tỷ lệ:
 *   n = Z^2 * p * (1 - p) / d^2
 * Phân biệt rõ:
 * - Số cần có dữ liệu hợp lệ (n_valid = ceil(n_raw))
 * - Số dự kiến mời khi dự phòng tỷ lệ không đáp ứng r (n_invite = ceil(n_valid / (1 - r)))
 */

export interface SampleSizeInput {
  zScore: number; // VD: 1.96 (độ tin cậy 95%), 2.576 (99%), 1.645 (90%)
  proportion: number; // p trong (0, 1), VD: 0.5
  precision: number; // sai số tuyệt đối d trong (0, 0.5], VD: 0.05
  nonResponseRatePercent: number; // % dự phòng không đáp ứng trong [0, 80), VD: 10
}

export interface SampleSizeResult {
  valid: true;
  nRaw: number;
  nValidRequired: number;
  nInvited: number;
  extraInvited: number;
}

export interface SampleSizeError {
  valid: false;
  error: string;
}

export type SampleSizeOutput = SampleSizeResult | SampleSizeError;

export const CONFIDENCE_PRESETS: { label: string; zScore: number; alpha: string }[] = [
  { label: '90% (Z = 1,645)', zScore: 1.645, alpha: '0,10' },
  { label: '95% (Z = 1,96)', zScore: 1.96, alpha: '0,05' },
  { label: '99% (Z = 2,576)', zScore: 2.576, alpha: '0,01' },
];

export function calculateOneProportionSampleSize(
  input: SampleSizeInput
): SampleSizeOutput {
  const { zScore, proportion, precision, nonResponseRatePercent } = input;

  if (!Number.isFinite(zScore) || zScore <= 0) {
    return { valid: false, error: 'Giá trị Z phải lớn hơn 0.' };
  }
  if (!Number.isFinite(proportion) || proportion <= 0 || proportion >= 1) {
    return {
      valid: false,
      error: 'Tỷ lệ ước tính (p) phải nằm trong khoảng lớn hơn 0 và nhỏ hơn 1 (ví dụ: 0,5).',
    };
  }
  if (!Number.isFinite(precision) || precision <= 0 || precision >= 0.5) {
    return {
      valid: false,
      error: 'Sai số tuyệt đối (d) phải lớn hơn 0 và nhỏ hơn 0,5 (ví dụ: 0,05).',
    };
  }
  if (
    !Number.isFinite(nonResponseRatePercent) ||
    nonResponseRatePercent < 0 ||
    nonResponseRatePercent >= 80
  ) {
    return {
      valid: false,
      error: 'Tỷ lệ dự phòng không đáp ứng phải từ 0% đến dưới 80%.',
    };
  }

  const nRaw = (zScore * zScore * proportion * (1 - proportion)) / (precision * precision);
  const nValidRequired = Math.ceil(nRaw);
  const responseRate = 1 - nonResponseRatePercent / 100;
  const nInvited =
    nonResponseRatePercent === 0
      ? nValidRequired
      : Math.ceil(nValidRequired / responseRate);

  return {
    valid: true,
    nRaw,
    nValidRequired,
    nInvited,
    extraInvited: nInvited - nValidRequired,
  };
}

export interface MeanSampleSizeInput {
  zScore: number; // VD: 1.96 (95%), 2.576 (99%), 1.645 (90%)
  standardDeviation: number; // Độ lệch chuẩn dự kiến σ > 0
  precision: number; // Sai số tuyệt đối d > 0
  nonResponseRatePercent: number; // % dự phòng không trả lời/mất mẫu trong [0, 80)
}

/**
 * Máy tính cỡ mẫu ước lượng một trung bình:
 *   n = (Z * σ / d)^2
 */
export function calculateOneMeanSampleSize(
  input: MeanSampleSizeInput
): SampleSizeOutput {
  const { zScore, standardDeviation, precision, nonResponseRatePercent } = input;

  if (!Number.isFinite(zScore) || zScore <= 0) {
    return { valid: false, error: 'Giá trị Z phải lớn hơn 0.' };
  }
  if (!Number.isFinite(standardDeviation) || standardDeviation <= 0) {
    return {
      valid: false,
      error: 'Độ lệch chuẩn dự kiến (σ) phải lớn hơn 0.',
    };
  }
  if (!Number.isFinite(precision) || precision <= 0) {
    return {
      valid: false,
      error: 'Sai số tuyệt đối (d) phải lớn hơn 0.',
    };
  }
  if (
    !Number.isFinite(nonResponseRatePercent) ||
    nonResponseRatePercent < 0 ||
    nonResponseRatePercent >= 80
  ) {
    return {
      valid: false,
      error: 'Tỷ lệ dự phòng không trả lời/mất mẫu phải từ 0% đến dưới 80%.',
    };
  }

  const ratio = (zScore * standardDeviation) / precision;
  const nRaw = ratio * ratio;
  const nValidRequired = Math.ceil(nRaw);
  const responseRate = 1 - nonResponseRatePercent / 100;
  const nInvited =
    nonResponseRatePercent === 0
      ? nValidRequired
      : Math.ceil(nValidRequired / responseRate);

  return {
    valid: true,
    nRaw,
    nValidRequired,
    nInvited,
    extraInvited: nInvited - nValidRequired,
  };
}
