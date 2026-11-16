import type { ComponentChapter, ComponentLesson } from '../../types';
import { CAPACITOR_LESSONS_PART_1 } from './capacitorLessonsPart1';
import { CAPACITOR_LESSONS_PART_2 } from './capacitorLessonsPart2';
import {
  CAPACITOR_APPLICATION_CATALOGUE,
  CAPACITOR_CALCULATORS_META,
  CAPACITOR_CIRCUIT_DIAGRAMS,
  CAPACITOR_DATASHEET_PARAMETERS,
  CAPACITOR_TECHNOLOGY_COMPARISON_TABLE,
} from './capacitorCatalogueAndSpecs';
import {
  CAPACITOR_CANONICAL_19_SECTIONS,
  CAPACITOR_FAILURE_MODES,
  CAPACITOR_PRACTICAL_PROJECTS,
  CAPACITOR_QUIZ_BANK,
  CAPACITOR_REFERENCES,
  CAPACITOR_TROUBLESHOOTING_GUIDE,
} from './capacitorProjectsAndQuiz';

export const ALL_CAPACITOR_LESSONS: ComponentLesson[] = [
  ...CAPACITOR_LESSONS_PART_1,
  ...CAPACITOR_LESSONS_PART_2,
];

export const CAPACITOR_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-02-capacitors',
  categoryId: 'comp-cat-02-capacitors',
  chapterNumber: 2,
  title: 'Capacitors in Electronics: Complete Practical Guide',
  subtitle:
    'Electrostatic Physics, Dielectrics, 100 Practical Circuit Roles, Datasheet Engineering, 20 Design Examples, 14 Calculators, Bench Diagnostics & 10 Safe Labs',
  version: '2.0.0',
  estimatedTotalMinutes: ALL_CAPACITOR_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0),
  executiveSummary:
    'Comprehensive hardware engineering guide to capacitors: from electrostatic field storage (Q = CV, I = C dV/dt, E = ½CV²) and 33 fixed/variable/supercapacitor/safety technologies to Class 2 MLCC DC-bias derating, ESR ripple heating, 100 practical applications, 20 complete circuit designs, 14 interactive calculators, and 10 safe hands-on laboratory experiments.',
  canonical19Sections: CAPACITOR_CANONICAL_19_SECTIONS,
  lessons: ALL_CAPACITOR_LESSONS,
  applicationCatalogue: CAPACITOR_APPLICATION_CATALOGUE,
  technologyComparisonTable: CAPACITOR_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: CAPACITOR_DATASHEET_PARAMETERS,
  diagrams: CAPACITOR_CIRCUIT_DIAGRAMS,
  calculators: CAPACITOR_CALCULATORS_META,
  failureModes: CAPACITOR_FAILURE_MODES,
  troubleshootingGuide: CAPACITOR_TROUBLESHOOTING_GUIDE,
  practicalProjects: CAPACITOR_PRACTICAL_PROJECTS,
  quizBank: CAPACITOR_QUIZ_BANK,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-03-inductors-transformers',
    'comp-cat-04-diodes',
    'comp-cat-07-op-amps',
    'comp-cat-08-logic-digital-ics',
    'comp-cat-09-power-management-ics',
    'comp-cat-11-electromechanical-frequency',
    'comp-cat-12-protection-components',
  ],
  references: CAPACITOR_REFERENCES,
};
