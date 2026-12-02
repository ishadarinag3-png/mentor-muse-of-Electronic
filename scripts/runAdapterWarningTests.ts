// scripts/runAdapterWarningTests.ts
//
// REM-008 / REM-021 proof suite (2026-12-02). Wired into
// scripts/runAllTests.mjs as the "adapter warnings" suite.
//
// The defects (remediation audit, Worker B claims 8–9, both
// reproduced before the fix):
//   1. REM-021 — solveCircuitMNA stamps only RESISTOR /
//      VOLTAGE_SOURCE / AC_VOLTAGE_SOURCE / CURRENT_SOURCE; other
//      elements are excluded, yet `validation` was computed solely
//      from the stamped subset and carried no completeness signal:
//      10 V + 100 Ω + a CAPACITOR reported kcl/kvl/power all-true
//      with nothing in `validation` saying the solve was partial.
//      (The exclusion itself was disclosed in safetyNotices /
//      statusNotes since C3-31(e) — what was missing was the flag.)
//   2. REM-008 — the engineering adapter solveMNA_DC rebuilt a
//      fresh 4-item statusNotes array and dropped the engine's
//      safetyNotices entirely; CircuitAnalysisResult had no
//      safetyNotices field at all. The audit's DIODE circuit came
//      back all-valid with no D1 branch, no notice, and no note
//      mentioning the diode — an unmodelled device vanished
//      silently, and even modelled warnings (resistor overheating)
//      were discarded.
//
// What it proves:
//   Part A — REM-021 engine: the audit's capacitor circuit now
//            reports validation.complete === false (kcl/kvl/power
//            still true — they describe the modelled subset), the
//            C3-31(e) notice still names C1 (CAPACITOR), and the
//            numbers are the pre-fix numbers.
//   Part B — REM-008 adapter: the audit's diode circuit now
//            carries safetyNotices with the UNSUPPORTED_COMPONENT_TYPE
//            notice naming D1 (DIODE), validation.complete ===
//            false, and an appended status note naming D1 — while
//            every number and the four original status notes are
//            byte-identical to the pre-fix result.
//   Part C — modelled-but-warning: a 10 W resistor (overheating
//            WARNING) is forwarded through the adapter, and
//            validation.complete stays true — a warning about a
//            fully modelled circuit is not an incomplete solve.
//   Part D — clean adapter circuit: full result identical to the
//            pre-fix baseline (numbers, the four status notes),
//            safetyNotices [], validation.complete === true.
//   Part E — clean engine circuit: validation numbers, status
//            notes and empty safetyNotices identical to baseline,
//            with complete === true added.
//   Part F — several unsupported elements through the adapter are
//            all named (capacitor + inductor), neither is solved,
//            and complete === false.
//
// Honest limit: byte-identity for the clean circuits is pinned
// against the pre-fix probe outputs recorded in the remediation
// audit (probe3) and re-captured during this fix; the suite pins
// the behavioural contract, not every serialized byte of every
// possible circuit.

import { solveCircuitMNA } from '../src/lib/workbench/solvers/mnaEngine';
import { solveMNA_DC } from '../src/lib/engineering/solver/mnaDC';
import type { Circuit } from '../src/lib/engineering/core/types';
import type { WorkbenchComponent } from '../src/lib/workbench/types';

let passCount = 0;
function pass(label: string) {
  passCount += 1;
  console.log(`✅ PASS: ${label}`);
}
function assert(cond: unknown, label: string) {
  if (!cond) throw new Error(`ASSERT FAILED: ${label}`);
  pass(label);
}
function approx(a: number, b: number, label: string) {
  const tol = Math.max(1e-12, Math.abs(b) * 1e-9);
  assert(Number.isFinite(a) && Math.abs(a - b) <= tol, `${label} (got ${a}, expected ${b})`);
}

const wb = (c: Partial<WorkbenchComponent> & { id: string; name: string; type: WorkbenchComponent['type'] }): WorkbenchComponent =>
  ({ value: 0, unit: '', nodeA: 'A', nodeB: 'GND', ...c } as WorkbenchComponent);

async function main() {
  // ---- Part A: REM-021 — engine, audit's capacitor case ------------------
  const engCap = solveCircuitMNA({ groundNode: 'GND', components: [
    wb({ id: 'vs1', name: 'Vs', type: 'VOLTAGE_SOURCE', value: 10, unit: 'V', nodeA: 'A', nodeB: 'GND' }),
    wb({ id: 'r1', name: 'R1', type: 'RESISTOR', value: 100, unit: 'Ω', nodeA: 'A', nodeB: 'GND' }),
    wb({ id: 'c1', name: 'C1', type: 'CAPACITOR', value: 1e-6, unit: 'F', nodeA: 'A', nodeB: 'GND' }),
  ]});
  assert(engCap.validation.complete === false,
    'A1: engine validation.complete === false when a capacitor is excluded');
  assert(engCap.validation.kclValid === true && engCap.validation.kvlValid === true && engCap.validation.powerBalanced === true,
    'A2: kcl/kvl/power still true — they describe the modelled subset, now labelled partial by A1');
  const capNotice = engCap.safetyNotices.find(n => n.hazard === 'UNSUPPORTED_COMPONENT_TYPE');
  assert(capNotice !== undefined && capNotice.message.includes('C1 (CAPACITOR)'),
    'A3: the C3-31(e) safety notice still names C1 (CAPACITOR)');
  assert(!('C1' in engCap.branchCurrents) && !('C1' in engCap.powerDissipation),
    'A4: the excluded capacitor has no branch/power records');
  approx(engCap.branchCurrents['R1'], 0.1, 'A5: modelled numbers unchanged — I_R1');
  approx(engCap.validation.powerGenerated, 1, 'A6: modelled numbers unchanged — power generated');
  approx(engCap.validation.powerDissipated, 1, 'A7: modelled numbers unchanged — power dissipated');

  // ---- Part B: REM-008 — adapter, audit's diode case ---------------------
  const diodeCircuit: Circuit = { nodes: ['A', 'GND'], components: [
    { id: 'V1', type: 'VOLTAGE_SOURCE', nodes: ['A', 'GND'], value: 10, unit: 'V' },
    { id: 'R1', type: 'RESISTOR', nodes: ['A', 'GND'], value: 100, unit: 'Ω' },
    { id: 'D1', type: 'DIODE', nodes: ['A', 'GND'], value: 0.7, unit: 'V' },
  ]};
  const adDiode = solveMNA_DC(diodeCircuit);
  assert(Array.isArray(adDiode.safetyNotices),
    'B1: adapter result now carries a safetyNotices array');
  const diodeNotice = adDiode.safetyNotices.find(n => n.hazard === 'UNSUPPORTED_COMPONENT_TYPE');
  assert(diodeNotice !== undefined && diodeNotice.severity === 'CAUTION' && diodeNotice.message.includes('D1 (DIODE)'),
    'B2: the unsupported notice is forwarded and names D1 (DIODE)');
  assert(diodeNotice !== undefined && diodeNotice.recommendation.length > 0,
    'B3: the forwarded notice keeps its recommendation');
  assert(adDiode.validation.complete === false,
    'B4: adapter validation.complete === false for the partial solve');
  assert(adDiode.statusNotes.some(n => n.includes('D1') && /not stamped|Unsupported/.test(n)),
    'B5: an appended engine status note names D1 as not stamped / unsupported');
  assert(adDiode.validation.kclValid === true && adDiode.validation.kvlValid === true &&
         adDiode.validation.powerBalanced === true && adDiode.validation.powerError === 0,
    'B6: subset validation flags unchanged from the pre-fix result');
  approx(adDiode.nodeVoltages['A'], 10, 'B7: numbers unchanged — V(A)');
  approx(adDiode.branchCurrents['I_V1'], -0.1, 'B8: numbers unchanged — I_V1 (passive sign)');
  approx(adDiode.branchCurrents['I_R1'], 0.1, 'B9: numbers unchanged — I_R1');
  approx(adDiode.powerDissipation['P_V1'], -1, 'B10: numbers unchanged — P_V1');
  approx(adDiode.powerDissipation['P_R1'], 1, 'B11: numbers unchanged — P_R1');
  assert(!('I_D1' in adDiode.branchCurrents) && !('P_D1' in adDiode.powerDissipation),
    'B12: the diode is excluded from the solve (named in B2/B5, not silently solved)');
  assert(JSON.stringify(adDiode.statusNotes.slice(0, 4)) === JSON.stringify([
    'Numerical DC MNA Solver Completed.',
    'Power Generated: 1000.00 mW',
    'Power Dissipated: 1000.00 mW',
    'Max KCL/KVL Residual: 0.00e+0 A/V',
  ]), 'B13: the four original engineering status notes are byte-identical and still first');

  // ---- Part C: modelled-but-warning through the adapter ------------------
  const hotCircuit: Circuit = { nodes: ['A', 'GND'], components: [
    { id: 'V1', type: 'VOLTAGE_SOURCE', nodes: ['A', 'GND'], value: 10, unit: 'V' },
    { id: 'R1', type: 'RESISTOR', nodes: ['A', 'GND'], value: 10, unit: 'Ω' },
  ]};
  const adHot = solveMNA_DC(hotCircuit);
  const hotNotice = adHot.safetyNotices.find(n => n.hazard === 'RESISTOR_OVERHEATING');
  assert(hotNotice !== undefined && hotNotice.severity === 'WARNING' && hotNotice.message.includes('R1'),
    'C1: the resistor-overheating WARNING is forwarded through the adapter and names R1');
  assert(adHot.validation.complete === true,
    'C2: a fully modelled circuit with a warning is still complete === true');
  approx(adHot.branchCurrents['I_R1'], 1, 'C3: numbers unchanged — I_R1 = 1 A');
  approx(adHot.powerDissipation['P_R1'], 10, 'C4: numbers unchanged — P_R1 = 10 W');

  // ---- Part D: clean adapter circuit — pre-fix byte-identity -------------
  const cleanCircuit: Circuit = { nodes: ['GND', 'N1', 'N2'], components: [
    { id: 'VS', type: 'VOLTAGE_SOURCE', nodes: ['N1', 'GND'], value: 10, unit: 'V' },
    { id: 'R1', type: 'RESISTOR', nodes: ['N1', 'N2'], value: 100, unit: 'Ω' },
    { id: 'R2', type: 'RESISTOR', nodes: ['N2', 'GND'], value: 100, unit: 'Ω' },
  ]};
  const adClean = solveMNA_DC(cleanCircuit);
  assert(JSON.stringify(adClean.nodeVoltages) === JSON.stringify({ GND: 0, N1: 10, N2: 5 }),
    'D1: clean nodeVoltages identical to the pre-fix baseline');
  assert(JSON.stringify(adClean.branchCurrents) === JSON.stringify({ I_VS: -0.05, I_R1: 0.05, I_R2: 0.05 }),
    'D2: clean branchCurrents identical to the pre-fix baseline');
  assert(JSON.stringify(adClean.powerDissipation) === JSON.stringify({ P_VS: -0.5, P_R1: 0.25, P_R2: 0.25 }),
    'D3: clean powerDissipation identical to the pre-fix baseline');
  assert(JSON.stringify(adClean.statusNotes) === JSON.stringify([
    'Numerical DC MNA Solver Completed.',
    'Power Generated: 500.00 mW',
    'Power Dissipated: 500.00 mW',
    'Max KCL/KVL Residual: 0.00e+0 A/V',
  ]), 'D4: clean statusNotes identical to the pre-fix baseline (no notes appended)');
  assert(Array.isArray(adClean.safetyNotices) && adClean.safetyNotices.length === 0,
    'D5: clean circuit forwards an empty safetyNotices array');
  assert(adClean.validation.complete === true && adClean.validation.kclValid === true &&
         adClean.validation.kvlValid === true && adClean.validation.powerBalanced === true &&
         adClean.validation.powerError === 0,
    'D6: clean validation is all-true, now including complete === true');

  // ---- Part E: clean engine circuit — pre-fix byte-identity --------------
  const engClean = solveCircuitMNA({ groundNode: 'GND', components: [
    wb({ id: 'vs', name: 'VS', type: 'VOLTAGE_SOURCE', value: 10, unit: 'V', nodeA: 'N1', nodeB: 'GND' }),
    wb({ id: 'r1', name: 'R1', type: 'RESISTOR', value: 100, unit: 'Ω', nodeA: 'N1', nodeB: 'N2' }),
    wb({ id: 'r2', name: 'R2', type: 'RESISTOR', value: 100, unit: 'Ω', nodeA: 'N2', nodeB: 'GND' }),
  ]});
  assert(engClean.validation.complete === true,
    'E1: clean engine solve reports complete === true');
  approx(engClean.validation.powerGenerated, 0.5, 'E2: engine numbers unchanged — power generated');
  approx(engClean.validation.powerDissipated, 0.5, 'E3: engine numbers unchanged — power dissipated');
  assert(engClean.validation.powerError === 0 && engClean.validation.numericalResidual === 0,
    'E4: engine numbers unchanged — zero power error and residual');
  assert(engClean.safetyNotices.length === 0,
    'E5: clean engine solve has no safety notices');
  assert(JSON.stringify(engClean.statusNotes) === JSON.stringify([
    'MNA solved 2 node voltages and 1 voltage-source branch currents.',
    'KCL Conservation: VERIFIED (max node residual = 0.00e+0 A)',
    'KVL Loop Consistency: VERIFIED (max branch residual = 0.00e+0 V)',
    'Power Balance: Supplied 500 mW vs Absorbed 500 mW (ΔP = 0.00e+0 W)',
  ]), 'E6: clean engine statusNotes identical to the pre-fix baseline');

  // ---- Part F: several unsupported elements through the adapter ----------
  const multiCircuit: Circuit = { nodes: ['A', 'GND'], components: [
    { id: 'V1', type: 'VOLTAGE_SOURCE', nodes: ['A', 'GND'], value: 10, unit: 'V' },
    { id: 'R1', type: 'RESISTOR', nodes: ['A', 'GND'], value: 100, unit: 'Ω' },
    { id: 'C1', type: 'CAPACITOR', nodes: ['A', 'GND'], value: 1e-6, unit: 'F' },
    { id: 'L1', type: 'INDUCTOR', nodes: ['A', 'GND'], value: 1e-3, unit: 'H' },
  ]};
  const adMulti = solveMNA_DC(multiCircuit);
  const multiNotice = adMulti.safetyNotices.find(n => n.hazard === 'UNSUPPORTED_COMPONENT_TYPE');
  assert(multiNotice !== undefined && multiNotice.message.includes('C1 (CAPACITOR)') && multiNotice.message.includes('L1 (INDUCTOR)'),
    'F1: one notice names both excluded elements — C1 (CAPACITOR) and L1 (INDUCTOR)');
  assert(adMulti.validation.complete === false,
    'F2: complete === false with two excluded elements');
  assert(!('I_C1' in adMulti.branchCurrents) && !('I_L1' in adMulti.branchCurrents) &&
         !('P_C1' in adMulti.powerDissipation) && !('P_L1' in adMulti.powerDissipation),
    'F3: neither excluded element is solved');
  approx(adMulti.branchCurrents['I_R1'], 0.1, 'F4: modelled numbers unchanged — I_R1');

  console.log(`\nrunAdapterWarningTests: ${passCount} passed, 0 failed`);
}

main().catch((err) => {
  console.error(`\n❌ runAdapterWarningTests FAILED: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
