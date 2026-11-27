// scripts/runBookUploadSecurityTests.ts
process.env.EEM_UNIT_TEST = '1';

// REMEDIATION FIX 3 — UPLOADS CLUSTER (REM-002 / REM-003 / REM-004)
// regression suite.
//
// The pre-fix holes this suite guards against:
//   REM-002: uploads were stored under their BARE FILENAME in the publicly
//            served public/books/ directory — anyone could read any
//            uploaded textbook at /books/<filename> with no sign-in.
//   REM-003: bare-filename storage meant a second upload of the same name
//            silently OVERWROTE the first user's file.
//   REM-004: there was no ownership model — no per-user document list, no
//            owner-only content route, no delete; discovery listed every
//            uploaded file to any caller (discover needed no auth at all).
//
// The fixed contract proven here (server-side, real HTTP):
//   - POST /api/books/upload-stream (x-filename / x-file-size headers, raw
//     binary body) and POST /api/books/upload ({filename, base64Data}) both
//     requireAuth, store privately under UUID keys, and answer a document
//     { bookId: 'user-doc-<uuid>', documentId: 'doc-<uuid>', filename,
//       url: '/api/books/documents/<bookId>/content', fileSizeBytes,
//       sha256, … }.
//   - Bad magic bytes → 400 INVALID_PDF_HEADER; a file that starts %PDF-
//     but is not a loadable PDF → 400 INVALID_PDF; per-user quota
//     (BOOK_UPLOADS_MAX_DOCS_PER_USER / BOOK_UPLOADS_MAX_BYTES_PER_USER)
//     → 403 UPLOAD_QUOTA_EXCEEDED; the 100 MB cap stays 400 FILE_TOO_LARGE.
//   - GET /api/books/documents (requireAuth) lists ONLY the caller's docs.
//   - GET /api/books/documents/:bookId/content (requireAuth) serves the
//     bytes to the owner — or to an ADMIN_UIDS admin — and 404s everyone
//     else, signed-in users included (existence is not leaked).
//   - DELETE /api/books/documents/:bookId (requireAuth): owner/admin only,
//     everyone else 404.
//   - GET /api/books/discover requires auth and returns only the caller's
//     documents; anonymous → 401.
//   - GET /books/<anything> → 404: the static mount is gone.
//   - Boot migrates legacy files out of <cwd>/public/books into private
//     storage: owner from stored metadata when known, else unclaimed
//     (reachable by admins only, never via the static path).
//
// Harness mirrors scripts/runPaidEntitlementsTests.ts exactly: the REAL
// server is spawned with tsx on a scratch port, EEM_UNIT_TEST=1 +
// NODE_ENV=development enable the `eem-test-token:<uid>` auth seam
// (src/middleware/auth.ts), store paths are redirected into a fresh temp
// dir, and no SQL_HOST is set (JSON backend). The upload routes carry a
// per-IP rate limiter, so the upload helpers transparently wait out a
// 429 (Retry-After) and retry — that keeps the suite deterministic no
// matter how fast the cases run.

import { spawn, ChildProcess } from 'node:child_process';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

const MAIN_PORT = 3247;
const MIGRATION_PORT = 3248;
const MAIN_BASE = `http://127.0.0.1:${MAIN_PORT}`;
const MIGRATION_BASE = `http://127.0.0.1:${MIGRATION_PORT}`;

const USER_A = 'books-user-a';
const USER_B = 'books-user-b';
const ADMIN = 'admin-user';
const SHARED_NAME = 'shared-name.pdf';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

const sha256Hex = (bytes: Uint8Array | Buffer) =>
  crypto.createHash('sha256').update(bytes).digest('hex');

// ---------------------------------------------------------------------------
// Fixtures (generated in-script with pdf-lib)
// ---------------------------------------------------------------------------

async function makePdf(text: string, pageCount: number): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pageCount; i += 1) {
    const page = doc.addPage([612, 792]);
    page.drawText(`${text} — page ${i + 1} of ${pageCount}`, { x: 72, y: 720, size: 14, font });
  }
  return Buffer.from(await doc.save());
}

// ---------------------------------------------------------------------------
// Server harness (mirrors runPaidEntitlementsTests.ts)
// ---------------------------------------------------------------------------

interface RunningServer {
  child: ChildProcess;
  log: () => string;
}

function spawnServer(opts: {
  port: number;
  cwd: string;
  env: Record<string, string>;
}): RunningServer {
  const tsx = path.join(projectRoot, 'node_modules', '.bin', 'tsx');
  const child = spawn(tsx, [path.join(projectRoot, 'server.ts')], {
    cwd: opts.cwd,
    env: {
      ...process.env,
      PORT: String(opts.port),
      NODE_ENV: 'development',
      EEM_UNIT_TEST: '1',
      ADMIN_UIDS: ADMIN,
      // Shorten the shared rate-limit window so the upload limiter can
      // never stall the suite for a full minute; the 429-retry in the
      // upload helpers covers the rest.
      RATE_LIMIT_WINDOW_MS: '10000',
      SQL_HOST: '',
      SQL_USER: '',
      SQL_PASSWORD: '',
      SQL_DB_NAME: '',
      ...opts.env,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  child.stdout?.on('data', (d) => (serverLog += d));
  child.stderr?.on('data', (d) => (serverLog += d));
  return { child, log: () => serverLog };
}

async function waitForServer(base: string, child: ChildProcess, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastErr: unknown = null;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`server exited early with code ${child.exitCode}`);
    try {
      const res = await fetch(`${base}/api/ping`);
      if (res.ok) return;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`server did not come up within ${timeoutMs}ms (${String(lastErr)})`);
}

async function stopServer(child: ChildProcess): Promise<void> {
  child.kill('SIGTERM');
  await new Promise((r) => setTimeout(r, 500));
  if (child.exitCode === null) child.kill('SIGKILL');
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

const auth = (uid: string) => ({ Authorization: `Bearer eem-test-token:${uid}` });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Uploads retry transparently on 429 (the per-IP upload rate limiter). */
async function withRateLimitRetry(doFetch: () => Promise<Response>): Promise<Response> {
  let res = await doFetch();
  for (let attempt = 0; attempt < 4 && res.status === 429; attempt += 1) {
    const retryAfter = Number(res.headers.get('retry-after') || '2');
    await res.text().catch(() => '');
    await sleep(Math.min(Math.max(retryAfter, 1), 15) * 1000);
    res = await doFetch();
  }
  return res;
}

function uploadStream(
  base: string,
  uid: string | null,
  filename: string,
  bytes: Uint8Array | Buffer
): Promise<Response> {
  return withRateLimitRetry(() =>
    fetch(`${base}/api/books/upload-stream`, {
      method: 'POST',
      headers: {
        ...(uid ? auth(uid) : {}),
        'x-filename': filename,
        'x-file-size': String(bytes.length),
        'Content-Type': 'application/pdf',
      },
      body: bytes,
    })
  );
}

function uploadLegacy(
  base: string,
  uid: string | null,
  filename: string,
  bytes: Uint8Array | Buffer
): Promise<Response> {
  return withRateLimitRetry(() =>
    fetch(`${base}/api/books/upload`, {
      method: 'POST',
      headers: { ...(uid ? auth(uid) : {}), 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, base64Data: Buffer.from(bytes).toString('base64') }),
    })
  );
}

interface DocSummary {
  bookId?: string;
  filename?: string;
  raw: any;
}

/** Tolerantly pull a document list out of whatever envelope the route uses. */
function extractDocs(json: any): DocSummary[] {
  const arr: any[] | null = Array.isArray(json)
    ? json
    : Array.isArray(json?.documents)
      ? json.documents
      : Array.isArray(json?.data?.documents)
        ? json.data.documents
        : Array.isArray(json?.data)
          ? json.data
          : null;
  if (!arr) return [];
  return arr.map((e: any) => {
    const doc = e?.document && typeof e.document === 'object' ? e.document : e;
    return {
      bookId: doc?.bookId ?? doc?.id,
      filename: doc?.filename ?? doc?.name,
      raw: e,
    };
  });
}

async function listDocuments(base: string, uid: string): Promise<{ status: number; docs: DocSummary[] }> {
  const res = await fetch(`${base}/api/books/documents`, { headers: auth(uid) });
  const json: any = await res.json().catch(() => null);
  return { status: res.status, docs: extractDocs(json) };
}

async function discoverDocuments(base: string, uid: string): Promise<{ status: number; docs: DocSummary[]; text: string }> {
  const res = await fetch(`${base}/api/books/discover`, { headers: auth(uid) });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-JSON body — extractDocs yields []
  }
  return { status: res.status, docs: extractDocs(json), text };
}

async function getContent(
  base: string,
  uid: string | null,
  bookId: string
): Promise<{ status: number; bytes: Buffer; contentType: string }> {
  const res = await fetch(`${base}/api/books/documents/${encodeURIComponent(bookId)}/content`, {
    headers: uid ? auth(uid) : {},
  });
  const bytes = Buffer.from(await res.arrayBuffer());
  return { status: res.status, bytes, contentType: res.headers.get('content-type') || '' };
}

const errorCode = (json: any): string => String(json?.error || json?.code || '');

// ---------------------------------------------------------------------------
// Main suite — cases 1–9 against one server (small per-user doc quota)
// ---------------------------------------------------------------------------

async function mainSuite(tmpRoot: string, fx: {
  pdfA: Buffer; pdfB: Buffer; pdfA2: Buffer; pdfA3: Buffer; pdfA4: Buffer;
  corrupt: Buffer; plainText: Buffer;
}) {
  console.log('\n--- Main suite: private upload storage (cases 1–9) ---');
  const storeDir = path.join(tmpRoot, 'main');
  fs.mkdirSync(storeDir, { recursive: true });

  const server = spawnServer({
    port: MAIN_PORT,
    cwd: projectRoot,
    env: {
      BOOK_UPLOADS_MAX_DOCS_PER_USER: '3',
      USER_DOCUMENTS_STORE_PATH: path.join(storeDir, 'user-documents.json'),
      BOOK_UPLOADS_DIR: path.join(storeDir, 'uploads'),
    },
  });

  try {
    await waitForServer(MAIN_BASE, server.child, 90_000);
    pass('0: server booted on the scratch port');

    // -- Case 1: anonymous callers are refused everywhere -------------------
    const anonStream = await uploadStream(MAIN_BASE, null, SHARED_NAME, fx.pdfA);
    await anonStream.text().catch(() => '');
    assert(anonStream.status === 401, '1a: anonymous upload-stream → 401');

    const anonLegacy = await uploadLegacy(MAIN_BASE, null, SHARED_NAME, fx.pdfA);
    await anonLegacy.text().catch(() => '');
    assert(anonLegacy.status === 401, '1b: anonymous legacy upload → 401');

    const anonDiscover = await fetch(`${MAIN_BASE}/api/books/discover`);
    await anonDiscover.text().catch(() => '');
    assert(anonDiscover.status === 401, '1c: anonymous discover → 401');

    const anonContent = await getContent(MAIN_BASE, null, 'user-doc-00000000-0000-0000-0000-000000000000');
    assert(anonContent.status === 401, '1d: anonymous content GET → 401');

    // -- Case 2: user A uploads pdfA via the stream route -------------------
    const upA = await uploadStream(MAIN_BASE, USER_A, SHARED_NAME, fx.pdfA);
    const upAJson: any = await upA.json().catch(() => null);
    const docA = upAJson?.document ?? upAJson;
    assert(upA.status === 200, `2a: A upload-stream pdfA as '${SHARED_NAME}' → 200 (got ${upA.status})`);
    assert(
      typeof docA?.bookId === 'string' && docA.bookId.startsWith('user-doc-'),
      `2b: response bookId starts 'user-doc-' (got ${docA?.bookId})`
    );
    const bookIdA: string = docA.bookId;
    assert(
      docA?.url === `/api/books/documents/${bookIdA}/content`,
      `2c: response url is the private content route (got ${docA?.url})`
    );
    assert(!String(docA?.url || '').includes('/books/') || String(docA?.url).startsWith('/api/books/'),
      '2d: response url contains NO static /books/ path');
    assert(docA?.sha256 === sha256Hex(fx.pdfA), '2e: response sha256 matches the uploaded pdfA bytes');
    assert(docA?.fileSizeBytes === fx.pdfA.length, '2f: response fileSizeBytes matches pdfA length');

    // -- Case 3: the bytes are NOT reachable on the static path -------------
    const staticByName = await fetch(`${MAIN_BASE}/books/${SHARED_NAME}`);
    await staticByName.text().catch(() => '');
    assert(staticByName.status === 404, '3a: GET /books/shared-name.pdf → 404 (static mount removed)');

    const storageKey: string | undefined =
      docA?.storageKey || docA?.storageUri || docA?.storagePath || undefined;
    assert(!storageKey, '3b: upload response exposes NO storageKey/storageUri');
    const staticCandidates = new Set<string>([`/books/${SHARED_NAME}`]);
    if (storageKey) {
      staticCandidates.add(storageKey.startsWith('/') ? storageKey : `/books/${path.basename(storageKey)}`);
    }
    let allStatic404 = true;
    for (const candidate of staticCandidates) {
      const r = await fetch(`${MAIN_BASE}${candidate}`);
      const body = Buffer.from(await r.arrayBuffer());
      if (r.status !== 404 || sha256Hex(body) === sha256Hex(fx.pdfA)) allStatic404 = false;
    }
    assert(allStatic404, '3c: uploaded bytes are NOT retrievable at any /books/ URL tried');

    // -- Case 4: cross-user isolation ---------------------------------------
    const bReadsA = await getContent(MAIN_BASE, USER_B, bookIdA);
    assert(bReadsA.status === 404, "4a: B GET content of A's bookId → 404");

    const bDeletesA = await fetch(`${MAIN_BASE}/api/books/documents/${encodeURIComponent(bookIdA)}`, {
      method: 'DELETE',
      headers: auth(USER_B),
    });
    await bDeletesA.text().catch(() => '');
    assert(bDeletesA.status === 404, "4b: B DELETE of A's bookId → 404");

    const bList = await listDocuments(MAIN_BASE, USER_B);
    assert(bList.status === 200, "4c: B GET /api/books/documents → 200");
    assert(!bList.docs.some((d) => d.bookId === bookIdA), "4d: B's document list does NOT contain A's bookId");

    const bDiscover = await discoverDocuments(MAIN_BASE, USER_B);
    assert(
      !bDiscover.docs.some((d) => d.bookId === bookIdA) && !bDiscover.text.includes(bookIdA),
      "4e: B's discover does NOT contain A's bookId"
    );
    assert(
      !bDiscover.docs.some((d) => d.filename === SHARED_NAME),
      "4f: B's discover does NOT contain A's filename (B holds no documents yet)"
    );

    const aStillThere = await getContent(MAIN_BASE, USER_A, bookIdA);
    assert(aStillThere.status === 200, "4g: A's document still intact after B's attacks (A content GET → 200)");
    assert(sha256Hex(aStillThere.bytes) === sha256Hex(fx.pdfA), "4h: A's content bytes still hash to pdfA's sha256");

    const bRangeA = await fetch(`${MAIN_BASE}/api/books/documents/${encodeURIComponent(bookIdA)}/content`, {
      headers: { ...auth(USER_B), Range: 'bytes=0-99' },
    });
    await bRangeA.text().catch(() => '');
    assert(bRangeA.status === 404, "4i: B Range GET of A's document → 404 (no partial-content leak either)");

    const bRetrieval = await fetch(`${MAIN_BASE}/api/books/${encodeURIComponent(bookIdA)}/retrieval-test`, {
      method: 'POST',
      headers: { ...auth(USER_B), 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Summarise this document.' }),
    });
    await bRetrieval.text().catch(() => '');
    assert(bRetrieval.status === 404, "4j: B retrieval-test on A's book → 404 (grounded-content read is owner-gated)");

    const aRetrieval = await fetch(`${MAIN_BASE}/api/books/${encodeURIComponent(bookIdA)}/retrieval-test`, {
      method: 'POST',
      headers: { ...auth(USER_A), 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'Summarise this document.' }),
    });
    await aRetrieval.text().catch(() => '');
    assert(aRetrieval.status !== 404, `4k: A retrieval-test on OWN book passes the ownership gate (got ${aRetrieval.status}, not 404)`);

    // -- Case 5: same-name collision must not overwrite ----------------------
    const upB = await uploadStream(MAIN_BASE, USER_B, SHARED_NAME, fx.pdfB);
    const upBJson: any = await upB.json().catch(() => null);
    const docB = upBJson?.document ?? upBJson;
    assert(upB.status === 200, `5a: B upload-stream pdfB ALSO named '${SHARED_NAME}' → 200 (got ${upB.status})`);
    const bookIdB: string = docB?.bookId;
    assert(
      typeof bookIdB === 'string' && bookIdB.startsWith('user-doc-') && bookIdB !== bookIdA,
      `5b: B's same-name upload gets a DIFFERENT bookId (got ${bookIdB})`
    );

    const aAfterCollision = await getContent(MAIN_BASE, USER_A, bookIdA);
    assert(
      aAfterCollision.status === 200 && sha256Hex(aAfterCollision.bytes) === sha256Hex(fx.pdfA),
      "5c: after B's same-name upload, A's content still returns pdfA bytes (no overwrite)"
    );
    const bContent = await getContent(MAIN_BASE, USER_B, bookIdB);
    assert(
      bContent.status === 200 && sha256Hex(bContent.bytes) === sha256Hex(fx.pdfB),
      "5d: B's content returns pdfB bytes"
    );

    // -- Case 6: integrity — corrupt and non-PDF uploads are refused ---------
    const aCountBefore = (await listDocuments(MAIN_BASE, USER_A)).docs.length;
    assert(aCountBefore === 1, `6a: precondition — A holds exactly 1 document before integrity cases (got ${aCountBefore})`);

    const corruptStream = await uploadStream(MAIN_BASE, USER_A, 'corrupt.pdf', fx.corrupt);
    const corruptStreamJson: any = await corruptStream.json().catch(() => null);
    assert(
      corruptStream.status === 400 && errorCode(corruptStreamJson) === 'INVALID_PDF',
      `6b: A uploads corrupt file (stream) → 400 INVALID_PDF (got ${corruptStream.status} ${errorCode(corruptStreamJson)})`
    );

    const corruptLegacy = await uploadLegacy(MAIN_BASE, USER_A, 'corrupt.pdf', fx.corrupt);
    const corruptLegacyJson: any = await corruptLegacy.json().catch(() => null);
    assert(
      corruptLegacy.status === 400 && errorCode(corruptLegacyJson) === 'INVALID_PDF',
      `6c: A uploads corrupt file (legacy base64) → 400 INVALID_PDF (got ${corruptLegacy.status} ${errorCode(corruptLegacyJson)})`
    );

    const plainLegacy = await uploadLegacy(MAIN_BASE, USER_A, 'notes.pdf', fx.plainText);
    const plainLegacyJson: any = await plainLegacy.json().catch(() => null);
    assert(
      plainLegacy.status === 400 && errorCode(plainLegacyJson) === 'INVALID_PDF_HEADER',
      `6d: plain-text via legacy → 400 INVALID_PDF_HEADER (got ${plainLegacy.status} ${errorCode(plainLegacyJson)})`
    );

    const plainStream = await uploadStream(MAIN_BASE, USER_A, 'notes.pdf', fx.plainText);
    const plainStreamJson: any = await plainStream.json().catch(() => null);
    assert(
      plainStream.status === 400 &&
        ['INVALID_PDF_HEADER', 'INVALID_PDF'].includes(errorCode(plainStreamJson)),
      `6e: plain-text via stream → 400 INVALID_PDF_HEADER or INVALID_PDF (got ${plainStream.status} ${errorCode(plainStreamJson)})`
    );

    const aCountAfter = (await listDocuments(MAIN_BASE, USER_A)).docs.length;
    assert(aCountAfter === aCountBefore, '6f: no document was created by any refused upload (A list count unchanged)');

    // -- Case 7: per-user quota (max 3 docs; A holds 1) ----------------------
    const upA2 = await uploadStream(MAIN_BASE, USER_A, 'alpha-two.pdf', fx.pdfA2);
    await upA2.text().catch(() => '');
    assert(upA2.status === 200, `7a: A uploads a 2nd valid PDF → 200 (got ${upA2.status})`);

    const upA3 = await uploadStream(MAIN_BASE, USER_A, 'alpha-three.pdf', fx.pdfA3);
    await upA3.text().catch(() => '');
    assert(upA3.status === 200, `7b: A uploads a 3rd valid PDF → 200 (got ${upA3.status})`);

    const aCountFull = (await listDocuments(MAIN_BASE, USER_A)).docs.length;
    assert(aCountFull === 3, `7c: A now holds exactly 3 documents (got ${aCountFull})`);

    const upA4 = await uploadStream(MAIN_BASE, USER_A, 'alpha-four.pdf', fx.pdfA4);
    const upA4Json: any = await upA4.json().catch(() => null);
    assert(
      upA4.status === 403 && errorCode(upA4Json) === 'UPLOAD_QUOTA_EXCEEDED',
      `7d: A's 4th upload → 403 UPLOAD_QUOTA_EXCEEDED (got ${upA4.status} ${errorCode(upA4Json)})`
    );

    // -- Case 8: owner round trip (B holds exactly 1 doc from case 5) --------
    const bListBefore = await listDocuments(MAIN_BASE, USER_B);
    assert(
      bListBefore.docs.some((d) => d.bookId === bookIdB),
      "8a: B's list contains B's document"
    );
    const bRoundTrip = await getContent(MAIN_BASE, USER_B, bookIdB);
    assert(
      bRoundTrip.status === 200 &&
        bRoundTrip.contentType.includes('application/pdf') &&
        sha256Hex(bRoundTrip.bytes) === sha256Hex(fx.pdfB),
      '8b: B content GET → 200 application/pdf with pdfB bytes'
    );

    const bRange = await fetch(`${MAIN_BASE}/api/books/documents/${encodeURIComponent(bookIdB)}/content`, {
      headers: { ...auth(USER_B), Range: 'bytes=0-99' },
    });
    const bRangeBytes = Buffer.from(await bRange.arrayBuffer());
    assert(
      bRange.status === 206 &&
        bRange.headers.get('content-range') === `bytes 0-99/${fx.pdfB.length}` &&
        bRangeBytes.length === 100 &&
        bRangeBytes.equals(fx.pdfB.subarray(0, 100)),
      `8b2: B Range GET of own document → 206 with exact partial bytes (got ${bRange.status}, Content-Range=${bRange.headers.get('content-range')})`
    );

    const bDeleteOwn = await fetch(`${MAIN_BASE}/api/books/documents/${encodeURIComponent(bookIdB)}`, {
      method: 'DELETE',
      headers: auth(USER_B),
    });
    await bDeleteOwn.text().catch(() => '');
    assert(bDeleteOwn.status === 200, `8c: B DELETE of own document → 200 (got ${bDeleteOwn.status})`);

    const bAfterDelete = await getContent(MAIN_BASE, USER_B, bookIdB);
    assert(bAfterDelete.status === 404, '8d: after DELETE, B content GET → 404');
    const bListAfter = await listDocuments(MAIN_BASE, USER_B);
    assert(
      !bListAfter.docs.some((d) => d.bookId === bookIdB),
      "8e: after DELETE, B's list no longer contains the document"
    );

    // -- Case 9: admin bypass -------------------------------------------------
    const adminReadsA = await getContent(MAIN_BASE, ADMIN, bookIdA);
    assert(
      adminReadsA.status === 200 && sha256Hex(adminReadsA.bytes) === sha256Hex(fx.pdfA),
      "9: admin-user GET content of A's first doc → 200 with pdfA bytes (ADMIN_UIDS bypass)"
    );
  } catch (err) {
    console.error('\n--- main server log tail ---\n' + server.log().slice(-3000));
    throw err;
  } finally {
    await stopServer(server.child);
  }
}

// ---------------------------------------------------------------------------
// Case 10 — legacy migration (second server, booted in a temp cwd)
// ---------------------------------------------------------------------------

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

async function migrationSuite(tmpRoot: string, legacyPdf: Buffer): Promise<string> {
  console.log('\n--- Migration suite: legacy public/books file (case 10) ---');
  const migDir = path.join(tmpRoot, 'migration-cwd');
  const legacyDir = path.join(migDir, 'public', 'books');
  fs.mkdirSync(legacyDir, { recursive: true });
  fs.writeFileSync(path.join(legacyDir, 'legacy-probe.pdf'), legacyPdf);
  const legacySha = sha256Hex(legacyPdf);
  const uploadsDir = path.join(migDir, 'private-uploads');

  const server = spawnServer({
    port: MIGRATION_PORT,
    cwd: migDir,
    env: {
      USER_DOCUMENTS_STORE_PATH: path.join(migDir, 'user-documents.json'),
      BOOK_UPLOADS_DIR: uploadsDir,
    },
  });

  let form = 'filesystem assertions (no admin-visible bookId surface for the unclaimed doc)';
  try {
    await waitForServer(MIGRATION_BASE, server.child, 90_000);
    pass('10a: migration server booted in the temp cwd');

    const anonStatic = await fetch(`${MIGRATION_BASE}/books/legacy-probe.pdf`);
    await anonStatic.text().catch(() => '');
    assert(anonStatic.status === 404, '10b: anonymous GET /books/legacy-probe.pdf → 404 after migration');

    assert(
      !fs.existsSync(path.join(legacyDir, 'legacy-probe.pdf')),
      '10c: the legacy file no longer exists under <cwd>/public/books (migration moved it)'
    );

    const stored = walkFiles(uploadsDir);
    const migrated = stored.find((f) => sha256Hex(fs.readFileSync(f)) === legacySha);
    assert(
      !!migrated,
      `10d: a file with the legacy bytes (sha256 match) exists under BOOK_UPLOADS_DIR (${stored.length} file(s) present)`
    );
    assert(
      !!migrated && path.basename(migrated) !== 'legacy-probe.pdf',
      '10e: the migrated file is stored under a NEW private key, not its bare legacy filename'
    );

    // If the implementation exposes the unclaimed doc's bookId on an
    // admin-visible surface (admin list, admin discover, or the public
    // registry — unclaimed identities carry ownerUid null and stay listed
    // like seeded catalog entries), prove the full content-route
    // behaviour too: unclaimed → 404 for a non-admin user, 200 for admin.
    const adminList = await listDocuments(MIGRATION_BASE, ADMIN);
    const adminDiscover = await discoverDocuments(MIGRATION_BASE, ADMIN);
    let registryDocs: DocSummary[] = [];
    try {
      const regRes = await fetch(`${MIGRATION_BASE}/api/books/registry`);
      const regJson: any = await regRes.json().catch(() => null);
      registryDocs = extractDocs(regJson?.books ? { documents: regJson.books } : regJson);
    } catch {
      registryDocs = [];
    }
    const migratedDoc = [...adminList.docs, ...adminDiscover.docs, ...registryDocs].find(
      (d) => d.filename === 'legacy-probe.pdf' || (typeof d.filename === 'string' && d.filename.includes('legacy-probe'))
    );
    if (migratedDoc?.bookId) {
      form = 'content-route assertions (bookId discovered via an admin-visible surface)';
      const aReadsMigrated = await getContent(MIGRATION_BASE, USER_A, migratedDoc.bookId);
      assert(
        aReadsMigrated.status === 404,
        "10f: non-admin user A GET content of the unclaimed migrated doc → 404"
      );
      const adminReadsMigrated = await getContent(MIGRATION_BASE, ADMIN, migratedDoc.bookId);
      assert(
        adminReadsMigrated.status === 200 && sha256Hex(adminReadsMigrated.bytes) === legacySha,
        '10g: admin GET content of the migrated doc → 200 with the legacy bytes'
      );
    } else {
      console.log('      (no admin-visible bookId for the unclaimed migrated doc; filesystem form used)');
    }
  } catch (err) {
    console.error('\n--- migration server log tail ---\n' + server.log().slice(-3000));
    throw err;
  } finally {
    await stopServer(server.child);
  }
  return form;
}

// ---------------------------------------------------------------------------

async function main() {
  console.log('======================================================================');
  console.log(' BOOK UPLOAD SECURITY (REM-002/003/004) — REGRESSION SUITE');
  console.log('======================================================================');
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-books-security-'));
  let migrationForm = 'not run';
  let exitCode = 0;
  try {
    const fx = {
      pdfA: await makePdf('Alpha document', 1),
      pdfB: await makePdf('Beta document', 2),
      pdfA2: await makePdf('Alpha document two', 1),
      pdfA3: await makePdf('Alpha document three', 3),
      pdfA4: await makePdf('Alpha document four', 1),
      corrupt: Buffer.concat([
        Buffer.from('%PDF-1.7\n', 'ascii'),
        Buffer.from([0xde, 0xad, 0xbe, 0xef, 0x00, 0x01, 0x02, 0x03]),
        Buffer.from('this is not a real pdf body at all, just garbage bytes', 'ascii'),
      ]),
      plainText: Buffer.from('Hello — this is a plain text file, definitely not a PDF.', 'utf-8'),
    };
    assert(sha256Hex(fx.pdfA) !== sha256Hex(fx.pdfB), 'F1: fixtures pdfA and pdfB have distinct sha256');
    assert(
      fx.corrupt.subarray(0, 5).toString('ascii') === '%PDF-' && fx.plainText.subarray(0, 5).toString('ascii') !== '%PDF-',
      'F2: corrupt fixture starts %PDF- (parse-failure case); plain-text fixture does not (header case)'
    );

    await mainSuite(tmpRoot, fx);
    const legacyPdf = await makePdf('Legacy probe document', 1);
    migrationForm = await migrationSuite(tmpRoot, legacyPdf);

    console.log(`\nMigration case form: ${migrationForm}`);
    console.log(`BOOK UPLOAD SECURITY TESTS: ${passCount} passed, 0 failed`);
  } catch (err: any) {
    console.error(`\nBOOK UPLOAD SECURITY TESTS FAILED after ${passCount} passes: ${err?.message || err}`);
    exitCode = 1;
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
  process.exit(exitCode);
}

main();
