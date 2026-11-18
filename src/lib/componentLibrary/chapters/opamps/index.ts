import type { ComponentChapter } from '../../types';
import { OP_LESSONS_PART_1 } from './opampsLessonsPart1';
import { OP_LESSONS_PART_2 } from './opampsLessonsPart2';
import {
  OP_APPLICATION_CATALOGUE,
  OP_TECHNOLOGY_COMPARISON_TABLE,
  OP_DATASHEET_PARAMETERS,
  OP_CIRCUIT_DIAGRAMS,
  OP_CALCULATORS_META,
} from './opampsCatalogueAndSpecs';
import {
  OP_FAILURE_MODES,
  OP_TROUBLESHOOTING_GUIDE,
  OP_PRACTICAL_PROJECTS,
  OP_QUIZ_BANK,
  OP_CANONICAL_19_SECTIONS,
  OP_REFERENCES,
} from './opampsProjectsAndQuiz';

export const ALL_OP_LESSONS = [...OP_LESSONS_PART_1, ...OP_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_OP_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const OP_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-07-op-amps',
  categoryId: 'comp-cat-07-op-amps',
  chapterNumber: 7,
  title: 'Chapter 7: Operational Amplifiers — The Complete Professional Masterclass',
  subtitle: 'From the golden rules and their limits to pin identification, closed-loop mathematics, datasheet error budgets, flagship circuits, failure analysis and the six-question selection workflow.',
  executiveSummary:
    'The complete Operational Amplifiers chapter: 8 lessons covering fundamentals (differential input, open-loop gain, golden rules stated as feedback promises with their failure numbers), construction and pin identification (dual DIP-8 LM358/TL072 map, single DIP-8 LM741 map with offset-null pins, DIP-14 quad concept — drawn, as the schema has no photo field), the mathematical model (both gain derivations, virtual earth, noise gain, impedance transformation, GBW loop-gain budget), types and variants (general-purpose bipolar, JFET input, precision/zero-drift, RRIO CMOS, high-speed — and comparators as a DISTINCT class: LM393 open-collector output with its pull-up designed and drawn), datasheet parameters each priced in practice (GBW, slew/full-power bandwidth, Vos x NG, Ib/Ios, CMRR, PSRR, swing and common-mode windows, noise), flagship applications with hand-verified calculations and saturation audits (inverting/non-inverting amplifiers, differential amplifier, integrator, Schmitt trigger), failure modes and troubleshooting (phase reversal, input overdrive/latch-up, capacitive-load oscillation, output-short thermal, supply faults, saturation recovery), and a six-question selection workflow run end-to-end — with 8 application roles, 6 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 16 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: OP_CANONICAL_19_SECTIONS,
  lessons: ALL_OP_LESSONS,
  applicationCatalogue: OP_APPLICATION_CATALOGUE,
  technologyComparisonTable: OP_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: OP_DATASHEET_PARAMETERS,
  diagrams: OP_CIRCUIT_DIAGRAMS,
  calculators: OP_CALCULATORS_META,
  failureModes: OP_FAILURE_MODES,
  troubleshootingGuide: OP_TROUBLESHOOTING_GUIDE,
  practicalProjects: OP_PRACTICAL_PROJECTS,
  quizBank: OP_QUIZ_BANK,
  references: OP_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-02-capacitors',
    'comp-cat-10-sensors-transducers',
    'comp-cat-09-power-management-ics',
  ],
};

export {
  OP_LESSONS_PART_1,
  OP_LESSONS_PART_2,
  OP_APPLICATION_CATALOGUE,
  OP_TECHNOLOGY_COMPARISON_TABLE,
  OP_DATASHEET_PARAMETERS,
  OP_CIRCUIT_DIAGRAMS,
  OP_CALCULATORS_META,
  OP_FAILURE_MODES,
  OP_TROUBLESHOOTING_GUIDE,
  OP_PRACTICAL_PROJECTS,
  OP_QUIZ_BANK,
  OP_CANONICAL_19_SECTIONS,
  OP_REFERENCES,
};
