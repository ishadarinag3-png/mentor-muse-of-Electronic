/**
 * examPackData.ts — PAID EXAM PACK (plan §1.5), Stage 1 aggregator.
 *
 * Single entry point over the Exam Pack's standalone data files (viva,
 * the three MCQ sets, mock compositions). Counts are COMPUTED from the
 * data, never stored. Nothing imports this file yet — registration and
 * entitled-only serving belong to the integration stage, through the T1
 * entitlement boundary. P3 (ESP32) sets are a later add-on and are
 * deliberately absent: this pack covers P1 + P2 and the free Arduino
 * foundations only, and says so.
 */
import type { PaidMcqSet, PaidVivaSet, MockComposition } from './examPackTypes';
import { PAID_VIVA_SETS } from './paidVivaData';
import { PAID_MCQ_FREE_ARDUINO_SET } from './paidMcqFreeArduinoData';
import { PAID_MCQ_P1_SET } from './paidMcqP1Data';
import { PAID_MCQ_P2_SET } from './paidMcqP2Data';
import { MOCK_COMPOSITIONS } from './mockTestData';

export const EXAM_PACK_VIVA_SETS: PaidVivaSet[] = PAID_VIVA_SETS;

export const EXAM_PACK_MCQ_SETS: PaidMcqSet[] = [
  PAID_MCQ_FREE_ARDUINO_SET,
  PAID_MCQ_P1_SET,
  PAID_MCQ_P2_SET,
];

export const EXAM_PACK_MOCKS: MockComposition[] = MOCK_COMPOSITIONS;

export const EXAM_PACK_TOTALS = {
  vivaPairs: EXAM_PACK_VIVA_SETS.reduce((n, s) => n + s.questions.length, 0),
  mcqQuestions: EXAM_PACK_MCQ_SETS.reduce((n, s) => n + s.questions.length, 0),
  mocks: EXAM_PACK_MOCKS.length,
};
