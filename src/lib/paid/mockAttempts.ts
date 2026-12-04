// src/lib/paid/mockAttempts.ts
//
// Paid Course — REMEDIATION FIX REM-001 (Critical): server-graded mock
// attempts. SERVER-ONLY module, like every file in src/lib/paid/.
//
// THE HOLE THIS CLOSES: until this fix, POST /api/paid/progress/mock
// accepted a client-reported {mockId, scorePct} and recorded it as a
// mock result — an entitled user could claim 100% with zero exam
// answers, self-mark the lessons, and be issued a genuine, publicly
// verifiable certificate (REMEDIATION-AUDIT-REGISTER.md REM-001,
// reproduced end-to-end by probe A2). That route is gone. The ONLY way
// a mock result can now be recorded is through this module:
//
//   1. createMockAttempt(uid, mockId) — the SERVER draws the mock's
//      questions from the authored sets (composition in
//      exampack/mockTestData.ts), stores the served order on the
//      attempt, and returns the questions WITHOUT the answer key: no
//      correctIndex, no explanation, no hint (hints and explanations
//      can reveal the keyed answer, so both are withheld until after
//      submission).
//   2. submitMockAttempt(uid, attemptId, answers) — the attempt must
//      belong to the caller, still be open, and be inside its window;
//      the SERVER grades the submitted answers against the key,
//      computes scorePct itself, records the result through
//      completion.ts recordMockPass() (whose pass computation against
//      the authored pass mark is unchanged), closes the attempt, and
//      only then returns per-question feedback (correctIndex +
//      explanation included — the attempt is over).
//
// CERTIFICATE-BEARING MOCKS: only the MCQ mocks with an authored pass
// mark (mock-mcq-full, mock-mcq-p1-focus). The self-checked viva mock
// has no pass mark by design (plan §1.5) and is refused here
// (MOCK_NOT_GRADED): it stays a purely local, self-checked exercise in
// the client and can never satisfy the certificate's mock rule — the
// same property the old flow had, now enforced structurally.
//
// LATE RULE (stated, enforced): an attempt's window is
//   startedAt + authored timeLimitMinutes + GRACE (5 minutes).
// The grace covers submission latency after the on-screen countdown
// reaches zero. A submit after expiresAt is refused ATTEMPT_EXPIRED,
// the attempt is closed as 'expired', and NOTHING is recorded.
//
// STORAGE: the same dual-backend pattern as completion.ts, selected by
// the codebase's SQL_HOST convention:
//   - SQL_HOST set   → Postgres (Drizzle), table paid_mock_attempts,
//                      created idempotently on first use (the repo has
//                      no migration runner).
//   - SQL_HOST unset → a server-side JSON file (default
//                      <cwd>/data/mock-attempts.json, override with
//                      MOCK_ATTEMPTS_STORE_PATH). Local/dev and
//                      pre-provisioning fallback ONLY, exactly as in
//                      T1/T3: a host filesystem is ephemeral, so it is
//                      not a production store (see REM-005).

import { randomInt, randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { hasActiveEntitlement } from './entitlements.ts';
import { PAID_COURSE_PRODUCT_ID, recordMockPass, type MockResultRecord } from './completion.ts';
import { EXAM_PACK_MCQ_SETS } from './exampack/examPackData.ts';
import { MOCK_COMPOSITIONS } from './exampack/mockTestData.ts';
import type { MockComposition, PaidMcqQuestion } from './exampack/examPackTypes.ts';

/** Submission grace beyond the authored time limit (see header). */
export const MOCK_ATTEMPT_GRACE_MS = 5 * 60_000;

// ---------------------------------------------------------------------------
// Records + views
// ---------------------------------------------------------------------------

export type MockAttemptStatus = 'open' | 'graded' | 'expired';

export interface MockAttemptRecord {
  id: string;
  uid: string;
  productId: string;
  mockId: string;
  /** The drawn question ids, in the order they were served. */
  questionIds: string[];
  startedAt: string; // ISO 8601
  /** startedAt + authored limit + grace — the hard submission deadline. */
  expiresAt: string; // ISO 8601
  status: MockAttemptStatus;
  // Grading outcome; all null until the attempt is graded.
  scorePct: number | null;
  correctCount: number | null;
  passed: boolean | null;
  submittedAt: string | null; // ISO 8601
}

/** One served question — deliberately key-free (see header). */
export interface MockAttemptQuestionView {
  id: string;
  lessonId: string;
  question: string;
  options: string[];
  difficulty: PaidMcqQuestion['difficulty'];
  setTitle: string;
}

/** Per-question feedback, returned only AFTER grading. */
export interface MockAttemptFeedback {
  questionId: string;
  chosenIndex: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export type CreateMockAttemptResult =
  | {
      ok: true;
      attempt: MockAttemptRecord;
      mock: MockComposition;
      questions: MockAttemptQuestionView[];
    }
  | {
      ok: false;
      error: 'UNKNOWN_MOCK' | 'MOCK_NOT_GRADED' | 'NOT_ENTITLED';
      message: string;
    };

export type SubmitMockAttemptResult =
  | {
      ok: true;
      attempt: MockAttemptRecord;
      record: MockResultRecord;
      totalQuestions: number;
      correctCount: number;
      scorePct: number;
      passPercent: number;
      passed: boolean;
      feedback: MockAttemptFeedback[];
    }
  | {
      ok: false;
      error:
        | 'ATTEMPT_NOT_FOUND'
        | 'ATTEMPT_MOCK_MISMATCH'
        | 'ATTEMPT_NOT_OWNED'
        | 'ATTEMPT_CLOSED'
        | 'ATTEMPT_EXPIRED'
        | 'INVALID_ANSWERS'
        | 'NOT_ENTITLED';
      message: string;
    };

// ---------------------------------------------------------------------------
// Question index (key material — never serialised into an attempt response)
// ---------------------------------------------------------------------------

const QUESTION_INDEX = new Map<string, { question: PaidMcqQuestion; setTitle: string }>();
for (const set of EXAM_PACK_MCQ_SETS) {
  for (const question of set.questions) {
    QUESTION_INDEX.set(question.id, { question, setTitle: set.title });
  }
}

/** A mock is server-gradable exactly when it is an MCQ mock carrying an
 *  authored pass mark. The viva mock (no pass mark) is not. */
export function isGradableMock(mock: MockComposition): boolean {
  return mock.kind === 'mcq' && typeof mock.passPercent === 'number';
}

function drawQuestionIds(mock: MockComposition): string[] {
  const ids: string[] = [];
  for (const draw of mock.draws) {
    const set = EXAM_PACK_MCQ_SETS.find((s) => s.id === draw.setId);
    if (!set) continue;
    const pool = [...set.questions];
    // Fisher–Yates with crypto randomness — the draw is the server's,
    // not the client's (the old flow shuffled in the browser).
    for (let i = pool.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    for (const q of pool.slice(0, draw.count)) ids.push(q.id);
  }
  return ids;
}

function questionView(questionId: string): MockAttemptQuestionView | null {
  const entry = QUESTION_INDEX.get(questionId);
  if (!entry) return null;
  const { question, setTitle } = entry;
  // ONLY these fields leave the server before submission. correctIndex,
  // explanation and hint stay behind the grading boundary.
  return {
    id: question.id,
    lessonId: question.lessonId,
    question: question.question,
    options: [...question.options],
    difficulty: question.difficulty,
    setTitle,
  };
}

// ---------------------------------------------------------------------------
// Store interface + backends
// ---------------------------------------------------------------------------

interface MockAttemptStore {
  createAttempt(record: MockAttemptRecord): Promise<MockAttemptRecord>;
  getAttempt(id: string): Promise<MockAttemptRecord | null>;
  /**
   * Close an attempt that is still open (conditional write). Returns the
   * updated record, or null when the attempt was already closed — the
   * caller treats null as a lost race / duplicate submission.
   */
  closeAttempt(
    id: string,
    patch: {
      status: 'graded' | 'expired';
      scorePct: number | null;
      correctCount: number | null;
      passed: boolean | null;
      submittedAt: string;
    },
  ): Promise<MockAttemptRecord | null>;
}

// --- JSON file backend (local/dev fallback — see header) -------------------

function jsonStorePath(): string {
  const override = process.env.MOCK_ATTEMPTS_STORE_PATH?.trim();
  if (override) return override;
  return path.join(process.cwd(), 'data', 'mock-attempts.json');
}

interface MockAttemptFileShape {
  attempts: MockAttemptRecord[];
}

class JsonFileMockAttemptStore implements MockAttemptStore {
  // Serialise read-modify-write cycles inside this process (house pattern).
  private writeChain: Promise<unknown> = Promise.resolve();

  private readAll(): MockAttemptFileShape {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonStorePath(), 'utf-8'));
      return { attempts: Array.isArray(parsed?.attempts) ? parsed.attempts : [] };
    } catch {
      // Missing or unreadable file = no attempts yet.
      return { attempts: [] };
    }
  }

  private writeAll(data: MockAttemptFileShape): void {
    const file = jsonStorePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, file);
  }

  private mutate<T>(fn: (data: MockAttemptFileShape) => T): Promise<T> {
    const run = this.writeChain.then(() => {
      const data = this.readAll();
      const out = fn(data);
      this.writeAll(data);
      return out;
    });
    this.writeChain = run.catch(() => {});
    return run as Promise<T>;
  }

  async createAttempt(record: MockAttemptRecord): Promise<MockAttemptRecord> {
    return this.mutate((data) => {
      data.attempts.push(record);
      return record;
    });
  }

  async getAttempt(id: string): Promise<MockAttemptRecord | null> {
    return this.readAll().attempts.find((a) => a.id === id) ?? null;
  }

  async closeAttempt(
    id: string,
    patch: {
      status: 'graded' | 'expired';
      scorePct: number | null;
      correctCount: number | null;
      passed: boolean | null;
      submittedAt: string;
    },
  ): Promise<MockAttemptRecord | null> {
    return this.mutate((data) => {
      const attempt = data.attempts.find((a) => a.id === id);
      if (!attempt || attempt.status !== 'open') return null;
      Object.assign(attempt, patch);
      return attempt;
    });
  }
}

// --- Postgres backend (Drizzle) — production store, active on SQL_HOST -----

class PostgresMockAttemptStore implements MockAttemptStore {
  private ready: Promise<void> | null = null;

  // REM-011 (Fix 4) added the boot migration runner (src/db/migrate.ts),
  // which provisions this table from the committed drizzle/ migrations
  // when SQL_HOST is set. This idempotent lazy DDL remains as a fallback
  // for direct store use outside the server boot path (the T1/T3
  // precedent).
  private ensureReady(): Promise<void> {
    if (!this.ready) {
      const pending = (async () => {
        const { sql } = await import('drizzle-orm');
        const { db } = await import('../../db/index.ts');
        await db.execute(sql`
          CREATE TABLE IF NOT EXISTS paid_mock_attempts (
            id TEXT PRIMARY KEY,
            uid TEXT NOT NULL,
            product_id TEXT NOT NULL,
            mock_id TEXT NOT NULL,
            question_ids TEXT NOT NULL,
            started_at TIMESTAMP NOT NULL DEFAULT NOW(),
            expires_at TIMESTAMP NOT NULL,
            status TEXT NOT NULL DEFAULT 'open',
            score_pct DOUBLE PRECISION,
            correct_count INTEGER,
            passed BOOLEAN,
            submitted_at TIMESTAMP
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

  private row(r: any): MockAttemptRecord {
    const iso = (v: unknown): string | null =>
      v === null || v === undefined ? null : v instanceof Date ? v.toISOString() : String(v);
    return {
      id: r.id,
      uid: r.uid,
      productId: r.product_id,
      mockId: r.mock_id,
      questionIds: JSON.parse(r.question_ids),
      startedAt: iso(r.started_at) ?? '',
      expiresAt: iso(r.expires_at) ?? '',
      status: r.status,
      scorePct: r.score_pct === null || r.score_pct === undefined ? null : Number(r.score_pct),
      correctCount:
        r.correct_count === null || r.correct_count === undefined ? null : Number(r.correct_count),
      passed: r.passed === null || r.passed === undefined ? null : r.passed === true,
      submittedAt: iso(r.submitted_at),
    };
  }

  async createAttempt(record: MockAttemptRecord): Promise<MockAttemptRecord> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    await db.execute(sql`
      INSERT INTO paid_mock_attempts
        (id, uid, product_id, mock_id, question_ids, started_at, expires_at, status)
      VALUES (${record.id}, ${record.uid}, ${record.productId}, ${record.mockId},
              ${JSON.stringify(record.questionIds)}, ${new Date(record.startedAt)},
              ${new Date(record.expiresAt)}, ${record.status})
    `);
    return record;
  }

  async getAttempt(id: string): Promise<MockAttemptRecord | null> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    const rows = (
      await db.execute(sql`SELECT * FROM paid_mock_attempts WHERE id = ${id}`)
    ).rows;
    return rows.length ? this.row(rows[0]) : null;
  }

  async closeAttempt(
    id: string,
    patch: {
      status: 'graded' | 'expired';
      scorePct: number | null;
      correctCount: number | null;
      passed: boolean | null;
      submittedAt: string;
    },
  ): Promise<MockAttemptRecord | null> {
    await this.ensureReady();
    const { sql } = await import('drizzle-orm');
    const { db } = await import('../../db/index.ts');
    // Conditional close: the UPDATE only lands while the attempt is open,
    // so a duplicate/concurrent submit can never grade twice.
    const rows = (
      await db.execute(sql`
        UPDATE paid_mock_attempts
        SET status = ${patch.status}, score_pct = ${patch.scorePct},
            correct_count = ${patch.correctCount}, passed = ${patch.passed},
            submitted_at = ${new Date(patch.submittedAt)}
        WHERE id = ${id} AND status = 'open'
        RETURNING *
      `)
    ).rows;
    return rows.length ? this.row(rows[0]) : null;
  }
}

// --- Backend selection ------------------------------------------------------

let storeInstance: MockAttemptStore | null = null;

export function getMockAttemptStore(): MockAttemptStore {
  if (!storeInstance) {
    storeInstance = process.env.SQL_HOST?.trim()
      ? new PostgresMockAttemptStore()
      : new JsonFileMockAttemptStore();
  }
  return storeInstance;
}

/** Which backend is live — diagnostics/tests only, never for clients. */
export function mockAttemptStoreBackend(): 'postgres' | 'json-file' {
  return process.env.SQL_HOST?.trim() ? 'postgres' : 'json-file';
}

// ---------------------------------------------------------------------------
// Public API (what the paidRoutes attempt endpoints call)
// ---------------------------------------------------------------------------

/**
 * Start a server-graded attempt: entitlement-checked, the draw is made
 * here, and the returned questions carry no answer-key material.
 */
export async function createMockAttempt(
  uid: string,
  mockId: string,
): Promise<CreateMockAttemptResult> {
  const mock = MOCK_COMPOSITIONS.find((m) => m.id === mockId);
  if (!mock) {
    return { ok: false, error: 'UNKNOWN_MOCK', message: `'${mockId}' is not a known mock test.` };
  }
  if (!isGradableMock(mock)) {
    return {
      ok: false,
      error: 'MOCK_NOT_GRADED',
      message:
        'This mock is self-checked and is not server-graded, so it cannot be started as a graded attempt.',
    };
  }
  if (!(await hasActiveEntitlement(uid, PAID_COURSE_PRODUCT_ID))) {
    return {
      ok: false,
      error: 'NOT_ENTITLED',
      message: 'Mock attempts can only be started by a user with an active entitlement.',
    };
  }
  const startedAt = new Date();
  const expiresAt = new Date(
    startedAt.getTime() + mock.timeLimitMinutes * 60_000 + MOCK_ATTEMPT_GRACE_MS,
  );
  const record: MockAttemptRecord = {
    id: `att_${randomUUID()}`,
    uid,
    productId: PAID_COURSE_PRODUCT_ID,
    mockId,
    questionIds: drawQuestionIds(mock),
    startedAt: startedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    status: 'open',
    scorePct: null,
    correctCount: null,
    passed: null,
    submittedAt: null,
  };
  await getMockAttemptStore().createAttempt(record);
  const questions = record.questionIds
    .map((id) => questionView(id))
    .filter((q): q is MockAttemptQuestionView => q !== null);
  return { ok: true, attempt: record, mock, questions };
}

/**
 * Grade a submitted attempt. `answers` is aligned with the attempt's
 * served question order: each entry is the chosen option index, or null
 * for an unanswered question. The server — never the client — computes
 * the score, and the result reaches the certificate rule only through
 * recordMockPass().
 */
export async function submitMockAttempt(
  uid: string,
  mockId: string,
  attemptId: string,
  answers: unknown,
): Promise<SubmitMockAttemptResult> {
  const store = getMockAttemptStore();
  const attempt = await store.getAttempt(attemptId);
  if (!attempt) {
    return { ok: false, error: 'ATTEMPT_NOT_FOUND', message: 'No mock attempt exists with that id.' };
  }
  if (attempt.mockId !== mockId) {
    return {
      ok: false,
      error: 'ATTEMPT_MOCK_MISMATCH',
      message: 'That attempt belongs to a different mock test.',
    };
  }
  if (attempt.uid !== uid) {
    return {
      ok: false,
      error: 'ATTEMPT_NOT_OWNED',
      message: 'That mock attempt belongs to a different user.',
    };
  }
  if (attempt.status === 'graded') {
    return {
      ok: false,
      error: 'ATTEMPT_CLOSED',
      message: 'This attempt has already been submitted and graded.',
    };
  }
  if (attempt.status === 'expired' || Date.now() > new Date(attempt.expiresAt).getTime()) {
    // Enforce the late rule: close the attempt as expired (idempotent
    // conditional close) and record nothing.
    if (attempt.status === 'open') {
      await store.closeAttempt(attempt.id, {
        status: 'expired',
        scorePct: null,
        correctCount: null,
        passed: null,
        submittedAt: new Date().toISOString(),
      });
    }
    return {
      ok: false,
      error: 'ATTEMPT_EXPIRED',
      message: 'The submission window for this attempt has closed; the run was not graded.',
    };
  }

  // Validate the answers shape against the served questions.
  if (!Array.isArray(answers) || answers.length > attempt.questionIds.length) {
    return {
      ok: false,
      error: 'INVALID_ANSWERS',
      message: 'answers must be an array aligned with the served questions.',
    };
  }
  const chosen: (number | null)[] = [];
  for (let i = 0; i < attempt.questionIds.length; i++) {
    const entry = QUESTION_INDEX.get(attempt.questionIds[i]);
    const raw = i < answers.length ? answers[i] : null;
    if (raw === null || raw === undefined) {
      chosen.push(null);
      continue;
    }
    if (
      typeof raw !== 'number' ||
      !Number.isInteger(raw) ||
      raw < 0 ||
      !entry ||
      raw >= entry.question.options.length
    ) {
      return {
        ok: false,
        error: 'INVALID_ANSWERS',
        message: 'Each answer must be null or a valid option index for its question.',
      };
    }
    chosen.push(raw);
  }

  if (!(await hasActiveEntitlement(uid, PAID_COURSE_PRODUCT_ID))) {
    return {
      ok: false,
      error: 'NOT_ENTITLED',
      message: 'Mock results can only be recorded for a user with an active entitlement.',
    };
  }

  // Grade against the key — server-side, from the served order.
  const feedback: MockAttemptFeedback[] = [];
  let correctCount = 0;
  attempt.questionIds.forEach((questionId, i) => {
    const entry = QUESTION_INDEX.get(questionId);
    const correctIndex = entry ? entry.question.correctIndex : -1;
    const isCorrect = entry !== undefined && chosen[i] === correctIndex;
    if (isCorrect) correctCount += 1;
    feedback.push({
      questionId,
      chosenIndex: chosen[i],
      correctIndex,
      correct: isCorrect,
      explanation: entry ? entry.question.explanation : '',
    });
  });
  const totalQuestions = attempt.questionIds.length;
  const scorePct = totalQuestions === 0 ? 0 : Math.round((correctCount / totalQuestions) * 100);
  const mock = MOCK_COMPOSITIONS.find((m) => m.id === attempt.mockId);
  const passPercent = typeof mock?.passPercent === 'number' ? mock.passPercent : 0;
  const passed = scorePct >= passPercent;
  const submittedAt = new Date().toISOString();

  // Close first (conditional): a duplicate or concurrent submit loses
  // here and records nothing.
  const closed = await store.closeAttempt(attempt.id, {
    status: 'graded',
    scorePct,
    correctCount,
    passed,
    submittedAt,
  });
  if (!closed) {
    return {
      ok: false,
      error: 'ATTEMPT_CLOSED',
      message: 'This attempt has already been submitted and graded.',
    };
  }

  // Record through the existing seam — its pass computation (against the
  // authored pass mark snapshotted at record time) is unchanged; the
  // score it receives is now one the server computed from real answers.
  const recorded = await recordMockPass(uid, attempt.mockId, scorePct);
  if (!recorded.ok) {
    return {
      ok: false,
      error: recorded.error === 'NOT_ENTITLED' ? 'NOT_ENTITLED' : 'ATTEMPT_CLOSED',
      message: recorded.message,
    };
  }

  return {
    ok: true,
    attempt: closed,
    record: recorded.record,
    totalQuestions,
    correctCount,
    scorePct,
    passPercent,
    passed: recorded.record.passed,
    feedback,
  };
}
