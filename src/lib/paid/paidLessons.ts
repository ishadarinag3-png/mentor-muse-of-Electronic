// src/lib/paid/paidLessons.ts
//
// Paid Course Phase T1 — the paid-content registry (PAID-COURSE-PLAN.md §4.2).
//
// ⚠️ SERVER-ONLY MODULE — THE LOAD-BEARING RULE OF THE PAID COURSE:
// paid lesson bodies live here, on the server, and are served ONLY by
// GET /api/paid/lessons/:id to callers whose entitlement has been verified
// (see src/lib/paid/paidRoutes.ts). This module must NEVER be imported from
// client code (anything reachable from src/main.tsx): the client bundle in
// dist/ is public, and a paid body in it would be a paywall in name only.
// The bundle-absence proof lives in scripts/runPaidEntitlementsTests.ts,
// which greps the built dist/ for the fixture canary below.
//
// Today the registry contains exactly ONE lesson: a clearly-labelled TEST
// FIXTURE used to prove the entitlement layer end-to-end. It is not course
// content. The real paid lessons (Modules P1–P3 of the plan) are authored
// in the paid-content phase and added here — as data, on the server, in
// exactly this shape.

export interface PaidLessonSection {
  heading: string;
  paragraphs: string[];
  code?: string;
}

export interface PaidLessonBody {
  sections: PaidLessonSection[];
}

export interface PaidLesson {
  id: string;
  productId: string;
  title: string;
  /** Public syllabus metadata — safe to show to non-entitled visitors. */
  description: string;
  /** True for test data that exists only to exercise the entitlement layer. */
  isFixture: boolean;
  body: PaidLessonBody;
}

/** Public metadata view of a paid lesson: everything except the body. */
export interface PaidLessonMetadata {
  id: string;
  productId: string;
  title: string;
  description: string;
  isFixture: boolean;
}

export interface PaidProduct {
  id: string;
  title: string;
  description: string;
  /** True for test data that exists only to exercise the entitlement layer. */
  isFixture: boolean;
}

export const PAID_PRODUCTS: PaidProduct[] = [
  {
    id: 'arduino-circuit-projects',
    title: 'Arduino & Circuit Projects',
    description:
      'The paid course of PAID-COURSE-PLAN.md: Circuit Design for Arduino Builders, Advanced Projects, and ESP32 & IoT. Content is authored in the paid-content phase; no lessons exist yet.',
    isFixture: false,
  },
  {
    id: 'eem-fixture-product',
    title: 'FIXTURE — Entitlement Test Product (not a real course)',
    description:
      'FIXTURE product used only to prove the T1 entitlement layer in tests. It is not sold and contains no course content.',
    isFixture: true,
  },
];

// ---------------------------------------------------------------------------
// THE FIXTURE LESSON — test data, labelled as a fixture in its id, its
// title, its description and every body section. The canary string below is
// unique on purpose: the T1 test suite greps the built client bundle for it
// and fails if it ever appears there.
// ---------------------------------------------------------------------------

export const FIXTURE_CANARY = 'EEM-FIXTURE-CANARY-9c41f7';

const FIXTURE_LESSON: PaidLesson = {
  id: 'fixture-entitlement-canary',
  productId: 'eem-fixture-product',
  title: 'FIXTURE — Entitlement Canary Lesson (test data, not course content)',
  description:
    'FIXTURE lesson that exists only to prove paid content is served to entitled users and withheld from everyone else.',
  isFixture: true,
  body: {
    sections: [
      {
        heading: 'FIXTURE — what this lesson is',
        paragraphs: [
          'This is a FIXTURE lesson: automated test data for the Paid Course Phase T1 entitlement layer. It is not course content, teaches nothing, and is never sold.',
          `Canary: ${FIXTURE_CANARY}. If this string is ever found in the public client bundle (dist/), the paywall has leaked and the T1 test suite fails.`,
        ],
      },
      {
        heading: 'FIXTURE — why you can read this',
        paragraphs: [
          'You can read this body only because the server verified your sign-in token AND found an active entitlement for the fixture product on your account. Without the entitlement, the API returns the lesson title and description only, with HTTP 403.',
        ],
        code: '// FIXTURE code block — proves code content follows the same rule as prose.\n// canary: EEM-FIXTURE-CANARY-9c41f7',
      },
    ],
  },
};

export const PAID_LESSONS: PaidLesson[] = [FIXTURE_LESSON];

const lessonsById = new Map(PAID_LESSONS.map((l) => [l.id, l]));
const productsById = new Map(PAID_PRODUCTS.map((p) => [p.id, p]));

export function getPaidLesson(id: string): PaidLesson | null {
  return lessonsById.get(id) || null;
}

export function getPaidProduct(id: string): PaidProduct | null {
  return productsById.get(id) || null;
}

export function toPaidLessonMetadata(lesson: PaidLesson): PaidLessonMetadata {
  return {
    id: lesson.id,
    productId: lesson.productId,
    title: lesson.title,
    description: lesson.description,
    isFixture: lesson.isFixture,
  };
}

export function listPaidLessonMetadata(productId?: string): PaidLessonMetadata[] {
  return PAID_LESSONS.filter((l) => !productId || l.productId === productId).map(
    toPaidLessonMetadata
  );
}
