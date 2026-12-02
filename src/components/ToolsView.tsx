import React, { useMemo, useState } from 'react';
import { Calculator, Check, Copy, ExternalLink, Quote } from 'lucide-react';
import { APP_META } from '../config';
import { VANCOUVER_TEMPLATES } from '../data/vancouverTemplates';
import {
  CONFIDENCE_PRESETS,
  calculateOneMeanSampleSize,
  calculateOneProportionSampleSize,
} from '../utils/sampleSize';

export const ToolsView: React.FC = () => {
  // Tool 1: One proportion
  const [propZ, setPropZ] = useState<number>(1.96);
  const [proportionStr, setProportionStr] = useState<string>('0.5');
  const [propPrecisionStr, setPropPrecisionStr] = useState<string>('0.05');
  const [propNonResponseStr, setPropNonResponseStr] = useState<string>('10');

  // Tool 2: One mean
  const [meanZ, setMeanZ] = useState<number>(1.96);
  const [meanSdStr, setMeanSdStr] = useState<string>('2');
  const [meanPrecisionStr, setMeanPrecisionStr] = useState<string>('0.5');
  const [meanNonResponseStr, setMeanNonResponseStr] = useState<string>('10');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const propCalc = useMemo(() => {
    const p = Number.parseFloat(proportionStr.replace(',', '.'));
    const d = Number.parseFloat(propPrecisionStr.replace(',', '.'));
    const r = Number.parseFloat(propNonResponseStr.replace(',', '.'));
    return calculateOneProportionSampleSize({
      zScore: propZ,
      proportion: p,
      precision: d,
      nonResponseRatePercent: r,
    });
  }, [propZ, proportionStr, propPrecisionStr, propNonResponseStr]);

  const meanCalc = useMemo(() => {
    const sd = Number.parseFloat(meanSdStr.replace(',', '.'));
    const d = Number.parseFloat(meanPrecisionStr.replace(',', '.'));
    const r = Number.parseFloat(meanNonResponseStr.replace(',', '.'));
    return calculateOneMeanSampleSize({
      zScore: meanZ,
      standardDeviation: sd,
      precision: d,
      nonResponseRatePercent: r,
    });
  }, [meanZ, meanSdStr, meanPrecisionStr, meanNonResponseStr]);

  const handleCopy = async (key: string, text: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 2000);
  };

  const propDraftParagraph = useMemo(() => {
    if (!propCalc.valid) return '';
    const pClean = proportionStr.replace('.', ',');
    const dClean = propPrecisionStr.replace('.', ',');
    const zClean = propZ.toString().replace('.', ',');
    const rNum = Number.parseFloat(propNonResponseStr.replace(',', '.'));
    const rClean = propNonResponseStr.replace('.', ',');
    if (rNum > 0) {
      return `Cỡ mẫu được tính theo công thức ước lượng một tỷ lệ: n = Z² × p(1 - p) / d², với Z = ${zClean}, tỷ lệ ước tính p = ${pClean}, sai số tuyệt đối d = ${dClean}, thu được n = ${propCalc.nValidRequired}. Dự phòng tỷ lệ không trả lời/mất mẫu ${rClean}%, số đối tượng dự kiến mời tham gia là ${propCalc.nInvited} người.`;
    }
    return `Cỡ mẫu được tính theo công thức ước lượng một tỷ lệ: n = Z² × p(1 - p) / d², với Z = ${zClean}, tỷ lệ ước tính p = ${pClean}, sai số tuyệt đối d = ${dClean}, thu được n = ${propCalc.nValidRequired}.`;
  }, [propCalc, propZ, proportionStr, propPrecisionStr, propNonResponseStr]);

  const meanDraftParagraph = useMemo(() => {
    if (!meanCalc.valid) return '';
    const sdClean = meanSdStr.replace('.', ',');
    const dClean = meanPrecisionStr.replace('.', ',');
    const zClean = meanZ.toString().replace('.', ',');
    const rNum = Number.parseFloat(meanNonResponseStr.replace(',', '.'));
    const rClean = meanNonResponseStr.replace('.', ',');
    if (rNum > 0) {
      return `Cỡ mẫu được tính theo công thức ước lượng một trung bình: n = (Z × σ / d)², với Z = ${zClean}, độ lệch chuẩn dự kiến σ = ${sdClean}, sai số tuyệt đối d = ${dClean}, thu được n = ${meanCalc.nValidRequired}. Dự phòng tỷ lệ không trả lời/mất mẫu ${rClean}%, số đối tượng dự kiến mời tham gia là ${meanCalc.nInvited} người.`;
    }
    return `Cỡ mẫu được tính theo công thức ước lượng một trung bình: n = (Z × σ / d)², với Z = ${zClean}, độ lệch chuẩn dự kiến σ = ${sdClean}, sai số tuyệt đối d = ${dClean}, thu được n = ${meanCalc.nValidRequired}.`;
  }, [meanCalc, meanZ, meanSdStr, meanPrecisionStr, meanNonResponseStr]);

  const renderConfidencePresets = (
    selectedZ: number,
    onSelect: (z: number) => void
  ) => (
    <div>
      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
        Độ tin cậy (Z<sub>1−α/2</sub>)
      </span>
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950">
        {CONFIDENCE_PRESETS.map((preset) => {
          const active = selectedZ === preset.zScore;
          const [pctLabel, zLabelRaw] = preset.label.split(' (');
          const zLabel = zLabelRaw ? zLabelRaw.replace(/\)$/, '') : '';
          return (
            <button
              key={preset.zScore}
              type="button"
              onClick={() => onSelect(preset.zScore)}
              aria-pressed={active}
              className={`min-h-12 px-1.5 py-1.5 rounded-md flex flex-col items-center justify-center leading-tight transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                active
                  ? 'bg-[#1B365D] dark:bg-blue-700 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900'
              }`}
            >
              <span className="text-xs sm:text-sm font-semibold tabular-nums">
                {pctLabel}
              </span>
              {zLabel && (
                <span
                  className={`text-[10px] sm:text-[11px] font-mono tabular-nums mt-0.5 ${
                    active ? 'text-white' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {zLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-3 sm:px-6 py-4 sm:py-6 lg:py-10 space-y-6 sm:space-y-8">
      <div className="space-y-2">
        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400">
          Tính cỡ mẫu (Mục 2.2) · Trích dẫn Vancouver (Phần II.4)
        </p>
        <h1 className="font-serif text-xl sm:text-[22px] font-bold text-slate-950 dark:text-slate-50 leading-tight text-balance">
          Công cụ nhanh
        </h1>
      </div>

      {/* Tool 1: One-Proportion Sample Size Calculator */}
      <section
        aria-labelledby="heading-sample-size-proportion"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#1B365D] dark:text-blue-400 shrink-0">
              <Calculator className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              id="heading-sample-size-proportion"
              className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50 leading-snug"
            >
              1. Tính cỡ mẫu ước lượng một tỷ lệ
            </h2>
          </div>
          <p className="font-mono text-sm font-semibold text-[#1B365D] dark:text-blue-300 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            n = Z² · p(1 − p) / d²
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Clean Inputs without helper notes */}
          <div className="lg:col-span-6 space-y-4">
            {renderConfidencePresets(propZ, setPropZ)}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-prop-p"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Tỷ lệ ước tính (p)
                </label>
                <input
                  id="calc-prop-p"
                  type="number"
                  min={0.01}
                  max={0.99}
                  step={0.05}
                  value={proportionStr}
                  onChange={(e) => setProportionStr(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-prop-d"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Sai số tuyệt đối (d)
                </label>
                <input
                  id="calc-prop-d"
                  type="number"
                  min={0.01}
                  max={0.49}
                  step={0.01}
                  value={propPrecisionStr}
                  onChange={(e) => setPropPrecisionStr(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="calc-prop-nonresponse"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Dự phòng không trả lời / mất mẫu (%)
              </label>
              <input
                id="calc-prop-nonresponse"
                type="number"
                min={0}
                max={75}
                step={5}
                value={propNonResponseStr}
                onChange={(e) => setPropNonResponseStr(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-6 space-y-4">
            {!propCalc.valid ? (
              <div
                role="alert"
                className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-300"
              >
                {propCalc.error}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Cỡ mẫu tối thiểu (n)
                    </p>
                    <p
                      data-testid="calc-valid-required"
                      className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-slate-950 dark:text-slate-50"
                    >
                      {propCalc.nValidRequired}
                    </p>
                    <p className="mt-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                      Giá trị tính: {propCalc.nRaw.toFixed(2).replace('.', ',')}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#1B365D]/30 dark:border-blue-500/40 bg-[#1B365D]/[0.05] dark:bg-blue-950/30 p-4">
                    <p className="text-xs font-medium text-[#1B365D] dark:text-blue-300">
                      Số dự kiến mời tham gia
                    </p>
                    <p
                      data-testid="calc-invited-total"
                      className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[#1B365D] dark:text-blue-300"
                    >
                      {propCalc.nInvited}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {propCalc.extraInvited > 0
                        ? `Dự phòng thêm +${propCalc.extraInvited} người`
                        : 'Không cộng dự phòng'}
                    </p>
                  </div>
                </div>

                {/* Copyable Proposal Wording */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Mẫu câu trình bày (Mục 2.2)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('prop-draft', propDraftParagraph)}
                      aria-label="Sao chép mẫu câu cỡ mẫu một tỷ lệ"
                      className="inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-9 px-3 sm:px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                    >
                      {copiedKey === 'prop-draft' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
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
                  <p
                    data-testid="prop-draft-text"
                    className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {propDraftParagraph}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Tool 2: One-Mean Sample Size Calculator */}
      <section
        aria-labelledby="heading-sample-size-mean"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#1B365D] dark:text-blue-400 shrink-0">
              <Calculator className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2
              id="heading-sample-size-mean"
              className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50 leading-snug"
            >
              2. Tính cỡ mẫu ước lượng một trung bình
            </h2>
          </div>
          <p className="font-mono text-sm font-semibold text-[#1B365D] dark:text-blue-300 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            n = (Z · σ / d)²
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Clean Inputs without helper notes */}
          <div className="lg:col-span-6 space-y-4">
            {renderConfidencePresets(meanZ, setMeanZ)}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="calc-mean-sd"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Độ lệch chuẩn dự kiến (σ)
                </label>
                <input
                  id="calc-mean-sd"
                  type="number"
                  min={0.01}
                  step={0.1}
                  value={meanSdStr}
                  onChange={(e) => setMeanSdStr(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="calc-mean-d"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Sai số tuyệt đối (d)
                </label>
                <input
                  id="calc-mean-d"
                  type="number"
                  min={0.01}
                  step={0.05}
                  value={meanPrecisionStr}
                  onChange={(e) => setMeanPrecisionStr(e.target.value)}
                  className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="calc-mean-nonresponse"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Dự phòng không trả lời / mất mẫu (%)
              </label>
              <input
                id="calc-mean-nonresponse"
                type="number"
                min={0}
                max={75}
                step={5}
                value={meanNonResponseStr}
                onChange={(e) => setMeanNonResponseStr(e.target.value)}
                className="w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 font-mono tabular-nums text-base text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#1B365D] dark:focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-6 space-y-4">
            {!meanCalc.valid ? (
              <div
                role="alert"
                className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-300"
              >
                {meanCalc.error}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      Cỡ mẫu tối thiểu (n)
                    </p>
                    <p
                      data-testid="calc-mean-valid-required"
                      className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-slate-950 dark:text-slate-50"
                    >
                      {meanCalc.nValidRequired}
                    </p>
                    <p className="mt-1 text-xs font-mono text-slate-600 dark:text-slate-400">
                      Giá trị tính: {meanCalc.nRaw.toFixed(2).replace('.', ',')}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#1B365D]/30 dark:border-blue-500/40 bg-[#1B365D]/[0.05] dark:bg-blue-950/30 p-4">
                    <p className="text-xs font-medium text-[#1B365D] dark:text-blue-300">
                      Số dự kiến mời tham gia
                    </p>
                    <p
                      data-testid="calc-mean-invited-total"
                      className="mt-1.5 font-mono text-3xl font-bold tabular-nums text-[#1B365D] dark:text-blue-300"
                    >
                      {meanCalc.nInvited}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {meanCalc.extraInvited > 0
                        ? `Dự phòng thêm +${meanCalc.extraInvited} người`
                        : 'Không cộng dự phòng'}
                    </p>
                  </div>
                </div>

                {/* Copyable Proposal Wording */}
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Mẫu câu trình bày (Mục 2.2)
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('mean-draft', meanDraftParagraph)}
                      aria-label="Sao chép mẫu câu cỡ mẫu một trung bình"
                      className="inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-9 px-3 sm:px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                    >
                      {copiedKey === 'mean-draft' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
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
                  <p
                    data-testid="mean-draft-text"
                    className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {meanDraftParagraph}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Tool 3: Vancouver / HueJMP Quick Citation Templates */}
      <section
        aria-labelledby="heading-vancouver-templates"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 space-y-5 sm:space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#1B365D] dark:text-blue-400 shrink-0">
                <Quote className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2
                id="heading-vancouver-templates"
                className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50 leading-snug"
              >
                3. Mẫu trích dẫn nhanh chuẩn Vancouver
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Đánh số <span className="font-mono">[1]</span> theo thứ tự xuất hiện lần đầu, không xếp theo ABC, không tách ngôn ngữ và giữ nguyên tên gốc.
            </p>
          </div>

          <a
            href={APP_META.hueJmpUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Quy chuẩn HueJMP — Mở hướng dẫn Tạp chí Y Dược Huế"
            className="self-start sm:self-auto inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-10 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-medium text-[#1B365D] dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
          >
            <span>Quy chuẩn HueJMP</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="space-y-3.5 sm:space-y-4">
          {VANCOUVER_TEMPLATES.map((tpl) => {
            const isCopied = copiedKey === tpl.id;
            return (
              <div
                key={tpl.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5 sm:p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {tpl.category}
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopy(tpl.id, tpl.example)}
                    aria-label={`Sao chép mẫu ${tpl.category}`}
                    className="inline-flex items-center justify-center gap-1.5 min-h-11 sm:min-h-9 px-3 sm:px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700 dark:text-emerald-400">Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sao chép</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  <strong>Cấu trúc:</strong> {tpl.structure}
                </p>

                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 font-mono text-xs sm:text-[13px] text-slate-800 dark:text-slate-200 leading-relaxed">
                  {tpl.example}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400">{tpl.note}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
