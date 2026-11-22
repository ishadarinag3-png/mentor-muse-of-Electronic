// scripts/validatePaidP2Content.ts
//
// Paid Course — Module P2 content validation (paid-content phase, Stage 1).
//
// Proves, against the REAL server-side registry (src/lib/paid/paidLessons.ts):
//   1. Module P2 exists with exactly the 8 authored projects, in order, all
//      in the real product, none of them the fixture; Module P1 and the
//      fixture are intact alongside it (registry = fixture + 8 P1 + 8 P2).
//   2. Every project is structurally complete in the extended paid shape
//      (objectives, sections, diagram specs, worked examples,
//      troubleshooting, in-body practice questions, circuit-test records —
//      all PASS).
//   3. Every project's single code block byte-matches the arduino-cli-
//      compiled sketch it came from (sketches live with the phase working
//      papers in the audit tree).
//   4. Every cross-linked free lesson id resolves in the free registry.
//   5. Honesty scans: no author name in learner-facing data, no bench-tested
//      claim (negation-aware, the Arduino Phase-3 heuristic), every lesson
//      carries its simulation-labelling passage, and the capstone carries
//      its certificate-eligibility statement with the "not an accredited
//      qualification" label and the mains position.
//   6. Bundle exclusion (when a build exists): no P2 lesson id, diagram id
//      or worked-example title appears anywhere in the public client
//      bundle (dist/), while the ids ARE present in the server bundle —
//      the same proof shape as the T1 fixture canary, applied to real
//      paid content.
//
// Standalone on purpose: it is NOT wired into scripts/runAllTests.mjs, so
// the test:all suite count is unchanged by the content phase.
// Run: npx tsx scripts/validatePaidP2Content.ts   (after `npm run build` for §6)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAID_LESSONS, PAID_MODULES, P1_LESSONS, P2_LESSONS } from '../src/lib/paid/paidLessons';
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const sketchesRoot = path.join(
  projectRoot,
  '..',
  'electronics-engineering-mentor-audit',
  'paid-p2',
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

const EXPECTED_P1_IDS = [
  'p1-powering-projects',
  'p1-decoupling-resets',
  'p1-transistors-as-switches',
  'p1-motors-inductive-loads',
  'p1-relays-isolation',
  'p1-reading-sensors-honestly',
  'p1-battery-runtime',
  'p1-breadboard-to-pcb',
];
const EXPECTED_IDS = [
  'p2-smart-dustbin',
  'p2-ultrasonic-radar',
  'p2-rfid-access-control',
  'p2-soil-moisture-auto-watering',
  'p2-stepper-motor-control',
  'p2-bluetooth-hc05-control',
  'p2-temperature-controlled-fan',
  'p2-capstone-room-automation',
];
const SKETCH_BY_ID: Record<string, string> = {
  'p2-smart-dustbin': 'P2S1_SmartDustbin',
  'p2-ultrasonic-radar': 'P2S2_UltrasonicRadar',
  'p2-rfid-access-control': 'P2S3_RfidAccess',
  'p2-soil-moisture-auto-watering': 'P2S4_PlantWater',
  'p2-stepper-motor-control': 'P2S5_StepperPosition',
  'p2-bluetooth-hc05-control': 'P2S6_BluetoothControl',
  'p2-temperature-controlled-fan': 'P2S7_TempFan',
  'p2-capstone-room-automation': 'P2S8_RoomAutomation',
};

// --- 1. Registry shape -------------------------------------------------------
const fixture = PAID_LESSONS.find((l) => l.id === 'fixture-entitlement-canary');
ok(!!fixture && fixture.isFixture && fixture.productId === 'eem-fixture-product',
  'fixture lesson intact and separate (own product, isFixture)');
// Registry-total assertions updated 2026-11-21 (P3 authoring phase): the
// registry now legitimately holds fixture + 8 P1 + 8 P2 + 6 P3 lessons and
// three modules. These assertions encode "the registry holds exactly what
// exists"; what exists changed by design when Module P3 was registered.
// Every per-lesson P2 check below is unchanged.
ok(PAID_LESSONS.length === 23, `registry holds fixture + 8 P1 + 8 P2 + 6 P3 lessons (got ${PAID_LESSONS.length})`);
ok(JSON.stringify(P1_LESSONS.map((l) => l.id)) === JSON.stringify(EXPECTED_P1_IDS),
  'P1 lessons still exactly the 8 expected ids, in teaching order');
ok(JSON.stringify(P2_LESSONS.map((l) => l.id)) === JSON.stringify(EXPECTED_IDS),
  'P2 lessons are exactly the 8 expected ids, in teaching order');
ok(P2_LESSONS.every((l) => l.productId === 'arduino-circuit-projects' && !l.isFixture),
  'all P2 lessons belong to the real product and none is a fixture');
ok(PAID_MODULES.length === 3 && PAID_MODULES[0].id === 'p1-circuit-design' && PAID_MODULES[1].id === 'p2-advanced-projects' && PAID_MODULES[2].id === 'p3-esp32-iot',
  'exactly three modules registered: p1-circuit-design, p2-advanced-projects, then p3-esp32-iot (P3 added 2026-11-21)');
ok(JSON.stringify(PAID_MODULES[0].lessonIds) === JSON.stringify(EXPECTED_P1_IDS),
  'P1 module lessonIds unchanged');
ok(JSON.stringify(PAID_MODULES[1].lessonIds) === JSON.stringify(EXPECTED_IDS),
  'P2 module lessonIds match the P2 lessons in order');

// --- 2–5. Per-lesson checks ---------------------------------------------------
const freeIds = new Set((CURRICULUM_LESSONS as { id: string }[]).map((l) => l.id));
let totalCircuitTests = 0;

for (const lesson of P2_LESSONS) {
  const b = lesson.body;
  const tag = lesson.id;
  ok(lesson.moduleId === 'p2-advanced-projects', `${tag}: moduleId is p2-advanced-projects`);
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
console.log(`\nCircuit-test records across P2: ${totalCircuitTests} (all PASS)`);

// --- 5b. Capstone-specific statements ------------------------------------------
const capstone = P2_LESSONS.find((l) => l.id === 'p2-capstone-room-automation');
if (capstone) {
  const text = JSON.stringify(capstone);
  ok(/certificate/i.test(text), 'capstone: states its certificate-eligible status (plan §1.5/§1.6)');
  ok(/not an accredited qualification/i.test(text),
    'capstone: certificate honestly labelled "not an accredited qualification"');
  ok(/mains is never switched/i.test(text),
    'capstone: mains position restated (mains is never switched in this course)');
}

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
  for (const lesson of P2_LESSONS) {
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

console.log(`\nPAID P2 CONTENT VALIDATION: ${passCount} passed, ${failCount} failed`);
process.exit(failCount === 0 ? 0 : 1);
