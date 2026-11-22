/**
 * examPackData.ts — PAID EXAM PACK (plan §1.5) aggregator.
 *
 * Single entry point over the Exam Pack's data files (viva, the four MCQ
 * sets, mock compositions). Counts are COMPUTED from the data, never
 * stored. The pack covers the free Arduino foundations and all three
 * paid modules (P1 + P2 + P3 ESP32). Serving is entitled-only, through
 * the T1 entitlement boundary (src/lib/paid/paidRoutes.ts): the full
 * pack and its PDF go only to entitled users; everyone else receives
 * counts and set titles, never a question or an answer.
 */
import type { PaidMcqSet, PaidVivaSet, MockComposition } from './examPackTypes';
import { PAID_VIVA_SETS } from './paidVivaData';
import { PAID_MCQ_FREE_ARDUINO_SET } from './paidMcqFreeArduinoData';
import { PAID_MCQ_P1_SET } from './paidMcqP1Data';
import { PAID_MCQ_P2_SET } from './paidMcqP2Data';
import { PAID_MCQ_P3_SET } from './paidMcqP3Data';
import { MOCK_COMPOSITIONS } from './mockTestData';

export const EXAM_PACK_VIVA_SETS: PaidVivaSet[] = PAID_VIVA_SETS;

export const EXAM_PACK_MCQ_SETS: PaidMcqSet[] = [
  PAID_MCQ_FREE_ARDUINO_SET,
  PAID_MCQ_P1_SET,
  PAID_MCQ_P2_SET,
  PAID_MCQ_P3_SET,
];

export const EXAM_PACK_MOCKS: MockComposition[] = MOCK_COMPOSITIONS;

export const EXAM_PACK_TOTALS = {
  vivaPairs: EXAM_PACK_VIVA_SETS.reduce((n, s) => n + s.questions.length, 0),
  mcqQuestions: EXAM_PACK_MCQ_SETS.reduce((n, s) => n + s.questions.length, 0),
  mocks: EXAM_PACK_MOCKS.length,
};
