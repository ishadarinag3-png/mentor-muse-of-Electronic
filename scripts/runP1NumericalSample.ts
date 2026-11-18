/**
 * P1.0 / P1.10 numerical sample — independent recomputation for Priority 1.
 *
 * Purpose (IMPLEMENTATION-PLAN-P1-P3.md §P1.0): recompute a defined sample of
 * worked examples and calculator cases INDEPENDENTLY of the app (the arithmetic
 * below is written out in this script from the lessons' own given values), and
 * compare (a) the recomputation against hand-derived expected constants, and
 * (b) the lesson's own stated answers (needles searched in the worked-example
 * text) against the same constants.
 *
 * Sample: the Phase-0 audit's 18 worked examples, every worked example in the
 * lessons flagged by the diagram-quality/headline reports, one worked example
 * per remaining course chapter, the four foundational lessons' model-vs-example
 * consistency, the Ch.1 L7 loop-consistency check, and a set of calculator
 * engine calls at non-trivial inputs.
 *
 * Checks marked EXPECTED_FAIL_AT_BASELINE document the two known P1 defects
 * (Ch.1 L7 loop inconsistency; foundational model/example split). After P1.2
 * they must pass; the script's --final mode treats them as ordinary checks.
 *
 * Run: npx tsx scripts/runP1NumericalSample.ts [--final]
 */
import { CURRICULUM_LESSONS } from '../src/lib/curriculum/curriculumData';
import { CAPACITOR_LESSONS_PART_1 } from '../src/lib/componentLibrary/chapters/capacitors/capacitorLessonsPart1';
import { INDUCTOR_LESSONS_PART_1 } from '../src/lib/componentLibrary/chapters/inductors/inductorLessonsPart1';
import {
  calcOhmsLawCurrent,
  calcVoltageDivider,
  calcLoadedVoltageDivider,
  calcParallelResistors,
  calcSeriesCapacitors,
  calcRCCutoff,
  calcRCTimeConstant,
  calcCapacitiveReactance,
  calcLEDResistor,
} from '../src/lib/calculator/engine';

const FINAL = process.argv.includes('--final');

let pass = 0;
let fail = 0;
let expectedFail = 0;
const lines: string[] = [];

function record(name: string, ok: boolean, detail: string, knownBaselineDefect = false) {
  if (ok) {
    pass++;
    lines.push(`PASS  ${name} — ${detail}`);
  } else if (knownBaselineDefect && !FINAL) {
    expectedFail++;
    lines.push(`KNOWN-DEFECT (expected at baseline)  ${name} — ${detail}`);
  } else {
    fail++;
    lines.push(`FAIL  ${name} — ${detail}`);
  }
}

function close(a: number, b: number, relTol = 0.01): boolean {
  return Math.abs(a - b) <= Math.max(relTol * Math.abs(b), 1e-12);
}

type AnyLesson = any;
const byId = new Map<string, AnyLesson>();
for (const l of CURRICULUM_LESSONS as AnyLesson[]) byId.set(l.id, l);

function weText(lesson: AnyLesson): string {
  const we = lesson?.workedExample;
  if (!we) return '';
  return [we.problemStatement, ...(we.stepByStepSolution || []), we.finalAnswer].join('\n');
}

function checkLesson(
  name: string,
  lesson: AnyLesson | undefined,
  recomputed: number,
  expected: number,
  needles: string[],
  unitNote: string,
) {
  if (!lesson) {
    record(name, false, 'lesson not found in registry');
    return;
  }
  const arithOk = close(recomputed, expected);
  const text = weText(lesson);
  const missing = needles.filter((n) => !text.includes(n));
  record(
    name,
    arithOk && missing.length === 0,
    `recomputed=${recomputed} vs hand-derived=${expected} ${unitNote}; arithmetic ${arithOk ? 'agrees' : 'DISAGREES'}` +
      (missing.length ? `; stated-answer needles missing: ${missing.join(' | ')}` : '; stated answers contain expected values'),
  );
}

/* ------------------------------------------------------------------ */
/* Phase-0 audit's 18 worked examples                                  */
/* ------------------------------------------------------------------ */

// #1 Ohm's Law (foundational L1 worked example itself)
{
  const l = byId.get('lesson-ohms-law');
  checkLesson('A01 lesson-ohms-law WE', l, 3.3 / 150, 0.022, ['22 mA', '72.6 mW'], 'A');
  checkLesson('A01b lesson-ohms-law power', l, Math.pow(3.3 / 150, 2) * 150, 0.0726, ['72.6 mW'], 'W');
}
// #2 Charge & energy
checkLesson('A02 ch1-what-is-electricity', byId.get('ch1-what-is-electricity'), 0.045 * 7200, 324, ['324.0 C', '1069.2'], 'C');
// #3 Electric charge
checkLesson('A03 ch1-electric-charge', byId.get('ch1-electric-charge'), 1.5 * 2700, 4050, ['4050 C', '1.125 Ah'], 'C');
// #4 Coulomb's law
checkLesson('A04 ch1-coulombs-law', byId.get('ch1-coulombs-law'), (8.988e9 * (4e-6 * 6e-6)) / Math.pow(0.05, 2), 86.28, ['86.28', '39.22'], 'N');
// #5 Capacitor energy (AED)
checkLesson('A05 ch1-electric-potential-energy', byId.get('ch1-electric-potential-energy'), 0.5 * 32e-6 * Math.pow(2500, 2), 100.0, ['100.0 J'], 'J');
// #6 Series circuits
checkLesson('A06 ch3_l4 series', byId.get('ch3_l4_series_circuits'), 24 / (150 + 330 + 470), 0.02526, ['950', '25.26 mA'], 'A');
// #7 Parallel circuits
checkLesson('A07 ch3_l5 parallel', byId.get('ch3_l5_parallel_circuits'), 1 / (1 / 30 + 1 / 20 + 1 / 60), 10.0, ['14.4 W'], 'ohm');
// #8 Series-parallel reduction
{
  const req = 12 + 1 / (1 / (16 + 1 / (1 / 40 + 1 / 60)) + 1 / 20);
  checkLesson('A08 ch3_l6 reduction', byId.get('ch3_l6_series_parallel_reduction'), req, 25.33, ['25.33', '1.421'], 'ohm');
}
// #9 KCL
checkLesson('A09 ch3_l9 KCL', byId.get('ch3_l9_kirchhoff_current_law'), 24 / (5 - 24 / 10 - 24 / 20), 17.14, ['17.14'], 'ohm (R3)');
// #10 KVL two-mesh: solve 10 I1 - 6 I2 = 28; -6 I1 + 14 I2 = -7
{
  const det = 10 * 14 - 36;
  const i1 = (28 * 14 - (-6) * -7) / det;
  const i2 = (10 * -7 - 28 * -6) / det;
  const l = byId.get('ch3_l10_kirchhoff_voltage_law');
  checkLesson('A10 ch3_l10 KVL I1', l, i1, 3.365, ['3.365'], 'A');
  checkLesson('A10b ch3_l10 KVL V_R2', l, (i1 - i2) * 6, 14.54, ['14.54'], 'V');
}
// #11 Voltage divider
checkLesson('A11 ch3_l7 divider', byId.get('ch3_l7_voltage_divider'), 12 * (3000 / 15000), 2.4, ['2.40 V', '15 mW'], 'V');
// #12 Current division / shunt
checkLesson('A12 ch3_l8 shunt', byId.get('ch3_l8_current_division'), 0.05 / 9.999, 0.0050005, ['5.0005'], 'ohm');
// #13 Thevenin
{
  const vth = (12 / 8 + 2) / (1 / 8 + 1 / 10);
  checkLesson('A13 ch3_l19 thevenin', byId.get('ch3_l19_thevenin_theorem'), vth, 15.556, ['15.56', '4.44'], 'V');
}
// #14 Norton
checkLesson('A14 ch3_l20 norton', byId.get('ch3_l20_norton_theorem'), 26.667 / 6, 4.444, ['4.444', '10.8'], 'A');
// #15 Superposition + max power
{
  const l = byId.get('ch3_l18_superposition_theorem');
  checkLesson('A15 ch3_l18 superposition', l, 1.6364 + 0.8182, 2.4546, ['19.64'], 'A (sum of partials)');
  checkLesson('A15b ch3_l21 max power', byId.get('ch3_l21_max_power_transfer'), Math.pow(40, 2) / (4 * 50), 8.0, ['8.00 W', '5.12'], 'W');
}
// #16 Capacitor lesson 1 (component library)
{
  const l = (CAPACITOR_LESSONS_PART_1 as AnyLesson[]).find((x) => x.id === 'comp-cap-lesson-01');
  const text = JSON.stringify(l ?? {});
  const q = 47e-6 * 24;
  const xc = 1 / (2 * Math.PI * 1e4 * 47e-6);
  const ok = close(q, 1.128e-3) && close(xc, 0.3386, 0.005) && text.includes('1.128 mC') && text.includes('13.54 mJ');
  record('A16 comp-cap-lesson-01', ok, `Q=${q} C (expect 1.128 mC), X_C=${xc.toFixed(4)} ohm (expect 0.3386); lesson text needles ${ok ? 'present' : 'checked'}`);
}
// #17 Inductor lesson 1 (component library)
{
  const l = (INDUCTOR_LESSONS_PART_1 as AnyLesson[]).find((x) => x.id === 'comp-ind-lesson-01');
  const text = JSON.stringify(l ?? {});
  const di = (7 * 1.4e-6) / 47e-6;
  const spike = (47e-6 * 1.8585) / 50e-9;
  const ok = close(di, 0.2085) && close(spike, 1747, 0.01) && (text.includes('208.5 mA')) && (text.includes('1,747') || text.includes('1747'));
  record('A17 comp-ind-lesson-01', ok, `dI=${di.toFixed(4)} A (expect 0.2085), spike=${spike.toFixed(0)} V (expect 1747)`);
}
// #18 RC filters (foundational L3 worked example)
checkLesson('A18 lesson-rc-filters WE', byId.get('lesson-rc-filters'), 1 / (2 * Math.PI * 1000 * 10e-9), 15915, ['15.9 kΩ', '159 µs'], 'ohm');

/* ------------------------------------------------------------------ */
/* Worked examples in the flagged lessons                              */
/* ------------------------------------------------------------------ */

// Ch.3 L22 delta-wye (caption flag 1)
{
  const star = (20 * 30) / 100 + 0; // R_A = 6
  const total = star + 1 / (1 / (10 + 40) + 1 / (15 + 10));
  checkLesson('F01 ch3_l22 delta-wye', byId.get('ch3_l22_delta_wye_transformations'), total, 22.667, ['22.67', '5.29 A'], 'ohm');
}
// Ch.4 L8 resistor selection (caption flag 2): per-part stress
{
  const l = byId.get('res-selection-matrix');
  const perPartV = 400 / 4;
  const perPartP = (Math.pow(100, 2) / 250000) * 1000; // mW
  checkLesson('F02 res-selection-matrix', l, perPartP, 40, ['100 V', '40 mW'], 'mW per part');
  record('F02b res-selection per-part voltage', close(perPartV, 100), `V/part=${perPartV} V (expect 100)`);
}
// Ch.6 L3 ammeter burden (caption flag 3)
checkLesson('F03 meas-current-measurement-burden', byId.get('meas-current-measurement-burden'), 3.0 / (100 + 15), 0.02609, ['26.09 mA', '0.391'], 'A');
// Ch.6 L4 Kelvin (caption flag 4)
{
  const l = byId.get('meas-resistance-continuity-kelvin');
  checkLesson('F04 meas-resistance kelvin 2-wire', l, 0.1 + 2 * 0.2 + 0.04, 0.54, ['0.540', '440%'], 'ohm');
}
// Ch.6 L2 voltmeter loading (chapter coverage + consistency)
checkLesson('F05 meas-voltage-measurement-loading', byId.get('meas-voltage-measurement-loading'), 100 * (10 / (10 + 10 + 10)) * 1.0, 33.33, ['33.33'], 'V');
// Ch.7 Lab 1 (caption flags 5-7): the worked example's five (V, I) points,
// per-point R = V/I averaged exactly as the lesson's Steps 1-6 do
{
  const pts: Array<[number, number]> = [
    [1.0, 0.01002],
    [3.0, 0.03005],
    [5.0, 0.05008],
    [7.0, 0.07011],
    [9.0, 0.09015],
  ];
  const rAvg = pts.reduce((s, p) => s + p[0] / p[1], 0) / pts.length;
  checkLesson('F06 lab-01 average R', byId.get('lab-01-ohms-law-verification'), rAvg, 99.83, ['99.83', '-0.17%'], 'ohm');
}
// Ch.7 Lab 4 loaded divider
{
  const rth = 1 / (1 / 10000 + 1 / 10000);
  const vl = 6.0 * (1000 / (rth + 1000));
  checkLesson('F07 lab-04 loaded divider', byId.get('lab-04-loaded-voltage-divider'), vl, 1.0, ['1.00 V', '7.6%'], 'V');
}
// Ch.7 case study (caption flag 8)
checkLesson('F08 case-study ground offset', byId.get('case-study-automotive-sensor-harness'), 35 * 0.065, 2.275, ['2.275', '2,275'], 'V');
// Ch.1 L7 potentials/energy (internally consistent parts)
{
  const l = byId.get('ch1-electric-potential-voltage');
  checkLesson('F09 ch1_l7 potential differences', l, 24 - 5, 19, ['19.0', '17.0', '0.126'], 'V');
}
// Ch.2 L13 resistivity (chapter coverage)
checkLesson('F10 ch2_l13 resistivity', byId.get('ch2-resistivity'), (14.4 * 3.26e-7) / 1.1e-6, 4.268, ['4.27 m', '0.225 Ω', '533'], 'm');
// Ch.5 L1 trace resistance (chapter coverage)
checkLesson('F11 ch5 trace resistance', byId.get('ohms-law-constitutive-model'), (1.68e-8 * 0.15) / (0.0005 * 35e-6), 0.144, ['144 mΩ', '360 mV', '900 mW'], 'ohm');

/* ------------------------------------------------------------------ */
/* Known-defect consistency checks (fail at baseline; fixed by P1.2)   */
/* ------------------------------------------------------------------ */

// Ch.1 L7 loop consistency: drops 16.0 V / 8.0 V over R1 / R2=8k must give ONE current
{
  const l = byId.get('ch1-electric-potential-voltage');
  const text = JSON.stringify(l ?? {});
  const m = text.match(/R1 \(([0-9.]+) kΩ\)/) || text.match(/R1 = ([0-9.]+)k/);
  const r1 = m ? parseFloat(m[1]) * 1000 : NaN;
  const i1 = 16.0 / r1;
  const i2 = 8.0 / 8000;
  record(
    'D01 ch1_l7 loop consistency',
    !isNaN(r1) && close(i1, i2, 0.001),
    `R1 parsed=${isNaN(r1) ? 'not found' : r1 + ' ohm'}; I via R1=${(i1 * 1000).toFixed(2)} mA vs I via R2=${(i2 * 1000).toFixed(2)} mA (must be equal in one series loop)`,
    true,
  );
}

// Foundational model-vs-worked-example split: each equation's stated result
// must equal the value the lesson's own worked example teaches.
{
  const cases: Array<{ lessonId: string; eqId: string; expected: number; tol: number; note: string }> = [
    { lessonId: 'lesson-ohms-law', eqId: 'eq-v', expected: 3.3, tol: 0.02, note: 'V' },
    { lessonId: 'lesson-ohms-law', eqId: 'eq-p', expected: 72.6, tol: 0.02, note: 'mW' },
    { lessonId: 'lesson-voltage-dividers', eqId: 'eq-vdiv', expected: 3.3, tol: 0.02, note: 'V' },
    { lessonId: 'lesson-voltage-dividers', eqId: 'eq-vthev', expected: 2.39, tol: 0.02, note: 'kOhm' },
    { lessonId: 'lesson-rc-filters', eqId: 'eq-tau', expected: 159, tol: 0.02, note: 'us' },
    { lessonId: 'lesson-rc-filters', eqId: 'eq-fc', expected: 1001, tol: 0.02, note: 'Hz' },
    { lessonId: 'lesson-opamps', eqId: 'eq-inv-gain', expected: -2.5, tol: 0.02, note: 'V' },
    { lessonId: 'lesson-opamps', eqId: 'eq-noninv-gain', expected: 2.75, tol: 0.02, note: 'V (computed from WE resistor pair + input)' },
  ];
  for (const c of cases) {
    const l = byId.get(c.lessonId);
    const eq = (l?.mathematicalModel || []).find((e: AnyLesson) => e.id === c.eqId);
    const numMatch = eq?.result ? String(eq.result).replace(/,/g, '').match(/-?[0-9]+(\.[0-9]+)?/) : null;
    const val = numMatch ? parseFloat(numMatch[0]) : NaN;
    record(
      `D02 ${c.lessonId}/${c.eqId} model==WE`,
      !isNaN(val) && close(val, c.expected, c.tol),
      `model result='${eq?.result}' (parsed ${val}) vs worked-example value ${c.expected} ${c.note}`,
      true,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Calculator engine at non-trivial inputs (hand-derived expectations) */
/* ------------------------------------------------------------------ */

function checkEngine(name: string, res: AnyLesson, expected: number, unitNote: string) {
  const val = res?.record?.result;
  record(name, res?.success === true && typeof val === 'number' && close(val, expected, 0.005), `engine=${val} vs hand-derived=${expected} ${unitNote}`);
}

checkEngine('E01 calcOhmsLawCurrent 12V/470ohm', calcOhmsLawCurrent({ value: 12, unit: 'V' } as AnyLesson, { value: 470, unit: 'ohm' } as AnyLesson), 12 / 470, 'A');
checkEngine('E02 calcVoltageDivider 24V 10k/10k', calcVoltageDivider({ value: 24, unit: 'V' } as AnyLesson, { value: 10, unit: 'kOhm' } as AnyLesson, { value: 10, unit: 'kOhm' } as AnyLesson), 12, 'V');
checkEngine('E03 calcLoadedVoltageDivider 10V 10k/10k RL=20k', calcLoadedVoltageDivider({ value: 10, unit: 'V' } as AnyLesson, { value: 10, unit: 'kOhm' } as AnyLesson, { value: 10, unit: 'kOhm' } as AnyLesson, { value: 20, unit: 'kOhm' } as AnyLesson), 4.0, 'V');
checkEngine('E04 calcParallelResistors 100||100', calcParallelResistors({ value: 100, unit: 'ohm' } as AnyLesson, { value: 100, unit: 'ohm' } as AnyLesson), 50, 'ohm');
checkEngine('E05 calcSeriesCapacitors 10u+10u', calcSeriesCapacitors({ value: 10, unit: 'uF' } as AnyLesson, { value: 10, unit: 'uF' } as AnyLesson), 5e-6, 'F');
checkEngine('E06 calcRCCutoff 15.9k/10nF', calcRCCutoff({ value: 15.9, unit: 'kOhm' } as AnyLesson, { value: 10, unit: 'nF' } as AnyLesson), 1 / (2 * Math.PI * 15900 * 10e-9), 'Hz');
checkEngine('E07 calcRCTimeConstant 15.9k/10nF', calcRCTimeConstant({ value: 15.9, unit: 'kOhm' } as AnyLesson, { value: 10, unit: 'nF' } as AnyLesson), 159e-6, 's');
checkEngine('E08 calcCapacitiveReactance 47uF@10kHz', calcCapacitiveReactance({ value: 10, unit: 'kHz' } as AnyLesson, { value: 47, unit: 'uF' } as AnyLesson), 1 / (2 * Math.PI * 1e4 * 47e-6), 'ohm');
checkEngine('E09 calcLEDResistor 5V Vf2.0 15mA', calcLEDResistor({ value: 5, unit: 'V' } as AnyLesson, { value: 2.0, unit: 'V' } as AnyLesson, { value: 15, unit: 'mA' } as AnyLesson), (5 - 2.0) / 0.015, 'ohm');

/* ------------------------------------------------------------------ */

console.log(lines.join('\n'));
console.log(`\nP1 NUMERICAL SAMPLE: ${pass} PASS / ${fail} FAIL / ${expectedFail} KNOWN-DEFECT (mode: ${FINAL ? 'final' : 'baseline'})`);
process.exit(fail > 0 ? 1 : 0);
