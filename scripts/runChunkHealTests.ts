// scripts/runChunkHealTests.ts
//
// Chunk self-heal proof suite (Knight's phone report, 2026-11-22: the
// paid-course tab showed "Unable to load Paidcourse — 'text/html' is
// not a valid JavaScript MIME type" because his browser held the
// previous deploy's shell). Wired into scripts/runAllTests.mjs as the
// "chunk self-heal" suite.
//
// What it proves, in-process against fake storage (no browser: the
// reload itself is a one-line window.location.reload() in
// SectionErrorBoundary, driven entirely by the decisions proven here):
//   Part A — isChunkLoadError classifies the stale-shell error family
//            (incl. Knight's exact message) and rejects ordinary app
//            errors, so render bugs never trigger a reload.
//   Part B — decideChunkRecovery is loop-safe: first failure reloads,
//            a second failure inside the window shows the error
//            screen, and after the window a later deploy may heal.
//   Part C — attemptChunkSelfHeal end-to-end over fake storage:
//            stamps on heal, refuses inside the window, ignores
//            non-chunk errors without stamping.
//   Part D — withChunkHeal: a successful chunk load CLEARS the guard
//            (so a later deploy can heal again); a failed load
//            propagates the error and leaves the guard untouched.
//
// Honest limit: no headless browser drives a real stale-shell reload
// here — the smoke suite cannot manufacture a previous deploy. The
// browser-side wiring is three lines (boundary → attemptChunkSelfHeal
// → location.reload) and the decision logic behind it is what this
// suite pins down.

import {
  CHUNK_RELOAD_GUARD_KEY,
  CHUNK_RELOAD_WINDOW_MS,
  isChunkLoadError,
  decideChunkRecovery,
  attemptChunkSelfHeal,
  clearChunkReloadGuard,
  readChunkReloadStamp,
  withChunkHeal,
  type KeyValueStorage,
} from '../src/lib/chunkReloadGuard';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

function fakeStorage(): KeyValueStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => (map.has(k) ? (map.get(k) as string) : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

async function main() {
  // ---- Part A: classification -------------------------------------------
  const knightError = new Error("'text/html' is not a valid JavaScript MIME type.");
  assert(isChunkLoadError(knightError), "A1: Knight's exact MIME-type error is a chunk error");
  assert(
    isChunkLoadError(new Error('Failed to fetch dynamically imported module: https://x/assets/PaidCourseSection-abc.js')),
    'A2: Chrome dynamic-import fetch failure is a chunk error'
  );
  assert(
    isChunkLoadError(new Error('error loading dynamically imported module')),
    'A3: Firefox dynamic-import failure is a chunk error'
  );
  assert(
    isChunkLoadError(new Error('Importing a module script failed.')),
    'A4: Safari module-script failure is a chunk error'
  );
  assert(isChunkLoadError(new Error('Loading chunk 812 failed.')), 'A5: "Loading chunk" failure is a chunk error');
  const named = new Error('whatever');
  named.name = 'ChunkLoadError';
  assert(isChunkLoadError(named), 'A6: ChunkLoadError name is a chunk error');
  assert(
    isChunkLoadError(new Error('Loading module from "https://x/a.js" was blocked because of a disallowed MIME type ("text/html").')),
    'A7: Firefox disallowed-MIME block is a chunk error'
  );
  assert(!isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'map')")), 'A8: ordinary TypeError is NOT a chunk error');
  assert(!isChunkLoadError(new Error('Something went wrong while rendering')), 'A9: generic render error is NOT a chunk error');
  assert(!isChunkLoadError(null) && !isChunkLoadError(undefined) && !isChunkLoadError('a string'), 'A10: null/undefined/string are NOT chunk errors');
  assert(!isChunkLoadError({ message: 42 }), 'A11: non-string message is NOT a chunk error');

  // ---- Part B: the loop-safety decision ---------------------------------
  const W = CHUNK_RELOAD_WINDOW_MS;
  assert(decideChunkRecovery(null, 1_000_000) === 'reload', 'B1: no prior reload → reload');
  assert(decideChunkRecovery(1_000_000, 1_000_000 + 1_000) === 'show-error', 'B2: failure 1s after a heal reload → show error (no loop)');
  assert(decideChunkRecovery(1_000_000, 1_000_000 + W - 1) === 'show-error', 'B3: failure just inside the window → show error');
  assert(decideChunkRecovery(1_000_000, 1_000_000 + W) === 'reload', 'B4: failure at the window edge → reload allowed again');
  assert(decideChunkRecovery(1_000_000, 1_000_000 + W + 60_000) === 'reload', 'B5: failure long after the window → reload (later deploy heals)');
  assert(decideChunkRecovery(Number.NaN, 1_000_000) === 'reload', 'B6: corrupt stamp is treated as no stamp');

  // ---- Part C: attemptChunkSelfHeal over fake storage --------------------
  const store = fakeStorage();
  const t0 = 5_000_000;
  assert(attemptChunkSelfHeal(knightError, t0, store) === true, 'C1: first chunk failure heals (reload)');
  assert(readChunkReloadStamp(store) === t0, 'C2: the heal attempt is stamped');
  assert(store.map.get(CHUNK_RELOAD_GUARD_KEY) === String(t0), 'C3: stamp lives under the guard key');
  assert(attemptChunkSelfHeal(knightError, t0 + 5_000, store) === false, 'C4: second failure inside window does NOT heal again');
  assert(readChunkReloadStamp(store) === t0, 'C5: refused attempt does not move the stamp');
  assert(attemptChunkSelfHeal(knightError, t0 + W + 1, store) === true, 'C6: failure after the window heals again');
  const store2 = fakeStorage();
  assert(attemptChunkSelfHeal(new TypeError('boom'), t0, store2) === false, 'C7: non-chunk error never heals');
  assert(readChunkReloadStamp(store2) === null, 'C8: non-chunk error leaves no stamp');

  // ---- Part D: withChunkHeal success clears / failure preserves ----------
  // withChunkHeal uses the module's default storage (sessionStorage in
  // the browser, the memory fallback under Node), so Part D stamps and
  // reads that same default storage to prove the clear really happens.
  assert(attemptChunkSelfHeal(knightError, t0) === true, 'D1: precondition — heal stamps the default storage');
  assert(readChunkReloadStamp() === t0, 'D2: default-storage stamp is readable');
  const healed = withChunkHeal(() => Promise.resolve({ default: 'ok' }));
  const mod = await healed();
  assert((mod as { default: string }).default === 'ok', 'D3: wrapped factory resolves with the module');
  assert(readChunkReloadStamp() === null, 'D4: successful chunk load CLEARS the guard (later deploy can heal again)');
  const failing = withChunkHeal(() => Promise.reject(knightError));
  let caught: unknown = null;
  try {
    await failing();
  } catch (e) {
    caught = e;
  }
  assert(caught === knightError, 'D5: failed chunk load propagates the original error to the boundary');
  const store3 = fakeStorage();
  attemptChunkSelfHeal(knightError, t0, store3);
  clearChunkReloadGuard(store3);
  assert(readChunkReloadStamp(store3) === null, 'D6: clearChunkReloadGuard removes the stamp');

  console.log(`\nrunChunkHealTests: ${passCount} passed, 0 failed`);
}

main().catch((err) => {
  console.error(`\n❌ runChunkHealTests FAILED: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
