/**
 * examPackTypes.ts — PAID EXAM PACK (plan §1.5), Stage 1: standalone data.
 *
 * Types for the paid Exam Pack: viva Q&A for the paid modules and the
 * "Arduino & Projects" MCQ set. These mirror the free formats on purpose —
 * viva mirrors `VivaQuestion`/`VivaSet` in src/lib/mcq/vivaData.ts, and the
 * MCQ shape mirrors the MCQ & Viva tab's normalised `McqQuestion` in
 * src/lib/mcq/mcqAdapter.ts (key field `correctIndex`) — so the later
 * integration stage can adapt this data exactly the way the free banks are
 * adapted today. Differences from the free shapes, stated plainly:
 *  - grouping is by paid module (`moduleId`) instead of canonical chapter;
 *  - every item carries a `lessonId` cross-reference (free lesson id
 *    `ard-…`, or paid lesson id `p1-…` / `p2-…`) that the standalone
 *    validator resolves against the real registries;
 *  - MCQ `difficulty` is a closed union here (the free bank's is a loose
 *    optional string) so the difficulty spread is checkable.
 *
 * This file and its siblings are SERVER-SIDE PAID DATA. Nothing in the
 * client bundle imports them; they are not registered in paidLessons.ts.
 * They are served to entitled users only through the same T1 entitlement
 * boundary as the paid lessons (GET /api/paid/exampack and its PDF route
 * in src/lib/paid/paidRoutes.ts); non-entitled callers receive counts
 * and set titles only.
 */

export type PaidMcqDifficulty = 'recall' | 'application' | 'calculation';

export interface PaidVivaQuestion {
  /** Stable unique id: `viva-<moduleId>-<nn>`. */
  id: string;
  /** Paid module this pair belongs to: `p1-circuit-design` | `p2-advanced-projects` | `p3-esp32-iot`. */
  moduleId: string;
  /** The lesson the answer is grounded in (paid lesson id). */
  lessonId: string;
  question: string;
  answer: string;
}

export interface PaidVivaSet {
  id: string;
  moduleId: string;
  title: string;
  questions: PaidVivaQuestion[];
}

export interface PaidMcqQuestion {
  /** Stable unique id: `pmcq-fa-<nn>` | `pmcq-p1-<nn>` | `pmcq-p2-<nn>` | `pmcq-p3-<nn>`. */
  id: string;
  /** The lesson this question examines (free `ard-…` or paid `p1-…`/`p2-…`/`p3-…` id). */
  lessonId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
  difficulty: PaidMcqDifficulty;
}

export interface PaidMcqSet {
  id: string;
  title: string;
  questions: PaidMcqQuestion[];
}

/**
 * Mock-test composition metadata (data only — no UI, no engine). A mock is
 * described as a draw from named sets with a time limit and a pass mark, so
 * the later integration stage can build the timed mode honestly from the
 * same numbers. Draws must not exceed the sets' real sizes; the validator
 * checks that against the authored sets.
 */
export interface MockDraw {
  setId: string;
  count: number;
}

export interface MockComposition {
  id: string;
  title: string;
  kind: 'mcq' | 'viva';
  draws: MockDraw[];
  timeLimitMinutes: number;
  /** Pass mark as a percentage of questions answered correctly (MCQ mocks). */
  passPercent?: number;
  notes: string;
}
