import type { ComponentChapter } from '../../types';
import { SEN_LESSONS_PART_1 } from './sensorsLessonsPart1';
import { SEN_LESSONS_PART_2 } from './sensorsLessonsPart2';
import {
  SEN_APPLICATION_CATALOGUE,
  SEN_TECHNOLOGY_COMPARISON_TABLE,
  SEN_DATASHEET_PARAMETERS,
  SEN_CIRCUIT_DIAGRAMS,
  SEN_CALCULATORS_META,
} from './sensorsCatalogueAndSpecs';
import {
  SEN_FAILURE_MODES,
  SEN_TROUBLESHOOTING_GUIDE,
  SEN_PRACTICAL_PROJECTS,
  SEN_QUIZ_BANK,
  SEN_CANONICAL_19_SECTIONS,
  SEN_REFERENCES,
} from './sensorsProjectsAndQuiz';

export const ALL_SEN_LESSONS = [...SEN_LESSONS_PART_1, ...SEN_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_SEN_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const SEN_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-10-sensors-transducers',
  categoryId: 'comp-cat-10-sensors-transducers',
  chapterNumber: 10,
  title: 'Chapter 10: Sensors & Transducers — The Complete Professional Masterclass',
  subtitle: 'From transduction vocabulary and drawn pin identification to the beta equation, bridge arithmetic, four closed flagship designs, the failure modes that make channels lie, and a six-question selection workflow.',
  executiveSummary:
    'The complete Sensors & Transducers chapter: 8 lessons covering sensing fundamentals (transduction, sensitivity as a local slope, offset, linearity, hysteresis, repeatability, response time — with the LM35-class 10 mV/°C line as the reference transfer), device families, packages and pin identification taught by drawings (LM35 TO-92 flat-side pinout 1 +Vs / 2 Vout / 3 GND; A3144-class Hall switch 1 VCC / 2 GND / 3 OUT open-collector; HC-SR04 pin row; bare-vs-module DHT22 — and the rule that TO-92 is an outline, never a pinout), the mathematical model (divider readout with setpoint-matched sensitivity, the NTC beta equation in both directions for the nominal 10K/B3950 class with α = −B/T², the Wheatstone bridge exact and small-signal forms, ADC resolution in physical units), types and variants across temperature (NTC/RTD/LM35-class/digital), light (LDR as order-of-magnitude threshold device vs the quantitative photodiode), position/distance (Hall/ultrasonic/PIR — including what each cannot detect), strain bridges, and gas/environmental classes at overview level, datasheet parameters read as an error budget (accuracy vs resolution vs repeatability, worst-case and RSS combination, drift, self-heating, excitation limits), four flagship applications closed end-to-end (divider thermometer at its setpoint: 1.650 V, −36.66 mV/°C, 0.022 °C/LSB, 0.272 mW; BPW34 transimpedance amplifier sized here and cross-referenced to syllabus Folder 21 with Vout = −Iph·Rf; HC-SR04 ranging with the speed-of-sound temperature correction, 5.82 ms ↔ 1.00 m at 20 °C; strain bridge 2.50 mV amplified ×400 to 1.00 V with the offset warning), failure modes and troubleshooting (self-heating priced and pulsed away, 2-wire PT100 lead error +5.19 °C per 2 Ω with PT1000/3-wire/Kelvin cures, noise on high-impedance nodes, condensation and aging drift, the substitution test), and a six-question selection workflow run on a cold-chain logger that rejects the ±0.5 °C-class module at Q2 on arithmetic — with 8 application roles, 6 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 14 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: SEN_CANONICAL_19_SECTIONS,
  lessons: ALL_SEN_LESSONS,
  applicationCatalogue: SEN_APPLICATION_CATALOGUE,
  technologyComparisonTable: SEN_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: SEN_DATASHEET_PARAMETERS,
  diagrams: SEN_CIRCUIT_DIAGRAMS,
  calculators: SEN_CALCULATORS_META,
  failureModes: SEN_FAILURE_MODES,
  troubleshootingGuide: SEN_TROUBLESHOOTING_GUIDE,
  practicalProjects: SEN_PRACTICAL_PROJECTS,
  quizBank: SEN_QUIZ_BANK,
  references: SEN_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-02-capacitors',
    'comp-cat-07-op-amps',
    'comp-cat-08-logic-digital-ics',
    'comp-cat-11-electromechanical-frequency',
    'comp-cat-12-protection-components',
  ],
};

export {
  SEN_LESSONS_PART_1,
  SEN_LESSONS_PART_2,
  SEN_APPLICATION_CATALOGUE,
  SEN_TECHNOLOGY_COMPARISON_TABLE,
  SEN_DATASHEET_PARAMETERS,
  SEN_CIRCUIT_DIAGRAMS,
  SEN_CALCULATORS_META,
  SEN_FAILURE_MODES,
  SEN_TROUBLESHOOTING_GUIDE,
  SEN_PRACTICAL_PROJECTS,
  SEN_QUIZ_BANK,
  SEN_CANONICAL_19_SECTIONS,
  SEN_REFERENCES,
};
