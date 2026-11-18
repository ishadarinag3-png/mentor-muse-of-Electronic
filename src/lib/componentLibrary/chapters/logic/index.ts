import type { ComponentChapter } from '../../types';
import { LOG_LESSONS_PART_1 } from './logicLessonsPart1';
import { LOG_LESSONS_PART_2 } from './logicLessonsPart2';
import {
  LOG_APPLICATION_CATALOGUE,
  LOG_TECHNOLOGY_COMPARISON_TABLE,
  LOG_DATASHEET_PARAMETERS,
  LOG_CIRCUIT_DIAGRAMS,
  LOG_CALCULATORS_META,
} from './logicCatalogueAndSpecs';
import {
  LOG_FAILURE_MODES,
  LOG_TROUBLESHOOTING_GUIDE,
  LOG_PRACTICAL_PROJECTS,
  LOG_QUIZ_BANK,
  LOG_CANONICAL_19_SECTIONS,
  LOG_REFERENCES,
} from './logicProjectsAndQuiz';

export const ALL_LOG_LESSONS = [...LOG_LESSONS_PART_1, ...LOG_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_LOG_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const LOG_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-08-logic-digital',
  categoryId: 'comp-cat-08-logic-digital-ics',
  chapterNumber: 8,
  title: 'Chapter 8: Logic ICs & Digital Components — The Complete Professional Masterclass',
  subtitle: 'From logic levels and noise margins to full DIP pin identification, fanout/timing/pull-up budgets, family interfacing, failure analysis and the six-question selection workflow.',
  executiveSummary:
    'The complete Logic ICs & Digital Components chapter: 8 lessons covering digital fundamentals (the level quartet, valid bands and the forbidden zone, both noise margins, and the worked 74LS→74HC verdict NMH = −0.8 V with its HCT/pull-up/translator cures), families, packages and pin identification taught by drawings (74HC00 DIP-14 full pinout, 74HC595 DIP-16 full pinout with Q0 on pin 15, the DIP power-pin convention — pin 14/16 = VCC, pin 7/8 = GND — with the check-every-part exceptions rule and the NE555 DIP-8 counter-example), the mathematical model (per-state fanout with the package-total layer, propagation-delay path budgets from tpd maxima, open-drain pull-up bounds by the Folder 09 I2C method), types and variants (gates, latches, flip-flops, counters, shift registers, multiplexers, bus drivers, and the 555 as a digital-adjacent timer cross-referenced to the Capacitors chapter), datasheet parameters read at the corner (VIH/VIL/VOH/VOL with test currents, IIH/IIL/IOH/IOL, recommended ±4 mA class vs absolute-maximum ±25 mA class for 74HC pins, tpd, ICC static/dynamic with the CPD model, CIN), flagship applications closed end-to-end (RC + Schmitt debounce with both threshold times computed, 74HC595 LED driving at 3 mA per LED with the 24 mA package audit, I2C-style pull-up chosen inside its 967 Ω–11.8 kΩ window), failure modes and troubleshooting (floating CMOS inputs and shoot-through, latch-up from pin overvoltage, ground bounce priced at 64 mV against the 0.3 V TTL margin, mixed-family pairings, drive overload, slow/undefined edges), and a six-question selection workflow with a 12 V CD4000 → 5 V HC divider interface verified in both states — with 8 application roles, 6 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 14 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: LOG_CANONICAL_19_SECTIONS,
  lessons: ALL_LOG_LESSONS,
  applicationCatalogue: LOG_APPLICATION_CATALOGUE,
  technologyComparisonTable: LOG_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: LOG_DATASHEET_PARAMETERS,
  diagrams: LOG_CIRCUIT_DIAGRAMS,
  calculators: LOG_CALCULATORS_META,
  failureModes: LOG_FAILURE_MODES,
  troubleshootingGuide: LOG_TROUBLESHOOTING_GUIDE,
  practicalProjects: LOG_PRACTICAL_PROJECTS,
  quizBank: LOG_QUIZ_BANK,
  references: LOG_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-02-capacitors',
    'comp-cat-07-op-amps',
    'comp-cat-09-power-management-ics',
    'comp-cat-11-electromechanical-frequency',
    'comp-cat-12-protection-components',
  ],
};

export {
  LOG_LESSONS_PART_1,
  LOG_LESSONS_PART_2,
  LOG_APPLICATION_CATALOGUE,
  LOG_TECHNOLOGY_COMPARISON_TABLE,
  LOG_DATASHEET_PARAMETERS,
  LOG_CIRCUIT_DIAGRAMS,
  LOG_CALCULATORS_META,
  LOG_FAILURE_MODES,
  LOG_TROUBLESHOOTING_GUIDE,
  LOG_PRACTICAL_PROJECTS,
  LOG_QUIZ_BANK,
  LOG_CANONICAL_19_SECTIONS,
  LOG_REFERENCES,
};
