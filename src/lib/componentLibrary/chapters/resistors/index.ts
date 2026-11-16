import type { ComponentChapter, ComponentLesson } from '../../types';
import { RESISTOR_LESSONS_PART_1 } from './resistorLessonsPart1';
import { RESISTOR_LESSONS_PART_2 } from './resistorLessonsPart2';
import {
  RESISTOR_APPLICATION_CATALOGUE,
  RESISTOR_CALCULATOR_METADATA,
  RESISTOR_CIRCUIT_DIAGRAM_SPECS,
  RESISTOR_DATASHEET_PARAMETERS,
  RESISTOR_TECHNOLOGY_COMPARISON_TABLE,
} from './resistorCatalogueAndSpecs';
import {
  RESISTOR_CANONICAL_19_SECTIONS,
  RESISTOR_FAILURE_MODES,
  RESISTOR_PRACTICAL_PROJECTS,
  RESISTOR_QUIZ_BANK,
  RESISTOR_REFERENCES,
  RESISTOR_TROUBLESHOOTING_GUIDE,
} from './resistorProjectsAndQuiz';

export const ALL_RESISTOR_LESSONS: readonly ComponentLesson[] = [
  ...RESISTOR_LESSONS_PART_1,
  ...RESISTOR_LESSONS_PART_2,
];

export const RESISTOR_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-01-resistors',
  categoryId: 'comp-cat-01-resistors',
  chapterNumber: 1,
  title: 'Resistors in Electronics: Complete Practical Guide',
  subtitle:
    'From Microscopic Drift, Joule Heating & Manufacturer Derating Curves to Loaded Dividers, I²C Pull-Ups, MOSFET Gate Networks, Kelvin Shunts, RF Termination & WCCA Selection',
  version: '1.0.0-PROD',
  estimatedTotalMinutes: ALL_RESISTOR_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0),
  executiveSummary:
    'This complete 16-lesson, 19-section engineering reference covers the physics, technologies, mathematical models, circuit topologies, datasheet specifications, failure mechanisms, and practical design procedures for resistors in modern electronic systems. It strictly distinguishes linear fixed resistors, variable potentiometers/trimpots, nonlinear thermistors/LDRs, and voltage-clamping surge protectors (MOVs), and replaces simplistic derating rules of thumb with rigorous ambient thermal derating, working-voltage, and pulse-energy analysis.',
  canonical19Sections: [...RESISTOR_CANONICAL_19_SECTIONS],
  lessons: [...ALL_RESISTOR_LESSONS],
  applicationCatalogue: [...RESISTOR_APPLICATION_CATALOGUE],
  technologyComparisonTable: [...RESISTOR_TECHNOLOGY_COMPARISON_TABLE],
  datasheetParameters: [...RESISTOR_DATASHEET_PARAMETERS],
  diagrams: [...RESISTOR_CIRCUIT_DIAGRAM_SPECS],
  calculators: [...RESISTOR_CALCULATOR_METADATA],
  failureModes: [...RESISTOR_FAILURE_MODES],
  troubleshootingGuide: [...RESISTOR_TROUBLESHOOTING_GUIDE],
  practicalProjects: [...RESISTOR_PRACTICAL_PROJECTS],
  quizBank: [...RESISTOR_QUIZ_BANK],
  relatedCategoryIds: [
    'comp-cat-02-capacitors',
    'comp-cat-05-bjt-transistors',
    'comp-cat-06-mosfets-jfets',
    'comp-cat-07-op-amps',
    'comp-cat-10-sensors-transducers',
    'comp-cat-12-protection-components',
  ],
  references: [...RESISTOR_REFERENCES],
};

export function getResistorLessonById(lessonId: string): ComponentLesson | undefined {
  return ALL_RESISTOR_LESSONS.find((l) => l.id === lessonId);
}
