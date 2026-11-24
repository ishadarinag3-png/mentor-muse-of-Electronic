// scripts/runCertificateCoreTests.ts
//
// Paid Course Phase T3 (Stage 1) — certificate CORE proof suite.
// STANDALONE by design: runAllTests.mjs is a shared file this stage must
// not edit, so this suite is run directly —
//     npx tsx scripts/runCertificateCoreTests.ts
// — and the wiring stage may register it in the runner later.
//
// What it proves, in-process against throwaway JSON stores (no server
// boot: the certificate modules are imported by no route yet):
//   Part A — the completion store: entitlement is enforced inside the
//            module's write functions; unknown lesson/mock ids and bad
//            scores are refused; lesson marks are idempotent; a mock
//            attempt is stored with its authored pass mark and verdict
//            (the self-checked viva mock can never count as a pass).
//   Part B — the eligibility truth table (pure function, synthetic
//            states): all-lessons + capstone + mock-pass, each axis
//            failing independently in the report.
//   Part C — issuance + public verify: ineligible / unentitled /
//            revoked-after-completion refusals, name normalisation, the
//            EEM- verify ID format, idempotent re-issue, and that the
//            public projection carries ONLY name/course/date.
//   Part D — verify-ID uniqueness across 50 issued certificates.
//   Part E — the certificate PDF: a real one-page PDF whose extracted
//            text contains the learner name, course title, award date,
//            verify ID and the not-an-accredited-qualification line.
//
// The Postgres backends are not exercised (no database exists in this
// environment — the same honest limit as T1); the JSON backends are the
// ones proven here.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

process.env.EEM_UNIT_TEST = '1';
delete process.env.SQL_HOST; // deterministic: JSON backends for this suite

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eem-cert-core-'));
process.env.ENTITLEMENTS_STORE_PATH = path.join(tmpDir, 'entitlements.json');
process.env.COMPLETION_STORE_PATH = path.join(tmpDir, 'completion.json');
process.env.CERTIFICATES_STORE_PATH = path.join(tmpDir, 'certificates.json');

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}

function extractPdfText(bytes: Uint8Array): string {
  const buf = Buffer.from(bytes);
  let text = buf.toString('latin1');
  let idx = 0;
  for (;;) {
    const s = buf.indexOf('stream', idx);
    if (s < 0) break;
    let start = s + 'stream'.length;
    if (buf[start] === 0x0d) start += 1;
    if (buf[start] === 0x0a) start += 1;
    const e = buf.indexOf('endstream', start);
    if (e < 0) break;
    try {
      text += zlib.inflateSync(buf.subarray(start, e)).toString('latin1');
    } catch {
      /* not a flate stream — the raw scan above already covered it */
    }
    idx = e + 'endstream'.length;
  }
  // pdf-lib writes drawn text as hex strings (<…> Tj): decode them so the
  // assertions below search the words a reader would see.
  text = text.replace(/<([0-9A-Fa-f]{2}(?:\s*[0-9A-Fa-f]{2})*)>\s*Tj/g, (_m, hex: string) =>
    Buffer.from(hex.replace(/\s+/g, ''), 'hex').toString('latin1'),
  );
  return text;
}

async function main() {
  const entitlements = await import('../src/lib/paid/entitlements');
  const completion = await import('../src/lib/paid/completion');
  const certificates = await import('../src/lib/paid/certificates');
  const certificatePdf = await import('../src/lib/paid/certificatePdf');
  const { PDFDocument } = await import('pdf-lib');

  const PRODUCT = completion.PAID_COURSE_PRODUCT_ID;
  const LESSONS = completion.PAID_COURSE_LESSON_IDS;
  const CAPSTONES = certificates.CAPSTONE_LESSON_IDS;

  assert(completion.completionStoreBackend() === 'json-file', 'A0: completion store on the JSON backend (no SQL_HOST)');
  assert(LESSONS.length === 22, `A0: registry holds the 22 authored paid lessons (got ${LESSONS.length})`);
  assert(CAPSTONES.length === 2 && CAPSTONES.every((id) => LESSONS.includes(id)), 'A0: both capstone ids are course lessons');

  const NONE = 'cert-user-none';
  const PARTIAL = 'cert-user-partial';
  const FULL = 'cert-user-full';
  const REVOKED = 'cert-user-revoked';

  // --- Part A: completion store -------------------------------------------
  const a2 = await completion.markLessonComplete(NONE, LESSONS[0]);
  assert(!a2.ok && a2.error === 'NOT_ENTITLED', 'A2: unentitled user cannot record a lesson completion');

  await entitlements.grantEntitlement({ uid: PARTIAL, productId: PRODUCT, provider: 'fixture' });
  const a3 = await completion.markLessonComplete(PARTIAL, 'no-such-lesson');
  assert(!a3.ok && a3.error === 'UNKNOWN_LESSON', 'A3: unknown lesson id refused');
  const a4 = await completion.markLessonComplete(PARTIAL, 'fixture-entitlement-canary');
  assert(!a4.ok && a4.error === 'UNKNOWN_LESSON', 'A4: the fixture lesson is not a course lesson');

  const a5 = await completion.markLessonComplete(PARTIAL, LESSONS[0]);
  assert(a5.ok && !a5.alreadyRecorded, 'A5: entitled user records a first completion');
  const a6 = await completion.markLessonComplete(PARTIAL, LESSONS[0]);
  const stateA6 = await completion.getCompletionState(PARTIAL);
  assert(a6.ok && a6.alreadyRecorded && stateA6.completedLessonIds.length === 1, 'A6: re-marking is idempotent (still 1 completion)');

  const a7 = await completion.recordMockPass(NONE, 'mock-mcq-full', 90);
  assert(!a7.ok && a7.error === 'NOT_ENTITLED', 'A7: unentitled user cannot record a mock result');
  const a8 = await completion.recordMockPass(PARTIAL, 'no-such-mock', 90);
  assert(!a8.ok && a8.error === 'UNKNOWN_MOCK', 'A8: unknown mock id refused');
  const a9 = await completion.recordMockPass(PARTIAL, 'mock-mcq-full', 101);
  assert(!a9.ok && a9.error === 'INVALID_SCORE', 'A9: score above 100 refused');

  const a10 = await completion.recordMockPass(PARTIAL, 'mock-viva-paid', 100);
  assert(a10.ok && a10.record.passed === false && a10.record.passPercent === null, 'A10: viva mock at 100% is recorded but can never be a pass (no authored pass mark)');
  const a11 = await completion.recordMockPass(PARTIAL, 'mock-mcq-full', 59);
  assert(a11.ok && a11.record.passed === false && a11.record.passPercent === 60, 'A11: 59% against a 60% pass mark fails, pass mark stored on the record');
  const a12 = await completion.recordMockPass(PARTIAL, 'mock-mcq-full', 60);
  assert(a12.ok && a12.record.passed === true, 'A12: 60% against a 60% pass mark passes');

  const stateA = await completion.getCompletionState(PARTIAL);
  assert(stateA.hasMockPass && stateA.firstMockPass?.mockId === 'mock-mcq-full' && stateA.mockResults.length === 3, 'A13: completion state aggregates attempts and finds the pass');

  // --- Part B: eligibility truth table (synthetic states) -------------------
  const stateWith = (lessonIds: string[], hasMockPass: boolean): completion.CompletionState => ({
    uid: 'synthetic',
    productId: PRODUCT,
    completedLessonIds: [...lessonIds].sort(),
    mockResults: [],
    hasMockPass,
    firstMockPass: null,
  });

  const b1 = certificates.evaluateEligibility(stateWith([], false));
  assert(!b1.eligible && b1.missingLessonIds.length === 22 && !b1.capstoneCompleted && !b1.mockPass, 'B1: empty state is not eligible (all three axes fail)');
  const b2 = certificates.evaluateEligibility(stateWith(LESSONS, false));
  assert(!b2.eligible && b2.missingLessonIds.length === 0 && b2.capstoneCompleted && !b2.mockPass, 'B2: all lessons without a mock pass is not eligible');
  assert(certificates.isEligible(stateWith(LESSONS, true)), 'B3: all lessons + capstone + mock pass IS eligible');
  const ordinary = LESSONS.find((id) => !CAPSTONES.includes(id))!;
  const b4 = certificates.evaluateEligibility(stateWith(LESSONS.filter((id) => id !== ordinary), true));
  assert(!b4.eligible && b4.missingLessonIds.length === 1 && b4.missingLessonIds[0] === ordinary, 'B4: one ordinary lesson missing is not eligible');
  const b5 = certificates.evaluateEligibility(stateWith(LESSONS.filter((id) => !CAPSTONES.includes(id)), true));
  assert(!b5.eligible && !b5.capstoneCompleted && CAPSTONES.every((id) => b5.missingLessonIds.includes(id)), 'B5: both capstones missing fails the capstone axis');
  const b6 = certificates.evaluateEligibility(stateWith(LESSONS.filter((id) => id !== CAPSTONES[1]), true));
  assert(!b6.eligible && b6.capstoneCompleted && b6.completedCapstoneIds.length === 1 && b6.missingLessonIds[0] === CAPSTONES[1], 'B6: one capstone done satisfies the capstone axis; the other still blocks as a missing lesson');

  // --- Part C: issuance + verify --------------------------------------------
  const c1 = await certificates.issueCertificate(PARTIAL, 'Partial Learner');
  assert(!c1.ok && c1.error === 'NOT_ELIGIBLE' && c1.eligibility !== undefined && c1.eligibility.missingLessonIds.length === 21, 'C1: entitled but incomplete user is refused NOT_ELIGIBLE with the missing list');
  const c2 = await certificates.issueCertificate(NONE, 'No Entitlement');
  assert(!c2.ok && c2.error === 'NOT_ENTITLED', 'C2: unentitled user is refused NOT_ENTITLED');

  await entitlements.grantEntitlement({ uid: FULL, productId: PRODUCT, provider: 'fixture' });
  const c3 = await certificates.issueCertificate(FULL, '   ');
  assert(!c3.ok && c3.error === 'INVALID_NAME', 'C3: blank display name refused');

  for (const id of LESSONS) {
    const r = await completion.markLessonComplete(FULL, id);
    if (!r.ok) throw new Error(`setup failed marking ${id}`);
  }
  await completion.recordMockPass(FULL, 'mock-mcq-p1-focus', 85);
  const stateC = await completion.getCompletionState(FULL);
  assert(certificates.isEligible(stateC), 'C4: fully-completed user is eligible');

  const c5 = await certificates.issueCertificate(FULL, '  Ada   Lovelace ');
  assert(c5.ok && !c5.alreadyIssued, 'C5: first issue succeeds');
  if (!c5.ok) throw new Error('unreachable');
  const cert = c5.certificate;
  assert(/^EEM-[A-Z2-9]{8}$/.test(cert.verifyId), `C5: verify ID format EEM-XXXXXXXX (${cert.verifyId})`);
  assert(cert.displayName === 'Ada Lovelace', 'C5: display name normalised (trimmed, whitespace collapsed)');
  assert(cert.courseTitle === 'Arduino & Circuit Projects', 'C5: course title from the product registry');

  const view = await certificates.getCertificateByVerifyId(cert.verifyId);
  assert(view !== null && view.displayName === 'Ada Lovelace' && view.courseTitle === cert.courseTitle && view.issuedDate === cert.issuedAt.slice(0, 10), 'C6: verify lookup returns name/course/date');
  assert(view !== null && Object.keys(view).sort().join(',') === 'courseTitle,displayName,issuedDate', 'C6: public view carries ONLY name/course/date (no uid, no productId)');
  const viewLower = await certificates.getCertificateByVerifyId(cert.verifyId.toLowerCase());
  assert(viewLower !== null && viewLower.displayName === 'Ada Lovelace', 'C7: hand-typed lowercase verify ID still resolves');
  assert((await certificates.getCertificateByVerifyId('EEM-AAAAAAAA')) === null, 'C8: well-formed but unissued ID returns null');
  assert((await certificates.getCertificateByVerifyId('not-an-id')) === null && (await certificates.getCertificateByVerifyId('')) === null, 'C8: malformed IDs return null');

  const c9 = await certificates.issueCertificate(FULL, 'Ada Lovelace');
  assert(c9.ok && c9.alreadyIssued && c9.certificate.verifyId === cert.verifyId, 'C9: re-issue returns the original certificate');

  await entitlements.grantEntitlement({ uid: REVOKED, productId: PRODUCT, provider: 'fixture' });
  for (const id of LESSONS) await completion.markLessonComplete(REVOKED, id);
  await completion.recordMockPass(REVOKED, 'mock-mcq-full', 90);
  await entitlements.revokeEntitlement({ uid: REVOKED, productId: PRODUCT });
  const c10 = await certificates.issueCertificate(REVOKED, 'Revoked Learner');
  assert(!c10.ok && c10.error === 'NOT_ENTITLED', 'C10: entitlement revoked after completion blocks issuance');

  const own = await certificates.getCertificateForUser(FULL);
  assert(own !== null && own.verifyId === cert.verifyId, 'C11: getCertificateForUser returns the issued record');
  assert((await certificates.getCertificateForUser(PARTIAL)) === null, 'C11: no certificate for an unissued user');

  // --- Part D: verify-ID uniqueness ------------------------------------------
  const ids = new Set<string>([cert.verifyId]);
  for (let i = 0; i < 50; i++) {
    const uid = `cert-bulk-${i}`;
    await entitlements.grantEntitlement({ uid, productId: PRODUCT, provider: 'fixture' });
    for (const id of LESSONS) await completion.markLessonComplete(uid, id);
    await completion.recordMockPass(uid, 'mock-mcq-full', 75);
    const issued = await certificates.issueCertificate(uid, `Bulk Learner ${i}`);
    if (!issued.ok) throw new Error(`bulk issue failed for ${uid}`);
    ids.add(issued.certificate.verifyId);
  }
  assert(ids.size === 51, `D: 51 issued certificates hold 51 distinct verify IDs (got ${ids.size})`);

  // --- Part E: certificate PDF -------------------------------------------------
  const bytes = await certificatePdf.generateCertificatePdf(cert);
  assert(bytes.length > 1000 && Buffer.from(bytes).subarray(0, 5).toString('latin1') === '%PDF-', `E1: real PDF bytes (${bytes.length} B)`);
  const loaded = await PDFDocument.load(bytes);
  assert(loaded.getPageCount() === 1, 'E2: certificate PDF is exactly one page');
  const text = extractPdfText(bytes);
  assert(text.includes(cert.verifyId), 'E3: PDF text contains the verify ID');
  assert(text.includes('Ada Lovelace'), 'E3: PDF text contains the learner name');
  assert(text.includes('Arduino & Circuit Projects'), 'E3: PDF text contains the course title');
  assert(text.includes(certificatePdf.formatCertificateDate(cert.issuedAt)), 'E3: PDF text contains the award date');
  assert(text.includes('not an accredited qualification'), 'E3: PDF text contains the not-an-accredited-qualification line');

  console.log(`\nrunCertificateCoreTests: ${passCount} passed, 0 failed`);
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(`\n❌ runCertificateCoreTests FAILED: ${err instanceof Error ? err.message : err}`);
  console.error(`   (throwaway stores kept for inspection: ${tmpDir})`);
  process.exit(1);
});
