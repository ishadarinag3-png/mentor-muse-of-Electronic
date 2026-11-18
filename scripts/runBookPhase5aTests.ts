// scripts/runBookPhase5aTests.ts
// FA-055: headless runner for the Phase 5a book-sync suite
// (src/lib/books/phase5aBookSyncTestSuite.ts).
//
// ENVIRONMENT LIMIT — RESOLVED (2026-11-17, Priority 1): four cases —
// P5A_07, P5A_08, P5A_11, P5A_13 — exercise the IndexedDB storage layer
// (ElectronicsBookPDFStore + eem_offline_db) and document discovery over
// stored PDFs. Node/jsdom provide no IndexedDB, so they used to be reported
// ENVIRONMENT-BLOCKED and this suite was excluded from `npm run test:all`.
// This runner now installs `fake-indexeddb` (pure-JS, dev-only dependency)
// before the suite loads, giving the cases a real in-memory IndexedDB to
// run against: all 15 cases now genuinely pass headlessly
// (verified 2026-11-17: 15/15, 0 blocked), and this suite is part of
// `npm run test:all`. The ENV_BLOCKED mechanism below is retained as a
// tripwire for any FUTURE environment limit, but it is intentionally empty:
// any failure in any case is unexpected and exits 1. An entry may be added
// here only with a written justification, and a blocked case is never
// reported as a pass.

process.env.EEM_UNIT_TEST = '1';

// FA-055 (P1, 2026-11-17): fake-indexeddb provides a real in-memory IndexedDB
// implementation (pure JS, dev-only) so this suite's IndexedDB cases can
// genuinely run headlessly. Imported HERE — only in this runner, before
// setupDom — because the shared setupDom is also used by the release-1 PDF
// suite, whose timing-sensitive cleanup tests must keep their original
// environment.
import 'fake-indexeddb/auto';
import './setupDom';
import { runPhase5aBookSyncTestSuite } from '../src/lib/books/phase5aBookSyncTestSuite';

const ENV_BLOCKED: Record<string, { reason: string; failureSignature: string }> = {};

async function main() {
  console.log('======================================================================');
  console.log(' BOOKS PHASE 5A — BOOK SYNC SUITE (headless, partial environment)');
  console.log('======================================================================\n');
  const report = await runPhase5aBookSyncTestSuite();

  let unexpectedFailures = 0;
  const blockedSeen: string[] = [];
  for (const r of report.results) {
    if (r.passed) {
      console.log(`✅ PASS             ${r.testId}: ${r.name}`);
    } else if (r.testId in ENV_BLOCKED && r.actual.includes(ENV_BLOCKED[r.testId].failureSignature)) {
      blockedSeen.push(r.testId);
      console.log(`⛔ ENVIRONMENT-BLOCKED  ${r.testId}: ${r.name}`);
      console.log(`       reason: ${ENV_BLOCKED[r.testId].reason}`);
      console.log(`       actual: ${r.actual}`);
    } else {
      unexpectedFailures++;
      console.log(`❌ FAIL             ${r.testId}: ${r.name}`);
      console.log(`       expected: ${r.expected}`);
      console.log(`       actual:   ${r.actual}`);
    }
  }

  const runnable = report.totalTests - blockedSeen.length;
  console.log(
    `\nPHASE 5A (headless): ${report.passed}/${runnable} runnable cases passed, ` +
      `${blockedSeen.length} environment-blocked, ${unexpectedFailures} unexpected failures`
  );
  if (unexpectedFailures > 0) {
    console.error('Phase 5a headless run has UNEXPECTED failures — see above.');
    process.exit(1);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal error in Phase 5a book test runner:', err);
  process.exit(1);
});
