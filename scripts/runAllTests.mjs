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
 *   8. book phase 5a scripts/runBookPhase5aTests.ts    (FA-055, wired here
 *      2026-11-17 by P1: the four IndexedDB cases now genuinely run headlessly
 *      against fake-indexeddb — a pure-JS dev-only shim wired in
 *      scripts/setupDom.ts — so the historical exclusion reason is gone and
 *      all 15 cases are real gate checks; see that runner's header)
 *   9. release-1 PDF scripts/runRelease1PdfTests.ts   (FA-055, fixture fixed)
 *  10. verifyRelease scripts/verifyRelease2_1Final.ts (needs dist/; the PDF
 *      suite builds it if missing, and `npm run test:smoke` also builds)
 *  11. paid entitlements scripts/runPaidEntitlementsTests.ts (Paid Course
 *      Phase T1: entitlement store/grant seam, real-server HTTP proofs —
 *      unentitled 403 / entitled 200 / admin grant path — and the grep
 *      proof that the fixture paid body is absent from dist/. Runs last
 *      because it needs the built dist/ + dist-server/.)
 *  12. chunk self-heal scripts/runChunkHealTests.ts (2026-11-22: the
 *      stale-shell reload guard — classification of the MIME/dynamic-
 *      import error family, the one-reload-per-window loop-safety rule,
 *      and withChunkHeal's clear-on-success. Pure logic, no dist/ need;
 *      appended at the end, all existing suites untouched.)
 *  13. certificate core scripts/runCertificateCoreTests.ts (Paid Course
 *      Phase T3 wiring, 2026-11-22: the completion store, the eligibility
 *      rule — all lessons + a capstone + a recorded mock pass — verify-ID
 *      issuance and the certificate PDF, proven in-process against the
 *      JSON backends. The HTTP surface of the same machinery is proven
 *      by the paid-entitlements suite's Part G. Appended at the end,
 *      all existing suites untouched.)
 *  14. book uploads security scripts/runBookUploadSecurityTests.ts
 *      (REM-002/003/004, 2026-11-25: private per-user upload storage —
 *      anonymous refusals, cross-user isolation, same-name collision,
 *      PDF integrity, per-user quota, static-exposure removal, admin
 *      bypass and legacy public/books migration. Appended at the end,
 *      all existing suites untouched.)
 *  15. db migrations scripts/runDbMigrationTests.ts (REM-011: the
 *      migration runner provisions a throwaway Postgres database, the
 *      migrated shape matches src/db/schema.ts, a second run is
 *      idempotent, and the paid/users stores round-trip against the
 *      migrated DB. Self-skips with exit 0 when no test Postgres is
 *      configured (MIGRATION_TEST_SQL_HOST unset), so the default gate
 *      stays green on machines without Postgres. Appended at the end,
 *      all existing suites untouched.)
 *  16. calculator dimensions scripts/runCalculatorDimensionTests.ts
 *      (REM-006/REM-017, 2026-12-01: the calculator engine's
 *      dimensional validation is real — an exhaustive dispatch sweep
 *      proves every formula accepts correct-dimension inputs with an
 *      earned valid: true and rejects any single wrong-dimension
 *      unit — and both unit parsers throw on unknown units instead
 *      of silently normalising to ×1, with table-driven proof that
 *      every legitimate unit converts identically. Appended at the
 *      end, all existing suites untouched.)
 *  17. adapter warnings scripts/runAdapterWarningTests.ts
 *      (REM-008/REM-021, 2026-12-02: the engineering adapter now
 *      forwards the MNA solver's safetyNotices and conditional
 *      status notes instead of dropping them, and both the engine
 *      and the adapter report validation.complete — false whenever
 *      an element was excluded from the solve — with clean-circuit
 *      results pinned byte-identical to the pre-fix baselines.
 *      Appended at the end, all existing suites untouched.)
 *  18. link integrity scripts/runLinkIntegrityTests.ts
 *      (REM-009, 2026-12-03: every lesson->calculator link in the
 *      content (curriculum, component-library chapters, syllabus)
 *      resolves to a registered formula with an engine binding;
 *      the audit's 7 hand-verified links and the 23 newly
 *      registered formulas are pinned against the lessons' own
 *      worked examples, and the "formula not available" UI state
 *      is pinned so a dead link can never silently fall back to
 *      Ohm's law again. Appended at the end, all existing suites
 *      untouched.)
 *  19. study state sync scripts/runStudyStateSyncTests.ts
 *      (REM-013/027/024, 2026-12-03: the Fix 9 sync cluster — pure
 *      merge/diff of study state, per-user storage scoping and legacy
 *      adoption, the server store against a real throwaway Postgres
 *      (self-skips when no test Postgres is configured), the sync
 *      client with stubbed deps, and backup compatibility for scoped
 *      keys. Appended at the end, all existing suites untouched.)
 *  20. smaller items scripts/runSmallerItemsTests.ts
 *      (REM-012/020/022/023 + fromSIValue, 2026-12-03: MNA branch
 *      records keyed by id when a component name is duplicated —
 *      unique-name circuits pinned byte-identical; fromSIValue throws
 *      on unknown units instead of a silent ×1, with every
 *      alias-resolved conversion pinned to value/multiplier; the five
 *      paid stores recover from a transient first-use DDL failure
 *      (fail-first-then-succeed against a throwaway Postgres,
 *      self-skips without Postgres binaries); /api/health gains the
 *      additive database readiness field in all three DB states; and
 *      the backup/restore scripts round-trip the JSON stores and
 *      uploads byte-identically. Appended at the end, all existing
 *      suites untouched.)
 *  21. payments core scripts/runPaymentsCoreTests.ts
 *      (Paid Course Phase T2 core, built 2026-11-22 as a standalone
 *      suite and registered here by the T2 wiring stage, 2026-12-04:
 *      the sale store state machine, webhook signature verification,
 *      order creation through the injected HTTP seam, and the webhook
 *      state machine — grant only the buyer, duplicates are no-ops,
 *      refunds revoke — all in-process against throwaway JSON stores,
 *      no network. Appended at the end, all existing suites untouched.)
 *  22. payment wiring scripts/runPaymentWiringTests.ts
 *      (Paid Course Phase T2 wiring, 2026-12-04: the checkout,
 *      checkout-verify, payments-status and Razorpay webhook ROUTES
 *      against the real server with the Orders API replaced by a local
 *      stub — full grant/duplicate/refund flow, tampered signatures
 *      refused with zero state change, the unconfigured server's
 *      honest 503s, and the same flow against a throwaway Postgres
 *      (self-skips without PG binaries). Appended at the end, all
 *      existing suites untouched.)
 *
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
  { name: 'book phase 5a sync (FA-055)', cmd: tsx, args: ['scripts/runBookPhase5aTests.ts'] },
  { name: 'release-1 PDF (FA-055)', cmd: tsx, args: ['scripts/runRelease1PdfTests.ts'] },
  { name: 'verifyRelease', cmd: tsx, args: ['scripts/verifyRelease2_1Final.ts'] },
  { name: 'paid entitlements (T1)', cmd: tsx, args: ['scripts/runPaidEntitlementsTests.ts'] },
  { name: 'chunk self-heal (2026-11-22)', cmd: tsx, args: ['scripts/runChunkHealTests.ts'] },
  { name: 'certificate core (T3)', cmd: tsx, args: ['scripts/runCertificateCoreTests.ts'] },
  { name: 'book uploads security (REM-002/003/004)', cmd: tsx, args: ['scripts/runBookUploadSecurityTests.ts'] },
  { name: 'db migrations (REM-011, self-skips without a test Postgres)', cmd: tsx, args: ['scripts/runDbMigrationTests.ts'] },
  { name: 'calculator dimensions (REM-006/REM-017)', cmd: tsx, args: ['scripts/runCalculatorDimensionTests.ts'] },
  { name: 'adapter warnings (REM-008/REM-021)', cmd: tsx, args: ['scripts/runAdapterWarningTests.ts'] },
  { name: 'link integrity (REM-009)', cmd: tsx, args: ['scripts/runLinkIntegrityTests.ts'] },
  { name: 'study state sync (REM-013/027/024, self-skips Part C without a test Postgres)', cmd: tsx, args: ['scripts/runStudyStateSyncTests.ts'] },
  { name: 'smaller items (REM-012/020/022/023 + fromSIValue, Postgres parts self-skip without Postgres binaries)', cmd: tsx, args: ['scripts/runSmallerItemsTests.ts'] },
  { name: 'payments core (T2)', cmd: tsx, args: ['scripts/runPaymentsCoreTests.ts'] },
  { name: 'payment wiring (T2, Postgres part self-skips without Postgres binaries)', cmd: tsx, args: ['scripts/runPaymentWiringTests.ts'] },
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
