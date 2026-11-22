/**
 * mockTestData.ts — PAID EXAM PACK (plan §1.5), Stage 1: standalone data.
 *
 * Mock-test composition metadata ONLY: each mock is described as a draw
 * from named question sets with a time limit (and, for MCQ mocks, a pass
 * mark), so the later integration stage can build the timed mode from
 * these numbers. There is NO mock-test engine, UI, timer or scoring code
 * in this stage, and nothing imports this file yet.
 *
 * SERVER-SIDE PAID DATA, like its sibling sets.
 */

import type { MockComposition } from './examPackTypes';

export const MOCK_COMPOSITIONS: MockComposition[] = [
  {
    id: 'mock-mcq-full',
    title: 'Mock Test — Arduino & Projects (full)',
    kind: 'mcq',
    draws: [
      { setId: 'paid-mcq-free-arduino', count: 8 },
      { setId: 'paid-mcq-p1-circuit-design', count: 6 },
      { setId: 'paid-mcq-p2-projects', count: 6 },
    ],
    timeLimitMinutes: 20,
    passPercent: 60,
    notes:
      'Full-course MCQ mock: draws 8 questions from the free Arduino set, 6 from Paid P1 (Circuit Design) and 6 from Paid P2 (Advanced Projects) — 20 questions in total. The 20-minute limit and 60% pass mark are the mock-mode parameters of PAID-COURSE-PLAN.md §1.5. This is composition data only — no mock-test engine, timer or scoring exists yet; the integration stage builds those from these numbers.',
  },
  {
    id: 'mock-mcq-p1-focus',
    title: 'Mock Test — Circuit Design Focus',
    kind: 'mcq',
    draws: [
      { setId: 'paid-mcq-p1-circuit-design', count: 10 },
      { setId: 'paid-mcq-free-arduino', count: 5 },
    ],
    timeLimitMinutes: 15,
    passPercent: 60,
    notes:
      'Focused MCQ mock on Paid P1 (Circuit Design): draws 10 questions from the P1 set and 5 from the free Arduino set — 15 questions in total. The 15-minute limit and 60% pass mark are the mock-mode parameters of PAID-COURSE-PLAN.md §1.5. This is composition data only — no mock-test engine, timer or scoring exists yet; the integration stage builds those from these numbers.',
  },
  {
    id: 'mock-viva-paid',
    title: 'Mock Viva — Paid Modules',
    kind: 'viva',
    draws: [
      { setId: 'viva-set-p1-circuit-design', count: 5 },
      { setId: 'viva-set-p2-advanced-projects', count: 5 },
    ],
    timeLimitMinutes: 15,
    notes:
      'Paid-modules viva mock: draws 5 question–answer pairs from the P1 viva set and 5 from the P2 viva set — 10 pairs in total, to be answered aloud against the model answers. The 15-minute limit is the mock-mode parameter of PAID-COURSE-PLAN.md §1.5. There is deliberately no pass mark set for this mock: a viva is self-checked against the model answers, not machine-scored, so no pass percentage is claimed. This is composition data only — no mock-test engine or timer exists yet; the integration stage builds those from these numbers.',
  },
];
