/**
 * validatePaidExamPack.ts — PAID EXAM PACK (plan §1.5) Stage 1 validator.
 * Standalone (NOT wired into runAllTests.mjs — the suite count does not move).
 *
 * Proves, against the REAL registries and the REAL free banks:
 *   1. Structure + counts: 64 viva pairs (25 P1 + 25 P2 + 14 P3), 74 MCQs
 *      (20×3 sets + the 14-question P3 set), 3 mock compositions; every
 *      item complete and well-formed.
 *   2. Coverage: every P1 lesson, P2 project and P3 lesson carries ≥2 viva
 *      pairs and ≥2 MCQs; the free-Arduino set spans ≥12 distinct free lessons.
 *   3. Cross-references: every lessonId resolves (free ids against
 *      CURRICULUM_LESSONS, paid ids against PAID_LESSONS) and every paid
 *      item's moduleId matches its lesson's module.
 *   4. Key recomputation: every MCQ id has exactly one recomputation record
 *      (audit tree paid-exampack/recompute-*.json, written by the authors
 *      from first principles); the recomputed value is cross-checked
 *      against the marked-correct option — exact-text match, or numeric
 *      prefix agreement (value within 0.5%, unit equal).
 *   5. New-material dedupe: token-set Jaccard similarity of every paid MCQ
 *      stem against all 478 free-bank stems AND the 32 paid in-body
 *      practice questions (hard fail ≥ 0.75; pairs ≥ 0.50 reported), the
 *      same check within the paid set itself, and paid viva stems against
 *      the 99 free viva stems.
 *   6. Mock compositions: draw set ids exist, draw counts fit the real
 *      set sizes, MCQ mocks carry a pass mark, the viva mock does not.
 *   7. Bundle safety by construction: the exampack data may be imported
 *      ONLY by server-side code — checked over src/ + server.ts, the one
 *      allowed importer outside the folder is src/lib/paid/paidRoutes.ts
 *      (the entitled-only routes), no file under src/components/ imports
 *      it, and paidLessons.ts does not reference it. Client code reaches
 *      the pack exclusively through the /api/paid/exampack API at runtime,
 *      so the data cannot be in the client bundle (the paid-entitlements
 *      suite's Part C/E greps prove it against the built dist/ as well).
 *   8. Honesty scan: no un-negated bench-verification claim anywhere in
 *      the pack's text.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAID_VIVA_QUESTIONS, PAID_VIVA_SETS } from '../src/lib/paid/exampack/paidVivaData';
import { PAID_MCQ_FREE_ARDUINO_SET } from '../src/lib/paid/exampack/paidMcqFreeArduinoData';
import { PAID_MCQ_P1_SET } from '../src/lib/paid/exampack/paidMcqP1Data';
import { PAID_MCQ_P2_SET } from '../src/lib/paid/exampack/paidMcqP2Data';
import { PAID_MCQ_P3_SET } from '../src/lib/paid/exampack/paidMcqP3Data';
import { MOCK_COMPOSITIONS } from '../src/lib/paid/exampack/mockTestData';
import { EXAM_PACK_TOTALS } from '../src/lib/paid/exampack/examPackData';
import { loadMcqBank } from '../src/lib/mcq/mcqAdapter';
import { VIVA_QUESTIONS } from '../src/lib/mcq/vivaData';
import { PAID_LESSONS } from '../src/lib/paid/paidLessons';
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';

let passed = 0;
let failed = 0;
const failures: string[] = [];
function ok(cond: boolean, label: string) {
  if (cond) passed++;
  else {
    failed++;
    failures.push(label);
    console.log('FAIL:', label);
  }
}

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const auditDir = path.resolve(repoRoot, '..', 'electronics-engineering-mentor-audit', 'paid-exampack');

// ── Registries ──────────────────────────────────────────────────────────────
const freeIds = new Set((CURRICULUM_LESSONS as { id: string }[]).map((l) => l.id));
const paidById = new Map(PAID_LESSONS.filter((l) => !l.isFixture).map((l) => [l.id, l]));
const p1Ids = [...paidById.values()].filter((l) => l.moduleId === 'p1-circuit-design').map((l) => l.id);
const p2Ids = [...paidById.values()].filter((l) => l.moduleId === 'p2-advanced-projects').map((l) => l.id);
const p3Ids = [...paidById.values()].filter((l) => l.moduleId === 'p3-esp32-iot').map((l) => l.id);
ok(p1Ids.length === 8 && p2Ids.length === 8 && p3Ids.length === 6, `paid registry holds 8 P1 + 8 P2 + 6 P3 lessons (got ${p1Ids.length}+${p2Ids.length}+${p3Ids.length})`);

const mcqSets = [PAID_MCQ_FREE_ARDUINO_SET, PAID_MCQ_P1_SET, PAID_MCQ_P2_SET, PAID_MCQ_P3_SET];
const allMcq = mcqSets.flatMap((s) => s.questions);

// ── 1. Structure + counts ───────────────────────────────────────────────────
ok(PAID_VIVA_QUESTIONS.length === 64, `viva total is 64 (got ${PAID_VIVA_QUESTIONS.length})`);
ok(PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p1-circuit-design').length === 25, 'viva P1 count is 25');
ok(PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p2-advanced-projects').length === 25, 'viva P2 count is 25');
ok(PAID_VIVA_QUESTIONS.filter((q) => q.moduleId === 'p3-esp32-iot').length === 14, 'viva P3 count is 14');
ok(PAID_VIVA_SETS.length === 3, 'three viva sets');
ok(allMcq.length === 74, `MCQ total is 74 (got ${allMcq.length})`);
for (const s of mcqSets) {
  const expected = s.id === 'paid-mcq-p3-esp32-iot' ? 14 : 20;
  ok(s.questions.length === expected, `${s.id} has ${expected} questions (got ${s.questions.length})`);
}
ok(EXAM_PACK_TOTALS.vivaPairs === 64 && EXAM_PACK_TOTALS.mcqQuestions === 74 && EXAM_PACK_TOTALS.mocks === 3, 'aggregator totals compute to 64/74/3');

const allIds = [...PAID_VIVA_QUESTIONS.map((q) => q.id), ...allMcq.map((q) => q.id)];
ok(new Set(allIds).size === allIds.length, 'all viva + MCQ ids unique');

for (const q of PAID_VIVA_QUESTIONS) {
  ok(q.question.trim().length >= 10 && q.answer.trim().length >= 30, `${q.id}: viva question/answer complete`);
  ok(q.answer.trim().split(/\s+/).length <= 90, `${q.id}: viva answer sayable (≤90 words)`);
}
const difficulties = new Set(['recall', 'application', 'calculation']);
for (const q of allMcq) {
  ok(q.options.length === 4, `${q.id}: exactly 4 options`);
  ok(new Set(q.options).size === 4, `${q.id}: options all distinct`);
  ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex <= 3, `${q.id}: correctIndex in 0..3`);
  ok(q.question.trim().length >= 15 && q.explanation.trim().length >= 30 && q.hint.trim().length >= 10, `${q.id}: stem/explanation/hint complete`);
  ok(difficulties.has(q.difficulty), `${q.id}: difficulty in the closed union`);
}

// ── 2+3. Coverage + cross-references ────────────────────────────────────────
function countBy<T extends { lessonId: string }>(items: T[], id: string) {
  return items.filter((i) => i.lessonId === id).length;
}
for (const id of p1Ids) {
  ok(countBy(PAID_VIVA_QUESTIONS, id) >= 2, `viva covers ${id} ≥2`);
  ok(countBy(PAID_MCQ_P1_SET.questions, id) >= 2, `MCQ P1 covers ${id} ≥2`);
}
for (const id of p2Ids) {
  ok(countBy(PAID_VIVA_QUESTIONS, id) >= 2, `viva covers ${id} ≥2`);
  ok(countBy(PAID_MCQ_P2_SET.questions, id) >= 2, `MCQ P2 covers ${id} ≥2`);
}
for (const id of p3Ids) {
  ok(countBy(PAID_VIVA_QUESTIONS, id) >= 2, `viva covers ${id} ≥2`);
  ok(countBy(PAID_MCQ_P3_SET.questions, id) >= 2, `MCQ P3 covers ${id} ≥2`);
}
const faLessons = new Set(PAID_MCQ_FREE_ARDUINO_SET.questions.map((q) => q.lessonId));
ok(faLessons.size >= 12, `free-Arduino set spans ≥12 lessons (got ${faLessons.size})`);

for (const q of PAID_VIVA_QUESTIONS) {
  const lesson = paidById.get(q.lessonId);
  ok(!!lesson, `${q.id}: viva lessonId resolves to a paid lesson`);
  if (lesson) ok(lesson.moduleId === q.moduleId, `${q.id}: moduleId matches its lesson's module`);
}
for (const q of allMcq) {
  ok(freeIds.has(q.lessonId) || paidById.has(q.lessonId), `${q.id}: MCQ lessonId resolves`);
}
for (const q of PAID_MCQ_FREE_ARDUINO_SET.questions) ok(freeIds.has(q.lessonId), `${q.id}: FA set references free lessons only`);
for (const q of PAID_MCQ_P1_SET.questions) ok(p1Ids.includes(q.lessonId), `${q.id}: P1 set references P1 lessons only`);
for (const q of PAID_MCQ_P2_SET.questions) ok(p2Ids.includes(q.lessonId), `${q.id}: P2 set references P2 lessons only`);
for (const q of PAID_MCQ_P3_SET.questions) ok(p3Ids.includes(q.lessonId), `${q.id}: P3 set references P3 lessons only`);

// ── 4. Key recomputation cross-check ────────────────────────────────────────
interface RecomputeEntry { id: string; method: string; recomputed: string }
const recomputeFiles: Record<string, string> = {
  'paid-mcq-free-arduino': 'recompute-fa.json',
  'paid-mcq-p1-circuit-design': 'recompute-p1.json',
  'paid-mcq-p2-projects': 'recompute-p2.json',
  'paid-mcq-p3-esp32-iot': 'recompute-p3.json',
};
function parseLeadingNumber(s: string): { value: number; unit: string } | null {
  const m = s.trim().match(/^([−-]?\d[\d,]*\.?\d*)\s*(.*)$/);
  if (!m) return null;
  return { value: parseFloat(m[1].replace(/,/g, '').replace('−', '-')), unit: (m[2] || '').trim().toLowerCase() };
}
let exactMatches = 0;
let numericMatches = 0;
for (const set of mcqSets) {
  const file = path.join(auditDir, recomputeFiles[set.id]);
  const entries = JSON.parse(fs.readFileSync(file, 'utf8')) as RecomputeEntry[];
  ok(entries.length === set.questions.length, `${set.id}: one recomputation record per question (${entries.length}/${set.questions.length})`);
  const byId = new Map(entries.map((e) => [e.id, e]));
  ok(byId.size === entries.length, `${set.id}: recomputation ids unique`);
  for (const q of set.questions) {
    const e = byId.get(q.id);
    ok(!!e, `${q.id}: recomputation record exists`);
    if (!e) continue;
    ok(e.method.trim().length >= 25, `${q.id}: recomputation method shows its working`);
    const correct = q.options[q.correctIndex].trim();
    if (e.recomputed.trim() === correct) {
      exactMatches++;
      ok(true, `${q.id}: recomputed == correct option (exact)`);
    } else {
      const a = parseLeadingNumber(e.recomputed);
      const b = parseLeadingNumber(correct);
      const numOk = !!a && !!b && a.unit === b.unit && Math.abs(a.value - b.value) <= Math.max(0.005, Math.abs(b.value) * 0.005);
      if (numOk) numericMatches++;
      ok(numOk, `${q.id}: recomputed "${e.recomputed}" agrees numerically with correct option "${correct}"`);
    }
  }
}
console.log(`recomputation cross-check: ${exactMatches} exact-text, ${numericMatches} numeric-prefix, of ${allMcq.length}`);

// ── 5. New-material dedupe (token-set Jaccard on stems) ─────────────────────
function stemTokens(s: string): Set<string> {
  return new Set(s.toLowerCase().replace(/[^a-z0-9. ]+/g, ' ').split(/\s+/).filter(Boolean));
}
function jaccard(a: Set<string>, b: Set<string>): number {
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter || 1);
}
const bank = await loadMcqBank();
ok(bank.totalQuestions === 478, `free bank loads at 478 questions (got ${bank.totalQuestions})`);
const freeStems = bank.sets.flatMap((s) => s.questions.map((q) => ({ key: q.key, tokens: stemTokens(q.question) })));
const inBodyStems = PAID_LESSONS.filter((l) => !l.isFixture).flatMap((l) =>
  (l.body.practiceQuestions || []).map((q) => ({ key: `${l.id}:in-body`, tokens: stemTokens(q.question) }))
);
const corpus = [...freeStems, ...inBodyStems];
ok(inBodyStems.length === 44, `paid in-body practice corpus is 44 (got ${inBodyStems.length})`);

const nearPairs: string[] = [];
function dedupeCheck(label: string, items: { id: string; question: string }[], against: { key: string; tokens: Set<string> }[]) {
  for (const item of items) {
    const t = stemTokens(item.question);
    let worst = 0;
    let worstKey = '';
    for (const c of against) {
      const j = jaccard(t, c.tokens);
      if (j > worst) { worst = j; worstKey = c.key; }
    }
    if (worst >= 0.5) nearPairs.push(`${label} ${item.id} ~ ${worstKey} (J=${worst.toFixed(2)})`);
    ok(worst < 0.75, `${label} ${item.id}: not a near-duplicate of ${worstKey} (J=${worst.toFixed(2)})`);
  }
}
dedupeCheck('MCQ', allMcq, corpus);
// within the paid MCQ set itself
for (let i = 0; i < allMcq.length; i++) {
  const t = stemTokens(allMcq[i].question);
  for (let j = i + 1; j < allMcq.length; j++) {
    const sim = jaccard(t, stemTokens(allMcq[j].question));
    ok(sim < 0.75, `paid MCQ internal dedupe: ${allMcq[i].id} vs ${allMcq[j].id} (J=${sim.toFixed(2)})`);
  }
}
const freeVivaStems = VIVA_QUESTIONS.map((q) => ({ key: q.id, tokens: stemTokens(q.question) }));
ok(freeVivaStems.length === 99, `free viva loads at 99 pairs (got ${freeVivaStems.length})`);
dedupeCheck('viva', PAID_VIVA_QUESTIONS, freeVivaStems);
console.log('near pairs (J ≥ 0.50, for manual review):', nearPairs.length ? nearPairs : 'none');

// ── 6. Mock compositions ────────────────────────────────────────────────────
const setSizes = new Map<string, number>([
  ...mcqSets.map((s) => [s.id, s.questions.length] as [string, number]),
  ...PAID_VIVA_SETS.map((s) => [s.id, s.questions.length] as [string, number]),
]);
ok(MOCK_COMPOSITIONS.length === 3, 'three mock compositions');
for (const mock of MOCK_COMPOSITIONS) {
  ok(mock.draws.length >= 1 && mock.timeLimitMinutes > 0, `${mock.id}: draws + time limit present`);
  for (const d of mock.draws) {
    const size = setSizes.get(d.setId);
    ok(size !== undefined, `${mock.id}: draw set ${d.setId} exists`);
    if (size !== undefined) ok(d.count >= 1 && d.count <= size, `${mock.id}: draw of ${d.count} fits ${d.setId} (size ${size})`);
  }
  if (mock.kind === 'mcq') ok(typeof mock.passPercent === 'number' && mock.passPercent > 0 && mock.passPercent <= 100, `${mock.id}: MCQ mock carries a pass mark`);
  if (mock.kind === 'viva') ok(mock.passPercent === undefined, `${mock.id}: viva mock carries no pass mark (self-checked)`);
}

// ── 7. Bundle safety by construction ────────────────────────────────────────
function* walk(dir: string): Generator<string> {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) yield p;
  }
}
const examDir = path.join(repoRoot, 'src', 'lib', 'paid', 'exampack');
// Post-integration invariant: the data may be imported ONLY by the
// server-side routes module. Match real import specifiers (client files
// legitimately contain the substring "exampack" in API paths and local
// type names — that is not an import of the data).
const importSpecifiers = (text: string): string[] => {
  const specs: string[] = [];
  for (const m of text.matchAll(/(?:from\s+|import\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)) specs.push(m[1]);
  return specs;
};
const externalImporters: string[] = [];
let componentImporters = 0;
for (const root of [path.join(repoRoot, 'src'), path.join(repoRoot, 'server.ts')]) {
  const files = fs.statSync(root).isDirectory() ? [...walk(root)] : [root];
  for (const f of files) {
    if (f.startsWith(examDir)) continue;
    const hits = importSpecifiers(fs.readFileSync(f, 'utf8')).filter((s) => s.includes('exampack'));
    if (hits.length) {
      externalImporters.push(path.relative(repoRoot, f));
      if (f.includes(`${path.sep}components${path.sep}`)) componentImporters++;
    }
  }
}
ok(
  externalImporters.length === 1 && externalImporters[0] === path.join('src', 'lib', 'paid', 'paidRoutes.ts'),
  `only the server routes import the Exam Pack data (found: ${externalImporters.join(', ') || 'none'})`
);
ok(componentImporters === 0, `no client component imports the Exam Pack data (found ${componentImporters})`);
ok(!fs.readFileSync(path.join(repoRoot, 'src', 'lib', 'paid', 'paidLessons.ts'), 'utf8').includes('exampack'), 'paidLessons.ts untouched by the Exam Pack');

// ── 8. Honesty scan ─────────────────────────────────────────────────────────
const allText = [
  ...PAID_VIVA_QUESTIONS.flatMap((q) => [q.question, q.answer]),
  ...allMcq.flatMap((q) => [q.question, q.explanation, ...q.options]),
].join('\n');
const benchClaims = [...allText.matchAll(/.{14}bench-(verified|tested)/gi)].filter(
  (m) => !/(not|never|no)\s+[^.]*$/i.test(m[0].slice(0, 14)) && !/not |never /i.test(m[0])
);
ok(benchClaims.length === 0, `no un-negated bench-verification claim (found ${benchClaims.length})`);

console.log(`\nvalidatePaidExamPack: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log('failures:\n - ' + failures.join('\n - '));
  process.exit(1);
}
