import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  FileDown,
  Link2,
} from 'lucide-react';
import { APP_META } from '../config';
import {
  APPENDIX_1_COVER,
  APPENDIX_2_NUMBERING,
  GUIDE_INTRO,
  GUIDE_SECTIONS,
  GuideSection,
  GuideTableData,
} from '../data/guideData';
import { QUICK_CHECK_ITEMS } from '../data/rubricData';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';
import { GuideTocList, getGuideTocEntries } from './GuideToc';
import { SectionComments } from './SectionComments';

interface GuideViewProps {
  desktopTocOpen: boolean;
  activeSectionId: string;
  onActiveSectionChange: (sectionId: string) => void;
  onJumpToChecklist: () => void;
}

export const GuideView: React.FC<GuideViewProps> = ({
  desktopTocOpen,
  activeSectionId,
  onActiveSectionChange,
  onJumpToChecklist,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { isInstallable, isInstalled, isIOS } = usePWAInstall();
  const showInstallAction = !isInstalled && (isInstallable || isIOS);

  const tocEntries = useMemo(() => getGuideTocEntries(), []);

  // ScrollSpy tracking active reading section
  useEffect(() => {
    const allIds = tocEntries.map((e) => e.sectionId);
    const elements = allIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const handleScroll = () => {
      const scrollTop = window.scrollY + 130;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.offsetTop <= scrollTop) {
          current = el.id;
        } else {
          break;
        }
      }
      onActiveSectionChange(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tocEntries, onActiveSectionChange]);

  // Keep active desktop TOC button visible inside sidebar scroll container
  useEffect(() => {
    const activeBtn = document.querySelector<HTMLElement>(
      `aside [data-toc-id="${activeSectionId}"]`
    );
    if (activeBtn) {
      activeBtn.scrollIntoView({ block: 'nearest' });
    }
  }, [activeSectionId]);

  const handleCopySectionLink = async (sectionId: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${sectionId}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      }
      window.history.replaceState(null, '', `#${sectionId}`);
    } catch {
      // Fallback: still update URL hash
      window.location.hash = sectionId;
    }
    setCopiedId(sectionId);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === sectionId ? null : curr));
    }, 2000);
  };

  const handleNavigateToc = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', `#${sectionId}`);
      onActiveSectionChange(sectionId);
    }
  };

  const renderCopyLinkButton = (sectionId: string, label: string) => {
    const isCopied = copiedId === sectionId;
    return (
      <button
        type="button"
        onClick={() => handleCopySectionLink(sectionId)}
        aria-label={`Sao chép liên kết mục ${label}`}
        title={isCopied ? 'Đã sao chép liên kết' : 'Sao chép liên kết mục'}
        className={`no-print inline-flex items-center justify-center gap-1 min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 sm:h-8 px-2.5 sm:px-2 -mr-2 sm:mr-0 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
          isCopied
            ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
            : 'text-slate-600 dark:text-slate-400 hover:text-[#1B365D] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
        }`}
      >
        {isCopied ? (
          <>
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đã chép</span>
          </>
        ) : (
          <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </button>
    );
  };

  const renderTable = (table: GuideTableData) => (
    <figure className="my-7">
      <figcaption className="mb-2 text-center text-[15px] font-serif font-bold italic text-slate-900 dark:text-slate-100">
        {table.caption}
      </figcaption>
      <p className="sm:hidden text-[11px] text-slate-600 dark:text-slate-400 text-right mb-1">
        ← Vuốt ngang để xem hết bảng →
      </p>
      <div
        tabIndex={0}
        role="region"
        aria-label={table.caption}
        className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400"
      >
        <table className="w-full min-w-[540px] border-collapse text-left text-[15px]">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800/90 border-b border-slate-300 dark:border-slate-700">
              {table.headers.map((header, idx) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-4 py-3 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 ${
                    table.emptyResultColumnIndex === idx ? 'w-44 text-center' : ''
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {table.rows.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
              >
                {row.map((cell, cIdx) => {
                  const isBlankResult =
                    table.emptyResultColumnIndex === cIdx && cell === '';
                  return (
                    <td
                      key={cIdx}
                      className={`px-4 py-3 align-top text-slate-800 dark:text-slate-200 border-r last:border-r-0 border-slate-200 dark:border-slate-800 leading-relaxed ${
                        isBlankResult
                          ? 'bg-slate-50/50 dark:bg-slate-950/40 text-center text-xs text-slate-400 dark:text-slate-600 select-none'
                          : ''
                      }`}
                    >
                      {isBlankResult ? '' : cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && (
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 text-center">
          {table.note}
        </p>
      )}
    </figure>
  );

  let lastPartLabel = '';

  return (
    <div className="mx-auto max-w-[1320px] px-2.5 sm:px-6 py-3 sm:py-6 lg:py-10">
      <div className="flex items-start gap-8 lg:gap-12">
        {/* Desktop Sticky Left TOC Sidebar */}
        {desktopTocOpen && (
          <aside className="no-print hidden lg:block w-72 shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-3">
            <GuideTocList
              activeSectionId={activeSectionId}
              onSelectSection={handleNavigateToc}
            />
          </aside>
        )}

        {/* Main Editorial Reading Column (~74ch optimal reading measure) */}
        <article className="min-w-0 flex-1">
          <div className="mx-auto max-w-[74ch] bg-white dark:bg-slate-900/70 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-5 sm:px-10 sm:py-11">
            {/* Institutional Masthead */}
            <div className="pb-8 border-b border-slate-200 dark:border-slate-800">
              <h1 className="font-serif text-[clamp(15.5px,4.3vw,22px)] sm:text-[22px] font-bold text-slate-950 dark:text-slate-50 leading-snug tracking-tight">
                <span className="whitespace-nowrap">Hướng dẫn</span>{' '}
                <span className="whitespace-nowrap">viết</span>{' '}
                <span className="whitespace-nowrap">báo cáo</span>{' '}
                <span className="whitespace-nowrap">đề cương NCKH</span>
              </h1>

              <p className="mt-2.5 text-base sm:text-lg font-medium text-[#1B365D] dark:text-blue-400">
                {GUIDE_INTRO.subtitle}
              </p>

              {/* Opening Note — Clean hairline box, NO border-l-4 */}
              <div className="mt-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-4 py-3.5 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {GUIDE_INTRO.openingNote}
              </div>

              {/* Primary Document Actions */}
              <div className="no-print mt-5 flex justify-center">
                {showInstallAction ? (
                  <div className="grid grid-cols-2 gap-2.5 w-full max-w-[320px]">
                    <a
                      href={APP_META.guidePdfUrl}
                      download="Huong-dan-viet-De-cuong-NCKH-SV-2026.pdf"
                      aria-label="Tải PDF hướng dẫn"
                      className="inline-flex items-center justify-center gap-2 w-full min-h-11 sm:min-h-10 px-4 py-2 rounded-lg border border-transparent bg-[#1B365D] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                    >
                      <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Tải PDF</span>
                    </a>

                    <PWAInstallButton variant="action" />
                  </div>
                ) : (
                  <a
                    href={APP_META.guidePdfUrl}
                    download="Huong-dan-viet-De-cuong-NCKH-SV-2026.pdf"
                    aria-label="Tải PDF hướng dẫn"
                    className="inline-flex items-center justify-center gap-2 min-w-[152px] min-h-11 sm:min-h-10 px-5 py-2 rounded-lg border border-transparent bg-[#1B365D] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                  >
                    <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tải PDF</span>
                  </a>
                )}
              </div>
            </div>

            {/* Body Sections */}
            <div className="mt-9 space-y-12 text-base text-slate-800 dark:text-slate-200 leading-[1.75]">
              {GUIDE_SECTIONS.map((section) => {
                const showPartBanner = section.partLabel !== lastPartLabel;
                lastPartLabel = section.partLabel;

                return (
                  <div key={section.sectionId}>
                    {showPartBanner && (
                      <div className="mb-6 pt-4 border-t border-slate-200 dark:border-slate-800 first:border-t-0 first:pt-0">
                        <p className="text-xs font-semibold tracking-widest text-[#1B365D] dark:text-blue-400">
                          {section.partLabel}
                        </p>
                      </div>
                    )}

                    <section
                      id={section.sectionId}
                      aria-labelledby={`heading-${section.sectionId}`}
                      className="scroll-mt-24"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h2
                          id={`heading-${section.sectionId}`}
                          className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-slate-50 leading-snug"
                        >
                          {section.heading}
                        </h2>
                        {renderCopyLinkButton(section.sectionId, section.tocLabel)}
                      </div>

                      {section.paragraphs && (
                        <div className="mt-4 space-y-3.5">
                          {section.paragraphs.map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                      )}

                      {section.bullets && (
                        <ul className="mt-4 space-y-3 pl-5 list-disc marker:text-slate-400 dark:marker:text-slate-500">
                          {section.bullets.map((item, idx) => (
                            <li key={idx} className="pl-1">
                              {item.lead && (
                                <strong className="font-semibold text-slate-950 dark:text-slate-100">
                                  {item.lead}{' '}
                                </strong>
                              )}
                              <span>{item.text}</span>
                              {item.linkUrl && (
                                <>
                                  {' '}
                                  <a
                                    href={item.linkUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[#1B365D] dark:text-blue-400 underline underline-offset-2 hover:text-blue-800 dark:hover:text-blue-300 break-all"
                                  >
                                    <span>{item.linkLabel || item.linkUrl}</span>
                                    <ExternalLink className="w-3.5 h-3.5 inline shrink-0" aria-hidden="true" />
                                  </a>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}

                      {section.example && (
                        <div className="mt-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5">
                          <p className="text-sm font-semibold text-[#1B365D] dark:text-blue-400 mb-3">
                            {section.example.title}
                          </p>
                          <dl className="space-y-2.5 text-[15px]">
                            {section.example.items.map((ex) => (
                              <div key={ex.label}>
                                <dt className="inline font-semibold text-slate-900 dark:text-slate-100">
                                  {ex.label}:{' '}
                                </dt>
                                <dd className="inline text-slate-700 dark:text-slate-300">
                                  {ex.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      )}

                      {section.table && renderTable(section.table)}

                      {/* Subsections */}
                      {section.subsections && (
                        <div className="mt-7 space-y-8">
                          {section.subsections.map((sub) => (
                            <div
                              key={sub.sectionId}
                              id={sub.sectionId}
                              className="scroll-mt-24 pt-5 border-t border-slate-100 dark:border-slate-800/70 first:border-t-0 first:pt-0"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <h3 className="font-sans text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                  {sub.heading}
                                </h3>
                                {renderCopyLinkButton(sub.sectionId, sub.tocLabel)}
                              </div>

                              {sub.paragraphs && (
                                <div className="mt-3 space-y-3">
                                  {sub.paragraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                  ))}
                                </div>
                              )}

                              {sub.bullets && (
                                <ul className="mt-3 space-y-3 pl-5 list-disc marker:text-slate-400 dark:marker:text-slate-500">
                                  {sub.bullets.map((item, idx) => (
                                    <li key={idx} className="pl-1">
                                      {item.lead && (
                                        <strong className="font-semibold text-slate-950 dark:text-slate-100">
                                          {item.lead}{' '}
                                        </strong>
                                      )}
                                      <span>{item.text}</span>
                                      {item.linkUrl && (
                                        <>
                                          {' '}
                                          <a
                                            href={item.linkUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[#1B365D] dark:text-blue-400 underline underline-offset-2 hover:text-blue-800 dark:hover:text-blue-300 break-all"
                                          >
                                            <span>{item.linkLabel || item.linkUrl}</span>
                                            <ExternalLink className="w-3.5 h-3.5 inline shrink-0" aria-hidden="true" />
                                          </a>
                                        </>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}

                              {sub.table && renderTable(sub.table)}

                              {sub.afterTableParagraphs && (
                                <div className="mt-3 space-y-3 text-[15px] text-slate-700 dark:text-slate-300">
                                  {sub.afterTableParagraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Special Block: 6-Item Quick Check from Page 6 */}
                      {section.specialBlock === 'quick-check' && (
                        <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-5 sm:p-6">
                          <ul className="space-y-3.5 text-[15px] leading-relaxed">
                            {QUICK_CHECK_ITEMS.map((item) => (
                              <li key={item.id} className="flex items-start gap-3">
                                <span
                                  aria-hidden="true"
                                  className="mt-1 inline-block w-4 h-4 shrink-0 rounded-[3px] border border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-900"
                                />
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="no-print mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={onJumpToChecklist}
                              className="inline-flex items-center gap-2 min-h-11 sm:min-h-10 px-4 py-2 rounded-lg bg-[#1B365D] dark:bg-blue-600 text-white text-sm font-medium hover:bg-[#152B4A] dark:hover:bg-blue-500 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                            >
                              <span>Mở bảng tự kiểm</span>
                              <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Special Block: Appendix 1 — Visual A4 Cover Sheet Simulation */}
                      {section.specialBlock === 'appendix-1' && (
                        <div className="mt-6 print-avoid-break">
                          <div
                            aria-label="Mô phỏng trang bìa khổ A4 theo Phụ lục 1"
                            className="mx-auto max-w-[540px] aspect-[210/297] rounded-md border border-slate-300 dark:border-slate-700 bg-white text-slate-950 shadow-sm px-3.5 py-6 sm:px-12 sm:py-12 font-times text-center flex flex-col justify-between overflow-hidden"
                          >
                            <div className="space-y-0.5 sm:space-y-1 text-[clamp(10.5px,2.7vw,17px)] font-bold uppercase tracking-wide leading-snug">
                              <p className="whitespace-nowrap">{APPENDIX_1_COVER.university}</p>
                              <p className="whitespace-nowrap">{APPENDIX_1_COVER.school}</p>
                            </div>

                            <div className="space-y-1 sm:space-y-2 text-[clamp(9.5px,2.5vw,16px)] leading-snug">
                              <p className="font-bold whitespace-nowrap">{APPENDIX_1_COVER.groupHeading}</p>
                              {APPENDIX_1_COVER.members.map((member) => (
                                <p key={member} className="font-bold whitespace-nowrap">
                                  {member}
                                </p>
                              ))}
                              <p className="font-bold pt-0.5 sm:pt-1 whitespace-nowrap">{APPENDIX_1_COVER.classLine}</p>
                            </div>

                            <div className="space-y-1 sm:space-y-2">
                              <p className="text-[clamp(14px,3.8vw,24px)] font-bold uppercase tracking-wide whitespace-nowrap">
                                {APPENDIX_1_COVER.projectTitle}
                              </p>
                              <p className="text-[clamp(9px,2.2vw,14px)] italic text-slate-700 whitespace-nowrap">
                                {APPENDIX_1_COVER.projectTitleNote}
                              </p>
                            </div>

                            <div className="space-y-1 sm:space-y-2 text-[clamp(9.2px,2.4vw,15.5px)] font-bold uppercase leading-snug">
                              <p className="whitespace-nowrap">{APPENDIX_1_COVER.reportType}</p>
                              <p className="whitespace-nowrap">{APPENDIX_1_COVER.courseLine}</p>
                            </div>

                            <div className="text-[clamp(10px,2.5vw,16px)] font-bold italic">
                              <p className="whitespace-nowrap">{APPENDIX_1_COVER.footerLine}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Special Block: Appendix 2 — Visual A4 Numbering Hierarchy Preview */}
                      {section.specialBlock === 'appendix-2' && (
                        <div className="mt-6 print-avoid-break">
                          <div
                            aria-label="Mô phỏng trang khổ A4 ví dụ đánh số đề mục theo Phụ lục 2"
                            className="mx-auto max-w-[540px] aspect-[210/297] rounded-md border border-slate-300 dark:border-slate-700 bg-white text-slate-950 shadow-sm pt-[11%] pb-[10%] pl-[12%] pr-[7%] sm:pt-[11.8%] sm:pb-[10.1%] sm:pl-[16.7%] sm:pr-[9.5%] font-times flex flex-col justify-start overflow-hidden"
                          >
                            <div className="text-center space-y-1 sm:space-y-1.5 text-[clamp(10.5px,2.7vw,16px)] leading-snug">
                              <p className="font-bold text-slate-950">
                                {APPENDIX_2_NUMBERING.chapterTitle}
                              </p>
                              <p className="font-bold uppercase text-slate-950 whitespace-nowrap">
                                {APPENDIX_2_NUMBERING.chapterHeading}
                              </p>
                            </div>

                            <ul className="mt-4 sm:mt-7 space-y-1.5 sm:space-y-3 text-left text-[clamp(10px,2.6vw,15.5px)] leading-snug text-slate-950">
                              {APPENDIX_2_NUMBERING.items.map((item) => (
                                <li
                                  key={item.text}
                                  className={
                                    item.level === 2
                                      ? 'font-bold'
                                      : 'font-normal'
                                  }
                                >
                                  {item.text}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}

                      {/* Future Extension Hook: Section Comments (Hidden when ENABLE_COMMENTS = false) */}
                      <SectionComments
                        sectionId={section.sectionId}
                        sectionTitle={section.tocLabel}
                      />
                    </section>
                  </div>
                );
              })}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
