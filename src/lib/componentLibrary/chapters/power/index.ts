import type { ComponentChapter } from '../../types';
import { PWR_LESSONS_PART_1 } from './powerLessonsPart1';
import { PWR_LESSONS_PART_2 } from './powerLessonsPart2';
import {
  PWR_APPLICATION_CATALOGUE,
  PWR_TECHNOLOGY_COMPARISON_TABLE,
  PWR_DATASHEET_PARAMETERS,
  PWR_CIRCUIT_DIAGRAMS,
  PWR_CALCULATORS_META,
} from './powerCatalogueAndSpecs';
import {
  PWR_FAILURE_MODES,
  PWR_TROUBLESHOOTING_GUIDE,
  PWR_PRACTICAL_PROJECTS,
  PWR_QUIZ_BANK,
  PWR_CANONICAL_19_SECTIONS,
  PWR_REFERENCES,
} from './powerProjectsAndQuiz';

export const ALL_PWR_LESSONS = [...PWR_LESSONS_PART_1, ...PWR_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_PWR_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const PWR_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-09-power-management',
  categoryId: 'comp-cat-09-power-management-ics',
  chapterNumber: 9,
  title: 'Chapter 9: Power Management ICs — The Complete Professional Masterclass',
  subtitle: 'From the linear efficiency ceiling and the 7905 pin trap to the LM317 law, buck duty and loss budgets, datasheet corner audits, failure analysis and the seven-question selection workflow.',
  executiveSummary:
    'The complete Power Management ICs chapter: 8 lessons covering conversion fundamentals (the regulator contract, linear vs switching mechanisms, efficiency and its Vout/Vin linear ceiling priced at 12→5 V: 7.06 W linear vs 0.88 W buck loss at 1 A), device families, packages and pin identification taught by drawings (7805 TO-220 IN-GND-OUT vs 7905 GND-IN-OUT — the trap; LM317 ADJ-OUT-IN with tab = OUT; LM2596 TO-220-5; AMS1117 SOT-223 with tab = OUT), the mathematical model (LM317 law Vout = 1.25(1 + R2/R1) + IADJ·R2, dropout condition, buck D ≈ Vout/Vin with volt-second ripple, thermal chain Tj = Ta + P·Rθ), types and variants (fixed/adjustable linear, classic and modern LDO, buck, boost, buck-boost, charge pump, series/shunt references — with the TL431 pinout-varies rule), datasheet parameters read at the design corner (dropout curves, line/load regulation in mV, Iq at sleep, PSRR vs frequency, Rθ by mounting, current-limit types and SOA, capacitor windows, efficiency curves), flagship applications closed end-to-end (LM317 supply, 7805 heatsink verdict that passes at 25 °C ambient and fails at 50 °C, buck conduction-loss budget with its unpriced terms named), failure modes and troubleshooting (thermal shutdown cycling, output-capacitor ESR oscillation, reverse polarity/back-feed, inrush/SOA, dropout sag, pin/tab miswiring), and a seven-question selection workflow with a TL431 reference designed at both corners — with 8 application roles, 7 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 15 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: PWR_CANONICAL_19_SECTIONS,
  lessons: ALL_PWR_LESSONS,
  applicationCatalogue: PWR_APPLICATION_CATALOGUE,
  technologyComparisonTable: PWR_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: PWR_DATASHEET_PARAMETERS,
  diagrams: PWR_CIRCUIT_DIAGRAMS,
  calculators: PWR_CALCULATORS_META,
  failureModes: PWR_FAILURE_MODES,
  troubleshootingGuide: PWR_TROUBLESHOOTING_GUIDE,
  practicalProjects: PWR_PRACTICAL_PROJECTS,
  quizBank: PWR_QUIZ_BANK,
  references: PWR_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-02-capacitors',
    'comp-cat-03-inductors-transformers',
    'comp-cat-06-mosfets-jfets',
    'comp-cat-07-op-amps',
    'comp-cat-12-protection-components',
  ],
};

export {
  PWR_LESSONS_PART_1,
  PWR_LESSONS_PART_2,
  PWR_APPLICATION_CATALOGUE,
  PWR_TECHNOLOGY_COMPARISON_TABLE,
  PWR_DATASHEET_PARAMETERS,
  PWR_CIRCUIT_DIAGRAMS,
  PWR_CALCULATORS_META,
  PWR_FAILURE_MODES,
  PWR_TROUBLESHOOTING_GUIDE,
  PWR_PRACTICAL_PROJECTS,
  PWR_QUIZ_BANK,
  PWR_CANONICAL_19_SECTIONS,
  PWR_REFERENCES,
};
