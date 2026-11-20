import type { CurriculumLesson } from './types';

/**
 * Gap-Fill Phase 3 (Arduino) — the plan's ONE small schema addition
 * (GAP-FILL-PLAN.md §B.4): an optional, ordered `codeExamples` block on a
 * lesson. No pre-Arduino lesson type could honestly hold a sketch, so code
 * gets a first-class field instead of being buried in prose.
 *
 * Stage 1 (content authoring) defines the type here so the Arduino lesson
 * files type-check without touching shared files. Stage 2 (integration)
 * promotes the field onto `CurriculumLesson` in types.ts and renders it in
 * the study modal as a mono code card with line-by-line notes.
 */
export interface LessonCodeExample {
  id: string;
  /** e.g. 'Blink — the built-in LED on pin 13'. */
  title: string;
  /** Complete sketch text (Arduino C++). Every sketch shipped in a lesson is
   *  compile-verified for arduino:avr:uno at authoring time. */
  code: string;
  /** What the sketch does, in 1–3 plain sentences. */
  explanation: string;
  /** Line-by-line teaching notes; `line` quotes the exact code line. */
  lineNotes?: { line: string; note: string }[];
}

/** A CurriculumLesson carrying the optional Arduino code block. */
export type ArduinoLesson = CurriculumLesson & {
  codeExamples?: LessonCodeExample[];
};
