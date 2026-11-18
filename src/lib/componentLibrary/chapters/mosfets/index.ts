import type { ComponentChapter } from '../../types';
import { MOS_LESSONS_PART_1 } from './mosfetsLessonsPart1';
import { MOS_LESSONS_PART_2 } from './mosfetsLessonsPart2';
import {
  MOS_APPLICATION_CATALOGUE,
  MOS_TECHNOLOGY_COMPARISON_TABLE,
  MOS_DATASHEET_PARAMETERS,
  MOS_CIRCUIT_DIAGRAMS,
  MOS_CALCULATORS_META,
} from './mosfetsCatalogueAndSpecs';
import {
  MOS_FAILURE_MODES,
  MOS_TROUBLESHOOTING_GUIDE,
  MOS_PRACTICAL_PROJECTS,
  MOS_QUIZ_BANK,
  MOS_CANONICAL_19_SECTIONS,
  MOS_REFERENCES,
} from './mosfetsProjectsAndQuiz';

export const ALL_MOS_LESSONS = [...MOS_LESSONS_PART_1, ...MOS_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_MOS_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const MOS_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-06-mosfets-jfets',
  categoryId: 'comp-cat-06-mosfets-jfets',
  chapterNumber: 6,
  title: 'Chapter 6: MOSFETs & JFETs — The Complete Professional Masterclass',
  subtitle: 'From channel formation and the pin-identification traps to RDS(on) switch design, gate-charge drive, JFET self-bias, failure analysis and datasheet-driven selection.',
  executiveSummary:
    'The complete MOSFET & JFET chapter: 8 lessons covering device physics and terminal behaviour (enhancement/depletion, channel formation, body diode), construction and pin identification (TO-220 G-D-S; TO-92 2N7000 S-G-D vs BS170 D-G-S taught explicitly; JFET pinouts vary — datasheet rule), the mathematical model (regions, RDS(on), gm, threshold as a min/max range, gate charge and the Miller plateau), all major variants (N/P-channel, logic-level, power, small-signal, JFET, depletion), datasheet parameters (VDS, ID, RDS(on) at stated VGS, VGS(th) min/max, Qg, Ciss/Coss/Crss, SOA, Rθ), flagship applications with hand-verified calculations (low-side switch audit, gate-resistor choice, JFET self-bias), failure analysis (gate-oxide ESD, dv/dt false turn-on, linear-mode thermal contrast with BJTs), and a six-question selection workflow — with 8 application roles, 6 technology comparisons, 7 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 16 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: MOS_CANONICAL_19_SECTIONS,
  lessons: ALL_MOS_LESSONS,
  applicationCatalogue: MOS_APPLICATION_CATALOGUE,
  technologyComparisonTable: MOS_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: MOS_DATASHEET_PARAMETERS,
  diagrams: MOS_CIRCUIT_DIAGRAMS,
  calculators: MOS_CALCULATORS_META,
  failureModes: MOS_FAILURE_MODES,
  troubleshootingGuide: MOS_TROUBLESHOOTING_GUIDE,
  practicalProjects: MOS_PRACTICAL_PROJECTS,
  quizBank: MOS_QUIZ_BANK,
  references: MOS_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-05-bjt-transistors',
    'comp-cat-07-op-amps',
    'comp-cat-09-power-management-ics',
  ],
};

export {
  MOS_LESSONS_PART_1,
  MOS_LESSONS_PART_2,
  MOS_APPLICATION_CATALOGUE,
  MOS_TECHNOLOGY_COMPARISON_TABLE,
  MOS_DATASHEET_PARAMETERS,
  MOS_CIRCUIT_DIAGRAMS,
  MOS_CALCULATORS_META,
  MOS_FAILURE_MODES,
  MOS_TROUBLESHOOTING_GUIDE,
  MOS_PRACTICAL_PROJECTS,
  MOS_QUIZ_BANK,
  MOS_CANONICAL_19_SECTIONS,
  MOS_REFERENCES,
};
