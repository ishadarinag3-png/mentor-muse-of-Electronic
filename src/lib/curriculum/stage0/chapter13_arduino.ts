import type { ArduinoLesson } from '../codeExampleTypes';
import { LESSON_ARD_1_WHAT_IS_ARDUINO } from './chapter13/ard_lesson1_what_is_arduino';
import { LESSON_ARD_2_UNO_PINOUT_SPECS } from './chapter13/ard_lesson2_uno_pinout_specs';
import { LESSON_ARD_3_CHOOSING_BOARD } from './chapter13/ard_lesson3_choosing_board';
import { LESSON_ARD_4_IDE_FIRST_UPLOAD } from './chapter13/ard_lesson4_ide_first_upload';
import { LESSON_ARD_5_SKETCH_ANATOMY } from './chapter13/ard_lesson5_sketch_anatomy';
import { LESSON_ARD_6_DIGITAL_OUTPUT_BLINK } from './chapter13/ard_lesson6_digital_output_blink';

/**
 * Chapter 13: Arduino Uno — First Sketches to Sensor Projects
 * (Module 8: Arduino & Microcontroller Projects, Level 4).
 *
 * Gap-Fill Phase 3, Sub-Phase 1: lessons 1–6 (Start Here + the first two
 * Programming Foundations lessons). Lessons 7–18 arrive in Sub-Phases 2–3.
 * Every sketch in these lessons is compile-verified for arduino:avr:uno and
 * every learner-built circuit passed the Circuit-Test Gate (simulation) —
 * see ARDUINO-PHASE1-REPORT.md.
 */
export const CHAPTER_13_LESSONS: ArduinoLesson[] = [
  LESSON_ARD_1_WHAT_IS_ARDUINO,
  LESSON_ARD_2_UNO_PINOUT_SPECS,
  LESSON_ARD_3_CHOOSING_BOARD,
  LESSON_ARD_4_IDE_FIRST_UPLOAD,
  LESSON_ARD_5_SKETCH_ANATOMY,
  LESSON_ARD_6_DIGITAL_OUTPUT_BLINK
];
