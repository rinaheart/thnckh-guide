import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CRITERIA_IDS,
  ALL_CRITERIA_ITEMS,
  CHECKLIST_PARTS,
} from '../data/rubricData';
import {
  buildSummaryText,
  createInitialChecklistState,
  evaluateChecklist,
  isCriterionChecked,
  toggleCriterionState,
} from './rubricEngine';
import { searchDocuments } from './search';

test('initial checklist state starts at 0% with 20 unified items across 3 groups', () => {
  const state = createInitialChecklistState();
  const progress = evaluateChecklist(state);

  assert.equal(progress.contentCompleted, 0);
  assert.equal(progress.contentTotal, 12);
  assert.equal(progress.formatCompleted, 0);
  assert.equal(progress.formatTotal, 5);
  assert.equal(progress.presentationCompleted, 0);
  assert.equal(progress.presentationTotal, 3);
  assert.equal(progress.overallCompleted, 0);
  assert.equal(progress.overallTotal, 20);
  assert.equal(progress.overallPercent, 0);
});

test('all numbered section and subsection codes end with a trailing dot matching print PDF', () => {
  const numberedCodes = ALL_CRITERIA_ITEMS.map((c) => c.code).filter((code) =>
    /\d/.test(code)
  );
  assert.equal(numberedCodes.length > 0, true);
  for (const code of numberedCodes) {
    assert.equal(
      code.endsWith('.'),
      true,
      `Expected numbered code "${code}" to end with a period`
    );
  }

  const item22 = ALL_CRITERIA_ITEMS.find((c) => c.id === 'c-2-2');
  assert.ok(item22);
  assert.equal(item22.checklist[0].startsWith('2.2.1.'), true);
  assert.equal(item22.checklist[1].startsWith('2.2.2.'), true);
  assert.equal(item22.checklist[2].startsWith('2.2.3.'), true);
});

test('checking all 20 items reaches 100%', () => {
  const state = createInitialChecklistState();
  for (const id of ALL_CRITERIA_IDS) {
    state.checkedCriteria[id] = true;
  }

  const progress = evaluateChecklist(state);

  assert.equal(progress.contentCompleted, 12);
  assert.equal(progress.formatCompleted, 5);
  assert.equal(progress.presentationCompleted, 3);
  assert.equal(progress.overallCompleted, 20);
  assert.equal(progress.overallPercent, 100);
});

test('partProgress counts completed items accurately and supports legacy storage keys', () => {
  let state = createInitialChecklistState();
  // Legacy keys from previous version
  state.checkedCriteria['1.1'] = true;
  state.checkedCriteria['3.1'] = true;
  state.checkedCriteria['6.2'] = true;

  let progress = evaluateChecklist(state);
  assert.deepEqual(progress.partProgress[1], { completed: 2, total: 12 });
  assert.deepEqual(progress.partProgress[2], { completed: 1, total: 5 });
  assert.equal(progress.overallCompleted, 3);

  // Toggling an item migrated from a legacy key unchecks it cleanly
  const item21 = CHECKLIST_PARTS[0].criteria.find((c) => c.id === 'c-2-1')!;
  assert.equal(isCriterionChecked(state, item21), true);
  state = toggleCriterionState(state, item21);
  assert.equal(isCriterionChecked(state, item21), false);

  progress = evaluateChecklist(state);
  assert.equal(progress.contentCompleted, 1);
});

test('summary text reflects checklist completion without any point/barem labels', () => {
  const state = createInitialChecklistState();
  state.topicTitle = 'Kiến thức sử dụng paracetamol';
  state.checkedCriteria['c-dat-van-de'] = true;
  state.checkedCriteria['f-4'] = true;
  state.checkedCriteria['p-1'] = true;
  state.sourceCommitted = true;

  const progress = evaluateChecklist(state);
  const text = buildSummaryText(state, progress);

  assert.equal(text.includes('Kiến thức sử dụng paracetamol'), true);
  assert.equal(text.includes('1/12 mục'), true);
  assert.equal(text.includes('1/5 mục'), true);
  assert.equal(text.includes('1/3 mục'), true);
  assert.equal(text.includes('3/20 mục'), true);
  assert.equal(text.includes('/100'), false);
  assert.equal(text.includes('Thang điểm'), false);
});

test('Vietnamese diacritic-insensitive search finds guide sections and checklist criteria', () => {
  const hits1 = searchDocuments('bien so');
  assert.equal(hits1.some((h) => h.sectionId === 'sec-chuong-2-3-bien-so'), true);

  const hits2 = searchDocuments('paracetamol');
  assert.equal(hits2.some((h) => h.sectionId === 'sec-dat-van-de'), true);

  const hits3 = searchDocuments('vancouver');
  assert.equal(
    hits3.some((h) => h.sectionId === 'criterion-f-4' || h.sectionId === 'sec-trich-dan-vancouver'),
    true
  );
});
