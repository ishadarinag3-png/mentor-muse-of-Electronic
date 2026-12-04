// src/lib/paid/completion.ts
//
// Paid Course Phase T3 — the server-side completion store
// (PAID-COURSE-PLAN.md §4.4.1: the certificate check needs paid-course
// completion state recorded server-side for signed-in buyers; until now
// completion lived only on the learner's device).
//
// SERVER-ONLY MODULE, like every file in src/lib/paid/. It is imported by
// nothing in the app yet: the T3 wiring stage will expose it through
// routes in paidRoutes.ts. This stage delivers the store, the recording
// functions and the read model, with tests (scripts/runCertificateCoreTests.ts).
//
// ENTITLEMENT RULE — enforced HERE, inside this module's write functions,
// not left to callers: markLessonComplete() and recordMockPass() both call
// hasActiveEntitlement() (the T1 seam) for the paid-course product and
// refuse with { ok:false, error:'NOT_ENTITLED' } before touching the
// store. A route in the wiring stage therefore cannot accidentally record
// progress for a non-buyer; it only has to map the result to HTTP.
//
// STORAGE: the same dual-backend pattern as T1 entitlements.ts, selected
// by the codebase's SQL_HOST convention:
//   - SQL_HOST set   → Postgres (Drizzle), tables paid_lesson_completions
//                      and paid_mock_results, created idempotently on
//                      first use (the repo has no migration runner). DML
//                      is raw SQL via db.execute because src/db/schema.ts
//                      is a shared file this stage must not edit; the
//                      wiring stage may add Drizzle schema entries to
//                      match — the table shapes below are the contract.
//   - SQL_HOST unset → a server-side JSON file (default
//                      <cwd>/data/completion.json, override with
//                      COMPLETION_STORE_PATH). Local/dev and
//                      pre-provisioning fallback ONLY, exactly as in T1:
//                      a host filesystem is ephemeral, so it is not a
//                      production store.
//
// WHAT IS RECORDED: lesson completions are idempotent facts (one row per
// user per lesson, first completion time kept). Mock results are an
// append-only attempt history: every recorded attempt is kept, each with
// the mock's authored pass mark at record time and whether the score met
// it, so the certificate rule ("a recorded mock pass") is auditable.

import fs from 'fs';
import path from 'path';
import { hasActiveEntitlement } from './entitlements';
import { PAID_LESSONS, PAID_PRODUCTS } from './paidLessons';
import { MOCK_COMPOSITIONS } from './exampack/mockTestData';

// ---------------------------------------------------------------------------
// The course this store serves
// ---------------------------------------------------------------------------

/** The one real (non-fixture) paid product in the registry. */
export const PAID_COURSE_PRODUCT_ID: string =
  PAID_PRODUCTS.find((p) => !p.isFixture)?.id ?? 'arduino-circuit-projects';

/** Every lesson of the paid course, in registry order (22 today). */
export const PAID_COURSE_LESSON_IDS: string[] = PAID_LESSONS.filter(
  (l) => !l.isFixture && l.productId === PAID_COURSE_PRODUCT_ID,
).map((l) => l.id);

const COURSE_LESSON_SET = new Set(PAID_COURSE_LESSON_IDS);

// ---------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------

export interface LessonCompletionRecord {
  uid: string;
  productId: string;
  lessonId: string;
  completedAt: string; // ISO 8601 — first completion; re-marks keep it
}

export interface MockResultRecord {
  uid: string;
  productId: string;
  mockId: string;
  /** The learner's score, 0–100 (percent). */
  scorePct: number;
  /** The mock's authored pass mark at record time; null for mocks that
   *  deliberately carry none (the viva mock is self-checked, plan §1.5). */
  passPercent: number | null;
  /** scorePct >= passPercent. Always false when passPercent is null: a
   *  self-checked viva can never satisfy the certificate's mock rule. */
  passed: boolean;
  recordedAt: string; // ISO 8601
}

/** The read model the certificate eligibility check consumes. */
export interface CompletionState {
  uid: string;
  productId: string;
  /** Completed lesson ids, registry lessons only, sorted. */
  completedLessonIds: string[];
  /** Every recorded mock attempt, oldest first. */
  mockResults: MockResultRecord[];
  /** True when at least one recorded attempt met its authored pass mark. */
  hasMockPass: boolean;
  /** The earliest passing attempt, or null. */
  firstMockPass: MockResultRecord | null;
}

export type MarkLessonCompleteResult =
  | { ok: true; record: LessonCompletionRecord; alreadyRecorded: boolean }
  | { ok: false; error: 'NOT_ENTITLED' | 'UNKNOWN_LESSON'; message: string };

export type RecordMockPassResult =
  | { ok: true; record: MockResultRecord }
  | {
      ok: false;
      error: 'NOT_ENTITLED' | 'UNKNOWN_MOCK' | 'INVALID_SCORE';
      message: string;
    };

// ---------------------------------------------------------------------------
// Store interface + backends
// ---------------------------------------------------------------------------

interface CompletionStore {
  addLessonCompletion(record: LessonCompletionRecord): Promise<LessonCompletionRecord>;
  listLessonCompletions(uid: string, productId: string): Promise<LessonCompletionRecord[]>;
  addMockResult(record: MockResultRecord): Promise<MockResultRecord>;
  listMockResults(uid: string, productId: string): Promise<MockResultRecord[]>;
}

// --- JSON file backend (local/dev fallback — see header) -------------------

function jsonStorePath(): string {
  const override = process.env.COMPLETION_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'completion.json');
}

interface CompletionFileShape {
  lessonCompletions: LessonCompletionRecord[];
  mockResults: MockResultRecord[];
}

class JsonFileCompletionStore implements CompletionStore {
  // Serialise read-modify-write cycles inside this process (T1 pattern).
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): CompletionFileShape {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonStorePath(), 'utf-8'));
      return {
        lessonCompletions: Array.isArray(parsed?.lessonCompletions) ? parsed.lessonCompletions : [],
        mockResults: Array.isArray(parsed?.mockResults) ? parsed.mockResults : [],
      };
    } catch {
      // Missing or unreadable file = nothing recorded yet.
      return { lessonCompletions: [], mockResults: [] };
    }
  }

  private writeAll(data: CompletionFileShape): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
  }

  private mutate<T>(fn: (data: CompletionFileShape) => T): Promise<T> {
    const run = this.writeChain.then(() => {
      const data = this.readAll();
      const out = fn(data);
      this.writeAll(data);
      return out;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<T>;
  }

  async addLessonCompletion(record: LessonCompletionRecord): Promise<LessonCompletionRecord> {
    return this.mutate((data) => {
      const existing = data.lessonCompletions.find(
        (r) => r.uid === record.uid && r.productId === record.productId && r.lessonId === record.lessonId,
      );
      if (existing) return existing; // idempotent: first completion stands
      data.lessonCompletions.push(record);
      return record;
    });
  }

  async listLessonCompletions(uid: string, productId: string): Promise<LessonCompletionRecord[]> {
    return this.readAll().lessonCompletions.filter((r) => r.uid === uid && r.productId === productId);
  }

  async addMockResult(record: MockResultRecord): Promise<MockResultRecord> {
    return this.mutate((data) => {
      data.mockResults.push(record);
      return record;
    });
  }

  async listMockResults(uid: string, productId: string): Promise<MockResultRecord[]> {
    return this.readAll().mockResults.filter((r) => r.uid === uid && r.productId === productId);
  }
}

// --- Postgres backend (Drizzle) — production store, active on SQL_HOST -----

class PostgresCompletionStore implements CompletionStore {
  private ready: Promise<void> | null = null;

  // REM-011 (Fix 4) added the boot migration runner (src/db/migrate.ts),
  // which provisions these tables from the committed drizzle/
  // migrations when SQL_HOST is set. This idempotent lazy DDL remains
  // as a fallback for direct store use outside the server boot path
  // (the T1 entitlements precedent).
  private ensureReady(): Promise<void> {
    if (!this.ready) {
      const pending = (async () => {
        const { sql } = await import('drizzle-orm');
        const { db } = await import('../../db/index.ts');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS paid_lesson_completions (
            id SERIAL PRIMARY KEY,
            uid TEXT NOT NULL,
            product_id TEXT NOT NULL,
            lesson_id TEXT NOT NULL,
            completed_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
        `);
        await db.execute(sql`
          CREATE UNIQUE INDEX IF NOT EXISTS paid_lesson_completions_uid_lesson_unique
          ON paid_lesson_completions (uid, product_id, lesson_id)
        `);
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS paid_mock_results (
            id SERIAL PRIMARY KEY,
            uid TEXT NOT NULL,
            product_id TEXT NOT NULL,
            mock_id TEXT NOT NULL,
            score_pct DOUBLE PRECISION NOT NULL,
            pass_percent DOUBLE PRECISION,
            passed BOOLEAN NOT NULL DEFAULT FALSE,
            recorded_at TIMESTAMP NOT NULL DEFAULT NOW()
          )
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

  private lessonRow(row: any): LessonCompletionRecord {
    const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v ?? ''));
    return {
      uid: row.uid,
      productId: row.product_id,
      lessonId: row.lesson_id,
      completedAt: iso(row.completed_at),
    };
  }

  private mockRow(row: any): MockResultRecord {
    const iso = (v: unknown): string => (v instanceof Date ? v.toISOString() : String(v ?? ''));
    return {
      uid: row.uid,
      productId: row.product_id,
      mockId: row.mock_id,
      scorePct: Number(row.score_pct),
      passPercent: row.pass_percent === null || row.pass_percent === undefined ? null : Number(row.pass_percent),
      passed: row.passed === true,
      recordedAt: iso(row.recorded_at),
    };
  }

  async addLessonCompletion(record: LessonCompletionRecord): Promise<LessonCompletionRecord> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    // ON CONFLICT DO NOTHING + re-read keeps the first completion time.
    await db.execute(sql`
      INSERT INTO paid_lesson_completions (uid, product_id, lesson_id, completed_at)
      VALUES (${record.uid}, ${record.productId}, ${record.lessonId}, ${new Date(record.completedAt)})
      ON CONFLICT (uid, product_id, lesson_id) DO NOTHING
    `);
    const rows = (
      await db.execute(sql`
        SELECT uid, product_id, lesson_id, completed_at FROM paid_lesson_completions
        WHERE uid = ${record.uid} AND product_id = ${record.productId} AND lesson_id = ${record.lessonId}
      `)
    ).rows;
    return this.lessonRow(rows[0]);
  }

  async listLessonCompletions(uid: string, productId: string): Promise<LessonCompletionRecord[]> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT uid, product_id, lesson_id, completed_at FROM paid_lesson_completions
        WHERE uid = ${uid} AND product_id = ${productId} ORDER BY completed_at ASC
      `)
    ).rows;
    return rows.map((r) => this.lessonRow(r));
  }

  async addMockResult(record: MockResultRecord): Promise<MockResultRecord> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    await db.execute(sql`
      INSERT INTO paid_mock_results (uid, product_id, mock_id, score_pct, pass_percent, passed, recorded_at)
      VALUES (${record.uid}, ${record.productId}, ${record.mockId}, ${record.scorePct},
              ${record.passPercent}, ${record.passed}, ${new Date(record.recordedAt)})
    `);
    return record;
  }

  async listMockResults(uid: string, productId: string): Promise<MockResultRecord[]> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`
        SELECT uid, product_id, mock_id, score_pct, pass_percent, passed, recorded_at
        FROM paid_mock_results
        WHERE uid = ${uid} AND product_id = ${productId} ORDER BY recorded_at ASC
      `)
    ).rows;
    return rows.map((r) => this.mockRow(r));
  }
}

// --- Backend selection ------------------------------------------------------

let storeInstance: CompletionStore | null = null;

export function getCompletionStore(): CompletionStore {
  if (!storeInstance) {
    storeInstance = process.env.SQL_HOST?.trim()
      ? new PostgresCompletionStore()
      : new JsonFileCompletionStore();
  }
  return storeInstance;
}

/** Which backend is live — diagnostics/tests only, never for clients. */
export function completionStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

// ---------------------------------------------------------------------------
// Public API (what the T3 wiring stage's routes will call)
// ---------------------------------------------------------------------------

/**
 * Record one paid lesson as complete for a user. Refuses non-entitled
 * callers (checked here, against the T1 seam) and lesson ids that are not
 * part of the paid course (the fixture lesson included — it is not a
 * course lesson). Idempotent: re-marking returns the original record.
 */
export async function markLessonComplete(
  uid: string,
  lessonId: string,
): Promise<MarkLessonCompleteResult> {
  if (!COURSE_LESSON_SET.has(lessonId)) {
    return {
      ok: false,
      error: 'UNKNOWN_LESSON',
      message: `'${lessonId}' is not a lesson of the paid course.`,
    };
  }
  if (!(await hasActiveEntitlement(uid, PAID_COURSE_PRODUCT_ID))) {
    return {
      ok: false,
      error: 'NOT_ENTITLED',
      message: 'Lesson completion can only be recorded for a user with an active entitlement.',
    };
  }
  const store = getCompletionStore();
  const before = await store.listLessonCompletions(uid, PAID_COURSE_PRODUCT_ID);
  const record = await store.addLessonCompletion({
    uid,
    productId: PAID_COURSE_PRODUCT_ID,
    lessonId,
    completedAt: new Date().toISOString(),
  });
  return { ok: true, record, alreadyRecorded: before.some((r) => r.lessonId === lessonId) };
}

/**
 * Record one mock-test attempt. The authored pass mark is read from the
 * Exam Pack's composition metadata (mockTestData.ts) at record time and
 * stored on the record, so a later composition edit cannot rewrite
 * history. Mocks with no authored pass mark (the self-checked viva mock)
 * are recorded with passed=false — they can never satisfy the
 * certificate's mock-pass rule, by design (plan §1.5/§4.4).
 *
 * REM-001 (2026-11-25): this function TRUSTS the scorePct it is given —
 * it is a recording seam, not a grader. Since the REM-001 fix, the only
 * HTTP-reachable caller is mockAttempts.ts submitMockAttempt(), which
 * computes the score server-side from submitted answers; the old route
 * that let clients report their own score (POST /api/paid/progress/mock)
 * has been removed. In-process callers (tests) remain responsible for
 * the scores they pass.
 */
export async function recordMockPass(
  uid: string,
  mockId: string,
  scorePct: number,
): Promise<RecordMockPassResult> {
  const mock = MOCK_COMPOSITIONS.find((m) => m.id === mockId);
  if (!mock) {
    return { ok: false, error: 'UNKNOWN_MOCK', message: `'${mockId}' is not a known mock test.` };
  }
  if (!Number.isFinite(scorePct) || scorePct < 0 || scorePct > 100) {
    return {
      ok: false,
      error: 'INVALID_SCORE',
      message: 'scorePct must be a number between 0 and 100.',
    };
  }
  if (!(await hasActiveEntitlement(uid, PAID_COURSE_PRODUCT_ID))) {
    return {
      ok: false,
      error: 'NOT_ENTITLED',
      message: 'Mock results can only be recorded for a user with an active entitlement.',
    };
  }
  const passPercent = typeof mock.passPercent === 'number' ? mock.passPercent : null;
  const record: MockResultRecord = {
    uid,
    productId: PAID_COURSE_PRODUCT_ID,
    mockId,
    scorePct,
    passPercent,
    passed: passPercent !== null && scorePct >= passPercent,
    recordedAt: new Date().toISOString(),
  };
  await getCompletionStore().addMockResult(record);
  return { ok: true, record };
}

/** The full completion read model for one user (certificate input). */
export async function getCompletionState(uid: string): Promise<CompletionState> {
  const store = getCompletionStore();
  const [lessons, mockResults] = await Promise.all([
    store.listLessonCompletions(uid, PAID_COURSE_PRODUCT_ID),
    store.listMockResults(uid, PAID_COURSE_PRODUCT_ID),
  ]);
  const completedLessonIds = lessons
    .map((r) => r.lessonId)
    .filter((id) => COURSE_LESSON_SET.has(id))
    .sort();
  const firstMockPass = mockResults.find((r) => r.passed) ?? null;
  return {
    uid,
    productId: PAID_COURSE_PRODUCT_ID,
    completedLessonIds,
    mockResults,
    hasMockPass: firstMockPass !== null,
    firstMockPass,
  };
}
