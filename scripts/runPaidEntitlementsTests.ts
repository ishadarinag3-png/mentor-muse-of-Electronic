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
// Part G proves the Paid Course Phase T3 certificate wiring: the
// progress/lesson route refuses signed-out (401) and unentitled (403)
// callers and records idempotently for entitled ones; the certificate
// status route serves any signed-in user (zero state when unentitled);
// issuing is refused until the full rule is met (all 22 lessons + a
// capstone + a mock pass), then succeeds once with a
// whitespace-collapsed name and a well-formed verify ID; the PUBLIC
// verify route exposes ONLY displayName/courseTitle/issuedDate (never
// the uid) and resolves a lowercase-typed ID; the certificate PDF is
// served to the entitled holder and refused (403) after the entitlement
// is revoked. Since the REM-001 fix, Part G's mock pass is earned
// through a genuine server-graded attempt (the client-reported
// POST /api/paid/progress/mock route is removed and asserted 404).
//
// Part H proves the REM-001 fix itself (server-side grading): the
// audit's certificate-forgery reproduction now fails at the mock step;
// a claimed score is refused at the door (404); the attempt response
// carries no answer-key material; wrong answers grade to the true
// score (0%); a genuine all-correct attempt passes and carries the
// learner to an issued, publicly verifiable certificate; attempt theft
// (another user submitting your attempt), mock mismatch, malformed
// answers and resubmission are all refused; and an attempt whose
// window has closed (limit + grace) is refused ATTEMPT_EXPIRED and
// records nothing.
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
// Part G — Certificate wiring T3 (real server, port 3223)
// ---------------------------------------------------------------------------

const TEST_PORT_G = 3223;
const BASE_G = `http://127.0.0.1:${TEST_PORT_G}`;

async function partG(tmpDir: string) {
  console.log('\n--- Part G: Certificate wiring T3 (real server, separate port) ---');
  const { PAID_LESSONS } = await import('../src/lib/paid/paidLessons.ts');
  const realLessonIds: string[] = PAID_LESSONS.filter((l: any) => !l.isFixture).map((l: any) => l.id);

  let gN = 0;
  const g = (desc: string) => `G${++gN}: ${desc}`;

  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT_G),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-g.json'),
      COMPLETION_STORE_PATH: path.join(tmpDir, 'completion-g.json'),
      CERTIFICATES_STORE_PATH: path.join(tmpDir, 'certificates-g.json'),
      MOCK_ATTEMPTS_STORE_PATH: path.join(tmpDir, 'mock-attempts-g.json'),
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
  const post = (urlPath: string, uid: string | null, body: unknown) =>
    fetch(`${BASE_G}${urlPath}`, {
      method: 'POST',
      headers: uid ? token(uid) : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const LEARNER = 'cert-learner-001';
  const OUTSIDER = 'cert-outsider-001';
  const PRODUCT = 'arduino-circuit-projects';

  try {
    const deadline = Date.now() + 90_000;
    let booted = false;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`Part G server exited early with code ${child.exitCode}`);
      try {
        const res = await fetch(`${BASE_G}/api/ping`);
        if (res.ok) {
          booted = true;
          break;
        }
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert(booted, g('Part G server booted on the scratch port (3223)'));
    assert(realLessonIds.length === 22, g(`paid registry carries exactly 22 real lessons (got ${realLessonIds.length})`));
    const firstLesson = realLessonIds[0];

    // Signed-out: every certificate/progress route requires auth.
    assert((await post('/api/paid/progress/lesson', null, { lessonId: firstLesson })).status === 401,
      g('signed-out POST /api/paid/progress/lesson → 401'));
    // REM-001: the client-reported score route is REMOVED — it answers
    // 404 for everyone, signed out included (there is no route left to
    // authenticate against). Part H proves the replacement flow.
    assert((await post('/api/paid/progress/mock', null, { mockId: 'mock-mcq-full', scorePct: 80 })).status === 404,
      g('signed-out POST /api/paid/progress/mock → 404 (route removed by REM-001)'));
    assert((await fetch(`${BASE_G}/api/paid/certificate`)).status === 401,
      g('signed-out GET /api/paid/certificate → 401'));
    assert((await post('/api/paid/certificate/issue', null, { displayName: 'X' })).status === 401,
      g('signed-out POST /api/paid/certificate/issue → 401'));
    assert((await fetch(`${BASE_G}/api/paid/certificate/pdf`)).status === 401,
      g('signed-out GET /api/paid/certificate/pdf → 401'));

    // Unentitled signed-in user.
    const outLesson = await post('/api/paid/progress/lesson', OUTSIDER, { lessonId: firstLesson });
    const outLessonJson: any = await outLesson.json();
    assert(outLesson.status === 403 && outLessonJson.error === 'NOT_ENTITLED',
      g('unentitled POST progress/lesson (real lesson) → 403 NOT_ENTITLED'));
    const outMock = await post('/api/paid/progress/mock', OUTSIDER, { mockId: 'mock-mcq-full', scorePct: 80 });
    assert(outMock.status === 404,
      g('unentitled POST progress/mock (mock-mcq-full, 80) → 404 (route removed by REM-001)'));
    const outCert = await fetch(`${BASE_G}/api/paid/certificate`, { headers: token(OUTSIDER) });
    const outCertJson: any = await outCert.json();
    assert(outCert.status === 200, g('unentitled GET /api/paid/certificate → 200 (status route never 403s)'));
    assert(outCertJson.certificate?.completedCount === 0, g('unentitled certificate completedCount === 0'));
    assert(outCertJson.certificate?.totalLessons === 22, g('unentitled certificate totalLessons === 22'));
    assert(outCertJson.certificate?.eligible === false, g('unentitled certificate eligible === false'));
    assert(outCertJson.certificate?.issued === null, g('unentitled certificate issued === null'));
    const outIssue = await post('/api/paid/certificate/issue', OUTSIDER, { displayName: 'X' });
    assert(outIssue.status === 403 && (await outIssue.json()).error === 'NOT_ENTITLED',
      g('unentitled POST certificate/issue → 403 NOT_ENTITLED'));
    const outPdf = await fetch(`${BASE_G}/api/paid/certificate/pdf`, { headers: token(OUTSIDER) });
    const outPdfText = await outPdf.text();
    assert(outPdf.status === 404 && JSON.parse(outPdfText).error === 'NO_CERTIFICATE',
      g('unentitled GET certificate/pdf → 404 NO_CERTIFICATE'));
    assert(
      !(outPdf.headers.get('content-type') || '').includes('application/pdf') && !outPdfText.startsWith('%PDF-'),
      g('certificate/pdf refusal is JSON, not PDF bytes')
    );

    // Public verify before any issue — honest 404s, no auth needed.
    const verifyUnknown = await fetch(`${BASE_G}/api/verify/EEM-ABCDEFGH`);
    assert(verifyUnknown.status === 404 && (await verifyUnknown.json()).error === 'NOT_FOUND',
      g('public GET /api/verify/EEM-ABCDEFGH with NO auth → 404 NOT_FOUND'));
    const verifyGarbage = await fetch(`${BASE_G}/api/verify/garbage`);
    assert(verifyGarbage.status === 404 && (await verifyGarbage.json()).error === 'NOT_FOUND',
      g("public GET /api/verify/garbage (malformed) → 404 NOT_FOUND"));

    // Grant the test user the real product via the real admin route.
    const grant = await post('/api/admin/entitlements/grant', 'fixture-admin', { uid: LEARNER, productId: PRODUCT });
    assert(grant.status === 200, g(`admin grants '${PRODUCT}' to the test learner → 200`));

    // Entitled progress: unknown lesson, then idempotent recording.
    const unknownLesson = await post('/api/paid/progress/lesson', LEARNER, { lessonId: 'no-such-paid-lesson' });
    assert(unknownLesson.status === 404 && (await unknownLesson.json()).error === 'UNKNOWN_LESSON',
      g('entitled POST progress/lesson with unknown id → 404 UNKNOWN_LESSON'));
    const mark1 = await post('/api/paid/progress/lesson', LEARNER, { lessonId: firstLesson });
    const mark1Json: any = await mark1.json();
    assert(mark1.status === 200 && mark1Json.alreadyRecorded === false,
      g('entitled POST progress/lesson (real id) → 200 alreadyRecorded false'));
    const mark2 = await post('/api/paid/progress/lesson', LEARNER, { lessonId: firstLesson });
    assert(mark2.status === 200 && (await mark2.json()).alreadyRecorded === true,
      g('repeat POST progress/lesson → 200 alreadyRecorded true'));
    const certAfter1 = await fetch(`${BASE_G}/api/paid/certificate`, { headers: token(LEARNER) });
    const certAfter1Json: any = await certAfter1.json();
    assert(certAfter1Json.certificate?.completedCount === 1, g('GET certificate → completedCount 1'));

    // REM-001: a claimed score is refused at the door — the route is
    // gone even for an entitled caller with a well-formed body, and no
    // mock result exists afterwards. (Input validation for the new
    // attempt endpoints — unknown mock, viva refusal, malformed
    // answers — is proven in Part H.)
    assert((await post('/api/paid/progress/mock', LEARNER, { mockId: 'mock-mcq-full', scorePct: 100 })).status === 404,
      g('entitled POST progress/mock claiming 100 → 404 (route removed by REM-001)'));
    const certAfterClaim = await fetch(`${BASE_G}/api/paid/certificate`, { headers: token(LEARNER) });
    assert((await certAfterClaim.json()).certificate?.mockPass === false,
      g('GET certificate → mockPass still false after the refused claim'));

    // Issue too early.
    const earlyIssue = await post('/api/paid/certificate/issue', LEARNER, { displayName: 'Test Learner' });
    const earlyIssueJson: any = await earlyIssue.json();
    assert(earlyIssue.status === 403 && earlyIssueJson.error === 'NOT_ELIGIBLE',
      g('issue before the rule is met → 403 NOT_ELIGIBLE'));
    assert(earlyIssueJson.eligibility?.completedCount === 1,
      g('NOT_ELIGIBLE body carries eligibility with completedCount === 1'));

    // Complete the remaining 21 lessons.
    let remainingOk = true;
    for (const id of realLessonIds.slice(1)) {
      const r = await post('/api/paid/progress/lesson', LEARNER, { lessonId: id });
      if (r.status !== 200) remainingOk = false;
    }
    assert(remainingOk, g('remaining 21 lessons each marked complete → 200'));
    const certFull = await fetch(`${BASE_G}/api/paid/certificate`, { headers: token(LEARNER) });
    const certFullJson: any = await certFull.json();
    assert(certFullJson.certificate?.completedCount === 22, g('GET certificate → completedCount 22'));
    assert(certFullJson.certificate?.capstoneCompleted === true, g('GET certificate → capstoneCompleted true'));
    assert(certFullJson.certificate?.eligible === false, g('GET certificate → eligible still false (no mock pass yet)'));

    // A genuine server-graded mock pass flips eligibility: start an
    // attempt, answer every served question correctly (the key is
    // looked up in-process from the Exam Pack data — the HTTP attempt
    // response itself carries no key, as Part H proves), submit.
    const { EXAM_PACK_MCQ_SETS } = await import('../src/lib/paid/exampack/examPackData.ts');
    const keyById = new Map<string, number>();
    for (const s of EXAM_PACK_MCQ_SETS) for (const q of s.questions) keyById.set(q.id, q.correctIndex);
    const attemptRes = await post('/api/paid/exampack/mocks/mock-mcq-full/attempt', LEARNER, {});
    const attemptJson: any = await attemptRes.json();
    assert(attemptRes.status === 200 && attemptJson.attempt?.questions?.length === 20,
      g('POST exampack attempt (mock-mcq-full) → 200 with 20 served questions'));
    const correctAnswers = (attemptJson.attempt.questions as any[]).map((q) => keyById.get(q.id));
    const mockPassRes = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: attemptJson.attempt.id,
      answers: correctAnswers,
    });
    const mockPassJson: any = await mockPassRes.json();
    assert(mockPassRes.status === 200 && mockPassJson.result?.passed === true && mockPassJson.result?.scorePct === 100,
      g('server-graded submit (all correct) → 200 result.passed true at 100%'));
    const certEligible = await fetch(`${BASE_G}/api/paid/certificate`, { headers: token(LEARNER) });
    assert((await certEligible.json()).certificate?.eligible === true, g('GET certificate → eligible true'));

    // Issue: blank name refused; padded name collapsed; re-issue stable.
    const blankIssue = await post('/api/paid/certificate/issue', LEARNER, { displayName: '   ' });
    assert(blankIssue.status === 400 && (await blankIssue.json()).error === 'INVALID_NAME',
      g("issue with displayName '   ' → 400 INVALID_NAME"));
    const issue = await post('/api/paid/certificate/issue', LEARNER, { displayName: '  Test   Learner ' });
    const issueJson: any = await issue.json();
    assert(issue.status === 200 && issueJson.certificate?.displayName === 'Test Learner',
      g("issue with '  Test   Learner ' → 200, displayName collapsed to 'Test Learner'"));
    const verifyId: string = issueJson.certificate?.verifyId || '';
    assert(/^EEM-[A-Z2-9]{8}$/.test(verifyId), g(`issued verifyId matches /^EEM-[A-Z2-9]{8}$/ (got ${verifyId})`));
    const reissue = await post('/api/paid/certificate/issue', LEARNER, { displayName: 'Test Learner' });
    const reissueJson: any = await reissue.json();
    assert(reissue.status === 200 && reissueJson.alreadyIssued === true, g('re-issue → 200 alreadyIssued true'));
    assert(reissueJson.certificate?.verifyId === verifyId, g('re-issue returns the SAME verifyId'));

    // Public verify: exact public shape, no uid leak, case-insensitive.
    const verify = await fetch(`${BASE_G}/api/verify/${verifyId}`);
    const verifyText = await verify.text();
    const verifyJson: any = JSON.parse(verifyText);
    assert(verify.status === 200 && verifyJson.success === true, g('public verify of the issued ID with NO auth → 200'));
    assert(
      JSON.stringify(Object.keys(verifyJson.certificate || {}).sort()) ===
        JSON.stringify(['courseTitle', 'displayName', 'issuedDate']),
      g("public verify certificate keys deep-equal ['courseTitle','displayName','issuedDate']")
    );
    assert(
      verifyJson.disclaimer === 'Certificate of completion — not an accredited qualification',
      g('public verify carries the certificate disclaimer')
    );
    assert(!verifyText.includes(LEARNER), g('public verify response does NOT contain the uid'));
    const verifyLower = await fetch(`${BASE_G}/api/verify/${verifyId.toLowerCase()}`);
    assert(verifyLower.status === 200, g('public verify with a lowercase ID → 200'));

    // Certificate PDF for the entitled holder.
    const certPdf = await fetch(`${BASE_G}/api/paid/certificate/pdf`, { headers: token(LEARNER) });
    const certPdfBytes = new Uint8Array(await certPdf.arrayBuffer());
    const certPdfHead = new TextDecoder().decode(certPdfBytes.slice(0, 5));
    assert(certPdf.status === 200, g('entitled GET certificate/pdf → 200'));
    assert((certPdf.headers.get('content-type') || '').includes('application/pdf'),
      g('certificate PDF content-type is application/pdf'));
    assert(certPdfHead === '%PDF-', g(`certificate PDF body starts with %PDF- (got "${certPdfHead}")`));
    assert((certPdf.headers.get('content-disposition') || '').includes(verifyId),
      g('certificate PDF Content-Disposition contains the verifyId'));

    // Revoke: the PDF and further progress recording close again.
    const revoke = await post('/api/admin/entitlements/revoke', 'fixture-admin', { uid: LEARNER, productId: PRODUCT });
    assert(revoke.status === 200, g('admin revoke of the learner → 200'));
    const pdfAfterRevoke = await fetch(`${BASE_G}/api/paid/certificate/pdf`, { headers: token(LEARNER) });
    assert(pdfAfterRevoke.status === 403, g('after revoke, GET certificate/pdf → 403'));
    const lessonAfterRevoke = await post('/api/paid/progress/lesson', LEARNER, { lessonId: firstLesson });
    assert(lessonAfterRevoke.status === 403, g('after revoke, POST progress/lesson → 403'));
  } catch (err) {
    console.error('\n--- Part G server log tail ---\n' + serverLog.slice(-3000));
    throw err;
  } finally {
    child.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 500));
    if (child.exitCode === null) child.kill('SIGKILL');
  }
}

// ---------------------------------------------------------------------------
// Part H — REM-001 server-side grading (real server, port 3224)
// ---------------------------------------------------------------------------

const TEST_PORT_H = 3224;
const BASE_H = `http://127.0.0.1:${TEST_PORT_H}`;

async function partH(tmpDir: string) {
  console.log('\n--- Part H: REM-001 server-side grading (real server, separate port) ---');
  const { PAID_LESSONS } = await import('../src/lib/paid/paidLessons.ts');
  const { EXAM_PACK_MCQ_SETS } = await import('../src/lib/paid/exampack/examPackData.ts');
  const realLessonIds: string[] = PAID_LESSONS.filter((l: any) => !l.isFixture).map((l: any) => l.id);
  const keyById = new Map<string, { correctIndex: number; optionCount: number }>();
  for (const s of EXAM_PACK_MCQ_SETS) {
    for (const q of s.questions) keyById.set(q.id, { correctIndex: q.correctIndex, optionCount: q.options.length });
  }

  let hN = 0;
  const h = (desc: string) => `H${++hN}: ${desc}`;

  const attemptsPath = path.join(tmpDir, 'mock-attempts-h.json');
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, ['server.ts'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(TEST_PORT_H),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ENTITLEMENTS_STORE_PATH: path.join(tmpDir, 'entitlements-h.json'),
      COMPLETION_STORE_PATH: path.join(tmpDir, 'completion-h.json'),
      CERTIFICATES_STORE_PATH: path.join(tmpDir, 'certificates-h.json'),
      MOCK_ATTEMPTS_STORE_PATH: attemptsPath,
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
  const post = (urlPath: string, uid: string | null, body: unknown) =>
    fetch(`${BASE_H}${urlPath}`, {
      method: 'POST',
      headers: uid ? token(uid) : { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  const certOf = async (uid: string) => {
    const res = await fetch(`${BASE_H}/api/paid/certificate`, { headers: token(uid) });
    return (await res.json()).certificate;
  };

  const PRODUCT = 'arduino-circuit-projects';
  const FORGER = 'rem-forger';
  const LEARNER = 'rem-learner';
  const THIEF = 'rem-thief';
  const LATE = 'rem-late';
  const OUTSIDER = 'rem-outsider';

  try {
    const deadline = Date.now() + 90_000;
    let booted = false;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) throw new Error(`Part H server exited early with code ${child.exitCode}`);
      try {
        const res = await fetch(`${BASE_H}/api/ping`);
        if (res.ok) {
          booted = true;
          break;
        }
      } catch {
        // not up yet
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
    assert(booted, h('Part H server booted on the scratch port (3224)'));

    // Grant the four working users the real product via the admin route.
    for (const uid of [FORGER, LEARNER, THIEF, LATE]) {
      const grant = await post('/api/admin/entitlements/grant', 'fixture-admin', { uid, productId: PRODUCT });
      assert(grant.status === 200, h(`admin grants '${PRODUCT}' to ${uid} → 200`));
    }

    // (a) The audit's REM-001 reproduction, step for step, now FAILS at
    // the mock step: the claimed 100% is refused at the door (404), so
    // even with all 22 lessons self-marked the certificate rule cannot
    // be met and issuing refuses.
    const claim = await post('/api/paid/progress/mock', FORGER, { mockId: 'mock-mcq-full', scorePct: 100 });
    assert(claim.status === 404, h('REM-001 reproduction: POST progress/mock claiming scorePct=100 → 404 (route removed)'));
    let lessonsOk = true;
    for (const id of realLessonIds) {
      const r = await post('/api/paid/progress/lesson', FORGER, { lessonId: id });
      if (r.status !== 200) lessonsOk = false;
    }
    assert(lessonsOk && realLessonIds.length === 22, h('forger self-marks all 22 lessons → 200 each (lesson self-marking unchanged, by design)'));
    const forgerCert = await certOf(FORGER);
    assert(forgerCert?.completedCount === 22 && forgerCert?.mockPass === false && forgerCert?.eligible === false,
      h('forger certificate state: 22/22 lessons, mockPass false, eligible false'));
    const forgeIssue = await post('/api/paid/certificate/issue', FORGER, { displayName: 'Probe Forged Cert' });
    assert(forgeIssue.status === 403 && (await forgeIssue.json()).error === 'NOT_ELIGIBLE',
      h('REM-001 reproduction: certificate issue from claims only → 403 NOT_ELIGIBLE (no forged certificate)'));

    // Attempt-endpoint boundaries.
    assert((await post('/api/paid/exampack/mocks/mock-mcq-full/attempt', null, {})).status === 401,
      h('signed-out POST attempt → 401'));
    const outAttempt = await post('/api/paid/exampack/mocks/mock-mcq-full/attempt', OUTSIDER, {});
    assert(outAttempt.status === 403 && (await outAttempt.json()).error === 'NOT_ENTITLED',
      h('unentitled POST attempt → 403 NOT_ENTITLED'));
    const unknownAttempt = await post('/api/paid/exampack/mocks/mock-nope/attempt', LEARNER, {});
    assert(unknownAttempt.status === 404 && (await unknownAttempt.json()).error === 'UNKNOWN_MOCK',
      h('POST attempt for unknown mock → 404 UNKNOWN_MOCK'));
    const vivaAttempt = await post('/api/paid/exampack/mocks/mock-viva-paid/attempt', FORGER, {});
    assert(vivaAttempt.status === 400 && (await vivaAttempt.json()).error === 'MOCK_NOT_GRADED',
      h('POST attempt for the self-checked viva mock → 400 MOCK_NOT_GRADED (never server-graded)'));
    assert((await certOf(FORGER))?.mockPass === false,
      h('viva refusal leaves mockPass false (the viva can never satisfy the rule)'));

    // (f) The attempt response carries NO answer-key material, and its
    // questions are exactly the key-free shape.
    const createRes = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/attempt', LEARNER, {});
    const createText = await createRes.text();
    const createJson: any = JSON.parse(createText);
    assert(createRes.status === 200, h('LEARNER starts mock-mcq-p1-focus attempt → 200'));
    const served: any[] = createJson.attempt?.questions || [];
    assert(served.length === 15, h(`attempt serves the composition's 15 questions (got ${served.length})`));
    assert(!createText.includes('"correctIndex"'), h('attempt response contains NO "correctIndex" key anywhere'));
    assert(!createText.includes('"explanation"'), h('attempt response contains NO "explanation" key anywhere'));
    assert(!createText.includes('"hint"'), h('attempt response contains NO "hint" key anywhere'));
    const allowedKeys = JSON.stringify(['difficulty', 'id', 'lessonId', 'options', 'question', 'setTitle']);
    assert(
      served.every((q) => JSON.stringify(Object.keys(q).sort()) === allowedKeys),
      h('every served question has EXACTLY the key-free field set {difficulty,id,lessonId,options,question,setTitle}')
    );
    assert(
      served.every((q) => Array.isArray(q.options) && q.options.length >= 2 && typeof q.question === 'string'),
      h('served questions are usable (question text + full options present)')
    );

    // (c) Wrong answers grade to the TRUE score: all-wrong → 0%, no pass.
    const wrongAnswers = served.map((q) => {
      const k = keyById.get(q.id)!;
      return (k.correctIndex + 1) % k.optionCount;
    });
    const wrongSubmit = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/submit', LEARNER, {
      attemptId: createJson.attempt.id,
      answers: wrongAnswers,
    });
    const wrongJson: any = await wrongSubmit.json();
    assert(wrongSubmit.status === 200, h('all-wrong submit → 200 (graded, not refused)'));
    assert(wrongJson.result?.scorePct === 0 && wrongJson.result?.correctCount === 0,
      h(`all-wrong grades to the true score: scorePct 0, correctCount 0 (got ${wrongJson.result?.scorePct}/${wrongJson.result?.correctCount})`));
    assert(wrongJson.result?.passed === false, h('all-wrong result passed === false'));
    assert(
      Array.isArray(wrongJson.result?.feedback) &&
        wrongJson.result.feedback.length === 15 &&
        wrongJson.result.feedback.every((f: any) => f.correct === false),
      h('feedback covers all 15 questions, every one marked incorrect')
    );
    assert((await certOf(LEARNER))?.mockPass === false, h('after the 0% attempt, certificate mockPass still false'));

    // (d) Attempt theft + mismatch + malformed submissions.
    const attempt2Res = await post('/api/paid/exampack/mocks/mock-mcq-full/attempt', LEARNER, {});
    const attempt2Json: any = await attempt2Res.json();
    assert(attempt2Res.status === 200 && attempt2Json.attempt?.questions?.length === 20,
      h('LEARNER starts mock-mcq-full attempt → 200 with 20 questions'));
    const attempt2Id: string = attempt2Json.attempt.id;
    const served2: any[] = attempt2Json.attempt.questions;
    const correctAnswers2 = served2.map((q) => keyById.get(q.id)!.correctIndex);

    const theft = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', THIEF, {
      attemptId: attempt2Id,
      answers: correctAnswers2,
    });
    assert(theft.status === 403 && (await theft.json()).error === 'ATTEMPT_NOT_OWNED',
      h("THIEF submitting LEARNER's attempt (with all-correct answers) → 403 ATTEMPT_NOT_OWNED"));
    const mismatch = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/submit', LEARNER, {
      attemptId: attempt2Id,
      answers: correctAnswers2,
    });
    assert(mismatch.status === 400 && (await mismatch.json()).error === 'ATTEMPT_MOCK_MISMATCH',
      h('submitting an attempt under a different mock → 400 ATTEMPT_MOCK_MISMATCH'));
    const badIndex = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: attempt2Id,
      answers: [999, ...correctAnswers2.slice(1)],
    });
    assert(badIndex.status === 400 && (await badIndex.json()).error === 'INVALID_ANSWERS',
      h('answer index 999 (out of range) → 400 INVALID_ANSWERS'));
    const badShape = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: attempt2Id,
      answers: 'all-correct-trust-me',
    });
    assert(badShape.status === 400 && (await badShape.json()).error === 'INVALID_ANSWERS',
      h('answers as a string → 400 INVALID_ANSWERS'));
    const ghost = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: 'att_00000000-0000-0000-0000-000000000000',
      answers: correctAnswers2,
    });
    assert(ghost.status === 404 && (await ghost.json()).error === 'ATTEMPT_NOT_FOUND',
      h('submitting a non-existent attempt → 404 ATTEMPT_NOT_FOUND'));

    // (b) The genuine pass: the owner submits all-correct answers and
    // the server-graded pass satisfies the mock condition end-to-end.
    const passSubmit = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: attempt2Id,
      answers: correctAnswers2,
    });
    const passJson: any = await passSubmit.json();
    assert(passSubmit.status === 200, h('owner submits the attempt after the refused attacks → 200 (attempt survived them)'));
    assert(passJson.result?.scorePct === 100 && passJson.result?.passed === true,
      h(`genuine all-correct submit → scorePct 100, passed true (got ${passJson.result?.scorePct})`));
    assert(
      Array.isArray(passJson.result?.feedback) &&
        passJson.result.feedback.length === 20 &&
        passJson.result.feedback.every(
          (f: any) => f.correct === true && typeof f.correctIndex === 'number' && typeof f.explanation === 'string'
        ),
      h('post-submit feedback discloses correctIndex + explanation per question (key revealed only after grading)')
    );

    // (e) Resubmission of the closed attempt is refused.
    const resubmit = await post('/api/paid/exampack/mocks/mock-mcq-full/submit', LEARNER, {
      attemptId: attempt2Id,
      answers: correctAnswers2,
    });
    assert(resubmit.status === 409 && (await resubmit.json()).error === 'ATTEMPT_CLOSED',
      h('resubmitting the graded attempt → 409 ATTEMPT_CLOSED'));

    // End-to-end: lessons + the graded pass → issue → public verify.
    let learnerLessonsOk = true;
    for (const id of realLessonIds) {
      const r = await post('/api/paid/progress/lesson', LEARNER, { lessonId: id });
      if (r.status !== 200) learnerLessonsOk = false;
    }
    assert(learnerLessonsOk, h('LEARNER marks all 22 lessons → 200 each'));
    const learnerCert = await certOf(LEARNER);
    assert(learnerCert?.mockPass === true && learnerCert?.eligible === true,
      h('LEARNER certificate state: mockPass true (server-graded), eligible true'));
    const issue = await post('/api/paid/certificate/issue', LEARNER, { displayName: 'Remediation Learner' });
    const issueJson: any = await issue.json();
    assert(issue.status === 200 && /^EEM-[A-Z2-9]{8}$/.test(issueJson.certificate?.verifyId || ''),
      h(`certificate issued on the graded pass → 200, verifyId ${issueJson.certificate?.verifyId}`));
    const verify = await fetch(`${BASE_H}/api/verify/${issueJson.certificate?.verifyId}`);
    assert(verify.status === 200 && (await verify.json()).certificate?.displayName === 'Remediation Learner',
      h('public verify of the honestly earned certificate → 200'));

    // (g) The late rule: an attempt whose window (limit + grace) has
    // closed is refused ATTEMPT_EXPIRED and records nothing. The
    // attempt's expiresAt is moved into the past in the JSON store —
    // the store is re-read on every operation, so the server sees it.
    const lateRes = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/attempt', LATE, {});
    const lateJson: any = await lateRes.json();
    assert(lateRes.status === 200, h('LATE starts an attempt → 200'));
    const lateServed: any[] = lateJson.attempt.questions;
    const lateCorrect = lateServed.map((q) => keyById.get(q.id)!.correctIndex);
    const storeData = JSON.parse(fs.readFileSync(attemptsPath, 'utf-8'));
    const stored = (storeData.attempts as any[]).find((a) => a.id === lateJson.attempt.id);
    assert(!!stored && stored.status === 'open', h('the open attempt is present in the store before tampering'));
    stored.expiresAt = new Date(Date.now() - 60_000).toISOString();
    fs.writeFileSync(attemptsPath, JSON.stringify(storeData, null, 2), 'utf-8');
    const lateSubmit = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/submit', LATE, {
      attemptId: lateJson.attempt.id,
      answers: lateCorrect,
    });
    assert(lateSubmit.status === 410 && (await lateSubmit.json()).error === 'ATTEMPT_EXPIRED',
      h('submitting after the window closed (all-correct answers) → 410 ATTEMPT_EXPIRED'));
    const lateAgain = await post('/api/paid/exampack/mocks/mock-mcq-p1-focus/submit', LATE, {
      attemptId: lateJson.attempt.id,
      answers: lateCorrect,
    });
    assert(lateAgain.status === 410 && (await lateAgain.json()).error === 'ATTEMPT_EXPIRED',
      h('the expired attempt stays refused on a second submit → 410'));
    const lateCert = await certOf(LATE);
    assert(lateCert?.mockPass === false && lateCert?.completedCount === 0,
      h('the expired attempt recorded NOTHING (mockPass false, no progress)'));
    const storeAfter = JSON.parse(fs.readFileSync(attemptsPath, 'utf-8'));
    const storedAfter = (storeAfter.attempts as any[]).find((a) => a.id === lateJson.attempt.id);
    assert(storedAfter?.status === 'expired', h('the attempt is closed as expired in the store'));
  } catch (err) {
    console.error('\n--- Part H server log tail ---\n' + serverLog.slice(-3000));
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
    await partG(tmpDir);
    await partH(tmpDir);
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
