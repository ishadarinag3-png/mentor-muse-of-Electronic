import type { ArduinoLesson } from '../codeExampleTypes';
import { LESSON_ARD_13_HCSR04_PIR } from './chapter13/ard_lesson13_hcsr04_pir';
import { LESSON_ARD_14_ACTUATORS } from './chapter13/ard_lesson14_actuators';
import { LESSON_ARD_15_TRAFFIC_LIGHT } from './chapter13/ard_lesson15_traffic_light';
import { LESSON_ARD_16_VOLTMETER_LCD } from './chapter13/ard_lesson16_voltmeter_lcd';
import { LESSON_ARD_17_OBSTACLE_ROBOT } from './chapter13/ard_lesson17_obstacle_robot';
import { LESSON_ARD_18_UPLOAD_TROUBLESHOOTING } from './chapter13/ard_lesson18_upload_troubleshooting';

/**
 * Chapter 13 (continued): Arduino Uno — First Sketches to Sensor Projects
 * (Module 8: Arduino & Microcontroller Projects, Level 4).
 *
 * Gap-Fill Phase 3, Sub-Phase 3: lessons 13–18 (HC-SR04 + PIR sensing,
 * actuators, Traffic Light project, I2C LCD Voltmeter project,
 * Obstacle-Avoiding Robot project, Upload Troubleshooting). Authored as a
 * separate aggregator so Sub-Phases 1–2's files were never edited; the
 * integration stage merges CHAPTER_13_LESSONS_PART3 into CHAPTER_13_LESSONS.
 * Every sketch in these lessons is compile-verified for arduino:avr:uno and
 * every learner-built circuit passed the Circuit-Test Gate (simulation) —
 * see ARDUINO-PHASE3-REPORT.md.
 */
export const CHAPTER_13_LESSONS_PART3: ArduinoLesson[] = [
  LESSON_ARD_13_HCSR04_PIR,
  LESSON_ARD_14_ACTUATORS,
  LESSON_ARD_15_TRAFFIC_LIGHT,
  LESSON_ARD_16_VOLTMETER_LCD,
  LESSON_ARD_17_OBSTACLE_ROBOT,
  LESSON_ARD_18_UPLOAD_TROUBLESHOOTING
];
