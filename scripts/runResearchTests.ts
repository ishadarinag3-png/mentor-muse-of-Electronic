// scripts/runResearchTests.ts
import { runResearchTestSuite } from '../src/lib/research/tests/researchTestSuite';

async function main() {
  console.log('=== PHASE 6: RESEARCH + DATASHEET TEST SUITE RUNNER ===\n');
  const report = await runResearchTestSuite();

  console.log(`Timestamp: ${report.timestamp}`);
  console.log(`Total Tests: ${report.totalTests}`);
  console.log(`Passed: ${report.passed}`);
  console.log(`Failed: ${report.failed}`);
  console.log(`Overall Status: ${report.status}\n`);

  report.results.forEach((r, idx) => {
    const symbol = r.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`[${idx + 1}] ${symbol} | ${r.testId}: ${r.name}`);
    console.log(`    Category: ${r.category}`);
    console.log(`    Expected: ${r.expected}`);
    console.log(`    Actual:   ${r.actual}`);
    if (!r.passed) {
      console.log(`    Details:  ${JSON.stringify(r.details)}`);
    }
  });

  if (report.status !== 'ALL_PASSED') {
    process.exit(1);
  } else {
    console.log('\n🌟 ALL 20 PHASE 6 RESEARCH TEST CATEGORIES PASSED WITH 100% SUCCESS!');
    process.exit(0);
  }
}

main().catch(err => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
