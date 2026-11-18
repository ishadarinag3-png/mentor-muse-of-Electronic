import type { ComponentChapter } from '../../types';
import { DIODE_LESSONS_PART_1 } from './diodesLessonsPart1';
import { DIODE_LESSONS_PART_2 } from './diodesLessonsPart2';
import {
  DIODE_APPLICATION_CATALOGUE,
  DIODE_TECHNOLOGY_COMPARISON_TABLE,
  DIODE_DATASHEET_PARAMETERS,
  DIODE_CIRCUIT_DIAGRAMS,
  DIODE_CALCULATORS_META,
} from './diodesCatalogueAndSpecs';
import {
  DIODE_FAILURE_MODES,
  DIODE_TROUBLESHOOTING_GUIDE,
  DIODE_PRACTICAL_PROJECTS,
  DIODE_QUIZ_BANK,
  DIODE_CANONICAL_19_SECTIONS,
  DIODE_REFERENCES,
} from './diodesProjectsAndQuiz';

export const ALL_DIODE_LESSONS = [...DIODE_LESSONS_PART_1, ...DIODE_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_DIODE_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const DIODE_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-04-diodes',
  categoryId: 'comp-cat-04-diodes',
  chapterNumber: 4,
  title: 'Chapter 4: Diodes — The Complete Professional Masterclass',
  subtitle: 'From PN-junction physics and the Shockley equation to rectifiers, Zener regulation, LED design, clamping, protection and datasheet-driven selection.',
  executiveSummary:
    'The complete diodes chapter: 8 lessons covering junction physics, construction and pin identification, the full mathematical model, all major families, datasheet parameters, flagship applications with hand-verified calculations, failure analysis, and a selection workflow — with 10 application roles, 8 technology comparisons, 7 datasheet parameter groups, 8 circuit diagrams, 6 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 14 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: DIODE_CANONICAL_19_SECTIONS,
  lessons: ALL_DIODE_LESSONS,
  applicationCatalogue: DIODE_APPLICATION_CATALOGUE,
  technologyComparisonTable: DIODE_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: DIODE_DATASHEET_PARAMETERS,
  diagrams: DIODE_CIRCUIT_DIAGRAMS,
  calculators: DIODE_CALCULATORS_META,
  failureModes: DIODE_FAILURE_MODES,
  troubleshootingGuide: DIODE_TROUBLESHOOTING_GUIDE,
  practicalProjects: DIODE_PRACTICAL_PROJECTS,
  quizBank: DIODE_QUIZ_BANK,
  references: DIODE_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-03-inductors-transformers',
    'comp-cat-05-bjt-transistors',
    'comp-cat-09-power-management-ics',
    'comp-cat-12-protection-components',
  ],
};

export {
  DIODE_LESSONS_PART_1,
  DIODE_LESSONS_PART_2,
  DIODE_APPLICATION_CATALOGUE,
  DIODE_TECHNOLOGY_COMPARISON_TABLE,
  DIODE_DATASHEET_PARAMETERS,
  DIODE_CIRCUIT_DIAGRAMS,
  DIODE_CALCULATORS_META,
  DIODE_FAILURE_MODES,
  DIODE_TROUBLESHOOTING_GUIDE,
  DIODE_PRACTICAL_PROJECTS,
  DIODE_QUIZ_BANK,
  DIODE_CANONICAL_19_SECTIONS,
  DIODE_REFERENCES,
};
