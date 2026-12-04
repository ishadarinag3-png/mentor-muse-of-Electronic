// src/lib/paid/certificates.ts
//
// Paid Course Phase T3 — certificate eligibility + issuance
// (PAID-COURSE-PLAN.md §1.6 + §4.4).
//
// SERVER-ONLY MODULE, like every file in src/lib/paid/. Imported by
// nothing in the app yet: the T3 wiring stage will add the learner-facing
// issue route and the PUBLIC verify route on top of these functions.
// Tests: scripts/runCertificateCoreTests.ts.
//
// THE ELIGIBILITY RULE, exactly as the plan states it (§1.6/§4.4.1):
// a learner is eligible when ALL of these hold —
//   1. every lesson of the paid course is complete (22 of 22 today; the
//      set is read from the paid registry, never hardcoded), AND
//   2. at least one capstone is complete — P2 Lesson 8
//      ('p2-capstone-room-automation') OR P3 Lesson 6
//      ('p3-iot-capstone-weather-station'), the two builds the plan and
//      the lesson texts themselves name certificate-eligible, AND
//   3. a mock-test pass is on record: a recorded attempt at or above the
//      mock's authored pass mark (completion.ts stores the verdict on
//      each record; the self-checked viva mock carries no pass mark and
//      can never satisfy this).
// Note on rule 2: both capstones are themselves course lessons, so rule 1
// already implies rule 2 in stored data. The capstone condition is still
// evaluated and reported separately, because the plan states it
// separately and the eligibility report must be able to say WHICH
// condition failed.
//
// ISSUANCE: issueCertificate() re-checks entitlement (T1 seam) and
// eligibility at issue time — a refund-revoked buyer who completed the
// course earlier cannot mint a certificate afterwards. One certificate
// per user per course: re-issuing returns the existing record (the name
// is editable BEFORE first issue, plan §4.4.2; the issued record is the
// permanent one). Verify IDs are EEM- + 8 characters from an unambiguous
// alphabet (no 0/O/1/I/L), collision-checked against the store with
// retries.
//
// THE PUBLIC PROJECTION: getCertificateByVerifyId() returns ONLY
// { displayName, courseTitle, issuedDate } — never the uid or anything
// else on the record. The verify page (wiring stage) adds the disclaimer
// below; the certificate PDF prints it on its face.

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { hasActiveEntitlement } from './entitlements';
import { getPaidProduct } from './paidLessons';
import {
  PAID_COURSE_LESSON_IDS,
  PAID_COURSE_PRODUCT_ID,
  getCompletionState,
  type CompletionState,
} from './completion';

// ---------------------------------------------------------------------------
// Constants of the certificate
// ---------------------------------------------------------------------------

/** Printed on the certificate and the verify page, verbatim (plan §4.4.3). */
export const CERTIFICATE_DISCLAIMER = 'Certificate of completion — not an accredited qualification';

/** Course title from the product registry, never a second hardcoded copy. */
export const CERTIFICATE_COURSE_TITLE: string =
  getPaidProduct(PAID_COURSE_PRODUCT_ID)?.title ?? 'Arduino & Circuit Projects';

/** The two certificate-eligible capstones (plan §1.6: "P2 L8 or P3 L6"). */
export const CAPSTONE_LESSON_IDS: readonly string[] = [
  'p2-capstone-room-automation',
  'p3-iot-capstone-weather-station',
];

// ---------------------------------------------------------------------------
// Eligibility
// ---------------------------------------------------------------------------

export interface EligibilityReport {
  eligible: boolean;
  /** Lessons the rule requires (registry-derived). */
  totalLessons: number;
  completedLessons: number;
  /** Required lessons not yet complete, registry order. */
  missingLessonIds: string[];
  capstoneCompleted: boolean;
  completedCapstoneIds: string[];
  mockPass: boolean;
}

/** Evaluate the plan's rule against a completion state (pure function). */
export function evaluateEligibility(state: CompletionState): EligibilityReport {
  const done = new Set(state.completedLessonIds);
  const missingLessonIds = PAID_COURSE_LESSON_IDS.filter((id) => !done.has(id));
  const completedCapstoneIds = CAPSTONE_LESSON_IDS.filter((id) => done.has(id));
  const capstoneCompleted = completedCapstoneIds.length > 0;
  const mockPass = state.hasMockPass;
  return {
    eligible: missingLessonIds.length === 0 && capstoneCompleted && mockPass,
    totalLessons: PAID_COURSE_LESSON_IDS.length,
    completedLessons: PAID_COURSE_LESSON_IDS.length - missingLessonIds.length,
    missingLessonIds,
    capstoneCompleted,
    completedCapstoneIds,
    mockPass,
  };
}

/** The boolean form of the rule. */
export function isEligible(state: CompletionState): boolean {
  return evaluateEligibility(state).eligible;
}

// ---------------------------------------------------------------------------
// Certificate record + store
// ---------------------------------------------------------------------------

export interface CertificateRecord {
  verifyId: string; // EEM-XXXXXXXX
  uid: string;
  productId: string;
  displayName: string;
  courseTitle: string;
  issuedAt: string; // ISO 8601
}

/** What the public verify route may show — name, course, date. Nothing else. */
export interface CertificatePublicView {
  displayName: string;
  courseTitle: string;
  issuedDate: string; // YYYY-MM-DD
}

interface CertificateStore {
  getByVerifyId(verifyId: string): Promise<CertificateRecord | null>;
  getByUid(uid: string, productId: string): Promise<CertificateRecord | null>;
  /** Insert only if the verifyId is still free; returns false on collision. */
  insertIfAbsent(record: CertificateRecord): Promise<boolean>;
}

// --- JSON file backend (local/dev fallback — see completion.ts header) -----

function jsonStorePath(): string {
  const override = process.env.CERTIFICATES_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'certificates.json');
}

class JsonFileCertificateStore implements CertificateStore {
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): CertificateRecord[] {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonStorePath(), 'utf-8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeAll(records: CertificateRecord[]): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(records, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
  }

  async getByVerifyId(verifyId: string): Promise<CertificateRecord | null> {
    return this.readAll().find((r) => r.verifyId === verifyId) ?? null;
  }

  async getByUid(uid: string, productId: string): Promise<CertificateRecord | null> {
    return this.readAll().find((r) => r.uid === uid && r.productId === productId) ?? null;
  }

  async insertIfAbsent(record: CertificateRecord): Promise<boolean> {
    const run = this.writeChain.then(() => {
      const records = this.readAll();
      if (records.some((r) => r.verifyId === record.verifyId)) return false;
      if (records.some((r) => r.uid === record.uid && r.productId === record.productId)) return false;
      records.push(record);
      this.writeAll(records);
      return true;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<boolean>;
  }
}

// --- Postgres backend (Drizzle) — production store, active on SQL_HOST -----

class PostgresCertificateStore implements CertificateStore {
  private ready: Promise<void> | null = null;

  // REM-011 (Fix 4) added the boot migration runner (src/db/migrate.ts),
  // which provisions this table from the committed drizzle/ migrations
  // when SQL_HOST is set. This idempotent lazy DDL remains as a fallback
  // for direct store use outside the server boot path.
  private ensureReady(): Promise<void> {
    if (!this.ready) {
      const pending = (async () => {
        const { sql } = await import('drizzle-orm');
        const { db } = await import('../../db/index.ts');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS certificates (
            id SERIAL PRIMARY KEY,
            verify_id TEXT NOT NULL,
            uid TEXT NOT NULL,
            product_id TEXT NOT NULL,
            display_name TEXT NOT NULL,
            course_title TEXT NOT NULL,
            issued_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
        `);
        await db.execute(sql`
          CREATE UNIQUE INDEX IF NOT EXISTS certificates_verify_id_unique
          ON certificates (verify_id)
        `);
        await db.execute(sql`
          CREATE UNIQUE INDEX IF NOT EXISTS certificates_uid_product_unique
          ON certificates (uid, product_id)
        `);
      })();
      this.ready = pending;
      // REM-022: never cache a REJECTED promise — clear the cache on
      // failure so the next call retries the DDL instead of replaying
      // one transient failure for the process lifetime. The rejection
      // still propagates to the current caller.
      pending.catch(() => {
        if (this.ready === pending) this.ready = null;
      });
    }
    return this.ready;
  }

  private row(r: any): CertificateRecord {
    const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v ?? ''));
    return {
      verifyId: r.verify_id,
      uid: r.uid,
      productId: r.product_id,
      displayName: r.display_name,
      courseTitle: r.course_title,
      issuedAt: iso(r.issued_at),
    };
  }

  async getByVerifyId(verifyId: string): Promise<CertificateRecord | null> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT verify_id, uid, product_id, display_name, course_title, issued_at
        FROM certificates WHERE verify_id = ${verifyId}
      `)
    ).rows;
    return rows[0] ? this.row(rows[0]) : null;
  }

  async getByUid(uid: string, productId: string): Promise<CertificateRecord | null> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT verify_id, uid, product_id, display_name, course_title, issued_at
        FROM certificates WHERE uid = ${uid} AND product_id = ${productId}
      `)
    ).rows;
    return rows[0] ? this.row(rows[0]) : null;
  }

  async insertIfAbsent(record: CertificateRecord): Promise<boolean> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        INSERT INTO certificates (verify_id, uid, product_id, display_name, course_title, issued_at)
        VALUES (${record.verifyId}, ${record.uid}, ${record.productId}, ${record.displayName},
                ${record.courseTitle}, ${new Date(record.issuedAt)})
        ON CONFLICT (verify_id) DO NOTHING
        RETURNING verify_id
      `)
    ).rows;
    return rows.length > 0;
  }
}

// --- Backend selection -------------------------------------------------------

let storeInstance: CertificateStore | null = null;

export function getCertificateStore(): CertificateStore {
  if (!storeInstance) {
    storeInstance = process.env.SQL_HOST?.trim()
      ? new PostgresCertificateStore()
      : new JsonFileCertificateStore();
  }
  return storeInstance;
}

/** Which backend is live — diagnostics/tests only, never for clients. */
export function certificateStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

// ---------------------------------------------------------------------------
// Verify IDs
// ---------------------------------------------------------------------------

// Unambiguous alphabet: no 0/O, no 1/I/L — a learner reading the ID off a
// printed certificate cannot confuse its characters.
const VERIFY_ID_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const VERIFY_ID_CHARS = 8;

export function generateVerifyId(): string {
  let suffix = '';
  for (let i = 0; i < VERIFY_ID_CHARS; i++) {
    suffix += VERIFY_ID_ALPHABET[crypto.randomInt(VERIFY_ID_ALPHABET.length)];
  }
  return `EEM-${suffix}`;
}

const VERIFY_ID_PATTERN = /^EEM-[A-Z2-9]{8}$/;

export function isWellFormedVerifyId(id: string): boolean {
  return VERIFY_ID_PATTERN.test(id.trim().toUpperCase());
}

// ---------------------------------------------------------------------------
// Issuance + lookup (what the wiring stage's routes will call)
// ---------------------------------------------------------------------------

export type IssueCertificateResult =
  | { ok: true; certificate: CertificateRecord; alreadyIssued: boolean }
  | {
      ok: false;
      error: 'INVALID_NAME' | 'NOT_ENTITLED' | 'NOT_ELIGIBLE';
      message: string;
      eligibility?: EligibilityReport;
    };

/**
 * Issue the certificate for an eligible, currently-entitled learner.
 * The display name is the learner's own (from their account, editable
 * before issue — plan §4.4.2); it is frozen onto the record at issue.
 * Re-issuing for a user who already holds one returns the original.
 */
export async function issueCertificate(
  uid: string,
  displayName: string,
): Promise<IssueCertificateResult> {
  const name = displayName.replace(/\s+/g, ' ').trim();
  if (!name || name.length > 80) {
    return {
      ok: false,
      error: 'INVALID_NAME',
      message: 'A display name of 1–80 characters is required to issue a certificate.',
    };
  }
  if (!(await hasActiveEntitlement(uid, PAID_COURSE_PRODUCT_ID))) {
    return {
      ok: false,
      error: 'NOT_ENTITLED',
      message: 'Certificates are issued only to users with an active entitlement.',
    };
  }
  const eligibility = evaluateEligibility(await getCompletionState(uid));
  if (!eligibility.eligible) {
    return {
      ok: false,
      error: 'NOT_ELIGIBLE',
      message: 'The certificate rule (all lessons + a capstone + a mock-test pass) is not yet met.',
      eligibility,
    };
  }
  const store = getCertificateStore();
  const existing = await store.getByUid(uid, PAID_COURSE_PRODUCT_ID);
  if (existing) return { ok: true, certificate: existing, alreadyIssued: true };

  for (let attempt = 0; attempt < 10; attempt++) {
    const record: CertificateRecord = {
      verifyId: generateVerifyId(),
      uid,
      productId: PAID_COURSE_PRODUCT_ID,
      displayName: name,
      courseTitle: CERTIFICATE_COURSE_TITLE,
      issuedAt: new Date().toISOString(),
    };
    if (await store.insertIfAbsent(record)) {
      return { ok: true, certificate: record, alreadyIssued: false };
    }
    // Either the ID collided (astronomically unlikely) or a concurrent
    // issue for this user won the race — re-check before retrying.
    const winner = await store.getByUid(uid, PAID_COURSE_PRODUCT_ID);
    if (winner) return { ok: true, certificate: winner, alreadyIssued: true };
  }
  throw new Error('issueCertificate: could not allocate a unique verify ID after 10 attempts');
}

/** The caller's own certificate, if one has been issued (account views). */
export async function getCertificateForUser(uid: string): Promise<CertificateRecord | null> {
  return getCertificateStore().getByUid(uid, PAID_COURSE_PRODUCT_ID);
}

/**
 * PUBLIC verify lookup. Returns ONLY name / course / date for a valid ID
 * and null otherwise (unknown or malformed) — the verify route answers
 * an honest not-found for null. Input is normalised (trim + uppercase)
 * so a hand-typed ID from a printed certificate still resolves.
 */
export async function getCertificateByVerifyId(
  verifyId: string,
): Promise<CertificatePublicView | null> {
  const id = verifyId.trim().toUpperCase();
  if (!VERIFY_ID_PATTERN.test(id)) return null;
  const record = await getCertificateStore().getByVerifyId(id);
  if (!record) return null;
  return {
    displayName: record.displayName,
    courseTitle: record.courseTitle,
    issuedDate: record.issuedAt.slice(0, 10),
  };
}
