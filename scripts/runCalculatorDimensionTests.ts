// scripts/runCalculatorDimensionTests.ts
//
// REM-006 / REM-017 proof suite (2026-12-01). Wired into
// scripts/runAllTests.mjs as the "calculator dimensions" suite.
//
// The defects (remediation audit, Worker B claims 1–2, both
// reproduced before the fix):
//   1. The calculator engine's dimensionalValidation.valid was
//      hard-coded true in createTraceRecord — a current supplied in
//      farads produced "200 V, dimensionally valid".
//   2. Both unit parsers silently normalised unknown units to ×1:
//      normalize(5, 'furlong') === 5, toSIValue(5, 'kV', 'RESISTANCE')
//      === 5, parseQuantityString('10 zork', 'RESISTANCE') accepted
//      "as" a resistance.
//
// What it proves:
//   Part A — the audit's exact cases now fail with reasons naming
//            the expected vs actual dimensions; the correct control
//            case still computes 200 V with a genuinely-earned
//            dimensionalValidation { valid: true, dimension }.
//   Part B — exhaustive dispatch sweep: for EVERY formula in the
//            engine registry, correct-dimension inputs succeed with
//            valid: true and the registry's output dimension, and
//            swapping ANY single variable to a wrong-dimension unit
//            fails the whole calculation. (This is also what proves
//            every engine path threads the real check into the
//            record — createTraceRecord's fallback stamp is
//            fail-closed, so a forgotten path would show
//            valid: false here.)
//   Part C — calculator normalize(): every one of the 70 legitimate
//            units converts with exactly its UNIT_FACTORS factor
//            (table-driven); unknown units throw.
//   Part D — workbench toSIValue(): every alias of every dimension
//            converts with exactly its table factor, prefix
//            constructions resolve as before, 'R'/'r' are real
//            resistance aliases now, and unknown / wrong-dimension
//            units throw. NaN still passes through as NaN.
//   Part E — parseQuantityString()/parseEngineeringValue(): the
//            legitimate string vocabulary parses to exactly the
//            values it did before (incl. '10R' → 10 Ω RESISTANCE and
//            '10kR' → 10 000 Ω RESISTANCE — the number never changed,
//            only the previously-wrong VOLTAGE label is corrected);
//            unknown units throw with and without a default
//            dimension.
//   Part F — numeric anchors: hand-verified results from the audit's
//            live-link set are unchanged, and the op-amp optional
//            rail/Vin inputs are dimensionally checked too.
//
// Honest limit: byte-identity of the full result records for all 39
// formulas (and of both parsers' full legitimate vocabularies) was
// proven by a before/after corpus diff during the fix and is
// recorded in REMEDIATION-FIX-DIMENSIONS-REPORT.md; this suite pins
// the behavioural contract (validation outcomes + anchor numbers),
// not every serialized byte.

import { registry } from '../src/lib/calculator/engine';
import { FORMULA_REGISTRY } from '../src/lib/calculator/formulaRegistry';
import { normalize, UNIT_FACTORS, UNIT_DIMENSIONS } from '../src/lib/calculator/units';
import type { CalculationInput, Unit } from '../src/lib/calculator/types';
import {
  toSIValue,
  parseQuantityString,
  DIMENSION_UNITS,
} from '../src/lib/workbench/units/unitEngine';
import type { UnitDimension } from '../src/lib/workbench/types';
import { parseEngineeringValue } from '../src/lib/workbench/math/engine';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}
function assertThrows(fn: () => unknown, label: string) {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  assert(threw, label);
}
function approx(a: number, b: number, label: string) {
  const tol = Math.max(1e-12, Math.abs(b) * 1e-9);
  assert(Number.isFinite(a) && Math.abs(a - b) <= tol, `${label} (got ${a}, expected ${b})`);
}

const inp = (name: string, value: number, unit: string): CalculationInput =>
  ({ name, value, unit: unit as Unit });

async function main() {
  // ---- Part A: the audit's exact cases --------------------------------
  const auditF = registry['ohms_law_v'].func(
    { I: inp('I', 2, 'F'), R: inp('R', 100, 'ohm') }, 4);
  assert(auditF.success === false, 'A1: current in farads is rejected');
  assert(
    /Dimensional mismatch for Current \(I\): this formula requires a CURRENT quantity, but the unit 'F' is a CAPACITANCE unit/.test(auditF.error || ''),
    'A2: the reason names expected CURRENT vs actual CAPACITANCE');

  const auditV = registry['ohms_law_v'].func(
    { I: inp('I', 2, 'V'), R: inp('R', 100, 'ohm') }, 4);
  assert(auditV.success === false && /VOLTAGE unit/.test(auditV.error || ''),
    'A3: current in volts is rejected (VOLTAGE vs CURRENT)');

  const control = registry['ohms_law_v'].func(
    { I: inp('I', 2, 'A'), R: inp('R', 100, 'ohm') }, 4);
  assert(control.success === true && control.record?.result === 200,
    'A4: control case still computes exactly 200 V');
  assert(
    control.record?.dimensionalValidation.valid === true &&
      control.record?.dimensionalValidation.dimension === 'VOLTAGE',
    'A5: control record carries an earned dimensionalValidation {valid: true, VOLTAGE}');

  const crossCheck = registry['ohms_law_i'].func(
    { V: inp('V', 10, 'A'), R: inp('R', 100, 'ohm') }, 4);
  assert(crossCheck.success === false && /requires a VOLTAGE quantity, but the unit 'A' is a CURRENT unit/.test(crossCheck.error || ''),
    'A6: V = I·R family checked the other way — voltage in amperes rejected with reason');

  const unknown = registry['ohms_law_v'].func(
    { I: inp('I', 2, 'furlong'), R: inp('R', 100, 'ohm') }, 4);
  assert(unknown.success === false && /Unknown unit 'furlong'/.test(unknown.error || ''),
    'A7: an unknown unit in the engine is a clear error, not a silent ×1');

  // ---- Part B: exhaustive dispatch sweep ------------------------------
  const VALS: Record<string, number> = {
    Vsupply: 9, Vled: 2, Iled: 20, N: 8, beta: 100, IB: 10,
    Vref: 5, Vin: 12, VsupPos: 15, VsupNeg: -15, T: 0.5,
  };
  const WRONG_CANDIDATES = ['F', 'A', 'V', 'ohm', 'Hz', 's'];
  let sweepCases = 0;
  for (const [id, entry] of Object.entries(registry)) {
    const meta = FORMULA_REGISTRY[id];
    const buildInputs = () => {
      const inputs: Record<string, CalculationInput> = {};
      for (const v of meta.variables) {
        inputs[v.symbol] = inp(v.symbol, VALS[v.symbol] ?? 2.5, v.defaultUnit);
      }
      if (id === 'non_inverting_opamp') {
        inputs['Vin'] = inp('Vin', 1, 'V');
        inputs['VsupPos'] = inp('VsupPos', 15, 'V');
        inputs['VsupNeg'] = inp('VsupNeg', -15, 'V');
      }
      return inputs;
    };
    const okRes = entry.func(buildInputs(), 4);
    assert(okRes.success === true, `B: ${id} accepts its correct-dimension inputs`);
    assert(
      okRes.record?.dimensionalValidation.valid === true &&
        okRes.record?.dimensionalValidation.dimension === meta.outputDimension,
      `B: ${id} record validation is {valid: true, ${meta.outputDimension}}`);
    sweepCases += 1;
    for (const v of meta.variables) {
      const wrong = WRONG_CANDIDATES.find((u) => UNIT_DIMENSIONS[u as Unit] !== v.dimension);
      const inputs = buildInputs();
      inputs[v.symbol] = inp(v.symbol, VALS[v.symbol] ?? 2.5, wrong as string);
      const badRes = entry.func(inputs, 4);
      assert(badRes.success === false,
        `B: ${id} rejects ${v.symbol} supplied in '${wrong}' (${v.dimension} required)`);
      sweepCases += 1;
    }
  }
  pass(`B: dispatch sweep covered ${sweepCases} cases across ${Object.keys(registry).length} formulas`);

  // Dimension — not the narrower acceptedUnits list — is the contract:
  const gohm = registry['ohms_law_v'].func(
    { I: inp('I', 3, 'uA'), R: inp('R', 2, 'Gohm') }, 4);
  assert(gohm.success === true && gohm.record?.result === 6000,
    'B-extra: Gohm (correct dimension, outside acceptedUnits) still computes 3 µA × 2 GΩ = 6000 V');
  const rads = registry['freq_to_period'].func({ f: inp('f', 100, 'rad/s') }, 4);
  assert(rads.success === true, 'B-extra: rad/s (FREQUENCY) still accepted for frequency');

  // ---- Part C: calculator normalize() ---------------------------------
  let normalizeCases = 0;
  for (const [unit, factor] of Object.entries(UNIT_FACTORS)) {
    assert(normalize(3.7, unit as Unit) === 3.7 * factor,
      `C: normalize(3.7, '${unit}') === 3.7 × ${factor}`);
    normalizeCases += 1;
  }
  pass(`C: all ${normalizeCases} legitimate calculator units convert identically`);
  for (const bad of ['furlong', 'smoot', '', 'ΩΩ', 'ohms', 'kWh']) {
    assertThrows(() => normalize(5, bad as Unit), `C: normalize(5, '${bad}') throws`);
  }
  assert(Number.isNaN(normalize(NaN, 'V')), 'C: normalize(NaN, V) stays NaN (engine rejects it upstream)');

  // ---- Part D: workbench toSIValue() ----------------------------------
  let aliasCases = 0;
  for (const [dim, data] of Object.entries(DIMENSION_UNITS)) {
    for (const [alias, mult] of Object.entries(data.aliases)) {
      assert(toSIValue(2.5, alias, dim as UnitDimension) === 2.5 * mult,
        `D: toSIValue(2.5, '${alias}', ${dim}) === ${2.5 * mult}`);
      aliasCases += 1;
    }
  }
  pass(`D: all ${aliasCases} workbench aliases convert identically`);
  const prefixes: [string, UnitDimension, number][] = [
    ['TV', 'VOLTAGE', 2.5 * 1e12], ['GV', 'VOLTAGE', 2.5 * 1e9], ['fV', 'VOLTAGE', 2.5 * 1e-15],
    ['TW', 'POWER', 2.5 * 1e12], ['GJ', 'ENERGY', 2.5 * 1e9], ['THz', 'FREQUENCY', 2.5 * 1e12],
    ['kS', 'CONDUCTANCE', 2.5 * 1e3], ['TS', 'CONDUCTANCE', 2.5 * 1e12],
  ];
  for (const [u, d, expected] of prefixes) {
    assert(toSIValue(2.5, u, d) === expected, `D: prefix construction toSIValue(2.5, '${u}', ${d}) === ${expected}`);
  }
  assert(toSIValue(10, 'R', 'RESISTANCE') === 10 && toSIValue(10, 'r', 'RESISTANCE') === 10,
    "D: 'R'/'r' are real RESISTANCE aliases (×1 by definition, not by fall-through)");
  assertThrows(() => toSIValue(5, 'kV', 'RESISTANCE'), "D: toSIValue(5, 'kV', 'RESISTANCE') throws (wrong dimension)");
  assertThrows(() => toSIValue(5, 'furlong', 'RESISTANCE'), "D: toSIValue(5, 'furlong', 'RESISTANCE') throws");
  assertThrows(() => toSIValue(5, 'zork', 'VOLTAGE'), "D: toSIValue(5, 'zork', 'VOLTAGE') throws");
  assertThrows(() => toSIValue(5, '', 'RESISTANCE'), "D: toSIValue(5, '', 'RESISTANCE') throws");
  assertThrows(() => toSIValue(5, 'R', 'VOLTAGE'), "D: toSIValue(5, 'R', 'VOLTAGE') throws ('R' is resistance-only)");
  assert(Number.isNaN(toSIValue(NaN, 'kΩ', 'RESISTANCE')), 'D: toSIValue(NaN, kΩ, RESISTANCE) stays NaN');

  // ---- Part E: parseQuantityString / parseEngineeringValue ------------
  const legit: [string, UnitDimension | undefined, number, string | undefined][] = [
    ['12V', undefined, 12, 'VOLTAGE'],
    ['4.7kΩ', undefined, 4700, 'RESISTANCE'],
    ['100uF', undefined, 1e-4, 'CAPACITANCE'],
    ['20 mA', undefined, 0.02, 'CURRENT'],
    ['10k', undefined, 10000, 'RESISTANCE'],
    ['10K', 'RESISTANCE', 10000, 'RESISTANCE'],
    ['10K', 'TEMPERATURE', 10, 'TEMPERATURE'],
    ['100fF', undefined, 1e-13, 'CAPACITANCE'],
    ['100F', undefined, 100, 'CAPACITANCE'],
    ['100pF', undefined, 1e-10, 'CAPACITANCE'],
    ['1MΩ', undefined, 1e6, 'RESISTANCE'],
    ['50Hz', undefined, 50, 'FREQUENCY'],
    ['10mH', undefined, 0.01, 'INDUCTANCE'],
    ['470', undefined, 470, undefined],
    ['470', 'RESISTANCE', 470, 'RESISTANCE'],
    ['10%', undefined, 0.1, 'RATIO'],
    ['90deg', undefined, 90, 'ANGLE'],
    ['5ppm', undefined, 5e-6, 'RATIO'],
    ['2Wh', undefined, 7200, 'ENERGY'],
    ['1kWh', undefined, 3.6e6, 'ENERGY'],
    ['10min', undefined, 600, 'TIME'],
    ['100 ohm', undefined, 100, 'RESISTANCE'],
    ['10R', undefined, 10, 'RESISTANCE'],
    ['10R', 'RESISTANCE', 10, 'RESISTANCE'],
    ['10kR', undefined, 10000, 'RESISTANCE'],
    ['10kV', 'RESISTANCE', 10000, 'VOLTAGE'],
    ['10TV', 'VOLTAGE', 1e13, 'VOLTAGE'],
    ['2.5kΩ', 'RESISTANCE', 2500, 'RESISTANCE'],
  ];
  for (const [s, dim, expected, expectedDim] of legit) {
    const r = parseQuantityString(s, dim);
    approx(r.valueSI, expected, `E: parseQuantityString('${s}'${dim ? `, ${dim}` : ''}) value`);
    assert(r.dimension === expectedDim,
      `E: parseQuantityString('${s}') dimension is ${expectedDim} (got ${r.dimension})`);
  }
  for (const [s, dim] of [['10 zork', 'RESISTANCE'], ['10 zork', undefined], ['10 furlongs', undefined], ['10 ΩΩ', undefined], ['10 ohms', 'RESISTANCE'], ['500mAh', undefined]] as [string, UnitDimension | undefined][]) {
    assertThrows(() => parseQuantityString(s, dim), `E: parseQuantityString('${s}'${dim ? `, ${dim}` : ''}) throws`);
  }
  approx(parseEngineeringValue('4k7', 'RESISTANCE').valueSI, 4700, "E: parseEngineeringValue('4k7') still 4700 Ω");
  approx(parseEngineeringValue('2R2', 'RESISTANCE').valueSI, 2.2, "E: parseEngineeringValue('2R2') still 2.2 Ω");
  assertThrows(() => parseEngineeringValue('10 zork', 'RESISTANCE'),
    "E: parseEngineeringValue('10 zork', 'RESISTANCE') throws");

  // ---- Part F: numeric anchors + optional-input checks -----------------
  const divider = registry['voltage_divider'].func(
    { Vin: inp('Vin', 12, 'V'), R1: inp('R1', 1, 'kOhm'), R2: inp('R2', 1, 'kOhm') }, 4);
  assert(divider.success === true && divider.record?.result === 6,
    'F: voltage divider anchor unchanged (12 V, 1k/1k → 6 V)');
  const tau = registry['rc_time_constant'].func(
    { R: inp('R', 1, 'kOhm'), C: inp('C', 1, 'uF') }, 4);
  assert(tau.success === true && tau.record?.result === 0.001,
    'F: RC time-constant anchor unchanged (1 kΩ × 1 µF → 1 ms)');
  const sat = registry['opamp_inverting'].func(
    { Vin: inp('Vin', 5, 'V'), Rin: inp('Rin', 1, 'kOhm'), Rf: inp('Rf', 100, 'kOhm') }, 4);
  assert(sat.success === true && Math.abs((sat.record?.result ?? 0) - -13.8) < 1e-9,
    'F: op-amp saturation anchor unchanged (−13.8 V at default rails)');
  const badRail = registry['opamp_inverting'].func(
    { Vin: inp('Vin', 5, 'V'), Rin: inp('Rin', 1, 'kOhm'), Rf: inp('Rf', 100, 'kOhm'), VsupPos: inp('VsupPos', 15, 'A'), VsupNeg: inp('VsupNeg', -15, 'V') }, 4);
  assert(badRail.success === false && /Positive supply rail/.test(badRail.error || ''),
    'F: a supply rail supplied in amperes is rejected');
  const badVin = registry['non_inverting_opamp'].func(
    { Rf: inp('Rf', 10, 'kOhm'), Rg: inp('Rg', 1, 'kOhm'), Vin: inp('Vin', 1, 'F') }, 4);
  assert(badVin.success === false && /Vin/.test(badVin.error || ''),
    'F: non-inverting optional Vin supplied in farads is rejected');
  const nanCase = registry['ohms_law_v'].func(
    { I: inp('I', NaN, 'A'), R: inp('R', 100, 'ohm') }, 4);
  const infCase = registry['ohms_law_v'].func(
    { I: inp('I', Infinity, 'A'), R: inp('R', 100, 'ohm') }, 4);
  assert(nanCase.success === false && infCase.success === false,
    'F: NaN / Infinity values remain rejected (unchanged upstream guard)');

  console.log(`\nrunCalculatorDimensionTests: ${passCount} passed, 0 failed`);
}

main().catch((err) => {
  console.error(`\n❌ runCalculatorDimensionTests FAILED: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
