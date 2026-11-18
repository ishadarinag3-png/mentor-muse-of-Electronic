import type { ComponentChapter } from '../../types';
import { PRO_LESSONS_PART_1 } from './protectionLessonsPart1';
import { PRO_LESSONS_PART_2 } from './protectionLessonsPart2';
import {
  PRO_APPLICATION_CATALOGUE,
  PRO_TECHNOLOGY_COMPARISON_TABLE,
  PRO_DATASHEET_PARAMETERS,
  PRO_CIRCUIT_DIAGRAMS,
  PRO_CALCULATORS_META,
} from './protectionCatalogueAndSpecs';
import {
  PRO_FAILURE_MODES,
  PRO_TROUBLESHOOTING_GUIDE,
  PRO_PRACTICAL_PROJECTS,
  PRO_QUIZ_BANK,
  PRO_CANONICAL_19_SECTIONS,
  PRO_REFERENCES,
} from './protectionProjectsAndQuiz';

export const ALL_PRO_LESSONS = [...PRO_LESSONS_PART_1, ...PRO_LESSONS_PART_2];

const totalEstimatedMinutes = ALL_PRO_LESSONS.reduce((sum, l) => sum + l.estimatedMinutes, 0);

export const PRO_COMPLETE_CHAPTER: ComponentChapter = {
  id: 'comp-ch-12-protection-components',
  categoryId: 'comp-cat-12-protection-components',
  chapterNumber: 12,
  title: 'Chapter 12: Protection Components — The Complete Professional Masterclass',
  subtitle: 'From fault energy and coordination to decoded markings, the four mathematical models, datasheet gates read at their corners, four closed flagship designs, the failures that fatigue, run away and fall silent, and a six-question selection workflow.',
  executiveSummary:
    'The complete Protection Components chapter: 8 lessons covering protection fundamentals (the two fault families; let-through vs withstand as a race — 25 J unprotected vs 1.2 J with a ~4.8 ms fuse clearing; coordination: every shunt clamp needs its series exit), device families, packages and IDENTIFICATION taught by drawn decoders (fuse markings in IEC 60127 style — T2AL250V = time-lag 2 A carry, L breaking, 250 V; MOV 07D471K = 7 mm disc, 471 = 470 V at 1 mA, K = ±10% → 423–517 V; TVS cathode band and A/CA suffixes), the mathematical model (fuse melting I²t with continuous ~0.75 + ambient derating — minimum rating = load/(k_cont·k_amb); TVS IPP = (VS − VC)/Z and PPP = VC × IPP; PTC hold/trip ≈2× class at 23 °C with temperature derating; NTC inrush peak and ½CV²), types and variants on the three axes (clamp tightness / speed / joules: TVS, MOV, GDT, ESD arrays; fuse vs PTC recovery boundary; the three reverse-polarity schemes), datasheet parameters read at their corners (breaking capacity ≥ prospective current as a pass/fail gate; the TVS three voltages on the SMBJ5.0A class anchor — VRWM 5.0 / VBR ≈6.4–7.0 / VC ≈9.2 V — audited against a 5.25 V rail corner and a 10 V abs-max victim; MOV MCOV / V(1 mA) / clamp trio; standard waveforms 8/20 µs current and 10/1000 µs power), four flagship applications closed end-to-end (fuse selection 2.22 A minimum → 2.5 A T-class with 5.0× I²t margin; staged MOV + series element + TVS with the connector short-trace rule — TVS event 7.4 A / ≈68 W; reverse-polarity P-MOSFET 0.08 W vs series diode 0.90 W at 2 A = 11.25×, cross-referencing the MOSFET and Diodes chapters; PTC for a USB-class 0.9 A port at 40 °C — hold 1.1 A, derated 0.935 A, drop 0.162 V), failure modes and troubleshooting (fuse fatigue, MOV end-of-life short + thermal runaway, TVS failed-short (0.2 Ω worked autopsy) vs failed-open, derating omissions, the missing-protection autopsy), and a six-question selection workflow whose worked 12 V outdoor sensor node fits a 1.25 A H-class fuse (minimum 1.19 A, breaking gate 60 A), an SMBJ12A-class staged TVS (VC ≈19.9 V per Folder 22, 6.1 V clamp margin), and REJECTS the PTC at Q4 with its reason recorded — with 8 application roles, 6 technology comparisons, 8 datasheet parameter groups, 8 circuit diagrams, 5 interactive calculators, 6 failure modes, 6 troubleshooting scenarios, 6 practical projects and 16 quiz questions. SAFETY FRAMING throughout: mains-side protection is taught as principles + simulation-level design only — never a learner procedure for live mains work, protective earth never defeated. CORE TIER for this category = 8 lessons (index corrected from the planned 14 to the built truth). With this chapter, ALL 12 Component Library categories are complete.',
  version: '1.0.0',
  estimatedTotalMinutes: totalEstimatedMinutes,
  canonical19Sections: PRO_CANONICAL_19_SECTIONS,
  lessons: ALL_PRO_LESSONS,
  applicationCatalogue: PRO_APPLICATION_CATALOGUE,
  technologyComparisonTable: PRO_TECHNOLOGY_COMPARISON_TABLE,
  datasheetParameters: PRO_DATASHEET_PARAMETERS,
  diagrams: PRO_CIRCUIT_DIAGRAMS,
  calculators: PRO_CALCULATORS_META,
  failureModes: PRO_FAILURE_MODES,
  troubleshootingGuide: PRO_TROUBLESHOOTING_GUIDE,
  practicalProjects: PRO_PRACTICAL_PROJECTS,
  quizBank: PRO_QUIZ_BANK,
  references: PRO_REFERENCES,
  relatedCategoryIds: [
    'comp-cat-01-resistors',
    'comp-cat-04-diodes',
    'comp-cat-06-mosfets-jfets',
    'comp-cat-09-power-management-ics',
    'comp-cat-10-sensors-transducers',
    'comp-cat-11-electromechanical-frequency',
  ],
};

export {
  PRO_LESSONS_PART_1,
  PRO_LESSONS_PART_2,
  PRO_APPLICATION_CATALOGUE,
  PRO_TECHNOLOGY_COMPARISON_TABLE,
  PRO_DATASHEET_PARAMETERS,
  PRO_CIRCUIT_DIAGRAMS,
  PRO_CALCULATORS_META,
  PRO_FAILURE_MODES,
  PRO_TROUBLESHOOTING_GUIDE,
  PRO_PRACTICAL_PROJECTS,
  PRO_QUIZ_BANK,
  PRO_CANONICAL_19_SECTIONS,
  PRO_REFERENCES,
};
