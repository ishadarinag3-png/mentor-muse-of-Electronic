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
// The registry contains the clearly-labelled TEST FIXTURE (proves the
// entitlement layer end-to-end; not course content) plus the real paid
// lessons as they are authored — as data, on the server, in exactly this
// shape. Modules P1 (Circuit Design for Arduino Builders, 8 lessons),
// P2 (Advanced Projects, 8 guided builds) and P3 (ESP32 & IoT, 6 lessons)
// were authored in the paid-content phases; all 22 paid lessons of
// PAID-COURSE-PLAN.md now exist in this registry.

export interface PaidLessonSection {
  heading: string;
  paragraphs: string[];
  code?: string;
}

/**
 * A diagram for a paid lesson, stored as a drawing SPECIFICATION (data).
 * The free course's diagrams are React components in the client bundle —
 * paid lessons cannot use that path (their bodies never enter the bundle),
 * so a paid diagram is specified here as structured data: the elements to
 * draw, how they connect, and the exact labels/values to print. A future
 * paid-lesson renderer turns the spec into the drawn diagram; until that
 * renderer exists the spec is the complete, reviewable diagram definition.
 * Diagrams are our own, drawn for these lessons — never copied.
 */
export interface PaidDiagramSpec {
  id: string;
  title: string;
  caption: string;
  /** The drawn elements (components, sources, meters), each with its value. */
  elements: string[];
  /** How the elements connect, node by node. */
  connections: string[];
  /** Every label printed on the drawing (node names, voltages, currents). */
  labels: string[];
  /** Formula printed beside the diagram, in the house diagram style. */
  formula?: string;
}

export interface PaidWorkedExample {
  title: string;
  /** The givens, each with its value and where it comes from. */
  given: string[];
  /** Step-by-step working; every number is derived in a step, none asserted. */
  steps: string[];
  answer: string;
}

export interface PaidTroubleshootingRow {
  symptom: string;
  likelyCause: string;
  fix: string;
}

/** A practice question carried inside the lesson body (the paid Exam Pack
    MCQ set is a later phase — see PAID-COURSE-PLAN.md §1.5). */
export interface PaidPracticeQuestion {
  question: string;
  answer: string;
}

/**
 * One row of Knight's circuit-test record (plan Addendum): every circuit a
 * paid lesson tells a learner to build is scrutinised and tested in a
 * virtual environment BEFORE publication, and the record travels with the
 * lesson data. Results are simulation/computation only — never bench
 * measurements (plan §6.1). Only PASS rows may exist in published data:
 * a failing circuit is fixed and re-tested, or held out.
 */
export interface PaidCircuitTestRecord {
  circuit: string;
  /** e.g. 'MNA simulation (app solver)', 'computed trace', 'datasheet scrutiny', 'arithmetic'. */
  method: string;
  expected: string;
  simulated: string;
  verdict: 'PASS';
}

export interface PaidLessonBody {
  /** Learning objectives — what the learner can do after this lesson. */
  objectives?: string[];
  sections: PaidLessonSection[];
  diagrams?: PaidDiagramSpec[];
  workedExamples?: PaidWorkedExample[];
  troubleshooting?: PaidTroubleshootingRow[];
  practiceQuestions?: PaidPracticeQuestion[];
  circuitTests?: PaidCircuitTestRecord[];
}

/** A teaching module inside a product (plan §1.2–§1.4). */
export interface PaidModule {
  id: string;
  productId: string;
  title: string;
  description: string;
  /** Lesson ids in teaching order. */
  lessonIds: string[];
}

export interface PaidLesson {
  id: string;
  productId: string;
  title: string;
  /** Public syllabus metadata — safe to show to non-entitled visitors. */
  description: string;
  /** True for test data that exists only to exercise the entitlement layer. */
  isFixture: boolean;
  /** Module this lesson belongs to (absent on the fixture). */
  moduleId?: string;
  /** Ids of FREE lessons this paid lesson builds on (cross-links, plan §1.2). */
  extendsFreeLessons?: string[];
  estimatedMinutes?: number;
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
      'The paid course of PAID-COURSE-PLAN.md: Circuit Design for Arduino Builders, Advanced Projects, and ESP32 & IoT. All three modules — P1 (Circuit Design for Arduino Builders, 8 lessons), P2 (Advanced Projects, 8 guided builds) and P3 (ESP32 & IoT, 6 lessons), 22 lessons in total — are authored and served from this registry.',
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

// ---------------------------------------------------------------------------
// MODULE P1 — Circuit Design for Arduino Builders (plan §1.2), authored in
// the paid-content phase. Each lesson is a server-side data file under
// src/lib/paid/lessons/; every circuit in them passed the circuit-test gate
// (simulation/computation — never bench-verified) before inclusion, and the
// per-lesson test records travel inside the lesson data (body.circuitTests).
// Lesson 1 is the plan-recommended FREE preview (plan §2) — that is
// decision D7, still Knight's to take; it changes nothing in this data:
// the lesson is authored and stored exactly like the other seven, and any
// preview would be an entitlement-layer decision, not a data change.
// ---------------------------------------------------------------------------

import { P1_LESSON_1 } from './lessons/p1_lesson1_powering';
import { P1_LESSON_2 } from './lessons/p1_lesson2_decoupling';
import { P1_LESSON_3 } from './lessons/p1_lesson3_transistors';
import { P1_LESSON_4 } from './lessons/p1_lesson4_motors';
import { P1_LESSON_5 } from './lessons/p1_lesson5_relays';
import { P1_LESSON_6 } from './lessons/p1_lesson6_sensors';
import { P1_LESSON_7 } from './lessons/p1_lesson7_battery';
import { P1_LESSON_8 } from './lessons/p1_lesson8_pcb';

export const P1_LESSONS: PaidLesson[] = [
  P1_LESSON_1,
  P1_LESSON_2,
  P1_LESSON_3,
  P1_LESSON_4,
  P1_LESSON_5,
  P1_LESSON_6,
  P1_LESSON_7,
  P1_LESSON_8,
];

// ---------------------------------------------------------------------------
// MODULE P2 — Advanced Projects (plan §1.3), authored in the paid-content
// phase after P1. Eight guided builds in the same server-side shape: every
// circuit passed the circuit-test gate (simulation/computation — never
// bench-verified) before inclusion, and the per-lesson test records travel
// inside the lesson data (body.circuitTests). Every load in every project
// is low-voltage DC; the capstone (Lesson 8) is the certificate-eligible
// build of plan §1.5/§1.6 — the certificate machinery itself is Phase T3
// and does not exist yet, and the lesson data says so.
// ---------------------------------------------------------------------------

import { P2_LESSON_1 } from './lessons/p2_lesson1_dustbin';
import { P2_LESSON_2 } from './lessons/p2_lesson2_radar';
import { P2_LESSON_3 } from './lessons/p2_lesson3_rfid';
import { P2_LESSON_4 } from './lessons/p2_lesson4_soil';
import { P2_LESSON_5 } from './lessons/p2_lesson5_stepper';
import { P2_LESSON_6 } from './lessons/p2_lesson6_bluetooth';
import { P2_LESSON_7 } from './lessons/p2_lesson7_tempfan';
import { P2_LESSON_8 } from './lessons/p2_lesson8_capstone';

export const P2_LESSONS: PaidLesson[] = [
  P2_LESSON_1,
  P2_LESSON_2,
  P2_LESSON_3,
  P2_LESSON_4,
  P2_LESSON_5,
  P2_LESSON_6,
  P2_LESSON_7,
  P2_LESSON_8,
];

// ---------------------------------------------------------------------------
// MODULE P3 — ESP32 & IoT (plan §1.4), authored in the paid-content phase
// after P2. Six lessons in the same server-side shape: every wired circuit
// passed the circuit-test gate (simulation/computation — never
// bench-verified) before inclusion, and the per-lesson test records travel
// inside the lesson data (body.circuitTests). Every sketch was compiled
// for the ESP32 with arduino-cli (esp32:esp32 core, DOIT ESP32 DEVKIT V1
// target) before embedding. All loads are low-voltage DC; the capstone
// (Lesson 6) is the module's certificate-eligible build of plan
// §1.5/§1.6 — the certificate machinery itself is Phase T3 and does not
// exist yet, and the lesson data says so.
// ---------------------------------------------------------------------------

import { P3_LESSON_1 } from './lessons/p3_lesson1_meet';
import { P3_LESSON_2 } from './lessons/p3_lesson2_ide';
import { P3_LESSON_3 } from './lessons/p3_lesson3_webserver';
import { P3_LESSON_4 } from './lessons/p3_lesson4_cloud';
import { P3_LESSON_5 } from './lessons/p3_lesson5_control';
import { P3_LESSON_6 } from './lessons/p3_lesson6_capstone';

export const P3_LESSONS: PaidLesson[] = [
  P3_LESSON_1,
  P3_LESSON_2,
  P3_LESSON_3,
  P3_LESSON_4,
  P3_LESSON_5,
  P3_LESSON_6,
];

export const PAID_MODULES: PaidModule[] = [
  {
    id: 'p1-circuit-design',
    productId: 'arduino-circuit-projects',
    title: 'Module P1 — Circuit Design for Arduino Builders',
    description:
      'The electronics underneath Arduino projects: powering them properly, decoupling and resets, transistors as switches, motors and inductive loads, relays and isolation, reading sensors honestly, battery power and runtime maths, and going from breadboard to a board that lasts. Every circuit was simulation-tested before publication; results are simulated/computed, never bench-verified.',
    lessonIds: P1_LESSONS.map((l) => l.id),
  },
  {
    id: 'p2-advanced-projects',
    productId: 'arduino-circuit-projects',
    title: 'Module P2 — Advanced Projects',
    description:
      'Eight guided builds on the free course\u2019s foundation: a smart dustbin, an ultrasonic radar scanner, RFID access control, automatic plant watering, stepper motor positioning, Bluetooth control, a temperature-controlled fan, and the capstone room automation controller. Every circuit was simulation-tested before publication; results are simulated/computed, never bench-verified. Every load is low-voltage DC.',
    lessonIds: P2_LESSONS.map((l) => l.id),
  },
  {
    id: 'p3-esp32-iot',
    productId: 'arduino-circuit-projects',
    title: 'Module P3 — ESP32 & IoT',
    description:
      'The ESP32 as the Arduino graduate\u2019s next board: what the chip really is (dual-core, radios on the die, 3.3 V logic and the pin caveats that bite), the IDE and upload differences, a Wi-Fi web server serving live sensor readings, logging those readings to the cloud, MQTT control of an LED and a relay-driven low-voltage lamp, and the capstone Wi-Fi weather station with alerts. Every wired circuit was simulation-tested before publication; network behaviour was validated by computed traces of the sketches\u2019 own logic — results are simulated/computed, never bench-verified. Every load is low-voltage DC.',
    lessonIds: P3_LESSONS.map((l) => l.id),
  },
];

export const PAID_LESSONS: PaidLesson[] = [FIXTURE_LESSON, ...P1_LESSONS, ...P2_LESSONS, ...P3_LESSONS];

const lessonsById = new Map(PAID_LESSONS.map((l) => [l.id, l]));
const productsById = new Map(PAID_PRODUCTS.map((p) => [p.id, p]));
const modulesById = new Map(PAID_MODULES.map((m) => [m.id, m]));

export function getPaidLesson(id: string): PaidLesson | null {
  return lessonsById.get(id) || null;
}

export function getPaidProduct(id: string): PaidProduct | null {
  return productsById.get(id) || null;
}

export function getPaidModule(id: string): PaidModule | null {
  return modulesById.get(id) || null;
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
