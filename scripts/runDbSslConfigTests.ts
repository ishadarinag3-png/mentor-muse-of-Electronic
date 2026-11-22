// scripts/runDbSslConfigTests.ts
//
// DB-SSL-FIX proof suite (2026-11-22 — Risk R1 in
// DB-PROOF-RERUN-CHECKLIST.md: Neon refuses non-SSL connections, but the
// pg Pool in src/db/index.ts set no `ssl` option). Standalone — NOT
// wired into scripts/runAllTests.mjs; run with:
//   npx tsx scripts/runDbSslConfigTests.ts
//
// What it proves, at config level (no database exists yet, so no real
// connection is attempted anywhere in this suite — a pg Pool never
// connects until it is queried, and nothing here queries):
//   Part A — resolvePoolSsl: unset/empty/local hosts resolve to
//            `undefined` (no SSL), any non-local host (a Neon host, a
//            generic remote host) resolves to verified TLS.
//   Part B — buildPoolConfig: with SQL_HOST unset or local, the config
//            object has NO `ssl` key at all and is otherwise identical
//            to the pre-fix shape (the fallback path is untouched); with
//            a Neon host it gains exactly `ssl: { rejectUnauthorized:
//            true }` and every other field passes through unchanged.
//   Part C — a real pg Pool constructed from each config carries the
//            same resolution in its options (proves pg accepts the
//            object as-is; pools are ended without ever connecting).
//
// Honest limit: this proves the configuration the app WILL connect
// with. The live connection proof against real Neon is Step 2 of
// DB-PROOF-RERUN-CHECKLIST.md, after Knight provisions the database.

import { Pool } from 'pg';
import { buildPoolConfig, resolvePoolSsl } from '../src/db/index.ts';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}
function assertSslObject(value: unknown, label: string) {
  assert(
    typeof value === 'object' &&
      value !== null &&
      JSON.stringify(value) === JSON.stringify({ rejectUnauthorized: true }),
    label,
  );
}

const NEON_HOST = 'ep-example-123.ap-southeast-1.aws.neon.tech';

// ── Part A — resolvePoolSsl ──────────────────────────────────────────
assert(resolvePoolSsl(undefined) === undefined, 'A1: unset host → no SSL');
assert(resolvePoolSsl('') === undefined, 'A2: empty host → no SSL');
assert(resolvePoolSsl('localhost') === undefined, 'A3: localhost → no SSL');
assert(resolvePoolSsl('127.0.0.1') === undefined, 'A4: 127.0.0.1 → no SSL');
assert(resolvePoolSsl('::1') === undefined, 'A5: ::1 → no SSL');
assert(resolvePoolSsl('  localhost  ') === undefined, 'A6: padded localhost → no SSL');
assertSslObject(resolvePoolSsl(NEON_HOST), 'A7: Neon host → { rejectUnauthorized: true }');
assertSslObject(resolvePoolSsl('db.example.com'), 'A8: generic remote host → { rejectUnauthorized: true }');

// ── Part B — buildPoolConfig under each SQL_HOST case ────────────────
const ENV_KEYS = ['SQL_HOST', 'SQL_USER', 'SQL_PASSWORD', 'SQL_DB_NAME'] as const;
const savedEnv = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
function setEnv(host: string | undefined) {
  if (host === undefined) delete process.env.SQL_HOST;
  else process.env.SQL_HOST = host;
  process.env.SQL_USER = 'proof-user';
  process.env.SQL_PASSWORD = 'proof-password';
  process.env.SQL_DB_NAME = 'proof-db';
}
function restoreEnv() {
  for (const k of ENV_KEYS) {
    if (savedEnv[k] === undefined) delete process.env[k];
    else process.env[k] = savedEnv[k];
  }
}

try {
  setEnv(undefined);
  const unsetCfg = buildPoolConfig();
  assert(!('ssl' in unsetCfg), 'B1: SQL_HOST unset → config has no ssl key (fallback untouched)');
  assert(
    JSON.stringify(Object.keys(unsetCfg).sort()) ===
      JSON.stringify(['connectionTimeoutMillis', 'database', 'host', 'max', 'password', 'user']),
    'B2: SQL_HOST unset → config keys are exactly the pre-fix six',
  );
  assert(
    unsetCfg.host === undefined && unsetCfg.max === 10 && unsetCfg.connectionTimeoutMillis === 15000,
    'B3: SQL_HOST unset → host/max/timeout unchanged',
  );

  setEnv('localhost');
  const localCfg = buildPoolConfig();
  assert(!('ssl' in localCfg), 'B4: localhost → config has no ssl key (local dev untouched)');
  assert(localCfg.host === 'localhost', 'B5: localhost → host passes through');

  setEnv(NEON_HOST);
  const neonCfg = buildPoolConfig();
  assertSslObject(neonCfg.ssl, 'B6: Neon host → ssl is { rejectUnauthorized: true }');
  assert(
    neonCfg.host === NEON_HOST &&
      neonCfg.user === 'proof-user' &&
      neonCfg.password === 'proof-password' &&
      neonCfg.database === 'proof-db' &&
      neonCfg.max === 10 &&
      neonCfg.connectionTimeoutMillis === 15000,
    'B7: Neon host → every other field passes through unchanged',
  );

  // ── Part C — a real pg Pool carries the same resolution ────────────
  setEnv(NEON_HOST);
  const neonPool = new Pool(buildPoolConfig());
  assertSslObject(neonPool.options.ssl, 'C1: pg Pool options carry the verified-TLS ssl object');
  await neonPool.end();

  setEnv(undefined);
  const fallbackPool = new Pool(buildPoolConfig());
  assert(!fallbackPool.options.ssl, 'C2: pg Pool options have no ssl in fallback mode');
  await fallbackPool.end();
} finally {
  restoreEnv();
}

console.log(`\nDB-SSL config proof: ${passCount}/${passCount} checks passed.`);
