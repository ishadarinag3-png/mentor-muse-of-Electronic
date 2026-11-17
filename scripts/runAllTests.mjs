#!/usr/bin/env node
/**
 * FA-085: single gate for every headless test suite in the repo.
 *
 * Runs, in order, each suite as a separate process and fails if ANY of
 * them fails:
 *   1. master        npm test (scripts/runMasterTestSuite.ts)
 *   2. syllabus      scripts/runSyllabusTests.ts
 *   3. component     scripts/runComponentLibraryTests.ts
 *   4. research      scripts/runResearchTests.ts
 *   5. engineering   scripts/runEngineeringTests.ts   (FA-055, wired here)
 *   6. workbench     scripts/runWorkbenchTests.ts     (FA-055, wired here)
 *   7. book phase 3  scripts/runBookPhase3Tests.ts    (FA-055, wired here)
 *   8. release-1 PDF scripts/runRelease1PdfTests.ts   (FA-055, fixture fixed)
 *   9. verifyRelease scripts/verifyRelease2_1Final.ts (needs dist/; the PDF
 *      suite builds it if missing, and `npm run test:smoke` also builds)
 *
 * Deliberately NOT in this gate: the Phase 5a book-sync suite
 * (scripts/runBookPhase5aTests.ts, `npm run test:books:phase5a`) — four of
 * its cases require a real browser IndexedDB and cannot genuinely pass
 * headlessly; see that runner's header and FIX-GROUP2-REPORT.md (FA-055).
 * Phase 1/2 book diagnostics are already inside the master suite.
 *
 * All suites run even after a failure, so one invocation shows the full
 * picture; the exit code is 1 if any suite failed. No new dependencies —
 * plain Node child processes.
 */
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const tsx = join(projectRoot, 'node_modules', '.bin', 'tsx');

const suites = [
  { name: 'master (npm test)', cmd: 'npm', args: ['test'] },
  { name: 'syllabus', cmd: tsx, args: ['scripts/runSyllabusTests.ts'] },
  { name: 'component library', cmd: tsx, args: ['scripts/runComponentLibraryTests.ts'] },
  { name: 'research', cmd: tsx, args: ['scripts/runResearchTests.ts'] },
  { name: 'engineering (FA-055)', cmd: tsx, args: ['scripts/runEngineeringTests.ts'] },
  { name: 'workbench (FA-055)', cmd: tsx, args: ['scripts/runWorkbenchTests.ts'] },
  { name: 'book phase 3 grounding (FA-055)', cmd: tsx, args: ['scripts/runBookPhase3Tests.ts'] },
  { name: 'release-1 PDF (FA-055)', cmd: tsx, args: ['scripts/runRelease1PdfTests.ts'] },
  { name: 'verifyRelease', cmd: tsx, args: ['scripts/verifyRelease2_1Final.ts'] },
];

const results = [];
for (const suite of suites) {
  console.log('\n======================================================================');
  console.log(`▶ test:all — ${suite.name}`);
  console.log('======================================================================');
  const started = Date.now();
  const res = spawnSync(suite.cmd, suite.args, { cwd: projectRoot, stdio: 'inherit' });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const ok = res.status === 0;
  results.push({ name: suite.name, ok, seconds, status: res.status, error: res.error });
  console.log(`\n${ok ? '✅' : '❌'} ${suite.name}: ${ok ? 'PASSED' : `FAILED (exit ${res.status})`} in ${seconds}s`);
  if (res.error) console.log(`   spawn error: ${res.error.message}`);
}

console.log('\n======================================================================');
console.log(' test:all SUMMARY');
console.log('======================================================================');
for (const r of results) {
  console.log(`${r.ok ? '✅ PASS' : '❌ FAIL'}  ${r.name} (${r.seconds}s)`);
}
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} suites passed`);
if (failed.length > 0) {
  console.error(`FAILED SUITES: ${failed.map((f) => f.name).join(', ')}`);
  process.exit(1);
}
console.log('ALL SUITES PASSED');
