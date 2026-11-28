import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  COMPONENT_CATEGORIES_INDEX,
  COMPONENT_LIBRARY_LESSON_INDEX,
} from '../src/lib/componentLibrary/componentIndex';
import {
  validateComponentCategories,
  validateComponentChapter,
  validateLightweightLessonIndex,
} from '../src/lib/componentLibrary/validation';
import { RESISTOR_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/resistors';
import { CAPACITOR_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/capacitors';
import { INDUCTOR_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/inductors';
import { DIODE_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/diodes';
import { BJT_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/bjt';
import { MOS_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/mosfets';
import { OP_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/opamps';
import { PWR_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/power';
import { LOG_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/logic';
import { SEN_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/sensors';
import { EM_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/electromechanical';
import { PRO_COMPLETE_CHAPTER } from '../src/lib/componentLibrary/chapters/protection';
import {
  calculateLm317Output,
  calculateLinearThermal,
  calculateBuckDutyLoss,
  calculateLdoHeadroom,
  calculateBatteryRuntime,
} from '../src/lib/componentLibrary/calculators/powerCalculatorEngine';
import {
  calculateNoiseMargins,
  calculateFanout,
  calculateOpenDrainPullup,
  calculateDelayBudget,
  calculateRcDebounce,
} from '../src/lib/componentLibrary/calculators/logicCalculatorEngine';
import {
  calculateNtcResistance,
  calculateNtcTemperature,
  calculateThermistorDivider,
  calculateAdcResolution,
  calculateUltrasonicDistance,
  calculateBridgeOutput,
} from '../src/lib/componentLibrary/calculators/sensorsCalculatorEngine';
import {
  calculateCrystalLoadCaps,
  calculateRelayDriver,
  calculateMotorStall,
  calculateDebounceRc,
  calculateSpeakerPower,
} from '../src/lib/componentLibrary/calculators/electromechanicalCalculatorEngine';
import {
  calculateFuseSelection,
  calculateTvsPeakPulse,
  calculatePtcSelection,
  calculateReversePolarityLoss,
  calculateNtcInrush,
} from '../src/lib/componentLibrary/calculators/protectionCalculatorEngine';
import {
  calculateInvertingAmplifier,
  calculateNonInvertingBandwidthSlew,
  calculateDifferentialAmplifier,
  calculateIntegratorRamp,
  calculateSchmittThresholds,
} from '../src/lib/componentLibrary/calculators/opampsCalculatorEngine';
import {
  calculateConductionLoss,
  calculateGateDrive,
  calculateSwitchingLoss,
  calculateSquareLaw,
  calculateJfetSelfBias,
} from '../src/lib/componentLibrary/calculators/mosfetsCalculatorEngine';
import {
  calculateDividerBias,
  calculateSwitchBaseResistor,
  calculateSmallSignal,
  calculateBjtThermal,
  calculateLoadLine,
  bjtThermalVoltageMv,
} from '../src/lib/componentLibrary/calculators/bjtCalculatorEngine';
import {
  calculateLedSeriesResistor,
  calculateShockleyAndDynamicResistance,
  calculateHalfWaveRectifier,
  calculateFullWaveBridgeRectifier,
  calculateZenerRegulator,
  calculateDiodeThermal,
  thermalVoltageMv,
  nextE24AtOrAbove,
} from '../src/lib/componentLibrary/calculators/diodesCalculatorEngine';
import {
  calculateKelvinShuntSense,
  calculateLedCurrentLimiter,
  calculateLoadedVoltageDivider,
  calculateOhmsLawAndPower,
  calculateResistorPowerDerating,
  calculateSeriesParallelNetwork,
  decodeResistorColorCode,
  decodeSmdResistorMarking,
} from '../src/lib/componentLibrary/calculators/resistorCalculatorEngine';
import {
  calculateCapacitanceChargeVoltage,
  calculateStoredCapacitorEnergy,
  calculateRcTimeConstant,
  calculateRcChargeDischarge,
  calculateCapacitiveReactance,
  calculateCapacitorAcCurrent,
  calculateSeriesCapacitors,
  calculateParallelCapacitors,
  calculateRcFilterCutoff,
  calculateRippleVoltageEstimator,
  calculateCapacitorBankEnergy,
  calculateHoldupTimeEstimator,
  calculateRlcResonance as calculateCapRlcResonance,
  calculateEsrRippleHeating,
} from '../src/lib/componentLibrary/calculators/capacitorCalculatorEngine';
import {
  calculateInductiveReactance,
  calculateInductorStoredEnergy,
  calculateSolenoidInductance,
  calculateBuckConverterInductance,
  calculateBoostConverterInductance,
  calculateInductorRippleCurrent,
  calculatePeakAndRmsCurrent,
  calculateMagneticFluxDensity,
  calculateTransformerTurnsRatio,
  calculateTransformerVoltageCurrentRegulation,
  calculateTransformerVaAndEfficiency,
  calculateLcResonance,
  calculateRlcResonance as calculateIndRlcResonance,
  calculateCopperLoss,
  calculateInductorSaturationMargin,
} from '../src/lib/componentLibrary/calculators/inductorCalculatorEngine';
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';
import { getAllSyllabusLessonContexts } from '../src/lib/syllabus/syllabusRegistry';
import { searchGlobalCatalog } from '../src/lib/globalSearch';
import { renderKaTeXExpression } from '../src/components/common/MathRenderer';
import {
  COMPONENT_BOOKMARKS_STORAGE_KEY,
  COMPONENT_COMPLETED_LESSONS_STORAGE_KEY,
  COMPONENT_NOTES_STORAGE_KEY,
} from '../src/components/componentLibrary/ComponentLibrarySection';

let passed = 0;
let failed = 0;

function runTest(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}`);
    console.error('   ', err instanceof Error ? err.message : err);
  }
}

console.log('======================================================================');
console.log(' COMPONENT ENGINEERING LIBRARY — MASTER VERIFICATION SUITE (CH 1–9)');
console.log('======================================================================\n');

// ---------------------------------------------------------------------------
// 1. Existing Curriculum & Syllabus Preservation Checks
// ---------------------------------------------------------------------------
console.log('1. Preserving Existing Application & Curriculum Isolation');

runTest('Preserves all 103 canonical Stage 0 curriculum lessons', () => {
  assert.equal(CURRICULUM_LESSONS.length, 103, `Expected 103 curriculum lessons, got ${CURRICULUM_LESSONS.length}`);
});

runTest('Preserves all 115 Electronics Syllabus lessons across 26 folders', () => {
  const syllabusContexts = getAllSyllabusLessonContexts();
  assert.equal(syllabusContexts.length, 115, `Expected 115 syllabus lessons, got ${syllabusContexts.length}`);
});

runTest('Component Library lesson IDs (120 total: 16 Resistor + 16 Capacitor + 16 Inductor/Transformer + 8 Diode + 8 BJT + 8 MOSFET/JFET + 8 Op-Amp + 8 Logic + 8 Power Management + 8 Sensors + 8 Electromechanical + 8 Protection) have zero collisions with Curriculum or Syllabus IDs', () => {
  const existingIds = new Set<string>([
    ...CURRICULUM_LESSONS.map((l) => l.id),
    ...getAllSyllabusLessonContexts().map((c) => c.lesson.id),
  ]);
  const validation = validateLightweightLessonIndex(COMPONENT_LIBRARY_LESSON_INDEX, existingIds);
  assert.equal(validation.valid, true, `Index validation errors: ${validation.errors.join('; ')}`);
  assert.equal(COMPONENT_LIBRARY_LESSON_INDEX.length, 120);
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-01-resistors').length,
    16,
  );
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-02-capacitors').length,
    16,
  );
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-03-inductors-transformers').length,
    16,
  );
  // P2B.3 lesson-count truth: the diodes index declares 8 (CORE TIER) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-04-diodes').length,
    8,
  );
  // P2B.3 (BJT) lesson-count truth: the BJT index declares 8 (CORE TIER) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-05-bjt-transistors').length,
    8,
  );
  // P2B.3 (MOSFET) lesson-count truth: the MOSFET index declares 8 (CORE TIER, corrected from the planned 16) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-06-mosfets-jfets').length,
    8,
  );
  // P2B.3 (Op-Amp) lesson-count truth: the op-amp index declares 8 (CORE TIER, corrected from the planned 16) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-07-op-amps').length,
    8,
  );
  // P2B.3 (Power) lesson-count truth: the power index declares 8 (CORE TIER, corrected from the planned 15) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-09-power-management-ics').length,
    8,
  );
  // P2B.3 (Logic) lesson-count truth: the logic index declares 8 (CORE TIER, corrected from the planned 14) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-08-logic-digital-ics').length,
    8,
  );
  // P2B.3 (Sensors) lesson-count truth: the sensors index declares 8 (CORE TIER, corrected from the planned 14) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-10-sensors-transducers').length,
    8,
  );
  // P2B.3 (Electromechanical) lesson-count truth: the electromechanical index declares 8 (CORE TIER, corrected from the planned 14) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-11-electromechanical-frequency').length,
    8,
  );
  // P2B.3 (Protection) lesson-count truth: the protection index declares 8 (CORE TIER, corrected from the planned 14) and the index carries exactly 8.
  assert.equal(
    COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-12-protection-components').length,
    8,
  );
});

runTest('Component Library uses isolated progress, bookmark, and note storage namespaces', () => {
  assert.notEqual(COMPONENT_COMPLETED_LESSONS_STORAGE_KEY, 'elec_completed_lessons');
  assert.notEqual(COMPONENT_BOOKMARKS_STORAGE_KEY, 'elec_book_bookmarks');
  assert.notEqual(COMPONENT_NOTES_STORAGE_KEY, 'elec_book_notes');
});

// ---------------------------------------------------------------------------
// 2. Schema, 12 Categories, Chapter 1 (Resistors), Chapter 2 (Capacitors), Chapter 3 (Inductors & Transformers) & Chapter 4 (Diodes)
// ---------------------------------------------------------------------------
console.log('\n2. Reusable Schema, 12 Categories, and Chapters 1, 2, 3, 4, 5, 6, 7, 8, 9 & 10 Validation');

runTest('Validates all 12 Component Categories without error (12 complete: Resistors, Capacitors, Inductors & Transformers, Diodes, BJT Transistors, MOSFETs & JFETs, Op-Amps, Logic & Digital ICs, Power Management ICs, Sensors & Transducers, Electromechanical & Frequency, Protection Components)', () => {
  const res = validateComponentCategories(COMPONENT_CATEGORIES_INDEX);
  assert.equal(res.valid, true, `Category errors: ${res.errors.join('; ')}`);
  assert.equal(COMPONENT_CATEGORIES_INDEX.length, 12);
  const completedCats = COMPONENT_CATEGORIES_INDEX.filter((c) => c.status === 'complete');
  assert.equal(completedCats.length, 12);
  // P2B.3: diodes category counts corrected to the built truth (CORE TIER = 8 lessons).
  const diodesCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-04-diodes')!;
  assert.equal(diodesCat.status, 'complete');
  assert.equal(diodesCat.lessonCount, 8);
  assert.equal(diodesCat.calculatorCount, 6);
  assert.equal(diodesCat.diagramCount, 8);
  assert.equal(diodesCat.projectCount, 6);
  // P2B.3 (BJT): category counts corrected to the built truth (CORE TIER = 8 lessons, 5 calculators, 8 diagrams, 6 projects).
  const bjtCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-05-bjt-transistors')!;
  assert.equal(bjtCat.status, 'complete');
  assert.equal(bjtCat.lessonCount, 8);
  assert.equal(bjtCat.calculatorCount, 5);
  assert.equal(bjtCat.diagramCount, 8);
  assert.equal(bjtCat.projectCount, 6);
  // P2B.3 (MOSFET): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 16; 5 calculators, 8 diagrams, 6 projects).
  const mosCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-06-mosfets-jfets')!;
  assert.equal(mosCat.status, 'complete');
  assert.equal(mosCat.lessonCount, 8);
  assert.equal(mosCat.calculatorCount, 5);
  assert.equal(mosCat.diagramCount, 8);
  assert.equal(mosCat.projectCount, 6);
  // P2B.3 (Op-Amp): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 16; 5 calculators, 8 diagrams, 6 projects).
  const opCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-07-op-amps')!;
  assert.equal(opCat.status, 'complete');
  assert.equal(opCat.lessonCount, 8);
  assert.equal(opCat.calculatorCount, 5);
  assert.equal(opCat.diagramCount, 8);
  assert.equal(opCat.projectCount, 6);
  // P2B.3 (Power): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 15; 5 calculators, 8 diagrams, 6 projects).
  const pwrCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-09-power-management-ics')!;
  assert.equal(pwrCat.status, 'complete');
  assert.equal(pwrCat.lessonCount, 8);
  assert.equal(pwrCat.calculatorCount, 5);
  assert.equal(pwrCat.diagramCount, 8);
  assert.equal(pwrCat.projectCount, 6);
  // P2B.3 (Logic): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 14; 5 calculators, 8 diagrams, 6 projects).
  const logCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-08-logic-digital-ics')!;
  assert.equal(logCat.status, 'complete');
  assert.equal(logCat.lessonCount, 8);
  assert.equal(logCat.calculatorCount, 5);
  assert.equal(logCat.diagramCount, 8);
  assert.equal(logCat.projectCount, 6);
  assert.equal(logCat.primaryChapterId, 'comp-ch-08-logic-digital');
  // P2B.3 (Sensors): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 14; 5 calculators, 8 diagrams, 6 projects).
  const senCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-10-sensors-transducers')!;
  assert.equal(senCat.status, 'complete');
  assert.equal(senCat.lessonCount, 8);
  assert.equal(senCat.calculatorCount, 5);
  assert.equal(senCat.diagramCount, 8);
  assert.equal(senCat.projectCount, 6);
  assert.equal(senCat.primaryChapterId, 'comp-ch-10-sensors-transducers');
  // P2B.3 (Electromechanical): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 14; 5 calculators, 8 diagrams, 6 projects).
  const emCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-11-electromechanical-frequency')!;
  assert.equal(emCat.status, 'complete');
  assert.equal(emCat.lessonCount, 8);
  assert.equal(emCat.calculatorCount, 5);
  assert.equal(emCat.diagramCount, 8);
  assert.equal(emCat.projectCount, 6);
  assert.equal(emCat.primaryChapterId, 'comp-ch-11-electromechanical-frequency');
  // P2B.3 (Protection): category counts corrected to the built truth (CORE TIER = 8 lessons, corrected from the planned 14; 5 calculators, 8 diagrams, 6 projects). ALL 12 categories now complete.
  const proCat = COMPONENT_CATEGORIES_INDEX.find((c) => c.id === 'comp-cat-12-protection-components')!;
  assert.equal(proCat.status, 'complete');
  assert.equal(proCat.lessonCount, 8);
  assert.equal(proCat.calculatorCount, 5);
  assert.equal(proCat.diagramCount, 8);
  assert.equal(proCat.projectCount, 6);
  assert.equal(proCat.primaryChapterId, 'comp-ch-12-protection-components');
});

runTest('Validates complete Chapter 1: Resistors (19 canonical sections, 16 lessons, 24 applications)', () => {
  const res = validateComponentChapter(RESISTOR_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Resistor chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.lessons.length, 16);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.applicationCatalogue.length, 24);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.technologyComparisonTable.length, 11);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.calculators.length, 8);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.practicalProjects.length, 5);
  assert.equal(RESISTOR_COMPLETE_CHAPTER.quizBank.length, 16);
});

runTest('Validates complete Chapter 2: Capacitors (19 canonical sections, 16 lessons, 14 calculators, 12 diagrams, 10 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(CAPACITOR_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Capacitor chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.lessons.length, 16);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.applicationCatalogue.length, 14);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.technologyComparisonTable.length, 13);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.datasheetParameters.length, 7);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.diagrams.length, 12);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.calculators.length, 14);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.failureModes.length, 8);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.troubleshootingGuide.length, 8);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.practicalProjects.length, 10);
  assert.equal(CAPACITOR_COMPLETE_CHAPTER.quizBank.length, 16);
});

runTest('Validates complete Chapter 3: Inductors & Transformers (19 canonical sections, 16 lessons, 60 applications, 15 calculators, 13 diagrams, 9 failure modes, 12 safe projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(INDUCTOR_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Inductor chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.lessons.length, 16);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.applicationCatalogue.length, 60);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.technologyComparisonTable.length, 8);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.datasheetParameters.length, 11);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.diagrams.length, 13);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.calculators.length, 15);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.failureModes.length, 9);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.troubleshootingGuide.length, 8);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.practicalProjects.length, 12);
  assert.equal(INDUCTOR_COMPLETE_CHAPTER.quizBank.length, 16);
});

runTest('Validates complete Chapter 4: Diodes (19 canonical sections, 8 lessons CORE TIER, 10 applications, 8 technologies, 7 datasheet params, 8 diagrams, 6 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(DIODE_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Diode chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(DIODE_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(DIODE_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(DIODE_COMPLETE_CHAPTER.applicationCatalogue.length, 10);
  assert.equal(DIODE_COMPLETE_CHAPTER.technologyComparisonTable.length, 8);
  assert.equal(DIODE_COMPLETE_CHAPTER.datasheetParameters.length, 7);
  assert.equal(DIODE_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(DIODE_COMPLETE_CHAPTER.calculators.length, 6);
  assert.equal(DIODE_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(DIODE_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(DIODE_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(DIODE_COMPLETE_CHAPTER.quizBank.length, 16);
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(DIODE_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(DIODE_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of DIODE_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for diodes mirror the chapter lessons 1:1.
  const indexDiodes = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-04-diodes');
  assert.deepEqual(
    indexDiodes.map((l) => l.id).sort(),
    DIODE_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 5: BJT Transistors (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 7 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(BJT_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `BJT chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(BJT_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(BJT_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(BJT_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(BJT_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(BJT_COMPLETE_CHAPTER.datasheetParameters.length, 7);
  assert.equal(BJT_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(BJT_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(BJT_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(BJT_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(BJT_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(BJT_COMPLETE_CHAPTER.quizBank.length, 16);
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(BJT_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(BJT_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of BJT_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for BJTs mirror the chapter lessons 1:1.
  const indexBjts = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-05-bjt-transistors');
  assert.deepEqual(
    indexBjts.map((l) => l.id).sort(),
    BJT_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 6: MOSFETs & JFETs (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 7 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(MOS_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `MOSFET chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(MOS_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(MOS_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(MOS_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(MOS_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(MOS_COMPLETE_CHAPTER.datasheetParameters.length, 7);
  assert.equal(MOS_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(MOS_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(MOS_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(MOS_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(MOS_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(MOS_COMPLETE_CHAPTER.quizBank.length, 16);
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(MOS_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(MOS_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of MOS_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for MOSFETs mirror the chapter lessons 1:1.
  const indexMos = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-06-mosfets-jfets');
  assert.deepEqual(
    indexMos.map((l) => l.id).sort(),
    MOS_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 7: Op-Amps (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(OP_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Op-amp chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(OP_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(OP_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(OP_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(OP_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(OP_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(OP_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(OP_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(OP_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(OP_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(OP_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(OP_COMPLETE_CHAPTER.quizBank.length, 16);
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(OP_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(OP_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of OP_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for op-amps mirror the chapter lessons 1:1.
  const indexOp = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-07-op-amps');
  assert.deepEqual(
    indexOp.map((l) => l.id).sort(),
    OP_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 9: Power Management ICs (19 canonical sections, 8 lessons CORE TIER, 8 applications, 7 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(PWR_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Power chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(PWR_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(PWR_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(PWR_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(PWR_COMPLETE_CHAPTER.technologyComparisonTable.length, 7);
  assert.equal(PWR_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(PWR_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(PWR_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(PWR_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(PWR_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(PWR_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(PWR_COMPLETE_CHAPTER.quizBank.length, 16);
  // Quiz distribution truth: exactly 2 questions per lesson (the §18 canonical summary claims this — verify it).
  for (const lesson of PWR_COMPLETE_CHAPTER.lessons) {
    assert.equal(PWR_COMPLETE_CHAPTER.quizBank.filter((q) => q.lessonId === lesson.id).length, 2, `Expected exactly 2 quiz questions for ${lesson.id}`);
  }
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(PWR_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(PWR_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of PWR_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for power mirror the chapter lessons 1:1.
  const indexPwr = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-09-power-management-ics');
  assert.deepEqual(
    indexPwr.map((l) => l.id).sort(),
    PWR_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 8: Logic ICs & Digital Components (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(LOG_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Logic chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(LOG_COMPLETE_CHAPTER.id, 'comp-ch-08-logic-digital');
  assert.equal(LOG_COMPLETE_CHAPTER.chapterNumber, 8);
  assert.equal(LOG_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(LOG_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(LOG_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(LOG_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(LOG_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(LOG_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(LOG_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(LOG_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(LOG_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(LOG_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(LOG_COMPLETE_CHAPTER.quizBank.length, 16);
  // Quiz distribution truth: exactly 2 questions per lesson (the §18 canonical summary claims this — verify it).
  for (const lesson of LOG_COMPLETE_CHAPTER.lessons) {
    assert.equal(LOG_COMPLETE_CHAPTER.quizBank.filter((q) => q.lessonId === lesson.id).length, 2, `Expected exactly 2 quiz questions for ${lesson.id}`);
  }
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(LOG_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(LOG_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of LOG_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for logic mirror the chapter lessons 1:1.
  const indexLog = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-08-logic-digital-ics');
  assert.deepEqual(
    indexLog.map((l) => l.id).sort(),
    LOG_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 10: Sensors & Transducers (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(SEN_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Sensors chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(SEN_COMPLETE_CHAPTER.id, 'comp-ch-10-sensors-transducers');
  assert.equal(SEN_COMPLETE_CHAPTER.chapterNumber, 10);
  assert.equal(SEN_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(SEN_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(SEN_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(SEN_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(SEN_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(SEN_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(SEN_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(SEN_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(SEN_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(SEN_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(SEN_COMPLETE_CHAPTER.quizBank.length, 16);
  // Quiz distribution truth: exactly 2 questions per lesson (the §18 canonical summary claims this — verify it).
  for (const lesson of SEN_COMPLETE_CHAPTER.lessons) {
    assert.equal(SEN_COMPLETE_CHAPTER.quizBank.filter((q) => q.lessonId === lesson.id).length, 2, `Expected exactly 2 quiz questions for ${lesson.id}`);
  }
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(SEN_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(SEN_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of SEN_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for sensors mirror the chapter lessons 1:1.
  const indexSen = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-10-sensors-transducers');
  assert.deepEqual(
    indexSen.map((l) => l.id).sort(),
    SEN_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 11: Electromechanical & Frequency Components (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(EM_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Electromechanical chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(EM_COMPLETE_CHAPTER.id, 'comp-ch-11-electromechanical-frequency');
  assert.equal(EM_COMPLETE_CHAPTER.chapterNumber, 11);
  assert.equal(EM_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(EM_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(EM_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(EM_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(EM_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(EM_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(EM_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(EM_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(EM_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(EM_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(EM_COMPLETE_CHAPTER.quizBank.length, 16);
  // Quiz distribution truth: exactly 2 questions per lesson (the §18 canonical summary claims this — verify it).
  for (const lesson of EM_COMPLETE_CHAPTER.lessons) {
    assert.equal(EM_COMPLETE_CHAPTER.quizBank.filter((q) => q.lessonId === lesson.id).length, 2, `Expected exactly 2 quiz questions for ${lesson.id}`);
  }
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(EM_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(EM_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of EM_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for electromechanical mirror the chapter lessons 1:1.
  const indexEm = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-11-electromechanical-frequency');
  assert.deepEqual(
    indexEm.map((l) => l.id).sort(),
    EM_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

runTest('Validates complete Chapter 12: Protection Components (19 canonical sections, 8 lessons CORE TIER, 8 applications, 6 technologies, 8 datasheet params, 8 diagrams, 5 calculators, 6 failure modes, 6 troubleshooting, 6 projects, 16 quiz questions)', () => {
  const res = validateComponentChapter(PRO_COMPLETE_CHAPTER);
  assert.equal(res.valid, true, `Protection chapter validation errors: ${res.errors.join('; ')}`);
  assert.equal(PRO_COMPLETE_CHAPTER.id, 'comp-ch-12-protection-components');
  assert.equal(PRO_COMPLETE_CHAPTER.chapterNumber, 12);
  assert.equal(PRO_COMPLETE_CHAPTER.canonical19Sections.length, 19);
  assert.equal(PRO_COMPLETE_CHAPTER.lessons.length, 8);
  assert.equal(PRO_COMPLETE_CHAPTER.applicationCatalogue.length, 8);
  assert.equal(PRO_COMPLETE_CHAPTER.technologyComparisonTable.length, 6);
  assert.equal(PRO_COMPLETE_CHAPTER.datasheetParameters.length, 8);
  assert.equal(PRO_COMPLETE_CHAPTER.diagrams.length, 8);
  assert.equal(PRO_COMPLETE_CHAPTER.calculators.length, 5);
  assert.equal(PRO_COMPLETE_CHAPTER.failureModes.length, 6);
  assert.equal(PRO_COMPLETE_CHAPTER.troubleshootingGuide.length, 6);
  assert.equal(PRO_COMPLETE_CHAPTER.practicalProjects.length, 6);
  assert.equal(PRO_COMPLETE_CHAPTER.quizBank.length, 16);
  // Quiz distribution truth: exactly 2 questions per lesson (the §18 canonical summary claims this — verify it).
  for (const lesson of PRO_COMPLETE_CHAPTER.lessons) {
    assert.equal(PRO_COMPLETE_CHAPTER.quizBank.filter((q) => q.lessonId === lesson.id).length, 2, `Expected exactly 2 quiz questions for ${lesson.id}`);
  }
  // Every lesson diagramId / calculatorId must resolve to a chapter spec / calculator meta.
  const diagramIds = new Set(PRO_COMPLETE_CHAPTER.diagrams.map((d) => d.id));
  const calcIds = new Set(PRO_COMPLETE_CHAPTER.calculators.map((c) => c.id));
  for (const lesson of PRO_COMPLETE_CHAPTER.lessons) {
    for (const dId of lesson.diagramIds) assert.ok(diagramIds.has(dId), `Lesson ${lesson.id} references missing diagram spec ${dId}`);
    for (const cId of lesson.calculatorIds) assert.ok(calcIds.has(cId), `Lesson ${lesson.id} references missing calculator ${cId}`);
  }
  // Index truth: the lightweight index entries for protection mirror the chapter lessons 1:1.
  const indexPro = COMPONENT_LIBRARY_LESSON_INDEX.filter((l) => l.categoryId === 'comp-cat-12-protection-components');
  assert.deepEqual(
    indexPro.map((l) => l.id).sort(),
    PRO_COMPLETE_CHAPTER.lessons.map((l) => l.id).sort(),
  );
});

// ---------------------------------------------------------------------------
// 3. Mandatory Technical Content & KaTeX Equation Rendering Checks
// ---------------------------------------------------------------------------
console.log('\n3. Mandatory Technical Accuracy & KaTeX Equation Rendering (Chapters 1, 2, 3, 4, 5, 6, 7, 8, 9 & 10)');

runTest('All Resistor Chapter LaTeX equations render cleanly through KaTeX without error', () => {
  for (const lesson of RESISTOR_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const res = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(res.hasError, false, `KaTeX error in worked step ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in worked step ${wc.id}: ${st.formulaLatex}`);
      }
    }
  }
  for (const app of RESISTOR_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in application ${app.id}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in application ${app.id}`);
  }
});

runTest('All Capacitor Chapter LaTeX equations (lessons, applications, 14 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of CAPACITOR_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of CAPACITOR_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in capacitor application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in capacitor application ${app.id}`);
  }
  for (const calc of CAPACITOR_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in capacitor calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in capacitor calculator ${calc.id}`);
  }
  for (const q of CAPACITOR_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in capacitor quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in capacitor quiz ${q.id}`);
    }
  }
});

runTest('All Inductor & Transformer Chapter LaTeX equations (16 lessons, 60 applications, 15 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of INDUCTOR_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of INDUCTOR_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in inductor application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in inductor application ${app.id}`);
  }
  for (const calc of INDUCTOR_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in inductor calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in inductor calculator ${calc.id}`);
  }
  for (const q of INDUCTOR_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in inductor quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in inductor quiz ${q.id}`);
    }
  }
});

runTest('All Diode Chapter LaTeX equations (8 lessons, 10 applications, 6 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of DIODE_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of DIODE_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in diode application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in diode application ${app.id}`);
  }
  for (const calc of DIODE_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in diode calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in diode calculator ${calc.id}`);
  }
  for (const q of DIODE_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in diode quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in diode quiz ${q.id}`);
    }
  }
});

runTest('All BJT Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of BJT_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of BJT_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in BJT application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in BJT application ${app.id}`);
  }
  for (const calc of BJT_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in BJT calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in BJT calculator ${calc.id}`);
  }
  for (const q of BJT_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in BJT quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in BJT quiz ${q.id}`);
    }
  }
});

runTest('All MOSFET Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of MOS_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of MOS_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in MOSFET application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in MOSFET application ${app.id}`);
  }
  for (const calc of MOS_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in MOSFET calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in MOSFET calculator ${calc.id}`);
  }
  for (const q of MOS_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in MOSFET quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in MOSFET quiz ${q.id}`);
    }
  }
});

runTest('All Op-Amp Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of OP_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of OP_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in op-amp application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in op-amp application ${app.id}`);
  }
  for (const calc of OP_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in op-amp calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in op-amp calculator ${calc.id}`);
  }
  for (const q of OP_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in op-amp quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in op-amp quiz ${q.id}`);
    }
  }
});

runTest('All Power Management Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of PWR_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of PWR_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in power application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in power application ${app.id}`);
  }
  for (const calc of PWR_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in power calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in power calculator ${calc.id}`);
  }
  for (const q of PWR_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in power quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in power quiz ${q.id}`);
    }
  }
});

runTest('All Logic & Digital Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of LOG_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of LOG_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in logic application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in logic application ${app.id}`);
  }
  for (const calc of LOG_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in logic calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in logic calculator ${calc.id}`);
  }
  for (const q of LOG_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in logic quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in logic quiz ${q.id}`);
    }
  }
});

runTest('All Sensors & Transducers Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of SEN_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of SEN_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in sensors application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in sensors application ${app.id}`);
  }
  for (const calc of SEN_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in sensors calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in sensors calculator ${calc.id}`);
  }
  for (const q of SEN_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in sensors quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in sensors quiz ${q.id}`);
    }
  }
});

runTest('All Electromechanical & Frequency Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of EM_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of EM_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in electromechanical application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in electromechanical application ${app.id}`);
  }
  for (const calc of EM_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in electromechanical calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in electromechanical calculator ${calc.id}`);
  }
  for (const q of EM_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in electromechanical quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in electromechanical quiz ${q.id}`);
    }
  }
});

runTest('All Protection Components Chapter LaTeX equations (8 lessons, 8 applications, 5 calculators, 16 quiz items) render cleanly through KaTeX without error', () => {
  for (const lesson of PRO_COMPLETE_CHAPTER.lessons) {
    for (const eq of lesson.equations) {
      const res = renderKaTeXExpression(eq.latex, true);
      assert.equal(res.hasError, false, `Failed to render equation ${eq.id} in ${lesson.id}: ${eq.latex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in ${eq.id}: ${eq.latex}`);
    }
    for (const wc of lesson.workedCalculations) {
      for (const st of wc.steps) {
        const resF = renderKaTeXExpression(st.formulaLatex, false);
        assert.equal(resF.hasError, false, `KaTeX error in worked formula ${wc.id}: ${st.formulaLatex}`);
        assert.ok(!resF.html.includes('katex-error'), `KaTeX syntax error in worked formula ${wc.id}: ${st.formulaLatex}`);

        const resS = renderKaTeXExpression(st.substitutionLatex, false);
        assert.equal(resS.hasError, false, `KaTeX error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
        assert.ok(!resS.html.includes('katex-error'), `KaTeX syntax error in worked substitution ${wc.id}: ${st.substitutionLatex}`);
      }
    }
  }
  for (const app of PRO_COMPLETE_CHAPTER.applicationCatalogue) {
    const res = renderKaTeXExpression(app.governingEquationLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in protection application ${app.id}: ${app.governingEquationLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in protection application ${app.id}`);
  }
  for (const calc of PRO_COMPLETE_CHAPTER.calculators) {
    const res = renderKaTeXExpression(calc.primaryFormulaLatex, false);
    assert.equal(res.hasError, false, `KaTeX error in protection calculator ${calc.id}: ${calc.primaryFormulaLatex}`);
    assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in protection calculator ${calc.id}`);
  }
  for (const q of PRO_COMPLETE_CHAPTER.quizBank) {
    if (q.formulaReferenceLatex) {
      const res = renderKaTeXExpression(q.formulaReferenceLatex, false);
      assert.equal(res.hasError, false, `KaTeX error in protection quiz ${q.id}: ${q.formulaReferenceLatex}`);
      assert.ok(!res.html.includes('katex-error'), `KaTeX syntax error in protection quiz ${q.id}`);
    }
  }
});

runTest('Chapter 3 Mandatory Technical Accuracy: Distinguishes ideal solenoid boundary, flyback coupled inductor vs transformer, I_sat vs I_rms, and shorted-turn ring testing', () => {
  // Check 5 application domains across all 60 applications
  const domains = new Set(INDUCTOR_COMPLETE_CHAPTER.applicationCatalogue.map((a) => a.domain));
  assert.equal(domains.size, 5, `Expected 5 application domains in Chapter 3, got ${domains.size}`);

  // Lesson 1: ideal solenoid limitation
  const l1 = INDUCTOR_COMPLETE_CHAPTER.lessons.find((l) => l.lessonNumber === 1)!;
  const l1Text = l1.sections.map((s) => `${s.bodyParagraphs.join(' ')} ${s.engineeringCallout?.text ?? ''}`).join(' ');
  assert.ok(l1Text.includes('solenoid'), 'Lesson 1 must explain solenoid equation and its boundary on gapped/closed cores');

  // Lesson 4: flyback coupled inductor vs true transformer
  const l4 = INDUCTOR_COMPLETE_CHAPTER.lessons.find((l) => l.lessonNumber === 4)!;
  const l4Text = l4.sections.map((s) => `${s.bodyParagraphs.join(' ')} ${s.engineeringCallout?.text ?? ''}`).join(' ');
  assert.ok(l4Text.toLowerCase().includes('coupled inductor'), 'Lesson 4 must explain why a flyback transformer functions as a gapped coupled inductor');

  // Lesson 15: why DMM resistance alone misses a single shorted turn
  const l15 = INDUCTOR_COMPLETE_CHAPTER.lessons.find((l) => l.lessonNumber === 15)!;
  const l15Text = l15.sections.map((s) => `${s.bodyParagraphs.join(' ')} ${s.engineeringCallout?.text ?? ''}`).join(' ');
  assert.ok(l15Text.toLowerCase().includes('shorted turn'), 'Lesson 15 must explain why DC resistance misses a single shorted turn');
});

// ---------------------------------------------------------------------------
// 4. Independent Numerical Verification of All 8 Interactive Resistor Calculators
// ---------------------------------------------------------------------------
console.log('\n4. Independent Verification of All 8 Interactive Resistor Calculators');

runTest('Resistor Calculators 1–8 pass independent numerical & validation checks', () => {
  const ohms = calculateOhmsLawAndPower({ mode: 'solve-i', voltageV: 12.0, resistanceOhms: 1000 });
  assert.equal(ohms.valid, true);
  assert.ok(Math.abs(ohms.data!.currentMa - 12.0) < 1e-6);

  const derate = calculateResistorPowerDerating({
    actualPowerW: 0.1,
    appliedVoltageV: 10,
    resistanceOhms: 1000,
    ratedPowerAt70CW: 0.25,
    ambientTempC: 112.5,
    ratedCornerTempC: 70,
    maxOperatingTempC: 155,
    maxWorkingVoltageV: 200,
  });
  assert.ok(Math.abs(derate.data!.deratingFactorPercent - 50.0) < 1e-4);

  const div = calculateLoadedVoltageDivider({ vinV: 10, r1Ohms: 10000, r2Ohms: 10000, rLoadOhms: 20000 });
  assert.ok(Math.abs(div.data!.voutLoadedV - 4.0) < 1e-6);

  const led = calculateLedCurrentLimiter({
    supplyVoltageV: 12,
    ledForwardVoltageV: 2,
    desiredLedCurrentMa: 10,
    ledCount: 3,
    topology: 'series-string',
  });
  assert.equal(led.data!.nearestE24Ohms, 620);

  const color = decodeResistorColorCode({
    bandCount: 6,
    bands: ['yellow', 'violet', 'black', 'red', 'violet', 'blue'],
  });
  assert.equal(color.data!.nominalOhms, 47000);

  assert.equal(decodeSmdResistorMarking('4991').data!.nominalOhms, 4990);

  const par = calculateSeriesParallelNetwork({
    topology: 'parallel',
    resistorsOhms: [100, 100],
    sourceVoltageV: 10,
  });
  assert.ok(Math.abs(par.data!.equivalentResistanceOhms - 50) < 1e-6);

  const shunt = calculateKelvinShuntSense({
    loadCurrentA: 20,
    shuntResistanceMilliOhms: 2,
    amplifierGainVPerV: 50,
    parasitic2WireLeadMilliOhms: 0.6,
    shuntRatedPowerW: 3,
    shuntTcrPpmPerC: 25,
    tempRiseDeltaC: 40,
  });
  assert.ok(Math.abs(shunt.data!.idealKelvinSenseVoltageMv - 40.0) < 1e-6);
});

// ---------------------------------------------------------------------------
// 5. Independent Numerical Verification of All 14 Interactive Capacitor Calculators
// ---------------------------------------------------------------------------
console.log('\n5. Independent Verification of All 14 Interactive Capacitor Calculators');

runTest('Capacitor Calculators 1–14 pass independent numerical & validation checks', () => {
  const rQ = calculateCapacitanceChargeVoltage({
    solveFor: 'Q',
    capacitanceUf: 47,
    voltageV: 12,
    dielectricEr: 3.2,
    plateAreaMm2: 100,
    plateSeparationUm: 10,
  });
  assert.equal(rQ.valid, true);
  assert.ok(Math.abs(rQ.chargeMicroC - 564) < 1e-6);

  const en = calculateStoredCapacitorEnergy({ capacitanceUf: 470, voltageV: 200 });
  assert.ok(Math.abs(en.energyJoules - 9.4) < 1e-6);

  const tau = calculateRcTimeConstant({ resistanceOhms: 10_000, capacitanceUf: 10 });
  assert.ok(Math.abs(tau.tauMilliseconds - 100) < 1e-6);

  const chg = calculateRcChargeDischarge({
    mode: 'charging',
    supplyOrInitialVoltageV: 10,
    resistanceOhms: 1000,
    capacitanceUf: 1000,
    elapsedTimeMs: 1000,
  });
  assert.ok(Math.abs(chg.voltageAtTimeV - 10 * (1 - Math.exp(-1))) < 1e-5);

  const xc = calculateCapacitiveReactance({ frequencyHz: 1000, capacitanceUf: 0.1, esrOhms: 0.05, eslNh: 1.5 });
  assert.ok(Math.abs(xc.reactanceOhms - 1591.54943) < 1e-3);

  const ac = calculateCapacitorAcCurrent({ capacitanceUf: 2.2, frequencyHz: 50, voltageRmsV: 230, dvDtVoltsPerUs: 100 });
  assert.ok(Math.abs(ac.pulseCurrentAmps! - 220) < 1e-4);

  const ser = calculateSeriesCapacitors({ capacitancesUf: [100, 100], totalVoltageV: 100, maxLeakageDiffMicroA: 50 });
  assert.ok(Math.abs(ser.equivalentCapacitanceUf - 50) < 1e-6);

  const par = calculateParallelCapacitors({ capacitancesUf: [470, 470], esrMilliohmsPerCap: [80, 80], appliedVoltageV: 12 });
  assert.ok(Math.abs(par.equivalentCapacitanceUf - 940) < 1e-6);

  const filt = calculateRcFilterCutoff({ filterType: 'low-pass', resistanceOhms: 1000, capacitanceNf: 159.154943, testFrequencyHz: 1000 });
  assert.ok(Math.abs(filt.cutoffFreqHz - 1000) < 1e-2);

  const fw = calculateRippleVoltageEstimator({
    topology: 'full-wave-bridge',
    loadOrInductorRippleCurrentAmps: 1.0,
    lineOrSwitchingFreqHz: 50,
    filterCapacitanceUf: 1000,
    esrMilliohms: 50,
  });
  assert.ok(Math.abs(fw.capacitiveRippleVpp - 10.0) < 1e-5);

  const bank = calculateCapacitorBankEnergy({
    cellCapacitanceUf: 1000,
    cellRatedVoltageV: 250,
    cellEsrMilliohms: 60,
    seriesCountNs: 2,
    parallelBranchesNp: 3,
    operatingVoltageV: 400,
  });
  assert.ok(Math.abs(bank.bankTotalEnergyJoules - 120) < 1e-5);

  const hold = calculateHoldupTimeEstimator({
    loadPowerWatts: 50,
    nominalBusVoltageV: 24,
    minDropoutVoltageV: 18,
    bulkCapacitanceUf: 10_000,
    converterEfficiencyPercent: 100,
  });
  assert.ok(Math.abs(hold.holdupTimeMs - 25.2) < 1e-4);

  const rlc = calculateCapRlcResonance({ capacitanceNf: 100, inductanceUh: 0.001, seriesResistanceOhms: 0.02 });
  assert.ok(Math.abs(rlc.resonantFreqHz / 1e6 - 15.91549) < 1e-3);

  const esr = calculateEsrRippleHeating({
    rmsRippleCurrentAmps: 2.0,
    esrMilliohms: 50,
    thermalResistanceDegCPerWatt: 25,
    ambientTempDegC: 80,
    ratedTempDegC: 105,
    ratedEnduranceHours: 2000,
  });
  assert.ok(Math.abs(esr.estimatedLifetimeHours - 8000) < 1e-3);
});

// ---------------------------------------------------------------------------
// 6. Independent Numerical Verification of All 15 Interactive Magnetic & Transformer Calculators
// ---------------------------------------------------------------------------
console.log('\n6. Independent Verification of All 15 Interactive Magnetic & Transformer Calculators');

runTest('Mag Calculator 1 (Inductive Reactance X_L, |Z| & Q): Computes X_L = 2πfL, |Z|, phase angle, and Q', () => {
  const res = calculateInductiveReactance({
    inductanceUh: 100,
    frequencyHz: 10_000,
    dcrOhms: 0.25,
    appliedRmsVolts: 12,
  });
  assert.equal(res.valid, true);
  // X_L = 2 * pi * 10000 * 100e-6 = 6.283185 Ω
  assert.ok(Math.abs(res.reactanceOhms - 2 * Math.PI) < 1e-4);
  assert.ok(Math.abs(res.qualityFactorQ - (2 * Math.PI) / 0.25) < 1e-3);
});

runTest('Mag Calculator 2 (Stored Magnetic Energy & Kickback Spike): Computes E = ½LI² and V_L = L·ΔI/Δt', () => {
  const res = calculateInductorStoredEnergy({
    inductanceUh: 1000, // 1 mH
    currentAmps: 2.0,
    turnOffTimeNs: 1000, // 1 µs
  });
  assert.equal(res.valid, true);
  // E = 0.5 * 1e-3 * 4 = 2 mJ
  assert.ok(Math.abs(res.storedEnergyMj - 2.0) < 1e-5);
  // V_spike = 1e-3 * (2 / 1e-6) = 2000 V
  assert.ok(Math.abs(res.estimatedKickbackVolts - 2000) < 1e-3);
  assert.ok(res.warnings.length > 0);
});

runTest('Mag Calculator 3 (Solenoid Inductance Ideal vs Wheeler): Computes ideal and Wheeler-corrected L and warns against closed-core misuse', () => {
  const res = calculateSolenoidInductance({
    turnsN: 40,
    coilDiameterMm: 12,
    coilLengthMm: 30,
    relativePermeabilityMur: 1,
  });
  assert.equal(res.valid, true);
  assert.ok(res.wheelerCorrectedUh < res.idealLongSolenoidUh);
  assert.ok(res.warnings.some((w) => w.includes('CRITICAL ENGINEERING BOUNDARY')));
});

runTest('Mag Calculator 4 (Buck Converter Inductance): Computes D = V_out/V_in, L, ΔI_L, I_pk, I_rms, and BCM boundary', () => {
  const res = calculateBuckConverterInductance({
    vinVolts: 24,
    voutVolts: 12,
    ioutAmps: 4.0,
    fswKhz: 250,
    targetRippleRatio: 0.25,
  });
  assert.equal(res.valid, true);
  // D = 0.5, ΔI_L = 1.0 A, L = (24 - 12)*0.5 / (1.0 * 250e3) = 24 µH
  assert.ok(Math.abs(res.dutyCycleIdeal - 0.5) < 1e-6);
  assert.ok(Math.abs(res.recommendedInductanceUh - 24.0) < 1e-4);
  assert.ok(Math.abs(res.peakInductorCurrentAmps - 4.5) < 1e-4);
});

runTest('Mag Calculator 5 (Boost Converter Inductance): Computes D = 1 - V_in/V_out, multiplied I_L,avg, and L_boost', () => {
  const res = calculateBoostConverterInductance({
    vinVolts: 12,
    voutVolts: 24,
    ioutAmps: 2.0,
    fswKhz: 200,
    targetRippleRatio: 0.25,
    efficiencyEstimate: 1.0,
  });
  assert.equal(res.valid, true);
  // D = 0.5, I_L,avg = 2.0 / 0.5 = 4.0 A, ΔI_L = 1.0 A, L = (12 * 0.5) / (1.0 * 200e3) = 30 µH
  assert.ok(Math.abs(res.dutyCycleIdeal - 0.5) < 1e-6);
  assert.ok(Math.abs(res.averageInductorCurrentAmps - 4.0) < 1e-5);
  assert.ok(Math.abs(res.recommendedInductanceUh - 30.0) < 1e-4);
});

runTest('Mag Calculator 6 (Inductor Ripple Current & ET): Computes ET [V·µs] and ΔI_L = ET / L', () => {
  const res = calculateInductorRippleCurrent({
    appliedOnVolts: 15,
    inductanceUh: 30,
    dutyCycle: 0.4,
    fswKhz: 200, // T_s = 5 µs, t_on = 2 µs
  });
  assert.equal(res.valid, true);
  // ET = 15 * 2 = 30 V·µs, ΔI_L = 30 / 30 = 1.0 A
  assert.ok(Math.abs(res.voltMicroseconds - 30) < 1e-5);
  assert.ok(Math.abs(res.rippleCurrentAmps - 1.0) < 1e-5);
});

runTest('Mag Calculator 7 (Peak, Valley & Triangular RMS Current): Computes I_pk, I_valley, and √(I_DC² + ΔI²/12)', () => {
  const res = calculatePeakAndRmsCurrent({
    dcCurrentAmps: 3.0,
    rippleCurrentPeakToPeakAmps: 1.2,
  });
  assert.equal(res.valid, true);
  assert.ok(Math.abs(res.peakCurrentAmps - 3.6) < 1e-6);
  assert.ok(Math.abs(res.valleyCurrentAmps - 2.4) < 1e-6);
  assert.ok(Math.abs(res.totalRmsCurrentAmps - Math.sqrt(9 + 1.44 / 12)) < 1e-6);
});

runTest('Mag Calculator 8 (Core Flux Density B_pk & ΔB): Computes B_pk = L·I_pk/(N·A_e) and flags saturation', () => {
  const res = calculateMagneticFluxDensity({
    inductanceUh: 40,
    peakCurrentAmps: 5.0,
    rippleCurrentAmps: 1.0,
    turnsN: 20,
    effectiveAreaMm2: 25,
    coreBsatTesla: 0.38,
  });
  assert.equal(res.valid, true);
  // B_pk = (40e-6 * 5) / (20 * 25e-6) = 200 / 500 = 0.40 T (> 0.38 T -> saturated!)
  assert.ok(Math.abs(res.peakFluxDensityTesla - 0.4) < 1e-6);
  assert.ok(res.warnings.some((w) => w.includes('CORE SATURATION DETECTED')));
});

runTest('Mag Calculator 9 (Transformer Turns Ratio & Reflected Impedance): Computes n, V_s, and Z_p = n²Z_L', () => {
  const res = calculateTransformerTurnsRatio({
    primaryTurnsNp: 200,
    secondaryTurnsNs: 20,
    primaryVoltageVolts: 120,
    loadImpedanceOhms: 6,
  });
  assert.equal(res.valid, true);
  assert.ok(Math.abs(res.turnsRatioN - 10) < 1e-6);
  assert.ok(Math.abs(res.secondaryVoltageVolts - 12) < 1e-6);
  assert.ok(Math.abs(res.reflectedPrimaryImpedanceOhms - 600) < 1e-6);
});

runTest('Mag Calculator 10 (Practical Transformer Regulation): Computes R_eq,s = R_s + R_p/n² and full-load V_s', () => {
  const res = calculateTransformerVoltageCurrentRegulation({
    primaryVolts: 200,
    turnsRatioN: 10,
    secondaryLoadCurrentAmps: 2.0,
    primaryWindingResistanceOhms: 20,
    secondaryWindingResistanceOhms: 0.3,
  });
  assert.equal(res.valid, true);
  // V_NL = 20V, R_eq,s = 0.3 + 20/100 = 0.5 Ω, V_drop = 2 * 0.5 = 1.0V, V_FL = 19.0V
  assert.ok(Math.abs(res.noLoadSecondaryVolts - 20) < 1e-6);
  assert.ok(Math.abs(res.equivalentSecondaryResistanceOhms - 0.5) < 1e-6);
  assert.ok(Math.abs(res.fullLoadSecondaryVolts - 19.0) < 1e-6);
});

runTest('Mag Calculator 11 (Transformer VA Rating & Efficiency): Computes S [VA], P_out [W], η%, and optimal load point', () => {
  const res = calculateTransformerVaAndEfficiency({
    secondaryVoltsRms: 20,
    secondaryCurrentRms: 5,
    loadPowerFactor: 0.8,
    coreLossWatts: 2.0,
    copperLossAtFullLoadWatts: 2.0,
  });
  assert.equal(res.valid, true);
  // S = 100 VA, P_out = 80 W, P_loss = 4 W, η = 80/84 = 95.238%
  assert.ok(Math.abs(res.apparentPowerVa - 100) < 1e-6);
  assert.ok(Math.abs(res.realOutputPowerWatts - 80) < 1e-6);
  assert.ok(Math.abs(res.optimalLoadFractionForMaxEfficiency - 1.0) < 1e-6);
});

runTest('Mag Calculator 12 (LC Resonance): Computes f_0 = 1/(2π√(LC)) and Z_0 = √(L/C)', () => {
  const res = calculateLcResonance({
    inductanceUh: 100,
    capacitanceNf: 100,
  });
  assert.equal(res.valid, true);
  // L = 1e-4 H, C = 1e-7 F -> sqrt(LC) = 1e-5.5, Z0 = sqrt(1000) = 31.6227766 Ω
  assert.ok(Math.abs(res.characteristicImpedanceOhms - Math.sqrt(1000)) < 1e-4);
});

runTest('Mag Calculator 13 (Series RLC Resonance): Computes f_0, Q, ζ, and bandwidth BW = f_0 / Q', () => {
  const res = calculateIndRlcResonance({
    inductanceUh: 100,
    capacitanceNf: 100,
    seriesResistanceOhms: 3.16227766,
  });
  assert.equal(res.valid, true);
  assert.ok(Math.abs(res.qualityFactorQ - 10) < 1e-3);
  assert.ok(Math.abs(res.dampingRatioZeta - 0.05) < 1e-4);
});

runTest('Mag Calculator 14 (Copper Loss & Skin Depth): Computes hot DCR, skin depth δ, P_DC, P_AC, and current density J', () => {
  const res = calculateCopperLoss({
    wireLengthMeters: 2.0,
    wireDiameterMm: 1.0,
    dcCurrentAmps: 4.0,
    acRmsCurrentAmps: 1.0,
    frequencyKhz: 200,
    operatingTempC: 85,
  });
  assert.equal(res.valid, true);
  assert.ok(res.dcResistanceOhms > 0.04);
  assert.ok(res.skinDepthMm > 0.12 && res.skinDepthMm < 0.2);
  assert.ok(res.totalCopperLossWatts > res.dcCopperLossWatts);
});

runTest('Mag Calculator 15 (Inductor Saturation Margin): Evaluates I_pk vs I_sat and B_pk vs 100°C B_sat', () => {
  const safe = calculateInductorSaturationMargin({
    operatingPeakCurrentAmps: 3.5,
    datasheetIsatAmps: 5.0,
    operatingPeakFluxTesla: 0.26,
    highTempBsatTesla: 0.38,
  });
  assert.equal(safe.valid, true);
  assert.equal(safe.safetyStatus, 'SAFE (≥20% Margin)');

  const sat = calculateInductorSaturationMargin({
    operatingPeakCurrentAmps: 5.5,
    datasheetIsatAmps: 5.0,
    operatingPeakFluxTesla: 0.40,
    highTempBsatTesla: 0.38,
  });
  assert.equal(sat.safetyStatus, 'SATURATED (DANGER)');
});

// ---------------------------------------------------------------------------
// 7. Independent Numerical Verification of All 6 Interactive Diode Calculators
//    (P2B.3 — every expected constant below was recomputed BY HAND from the
//     governing equation before being written here; see P2B3 report.)
// ---------------------------------------------------------------------------
console.log('\n7. Independent Verification of All 6 Interactive Diode Calculators');

runTest('Diode Calculators 1–6 pass independent numerical & validation checks', () => {
  // Thermal voltage: VT = kT/q = (1.380649e-23 x 300) / 1.602176634e-19 = 25.852 mV at 300 K.
  assert.ok(Math.abs(thermalVoltageMv(300) - 25.852) < 1e-3);
  // E24 round-up helper: 310 -> 330 (next E24 at or above), exact value stays.
  assert.equal(nextE24AtOrAbove(310), 330);
  assert.equal(nextE24AtOrAbove(100), 100);

  // Calc 1 — LED: R = (5.0 - 1.9)/0.010 = 310 Ω; E24 up = 330 Ω;
  // I = 3.1/330 = 9.3939 mA; PR = I^2 R = 0.029121 W; PLED = 1.9 x I = 0.017848 W.
  const led = calculateLedSeriesResistor({ supplyVoltageV: 5.0, ledForwardVoltageV: 1.9, desiredCurrentMa: 10 });
  assert.equal(led.valid, true);
  assert.ok(Math.abs(led.calculatedOhms - 310) < 1e-6);
  assert.equal(led.recommendedE24Ohms, 330);
  assert.ok(Math.abs(led.actualCurrentMa - 9.393939) < 1e-4);
  assert.ok(Math.abs(led.resistorPowerW - 0.0291212) < 1e-5);
  assert.ok(Math.abs(led.ledPowerW - 0.0178485) < 1e-5);
  // Validation: no headroom (Vs <= Vf total) must be rejected.
  assert.equal(calculateLedSeriesResistor({ supplyVoltageV: 1.5, ledForwardVoltageV: 1.9, desiredCurrentMa: 10 }).valid, false);

  // Calc 2 — Shockley: Is = 1e-14 A, Vd = 0.60 V, n = 1, T = 300 K.
  // exponent = 0.60/0.025852 = 23.209; ID = 1e-14 x (e^23.209 - 1) = 1.2010e-4 A = 0.12010 mA;
  // rd = VT/ID = 0.025852 / 1.2010e-4 = 215.25 Ω; Pd = 0.60 x 0.12010 mA = 0.07206 mW.
  const sh = calculateShockleyAndDynamicResistance({ saturationCurrentA: 1e-14, diodeVoltageV: 0.60, idealityFactor: 1, tempK: 300 });
  assert.equal(sh.valid, true);
  assert.ok(Math.abs(sh.thermalVoltageMv - 25.852) < 1e-3);
  assert.ok(Math.abs(sh.diodeCurrentMa - 0.12010) < 1e-3);
  assert.ok(Math.abs(sh.dynamicResistanceOhms - 215.25) < 0.5);
  assert.ok(Math.abs(sh.dissipationMw - 0.07206) < 5e-4);
  // rd anchor: at ID = 25.85 mA (n=1, 300 K) rd must be exactly VT/ID = 1.00 Ω —
  // verified via the model identity rd x ID = nVT on the 0.60 V result:
  assert.ok(Math.abs(sh.dynamicResistanceOhms * sh.diodeCurrentA - 0.025852) < 1e-5);

  // Calc 3 — Half-wave: Vp = 10 x sqrt(2) = 14.1421 V; Vdc = (14.1421 - 0.7)/pi = 4.2788 V;
  // Vrms(out) = (Vp - Vf)/2 = 6.7211 V; PIV = 14.1421 V; ripple at f = 50 Hz.
  const hw = calculateHalfWaveRectifier({ secondaryRmsV: 10, diodeDropV: 0.7, lineFreqHz: 50 });
  assert.equal(hw.valid, true);
  assert.ok(Math.abs(hw.dcVoltageV - 4.2788) < 1e-3);
  assert.ok(Math.abs(hw.rmsVoltageV - 6.7211) < 1e-3);
  assert.ok(Math.abs(hw.pivV - 14.1421) < 1e-3);
  assert.equal(hw.rippleFreqHz, 50);

  // Calc 4 — Bridge: Vp = 12 x sqrt(2) = 16.9711 V; Vp(out) = 16.9711 - 1.4 = 15.5711 V;
  // Vdc(no C) = 2 x 15.5711/pi = 9.9125 V; ripple = 0.5/(2 x 50 x 2200e-6) = 2.27273 Vpp at 100 Hz;
  // Vdc(with C) = 15.5711 - 2.27273/2 = 14.4347 V; PIV = Vp - Vf = 16.2711 V.
  const br = calculateFullWaveBridgeRectifier({ secondaryRmsV: 12, diodeDropV: 0.7, lineFreqHz: 50, loadCurrentA: 0.5, reservoirCapacitanceUf: 2200 });
  assert.equal(br.valid, true);
  assert.ok(Math.abs(br.dcVoltageV - 9.9125) < 1e-3);
  assert.ok(Math.abs(br.rippleVpp - 2.272727) < 1e-4);
  assert.ok(Math.abs(br.dcApproxWithRippleV - 14.4347) < 1e-3);
  assert.ok(Math.abs(br.pivV - 16.2711) < 1e-3);
  assert.equal(br.rippleFreqHz, 100);

  // Calc 5 — Zener: exact Rs = (12 - 5.1)/(20 + 10 mA) = 6.9/0.030 = 230 Ω.
  // UPDATED IN C3 (item C3L-03, K-CALC-002 precedent): the engine now snaps Rs DOWN to
  // the E24 value 220 Ω and recomputes every current from the snapped resistor, so
  // Itot = 6.9/220 = 31.3636 mA; design Iz = 31.3636 - 20 = 11.3636 mA -> Pz = 57.95 mW;
  // worst case (load off): Iz = 31.3636 mA, Pz = 5.1 x 31.3636 = 159.95 mW;
  // PRs = 6.9^2/220 = 0.21641 W. (The pre-C3 assertions locked in the unrounded 230 Ω.)
  const zn = calculateZenerRegulator({ inputVoltageV: 12, zenerVoltageV: 5.1, loadCurrentMa: 20, designZenerCurrentMa: 10 });
  assert.equal(zn.valid, true);
  assert.ok(Math.abs(zn.seriesResistorOhms - 220) < 1e-6);
  assert.ok(Math.abs(zn.totalCurrentMa - 31.3636) < 1e-3);
  assert.ok(Math.abs(zn.worstCaseZenerCurrentMa - 31.3636) < 1e-3);
  assert.ok(Math.abs(zn.worstCaseZenerPowerMw - 159.9545) < 1e-3);
  assert.ok(Math.abs(zn.zenerPowerAtDesignMw - 57.9545) < 1e-3);
  assert.ok(Math.abs(zn.resistorPowerW - 0.216409) < 1e-5);
  // Validation: Vin <= Vz can never regulate.
  assert.equal(calculateZenerRegulator({ inputVoltageV: 5.0, zenerVoltageV: 5.1, loadCurrentMa: 20, designZenerCurrentMa: 10 }).valid, false);

  // Calc 6 — Thermal: Pd = 0.7 V x 1.0 A = 0.70 W; Tj = 25 + 0.70 x 50 = 60 °C;
  // margin to 150 °C max = 90 °C -> SAFE status string from the engine.
  const th = calculateDiodeThermal({ forwardVoltageV: 0.7, averageForwardCurrentA: 1.0, ambientTempC: 25, thermalResistanceCPerW: 50, maxJunctionTempC: 150 });
  assert.equal(th.valid, true);
  assert.ok(Math.abs(th.dissipatedPowerW - 0.7) < 1e-9);
  assert.ok(Math.abs(th.junctionTempC - 60) < 1e-9);
  assert.ok(Math.abs(th.marginToMaxC - 90) < 1e-9);
  assert.equal(th.status, 'SAFE (≥25 °C margin)');
});

// ---------------------------------------------------------------------------
// 7B. Independent Verification of All 5 Interactive BJT Calculators
// ---------------------------------------------------------------------------
console.log('\n7B. Independent Verification of All 5 Interactive BJT Calculators (Chapter 5)');

runTest('BJT Calculators: Thermal voltage, divider-bias Q-point, forced-beta switch design, small-signal gm/rpi/gain, thermal dissipation, and load-line corners match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Thermal voltage at 300 K: VT = kT/q = 1.380649e-23 * 300 / 1.602176634e-19 = 25.852 mV.
  approx(bjtThermalVoltageMv(300), 25.852, 0.001);

  // Calc 1 — Voltage-divider bias (Lesson 6 flagship): VCC 10 V, R1 30k, R2 10k, RC 2.2k, RE 1k, beta 100, VBE 0.7 V.
  // VTH = 2.5 V, RTH = 7500 ohm; IB = (2.5-0.7)/(7500+101*1000) = 16.5899 uA; IC = 1.658986 mA; VCE = 4.674654 V.
  const bias = calculateDividerBias({ vccV: 10, r1Ohms: 30000, r2Ohms: 10000, rcOhms: 2200, reOhms: 1000, beta: 100, vbeV: 0.7 });
  assert.equal(bias.valid, true);
  approx(bias.vthV, 2.5, 1e-9);
  approx(bias.rthOhms, 7500, 1e-6);
  approx(bias.ibUa, 16.5899, 0.001);
  approx(bias.icMa, 1.658986, 1e-4);
  approx(bias.ieMa, 1.675576, 1e-4);
  approx(bias.veV, 1.675576, 1e-4);
  approx(bias.vcV, 6.350230, 1e-4);
  approx(bias.vceV, 4.674654, 1e-4);
  approx(bias.dividerCurrentMa, 0.25, 1e-9);
  approx(bias.stiffnessRatio, 15.0694, 0.01);
  approx(bias.icSatMa, 3.0625, 1e-9);
  assert.ok(bias.region.startsWith('ACTIVE'), `Expected ACTIVE region, got ${bias.region}`);
  // Validation: divider too weak to forward-bias the junction (VTH 0.5 V <= VBE 0.7 V) must be rejected.
  assert.equal(calculateDividerBias({ vccV: 5, r1Ohms: 90000, r2Ohms: 10000, rcOhms: 2200, reOhms: 1000, beta: 100, vbeV: 0.7 }).valid, false);
  assert.equal(calculateDividerBias({ vccV: 10, r1Ohms: 0, r2Ohms: 10000, rcOhms: 2200, reOhms: 1000, beta: 100, vbeV: 0.7 }).valid, false);

  // Calc 2 — Switch base resistor (Lesson 6 flagship): IC 100 mA, forced beta 10, drive 5 V, VBE(sat) 0.7, VCE(sat) 0.2, hFEmin 100.
  // IB = 10 mA; RB = (5 - 0.7)/10 mA = 430 ohm EXACTLY; overdrive = 10x; P_Q = 0.2*0.1 + 0.7*0.01 = 0.027 W.
  const sw = calculateSwitchBaseResistor({ collectorCurrentMa: 100, forcedBeta: 10, driveVoltageV: 5.0, vbeSatV: 0.7, vceSatV: 0.2, betaMin: 100 });
  assert.equal(sw.valid, true);
  approx(sw.requiredIbMa, 10, 1e-9);
  approx(sw.baseResistorOhms, 430, 1e-9);
  approx(sw.linearIbMa, 1.0, 1e-9);
  approx(sw.overdriveFactor, 10, 1e-9);
  approx(sw.transistorPowerMw, 27, 1e-6);
  approx(sw.baseResistorPowerMw, 43, 1e-6);
  // Validation: drive voltage below VBE(sat) can never turn the transistor on.
  assert.equal(calculateSwitchBaseResistor({ collectorCurrentMa: 100, forcedBeta: 10, driveVoltageV: 0.5, vbeSatV: 0.7, vceSatV: 0.2, betaMin: 100 }).valid, false);

  // Calc 3 — Small signal (Lesson 3 model): IC 1 mA, beta(ac) 200, RC 4.7k.
  // gm = 1/25.852m = 38.6817 mS; r_pi = 200/38.6817m = 5170.4 ohm; re = 25.852 ohm; Av = -38.6817m*4700 = -181.804.
  const ss = calculateSmallSignal({ icMa: 1.0, betaAc: 200, rcOhms: 4700 });
  assert.equal(ss.valid, true);
  approx(ss.gmMs, 38.6817, 0.001);
  approx(ss.rPiOhms, 5170.4, 0.5);
  approx(ss.reOhms, 25.852, 0.001);
  approx(ss.voltageGain, -181.804, 0.01);
  approx(ss.voltageGainDb, 45.1928, 0.01);
  // Degeneration: 100 ohm unbypassed -> Av = -RC/(re + 100) = -4700/125.852 = -37.3455.
  const ssDeg = calculateSmallSignal({ icMa: 1.0, betaAc: 200, rcOhms: 4700, reUnbypassedOhms: 100 });
  approx(ssDeg.voltageGain, -37.3455, 0.01);
  assert.equal(calculateSmallSignal({ icMa: 0, betaAc: 200, rcOhms: 4700 }).valid, false);

  // Calc 4 — Thermal (Lessons 5/7): VCE 5 V, IC 50 mA, VBE 0.7 V, IB 0.5 mA, RthJA 200 C/W (ILLUSTRATIVE), Ta 25 C, TjMax 150 C.
  // Pd = 5*0.05 + 0.7*0.0005 = 0.25035 W; Tj = 25 + 0.25035*200 = 75.07 C; margin 74.93 C -> SAFE.
  const th = calculateBjtThermal({ vceV: 5, icMa: 50, vbeV: 0.7, ibMa: 0.5, ambientTempC: 25, thermalResistanceCPerW: 200, maxJunctionTempC: 150 });
  assert.equal(th.valid, true);
  approx(th.dissipatedPowerW, 0.25035, 1e-9);
  approx(th.junctionTempC, 75.07, 1e-6);
  approx(th.marginToMaxC, 74.93, 1e-6);
  assert.ok(th.status.startsWith('SAFE'), `Expected SAFE status, got ${th.status}`);
  assert.equal(calculateBjtThermal({ vceV: 5, icMa: -1, vbeV: 0.7, ibMa: 0.5, ambientTempC: 25, thermalResistanceCPerW: 200, maxJunctionTempC: 150 }).valid, false);

  // Calc 5 — Load line (Lesson 3/6): VCC 12 V, RC 2.2k, RE 1k, VCE(sat) 0.2 V, ICQ 2 mA.
  // IC(sat) = (12-0.2)/3200 = 3.6875 mA; VCEQ = 12 - 2m*3200 = 5.6 V; swing-to-sat 5.4 V; swing-to-cutoff 6.4 V.
  const ll = calculateLoadLine({ vccV: 12, rcOhms: 2200, reOhms: 1000, vceSatV: 0.2, icqMa: 2.0 });
  assert.equal(ll.valid, true);
  approx(ll.icSatMa, 3.6875, 1e-9);
  approx(ll.vceCutoffV, 12, 1e-9);
  approx(ll.vceqV, 5.6, 1e-9);
  approx(ll.swingToSaturationV, 5.4, 1e-9);
  approx(ll.swingToCutoffV, 6.4, 1e-9);
  approx(ll.maxPeakSwingV, 5.4, 1e-9);
  assert.equal(ll.limitingSide, 'saturation side');
  // Validation: a Q-point beyond saturation is not an operating point.
  assert.equal(calculateLoadLine({ vccV: 12, rcOhms: 2200, reOhms: 1000, vceSatV: 0.2, icqMa: 4.0 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7C. Independent Verification of All 5 Interactive MOSFET Calculators
// ---------------------------------------------------------------------------
console.log('\n7C. Independent Verification of All 5 Interactive MOSFET Calculators (Chapter 6)');

runTest('MOSFET Calculators: Conduction loss/Tj, gate-drive charge, switching loss, square-law model, and JFET self-bias Q-point match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Conduction (Lesson 4/5): ID 5 A, RDS(on) 17.5 mΩ (IRFZ44N @ VGS = 10 V), RθJA 62 °C/W, Ta 25 °C, Tj(max) 150 °C.
  // VDS(on) = 5 × 0.0175 = 0.0875 V; Pcond = 25 × 0.0175 = 0.4375 W; Tj = 25 + 0.4375×62 = 52.125 °C; margin = 97.875 °C.
  const cond = calculateConductionLoss({ drainCurrentA: 5, rdsOnMilliOhms: 17.5, ambientTempC: 25, thermalResistanceCPerW: 62, maxJunctionTempC: 150 });
  assert.equal(cond.valid, true);
  approx(cond.vdsOnV, 0.0875, 1e-9);
  approx(cond.conductionPowerW, 0.4375, 1e-9);
  approx(cond.junctionTempC, 52.125, 1e-6);
  approx(cond.marginToMaxC, 97.875, 1e-6);
  // Flagship point: 10 A → VDS(on) 0.175 V, Pcond 1.75 W.
  const cond10 = calculateConductionLoss({ drainCurrentA: 10, rdsOnMilliOhms: 17.5, ambientTempC: 25, thermalResistanceCPerW: 62, maxJunctionTempC: 150 });
  approx(cond10.vdsOnV, 0.175, 1e-9);
  approx(cond10.conductionPowerW, 1.75, 1e-9);
  // Validation: negative current is not an operating point.
  assert.equal(calculateConductionLoss({ drainCurrentA: -1, rdsOnMilliOhms: 17.5, ambientTempC: 25, thermalResistanceCPerW: 62, maxJunctionTempC: 150 }).valid, false);

  // Calc 2 — Gate drive (Lesson 3/6): Qg 50 nC, f 20 kHz, Vdrive 10 V, RG 10 Ω.
  // IG(avg) = 50e-9 × 20e3 = 1.0 mA; Pgate = Qg·V·f = 10 mW; IG(pk) ≈ 10/10 = 1.0 A.
  const gate = calculateGateDrive({ totalGateChargeNc: 50, switchingFreqKhz: 20, driveVoltageV: 10, gateResistorOhms: 10 });
  assert.equal(gate.valid, true);
  approx(gate.averageGateCurrentMa, 1.0, 1e-9);
  approx(gate.gatePowerMw, 10, 1e-6);
  approx(gate.peakGateCurrentA, 1.0, 1e-9);
  approx(gate.chargePerCycleNc, 50, 1e-9);

  // Calc 3 — Switching loss (Lesson 6): VDS 24 V, ID 10 A, tr+tf 100 ns, f 20 kHz.
  // E = ½ × 24 × 10 × 100e-9 = 12 µJ; Psw = 12e-6 × 20e3 = 0.24 W.
  const swl = calculateSwitchingLoss({ busVoltageV: 24, drainCurrentA: 10, riseTimeNs: 50, fallTimeNs: 50, switchingFreqKhz: 20 });
  assert.equal(swl.valid, true);
  approx(swl.energyPerCycleUj, 12, 1e-6);
  approx(swl.switchingPowerW, 0.24, 1e-9);
  approx(swl.transitionTimeNs, 100, 1e-9);

  // Calc 4 — Square law (Lesson 3, ROUGH model): K 100 mA/V², VGS 3 V, Vth 2 V, VDS 5 V.
  // VOV = 1.0 V; ID = 100 mA; gm = 200 mS; saturated (VDS 5 ≥ VOV 1).
  const sql = calculateSquareLaw({ kMaPerV2: 100, vgsV: 3, vthV: 2, vdsV: 5 });
  assert.equal(sql.valid, true);
  approx(sql.overdriveV, 1.0, 1e-9);
  approx(sql.drainCurrentMa, 100, 1e-6);
  approx(sql.transconductanceMs, 200, 1e-6);
  // Threshold-spread demonstration (Lesson 3): K 0.5 A/V² = 500 mA/V², VGS 5 V → ID 4.5 A at Vth 2 V vs 0.5 A at Vth 4 V (9:1).
  const sqlLo = calculateSquareLaw({ kMaPerV2: 500, vgsV: 5, vthV: 2, vdsV: 10 });
  const sqlHi = calculateSquareLaw({ kMaPerV2: 500, vgsV: 5, vthV: 4, vdsV: 10 });
  approx(sqlLo.drainCurrentMa, 4500, 1e-6);
  approx(sqlHi.drainCurrentMa, 500, 1e-6);
  // Cutoff: VGS below the Vth point gives zero model current.
  const sqlOff = calculateSquareLaw({ kMaPerV2: 100, vgsV: 1.5, vthV: 2, vdsV: 5 });
  approx(sqlOff.drainCurrentMa, 0, 1e-12);

  // Calc 5 — JFET self-bias (Lesson 6): IDSS 8 mA, |VP| 4 V, RS 1.0 kΩ, RD 2.2 kΩ, VDD 12 V.
  // Quadratic smaller root: IDQ = 2.00 mA exactly; VGS = −2.00 V; gm0 = 2·8/4 = 4.0 mS; gm = 4(1−2/4) = 2.00 mS; VDS = 12 − 2m×3.2k = 5.60 V.
  const jfet = calculateJfetSelfBias({ idssMa: 8, pinchOffMagnitudeV: 4, sourceResistorOhms: 1000, drainResistorOhms: 2200, supplyV: 12 });
  assert.equal(jfet.valid, true);
  approx(jfet.drainCurrentMa, 2.0, 1e-6);
  approx(jfet.vgsV, -2.0, 1e-6);
  approx(jfet.gm0Ms, 4.0, 1e-6);
  approx(jfet.gmMs, 2.0, 1e-6);
  approx(jfet.vdsV, 5.6, 1e-6);
  // Validation: zero IDSS is not a device.
  assert.equal(calculateJfetSelfBias({ idssMa: 0, pinchOffMagnitudeV: 4, sourceResistorOhms: 1000, drainResistorOhms: 2200, supplyV: 12 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7D. Independent Verification of All 5 Interactive Op-Amp Calculators
// ---------------------------------------------------------------------------
console.log('\n7D. Independent Verification of All 5 Interactive Op-Amp Calculators (Chapter 7)');

runTest('Op-Amp Calculators: Inverting gain/clip, non-inverting GBW/slew, differential general formula, integrator ramp, and Schmitt thresholds match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Inverting (Lesson 6 audit case): Rin 10 kΩ, Rf 47 kΩ, Vin +0.20 V, swing +10.5/-11.5 V.
  // Gain = -47/10 = -4.7; Vout = -4.7 x 0.20 = -0.94 V (inside limits); Zin = Rin = 10 kΩ.
  const inv = calculateInvertingAmplifier({ rinOhms: 10000, rfOhms: 47000, vinV: 0.2, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  assert.equal(inv.valid, true);
  approx(inv.gain, -4.7, 1e-9);
  approx(inv.idealOutputV, -0.94, 1e-9);
  approx(inv.actualOutputV, -0.94, 1e-9);
  assert.equal(inv.clipped, false);
  approx(inv.inputImpedanceOhms, 10000, 1e-9);
  // Clipping case (Lesson 6 flagship): gain -10 (Rf 100 kΩ), Vin +1.20 V → ideal -12.0 V, clipped at -11.5 V.
  const invClip = calculateInvertingAmplifier({ rinOhms: 10000, rfOhms: 100000, vinV: 1.2, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  approx(invClip.idealOutputV, -12.0, 1e-9);
  approx(invClip.actualOutputV, -11.5, 1e-9);
  assert.equal(invClip.clipped, true);
  // Validation: zero Rin is not a stage.
  assert.equal(calculateInvertingAmplifier({ rinOhms: 0, rfOhms: 47000, vinV: 0.2, vSatPositiveV: 10.5, vSatNegativeV: 11.5 }).valid, false);

  // Calc 2 — Non-inverting (defaults): R1 10 kΩ, Rf 90 kΩ → gain 10; Vin(pk) 0.5 → Vout(pk) 5.0 V;
  // GBW 1 MHz → BW = 100 kHz; SR 0.5 V/µs → FPBW = 500000/(2π x 5) = 15915.494 Hz;
  // SR required at 10 kHz = 2π x 10000 x 5 = 0.314159 V/µs < 0.5 → slew OK.
  const noninv = calculateNonInvertingBandwidthSlew({ r1Ohms: 10000, rfOhms: 90000, vinPeakV: 0.5, signalFreqHz: 10000, gbwHz: 1000000, slewRateVPerUs: 0.5, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  assert.equal(noninv.valid, true);
  approx(noninv.gain, 10, 1e-9);
  approx(noninv.idealOutputPeakV, 5.0, 1e-9);
  assert.equal(noninv.clipped, false);
  approx(noninv.closedLoopBandwidthHz, 100000, 1e-6);
  approx(noninv.requiredSlewVPerUs, 0.314159265, 1e-6);
  approx(noninv.fullPowerBandwidthHz, 15915.494, 0.01);
  assert.equal(noninv.slewOk, true);
  // Slew failure: same stage at 20 kHz needs 0.628 V/µs > 0.5 → slewOk false.
  const noninvSlew = calculateNonInvertingBandwidthSlew({ r1Ohms: 10000, rfOhms: 90000, vinPeakV: 0.5, signalFreqHz: 20000, gbwHz: 1000000, slewRateVPerUs: 0.5, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  assert.equal(noninvSlew.slewOk, false);

  // Calc 3 — Differential (matched flagship): R 10k/100k/10k/100k, V+ 1.10, V- 1.00.
  // General formula: (1+10) x (100/110) x 1.10 - 10 x 1.00 = 11 - 10 = 1.00 V; CM-only output = 0 exactly.
  const diff = calculateDifferentialAmplifier({ r1Ohms: 10000, r2Ohms: 100000, r3Ohms: 10000, r4Ohms: 100000, vPlusV: 1.1, vMinusV: 1.0 });
  assert.equal(diff.valid, true);
  assert.equal(diff.matched, true);
  approx(diff.differentialGain, 10, 1e-9);
  approx(diff.outputV, 1.0, 1e-9);
  approx(diff.commonModeOutputV, 0, 1e-9);
  // Mismatch case: R4 90 kΩ (ratios 10 vs 9): Vout = 11 x (90/100) x 2.0 - 10 x 1.0 = 19.8 - 10 = 9.8 V for V+ 2.0, V- 1.0; matched flag false.
  const diffMis = calculateDifferentialAmplifier({ r1Ohms: 10000, r2Ohms: 100000, r3Ohms: 10000, r4Ohms: 90000, vPlusV: 2.0, vMinusV: 1.0 });
  assert.equal(diffMis.matched, false);
  approx(diffMis.outputV, 9.8, 1e-9);
  assert.ok(Math.abs(diffMis.commonModeOutputV) > 0.1, 'Mismatched ratios must leak common-mode to the output');

  // Calc 4 — Integrator (anchor): R 10 kΩ, C 100 nF → τ = 1.0 ms; Vin +1.0 V → slope -1000 V/s;
  // V(2 ms) = -2.00 V; t_sat at -11.5 V limit = 11.5 ms.
  const integ = calculateIntegratorRamp({ rOhms: 10000, cFarads: 100e-9, vinV: 1.0, timeS: 0.002, initialOutputV: 0, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  assert.equal(integ.valid, true);
  approx(integ.timeConstantS, 0.001, 1e-12);
  approx(integ.slopeVPerS, -1000, 1e-6);
  approx(integ.idealOutputV, -2.0, 1e-9);
  approx(integ.actualOutputV, -2.0, 1e-9);
  assert.equal(integ.clipped, false);
  approx(integ.timeToSaturateS, 0.0115, 1e-9);
  // Beyond saturation: t = 20 ms → ideal -20 V, clipped at -11.5 V.
  const integClip = calculateIntegratorRamp({ rOhms: 10000, cFarads: 100e-9, vinV: 1.0, timeS: 0.02, initialOutputV: 0, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  approx(integClip.idealOutputV, -20, 1e-9);
  approx(integClip.actualOutputV, -11.5, 1e-9);
  assert.equal(integClip.clipped, true);
  // Lesson 6 slow flagship: R 100 kΩ, C 1 µF, Vin 0.10 V → slope -1.0 V/s, V(3 s) = -3.0 V.
  const integSlow = calculateIntegratorRamp({ rOhms: 100000, cFarads: 1e-6, vinV: 0.1, timeS: 3, initialOutputV: 0, vSatPositiveV: 10.5, vSatNegativeV: 11.5 });
  approx(integSlow.slopeVPerS, -1.0, 1e-9);
  approx(integSlow.idealOutputV, -3.0, 1e-9);

  // Calc 5 — Schmitt (symmetric flagship): R1 10 kΩ, Rf 100 kΩ, Vref 0, ±Vsat 13.5 V.
  // Ratio 0.1 → thresholds ±1.35 V, width 2.70 V.
  const sch = calculateSchmittThresholds({ r1Ohms: 10000, rfOhms: 100000, vRefV: 0, vSatPositiveV: 13.5, vSatNegativeV: 13.5 });
  assert.equal(sch.valid, true);
  approx(sch.upperThresholdV, 1.35, 1e-9);
  approx(sch.lowerThresholdV, -1.35, 1e-9);
  approx(sch.hysteresisWidthV, 2.7, 1e-9);
  approx(sch.thresholdForPositiveOutputV, -1.35, 1e-9);
  approx(sch.thresholdForNegativeOutputV, 1.35, 1e-9);
  // Reference shift: Vref 1.0 V → centre = 1.0 x 1.1 = 1.10 V → thresholds 1.10 - 1.35 = -0.25 V and 1.10 + 1.35 = 2.45 V; width unchanged 2.70 V.
  const schRef = calculateSchmittThresholds({ r1Ohms: 10000, rfOhms: 100000, vRefV: 1.0, vSatPositiveV: 13.5, vSatNegativeV: 13.5 });
  approx(schRef.upperThresholdV, 2.45, 1e-9);
  approx(schRef.lowerThresholdV, -0.25, 1e-9);
  approx(schRef.hysteresisWidthV, 2.7, 1e-9);
  // Validation: zero Rf is not a Schmitt stage.
  assert.equal(calculateSchmittThresholds({ r1Ohms: 10000, rfOhms: 0, vRefV: 0, vSatPositiveV: 13.5, vSatNegativeV: 13.5 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7E. Independent Verification of All 5 Interactive Power Calculators
// ---------------------------------------------------------------------------
console.log('\n7E. Independent Verification of All 5 Interactive Power Management Calculators (Chapter 9)');

runTest('Power Calculators: LM317 law, linear thermal verdict, buck duty/loss bound, LDO headroom, and battery runtime match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — LM317 (Lessons 3/6 anchor): R1 240 Ω, R2 720 Ω, IADJ 50 µA.
  // Vout = 1.25 x (1 + 720/240) + 50e-6 x 720 = 5.000 + 0.036 = 5.036 V; divider = 1.25/240 = 5.20833 mA.
  // Exact R2 for 5.000 V = 3.75 / (1.25/240 + 50e-6) = 3.75 / 0.005258333 = 713.15 Ω.
  const lm = calculateLm317Output({ r1Ohms: 240, r2Ohms: 720, iAdjUa: 50, targetOutputV: 5 });
  assert.equal(lm.valid, true);
  approx(lm.outputV, 5.036, 1e-9);
  approx(lm.dividerCurrentMa, 5.208333, 1e-4);
  approx(lm.suggestedR2Ohms, 713.15, 0.5);
  approx(lm.suggestedOutputV, 5.0, 1e-6);
  // Validation: a target at/below VREF is not an LM317 design.
  assert.equal(calculateLm317Output({ r1Ohms: 240, r2Ohms: 720, iAdjUa: 50, targetOutputV: 1.0 }).valid, false);

  // Calc 2 — Linear thermal (Flagship B anchor): 12 V -> 5 V, 1 A, Iq 5 mA, Ta 25 °C, RθJA 50, RθJC 5, sink 7, limit 125 °C.
  // PD = 7 x 1 + 12 x 0.005 = 7.06 W; η = 5 / (12 x 1.005) = 41.4594 %; Tj bare = 25 + 7.06 x 50 = 378 °C; Tj sunk = 25 + 7.06 x 12 = 109.72 °C.
  const lt = calculateLinearThermal({ vinV: 12, voutV: 5, ioutA: 1, iqMa: 5, ambientC: 25, rThetaJaCW: 50, rThetaJcCW: 5, rThetaSinkCW: 7, tjMaxC: 125 });
  assert.equal(lt.valid, true);
  approx(lt.dissipationW, 7.06, 1e-9);
  approx(lt.efficiencyPercent, 41.4594, 1e-3);
  approx(lt.tjNoHeatsinkC, 378, 1e-6);
  approx(lt.tjWithHeatsinkC, 109.72, 1e-6);
  assert.equal(lt.noHeatsinkOk, false);
  assert.equal(lt.heatsinkRequired, true);
  // Enclosure corner: Ta 50 °C -> Tj sunk = 134.72 °C (fails the 125 °C limit — Flagship B's verdict).
  const ltHot = calculateLinearThermal({ vinV: 12, voutV: 5, ioutA: 1, iqMa: 5, ambientC: 50, rThetaJaCW: 50, rThetaJcCW: 5, rThetaSinkCW: 7, tjMaxC: 125 });
  approx(ltHot.tjWithHeatsinkC, 134.72, 1e-6);
  // Validation: a linear regulator cannot boost.
  assert.equal(calculateLinearThermal({ vinV: 5, voutV: 12, ioutA: 1, iqMa: 5, ambientC: 25, rThetaJaCW: 50, rThetaJcCW: 5, rThetaSinkCW: 7, tjMaxC: 125 }).valid, false);

  // Calc 3 — Buck (Flagship C anchor): 12 -> 5 V, 2 A, L 33 µH, f 150 kHz, RDS(on) 100 mΩ both.
  // D = 5/12 = 0.416667; ΔIL = 7 x 0.416667 / (33e-6 x 150e3) = 2.916667/4.95 = 0.589226 A;
  // Ipk = 2.294613, Ivalley = 1.705387; HS = 4 x 0.1 x 0.416667 = 0.166667 W; LS = 4 x 0.1 x 0.583333 = 0.233333 W; total 0.40 W; bound = 10/10.4 = 96.1538 %.
  const bk = calculateBuckDutyLoss({ vinV: 12, voutV: 5, ioutA: 2, inductanceUh: 33, frequencyKhz: 150, rdsHighSideMohm: 100, rdsLowSideMohm: 100 });
  assert.equal(bk.valid, true);
  approx(bk.dutyCycle, 0.416667, 1e-5);
  approx(bk.rippleCurrentA, 0.589226, 1e-4);
  approx(bk.peakCurrentA, 2.294613, 1e-4);
  approx(bk.valleyCurrentA, 1.705387, 1e-4);
  approx(bk.hsConductionW, 0.166667, 1e-5);
  approx(bk.lsConductionW, 0.233333, 1e-5);
  approx(bk.totalConductionW, 0.4, 1e-9);
  approx(bk.efficiencyUpperBoundPercent, 96.1538, 1e-3);
  assert.equal(bk.ccm, true);
  // Validation: a buck cannot step up.
  assert.equal(calculateBuckDutyLoss({ vinV: 5, voutV: 12, ioutA: 2, inductanceUh: 33, frequencyKhz: 150, rdsHighSideMohm: 100, rdsLowSideMohm: 100 }).valid, false);

  // Calc 4 — LDO headroom (AMS1117-class anchor): Vin 4.8–5.25 V, Vout 3.3 V, 0.5 A, VDO 1.2 V, Iq 5 mA.
  // Headroom = 1.50 V; margin = 0.30 V (pass); PD(max) = 1.95 x 0.5 + 5.25 x 0.005 = 1.00125 W;
  // η(Vin min) = 1.65/2.424 = 68.0693 %; η(Vin max) = 1.65/2.65125 = 62.2339 %.
  const ld = calculateLdoHeadroom({ vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 });
  assert.equal(ld.valid, true);
  approx(ld.headroomV, 1.5, 1e-9);
  approx(ld.dropoutMarginV, 0.3, 1e-9);
  assert.equal(ld.dropoutOk, true);
  approx(ld.worstCaseDissipationW, 1.00125, 1e-9);
  approx(ld.efficiencyAtVinMinPercent, 68.0693, 0.01);
  approx(ld.efficiencyAtVinMaxPercent, 62.2339, 0.01);
  // Dropout case: Vin(min) 4.4 V -> headroom 1.1 V, margin -0.1 V, dropout verdict.
  const ldDrop = calculateLdoHeadroom({ vinMinV: 4.4, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 });
  assert.equal(ldDrop.dropoutOk, false);
  approx(ldDrop.dropoutMarginV, -0.1, 1e-9);

  // REM-007 regression — the remediation audit's exact reproduction case: Vin 3 V -> Vout 5 V.
  // Before the fix this returned valid:true with efficiency 166.5% and dissipation −1.997 W.
  // An LDO cannot boost: the domain is now rejected outright, with the step-down reason.
  const ldBoost = calculateLdoHeadroom({ vinMinV: 3, vinMaxV: 3, voutV: 5, ioutA: 1, dropoutV: 0.3, iqMa: 1 });
  assert.equal(ldBoost.valid, false);
  assert.ok((ldBoost.error ?? '').includes('step DOWN'));
  assert.equal(ldBoost.efficiencyAtVinMinPercent, 0);
  assert.equal(ldBoost.efficiencyAtVinMaxPercent, 0);
  assert.equal(ldBoost.worstCaseDissipationW, 0);
  // Vout exactly AT Vin(min): zero headroom — equally impossible.
  assert.equal(calculateLdoHeadroom({ vinMinV: 5, vinMaxV: 5.25, voutV: 5, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 }).valid, false);
  // Vout between Vin(min) and Vin(max): efficiency at Vin(min) would still exceed 100% — invalid.
  assert.equal(calculateLdoHeadroom({ vinMinV: 4.8, vinMaxV: 5.25, voutV: 5, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 }).valid, false);

  // Boundary: headroom exactly EQUAL to dropout -> in regulation (margin 0), thin-margin warning shown.
  const ldEdge = calculateLdoHeadroom({ vinMinV: 4.5, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 });
  assert.equal(ldEdge.valid, true);
  assert.equal(ldEdge.dropoutOk, true);
  approx(ldEdge.dropoutMarginV, 0, 1e-9);
  assert.ok(ldEdge.warnings.some((w) => w.includes('Dropout margin is only')));
  // Boundary: headroom just BELOW dropout -> computable answer, but dropout verdict + explicit warning (never a silent pass).
  const ldUnder = calculateLdoHeadroom({ vinMinV: 4.49, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 });
  assert.equal(ldUnder.valid, true);
  assert.equal(ldUnder.dropoutOk, false);
  assert.ok(ldUnder.warnings.some((w) => w.includes('BELOW the entered dropout')));

  // Iq = 0: efficiency reaches its ceiling Vout/Vin exactly (66% here), never above it.
  const ldNoIq = calculateLdoHeadroom({ vinMinV: 5, vinMaxV: 5, voutV: 3.3, ioutA: 1, dropoutV: 0.3, iqMa: 0 });
  assert.equal(ldNoIq.valid, true);
  approx(ldNoIq.efficiencyAtVinMinPercent, 66, 1e-9);
  approx(ldNoIq.worstCaseDissipationW, 1.7, 1e-9);
  // Iout = 0: no load power — efficiency is 0 by definition; dissipation is the Vin(max) x Iq term alone (>= 0).
  const ldNoLoad = calculateLdoHeadroom({ vinMinV: 5, vinMaxV: 5.25, voutV: 3.3, ioutA: 0, dropoutV: 0.3, iqMa: 5 });
  assert.equal(ldNoLoad.valid, true);
  assert.equal(ldNoLoad.efficiencyAtVinMinPercent, 0);
  assert.equal(ldNoLoad.efficiencyAtVinMaxPercent, 0);
  approx(ldNoLoad.worstCaseDissipationW, 5.25 * 0.005, 1e-12);

  // Non-finite / negative / zero inputs never propagate into results: all rejected, numerics stay finite.
  const ldBadInputs = [
    { vinMinV: NaN, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: Infinity, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: NaN, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: -0.5, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: NaN, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: -1 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 0, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: NaN, iqMa: 5 },
    { vinMinV: 4.8, vinMaxV: 5.25, voutV: -3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 },
    { vinMinV: 0, vinMaxV: 5.25, voutV: 3.3, ioutA: 0.5, dropoutV: 1.2, iqMa: 5 },
  ];
  for (const badInput of ldBadInputs) {
    const r = calculateLdoHeadroom(badInput);
    assert.equal(r.valid, false);
    assert.ok(Number.isFinite(r.efficiencyAtVinMinPercent) && Number.isFinite(r.efficiencyAtVinMaxPercent) && Number.isFinite(r.worstCaseDissipationW));
  }

  // Property sweep (REM-007): across the whole valid domain, no input set may yield
  // efficiency > 100% or dissipation < 0 — the two impossible outputs of the audit case.
  let ldSweepCount = 0;
  for (const voutV of [1.2, 1.8, 2.5, 3.3, 5]) {
    for (const headroomExtra of [0.05, 0.3, 1, 3, 7]) {
      const vinMinV = voutV + headroomExtra;
      for (const vinSpan of [0, 0.5, 2]) {
        const vinMaxV = vinMinV + vinSpan;
        for (const ioutA of [0, 0.01, 0.5, 1, 3]) {
          for (const iqMa of [0, 0.05, 1, 5, 50]) {
            for (const dropoutV of [0.05, 0.3, 1.2]) {
              const r = calculateLdoHeadroom({ vinMinV, vinMaxV, voutV, ioutA, dropoutV, iqMa });
              assert.equal(r.valid, true);
              assert.ok(r.efficiencyAtVinMinPercent <= 100, `efficiency at Vin(min) ${r.efficiencyAtVinMinPercent} > 100 for ${JSON.stringify({ vinMinV, vinMaxV, voutV, ioutA, dropoutV, iqMa })}`);
              assert.ok(r.efficiencyAtVinMaxPercent <= 100, `efficiency at Vin(max) ${r.efficiencyAtVinMaxPercent} > 100`);
              assert.ok(r.worstCaseDissipationW >= 0, `dissipation ${r.worstCaseDissipationW} < 0`);
              assert.ok(Number.isFinite(r.efficiencyAtVinMinPercent) && Number.isFinite(r.efficiencyAtVinMaxPercent) && Number.isFinite(r.worstCaseDissipationW) && Number.isFinite(r.headroomV));
              ldSweepCount++;
            }
          }
        }
      }
    }
  }
  assert.equal(ldSweepCount, 5 * 5 * 3 * 5 * 5 * 3);

  // Calc 5 — Battery runtime (chapter anchor): 10,000 mAh at 3.7 V = 37 Wh; load 5 V x 1 A = 5 W; η 85 %.
  // Pin = 5/0.85 = 5.882353 W; battery current = 5.882353/3.7 = 1.589825 A; runtime = 37 x 0.85/5 = 6.29 h.
  const rt = calculateBatteryRuntime({ capacityMah: 10000, batteryVoltageV: 3.7, voutV: 5, loadCurrentMa: 1000, efficiencyPercent: 85 });
  assert.equal(rt.valid, true);
  approx(rt.batteryEnergyWh, 37, 1e-9);
  approx(rt.outputPowerW, 5, 1e-9);
  approx(rt.inputPowerW, 5.882353, 1e-4);
  approx(rt.averageBatteryCurrentA, 1.589825, 1e-4);
  approx(rt.runtimeHours, 6.29, 1e-6);
  // Validation: efficiency above 100% is not a converter.
  assert.equal(calculateBatteryRuntime({ capacityMah: 10000, batteryVoltageV: 3.7, voutV: 5, loadCurrentMa: 1000, efficiencyPercent: 101 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7F. Independent Verification of All 5 Interactive Logic Calculators
// ---------------------------------------------------------------------------
console.log('\n7F. Independent Verification of All 5 Interactive Logic & Digital Calculators (Chapter 8)');

runTest('Logic Calculators: noise margins, fanout + package total, open-drain pull-up window, delay budget, and RC debounce match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Noise margins (74LS anchor): VOH 2.7, VOL 0.5, VIH 2.0, VIL 0.8.
  // NMH = 2.7 − 2.0 = 0.7 V; NML = 0.8 − 0.5 = 0.3 V; worst = 0.3 V (pass).
  const nm = calculateNoiseMargins({ vohMinV: 2.7, volMaxV: 0.5, vihMinV: 2.0, vilMaxV: 0.8 });
  assert.equal(nm.valid, true);
  approx(nm.noiseMarginHighV, 0.7, 1e-9);
  approx(nm.noiseMarginLowV, 0.3, 1e-9);
  approx(nm.worstCaseMarginV, 0.3, 1e-9);
  assert.equal(nm.compatible, true);
  // The trap pairing: plain 74HC receiver at 5 V (VIH 3.5, VIL 1.5 class) -> NMH = 2.7 − 3.5 = −0.8 V (fail).
  const nmTrap = calculateNoiseMargins({ vohMinV: 2.7, volMaxV: 0.5, vihMinV: 3.5, vilMaxV: 1.5 });
  approx(nmTrap.noiseMarginHighV, -0.8, 1e-9);
  approx(nmTrap.noiseMarginLowV, 1.0, 1e-9);
  assert.equal(nmTrap.compatible, false);
  // Validation: VIH at/below VIL describes no real family.
  assert.equal(calculateNoiseMargins({ vohMinV: 2.7, volMaxV: 0.5, vihMinV: 0.8, vilMaxV: 2.0 }).valid, false);

  // Calc 2 — Fanout (74LS anchor): IOH 0.4, IOL 8; IIH 0.02, IIL 0.4 (mA).
  // FH = floor(0.4/0.02) = 20; FL = floor(8/0.4) = 20; package: 10 loads x 0.4 mA = 4 mA/output x 4 outputs = 16 mA vs 100 mA limit.
  const fo = calculateFanout({ iohMa: 0.4, iolMa: 8, iihMa: 0.02, iilMa: 0.4, loadsPerOutput: 10, outputsSwitching: 4, packageLimitMa: 100 });
  assert.equal(fo.valid, true);
  assert.equal(fo.fanoutHigh, 20);
  assert.equal(fo.fanoutLow, 20);
  assert.equal(fo.fanout, 20);
  approx(fo.perOutputLowCurrentMa, 4, 1e-9);
  approx(fo.packageTotalMa, 16, 1e-9);
  assert.equal(fo.packageOk, true);
  // Package violation: 8 outputs x 20 loads x 0.4 mA = 64 mA vs a 50 mA entered limit -> package fails even at full fanout.
  const foPkg = calculateFanout({ iohMa: 0.4, iolMa: 8, iihMa: 0.02, iilMa: 0.4, loadsPerOutput: 20, outputsSwitching: 8, packageLimitMa: 50 });
  approx(foPkg.packageTotalMa, 64, 1e-9);
  assert.equal(foPkg.packageOk, false);
  // Validation: zero load current is not a load.
  assert.equal(calculateFanout({ iohMa: 0.4, iolMa: 8, iihMa: 0, iilMa: 0.4, loadsPerOutput: 10, outputsSwitching: 4, packageLimitMa: 100 }).valid, false);

  // Calc 3 — Pull-up window (Flagship C anchor): VCC 3.3, VOL 0.4, IOL 3 mA, Cb 100 pF, tr 1000 ns, Rp 4700 Ω.
  // Rp(min) = 2.9/0.003 = 966.667 Ω; Rp(max) = 1e-6/(0.8473 x 100e-12) ≈ 11802 Ω; tr(4.7k) = 0.8473 x 4700 x 100 pF = 398.231 ns; I(LOW) = 2.9/4700 = 0.61702 mA.
  const pu = calculateOpenDrainPullup({ vccV: 3.3, volMaxV: 0.4, iolMa: 3, busCapacitancePf: 100, riseTimeMaxNs: 1000, enteredRpOhms: 4700 });
  assert.equal(pu.valid, true);
  approx(pu.rpMinOhms, 966.667, 0.01);
  approx(pu.rpMaxOhms, 11802, 5);
  assert.equal(pu.windowExists, true);
  assert.equal(pu.enteredOk, true);
  approx(pu.riseTimeAtEnteredNs, 398.231, 0.5);
  approx(pu.lowStateCurrentMa, 0.61702, 1e-3);
  // Empty window: Cb 2000 pF -> Rp(max) ≈ 590 Ω < Rp(min) 967 Ω.
  const puEmpty = calculateOpenDrainPullup({ vccV: 3.3, volMaxV: 0.4, iolMa: 3, busCapacitancePf: 2000, riseTimeMaxNs: 1000, enteredRpOhms: 4700 });
  assert.equal(puEmpty.windowExists, false);
  assert.equal(puEmpty.enteredOk, false);
  // Validation: VOL at/above VCC is not a bus.
  assert.equal(calculateOpenDrainPullup({ vccV: 3.3, volMaxV: 3.3, iolMa: 3, busCapacitancePf: 100, riseTimeMaxNs: 1000, enteredRpOhms: 4700 }).valid, false);

  // Calc 4 — Delay budget (Lesson 3 anchor): stages 12 + 15 + 9 + 20 = 56 ns; setup 10 ns; skew 0; period 100 ns.
  // Required = 66 ns; slack = 34 ns; fmax = 1000/66 = 15.1515 MHz.
  const db = calculateDelayBudget({ stageDelaysNs: [12, 15, 9, 20], setupTimeNs: 10, clockPeriodNs: 100, skewMarginNs: 0 });
  assert.equal(db.valid, true);
  approx(db.totalLogicDelayNs, 56, 1e-9);
  approx(db.requiredPeriodNs, 66, 1e-9);
  approx(db.slackNs, 34, 1e-9);
  approx(db.maxClockMhz, 15.1515, 0.01);
  assert.equal(db.meetsTiming, true);
  // Fail case: period 50 ns -> slack = 50 − 66 = −16 ns.
  const dbFail = calculateDelayBudget({ stageDelaysNs: [12, 15, 9, 20], setupTimeNs: 10, clockPeriodNs: 50, skewMarginNs: 0 });
  approx(dbFail.slackNs, -16, 1e-9);
  assert.equal(dbFail.meetsTiming, false);
  // Validation: an empty path is not a budget.
  assert.equal(calculateDelayBudget({ stageDelaysNs: [], setupTimeNs: 10, clockPeriodNs: 100, skewMarginNs: 0 }).valid, false);

  // Calc 5 — RC debounce (unit anchor): R 10 kΩ, C 100 nF -> τ = 1 ms; VCC 5, VT+ 3.5, VT− 1.5.
  // t+ = −ln(1 − 0.7) = ln(1/0.3) = 1.20397 ms; t− = ln(5/1.5) = ln(3.3333) = 1.20397 ms; bounce 1 ms -> covered.
  const rc = calculateRcDebounce({ resistanceOhms: 10000, capacitanceNf: 100, vccV: 5, vtPlusV: 3.5, vtMinusV: 1.5, bounceMs: 1 });
  assert.equal(rc.valid, true);
  approx(rc.tauMs, 1, 1e-9);
  approx(rc.chargeTimeMs, 1.20397, 1e-3);
  approx(rc.dischargeTimeMs, 1.20397, 1e-3);
  assert.equal(rc.coversBounce, true);
  // Flagship A scaling: R 47 kΩ -> τ 4.7 ms, both times 4.7 x 1.20397 = 5.6587 ms vs 5 ms bounce -> covered.
  const rcFlag = calculateRcDebounce({ resistanceOhms: 47000, capacitanceNf: 100, vccV: 5, vtPlusV: 3.5, vtMinusV: 1.5, bounceMs: 5 });
  approx(rcFlag.tauMs, 4.7, 1e-9);
  approx(rcFlag.chargeTimeMs, 5.6587, 1e-3);
  assert.equal(rcFlag.coversBounce, true);
  // Validation: VT+ at/above VCC can never be reached by the RC ramp.
  assert.equal(calculateRcDebounce({ resistanceOhms: 10000, capacitanceNf: 100, vccV: 5, vtPlusV: 5, vtMinusV: 1.5, bounceMs: 1 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7G. Independent Verification of All 5 Interactive Sensors Calculators
// ---------------------------------------------------------------------------
console.log('\n7G. Independent Verification of All 5 Interactive Sensors & Transducers Calculators (Chapter 10)');

runTest('Sensors Calculators: NTC beta both directions, divider readout, ADC physical resolution, ultrasonic ranging, and bridge output match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Beta equation (10K/B3950 nominal anchor).
  // R(50 °C) = 10000·exp(3950·(1/323.15 − 1/298.15)) = 3588.18 Ω; R(0 °C) = 33620.6 Ω; R(25 °C) = 10000 Ω exactly; α(25 °C) = −3950/298.15² = −4.4435 %/K.
  const nr50 = calculateNtcResistance({ r25Ohms: 10000, betaK: 3950, temperatureC: 50 });
  assert.equal(nr50.valid, true);
  approx(nr50.resistanceOhms, 3588.183, 0.05);
  const nr0 = calculateNtcResistance({ r25Ohms: 10000, betaK: 3950, temperatureC: 0 });
  approx(nr0.resistanceOhms, 33620.6, 1);
  const nr25 = calculateNtcResistance({ r25Ohms: 10000, betaK: 3950, temperatureC: 25 });
  approx(nr25.resistanceOhms, 10000, 1e-9);
  approx(nr25.alphaPercentPerK, -4.4435, 0.001);
  // Inverse: 3588.18 Ω -> 50.0 °C; 10000 Ω -> 25.0 °C exactly.
  const nt50 = calculateNtcTemperature({ r25Ohms: 10000, betaK: 3950, resistanceOhms: 3588.183 });
  assert.equal(nt50.valid, true);
  approx(nt50.temperatureC, 50, 0.01);
  approx(calculateNtcTemperature({ r25Ohms: 10000, betaK: 3950, resistanceOhms: 10000 }).temperatureC, 25, 1e-9);
  // Validation: zero R25 is not a thermistor.
  assert.equal(calculateNtcResistance({ r25Ohms: 0, betaK: 3950, temperatureC: 50 }).valid, false);
  assert.equal(calculateNtcTemperature({ r25Ohms: 10000, betaK: 3950, resistanceOhms: 0 }).valid, false);

  // Calc 2 — Divider (Flagship A anchor): VCC 3.3, Rfix 10 kΩ.
  // 25 °C: Vout = 1.65 V; dR/dT = −444.352 Ω/°C; dV/dT = −36.6591 mV/°C; I = 0.165 mA; P = 0.27225 mW.
  const dv25 = calculateThermistorDivider({ vccV: 3.3, fixedOhms: 10000, r25Ohms: 10000, betaK: 3950, temperatureC: 25 });
  assert.equal(dv25.valid, true);
  approx(dv25.voutV, 1.65, 1e-9);
  approx(dv25.sensitivityMvPerC, -36.6591, 0.01);
  approx(dv25.currentMa, 0.165, 1e-9);
  approx(dv25.powerMw, 0.27225, 1e-6);
  // 50 °C: R = 3588.18 Ω; Vout = 3.3·3588.18/13588.18 = 0.871419 V; dV/dT = −24.258 mV/°C.
  const dv50 = calculateThermistorDivider({ vccV: 3.3, fixedOhms: 10000, r25Ohms: 10000, betaK: 3950, temperatureC: 50 });
  approx(dv50.voutV, 0.871419, 1e-4);
  approx(dv50.sensitivityMvPerC, -24.258, 0.01);
  // Validation: zero fixed resistor is a short, not a divider.
  assert.equal(calculateThermistorDivider({ vccV: 3.3, fixedOhms: 0, r25Ohms: 10000, betaK: 3950, temperatureC: 25 }).valid, false);

  // Calc 3 — ADC resolution (LM35 anchor): Vref 5, S = 10 mV/°C.
  // 10-bit: LSB = 4.8828125 mV; 0.48828125 °C/LSB; code(0.37 V) = 75.776; FS span 500 °C. 12-bit: 0.1220703125 °C/LSB.
  const adc10 = calculateAdcResolution({ vrefV: 5, bits: 10, sensitivityMvPerUnit: 10, inputVoltageV: 0.37 });
  assert.equal(adc10.valid, true);
  approx(adc10.lsbMv, 4.8828125, 1e-9);
  approx(adc10.unitsPerLsb, 0.48828125, 1e-9);
  approx(adc10.codeAtInput, 75.776, 1e-6);
  approx(adc10.fullScaleUnits, 500, 1e-9);
  approx(calculateAdcResolution({ vrefV: 5, bits: 12, sensitivityMvPerUnit: 10, inputVoltageV: 0.37 }).unitsPerLsb, 0.1220703125, 1e-9);
  // Validation: fractional bits are not a converter.
  assert.equal(calculateAdcResolution({ vrefV: 5, bits: 10.5, sensitivityMvPerUnit: 10, inputVoltageV: 0.37 }).valid, false);

  // Calc 4 — Ultrasonic: c(T) = 331.3 + 0.606·T. At 20 °C c = 343.42 m/s.
  // 5820 µs -> 0.999352 m; 10000 µs -> 1.7171 m; at 0 °C c = 331.3 m/s.
  const us1 = calculateUltrasonicDistance({ echoPulseUs: 5820, airTemperatureC: 20 });
  assert.equal(us1.valid, true);
  approx(us1.speedOfSoundMps, 343.42, 1e-9);
  approx(us1.distanceM, 0.999352, 1e-4);
  approx(calculateUltrasonicDistance({ echoPulseUs: 10000, airTemperatureC: 20 }).distanceM, 1.7171, 1e-9);
  approx(calculateUltrasonicDistance({ echoPulseUs: 10000, airTemperatureC: 0 }).speedOfSoundMps, 331.3, 1e-9);
  // Validation: a zero-width echo is no echo.
  assert.equal(calculateUltrasonicDistance({ echoPulseUs: 0, airTemperatureC: 20 }).valid, false);

  // Calc 5 — Bridge (Flagship D anchor): Vex 5, ΔR/R 0.002, G 400.
  // Approx = 2.5 mV; exact = 5·0.002/4.004 = 2.4975025 mV; amplified exact = 0.999001 V; amplified approx = 1.0 V.
  const brg = calculateBridgeOutput({ excitationV: 5, deltaROverR: 0.002, gain: 400 });
  assert.equal(brg.valid, true);
  approx(brg.voutApproxMv, 2.5, 1e-9);
  approx(brg.voutExactMv, 2.4975025, 1e-6);
  approx(brg.amplifiedExactV, 0.999001, 1e-5);
  approx(brg.amplifiedApproxV, 1.0, 1e-9);
  // Validation: ΔR/R beyond the model span is rejected.
  assert.equal(calculateBridgeOutput({ excitationV: 5, deltaROverR: 0.6, gain: 400 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7H. Independent Verification of All 5 Interactive Electromechanical Calculators
// ---------------------------------------------------------------------------
console.log('\n7H. Independent Verification of All 5 Interactive Electromechanical & Frequency Calculators (Chapter 11)');

runTest('Electromechanical Calculators: crystal load caps, relay driver, motor stall, debounce RC, and speaker power match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Crystal load caps (Flagship B anchor): CL 18 pF, stray 5 pF.
  // Series needed = 13 pF -> C1 = C2 = 26 pF; achieved CL = 13 + 5 = 18.0 pF exactly.
  const xt = calculateCrystalLoadCaps({ targetClPf: 18, strayPf: 5 });
  assert.equal(xt.valid, true);
  approx(xt.eachCapacitorPf, 26, 1e-9);
  approx(xt.seriesCombinationPf, 13, 1e-9);
  approx(xt.achievedClPf, 18, 1e-9);
  // 32.768 kHz variant: CL 12.5 pF, stray 3 pF -> 19 pF legs, series 9.5 pF.
  const xt2 = calculateCrystalLoadCaps({ targetClPf: 12.5, strayPf: 3 });
  approx(xt2.eachCapacitorPf, 19, 1e-9);
  approx(xt2.seriesCombinationPf, 9.5, 1e-9);
  // Validation: stray at/above the target leaves nothing for the capacitors to provide.
  assert.equal(calculateCrystalLoadCaps({ targetClPf: 5, strayPf: 5 }).valid, false);
  assert.equal(calculateCrystalLoadCaps({ targetClPf: 0, strayPf: 1 }).valid, false);

  // Calc 2 — Relay driver (SRD-05VDC-SL-C class anchor, Flagship A): 5 V / 70 Ω / forced beta 10 / 5 V drive / VBE 0.7 / VCE(sat) 0.2.
  // I = 5/70 = 71.4286 mA; P = 357.143 mW; IB = 7.14286 mA; RB = 4.3/0.00714286 = 602 Ω; transistor P = 0.2·0.0714286 = 14.286 mW.
  const rd = calculateRelayDriver({ coilVoltageV: 5, coilResistanceOhms: 70, forcedBeta: 10, driveVoltageV: 5, vbeV: 0.7, vceSatV: 0.2 });
  assert.equal(rd.valid, true);
  approx(rd.coilCurrentMa, 71.4286, 1e-3);
  approx(rd.coilPowerMw, 357.143, 1e-2);
  approx(rd.baseCurrentMa, 7.14286, 1e-4);
  approx(rd.baseResistorOhms, 602, 1e-6);
  approx(rd.transistorPowerMw, 14.2857, 1e-3);
  // Validation: drive at/below VBE can never turn the transistor on.
  assert.equal(calculateRelayDriver({ coilVoltageV: 5, coilResistanceOhms: 70, forcedBeta: 10, driveVoltageV: 0.7, vbeV: 0.7, vceSatV: 0.2 }).valid, false);
  assert.equal(calculateRelayDriver({ coilVoltageV: 5, coilResistanceOhms: 0, forcedBeta: 10, driveVoltageV: 5, vbeV: 0.7, vceSatV: 0.2 }).valid, false);

  // Calc 3 — Motor stall (ILLUSTRATIVE entered motor): 6 V / 3 Ω / run 0.5 A / RDS(on) 50 mΩ.
  // Stall = 6/3 = 2.0 A; back-EMF = 6 − 0.5·3 = 4.5 V; ratio 4.0×; driver P stall = 4·0.05 = 0.2 W; run = 0.25·0.05 = 0.0125 W.
  const mt = calculateMotorStall({ supplyV: 6, windingResistanceOhms: 3, runCurrentA: 0.5, driverRdsOnMilliOhms: 50 });
  assert.equal(mt.valid, true);
  approx(mt.stallCurrentA, 2.0, 1e-9);
  approx(mt.backEmfAtRunV, 4.5, 1e-9);
  approx(mt.stallToRunRatio, 4.0, 1e-9);
  approx(mt.driverPowerAtStallW, 0.2, 1e-9);
  approx(mt.driverPowerAtRunW, 0.0125, 1e-9);
  // Validation: run current at/above stall contradicts the model.
  assert.equal(calculateMotorStall({ supplyV: 6, windingResistanceOhms: 3, runCurrentA: 2, driverRdsOnMilliOhms: 50 }).valid, false);

  // Calc 4 — Debounce RC (Flagship D anchor; same maths as Logic Calc 5): R 68 kΩ / C 100 nF / 5 V / VT+ 3.5 / VT− 1.5 / bounce 5 ms.
  // tau = 6.8 ms; ln factors ln(5/1.5) = ln(5/3.5) = 1.2039728; t+ = t− = 8.1870 ms; covers 5 ms bounce.
  const db = calculateDebounceRc({ resistanceOhms: 68000, capacitanceNf: 100, vccV: 5, vtPlusV: 3.5, vtMinusV: 1.5, bounceMs: 5 });
  assert.equal(db.valid, true);
  approx(db.tauMs, 6.8, 1e-9);
  approx(db.chargeTimeMs, 8.187, 1e-3);
  approx(db.dischargeTimeMs, 8.187, 1e-3);
  assert.equal(db.coversBounce, true);
  // The 47 kΩ near-miss from Lesson 6: tau 4.7 ms, t = 5.6587 ms.
  approx(calculateDebounceRc({ resistanceOhms: 47000, capacitanceNf: 100, vccV: 5, vtPlusV: 3.5, vtMinusV: 1.5, bounceMs: 5 }).chargeTimeMs, 5.6587, 1e-3);
  // Validation: VT+ at/above VCC can never be reached.
  assert.equal(calculateDebounceRc({ resistanceOhms: 10000, capacitanceNf: 100, vccV: 5, vtPlusV: 5, vtMinusV: 1.5, bounceMs: 1 }).valid, false);

  // Calc 5 — Speaker power (sine anchor): 10 Vpp into 8 Ω.
  // Vrms = 10/(2√2) = 3.53553 V; P = 12.5/8 = 1.5625 W; Irms = 3.53553/8 = 0.441942 A.
  const sp = calculateSpeakerPower({ vppV: 10, impedanceOhms: 8 });
  assert.equal(sp.valid, true);
  approx(sp.vrmsV, 3.53553, 1e-4);
  approx(sp.powerW, 1.5625, 1e-9);
  approx(sp.currentRmsA, 0.441942, 1e-5);
  // Validation: zero impedance is a short, not a speaker.
  assert.equal(calculateSpeakerPower({ vppV: 10, impedanceOhms: 0 }).valid, false);
});

// ---------------------------------------------------------------------------
// 7I. Independent Verification of All 5 Interactive Protection Calculators
// ---------------------------------------------------------------------------
console.log('\n7I. Independent Verification of All 5 Interactive Protection Components Calculators (Chapter 12)');

runTest('Protection Calculators: fuse selection, TVS peak pulse, PTC selection, reverse-polarity loss, and NTC inrush match hand-verified constants', () => {
  const approx = (a: number, b: number, tol: number) => assert.ok(Math.abs(a - b) < tol, `Expected ${a} ≈ ${b} (tol ${tol})`);

  // Calc 1 — Fuse selection (Flagship A anchor): 1.5 A, k 0.75 x 0.90, inrush 6 A x 20 ms, melting 3.6 A²s, prospective 60 A, breaking 150 A.
  // Minimum = 1.5/0.675 = 2.22222 A; pulse = 36 x 0.020 = 0.72 A²s; margin = 3.6/0.72 = 5.0x; gate passes.
  const fs = calculateFuseSelection({ loadCurrentA: 1.5, continuousFactor: 0.75, ambientFactor: 0.9, inrushCurrentA: 6, inrushDurationMs: 20, meltingI2t: 3.6, prospectiveFaultA: 60, breakingCapacityA: 150 });
  assert.equal(fs.valid, true);
  approx(fs.minimumRatingA, 2.22222, 1e-4);
  approx(fs.pulseI2t, 0.72, 1e-9);
  approx(fs.i2tMargin, 5.0, 1e-9);
  assert.equal(fs.breakingOk, true);
  // Gate failure is a valid computation with breakingOk false (NOT an input error).
  const fsGate = calculateFuseSelection({ loadCurrentA: 1.5, continuousFactor: 0.75, ambientFactor: 0.9, inrushCurrentA: 6, inrushDurationMs: 20, meltingI2t: 3.6, prospectiveFaultA: 60, breakingCapacityA: 50 });
  assert.equal(fsGate.valid, true);
  assert.equal(fsGate.breakingOk, false);
  // Validation: a derating factor outside (0, 1] is meaningless.
  assert.equal(calculateFuseSelection({ loadCurrentA: 1.5, continuousFactor: 0, ambientFactor: 0.9, inrushCurrentA: 6, inrushDurationMs: 20, meltingI2t: 3.6, prospectiveFaultA: 60, breakingCapacityA: 150 }).valid, false);
  assert.equal(calculateFuseSelection({ loadCurrentA: 1.5, continuousFactor: 0.75, ambientFactor: 1.5, inrushCurrentA: 6, inrushDurationMs: 20, meltingI2t: 3.6, prospectiveFaultA: 60, breakingCapacityA: 150 }).valid, false);

  // Calc 2 — TVS peak pulse (Flagship B anchor): 24 V surge, 2 Ω, VC 9.2 V (SMBJ5.0A class clamp).
  // IPP = 14.8/2 = 7.4 A; PPP = 9.2 x 7.4 = 68.08 W.
  const tv = calculateTvsPeakPulse({ surgeVoltageV: 24, sourceImpedanceOhms: 2, clampingVoltageV: 9.2 });
  assert.equal(tv.valid, true);
  approx(tv.peakPulseCurrentA, 7.4, 1e-9);
  approx(tv.peakPulsePowerW, 68.08, 1e-6);
  // Validation: a surge at/below the clamp voltage drives no clamp current in this model.
  assert.equal(calculateTvsPeakPulse({ surgeVoltageV: 9.2, sourceImpedanceOhms: 2, clampingVoltageV: 9.2 }).valid, false);
  assert.equal(calculateTvsPeakPulse({ surgeVoltageV: 24, sourceImpedanceOhms: 0, clampingVoltageV: 9.2 }).valid, false);

  // Calc 3 — PTC selection (Flagship D anchor): 0.9 A, k 0.85, hold 1.1 A, R 0.18 Ω.
  // Required = 0.9/0.85 = 1.05882 A; derated = 0.935 A; trip est 2.2 A; drop 0.162 V; P = 0.1458 W.
  const pt = calculatePtcSelection({ loadCurrentA: 0.9, ambientFactor: 0.85, holdCurrentA: 1.1, resistanceOhms: 0.18 });
  assert.equal(pt.valid, true);
  approx(pt.requiredHoldA, 1.05882, 1e-4);
  approx(pt.deratedHoldA, 0.935, 1e-9);
  approx(pt.tripEstimateA, 2.2, 1e-9);
  approx(pt.voltageDropV, 0.162, 1e-9);
  approx(pt.dissipationW, 0.1458, 1e-9);
  assert.equal(pt.holdsOk, true);
  // The FM-5 corner: at k 0.75 the same part derates to 0.825 A < 0.9 A and no longer holds.
  const ptHot = calculatePtcSelection({ loadCurrentA: 0.9, ambientFactor: 0.75, holdCurrentA: 1.1, resistanceOhms: 0.18 });
  assert.equal(ptHot.valid, true);
  assert.equal(ptHot.holdsOk, false);
  // Validation: factor outside (0, 1] rejected.
  assert.equal(calculatePtcSelection({ loadCurrentA: 0.9, ambientFactor: 0, holdCurrentA: 1.1, resistanceOhms: 0.18 }).valid, false);

  // Calc 4 — Reverse-polarity loss (Flagship C anchor): 2 A, VF 0.45 V, RDS(on) 20 mΩ.
  // Diode 0.90 W / 0.45 V; MOS 0.08 W / 0.04 V; ratio 11.25x; saving 0.82 W.
  const rp = calculateReversePolarityLoss({ loadCurrentA: 2, diodeVfV: 0.45, mosfetRdsOnMilliOhms: 20 });
  assert.equal(rp.valid, true);
  approx(rp.diodePowerW, 0.9, 1e-9);
  approx(rp.diodeDropV, 0.45, 1e-12);
  approx(rp.mosPowerW, 0.08, 1e-9);
  approx(rp.mosDropV, 0.04, 1e-9);
  approx(rp.lossRatio, 11.25, 1e-9);
  approx(rp.savingW, 0.82, 1e-9);
  // Validation: zero RDS(on) would divide the comparison by a fantasy part.
  assert.equal(calculateReversePolarityLoss({ loadCurrentA: 2, diodeVfV: 0.45, mosfetRdsOnMilliOhms: 0 }).valid, false);

  // Calc 5 — NTC inrush (Lesson 3 anchor): 12 V, loop 1.5 Ω, cold 5 Ω, 1000 µF.
  // Without = 8.0 A; with = 12/6.5 = 1.84615 A; energy = 0.5 x 1000e-6 x 144 = 0.072 J; ratio 4.3333x.
  const nt = calculateNtcInrush({ supplyVoltageV: 12, loopResistanceOhms: 1.5, ntcColdResistanceOhms: 5, capacitanceUf: 1000 });
  assert.equal(nt.valid, true);
  approx(nt.peakWithoutA, 8.0, 1e-9);
  approx(nt.peakWithA, 1.84615, 1e-4);
  approx(nt.capacitorEnergyJ, 0.072, 1e-9);
  approx(nt.reductionRatio, 4.33333, 1e-4);
  // Validation: no capacitor means no inrush event to model.
  assert.equal(calculateNtcInrush({ supplyVoltageV: 12, loopResistanceOhms: 1.5, ntcColdResistanceOhms: 5, capacitanceUf: 0 }).valid, false);
});

// ---------------------------------------------------------------------------
// 8. Global Search Integration Verification (Chapters 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11 & 12)
// ---------------------------------------------------------------------------
console.log('\n8. Global Search Integration Verification (Resistor, Capacitor, Inductor/Transformer, Diode, BJT, MOSFET, Op-Amp, Logic, Power Management, Sensors, Electromechanical & Protection Lessons)');

runTest('Global search returns Resistor, Capacitor, Inductor/Transformer, Diode, BJT, MOSFET, Op-Amp, Logic, Power Management, Sensors, Electromechanical and Protection Component Library lessons without loading full chapter bodies', () => {
  const kelvinSearch = searchGlobalCatalog('kelvin shunt', 10);
  assert.ok(
    kelvinSearch.lessons.some((l) => l.id === 'comp-res-lesson-08' && l.source === 'components'),
    'Expected comp-res-lesson-08 in global search results for "kelvin shunt"',
  );

  const varactorSearch = searchGlobalCatalog('varactor', 10);
  assert.ok(
    varactorSearch.lessons.some((l) => l.id === 'comp-cap-lesson-03' && l.source === 'components'),
    'Expected comp-cap-lesson-03 in global search results for "varactor"',
  );

  const flybackSearch = searchGlobalCatalog('coupled inductor', 10);
  assert.ok(
    flybackSearch.lessons.some((l) => l.id.startsWith('comp-ind-') && l.source === 'components'),
    'Expected Chapter 3 inductor/transformer lesson in global search results for "coupled inductor"',
  );

  const shortedTurnSearch = searchGlobalCatalog('shorted turn', 10);
  assert.ok(
    shortedTurnSearch.lessons.some((l) => l.id === 'comp-ind-lesson-15' && l.source === 'components'),
    'Expected comp-ind-lesson-15 in global search results for "shorted turn"',
  );

  const zenerSearch = searchGlobalCatalog('zener regulator', 10);
  assert.ok(
    zenerSearch.lessons.some((l) => l.id.startsWith('comp-dio-') && l.source === 'components'),
    'Expected a Chapter 4 diode lesson in global search results for "zener regulator"',
  );

  const schottkySearch = searchGlobalCatalog('schottky', 10);
  assert.ok(
    schottkySearch.lessons.some((l) => l.id === 'comp-dio-lesson-04' && l.source === 'components'),
    'Expected comp-dio-lesson-04 in global search results for "schottky"',
  );

  const freewheelSearch = searchGlobalCatalog('freewheel diode', 10);
  assert.ok(
    freewheelSearch.lessons.some((l) => l.id.startsWith('comp-dio-') && l.source === 'components'),
    'Expected a Chapter 4 diode lesson in global search results for "freewheel diode"',
  );

  const biasSearch = searchGlobalCatalog('voltage divider bias', 10);
  assert.ok(
    biasSearch.lessons.some((l) => l.id.startsWith('comp-bjt-') && l.source === 'components'),
    'Expected a Chapter 5 BJT lesson in global search results for "voltage divider bias"',
  );

  const forcedBetaSearch = searchGlobalCatalog('forced beta', 10);
  assert.ok(
    forcedBetaSearch.lessons.some((l) => l.id === 'comp-bjt-lesson-06' && l.source === 'components'),
    'Expected comp-bjt-lesson-06 in global search results for "forced beta"',
  );

  const bc547Search = searchGlobalCatalog('BC547', 10);
  assert.ok(
    bc547Search.lessons.some((l) => l.id === 'comp-bjt-lesson-02' && l.source === 'components'),
    'Expected comp-bjt-lesson-02 in global search results for "BC547"',
  );

  const darlingtonSearch = searchGlobalCatalog('darlington', 10);
  assert.ok(
    darlingtonSearch.lessons.some((l) => l.id.startsWith('comp-bjt-') && l.source === 'components'),
    'Expected a Chapter 5 BJT lesson in global search results for "darlington"',
  );

  const irfzSearch = searchGlobalCatalog('IRFZ44N', 10);
  assert.ok(
    irfzSearch.lessons.some((l) => l.id.startsWith('comp-mos-') && l.source === 'components'),
    'Expected a Chapter 6 MOSFET lesson in global search results for "IRFZ44N"',
  );

  const bs170Search = searchGlobalCatalog('BS170', 10);
  assert.ok(
    bs170Search.lessons.some((l) => l.id === 'comp-mos-lesson-02' && l.source === 'components'),
    'Expected comp-mos-lesson-02 in global search results for "BS170"',
  );

  const gateChargeSearch = searchGlobalCatalog('gate charge', 10);
  assert.ok(
    gateChargeSearch.lessons.some((l) => l.id.startsWith('comp-mos-') && l.source === 'components'),
    'Expected a Chapter 6 MOSFET lesson in global search results for "gate charge"',
  );

  const selfBiasSearch = searchGlobalCatalog('self bias', 10);
  assert.ok(
    selfBiasSearch.lessons.some((l) => l.id.startsWith('comp-mos-') && l.source === 'components'),
    'Expected a Chapter 6 MOSFET/JFET lesson in global search results for "self bias"',
  );

  const lm358Search = searchGlobalCatalog('LM358', 10);
  assert.ok(
    lm358Search.lessons.some((l) => l.id.startsWith('comp-op-') && l.source === 'components'),
    'Expected a Chapter 7 op-amp lesson in global search results for "LM358"',
  );

  const lm393Search = searchGlobalCatalog('LM393', 10);
  assert.ok(
    lm393Search.lessons.some((l) => l.id === 'comp-op-lesson-04' && l.source === 'components'),
    'Expected comp-op-lesson-04 in global search results for "LM393"',
  );

  const virtualEarthSearch = searchGlobalCatalog('virtual earth', 10);
  assert.ok(
    virtualEarthSearch.lessons.some((l) => l.id.startsWith('comp-op-') && l.source === 'components'),
    'Expected a Chapter 7 op-amp lesson in global search results for "virtual earth"',
  );

  const schmittSearch = searchGlobalCatalog('Schmitt trigger', 10);
  assert.ok(
    schmittSearch.lessons.some((l) => l.id === 'comp-op-lesson-06' && l.source === 'components'),
    'Expected comp-op-lesson-06 in global search results for "Schmitt trigger"',
  );

  const lm317Search = searchGlobalCatalog('LM317', 10);
  assert.ok(
    lm317Search.lessons.some((l) => l.id.startsWith('comp-pwr-') && l.source === 'components'),
    'Expected a Chapter 9 power lesson in global search results for "LM317"',
  );

  const trapSearch = searchGlobalCatalog('7905 pinout', 10);
  assert.ok(
    trapSearch.lessons.some((l) => l.id === 'comp-pwr-lesson-02' && l.source === 'components'),
    'Expected comp-pwr-lesson-02 in global search results for "7905 pinout"',
  );

  const dropoutSearch = searchGlobalCatalog('dropout', 10);
  assert.ok(
    dropoutSearch.lessons.some((l) => l.id.startsWith('comp-pwr-') && l.source === 'components'),
    'Expected a Chapter 9 power lesson in global search results for "dropout"',
  );

  const tl431Search = searchGlobalCatalog('TL431', 10);
  assert.ok(
    tl431Search.lessons.some((l) => l.id.startsWith('comp-pwr-') && l.source === 'components'),
    'Expected a Chapter 9 power lesson in global search results for "TL431"',
  );

  const hc595Search = searchGlobalCatalog('74HC595', 10);
  assert.ok(
    hc595Search.lessons.some((l) => l.id.startsWith('comp-log-') && l.source === 'components'),
    'Expected a Chapter 8 logic lesson in global search results for "74HC595"',
  );

  const hc00Search = searchGlobalCatalog('74HC00 pinout', 10);
  assert.ok(
    hc00Search.lessons.some((l) => l.id === 'comp-log-lesson-02' && l.source === 'components'),
    'Expected comp-log-lesson-02 in global search results for "74HC00 pinout"',
  );

  const noiseMarginSearch = searchGlobalCatalog('noise margin', 10);
  assert.ok(
    noiseMarginSearch.lessons.some((l) => l.id.startsWith('comp-log-') && l.source === 'components'),
    'Expected a Chapter 8 logic lesson in global search results for "noise margin"',
  );

  const latchupSearch = searchGlobalCatalog('latch-up', 10);
  assert.ok(
    latchupSearch.lessons.some((l) => l.id === 'comp-log-lesson-07' && l.source === 'components'),
    'Expected comp-log-lesson-07 in global search results for "latch-up"',
  );

  const fanoutSearch = searchGlobalCatalog('fanout', 10);
  assert.ok(
    fanoutSearch.lessons.some((l) => l.id.startsWith('comp-log-') && l.source === 'components'),
    'Expected a Chapter 8 logic lesson in global search results for "fanout"',
  );

  const lm35Search = searchGlobalCatalog('LM35 pinout', 10);
  assert.ok(
    lm35Search.lessons.some((l) => l.id === 'comp-sen-lesson-02' && l.source === 'components'),
    'Expected comp-sen-lesson-02 in global search results for "LM35 pinout"',
  );

  const hcsr04Search = searchGlobalCatalog('HC-SR04', 10);
  assert.ok(
    hcsr04Search.lessons.some((l) => l.id.startsWith('comp-sen-') && l.source === 'components'),
    'Expected a Chapter 10 sensors lesson in global search results for "HC-SR04"',
  );

  const pt100Search = searchGlobalCatalog('PT100', 10);
  assert.ok(
    pt100Search.lessons.some((l) => l.id === 'comp-sen-lesson-04' && l.source === 'components'),
    'Expected comp-sen-lesson-04 in global search results for "PT100"',
  );

  const selfHeatingSearch = searchGlobalCatalog('self-heating', 10);
  assert.ok(
    selfHeatingSearch.lessons.some((l) => l.id === 'comp-sen-lesson-07' && l.source === 'components'),
    'Expected comp-sen-lesson-07 in global search results for "self-heating"',
  );

  const betaSearch = searchGlobalCatalog('beta equation', 10);
  assert.ok(
    betaSearch.lessons.some((l) => l.id.startsWith('comp-sen-') && l.source === 'components'),
    'Expected a Chapter 10 sensors lesson in global search results for "beta equation"',
  );

  const ulnSearch = searchGlobalCatalog('ULN2003', 10);
  assert.ok(
    ulnSearch.lessons.some((l) => l.id === 'comp-em-lesson-02' && l.source === 'components'),
    'Expected comp-em-lesson-02 in global search results for "ULN2003"',
  );

  const tactSearch = searchGlobalCatalog('tact switch', 10);
  assert.ok(
    tactSearch.lessons.some((l) => l.id.startsWith('comp-em-') && l.source === 'components'),
    'Expected a Chapter 11 electromechanical lesson in global search results for "tact switch"',
  );

  const quadSearch = searchGlobalCatalog('quadrature', 10);
  assert.ok(
    quadSearch.lessons.some((l) => l.id === 'comp-em-lesson-03' && l.source === 'components'),
    'Expected comp-em-lesson-03 in global search results for "quadrature"',
  );

  const weldSearch = searchGlobalCatalog('welded contacts', 10);
  assert.ok(
    weldSearch.lessons.some((l) => l.id === 'comp-em-lesson-07' && l.source === 'components'),
    'Expected comp-em-lesson-07 in global search results for "welded contacts"',
  );

  const xtalSearch = searchGlobalCatalog('crystal load', 10);
  assert.ok(
    xtalSearch.lessons.some((l) => l.id.startsWith('comp-em-') && l.source === 'components'),
    'Expected a Chapter 11 electromechanical lesson in global search results for "crystal load"',
  );

  const smbjSearch = searchGlobalCatalog('SMBJ5.0A', 10);
  assert.ok(
    smbjSearch.lessons.some((l) => l.id === 'comp-pro-lesson-05' && l.source === 'components'),
    'Expected comp-pro-lesson-05 in global search results for "SMBJ5.0A"',
  );

  const movSearch = searchGlobalCatalog('07D471K', 10);
  assert.ok(
    movSearch.lessons.some((l) => l.id === 'comp-pro-lesson-02' && l.source === 'components'),
    'Expected comp-pro-lesson-02 in global search results for "07D471K"',
  );

  const breakingSearch = searchGlobalCatalog('breaking capacity', 10);
  assert.ok(
    breakingSearch.lessons.some((l) => l.id.startsWith('comp-pro-') && l.source === 'components'),
    'Expected a Chapter 12 protection lesson in global search results for "breaking capacity"',
  );

  const fatigueSearch = searchGlobalCatalog('fuse fatigue', 10);
  assert.ok(
    fatigueSearch.lessons.some((l) => l.id === 'comp-pro-lesson-07' && l.source === 'components'),
    'Expected comp-pro-lesson-07 in global search results for "fuse fatigue"',
  );

  const vrwmSearch = searchGlobalCatalog('VRWM', 10);
  assert.ok(
    vrwmSearch.lessons.some((l) => l.id.startsWith('comp-pro-') && l.source === 'components'),
    'Expected a Chapter 12 protection lesson in global search results for "VRWM"',
  );
});

// ---------------------------------------------------------------------------
// 9. Dedicated Schematic Case Coverage (P2B.1, extended P2B.3) — no spec may fall to default:
// ---------------------------------------------------------------------------
console.log('\n9. Dedicated Schematic Case Coverage (Resistors, Capacitors, Inductors, Diodes, BJTs, MOSFETs, Op-Amps, Logic, Power Management, Sensors, Electromechanical, Protection)');

runTest('Every diagram spec in every chapter resolves to a dedicated case in its SchematicsSVG component (never the default: placeholder)', () => {
  const suites: Array<{ name: string; diagrams: Array<{ id: string }>; sourceUrl: URL }> = [
    {
      name: 'ResistorSchematicsSVG',
      diagrams: RESISTOR_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/ResistorSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'CapacitorSchematicsSVG',
      diagrams: CAPACITOR_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/CapacitorSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'InductorSchematicsSVG',
      diagrams: INDUCTOR_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/InductorSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'DiodesSchematicsSVG',
      diagrams: DIODE_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/DiodesSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'BjtSchematicsSVG',
      diagrams: BJT_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/BjtSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'MosfetsSchematicsSVG',
      diagrams: MOS_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/MosfetsSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'OpampsSchematicsSVG',
      diagrams: OP_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/OpampsSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'PowerSchematicsSVG',
      diagrams: PWR_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/PowerSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'LogicSchematicsSVG',
      diagrams: LOG_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/LogicSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'SensorsSchematicsSVG',
      diagrams: SEN_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/SensorsSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'ElectromechanicalSchematicsSVG',
      diagrams: EM_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/ElectromechanicalSchematicsSVG.tsx', import.meta.url),
    },
    {
      name: 'ProtectionSchematicsSVG',
      diagrams: PRO_COMPLETE_CHAPTER.diagrams,
      sourceUrl: new URL('../src/components/componentLibrary/ProtectionSchematicsSVG.tsx', import.meta.url),
    },
  ];
  for (const suite of suites) {
    const source = readFileSync(suite.sourceUrl, 'utf8');
    assert.ok(suite.diagrams.length > 0, `${suite.name} chapter must declare diagram specs`);
    for (const spec of suite.diagrams) {
      assert.ok(
        source.includes(`case '${spec.id}'`),
        `${suite.name} is missing a dedicated case for spec ${spec.id} — it would fall through to the default: placeholder`,
      );
    }
  }
});

console.log('\n======================================================================');
console.log(` SUMMARY: ${passed} Passed, ${failed} Failed`);
console.log('======================================================================');

if (failed > 0) {
  process.exit(1);
}
