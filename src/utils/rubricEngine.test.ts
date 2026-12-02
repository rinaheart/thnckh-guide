import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_CRITERIA_CODES,
  CRITICAL_PITFALLS,
  PRESENTATION_CHECK_ITEMS,
  QUICK_CHECK_ITEMS,
} from '../data/rubricData';
import {
  buildSummaryText,
  createInitialChecklistState,
  evaluateChecklist,
} from './rubricEngine';
import { searchDocuments } from './search';

test('initial checklist state starts at 0% with expected totals', () => {
  const state = createInitialChecklistState();
  const progress = evaluateChecklist(state);

  assert.equal(progress.quickCheckCompleted, 0);
  assert.equal(progress.quickCheckTotal, 6);
  assert.equal(progress.criteriaCompleted, 0);
  assert.equal(progress.criteriaTotal, 20);
  assert.equal(progress.pitfallsCompleted, 0);
  assert.equal(progress.pitfallsTotal, 5);
  assert.equal(progress.presentationCompleted, 0);
  assert.equal(progress.presentationTotal, 3);
  assert.equal(progress.overallCompleted, 0);
  assert.equal(progress.overallTotal, 34);
  assert.equal(progress.overallPercent, 0);
});

test('checking all quick checks, criteria, pitfalls, and presentation items reaches 100%', () => {
  const state = createInitialChecklistState();
  for (const q of QUICK_CHECK_ITEMS) state.quickChecks[q.id] = true;
  for (const code of ALL_CRITERIA_CODES) state.checkedCriteria[code] = true;
  for (const rule of CRITICAL_PITFALLS) state.checkedPitfalls[rule.id] = true;
  for (const pres of PRESENTATION_CHECK_ITEMS) state.checkedPresentation[pres.id] = true;

  const progress = evaluateChecklist(state);

  assert.equal(progress.quickCheckCompleted, 6);
  assert.equal(progress.criteriaCompleted, 20);
  assert.equal(progress.pitfallsCompleted, 5);
  assert.equal(progress.presentationCompleted, 3);
  assert.equal(progress.overallCompleted, 34);
  assert.equal(progress.overallPercent, 100);
});

test('partProgress counts completed items accurately per part', () => {
  const state = createInitialChecklistState();
  state.checkedCriteria['1.1'] = true;
  state.checkedCriteria['3.1'] = true;
  state.checkedCriteria['3.4'] = true;
  state.checkedCriteria['3.7'] = true;

  const progress = evaluateChecklist(state);

  assert.deepEqual(progress.partProgress[1], { completed: 1, total: 3 });
  assert.deepEqual(progress.partProgress[2], { completed: 0, total: 3 });
  assert.deepEqual(progress.partProgress[3], { completed: 3, total: 7 });
  assert.equal(progress.criteriaCompleted, 4);
});

test('summary text reflects checklist completion without any point/barem labels', () => {
  const state = createInitialChecklistState();
  state.topicTitle = 'Kiến thức sử dụng paracetamol';
  state.quickChecks['qc-1'] = true;
  state.checkedCriteria['1.1'] = true;
  state.checkedPitfalls.L1 = true;
  state.checkedPresentation['pres-1'] = true;
  state.sourceCommitted = true;

  const progress = evaluateChecklist(state);
  const text = buildSummaryText(state, progress);

  assert.equal(text.includes('Kiến thức sử dụng paracetamol'), true);
  assert.equal(text.includes('1/6 mục'), true);
  assert.equal(text.includes('1/20 mục'), true);
  assert.equal(text.includes('4/34 mục'), true);
  assert.equal(text.includes('/100'), false);
  assert.equal(text.includes('Thang điểm'), false);
});

test('Vietnamese diacritic-insensitive search finds guide sections and checklist pitfalls', () => {
  const hits1 = searchDocuments('bien so');
  assert.equal(hits1.some((h) => h.sectionId === 'sec-chuong-2-3-bien-so'), true);

  const hits2 = searchDocuments('paracetamol');
  assert.equal(hits2.some((h) => h.sectionId === 'sec-dat-van-de'), true);

  const hits3 = searchDocuments('vancouver');
  assert.equal(hits3.some((h) => h.sectionId === 'pitfall-L5'), true);
});
