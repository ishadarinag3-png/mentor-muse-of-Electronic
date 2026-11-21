import type { ArduinoLesson } from '../codeExampleTypes';
import { LESSON_ARD_7_DIGITAL_INPUT_BUTTONS } from './chapter13/ard_lesson7_digital_input_buttons';
import { LESSON_ARD_8_ANALOG_INPUT_ADC } from './chapter13/ard_lesson8_analog_input_adc';
import { LESSON_ARD_9_PWM_ANALOG_WRITE } from './chapter13/ard_lesson9_pwm_analog_write';
import { LESSON_ARD_10_SERIAL_MONITOR } from './chapter13/ard_lesson10_serial_monitor';
import { LESSON_ARD_11_LDR_NIGHT_LIGHT } from './chapter13/ard_lesson11_ldr_night_light';
import { LESSON_ARD_12_DHT11 } from './chapter13/ard_lesson12_dht11';

/**
 * Chapter 13 (continued): Arduino Uno — First Sketches to Sensor Projects
 * (Module 8: Arduino & Microcontroller Projects, Level 4).
 *
 * Gap-Fill Phase 3, Sub-Phase 2: lessons 7–12 (Digital Input, Analog Input,
 * PWM, Serial Monitor, LDR, DHT11). Authored as a separate aggregator so
 * Sub-Phase 1's files were never edited; the integration stage merges
 * CHAPTER_13_LESSONS_PART2 into CHAPTER_13_LESSONS. Every sketch in these
 * lessons is compile-verified for arduino:avr:uno and every learner-built
 * circuit passed the Circuit-Test Gate (simulation) — see
 * ARDUINO-PHASE2-REPORT.md.
 */
export const CHAPTER_13_LESSONS_PART2: ArduinoLesson[] = [
  LESSON_ARD_7_DIGITAL_INPUT_BUTTONS,
  LESSON_ARD_8_ANALOG_INPUT_ADC,
  LESSON_ARD_9_PWM_ANALOG_WRITE,
  LESSON_ARD_10_SERIAL_MONITOR,
  LESSON_ARD_11_LDR_NIGHT_LIGHT,
  LESSON_ARD_12_DHT11
];
