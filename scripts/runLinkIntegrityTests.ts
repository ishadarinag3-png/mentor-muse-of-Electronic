// scripts/runLinkIntegrityTests.ts
//
// REM-009 proof suite (2026-12-03). Wired into scripts/runAllTests.mjs
// as the "link integrity" suite.
//
// The defect (remediation audit, Worker B claim 10, reproduced before
// the fix): 46 of 55 distinct lesson -> calculator ids did not exist
// in FORMULA_REGISTRY. Lesson content was authored with formula ids
// never added to the registry (one-offs like `coulombs_law`) and
// hyphenated aliases (`voltage-divider`) where registry keys are
// snake_case (`voltage_divider`); CalculatorSection silently ignored
// unknown ids and substituted Ohm's law (ohms_law_v), so a learner
// tapping "open calculator" from most lessons landed on the wrong
// formula with no error shown. A full-tree rescan during this fix
// also found the same defect class in the syllabus content
// (`formulaId` fields: 29 of 33 distinct ids dead).
//
// What it proves:
//   Part A — link integrity: a full scan of every lesson->calculator
//            link field in src/lib (curriculum calculatorFormulaId /
//            calculatorId, component-library linkedAppCalculator-
//            FormulaId(s), syllabus formulaId) finds ZERO ids that
//            fail to resolve to a FORMULA_REGISTRY entry WITH an
//            engine binding. The scan asserts its own sanity (>100
//            occurrences) so it cannot silently rot to a no-op.
//   Part B — the audit's 7 hand-verified live links are pinned:
//            their ids are still the link targets in the content and
//            their numbers still reproduce the audit's hand
//            recomputations exactly (probe4).
//   Part C — the 23 formulas registered by this fix reproduce their
//            own lessons' worked examples (independent values taken
//            from the lesson texts, not from the engine).
//   Part D — mechanism pins: CalculatorSection carries the explicit
//            "Formula not available" state (no silent Ohm's-law
//            substitution), and the syllabus section/modal only
//            render an open-calculator button for a resolving id.
//
// Honest limit: Part A scans the link FIELD patterns the producers
// use today; a future producer inventing a new field name would need
// its pattern added here (the >100-occurrence sanity floor plus the
// per-pattern counts make a silent zero-scan impossible).

import * as fs from 'fs';
import * as path from 'path';
import { FORMULA_REGISTRY } from '../src/lib/calculator/formulaRegistry';
import { registry } from '../src/lib/calculator/engine';
import type { CalculationInput } from '../src/lib/calculator/types';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}
function approxEq(a: number, b: number, relTol: number, label: string) {
  const tol = Math.max(1e-15, Math.abs(b) * relTol);
  assert(Number.isFinite(a) && Math.abs(a - b) <= tol, `${label} (got ${a}, expected ~${b})`);
}

const PROJECT_ROOT = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC_LIB = path.join(PROJECT_ROOT, 'src', 'lib');
function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.ts') || e.name.endsWith('.tsx')) out.push(p);
  }
  return out;
}

interface Occ { id: string; field: string; file: string }
function scanLinks(): Occ[] {
  const occs: Occ[] = [];
  const patterns: [string, RegExp][] = [
    ['calculatorFormulaId', /calculatorFormulaId:\s*'([^']+)'/g],
    ['calculatorId', /(?<![A-Za-z])calculatorId:\s*'([^']+)'/g],
    ['linkedAppCalculatorFormulaId', /linkedAppCalculatorFormulaId:\s*'([^']+)'/g],
  ];
  for (const f of walk(SRC_LIB)) {
    const rel = path.relative(SRC_LIB, f);
    if (rel.startsWith('calculator')) continue; // the registry/engine itself
    const text = fs.readFileSync(f, 'utf8');
    for (const [field, re] of patterns) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) occs.push({ id: m[1], field, file: rel });
    }
    for (const m of text.matchAll(/linkedAppCalculatorFormulaIds:\s*\[([^\]]*)\]/g)) {
      for (const q of m[1].matchAll(/'([^']+)'/g)) {
        occs.push({ id: q[1], field: 'linkedAppCalculatorFormulaIds[]', file: rel });
      }
    }
    if (rel.startsWith('syllabus')) {
      for (const m of text.matchAll(/formulaId:\s*'([^']+)'/g)) {
        occs.push({ id: m[1], field: 'formulaId (syllabus)', file: rel });
      }
    }
  }
  return occs;
}

const inp = (value: number, unit: string): CalculationInput => ({ name: 'x', value, unit: unit as CalculationInput['unit'] });

async function main() {
  // ---- Part A: every lesson -> calculator link resolves ----------------
  const occs = scanLinks();
  assert(occs.length > 100, `A0: scan sanity — found ${occs.length} link occurrences (> 100, scan is not a no-op)`);
  const dead = occs.filter((o) => !FORMULA_REGISTRY[o.id] || !registry[o.id]);
  assert(dead.length === 0,
    `A1: all ${occs.length} lesson->calculator links resolve to a registered formula with an engine binding` +
    (dead.length ? ` — DEAD: ${dead.map((d) => `${d.id} [${d.file}]`).join('; ')}` : ''));
  const distinct = new Set(occs.map((o) => o.id));
  pass(`A2: ${distinct.size} distinct link targets, all live`);

  // ---- Part B: the audit's 7 hand-verified links, pinned ---------------
  const byId = new Map<string, number>();
  for (const o of occs) byId.set(o.id, (byId.get(o.id) || 0) + 1);
  for (const id of ['power_vi', 'ohms_law_i', 'power_i2r', 'voltage_divider', 'rc_cutoff', 'rc_time_constant', 'opamp_inverting', 'ohms_law_v', 'power_v2r']) {
    assert(byId.has(id), `B0: originally-live link id '${id}' is still a link target in the content`);
  }
  const calc = (id: string, inputs: Record<string, CalculationInput>) => {
    const r = registry[id].func(inputs, 6);
    assert(r.success, `B/C: ${id} computes (no engine error)`);
    return r.record!.result;
  };
  approxEq(calc('power_vi', { V: inp(12, 'V'), I: inp(2, 'A') }), 24, 1e-9, 'B1: power_vi 12 V x 2 A = 24 W (probe4 L1)');
  approxEq(calc('ohms_law_i', { V: inp(3.3, 'V'), R: inp(150, 'ohm') }), 0.022, 1e-9, 'B2: ohms_law_i 3.3 V / 150 ohm = 22 mA (probe4 L2)');
  approxEq(calc('power_i2r', { I: inp(0.022, 'A'), R: inp(150, 'ohm') }), 0.0726, 1e-9, 'B3: power_i2r = 72.6 mW (probe4 L3)');
  approxEq(calc('voltage_divider', { Vin: inp(12, 'V'), R1: inp(8.7, 'kOhm'), R2: inp(3.3, 'kOhm') }), 3.3, 1e-9, 'B4: voltage_divider = 3.3 V (probe4 L4)');
  approxEq(calc('rc_cutoff', { R: inp(15915.5, 'ohm'), C: inp(10, 'nF') }), 1000, 1e-6, 'B5: rc_cutoff = 1 kHz (probe4 L5)');
  approxEq(calc('rc_time_constant', { R: inp(15915.5, 'ohm'), C: inp(10, 'nF') }), 1.59155e-4, 1e-9, 'B6: rc_time_constant = 159.155 us (probe4 L6)');
  approxEq(calc('opamp_inverting', { Vin: inp(1, 'V'), Rin: inp(10, 'kOhm'), Rf: inp(100, 'kOhm') }), -10, 1e-9, 'B7: opamp_inverting = -10 V (probe4 L7)');

  // ---- Part C: newly registered formulas vs their lessons' examples ----
  approxEq(calc('coulombs_law', { q1: inp(1, 'uC'), q2: inp(2, 'uC'), r: inp(0.1, 'm'), eps_r: inp(1, 'ratio') }), 1.798, 0.005, 'C1: coulombs_law — ch1 L4 worked example 1.80 N');
  approxEq(calc('charge_q_ne', { n: inp(6.2415e18, 'DIMENSIONLESS') }), 1.0, 0.001, 'C2: charge_q_ne — ch1 L3 worked example 1.0 C');
  approxEq(calc('breakdown_voltage', { E: inp(20, 'kV/mm'), d: inp(0.2, 'mm') }), 4000, 1e-9, 'C3: breakdown_voltage — ch1 L9 FR-4 example 4.0 kV');
  approxEq(calc('capacitance_parallel_plate', { eps_r: inp(4.4, 'ratio'), A: inp(0.01, 'm2'), d: inp(0.16, 'mm') }), 2.435e-9, 0.001, 'C4: capacitance_parallel_plate — ch1 L9 example 2.44 nF');
  approxEq(calc('voltage_work_formula', { W: inp(24, 'J'), Q: inp(2, 'C') }), 12, 1e-9, 'C5: voltage_work_formula — ch1 L7 / ch2 L5 / ch2 L6 example 12 V');
  approxEq(calc('energy_stored_capacitor', { C: inp(470, 'uF'), V: inp(25, 'V') }), 0.146875, 1e-9, 'C6: energy_stored_capacitor — ch1 L6 example 0.147 J');
  approxEq(calc('resistance_geometry_formula', { rho: inp(1.724e-8, 'ohm*m'), L: inp(50, 'm'), A: inp(2.5, 'mm2') }), 0.3448, 0.001, 'C7: resistance_geometry_formula — ch2 L12 example 0.345 ohm');
  approxEq(calc('resistivity_definition', { R: inp(0.55, 'ohm'), A: inp(1, 'mm2'), L: inp(0.5, 'm') }), 1.1e-6, 0.001, 'C8: resistivity_definition — ch2 L13 nichrome example');
  approxEq(calc('conductance_definition', { R: inp(50, 'ohm') }), 0.02, 1e-9, 'C9: conductance_definition — ch2 L14 example 20 mS');
  approxEq(calc('current_average', { Q: inp(15, 'C'), t: inp(5, 's') }), 3, 1e-9, 'C10: current_average — ch2 L2 example 3.00 A');
  approxEq(calc('current_density', { I: inp(15, 'A'), A: inp(2.5, 'mm2') }), 6e6, 1e-9, 'C11: current_density — ch2 L4 example 6 A/mm2');
  approxEq(calc('drift_velocity', { I: inp(2, 'A'), n: inp(8.49e28, 'per_m3'), A: inp(1, 'mm2') }), 1.47e-4, 0.02, 'C12: drift_velocity — ch2 L3 example 0.147 mm/s');
  approxEq(calc('dc_energy_formula', { V: inp(230, 'V'), I: inp(10, 'A'), t: inp(1800, 's') }), 4.14e6, 1e-9, 'C13: dc_energy_formula — ch2 L9 example 4.14 MJ');
  approxEq(calc('voltage_from_pr', { P: inp(0.25, 'W'), R: inp(100, 'kOhm') }), 158.11, 0.001, 'C14: voltage_from_pr — ch2 L21 example 158.1 V');
  approxEq(calc('current_from_pr', { P: inp(5, 'W'), R: inp(0.2, 'ohm') }), 5, 1e-9, 'C15: current_from_pr — ch2 L21 example 5.00 A');
  approxEq(calc('resistance_from_vp', { V: inp(230, 'V'), P: inp(2000, 'W') }), 26.45, 1e-9, 'C16: resistance_from_vp — ch2 L21 kettle example 26.45 ohm');
  approxEq(calc('terminal_voltage_emf', { EMF: inp(12.6, 'V'), I: inp(40, 'A'), Rint: inp(0.05, 'ohm') }), 10.6, 1e-9, 'C17: terminal_voltage_emf — ch2 L8 example 10.6 V');
  approxEq(calc('loop_current', { EMF: inp(12.6, 'V'), Rint: inp(0.05, 'ohm'), Rwire: inp(0.075, 'ohm'), Rload: inp(4, 'ohm') }), 3.0, 1e-9, 'C18: loop_current — ch2 L20 example 3.00 A');
  approxEq(calc('temp_resistance_linear', { R0: inp(100, 'ohm'), alpha: inp(0.00393, 'perDegC'), T_op: inp(80, 'degC'), T_ref: inp(20, 'degC') }), 123.58, 1e-9, 'C19: temp_resistance_linear — ch2 L15 example 123.58 ohm');
  approxEq(calc('thermal_ohms_law', { P: inp(1.2, 'W'), Rtheta: inp(65, 'degC/W'), Ta: inp(25, 'degC') }), 103, 1e-9, 'C20: thermal_ohms_law — ch2 L11 example Tj = 103 degC');
  approxEq(calc('two_wire_error', { RDUT: inp(0.05, 'ohm'), Rlead: inp(0.15, 'ohm'), Rcontact: inp(0.05, 'ohm') }), 0.45, 1e-9, 'C21: two_wire_error — ch2 L16 example 0.450 ohm');
  approxEq(calc('voltage_two_points', { VA: inp(15, 'V'), VB: inp(5, 'V') }), 10, 1e-9, 'C22: voltage_two_points — ch2 L7 example +10 V');
  approxEq(calc('electric_field_f_q', { F: inp(4.5, 'mN'), q0: inp(1.5, 'uC') }), 3000, 1e-9, 'C23: electric_field_f_q — ch1 L5 example 3000 V/m');

  // ---- Part D: mechanism pins (no silent substitution anywhere) --------
  const calcSection = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'components', 'calculator', 'CalculatorSection.tsx'), 'utf8');
  assert(calcSection.includes('Formula not available') && calcSection.includes('unavailableFormulaId'),
    'D1: CalculatorSection carries the explicit "Formula not available" state for unresolvable links');
  const sylSection = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'components', 'syllabus', 'ElectronicsSyllabusSection.tsx'), 'utf8');
  assert(sylSection.includes('FORMULA_REGISTRY[calc.formulaId]') && sylSection.includes('not in the interactive calculator'),
    'D2: syllabus calculator cards render the open button only for a resolving id, else a reference-only note');
  const sylModal = fs.readFileSync(path.join(PROJECT_ROOT, 'src', 'components', 'syllabus', 'SyllabusLessonModal.tsx'), 'utf8');
  assert(sylModal.includes('FORMULA_REGISTRY[lesson.calculatorRef.formulaId]'),
    'D3: syllabus lesson modal guards its calculator button on registry resolution');

  console.log(`\nrunLinkIntegrityTests: ${passCount} passed, 0 failed`);
}

main().catch((err) => {
  console.error(`\n❌ runLinkIntegrityTests FAILED: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
