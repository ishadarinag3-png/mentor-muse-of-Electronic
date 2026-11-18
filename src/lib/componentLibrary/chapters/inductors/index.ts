import type { ComponentChapter, ComponentLesson } from '../../types';
import { INDUCTOR_LESSONS_PART_1 } from './inductorLessonsPart1';
import { INDUCTOR_LESSONS_PART_2 } from './inductorLessonsPart2';
import {
  INDUCTOR_APPLICATION_CATALOGUE,
  INDUCTOR_CALCULATORS_META,
  INDUCTOR_DATASHEET_PARAMETERS,
  INDUCTOR_DIAGRAMS,
  INDUCTOR_TECHNOLOGY_COMPARISON_TABLE,
} from './inductorCatalogueAndSpecs';
import {
  INDUCTOR_CANONICAL_19_SECTIONS,
  INDUCTOR_FAILURE_MODES,
  INDUCTOR_PRACTICAL_PROJECTS,
  INDUCTOR_QUIZ_BANK,
  INDUCTOR_REFERENCES,
  INDUCTOR_TROUBLESHOOTING_GUIDE,
} from './inductorProjectsAndQuiz';

export const ALL_INDUCTOR_LESSONS: ComponentLesson[] = [
  ...INDUCTOR_LESSONS_PART_1,
  ...INDUCTOR_LESSONS_PART_2,
];

export const INDUCTOR_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-03-inductors-transformers',
  categoryId: 'comp-cat-03-inductors-transformers',
  chapterNumber: 3,
  title: 'Inductors and Transformers in Electronics: Complete Practical Guide',
  subtitle:
    'Electromagnetic Physics, 28 Inductor & 18 Transformer Types, B–H Saturation, Buck/Boost/SMPS Magnetics, 60 Applications, 20 Design Examples, 15 Calculators, Bench Diagnostics & 12 Safe Labs',
  version: '1.0.0',
  estimatedTotalMinutes: ALL_INDUCTOR_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0),
  executiveSummary:
    'Comprehensive hardware engineering guide to inductors, magnetic cores, coupled inductors, and transformers: from magnetic flux (Φ), flux density (B), field intensity (H), reluctance (R = l_e / µA_e), Faraday’s and Lenz’s laws (V_L = L di/dt, E_L = ½LI²), and why an ideal solenoid equation fails on gapped cores to 28 inductor technologies, 18 transformer topologies, why a flyback transformer is really a gapped coupled inductor, Buck/Boost CCM/BCM/DCM waveforms, 8 SMPS topologies with IEC 62368-1 safety creepage, 60 circuit applications, 20 complete worked designs, 15 interactive calculators, 10 diagnostic instruments (including why DMM resistance misses shorted turns), 9 failure modes, and 12 safe low-voltage (<24 V SELV) laboratory experiments.',
  canonical19Sections: INDUCTOR_CANONICAL_19_SECTIONS,
  lessons: ALL_INDUCTOR_LESSONS,
  applicationCatalogue: INDUCTOR_APPLICATION_CATALOGUE,
  technologyComparisonTable: INDUCTOR_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: INDUCTOR_DATASHEET_PARAMETERS,
  diagrams: INDUCTOR_DIAGRAMS,
  calculators: INDUCTOR_CALCULATORS_META,
  failureModes: INDUCTOR_FAILURE_MODES,
  troubleshootingGuide: INDUCTOR_TROUBLESHOOTING_GUIDE,
  practicalProjects: INDUCTOR_PRACTICAL_PROJECTS,
  quizBank: INDUCTOR_QUIZ_BANK,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-02-capacitors',
    'comp-cat-04-diodes',
    'comp-cat-06-mosfets-jfets',
    'comp-cat-07-op-amps',
    'comp-cat-09-power-management-ics',
    'comp-cat-10-sensors-transducers',
    'comp-cat-11-electromechanical-frequency',
    'comp-cat-12-protection-components',
  ],
  references: INDUCTOR_REFERENCES,
};
