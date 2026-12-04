// scripts/runSmallerItemsTests.ts
//
// Smaller register items bundle (REM-012, REM-020, REM-022, REM-023 +
// the fromSIValue fall-through flagged by Fix 6) — regression suite.
//
//   Part A (in-process) — REM-020: MNA branch records no longer lose a
//     branch when two components share a name (duplicate names key by
//     component id; unique-name circuits are byte-identical to the
//     pre-fix corpus pinned below). fromSIValue: every alias-resolved
//     conversion is exactly value/multiplier (the pre-fix formula),
//     prefix targets convert like toSIValue, unknown units/dimensions
//     throw instead of silently returning the SI value (×1).
//   Part B (child processes) — REM-023 helper: checkDatabaseReadiness
//     reports not-configured (no SQL_HOST) and unreachable (dead port).
//   Part C (throwaway Postgres; self-skips when no Postgres binaries
//     are found) — REM-022: all five paid stores reject their first
//     call with the DB down and SUCCEED on the next call in the same
//     process once the DB is up (the cached rejected ensureReady
//     promise no longer poisons them); REM-023 reachable state;
//     REM-012 Postgres backup/restore round-trip.
//   Part D (real server boots) — REM-023 HTTP: /api/health keeps its
//     exact pre-fix key set plus the one additive `database` field, in
//     all three DB states, and stays 200/'ok' throughout.
//   Part E — REM-012 file round-trip: backup → corrupt/delete live
//     files → restore → sha256-identical; a tampered backup aborts
//     without touching live files.
//
// Postgres parts follow the house pattern (suites 15/19): they run
// when Postgres binaries are available (SMALLER_ITEMS_PG_BIN, a
// /usr/lib/postgresql/*/bin scan, or PATH) and self-skip with a loud
// SKIPPED line otherwise — the default gate stays green either way,
// and the skip is visible, never silent.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn, execFileSync, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { solveCircuitMNA } from '../src/lib/workbench/solvers/mnaEngine.ts';
import { CIRCUIT_PRESETS } from '../src/lib/workbench/circuitsData.ts';
import { solveMNA_DC } from '../src/lib/engineering/solver/mnaDC.ts';
import type { Circuit } from '../src/lib/engineering/core/types.ts';
import {
  fromSIValue,
  toSIValue,
  DIMENSION_UNITS,
} from '../src/lib/workbench/units/unitEngine.ts';
import type { UnitDimension } from '../src/lib/workbench/types/index.ts';

const projectRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');

let passCount = 0;
let failCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function fail(label: string, detail?: unknown) {
  failCount += 1;
  console.log(`❌ FAIL: ${label}${detail !== undefined ? ` — ${detail instanceof Error ? detail.message : String(detail)}` : ''}`);
}
function assert(cond: unknown, label: string, detail?: unknown) {
  if (cond) pass(label);
  else fail(label, detail);
}
function approx(a: number, b: number, tol: number): boolean {
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

// ---------------------------------------------------------------------------
// Part A — REM-020 (MNA keying) + fromSIValue
// ---------------------------------------------------------------------------

function partA() {
  console.log('\n--- Part A: REM-020 MNA branch keying + fromSIValue ---');

  // A1: the audit's exact REM-020 reproduction — 10 V + two resistors
  // with different ids but the same name 'R1' (100 Ω → 0.1 A / 1 W;
  // 50 Ω → 0.2 A / 2 W). Before the fix the records were
  // {"Vs":0.3,"R1":0.2} / {"Vs":-3,"R1":2}: the 100 Ω branch vanished.
  const dup = solveCircuitMNA({
    groundNode: '0',
    components: [
      { id: 'Vs', name: 'Vs', type: 'VOLTAGE_SOURCE', nodeA: 'n1', nodeB: '0', value: 10, unit: 'V' },
      { id: 'Ra', name: 'R1', type: 'RESISTOR', nodeA: 'n1', nodeB: '0', value: 100, unit: 'Ω' },
      { id: 'Rb', name: 'R1', type: 'RESISTOR', nodeA: 'n1', nodeB: '0', value: 50, unit: 'Ω' },
    ],
  });
  assert(
    JSON.stringify(Object.keys(dup.branchCurrents).sort()) === JSON.stringify(['Ra', 'Rb', 'Vs']),
    'A1a: duplicate-name circuit reports BOTH resistor branches (keyed by id)',
    JSON.stringify(dup.branchCurrents),
  );
  assert(
    approx(dup.branchCurrents['Ra'], 0.1, 1e-12) && approx(dup.branchCurrents['Rb'], 0.2, 1e-12),
    'A1b: duplicate branches carry the correct currents (0.1 A and 0.2 A)',
    JSON.stringify(dup.branchCurrents),
  );
  assert(
    approx(dup.powerDissipation['Ra'], 1, 1e-12) && approx(dup.powerDissipation['Rb'], 2, 1e-12) &&
      approx(dup.powerDissipation['Vs'], -3, 1e-12),
    'A1c: duplicate branches carry the correct powers (1 W and 2 W, source -3 W)',
    JSON.stringify(dup.powerDissipation),
  );
  assert(
    dup.statusNotes.some((n) => n.startsWith('Duplicate Component Names:')),
    'A1d: the re-keying is disclosed in the status notes',
  );

  // A2: duplicate names on voltage sources.
  const dupSrc = solveCircuitMNA({
    groundNode: '0',
    components: [
      { id: 'Va', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'n1', nodeB: '0', value: 10, unit: 'V' },
      { id: 'Vb', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'n2', nodeB: '0', value: 5, unit: 'V' },
      { id: 'Rload', name: 'RL', type: 'RESISTOR', nodeA: 'n1', nodeB: 'n2', value: 100, unit: 'Ω' },
    ],
  });
  assert(
    JSON.stringify(Object.keys(dupSrc.branchCurrents).sort()) === JSON.stringify(['RL', 'Va', 'Vb']) &&
      approx(dupSrc.branchCurrents['Va'], 0.05, 1e-12) &&
      approx(dupSrc.branchCurrents['Vb'], -0.05, 1e-12) &&
      approx(dupSrc.branchCurrents['RL'], 0.05, 1e-12),
    'A2: duplicate-name voltage sources both report (Va +0.05 A delivered, Vb -0.05 A absorbing)',
    JSON.stringify(dupSrc.branchCurrents),
  );

  // A3: unique-name circuits are byte-identical to the pre-fix corpus
  // (captured from the pre-fix engine, 2026-12-03 — node voltages,
  // branch currents and power, whole-record JSON).
  const pins: Array<[string, unknown, string]> = [
    [
      'divider (id === name)',
      solveCircuitMNA({
        groundNode: '0',
        components: [
          { id: 'V1', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'n_in', nodeB: '0', value: 12, unit: 'V' },
          { id: 'R1', name: 'R1', type: 'RESISTOR', nodeA: 'n_in', nodeB: 'n_out', value: 1000, unit: 'Ω' },
          { id: 'R2', name: 'R2', type: 'RESISTOR', nodeA: 'n_out', nodeB: '0', value: 2000, unit: 'Ω' },
        ],
      }),
      '{"nodeVoltages":{"0":0,"n_in":12,"n_out":8},"branchCurrents":{"V1":0.004,"R1":0.004,"R2":0.004},"powerDissipation":{"V1":-0.048,"R1":0.016,"R2":0.032}}',
    ],
    [
      'current-source parallel',
      solveCircuitMNA({
        groundNode: '0',
        components: [
          { id: 'I1', name: 'I1', type: 'CURRENT_SOURCE', nodeA: '0', nodeB: 'n1', value: 0.01, unit: 'A' },
          { id: 'R1', name: 'R1', type: 'RESISTOR', nodeA: 'n1', nodeB: '0', value: 1000, unit: 'Ω' },
          { id: 'R2', name: 'R2', type: 'RESISTOR', nodeA: 'n1', nodeB: '0', value: 1000, unit: 'Ω' },
        ],
      }),
      '{"nodeVoltages":{"0":0,"n1":5},"branchCurrents":{"I1":0.01,"R1":0.005,"R2":0.005},"powerDissipation":{"I1":-0.05,"R1":0.025,"R2":0.025}}',
    ],
    [
      '30 TΩ divider',
      solveCircuitMNA({
        groundNode: '0',
        components: [
          { id: 'V1', name: 'V1', type: 'VOLTAGE_SOURCE', nodeA: 'N1', nodeB: '0', value: 10, unit: 'V' },
          { id: 'R1', name: 'R1', type: 'RESISTOR', nodeA: 'N1', nodeB: 'N2', value: 30e12, unit: 'Ω' },
          { id: 'R2', name: 'R2', type: 'RESISTOR', nodeA: 'N2', nodeB: '0', value: 30e12, unit: 'Ω' },
        ],
      }),
      '{"nodeVoltages":{"0":0,"N1":10,"N2":5},"branchCurrents":{"V1":1.6666666666666667e-13,"R1":1.6666666666666667e-13,"R2":1.6666666666666667e-13},"powerDissipation":{"V1":-1.6666666666666668e-12,"R1":8.333333333333334e-13,"R2":8.333333333333334e-13}}',
    ],
  ];
  for (const [label, res, expected] of pins) {
    const r = res as { nodeVoltages: unknown; branchCurrents: unknown; powerDissipation: unknown };
    const actual = JSON.stringify({
      nodeVoltages: r.nodeVoltages,
      branchCurrents: r.branchCurrents,
      powerDissipation: r.powerDissipation,
    });
    assert(actual === expected, `A3: unique-name circuit byte-identical to pre-fix — ${label}`, actual);
  }
  const bridge = CIRCUIT_PRESETS.find((p) => p.id === 'mna-wheatstone-bridge');
  assert(!!bridge, 'A3: Wheatstone bridge preset present');
  if (bridge) {
    const res = bridge.solveCircuit({}, {});
    // Exact-double comparison per key (with key order), against the
    // pre-fix corpus values. (A serialized-string pin would be
    // fragile here: the corpus was captured via Python, whose float
    // formatting differs from JS JSON.stringify for two of these
    // doubles — e-notation vs decimal — while the doubles themselves
    // are identical. === on each double is the exact check.)
    const expectedBridge: Record<string, Record<string, number>> = {
      nodeVoltages: { GND: 0, N_TOP: 10, N_LEFT: 5.016447368421052, N_RIGHT: 5.032894736842105 },
      branchCurrents: { Vs: 0.009950657894736845, R1: 0.004983552631578948, R2: 0.005016447368421053, R3: 0.004967105263157895, R4: 0.004934210526315789, Rg: -3.28947368421062e-05 },
      powerDissipation: { Vs: -0.09950657894736845, R1: 0.024835796831717456, R2: 0.025164744200138502, R3: 0.02467213469529086, R4: 0.02483336218836565, Rg: 5.410318559557094e-07 },
    };
    const actualBridge: Record<string, Record<string, number>> = {
      nodeVoltages: res.nodeVoltages,
      branchCurrents: res.branchCurrents,
      powerDissipation: res.powerDissipation,
    };
    let bridgeExact = true;
    for (const section of Object.keys(expectedBridge)) {
      const exp = expectedBridge[section];
      const act = actualBridge[section] ?? {};
      if (JSON.stringify(Object.keys(act)) !== JSON.stringify(Object.keys(exp))) bridgeExact = false;
      for (const k of Object.keys(exp)) {
        if (act[k] !== exp[k]) bridgeExact = false;
      }
    }
    assert(
      bridgeExact,
      'A3: Wheatstone preset (id !== name construction) identical to pre-fix — every double exactly equal',
      JSON.stringify(actualBridge),
    );
  }

  // A4: the engineering adapter (name = id by construction) is
  // byte-identical on its clean-circuit baseline.
  const cleanCircuit: Circuit = {
    nodes: ['GND', 'N1', 'N2'],
    components: [
      { id: 'VS', type: 'VOLTAGE_SOURCE', nodes: ['N1', 'GND'], value: 10, unit: 'V' },
      { id: 'R1', type: 'RESISTOR', nodes: ['N1', 'N2'], value: 100, unit: 'Ω' },
      { id: 'R2', type: 'RESISTOR', nodes: ['N2', 'GND'], value: 100, unit: 'Ω' },
    ],
  };
  const adClean = solveMNA_DC(cleanCircuit);
  assert(
    JSON.stringify(adClean.branchCurrents) === JSON.stringify({ I_VS: -0.05, I_R1: 0.05, I_R2: 0.05 }) &&
      JSON.stringify(adClean.powerDissipation) === JSON.stringify({ P_VS: -0.5, P_R1: 0.25, P_R2: 0.25 }),
    'A4: engineering adapter clean-circuit records identical to the pre-fix baseline',
    JSON.stringify(adClean.branchCurrents),
  );

  // A5: fromSIValue — alias sweep. The pre-fix code returned
  // siValue / multiplier for every alias hit; pin exactly that for all
  // dimensions × aliases × probe values (byte-identity going forward;
  // the one-time before/after corpus diff is in the bundle report).
  const probeValues = [0, 1, -2.5, 1234.5, 1e-6];
  let aliasChecked = 0;
  let aliasMismatch = 0;
  let roundTripBad = 0;
  for (const [dim, def] of Object.entries(DIMENSION_UNITS)) {
    for (const [alias, mult] of Object.entries(def.aliases)) {
      for (const v of probeValues) {
        aliasChecked += 1;
        if (fromSIValue(v, alias, dim as UnitDimension) !== v / mult) aliasMismatch += 1;
        if (v !== 0) {
          const rt = fromSIValue(toSIValue(v, alias, dim as UnitDimension), alias, dim as UnitDimension);
          if (!approx(rt, v, 1e-12)) roundTripBad += 1;
        }
      }
    }
  }
  assert(aliasMismatch === 0, `A5a: all ${aliasChecked} alias-resolved fromSIValue conversions equal value/multiplier exactly (${aliasMismatch} mismatches)`);
  assert(roundTripBad === 0, `A5b: toSIValue→fromSIValue round-trips for every alias (${roundTripBad} failures)`);

  // A6: prefix targets (silently ×1 before the fix) now convert with
  // exactly toSIValue's prefix rule; the alias control is unchanged.
  const prefixCases: Array<[number, string, UnitDimension, number]> = [
    [5e9, 'GV', 'VOLTAGE', 5],
    [2500, 'kR', 'RESISTANCE', 2.5],
    [900, 'TΩ', 'RESISTANCE', 9e-10],
    [3e6, 'GHz', 'FREQUENCY', 0.003],
    [7, 'mmin', 'TIME', 7000],
  ];
  for (const [v, unit, dim, expected] of prefixCases) {
    const actual = fromSIValue(v, unit, dim);
    assert(actual === expected, `A6: fromSIValue(${v}, '${unit}', ${dim}) === ${expected}`, actual);
  }

  // A7: unknown units / wrong-dimension units / unknown dimension
  // throw (they silently returned the SI value before the fix).
  const throwCases: Array<[number, string, string, RegExp]> = [
    [5, 'furlong', 'RESISTANCE', /Unknown unit 'furlong' for dimension RESISTANCE/],
    [5, 'kV', 'RESISTANCE', /Unknown unit 'kV' for dimension RESISTANCE/],
    [5, 'zork', 'VOLTAGE', /Unknown unit 'zork' for dimension VOLTAGE/],
    [5, 'V', 'BOGUS_DIMENSION', /Unknown dimension 'BOGUS_DIMENSION'/],
  ];
  for (const [v, unit, dim, pattern] of throwCases) {
    let message = '';
    try {
      fromSIValue(v, unit, dim as UnitDimension);
    } catch (e) {
      message = e instanceof Error ? e.message : String(e);
    }
    assert(pattern.test(message), `A7: fromSIValue(${v}, '${unit}', ${dim}) throws the honest error`, message || '(no throw)');
  }
  assert(Number.isNaN(fromSIValue(NaN, 'V', 'VOLTAGE')), 'A7: NaN input still returns NaN (pre-fix behaviour)');
}

// ---------------------------------------------------------------------------
// Child-process helpers
// ---------------------------------------------------------------------------

function runChild(
  scriptPath: string,
  env: Record<string, string>,
  timeoutMs: number,
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(tsx, [scriptPath], {
      cwd: projectRoot,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    child.stdout?.on('data', (d) => (stdout += d));
    child.stderr?.on('data', (d) => (stderr += d));
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    child.on('exit', (code) => {
      clearTimeout(timer);
      resolve({ code, stdout, stderr });
    });
  });
}

const READINESS_CHILD = `
import { checkDatabaseReadiness, isDatabaseConfigured } from '__ROOT__/src/db/index.ts';
async function main() {
  const r = await checkDatabaseReadiness();
  console.log(JSON.stringify({ configured: isDatabaseConfigured(), ...r }));
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
`;

async function readinessViaChild(env: Record<string, string>): Promise<{ configured: boolean; status: string }> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-readiness-'));
  const file = path.join(dir, 'child.ts');
  fs.writeFileSync(file, READINESS_CHILD.replaceAll('__ROOT__', projectRoot));
  try {
    const { code, stdout, stderr } = await runChild(file, env, 60_000);
    if (code !== 0) throw new Error(`readiness child exited ${code}: ${stderr.slice(-300)}`);
    return JSON.parse(stdout.trim().split('\n').pop()!);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------
// Part B — REM-023 helper states that need no Postgres
// ---------------------------------------------------------------------------

async function partB() {
  console.log('\n--- Part B: REM-023 readiness helper (no Postgres) ---');
  const scrub = { SQL_HOST: '', SQL_USER: '', SQL_PASSWORD: '', SQL_DB_NAME: '', PGPORT: '' };
  const notConfigured = await readinessViaChild({ ...scrub });
  assert(
    notConfigured.configured === false && notConfigured.status === 'not-configured',
    'B1: no SQL_HOST → { configured: false, status: not-configured }',
    JSON.stringify(notConfigured),
  );
  const unreachable = await readinessViaChild({
    ...scrub,
    SQL_HOST: '127.0.0.1',
    PGPORT: '54999',
    SQL_USER: 'postgres',
    SQL_DB_NAME: 'postgres',
  });
  assert(
    unreachable.configured === true && unreachable.status === 'unreachable',
    'B2: SQL_HOST set, dead port → { configured: true, status: unreachable }',
    JSON.stringify(unreachable),
  );
}

// ---------------------------------------------------------------------------
// Part D — REM-023 HTTP boots
// ---------------------------------------------------------------------------

async function bootServer(
  port: number,
  env: Record<string, string>,
): Promise<{ body: Record<string, unknown>; status: number }> {
  const child: ChildProcess = spawn(tsx, [path.join(projectRoot, 'server.ts')], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(port),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
      PGPORT: '',
      ...env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let log = '';
  child.stdout?.on('data', (d) => (log += d));
  child.stderr?.on('data', (d) => (log += d));
  const deadline = Date.now() + 120_000;
  try {
    for (;;) {
      if (Date.now() > deadline) throw new Error(`server on ${port} never became healthy; log tail: ${log.slice(-500)}`);
      try {
        const res = await fetch(`http://127.0.0.1:${port}/api/health`);
        if (res.status === 200) {
          return { body: (await res.json()) as Record<string, unknown>, status: res.status };
        }
      } catch {
        /* not up yet */
      }
      await new Promise((r) => setTimeout(r, 500));
    }
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 400));
    child.kill('SIGKILL');
  }
}

const PRE_FIX_HEALTH_KEYS = ['activeProvider', 'configuredExternalProviders', 'hasGeminiKey', 'providers', 'status', 'timestamp'];

function assertHealthShape(label: string, body: Record<string, unknown>, expectedDb: { configured: boolean; status: string }) {
  const keys = Object.keys(body).sort();
  const expectedKeys = [...PRE_FIX_HEALTH_KEYS, 'database'].sort();
  assert(
    JSON.stringify(keys) === JSON.stringify(expectedKeys),
    `${label}: health key set is exactly the pre-fix keys + additive 'database'`,
    JSON.stringify(keys),
  );
  assert(body.status === 'ok', `${label}: app status stays 'ok'`, String(body.status));
  assert(
    JSON.stringify(body.database) === JSON.stringify(expectedDb),
    `${label}: database field is ${JSON.stringify(expectedDb)}`,
    JSON.stringify(body.database),
  );
}

async function partDNoPg() {
  console.log('\n--- Part D: REM-023 /api/health HTTP shape (no-DB and dead-DB boots) ---');
  const a = await bootServer(3261, {});
  assert(a.status === 200, 'D1: no-DB boot answers /api/health 200');
  assertHealthShape('D1', a.body, { configured: false, status: 'not-configured' });
  const c = await bootServer(3262, { SQL_HOST: '127.0.0.1', PGPORT: '54999', SQL_USER: 'postgres', SQL_DB_NAME: 'postgres' });
  assert(c.status === 200, 'D3: dead-DB boot still answers /api/health 200 (health check must not fail)');
  assertHealthShape('D3', c.body, { configured: true, status: 'unreachable' });
}

// ---------------------------------------------------------------------------
// Part E — REM-012 file backup/restore round-trip (no Postgres)
// ---------------------------------------------------------------------------

const STORE_ENVS = ['ENTITLEMENTS_STORE_PATH', 'COMPLETION_STORE_PATH', 'CERTIFICATES_STORE_PATH', 'SALES_STORE_PATH', 'MOCK_ATTEMPTS_STORE_PATH'];
const STORE_NAMES = ['entitlements.json', 'completion.json', 'certificates.json', 'sales.json', 'mock-attempts.json'];

function sha256(file: string): string {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function runNodeScript(script: string, args: string[], env: Record<string, string>): { code: number | null; stdout: string } {
  try {
    const stdout = execFileSync('node', [path.join(projectRoot, 'scripts', script), ...args], {
      cwd: projectRoot,
      env: { ...process.env, ...env },
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, stdout };
  } catch (e) {
    const err = e as { status?: number; stdout?: string };
    return { code: err.status ?? 1, stdout: err.stdout ?? '' };
  }
}

function partE() {
  console.log('\n--- Part E: REM-012 backup/restore file round-trip ---');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-backup-'));
  const live = path.join(dir, 'live');
  const uploads = path.join(live, 'uploads');
  fs.mkdirSync(path.join(uploads, 'sub'), { recursive: true });
  const env: Record<string, string> = { BOOK_UPLOADS_DIR: uploads, SQL_HOST: '' };
  const originals = new Map<string, string>();
  STORE_NAMES.forEach((name, i) => {
    const p = path.join(live, name);
    fs.writeFileSync(p, JSON.stringify([{ fixture: name, n: i }], null, 2));
    env[STORE_ENVS[i]] = p;
    originals.set(p, sha256(p));
  });
  const binPath = path.join(uploads, 'sub', 'book.bin');
  fs.writeFileSync(binPath, crypto.randomBytes(256));
  originals.set(binPath, sha256(binPath));
  const txtPath = path.join(uploads, 'readme.txt');
  fs.writeFileSync(txtPath, 'fixture upload');
  originals.set(txtPath, sha256(txtPath));

  const backupDir = path.join(dir, 'backup');
  const b = runNodeScript('backup-data.mjs', ['--out', backupDir], env);
  assert(b.code === 0, 'E1: backup exits 0 with SQL_HOST unset', b.stdout.slice(-300));
  assert(fs.existsSync(path.join(backupDir, 'manifest.json')), 'E1: manifest.json written');

  // Corrupt one store, delete another and the binary upload.
  fs.writeFileSync(path.join(live, 'entitlements.json'), '{"corrupted":true}');
  fs.rmSync(path.join(live, 'sales.json'));
  fs.rmSync(binPath);

  const r = runNodeScript('restore-data.mjs', [backupDir], env);
  assert(r.code === 0, 'E2: restore exits 0', r.stdout.slice(-300));
  let allMatch = true;
  for (const [p, h] of originals) {
    if (!fs.existsSync(p) || sha256(p) !== h) allMatch = false;
  }
  assert(allMatch, 'E2: every restored file is sha256-identical to the original');

  // Tampered backup must abort without touching live files.
  const tampered = path.join(dir, 'backup-tampered');
  fs.cpSync(backupDir, tampered, { recursive: true });
  fs.appendFileSync(path.join(tampered, 'stores', 'sales.json'), 'tampered');
  const sentinel = path.join(live, 'sales.json');
  fs.writeFileSync(sentinel, '{"sentinel":true}');
  const sentinelHash = sha256(sentinel);
  const t = runNodeScript('restore-data.mjs', [tampered], env);
  assert(t.code !== 0, 'E3: restore of a tampered backup exits non-zero');
  assert(sha256(sentinel) === sentinelHash, 'E3: live files untouched after the aborted restore');
  fs.rmSync(dir, { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// Part C — Postgres block (REM-022 recovery, REM-023 reachable, REM-012 PG)
// ---------------------------------------------------------------------------

function findPgBin(): string | null {
  if (process.env.SMALLER_ITEMS_PG_BIN) return process.env.SMALLER_ITEMS_PG_BIN;
  try {
    for (const d of fs.readdirSync('/usr/lib/postgresql')) {
      const p = `/usr/lib/postgresql/${d}/bin`;
      if (fs.existsSync(path.join(p, 'initdb'))) return p;
    }
  } catch { /* not present */ }
  try {
    const w = execFileSync('which', ['initdb'], { encoding: 'utf-8' }).trim();
    if (w) return path.dirname(w);
  } catch { /* not on PATH */ }
  return null;
}

const PG_PORT = 54413;

async function partCPg(pgBin: string) {
  console.log('\n--- Part C: Postgres block (REM-022 recovery, REM-023 reachable, REM-012 PG round-trip) ---');
  const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;
  let postgresUserExists = false;
  if (isRoot) {
    try {
      execFileSync('id', ['postgres'], { stdio: 'pipe' });
      postgresUserExists = true;
    } catch { /* no postgres user */ }
  }
  const runAsPg = (cmd: string): string => {
    if (isRoot && postgresUserExists) {
      return execFileSync('su', ['postgres', '-c', cmd], { encoding: 'utf-8' });
    }
    return execFileSync('bash', ['-c', cmd], { encoding: 'utf-8' });
  };

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-pg-'));
  const dataDir = path.join(dir, 'data');
  fs.mkdirSync(dataDir);
  if (isRoot && postgresUserExists) {
    execFileSync('chown', ['-R', 'postgres:postgres', dir]);
  }
  let pgStarted = false;
  try {
    runAsPg(`${pgBin}/initdb -D ${dataDir} -U postgres --auth=trust`);
    pass('C0: throwaway Postgres cluster initialised');

    const startPg = () => {
      runAsPg(`${pgBin}/pg_ctl -D ${dataDir} -o "-p ${PG_PORT} -k ${dir}" -l ${dir}/pg.log start`);
      pgStarted = true;
    };

    // -- C1: REM-022 two-phase child. Phase 1 runs with the cluster
    // STOPPED: every store's first call must reject. The suite then
    // starts the cluster and signals the SAME child process; phase 2
    // calls must all succeed (before the fix, the cached rejected
    // ensureReady promise replayed the failure forever).
    const childFile = path.join(dir, 'rem022-child.ts');
    fs.writeFileSync(
      childFile,
      `
import { getEntitlementStore } from '${projectRoot}/src/lib/paid/entitlements.ts';
import { getCompletionStore } from '${projectRoot}/src/lib/paid/completion.ts';
import { getCertificateStore } from '${projectRoot}/src/lib/paid/certificates.ts';
import { getSaleStore } from '${projectRoot}/src/lib/paid/sales.ts';
import { getMockAttemptStore } from '${projectRoot}/src/lib/paid/mockAttempts.ts';
async function tryAll(label: string) {
  const attempts: Array<[string, () => Promise<unknown>]> = [
    ['entitlements', () => getEntitlementStore().listByUid('probe-user')],
    ['completion', () => getCompletionStore().listLessonCompletions('probe-user', 'prod')],
    ['certificates', () => getCertificateStore().getByVerifyId('EEM-PROBE')],
    ['sales', () => getSaleStore().listSalesByUid('probe-user')],
    ['mockAttempts', () => getMockAttemptStore().getAttempt('probe-id')],
  ];
  const results: Record<string, string> = {};
  for (const [name, fn] of attempts) {
    try { await fn(); results[name] = 'OK'; }
    catch (e) { results[name] = 'REJECT'; }
  }
  console.log(label + ' ' + JSON.stringify(results));
}
async function main() {
  await tryAll('PHASE1');
  console.log('READY-FOR-PHASE2');
  await new Promise<void>((resolve) => process.stdin.once('data', () => resolve()));
  await tryAll('PHASE2');
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
`,
    );
    const pgEnv = {
      SQL_HOST: '127.0.0.1',
      PGPORT: String(PG_PORT),
      SQL_USER: 'postgres',
      SQL_PASSWORD: '',
      SQL_DB_NAME: 'postgres',
    };
    const phaseResults = await new Promise<{ phase1: Record<string, string>; phase2: Record<string, string> }>(
      (resolve, reject) => {
        const child = spawn(tsx, [childFile], {
          cwd: projectRoot,
          env: { ...process.env, ...pgEnv },
          stdio: ['pipe', 'pipe', 'pipe'],
        });
        let out = '';
        let signalled = false;
        const timer = setTimeout(() => {
          child.kill('SIGKILL');
          reject(new Error(`REM-022 child timed out; output so far: ${out.slice(-400)}`));
        }, 180_000);
        child.stdout?.on('data', (d) => {
          out += d;
          if (!signalled && out.includes('READY-FOR-PHASE2')) {
            signalled = true;
            try {
              startPg();
            } catch (e) {
              clearTimeout(timer);
              reject(e as Error);
              return;
            }
            child.stdin?.write('go\n');
          }
        });
        child.stderr?.on('data', (d) => (out += d));
        child.on('exit', (code) => {
          clearTimeout(timer);
          if (code !== 0) return reject(new Error(`REM-022 child exited ${code}; output: ${out.slice(-400)}`));
          const p1 = /PHASE1 (\{.*\})/.exec(out);
          const p2 = /PHASE2 (\{.*\})/.exec(out);
          if (!p1 || !p2) return reject(new Error(`REM-022 child missing phase output: ${out.slice(-400)}`));
          resolve({ phase1: JSON.parse(p1[1]), phase2: JSON.parse(p2[1]) });
        });
      },
    );
    const storeNames = ['entitlements', 'completion', 'certificates', 'sales', 'mockAttempts'];
    assert(
      storeNames.every((n) => phaseResults.phase1[n] === 'REJECT'),
      'C1a: with the DB down, all five paid stores reject their first call',
      JSON.stringify(phaseResults.phase1),
    );
    assert(
      storeNames.every((n) => phaseResults.phase2[n] === 'OK'),
      'C1b: after the DB comes up, the SAME processes succeed — no cached-rejection poisoning (REM-022)',
      JSON.stringify(phaseResults.phase2),
    );

    // -- C2: REM-023 reachable at helper level.
    const reachable = await readinessViaChild(pgEnv);
    assert(
      reachable.configured === true && reachable.status === 'reachable',
      'C2: SQL_HOST set + Postgres up → { configured: true, status: reachable }',
      JSON.stringify(reachable),
    );

    // -- C3: REM-023 reachable at HTTP level.
    const b = await bootServer(3263, pgEnv);
    assert(b.status === 200, 'C3: PG-up boot answers /api/health 200');
    assertHealthShape('C3', b.body, { configured: true, status: 'reachable' });

    // -- C4: REM-012 Postgres backup/restore round-trip against the
    // running cluster (the `postgres` database the stores just used).
    const psql = (sqlText: string) =>
      execFileSync(path.join(pgBin, 'psql'), ['-h', '127.0.0.1', '-p', String(PG_PORT), '-U', 'postgres', '-d', 'postgres', '-tAc', sqlText], {
        encoding: 'utf-8',
      }).trim();
    psql('DROP TABLE IF EXISTS smaller_items_proof');
    psql('CREATE TABLE smaller_items_proof (id int PRIMARY KEY, label text)');
    psql(`INSERT INTO smaller_items_proof VALUES (1,'alpha'),(2,'beta'),(3,'gamma')`);
    const bkDir = path.join(dir, 'pg-backup');
    const bkEnv = {
      ...pgEnv,
      ENTITLEMENTS_STORE_PATH: path.join(dir, 'no-entitlements.json'),
      COMPLETION_STORE_PATH: path.join(dir, 'no-completion.json'),
      CERTIFICATES_STORE_PATH: path.join(dir, 'no-certificates.json'),
      SALES_STORE_PATH: path.join(dir, 'no-sales.json'),
      MOCK_ATTEMPTS_STORE_PATH: path.join(dir, 'no-mock-attempts.json'),
      BOOK_UPLOADS_DIR: path.join(dir, 'no-uploads'),
    };
    const bk = runNodeScript('backup-data.mjs', ['--out', bkDir], bkEnv);
    assert(bk.code === 0, 'C4a: backup with a live Postgres exits 0', bk.stdout.slice(-300));
    const manifest = JSON.parse(fs.readFileSync(path.join(bkDir, 'manifest.json'), 'utf-8'));
    assert(
      manifest.postgres?.status === 'ok' && fs.existsSync(path.join(bkDir, 'database.sql')),
      'C4b: manifest records the Postgres dump as ok and database.sql exists',
      JSON.stringify(manifest.postgres),
    );
    psql('DROP TABLE smaller_items_proof');
    assert(psql(`SELECT count(*) FROM pg_tables WHERE tablename='smaller_items_proof'`) === '0', 'C4c: proof table dropped before restore');
    const rs = runNodeScript('restore-data.mjs', [bkDir, '--with-db'], bkEnv);
    assert(rs.code === 0, 'C4d: restore --with-db exits 0', rs.stdout.slice(-300));
    const rows = psql('SELECT id || \':\' || label FROM smaller_items_proof ORDER BY id');
    assert(rows === '1:alpha\n2:beta\n3:gamma', 'C4e: restored rows are exactly the backed-up rows', rows);
  } finally {
    if (pgStarted) {
      try {
        runAsPg(`${pgBin}/pg_ctl -D ${dataDir} stop -m fast`);
      } catch { /* already stopped */ }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// ---------------------------------------------------------------------------

async function main(): Promise<number> {
  partA();
  await partB();
  partE();
  await partDNoPg();
  const pgBin = findPgBin();
  if (pgBin) {
    try {
      await partCPg(pgBin);
    } catch (e) {
      fail('Part C Postgres block aborted', e);
    }
  } else {
    console.log('\nSKIPPED — Part C (Postgres block): no Postgres binaries found (set SMALLER_ITEMS_PG_BIN or install postgresql); REM-022 recovery, REM-023 reachable state and the REM-012 Postgres round-trip are NOT covered by this run.');
  }
  console.log(`\nSMALLER ITEMS TESTS: ${passCount}/${passCount + failCount} passed`);
  return failCount === 0 ? 0 : 1;
}

main()
  .then((code) => process.exit(code))
  .catch((e) => {
    console.error('SUITE ERROR:', e);
    process.exit(1);
  });
