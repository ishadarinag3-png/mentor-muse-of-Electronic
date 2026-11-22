// scripts/runPaidEntitlementsTests.ts
process.env.EEM_UNIT_TEST = '1';

// Paid Course Phase T1 — entitlement layer proof suite.
//
// Proves the three security properties the paid course stands on
// (PAID-COURSE-PLAN.md §4.2, the load-bearing rule):
//   (a) the FIXTURE paid lesson body does NOT appear anywhere in the built
//       client bundle (dist/) — while it DOES appear in the server bundle
//       (dist-server/server.cjs), which proves the grep target is real;
//   (b) an unentitled request for a paid lesson is refused (HTTP 403,
//       metadata only, no body bytes in the response);
//   (c) an entitled request succeeds (HTTP 200, full body) — where the
//       entitlement is created through the real admin grant route, by an
//       allowlisted admin, and a non-admin grant attempt is refused.
//
// Plus the supporting behaviours: the grant seam's store semantics
// (grant → active → idempotent re-grant → revoke), 401 for missing/invalid
// tokens through the REAL Firebase verification path (non-test tokens fall
// through the EEM_UNIT_TEST seam untouched), 404 for unknown lessons, and
// the caller's own entitlement list.
//
// Part D proves the Paid Course UI additions: the public catalog
// (no auth, no fixture, no bodies), the D7 free preview for signed-in
// unentitled users, and that a grant for the real product opens every
// catalog lesson while leaving the fixture product isolated.
//
// Part E proves the Exam Pack integration: the entitled-only endpoints
// (full pack + generated PDF) refuse non-entitled callers with metadata
// only — counts and set titles, never a question or an answer — serve
// the full pack and a real PDF to entitled callers, and the public
// catalog's Exam Pack block stays metadata-only as well. Part C also
// greps the built bundles for Exam Pack question/answer strings.
//
// Part F proves the Paid Course Notes PDF: the entitled-only route
// GET /api/paid/notes/pdf refuses non-entitled callers with notes
// METADATA only (lesson/module counts — never a lesson-body string,
// and the refusal is JSON, never PDF bytes), the public catalog's notes
// block stays metadata-only, and an entitled caller receives the real
// generated PDF (page count checked with pdf-lib).
//
// The HTTP part boots the REAL server (tsx server.ts) on a scratch port
// with a throwaway JSON entitlement store. Auth tokens of the form
// `eem-test-token:<uid>` are honoured only under EEM_UNIT_TEST=1 with
// NODE_ENV != production (see src/middleware/auth.ts) — the child server
// here is spawned with exactly that environment; the deployed service
// (NODE_ENV=production, render.yaml) never sees it.

import { spawn, ChildProcess } from 'node:child_process';
import { PDFDocument } from 'pdf-lib';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_LESSON_ID = 'fixture-entitlement-canary';
const FIXTURE_PRODUCT_ID = 'eem-fixture-product';
const CANARY = 'EEM-FIXTURE-CANARY-9c41f7';
const FIXTURE_TITLE_FRAGMENT = 'FIXTURE — Entitlement Canary Lesson';
// Distinctive Exam Pack content strings (a viva question fragment, a P3
// MCQ stem fragment, a viva answer fragment). They exist ONLY in the
// server-side Exam Pack data: entitled responses must contain them,
// refusals and the client bundle must not.
const EXAMPACK_STRINGS = [
  'moving current budget',
  'skip from GPIO5 straight to GPIO12',
  'chattering at every wobble across the line',
];
const TEST_PORT = 3219;
const BASE = `http://127.0.0.1:${TEST_PORT}`;

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

// ---------------------------------------------------------------------------
// Part A — the grant seam against the store (in-process, JSON backend)
// ---------------------------------------------------------------------------

async function partA(tmpDir: string) {
  console.log('\n--- Part A: entitlement store + grant seam (in-process) ---');
  process.env.ENTITLEMENTS_STORE_PATH = path.join(tmpDir, 'entitlements-a.json');
  delete process.env.SQL_HOST;

  const ent = await import('../src/lib/paid/entitlements.ts');
  const uid = 'fixture-user-store';

  assert(ent.entitlementStoreBackend() === 'json-file', 'A1: JSON backend selected when SQL_HOST is unset');
  assert((await ent.hasActiveEntitlement(uid, FIXTURE_PRODUCT_ID)) === false, 'A2: no entitlement before grant');

  const first = await ent.grantEntitlement({
    uid,
    productId: FIXTURE_PRODUCT_ID,
    provider: 'manual',
    grantedBy: 'fixture-admin',
  });
  assert(first.status === 'active' && first.provider === 'manual', 'A3: grant creates an active manual entitlement');
  assert((await ent.hasActiveEntitlement(uid, FIXTURE_PRODUCT_ID)) === true, 'A4: entitlement active after grant');

  const second = await ent.grantEntitlement({
    uid,
    productId: FIXTURE_PRODUCT_ID,
    provider: 'manual',
    providerPaymentId: 'fixture-pay-1',
  });
  assert(second.grantedAt === first.grantedAt, 'A5: re-grant is idempotent (grantedAt preserved)');
  assert(second.providerPaymentId === 'fixture-pay-1', 'A6: re-grant refreshes payment metadata');
  assert((await ent.listEntitlements(uid)).length === 1, 'A7: still exactly one record after re-grant');

  const revoked = await ent.revokeEntitlement({ uid, productId: FIXTURE_PRODUCT_ID });
  assert(revoked?.status === 'revoked' && !!revoked.revokedAt, 'A8: revoke marks the record revoked');
  assert((await ent.hasActiveEntitlement(uid, FIXTURE_PRODUCT_ID)) === false, 'A9: entitlement inactive after revoke');

  const regranted = await ent.grantEntitlement({ uid, productId: FIXTURE_PRODUCT_ID, provider: 'manual' });
  assert(regranted.status === 'active' && regranted.revokedAt === null, 'A10: grant after revoke reactivates cleanly');
}

// ---------------------------------------------------------------------------
// Part B — HTTP end-to-end against the real server
// ---------------------------------------------------------------------------

async function waitForServer(child: ChildProcess, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown = null;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`server exited early with code ${child.exitCode}`);
    try {
      const res = await fetch(`${BASE}/api/ping`);
      if (res.ok) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not come up within ${timeoutMs}ms (${String(lastErr)})`);
}

async function partB(tmpDir: string) {
  console.log('\n--- Part B: HTTP end-to-end (real server, real routes) ---');
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-b.json'),
      ADMIN_UIDS: 'fixture-admin',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));

  const token = (uid: string) => ({
    Authorization: `Bearer eem-test-token:${uid}`,
    'Content-Type': 'application/json',
  });

  try {
    await waitForServer(child, 90_000);
    pass('B0: server booted on the scratch port');

    // 401s — through the real auth middleware.
    const noToken = await fetch(`${BASE}/api/paid/lessons/${FIXTURE_LESSON_ID}`);
    assert(noToken.status === 401, 'B1: request without a token → 401');

    const garbage = await fetch(`${BASE}/api/paid/lessons/${FIXTURE_LESSON_ID}`, {
      headers: { Authorization: 'Bearer not-a-real-token' },
    });
    assert(garbage.status === 401, 'B2: request with an invalid token → 401 (real Firebase verification path)');

    // (b) Unentitled → 403, metadata only, no body bytes.
    const unentitled = await fetch(`${BASE}/api/paid/lessons/${FIXTURE_LESSON_ID}`, {
      headers: token('fixture-user-a'),
    });
    const unentitledText = await unentitled.text();
    assert(unentitled.status === 403, 'B3: unentitled request → 403');
    assert(unentitledText.includes(FIXTURE_TITLE_FRAGMENT), 'B4: 403 response carries the public metadata (title)');
    assert(!unentitledText.includes(CANARY), 'B5: 403 response contains NO lesson body (canary absent)');
    assert(JSON.parse(unentitledText).error === 'NOT_ENTITLED', 'B6: 403 error code is NOT_ENTITLED');

    // Unknown lesson → 404 even for a signed-in caller.
    const unknown = await fetch(`${BASE}/api/paid/lessons/no-such-lesson`, {
      headers: token('fixture-user-a'),
    });
    assert(unknown.status === 404, 'B7: unknown paid lesson id → 404');

    // Admin grant path: non-admin refused, allowlisted admin succeeds.
    const grantBody = JSON.stringify({ uid: 'fixture-user-a', productId: FIXTURE_PRODUCT_ID });
    const nonAdminGrant = await fetch(`${BASE}/api/admin/entitlements/grant`, {
      method: 'POST',
      headers: token('fixture-user-a'),
      body: grantBody,
    });
    assert(nonAdminGrant.status === 403, 'B8: grant attempt by a non-admin → 403');

    const adminGrant = await fetch(`${BASE}/api/admin/entitlements/grant`, {
      method: 'POST',
      headers: token('fixture-admin'),
      body: grantBody,
    });
    const adminGrantJson: any = await adminGrant.json();
    assert(adminGrant.status === 200 && adminGrantJson.entitlement?.status === 'active',
      'B9: grant by the allowlisted admin → 200, entitlement active');
    assert(adminGrantJson.entitlement?.grantedBy === 'fixture-admin', 'B10: grant records who granted it');

    // (c) Entitled → 200 with the full body.
    const entitled = await fetch(`${BASE}/api/paid/lessons/${FIXTURE_LESSON_ID}`, {
      headers: token('fixture-user-a'),
    });
    const entitledText = await entitled.text();
    assert(entitled.status === 200, 'B11: entitled request → 200');
    assert(entitledText.includes(CANARY), 'B12: entitled response contains the full lesson body (canary present)');

    // Caller's own entitlement list reflects the grant.
    const mine = await fetch(`${BASE}/api/paid/entitlements/me`, { headers: token('fixture-user-a') });
    const mineJson: any = await mine.json();
    assert(
      mine.status === 200 &&
        mineJson.entitlements?.some((e: any) => e.productId === FIXTURE_PRODUCT_ID && e.status === 'active'),
      'B13: /api/paid/entitlements/me lists the active fixture entitlement'
    );

    // Revoke → back to 403.
    const revoke = await fetch(`${BASE}/api/admin/entitlements/revoke`, {
      method: 'POST',
      headers: token('fixture-admin'),
      body: grantBody,
    });
    assert(revoke.status === 200, 'B14: admin revoke → 200');
    const afterRevoke = await fetch(`${BASE}/api/paid/lessons/${FIXTURE_LESSON_ID}`, {
      headers: token('fixture-user-a'),
    });
    assert(afterRevoke.status === 403, 'B15: after revoke, the lesson is locked again → 403');
  } catch (err) {
    console.error('\n--- server log tail ---\n' + serverLog.slice(-3000));
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ---------------------------------------------------------------------------
// Part D — Paid Course UI: catalog + D7 preview (real server, port 3220)
// ---------------------------------------------------------------------------

const TEST_PORT_D = 3220;
const BASE_D = `http://127.0.0.1:${TEST_PORT_D}`;

async function partD(tmpDir: string) {
  console.log('\n--- Part D: catalog + preview (real server, separate port) ---');
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT_D),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-d.json'),
      ADMIN_UIDS: 'fixture-admin',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));

  const token = (uid: string) => ({
    Authorization: `Bearer eem-test-token:${uid}`,
    'Content-Type': 'application/json',
  });

  try {
    const deadline = Date.now() + 90_000;
    let booted = false;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`Part D server exited early with code ${child.exitCode}`);
      try {
        const res = await fetch(`${BASE_D}/api/ping`);
        if (res.ok) {
          booted = true;
          break;
        }
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert(booted, 'D0: Part D server booted on the scratch port (3220)');

    // D1: catalog is public, carries the real product, no fixture/body leak.
    const catalogRes = await fetch(`${BASE_D}/api/paid/catalog`);
    const catalogText = await catalogRes.text();
    const catalogJson: any = JSON.parse(catalogText);
    assert(catalogRes.status === 200, 'D1a: GET /api/paid/catalog with NO token → 200');
    assert(catalogText.includes('Arduino & Circuit Projects'), 'D1b: catalog includes the real product title');
    assert(!catalogText.includes('FIXTURE'), 'D1c: catalog does NOT include FIXTURE (fixture product/lesson excluded)');
    assert(!catalogText.includes(CANARY), 'D1d: catalog does NOT include the fixture canary');
    assert(!catalogText.includes('P1S2_ResetLog'), "D1e: catalog does NOT include body-only string 'P1S2_ResetLog'");
    const catalogLessons: any[] = (catalogJson.catalog?.modules || []).flatMap((m: any) => m.lessons || []);
    assert(
      catalogLessons.length > 0 && catalogLessons.every((l: any) => !('body' in l)),
      'D1f: no lesson entry in the catalog has a body property'
    );

    // D2: preview marking + lesson count.
    const previewLesson = catalogLessons.find((l: any) => l.id === 'p1-powering-projects');
    const lockedLesson = catalogLessons.find((l: any) => l.id === 'p1-decoupling-resets');
    assert(previewLesson?.isPreview === true, 'D2a: catalog marks p1-powering-projects isPreview === true');
    assert(lockedLesson?.isPreview === false, 'D2b: catalog marks p1-decoupling-resets isPreview === false');
    assert(catalogJson.catalog?.totalLessons >= 16, 'D2c: catalog totalLessons >= 16');

    // D3: preview lesson for a signed-in but unentitled caller.
    const previewRes = await fetch(`${BASE_D}/api/paid/lessons/p1-powering-projects`, {
      headers: token('preview-user'),
    });
    const previewText = await previewRes.text();
    const previewJson: any = JSON.parse(previewText);
    assert(previewRes.status === 200, 'D3a: preview lesson with unentitled token → 200');
    assert(previewJson.access === 'preview', "D3b: preview response access === 'preview'");
    assert(previewText.includes('P1S1_VccMonitor'), 'D3c: preview response contains the full body (P1S1_VccMonitor present)');

    // D4: preview still requires sign-in.
    const previewNoToken = await fetch(`${BASE_D}/api/paid/lessons/p1-powering-projects`);
    assert(previewNoToken.status === 401, 'D4: preview lesson with NO token → 401');

    // D5: a non-preview lesson stays locked for the same unentitled caller.
    const lockedRes = await fetch(`${BASE_D}/api/paid/lessons/p1-decoupling-resets`, {
      headers: token('preview-user'),
    });
    const lockedText = await lockedRes.text();
    assert(lockedRes.status === 403, 'D5a: p1-decoupling-resets with unentitled token → 403');
    assert(JSON.parse(lockedText).error === 'NOT_ENTITLED', 'D5b: locked response error is NOT_ENTITLED');
    assert(!lockedText.includes('P1S2_ResetLog'), "D5c: locked response does NOT include 'P1S2_ResetLog'");

    // D6: granting the real product opens every catalog lesson, and only it.
    const grantRes = await fetch(`${BASE_D}/api/admin/entitlements/grant`, {
      method: 'POST',
      headers: token('fixture-admin'),
      body: JSON.stringify({ uid: 'paid-user-b', productId: 'arduino-circuit-projects' }),
    });
    assert(grantRes.status === 200, "D6a: admin grants product 'arduino-circuit-projects' to 'paid-user-b' → 200");

    let allOpened = true;
    for (const lesson of catalogLessons) {
      const r = await fetch(`${BASE_D}/api/paid/lessons/${lesson.id}`, { headers: token('paid-user-b') });
      const j: any = await r.json().catch(() => null);
      if (r.status !== 200 || !j?.lesson?.body) allOpened = false;
    }
    assert(allOpened, `D6b: 'paid-user-b' fetches EVERY catalog lesson (${catalogLessons.length}) → each 200 with a body`);

    const fixtureRes = await fetch(`${BASE_D}/api/paid/lessons/${FIXTURE_LESSON_ID}`, {
      headers: token('paid-user-b'),
    });
    assert(fixtureRes.status === 403, 'D6c: product isolation — real-product grant does NOT open the fixture lesson → 403');
  } catch (err) {
    console.error('\n--- Part D server log tail ---\n' + serverLog.slice(-3000));
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ---------------------------------------------------------------------------
// Part E — Exam Pack endpoints + PDF (real server, port 3221)
// ---------------------------------------------------------------------------

const TEST_PORT_E = 3221;
const BASE_E = `http://127.0.0.1:${TEST_PORT_E}`;

async function partE(tmpDir: string) {
  console.log('\n--- Part E: Exam Pack endpoints + PDF (real server, separate port) ---');
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT_E),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-e.json'),
      ADMIN_UIDS: 'fixture-admin',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));

  const token = (uid: string) => ({
    Authorization: `Bearer eem-test-token:${uid}`,
    'Content-Type': 'application/json',
  });

  try {
    const deadline = Date.now() + 90_000;
    let booted = false;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`Part E server exited early with code ${child.exitCode}`);
      try {
        const res = await fetch(`${BASE_E}/api/ping`);
        if (res.ok) {
          booted = true;
          break;
        }
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert(booted, 'E0: Part E server booted on the scratch port (3221)');

    // E1: the full-pack route requires sign-in.
    const packNoToken = await fetch(`${BASE_E}/api/paid/exampack`);
    assert(packNoToken.status === 401, 'E1: GET /api/paid/exampack with NO token → 401');

    // E2–E4: unentitled → 403, counts + set titles only, NO content strings.
    const packLocked = await fetch(`${BASE_E}/api/paid/exampack`, { headers: token('exampack-outsider') });
    const packLockedText = await packLocked.text();
    const packLockedJson: any = JSON.parse(packLockedText);
    assert(packLocked.status === 403, 'E2: unentitled GET /api/paid/exampack → 403');
    assert(packLockedJson.error === 'NOT_ENTITLED', 'E3a: refusal error code is NOT_ENTITLED');
    assert(
      typeof packLockedJson.examPack?.vivaPairs === 'number' && packLockedJson.examPack.vivaPairs >= 64 &&
        typeof packLockedJson.examPack?.mcqQuestions === 'number' && packLockedJson.examPack.mcqQuestions >= 74 &&
        Array.isArray(packLockedJson.examPack?.vivaSets) && packLockedJson.examPack.vivaSets.length === 3 &&
        Array.isArray(packLockedJson.examPack?.mcqSets) && packLockedJson.examPack.mcqSets.length === 4,
      'E3b: refusal carries the metadata (counts + 3 viva sets + 4 MCQ sets)'
    );
    for (const s of EXAMPACK_STRINGS) {
      assert(!packLockedText.includes(s), `E4: refusal contains NO Exam Pack content ("${s.slice(0, 32)}…" absent)`);
    }

    // E5–E6: the PDF route refuses too — 401 signed out, 403 unentitled,
    // and the refusal is the JSON envelope, never PDF bytes.
    const pdfNoToken = await fetch(`${BASE_E}/api/paid/exampack/pdf`);
    assert(pdfNoToken.status === 401, 'E5: GET /api/paid/exampack/pdf with NO token → 401');
    const pdfLocked = await fetch(`${BASE_E}/api/paid/exampack/pdf`, { headers: token('exampack-outsider') });
    const pdfLockedText = await pdfLocked.text();
    assert(pdfLocked.status === 403, 'E6a: unentitled GET /api/paid/exampack/pdf → 403');
    assert(
      !(pdfLocked.headers.get('content-type') || '').includes('application/pdf') && !pdfLockedText.startsWith('%PDF'),
      'E6b: PDF refusal is JSON, not PDF bytes'
    );

    // E7: the public catalog's Exam Pack block is metadata-only too.
    const catalogRes = await fetch(`${BASE_E}/api/paid/catalog`);
    const catalogText = await catalogRes.text();
    const catalogJson: any = JSON.parse(catalogText);
    assert(
      catalogRes.status === 200 && catalogJson.catalog?.examPack?.vivaPairs >= 64 && catalogJson.catalog?.examPack?.mcqQuestions >= 74,
      'E7a: public catalog carries the Exam Pack metadata counts'
    );
    for (const s of EXAMPACK_STRINGS) {
      assert(!catalogText.includes(s), `E7b: catalog contains NO Exam Pack content ("${s.slice(0, 32)}…" absent)`);
    }

    // E8: grant the real product, then the full pack is served.
    const grantRes = await fetch(`${BASE_E}/api/admin/entitlements/grant`, {
      method: 'POST',
      headers: token('fixture-admin'),
      body: JSON.stringify({ uid: 'exampack-user', productId: 'arduino-circuit-projects' }),
    });
    assert(grantRes.status === 200, 'E8a: admin grants the real product to exampack-user → 200');

    const packOpen = await fetch(`${BASE_E}/api/paid/exampack`, { headers: token('exampack-user') });
    const packOpenText = await packOpen.text();
    const packOpenJson: any = JSON.parse(packOpenText);
    assert(packOpen.status === 200 && packOpenJson.success === true, 'E8b: entitled GET /api/paid/exampack → 200');
    assert(
      packOpenJson.examPack?.totals?.vivaPairs === packLockedJson.examPack.vivaPairs &&
        packOpenJson.examPack?.totals?.mcqQuestions === packLockedJson.examPack.mcqQuestions,
      'E8c: entitled totals match the metadata counts exactly'
    );
    for (const s of EXAMPACK_STRINGS) {
      assert(packOpenText.includes(s), `E8d: entitled pack contains the content ("${s.slice(0, 32)}…" present)`);
    }

    // E9: entitled PDF — a real PDF document, generated from the data.
    const pdfOpen = await fetch(`${BASE_E}/api/paid/exampack/pdf`, { headers: token('exampack-user') });
    const pdfBytes = new Uint8Array(await pdfOpen.arrayBuffer());
    const pdfHead = new TextDecoder().decode(pdfBytes.slice(0, 5));
    assert(pdfOpen.status === 200, 'E9a: entitled GET /api/paid/exampack/pdf → 200');
    assert(
      (pdfOpen.headers.get('content-type') || '').includes('application/pdf'),
      'E9b: PDF response content-type is application/pdf'
    );
    assert(pdfHead === '%PDF-', `E9c: PDF body starts with %PDF- (got "${pdfHead}")`);
    assert(pdfBytes.length > 10_000, `E9d: PDF is a real document (${pdfBytes.length} bytes > 10,000)`);
  } catch (err) {
    console.error('\n--- Part E server log tail ---\n' + serverLog.slice(-3000));
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ---------------------------------------------------------------------------
// Part F — Paid Course Notes PDF (real server, port 3222)
// ---------------------------------------------------------------------------

const TEST_PORT_F = 3222;
const BASE_F = `http://127.0.0.1:${TEST_PORT_F}`;
// Lesson-body strings: they exist ONLY inside paid lesson bodies (a
// sketch id from P1 Lesson 1, a derived figure stated in P2 Lesson 5's
// body). Refusals must never contain them.
const NOTES_BODY_STRINGS = ['P1S1_VccMonitor', '4096 half-steps'];

async function partF(tmpDir: string) {
  console.log('\n--- Part F: Paid Course Notes PDF (real server, separate port) ---');
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT_F),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-f.json'),
      ADMIN_UIDS: 'fixture-admin',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));

  const token = (uid: string) => ({
    Authorization: `Bearer eem-test-token:${uid}`,
    'Content-Type': 'application/json',
  });

  try {
    const deadline = Date.now() + 90_000;
    let booted = false;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`Part F server exited early with code ${child.exitCode}`);
      try {
        const res = await fetch(`${BASE_F}/api/ping`);
        if (res.ok) {
          booted = true;
          break;
        }
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert(booted, 'F0: Part F server booted on the scratch port (3222)');

    // The same server's catalog total — the yardstick for F2 and F5.
    const catalogRes = await fetch(`${BASE_F}/api/paid/catalog`);
    const catalogText = await catalogRes.text();
    const catalogJson: any = JSON.parse(catalogText);
    const catalogTotal = catalogJson.catalog?.totalLessons;

    // F1: the notes PDF route requires sign-in.
    const noToken = await fetch(`${BASE_F}/api/paid/notes/pdf`);
    assert(noToken.status === 401, 'F1: GET /api/paid/notes/pdf with NO token → 401');

    // F2–F4: unentitled → 403, metadata only, JSON (never PDF bytes),
    // and no lesson-body strings in the refusal.
    const locked = await fetch(`${BASE_F}/api/paid/notes/pdf`, { headers: token('notes-outsider') });
    const lockedText = await locked.text();
    const lockedJson: any = JSON.parse(lockedText);
    assert(locked.status === 403, 'F2a: unentitled GET /api/paid/notes/pdf → 403');
    assert(lockedJson.error === 'NOT_ENTITLED', 'F2b: refusal error code is NOT_ENTITLED');
    assert(
      typeof lockedJson.notes?.lessonCount === 'number' &&
        lockedJson.notes.lessonCount === catalogTotal &&
        lockedJson.notes.lessonCount >= 22,
      `F2c: refusal notes.lessonCount (${lockedJson.notes?.lessonCount}) equals the catalog totalLessons (${catalogTotal}) and is >= 22`
    );
    assert(
      !(locked.headers.get('content-type') || '').includes('application/pdf') && !lockedText.startsWith('%PDF-'),
      'F3: PDF refusal is JSON, not PDF bytes'
    );
    for (const s of NOTES_BODY_STRINGS) {
      assert(!lockedText.includes(s), `F4: refusal contains NO lesson-body string ("${s}" absent)`);
    }

    // F5: the public catalog carries the notes block — counts only.
    // (Checked with the sketch-id string: it exists only in lesson
    // bodies/code, never in public syllabus metadata.)
    assert(
      catalogRes.status === 200 &&
        typeof catalogJson.catalog?.notes?.lessonCount === 'number' &&
        catalogJson.catalog.notes.lessonCount === catalogTotal &&
        Array.isArray(catalogJson.catalog?.notes?.modules),
      'F5a: public catalog carries the notes block (lessonCount === totalLessons, modules present)'
    );
    assert(!catalogText.includes('P1S1_VccMonitor'), 'F5b: catalog contains NO lesson-body string ("P1S1_VccMonitor" absent)');

    // F6: grant the real product, then the entitled GET serves the PDF.
    const grantRes = await fetch(`${BASE_F}/api/admin/entitlements/grant`, {
      method: 'POST',
      headers: token('fixture-admin'),
      body: JSON.stringify({ uid: 'notes-user', productId: 'arduino-circuit-projects' }),
    });
    assert(grantRes.status === 200, 'F6a: admin grants the real product to notes-user → 200');

    const pdfOpen = await fetch(`${BASE_F}/api/paid/notes/pdf`, { headers: token('notes-user') });
    const pdfBytes = new Uint8Array(await pdfOpen.arrayBuffer());
    const pdfHead = new TextDecoder().decode(pdfBytes.slice(0, 5));
    assert(pdfOpen.status === 200, 'F6b: entitled GET /api/paid/notes/pdf → 200');
    assert(
      (pdfOpen.headers.get('content-type') || '').includes('application/pdf'),
      'F6c: PDF response content-type is application/pdf'
    );
    assert(pdfHead === '%PDF-', `F6d: PDF body starts with %PDF- (got "${pdfHead}")`);
    assert(
      (pdfOpen.headers.get('content-disposition') || '').includes('eem-paid-course-notes.pdf'),
      'F6e: Content-Disposition carries eem-paid-course-notes.pdf'
    );
    assert(pdfBytes.length > 30_000, `F6f: PDF is a real document (${pdfBytes.length} bytes > 30,000)`);
    console.log(`      (notes PDF actual size: ${pdfBytes.length} bytes)`);

    // F7: the generated document has real revision-notes bulk.
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageCount = pdfDoc.getPageCount();
    assert(pageCount >= 40, `F7: notes PDF page count ${pageCount} >= 40`);
    console.log(`      (notes PDF actual page count: ${pageCount})`);
  } catch (err) {
    console.error('\n--- Part F server log tail ---\n' + serverLog.slice(-3000));
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ---------------------------------------------------------------------------
// Part C — the bundle proof
// ---------------------------------------------------------------------------

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function partC() {
  console.log('\n--- Part C: client bundle must not contain the paid body ---');
  const distDir = path.join(projectRoot, 'dist');
  const serverBundle = path.join(projectRoot, 'dist-server', 'server.cjs');
  assert(fs.existsSync(distDir), 'C1: dist/ exists (the gate builds before this suite runs)');
  assert(fs.existsSync(serverBundle), 'C2: dist-server/server.cjs exists');

  // Compressed variants (.gz/.br) are derived from the uncompressed files,
  // so scanning every uncompressed file is authoritative.
  const distFiles = walkFiles(distDir).filter((f) => !f.endsWith('.gz') && !f.endsWith('.br'));
  let canaryHits = 0;
  let titleHits = 0;
  const examHits = new Map<string, number>(EXAMPACK_STRINGS.map((s) => [s, 0]));
  for (const file of distFiles) {
    const text = fs.readFileSync(file, 'utf-8');
    if (text.includes(CANARY)) canaryHits += 1;
    if (text.includes(FIXTURE_TITLE_FRAGMENT)) titleHits += 1;
    for (const s of EXAMPACK_STRINGS) if (text.includes(s)) examHits.set(s, (examHits.get(s) || 0) + 1);
  }
  assert(canaryHits === 0, `C3: fixture canary absent from all ${distFiles.length} client bundle files`);
  assert(titleHits === 0, 'C4: fixture lesson title absent from the client bundle');
  for (const s of EXAMPACK_STRINGS) {
    assert(examHits.get(s) === 0, `C6: Exam Pack content absent from the client bundle ("${s.slice(0, 32)}…")`);
  }

  const serverText = fs.readFileSync(serverBundle, 'utf-8');
  assert(serverText.includes(CANARY), 'C5: fixture canary IS present in the server bundle (grep target is real)');
  for (const s of EXAMPACK_STRINGS) {
    assert(serverText.includes(s), `C7: Exam Pack content IS present in the server bundle ("${s.slice(0, 32)}…" — grep target is real)`);
  }
}

// ---------------------------------------------------------------------------

async function main() {
  console.log('======================================================================');
  console.log(' PAID ENTITLEMENTS (T1) — SECURITY PROOF SUITE');
  console.log('======================================================================');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-paid-t1-'));
  try {
    await partA(tmpDir);
    await partB(tmpDir);
    await partD(tmpDir);
    await partE(tmpDir);
    await partF(tmpDir);
    partC();
    console.log(`\nPAID ENTITLEMENT TESTS: ${passCount} passed, 0 failed`);
    process.exit(0);
  } catch (err: any) {
    console.error(`\nPAID ENTITLEMENT TESTS FAILED after ${passCount} passes: ${err?.message || err}`);
    process.exit(1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
