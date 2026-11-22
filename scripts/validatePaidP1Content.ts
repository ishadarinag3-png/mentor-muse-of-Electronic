// scripts/validatePaidP1Content.ts
//
// Paid Course — Module P1 content validation (paid-content phase, Stage 1).
//
// Proves, against the REAL server-side registry (src/lib/paid/paidLessons.ts):
//   1. Module P1 exists with exactly the 8 authored lessons, in order, all in
//      the real product, none of them the fixture (the fixture stays separate).
//   2. Every lesson is structurally complete in the extended paid shape
//      (objectives, sections, diagram specs, worked examples, troubleshooting,
//      in-body practice questions, circuit-test records — all PASS).
//   3. Every lesson's single code block byte-matches the arduino-cli-compiled
//      sketch it came from (sketches live with the phase working papers).
//   4. Every cross-linked free lesson id resolves in the free registry.
//   5. Honesty scans: no author name in learner-facing data, no bench-tested
//      claim (negation-aware, the Arduino Phase-3 heuristic), and every
//      lesson carries its simulation-labelling passage.
//   6. Bundle exclusion (when a build exists): no P1 lesson id, diagram id or
//      worked-example title appears anywhere in the public client bundle
//      (dist/), while the ids ARE present in the server bundle — the same
//      proof shape as the T1 fixture canary, applied to real paid content.
//
// Standalone on purpose: it is NOT wired into scripts/runAllTests.mjs, so the
// test:all suite count is unchanged by the content phase.
// Run: npx tsx scripts/validatePaidP1Content.ts   (after `npm run build` for §6)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAID_LESSONS, PAID_MODULES, P1_LESSONS } from '../src/lib/paid/paidLessons';
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sketchesRoot = path.join(
  projectRoot,
  '..',
  'electronics-engineering-mentor-audit',
  'paid-p1',
  'sketches'
);

let passCount = 0;
let failCount = 0;
function ok(cond: boolean, label: string) {
  if (cond) {
    passCount += 1;
    console.log(`PASS  ${label}`);
  } else {
    failCount += 1;
    console.log(`FAIL  ${label}`);
  }
}

const EXPECTED_IDS = [
  'p1-powering-projects',
  'p1-decoupling-resets',
  'p1-transistors-as-switches',
  'p1-motors-inductive-loads',
  'p1-relays-isolation',
  'p1-reading-sensors-honestly',
  'p1-battery-runtime',
  'p1-breadboard-to-pcb',
];
const SKETCH_BY_ID: Record<string, string> = {
  'p1-powering-projects': 'P1S1_VccMonitor',
  'p1-decoupling-resets': 'P1S2_ResetLog',
  'p1-transistors-as-switches': 'P1S3_MosfetDimmer',
  'p1-motors-inductive-loads': 'P1S4_L298Speed',
  'p1-relays-isolation': 'P1S5_RelayTimer',
  'p1-reading-sensors-honestly': 'P1S6_HonestSensor',
  'p1-battery-runtime': 'P1S7_BatterySleep',
  'p1-breadboard-to-pcb': 'P1S8_BringUp',
};

// --- 1. Registry shape -------------------------------------------------------
const fixture = PAID_LESSONS.find((l) => l.id === 'fixture-entitlement-canary');
ok(!!fixture && fixture.isFixture && fixture.productId === 'eem-fixture-product',
  'fixture lesson intact and separate (own product, isFixture)');
// Registry-total assertions updated 2026-11-21 (P2 authoring phase): the
// registry now legitimately holds fixture + 8 P1 + 8 P2 lessons and two
// modules. These two assertions encode "the registry holds exactly what
// exists"; what exists changed by design when Module P2 was registered.
// Every per-lesson P1 check below is unchanged.
// Updated again 2026-11-21 (P3 authoring phase): the registry now holds
// fixture + 8 P1 + 8 P2 + 6 P3 lessons and three modules, by the same
// reasoning — Module P3 was registered by design.
ok(PAID_LESSONS.length === 23, `registry holds fixture + 8 P1 + 8 P2 + 6 P3 lessons (got ${PAID_LESSONS.length})`);
ok(JSON.stringify(P1_LESSONS.map((l) => l.id)) === JSON.stringify(EXPECTED_IDS),
  'P1 lessons are exactly the 8 expected ids, in teaching order');
ok(P1_LESSONS.every((l) => l.productId === 'arduino-circuit-projects' && !l.isFixture),
  'all P1 lessons belong to the real product and none is a fixture');
ok(PAID_MODULES.length === 3 && PAID_MODULES[0].id === 'p1-circuit-design' && PAID_MODULES[1].id === 'p2-advanced-projects' && PAID_MODULES[2].id === 'p3-esp32-iot',
  'modules registered: p1-circuit-design, p2-advanced-projects, then p3-esp32-iot (P3 added 2026-11-21)');
ok(JSON.stringify(PAID_MODULES[0].lessonIds) === JSON.stringify(EXPECTED_IDS),
  'module lessonIds match the P1 lessons in order');

// --- 2–5. Per-lesson checks ---------------------------------------------------
const freeIds = new Set((CURRICULUM_LESSONS as { id: string }[]).map((l) => l.id));
let totalCircuitTests = 0;

for (const lesson of P1_LESSONS) {
  const b = lesson.body;
  const tag = lesson.id;
  ok(lesson.moduleId === 'p1-circuit-design', `${tag}: moduleId is p1-circuit-design`);
  ok(typeof lesson.estimatedMinutes === 'number' && lesson.estimatedMinutes > 0,
    `${tag}: estimatedMinutes present`);
  ok((b.objectives?.length ?? 0) === 4, `${tag}: exactly 4 objectives`);
  ok(b.sections.length >= 5 && b.sections.length <= 7,
    `${tag}: 5–7 sections (got ${b.sections.length})`);
  ok(b.sections.every((s) => !!s.heading && s.paragraphs.length >= 1),
    `${tag}: every section has a heading and paragraphs`);
  ok((b.diagrams?.length ?? 0) >= 1, `${tag}: at least 1 diagram spec`);
  ok((b.diagrams ?? []).every((d) =>
    !!d.id && !!d.title && !!d.caption && d.elements.length >= 1 &&
    d.connections.length >= 1 && d.labels.length >= 1),
    `${tag}: every diagram spec is complete (elements/connections/labels)`);
  ok((b.workedExamples?.length ?? 0) >= 2, `${tag}: at least 2 worked examples`);
  ok((b.workedExamples ?? []).every((w) =>
    !!w.title && w.given.length >= 1 && w.steps.length >= 2 && !!w.answer),
    `${tag}: every worked example has givens, steps and an answer`);
  ok((b.troubleshooting?.length ?? 0) >= 3, `${tag}: at least 3 troubleshooting rows`);
  ok((b.practiceQuestions?.length ?? 0) === 2, `${tag}: exactly 2 practice questions`);
  ok((b.practiceQuestions ?? []).every((q) => !!q.question && !!q.answer),
    `${tag}: practice questions carry answers`);

  const tests = b.circuitTests ?? [];
  totalCircuitTests += tests.length;
  ok(tests.length >= 2, `${tag}: at least 2 circuit-test records (got ${tests.length})`);
  ok(tests.every((t) => t.verdict === 'PASS' && !!t.circuit && !!t.method && !!t.expected && !!t.simulated),
    `${tag}: all circuit-test records are PASS with method/expected/simulated`);

  // Code fidelity: exactly one code block, byte-matching the compiled sketch.
  const codeSections = b.sections.filter((s) => typeof s.code === 'string');
  ok(codeSections.length === 1, `${tag}: exactly one code block`);
  const sketchName = SKETCH_BY_ID[lesson.id];
  const inoPath = path.join(sketchesRoot, sketchName, `${sketchName}.ino`);
  ok(fs.existsSync(inoPath), `${tag}: compiled sketch file exists (${sketchName}.ino)`);
  if (codeSections.length === 1 && fs.existsSync(inoPath)) {
    const ino = fs.readFileSync(inoPath, 'utf-8');
    ok(codeSections[0].code!.trimEnd() === ino.trimEnd(),
      `${tag}: code block byte-matches the compiled sketch (trimmed-end)`);
  }

  // Cross-links resolve against the free registry.
  ok((lesson.extendsFreeLessons?.length ?? 0) >= 1, `${tag}: cross-links at least one free lesson`);
  ok((lesson.extendsFreeLessons ?? []).every((id) => freeIds.has(id)),
    `${tag}: every cross-linked free lesson id resolves`);

  // Honesty scans.
  const text = JSON.stringify(lesson);
  ok(!text.includes('Knight'), `${tag}: no author name in learner-facing data`);
  const stripped = text.replace(
    /(not|never|no|nothing|is not|are not|was not|were not|has not been|have not been)[^.!?]{0,60}bench[- ](verified|tested)/gi,
    ''
  );
  ok(!/bench[- ](verified|tested)/i.test(stripped), `${tag}: no bench-verified/bench-tested claim`);
  ok(/simulated\/computed/i.test(text), `${tag}: carries the simulated/computed honesty labelling`);
}
console.log(`\nCircuit-test records across P1: ${totalCircuitTests} (all PASS)`);

// --- 6. Bundle exclusion ------------------------------------------------------
function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

const distDir = path.join(projectRoot, 'dist');
const serverBundle = path.join(projectRoot, 'dist-server', 'server.cjs');
if (fs.existsSync(distDir) && fs.existsSync(serverBundle)) {
  const distFiles = walkFiles(distDir).filter((f) => !f.endsWith('.gz') && !f.endsWith('.br'));
  const distText = distFiles.map((f) => fs.readFileSync(f, 'utf-8')).join('\n');
  const serverText = fs.readFileSync(serverBundle, 'utf-8');
  for (const lesson of P1_LESSONS) {
    const targets = [
      lesson.id,
      ...(lesson.body.diagrams ?? []).map((d) => d.id),
      ...(lesson.body.workedExamples ?? []).map((w) => w.title),
    ];
    ok(targets.every((t) => !distText.includes(t)),
      `${lesson.id}: id + diagram ids + example titles absent from all ${distFiles.length} client bundle files`);
    ok(serverText.includes(lesson.id),
      `${lesson.id}: id IS present in the server bundle (control — the data is real and server-side)`);
  }
} else {
  console.log('SKIP  bundle-exclusion checks (dist/ or dist-server/ missing — run after `npm run build`)');
}

console.log(`\nPAID P1 CONTENT VALIDATION: ${passCount} passed, ${failCount} failed`);
process.exit(failCount === 0 ? 0 : 1);
