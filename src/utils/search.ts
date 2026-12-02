import { GUIDE_SECTIONS } from '../data/guideData';
import { CHECKLIST_PARTS, CRITICAL_PITFALLS } from '../data/rubricData';

export interface SearchHit {
  id: string;
  targetTab: 'guide' | 'checklist';
  sectionId: string;
  title: string;
  category: string;
  snippet: string;
}

/**
 * Chuẩn hóa chuỗi tiếng Việt bỏ dấu để tìm kiếm nhanh và chính xác trên cả Mobile và Desktop.
 */
export function normalizeVietnamese(input: string): string {
  return input
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface SearchIndexItem extends SearchHit {
  normalizedBlob: string;
}

function buildSearchIndex(): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];

  for (const sec of GUIDE_SECTIONS) {
    const parts: string[] = [sec.heading, sec.tocLabel];
    if (sec.paragraphs) parts.push(...sec.paragraphs);
    if (sec.bullets) {
      for (const b of sec.bullets) {
        if (b.lead) parts.push(b.lead);
        parts.push(b.text);
      }
    }
    if (sec.example) {
      parts.push(sec.example.title);
      for (const ex of sec.example.items) {
        parts.push(ex.label, ex.value);
      }
    }
    if (sec.table) {
      parts.push(sec.table.caption, ...sec.table.headers, ...sec.table.rows.flat());
    }
    const rawSnippet =
      sec.paragraphs?.[0] ||
      sec.bullets?.[0]?.text ||
      sec.table?.caption ||
      sec.heading;

    items.push({
      id: `guide-${sec.sectionId}`,
      targetTab: 'guide',
      sectionId: sec.sectionId,
      title: sec.heading,
      category: sec.partLabel,
      snippet: rawSnippet,
      normalizedBlob: normalizeVietnamese(parts.join(' ')),
    });

    if (sec.subsections) {
      for (const sub of sec.subsections) {
        const subParts: string[] = [sub.heading, sub.tocLabel];
        if (sub.paragraphs) subParts.push(...sub.paragraphs);
        if (sub.bullets) {
          for (const b of sub.bullets) {
            if (b.lead) subParts.push(b.lead);
            subParts.push(b.text);
          }
        }
        if (sub.table) {
          subParts.push(
            sub.table.caption,
            ...sub.table.headers,
            ...sub.table.rows.flat()
          );
        }
        if (sub.afterTableParagraphs) subParts.push(...sub.afterTableParagraphs);

        const subSnippet =
          sub.paragraphs?.[0] ||
          sub.bullets?.[0]?.text ||
          sub.table?.caption ||
          sub.heading;

        items.push({
          id: `guide-${sub.sectionId}`,
          targetTab: 'guide',
          sectionId: sub.sectionId,
          title: sub.heading,
          category: sec.tocLabel,
          snippet: subSnippet,
          normalizedBlob: normalizeVietnamese(subParts.join(' ')),
        });
      }
    }
  }

  for (const part of CHECKLIST_PARTS) {
    for (const c of part.criteria) {
      const text = `${c.code} ${c.title} ${c.checklist.join(' ')}`;
      items.push({
        id: `checklist-${c.code}`,
        targetTab: 'checklist',
        sectionId: `criterion-${c.code}`,
        title: `Mục ${c.code}: ${c.title}`,
        category: `Tự kiểm · Phần ${part.partNumber}`,
        snippet: c.checklist.join(' · '),
        normalizedBlob: normalizeVietnamese(text),
      });
    }
  }

  for (const rule of CRITICAL_PITFALLS) {
    items.push({
      id: `pitfall-${rule.id}`,
      targetTab: 'checklist',
      sectionId: `pitfall-${rule.id}`,
      title: `Lỗi cần tránh ${rule.id}: ${rule.name}`,
      category: '5 lỗi nghiêm trọng cần tránh',
      snippet: rule.conditionText,
      normalizedBlob: normalizeVietnamese(
        `${rule.id} ${rule.name} ${rule.conditionText} loi nghiem trong can tranh tltk`
      ),
    });
  }

  return items;
}

const SEARCH_INDEX = buildSearchIndex();

export function searchDocuments(query: string, limit = 12): SearchHit[] {
  const norm = normalizeVietnamese(query);
  if (!norm) {
    return SEARCH_INDEX.slice(0, 8);
  }
  const tokens = norm.split(' ').filter(Boolean);
  const scored: { hit: SearchHit; score: number }[] = [];

  for (const item of SEARCH_INDEX) {
    const allMatch = tokens.every((tok) => item.normalizedBlob.includes(tok));
    if (!allMatch) continue;

    const normTitle = normalizeVietnamese(item.title);
    let score = 1;
    if (normTitle.includes(norm)) score += 10;
    else if (tokens.every((tok) => normTitle.includes(tok))) score += 5;
    if (item.targetTab === 'guide') score += 1;

    scored.push({
      hit: {
        id: item.id,
        targetTab: item.targetTab,
        sectionId: item.sectionId,
        title: item.title,
        category: item.category,
        snippet: item.snippet,
      },
      score,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.hit);
}
