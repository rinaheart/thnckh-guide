import React, { useEffect, useMemo } from 'react';
import { X } from 'lucide-react';
import { GUIDE_SECTIONS, GuideSection } from '../data/guideData';
import { BrandLogo } from './BrandLogo';

export interface TocEntry {
  sectionId: string;
  label: string;
  level: 1 | 2;
  partLabel: GuideSection['partLabel'];
}

export function getGuideTocEntries(): TocEntry[] {
  const list: TocEntry[] = [];
  for (const sec of GUIDE_SECTIONS) {
    list.push({
      sectionId: sec.sectionId,
      label: sec.tocLabel,
      level: 1,
      partLabel: sec.partLabel,
    });
    if (sec.subsections) {
      for (const sub of sec.subsections) {
        list.push({
          sectionId: sub.sectionId,
          label: sub.tocLabel,
          level: 2,
          partLabel: sec.partLabel,
        });
      }
    }
  }
  list.push({
    sectionId: 'sec-thao-luan',
    label: 'Thảo luận & Góp ý',
    level: 1,
    partLabel: 'RÀ SOÁT & PHỤ LỤC',
  });
  return list;
}

interface GuideTocListProps {
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}

export const GuideTocList: React.FC<GuideTocListProps> = ({
  activeSectionId,
  onSelectSection,
}) => {
  const groupedToc = useMemo(() => {
    const entries = getGuideTocEntries();
    const groups: { partLabel: string; entries: TocEntry[] }[] = [];
    for (const entry of entries) {
      const existing = groups.find((g) => g.partLabel === entry.partLabel);
      if (existing) {
        existing.entries.push(entry);
      } else {
        groups.push({ partLabel: entry.partLabel, entries: [entry] });
      }
    }
    return groups;
  }, []);

  return (
    <nav aria-label="Mục lục hướng dẫn" className="space-y-6 pb-8">
      {groupedToc.map((group) => (
        <div key={group.partLabel}>
          <p className="px-2.5 text-[11px] font-semibold tracking-wider text-slate-600 dark:text-slate-400 mb-2">
            {group.partLabel}
          </p>
          <ul className="space-y-0.5">
            {group.entries.map((entry) => {
              const isActive = activeSectionId === entry.sectionId;
              return (
                <li key={entry.sectionId}>
                  <button
                    type="button"
                    data-toc-id={entry.sectionId}
                    onClick={() => onSelectSection(entry.sectionId)}
                    aria-current={isActive ? 'location' : undefined}
                    className={`w-full min-h-11 lg:min-h-0 flex items-center text-left rounded-md py-2.5 lg:py-2 pr-2.5 text-sm leading-snug transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] dark:focus-visible:ring-blue-400 ${
                      entry.level === 2 ? 'pl-6 text-[13px]' : 'pl-2.5'
                    } ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-800/90 text-[#1B365D] dark:text-blue-400 font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {entry.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

interface GuideTocDrawerProps {
  isOpen: boolean;
  activeSectionId: string;
  onClose: () => void;
  onSelectSection: (sectionId: string) => void;
}

export const GuideTocDrawer: React.FC<GuideTocDrawerProps> = ({
  isOpen,
  activeSectionId,
  onClose,
  onSelectSection,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="Mục lục tài liệu"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
        onClick={onClose}
      />
      <div className="relative z-10 w-[85vw] max-w-xs h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo className="w-6 h-6 shrink-0" />
            <span className="font-serif text-sm font-bold text-[#1B365D] dark:text-slate-100 truncate">
              Mục lục tài liệu
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-11 h-11 -mr-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Đóng mục lục"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <GuideTocList
            activeSectionId={activeSectionId}
            onSelectSection={(id) => {
              onSelectSection(id);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
