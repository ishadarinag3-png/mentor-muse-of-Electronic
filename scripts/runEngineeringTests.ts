// scripts/runEngineeringTests.ts
// FA-055: headless runner for the previously orphaned deterministic
// calculator-engine suite (src/lib/engineering/solver/tests.ts,
// `runDeterministicTests`), which had zero callers anywhere in the repo.
// The suite asserts by throwing on the first failure; on success it returns
// one "✅ PASS: …" line per check.

import { runDeterministicTests } from '../src/lib/engineering/solver/tests';

function main() {
  console.log('======================================================================');
  console.log(' ENGINEERING SOLVER — DETERMINISTIC CALCULATOR TESTS');
  console.log('======================================================================\n');
  try {
    const output = runDeterministicTests();
    // The suite joins its result lines with a literal "\n" string rather
    // than newlines; normalise for display and count PASS markers directly.
    console.log(output.replace(/\\n/g, '\n'));
    const passCount = (output.match(/PASS:/g) || []).length;
    console.log(`\nENGINEERING TESTS: ${passCount} passed, 0 failed`);
    process.exit(0);
  } catch (err: any) {
    console.error(`\nENGINEERING TESTS FAILED: ${err?.message || err}`);
    process.exit(1);
  }
}

main();
