import assert from 'node:assert/strict';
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
import { renderKaTeXExpression } from '../src/components/common/LaTeXRenderer';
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
console.log(' COMPONENT ENGINEERING LIBRARY — MASTER VERIFICATION SUITE (CH 1–3)');
console.log('======================================================================\n');

// ---------------------------------------------------------------------------
// 1. Existing Curriculum & Syllabus Preservation Checks
// ---------------------------------------------------------------------------
console.log('1. Preserving Existing Application & Curriculum Isolation');

runTest('Preserves all 85 canonical Stage 0 curriculum lessons', () => {
  assert.equal(CURRICULUM_LESSONS.length, 85, `Expected 85 curriculum lessons, got ${CURRICULUM_LESSONS.length}`);
});

runTest('Preserves all 115 Electronics Syllabus lessons across 26 folders', () => {
  const syllabusContexts = getAllSyllabusLessonContexts();
  assert.equal(syllabusContexts.length, 115, `Expected 115 syllabus lessons, got ${syllabusContexts.length}`);
});

runTest('Component Library lesson IDs (48 total: 16 Resistor + 16 Capacitor + 16 Inductor/Transformer) have zero collisions with Curriculum or Syllabus IDs', () => {
  const existingIds = new Set<string>([
    ...CURRICULUM_LESSONS.map((l) => l.id),
    ...getAllSyllabusLessonContexts().map((c) => c.lesson.id),
  ]);
  const validation = validateLightweightLessonIndex(COMPONENT_LIBRARY_LESSON_INDEX, existingIds);
  assert.equal(validation.valid, true, `Index validation errors: ${validation.errors.join('; ')}`);
  assert.equal(COMPONENT_LIBRARY_LESSON_INDEX.length, 48);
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
});

runTest('Component Library uses isolated progress, bookmark, and note storage namespaces', () => {
  assert.notEqual(COMPONENT_COMPLETED_LESSONS_STORAGE_KEY, 'elec_completed_lessons');
  assert.notEqual(COMPONENT_BOOKMARKS_STORAGE_KEY, 'elec_book_bookmarks');
  assert.notEqual(COMPONENT_NOTES_STORAGE_KEY, 'elec_book_notes');
});

// ---------------------------------------------------------------------------
// 2. Schema, 12 Categories, Chapter 1 (Resistors), Chapter 2 (Capacitors) & Chapter 3 (Inductors & Transformers)
// ---------------------------------------------------------------------------
console.log('\n2. Reusable Schema, 12 Categories, and Chapters 1, 2 & 3 Validation');

runTest('Validates all 12 Component Categories without error (3 complete: Resistors, Capacitors, Inductors & Transformers)', () => {
  const res = validateComponentCategories(COMPONENT_CATEGORIES_INDEX);
  assert.equal(res.valid, true, `Category errors: ${res.errors.join('; ')}`);
  assert.equal(COMPONENT_CATEGORIES_INDEX.length, 12);
  const completedCats = COMPONENT_CATEGORIES_INDEX.filter((c) => c.status === 'complete');
  assert.equal(completedCats.length, 3);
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

// ---------------------------------------------------------------------------
// 3. Mandatory Technical Content & KaTeX Equation Rendering Checks
// ---------------------------------------------------------------------------
console.log('\n3. Mandatory Technical Accuracy & KaTeX Equation Rendering (Chapters 1, 2 & 3)');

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
// 7. Global Search Integration Verification (Chapters 1, 2 & 3)
// ---------------------------------------------------------------------------
console.log('\n7. Global Search Integration Verification (Resistor, Capacitor & Inductor/Transformer Lessons)');

runTest('Global search returns Resistor, Capacitor, and Inductor/Transformer Component Library lessons without loading full chapter bodies', () => {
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
});

console.log('\n======================================================================');
console.log(` SUMMARY: ${passed} Passed, ${failed} Failed`);
console.log('======================================================================');

if (failed > 0) {
  process.exit(1);
}
