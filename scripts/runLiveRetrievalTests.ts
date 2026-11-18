/**
 * Opt-in LIVE integration tests — NOT part of `npm run test:all` / `npm run verify`.
 *
 * Run explicitly with:  npm run test:live
 *
 * Hosts the assertion relocated out of the default master suite by P1.7
 * (2026-11-17): CASE_G, a live Gemini File Search retrieval against the
 * demo test fixture. The default suite must be deterministic and keyless;
 * this entry is the honest place for an environment-dependent live check.
 *
 * Behaviour:
 * - No GEMINI_API_KEY in the environment  -> prints an explicit SKIPPED line
 *   and exits 0. A skip is never reported as a pass.
 * - Key present                            -> runs the live retrieval and
 *   asserts RETRIEVAL_VERIFIED; exits 1 on any other state, printing the
 *   server's own verification state and error verbatim.
 */
import { runServerRetrievalTest } from '../src/lib/books/serverBookRegistry';

async function main(): Promise<void> {
  if (!process.env.GEMINI_API_KEY) {
    console.log(
      'SKIPPED  CASE_G Live Retrieval Query Verification — no GEMINI_API_KEY in the environment. ' +
        'Live retrieval integration is opt-in (npm run test:live with a configured key and File Search store); ' +
        'the default suite neither runs it nor counts it as passed.'
    );
    process.exit(0);
  }

  console.log('Running live retrieval integration test (CASE_G) against the demo test fixture...');
  const res = await runServerRetrievalTest('demo-test-fixture', 'What is Ohm law?');
  if (res.success && res.verificationState === 'RETRIEVAL_VERIFIED') {
    console.log(`PASS  CASE_G Live Retrieval Query Verification — state=${res.verificationState}`);
    process.exit(0);
  }
  console.log(
    `FAIL  CASE_G Live Retrieval Query Verification — state=${res.verificationState}` +
      (res.error ? `; error=${res.error}` : '')
  );
  process.exit(1);
}

main().catch((err) => {
  console.log(`FAIL  CASE_G Live Retrieval Query Verification — threw: ${(err as Error)?.message ?? String(err)}`);
  process.exit(1);
});
