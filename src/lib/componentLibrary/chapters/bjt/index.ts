import type { ComponentChapter } from '../../types';
import { BJT_LESSONS_PART_1 } from './bjtLessonsPart1';
import { BJT_LESSONS_PART_2 } from './bjtLessonsPart2';
import {
  BJT_APPLICATION_CATALOGUE,
  BJT_TECHNOLOGY_COMPARISON_TABLE,
  BJT_DATASHEET_PARAMETERS,
  BJT_CIRCUIT_DIAGRAMS,
  BJT_CALCULATORS_META,
} from './bjtCatalogueAndSpecs';
import {
  BJT_FAILURE_MODES,
  BJT_TROUBLESHOOTING_GUIDE,
  BJT_PRACTICAL_PROJECTS,
  BJT_QUIZ_BANK,
  BJT_CANONICAL_19_SECTIONS,
  BJT_REFERENCES,
} from './bjtProjectsAndQuiz';

export const ALL_BJT_LESSONS = [...BJT_LESSONS_PART_1, ...BJT_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_BJT_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const BJT_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-05-bjt-transistors',
  categoryId: 'comp-cat-05-bjt-transistors',
  chapterNumber: 5,
  title: 'Chapter 5: BJT Transistors — The Complete Professional Masterclass',
  subtitle: 'From thin-base physics and the pin-identification trap to divider bias, forced-beta switching, small-signal design, failure analysis and datasheet-driven selection.',
  executiveSummary:
    'The complete BJT chapter: 8 lessons covering device physics and terminal behaviour, construction and pin identification (BC547 C-B-E vs 2N3904/2N2222 E-B-C taught explicitly), the full mathematical model (beta limits, gm, rπ, load line), all major variants, datasheet parameters (hFE groups, VCEO, VCE(sat), fT, Pd, Rθ, SOA), flagship applications with hand-verified calculations, failure analysis, and a six-question selection workflow — with 8 application roles, 6 technology comparisons, 7 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 15 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: BJT_CANONICAL_19_SECTIONS,
  lessons: ALL_BJT_LESSONS,
  applicationCatalogue: BJT_APPLICATION_CATALOGUE,
  technologyComparisonTable: BJT_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: BJT_DATASHEET_PARAMETERS,
  diagrams: BJT_CIRCUIT_DIAGRAMS,
  calculators: BJT_CALCULATORS_META,
  failureModes: BJT_FAILURE_MODES,
  troubleshootingGuide: BJT_TROUBLESHOOTING_GUIDE,
  practicalProjects: BJT_PRACTICAL_PROJECTS,
  quizBank: BJT_QUIZ_BANK,
  references: BJT_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-04-diodes',
    'comp-cat-06-mosfets-jfets',
    'comp-cat-07-op-amps',
  ],
};

export {
  BJT_LESSONS_PART_1,
  BJT_LESSONS_PART_2,
  BJT_APPLICATION_CATALOGUE,
  BJT_TECHNOLOGY_COMPARISON_TABLE,
  BJT_DATASHEET_PARAMETERS,
  BJT_CIRCUIT_DIAGRAMS,
  BJT_CALCULATORS_META,
  BJT_FAILURE_MODES,
  BJT_TROUBLESHOOTING_GUIDE,
  BJT_PRACTICAL_PROJECTS,
  BJT_QUIZ_BANK,
  BJT_CANONICAL_19_SECTIONS,
  BJT_REFERENCES,
};
