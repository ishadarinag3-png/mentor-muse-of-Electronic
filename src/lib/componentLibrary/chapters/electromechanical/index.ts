import type { ComponentChapter } from '../../types';
import { EM_LESSONS_PART_1 } from './electromechanicalLessonsPart1';
import { EM_LESSONS_PART_2 } from './electromechanicalLessonsPart2';
import {
  EM_APPLICATION_CATALOGUE,
  EM_TECHNOLOGY_COMPARISON_TABLE,
  EM_DATASHEET_PARAMETERS,
  EM_CIRCUIT_DIAGRAMS,
  EM_CALCULATORS_META,
} from './electromechanicalCatalogueAndSpecs';
import {
  EM_FAILURE_MODES,
  EM_TROUBLESHOOTING_GUIDE,
  EM_PRACTICAL_PROJECTS,
  EM_QUIZ_BANK,
  EM_CANONICAL_19_SECTIONS,
  EM_REFERENCES,
} from './electromechanicalProjectsAndQuiz';

export const ALL_EM_LESSONS = [...EM_LESSONS_PART_1, ...EM_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_EM_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const EM_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-11-electromechanical-frequency',
  categoryId: 'comp-cat-11-electromechanical-frequency',
  chapterNumber: 11,
  title: 'Chapter 11: Electromechanical & Frequency Components — The Complete Professional Masterclass',
  subtitle: 'From actuation, bounce and the two lifetimes to identification by meter, the crystal load equation, four closed flagship designs, the failures that weld, silence and hallucinate, and a six-question selection workflow.',
  executiveSummary:
    'The complete Electromechanical & Frequency Components chapter: 8 lessons covering electromechanical fundamentals (actuation and contact force, bounce, arcing, wetting current, and mechanical vs electrical life — 100,000 operations class at rating vs 10,000,000 mechanical), device families, packages and TERMINAL IDENTIFICATION taught by drawings and by meter (relay internal structure with the varies-by-model warning, the 6 mm tact switch’s internally-paired pins, the ULN2003 DIP-16 pinout IN 1–7 / GND 8 / COM 9 / OUT 16–10 with its clamp diodes), the mathematical model (coil I = V/R — SRD-05 class 5 V / ~70 Ω / ~71 mA; contact derating by load type; CL = C1·C2/(C1+C2) + Cstray identical to the Capacitors chapter; quadrature ×4 decoding, 24 PPR → 96 counts/rev → 3.75°/count; motor V = IR + E with stall = V/R), types and variants (SPST→DPDT grammar, latching vs non-latching, SSR/reed boundaries, the ceramic → crystal → TCXO ppm ladder, DC/stepper contracts, active-vs-passive buzzers), datasheet parameters read at their corners (load-type contact ratings — SRD headline 10 A 250 VAC / 10 A 30 VDC resistive; must-operate ~75% class and must-release ~10% class with the dead band between; bounce time; crystal ESR margin and microwatt-class fork drive level; motor stall current), four flagship applications closed end-to-end (forced-beta relay driver RB 602 Ω → 560 Ω with its Folder-02 flyback diode; crystal load selection 26 pF legs at CL 18 pF / 5 pF stray and 19 pF at 12.5 pF / 3 pF; ULN2003 stepper at 80 mA/phase after the Darlington drop, illustrative motor; RC + Schmitt debounce τ 6.8 ms → 8.19 ms vs 5 ms bounce, Logic Calc 5 arithmetic), failure modes and troubleshooting (welded contacts from a 13.2 A lamp make-surge, suppression mistakes, crystal no-start from margin-consuming caps, encoder miscounts from bounce), and a six-question selection workflow whose worked heater controller FAILS on maximum switching power at Q1 (1800 VA vs the SRD Form C 800 VA figure) and on life at Q2 (262,800 operations required vs 100,000 class) — with 8 application roles, 6 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. CORE TIER for this category = 8 lessons (index corrected from the planned 14 to the built truth).',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: EM_CANONICAL_19_SECTIONS,
  lessons: ALL_EM_LESSONS,
  applicationCatalogue: EM_APPLICATION_CATALOGUE,
  technologyComparisonTable: EM_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: EM_DATASHEET_PARAMETERS,
  diagrams: EM_CIRCUIT_DIAGRAMS,
  calculators: EM_CALCULATORS_META,
  failureModes: EM_FAILURE_MODES,
  troubleshootingGuide: EM_TROUBLESHOOTING_GUIDE,
  practicalProjects: EM_PRACTICAL_PROJECTS,
  quizBank: EM_QUIZ_BANK,
  references: EM_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-02-capacitors',
    'comp-cat-03-inductors-transformers',
    'comp-cat-04-diodes',
    'comp-cat-05-bjt-transistors',
    'comp-cat-08-logic-digital-ics',
    'comp-cat-12-protection-components',
  ],
};

export {
  EM_LESSONS_PART_1,
  EM_LESSONS_PART_2,
  EM_APPLICATION_CATALOGUE,
  EM_TECHNOLOGY_COMPARISON_TABLE,
  EM_DATASHEET_PARAMETERS,
  EM_CIRCUIT_DIAGRAMS,
  EM_CALCULATORS_META,
  EM_FAILURE_MODES,
  EM_TROUBLESHOOTING_GUIDE,
  EM_PRACTICAL_PROJECTS,
  EM_QUIZ_BANK,
  EM_CANONICAL_19_SECTIONS,
  EM_REFERENCES,
};
