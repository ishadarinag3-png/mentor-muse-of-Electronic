// scripts/runWorkbenchTests.ts
// FA-055: headless runner for the workbench solver suite
// (src/lib/workbench/tests/workbenchTestSuite.ts), which previously ran
// only when a human opened the Workbench diagnostic UI in the running app.
// The suite is pure solver maths — no DOM, network or storage — so it runs
// unchanged under tsx.

import { runFullWorkbenchTestSuite } from '../src/lib/workbench/tests/workbenchTestSuite';

function main() {
  console.log('======================================================================');
  console.log(' WORKBENCH — SOLVER & MATH-ENGINE TEST SUITE');
  console.log('======================================================================\n');
  const report = runFullWorkbenchTestSuite();
  for (const item of report.items) {
    console.log(`${item.passed ? '✅ PASS' : '❌ FAIL'}  [${item.category}] ${item.name}`);
    console.log(`       ${item.message}`);
    if (!item.passed) {
      if (item.expected) console.log(`       expected: ${item.expected}`);
      if (item.actual) console.log(`       actual:   ${item.actual}`);
    }
  }
  console.log(`\nWORKBENCH TESTS: ${report.passed}/${report.total} passed, ${report.failed} failed`);
  process.exit(report.failed > 0 ? 1 : 0);
}

main();
