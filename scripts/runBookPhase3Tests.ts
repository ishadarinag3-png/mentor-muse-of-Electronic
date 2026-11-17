// scripts/runBookPhase3Tests.ts
// FA-055: headless runner for the Phase 3 book-grounding diagnostic suite
// (src/lib/books/phase3GroundingDiagnosticSuite.ts), which previously ran
// only from an in-app diagnostic modal. With EEM_UNIT_TEST=1 the AI client
// answers through the same deterministic local engine the master suite
// relies on for Phase 1/2, so the grounding assertions run offline with no
// server and no provider key.

process.env.EEM_UNIT_TEST = '1';

import { runGroundingDiagnosticSuite } from '../src/lib/books/phase3GroundingDiagnosticSuite';

async function main() {
  console.log('======================================================================');
  console.log(' BOOKS PHASE 3 — GROUNDING DIAGNOSTIC SUITE (headless)');
  console.log('======================================================================\n');
  const report = await runGroundingDiagnosticSuite();
  for (const r of report.results) {
    console.log(`${r.passed ? '✅ PASS' : '❌ FAIL'}  ${r.testId}: ${r.name}`);
    console.log(`       expected: ${r.expected}`);
    console.log(`       actual:   ${r.actual}`);
  }
  console.log(`\nPHASE 3 TESTS: ${report.passed}/${report.totalTests} passed, status=${report.status}`);
  process.exit(report.status !== 'ALL_PASSED' ? 1 : 0);
}

main().catch((err) => {
  console.error('Fatal error in Phase 3 book test runner:', err);
  process.exit(1);
});
