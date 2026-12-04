// src/lib/engineering/solver/mnaDC.ts
//
// FA-051: this module is now a thin adapter over the canonical workbench
// MNA engine (src/lib/workbench/solvers/mnaEngine.ts, solveCircuitMNA —
// the UI-reachable solver). The two implementations were the same MNA
// formulation with the same equilibration, KCL/KVL residual checks and
// Neumaier-compensated Tellegen power balance (Group 7 verified both
// numerically correct); the solver mathematics now lives in one place.
//
// The public contract is preserved:
//  - Signature: solveMNA_DC(circuit: Circuit): CircuitAnalysisResult.
//  - Validation errors keep their original messages, checked up-front in
//    the original order (GND presence → missing terminals → floating
//    nodes → resistor/current-source values → voltage-source values).
//  - Result keys keep the engineering naming: branchCurrents are
//    `I_<componentId>` and powerDissipation `P_<componentId>`; voltage
//    source currents keep the passive sign convention (the workbench
//    engine reports the negated "delivered" current for display, so the
//    adapter flips the sign back).
//  - statusNotes keep the engineering format. The combined residual in
//    the last note is the workbench validation's numericalResidual (the
//    max of its matrix/KCL/KVL residuals) — the canonical engine does not
//    expose separate KCL and KVL residuals.
//  - REM-008 (2026-12-02): the engine's safetyNotices are forwarded
//    verbatim in the new `safetyNotices` field, any engine status
//    notes beyond its four standard summary lines (unsupported
//    components, AC-source, conditioning) are appended to statusNotes,
//    and validation gains `complete` (REM-021) — false whenever an
//    element was excluded from the solve. Before this, the adapter
//    dropped every warning: an unmodelled device vanished silently
//    and validation reported full success for a partial solve.
//  - One deliberate, documented difference: a singular circuit matrix now
//    throws the canonical engine's SINGULAR_MATRIX error instead of
//    returning NaN node voltages (the old code never checked the detailed
//    solver's isSingular flag).

import { Circuit, CircuitAnalysisResult } from '../core/types';
import { WorkbenchComponent, CircuitComponentType } from '../../workbench/types';
import { solveCircuitMNA } from '../../workbench/solvers/mnaEngine';

/**
 * Modified Nodal Analysis (MNA) DC Solver
 * Solves linear DC circuits containing Resistors, Independent Voltage Sources, and Independent Current Sources.
 * Enforces connectivity validation, resistance bounds, and genuine KCL, KVL, and power-balance verification.
 */
export function solveMNA_DC(circuit: Circuit): CircuitAnalysisResult {
  const nodes = Array.from(new Set(circuit.nodes));
  if (nodes.indexOf('GND') === -1) {
    throw new Error('Circuit must have a GND node');
  }

  // Validate connectivity via BFS from GND (original messages preserved)
  const adj = new Map<string, Set<string>>();
  for (const n of nodes) adj.set(n, new Set());
  for (const comp of circuit.components) {
    const [n1, n2] = comp.nodes;
    if (!n1 || !n2) throw new Error(`Component ${comp.id} has missing node terminals.`);
    if (!adj.has(n1)) adj.set(n1, new Set());
    if (!adj.has(n2)) adj.set(n2, new Set());
    adj.get(n1)!.add(n2);
    adj.get(n2)!.add(n1);
  }

  const visited = new Set<string>(['GND']);
  const queue: string[] = ['GND'];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    for (const next of adj.get(curr) || []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  for (const n of nodes) {
    if (!visited.has(n)) {
      throw new Error(`Floating node detected: ${n} has no path to GND`);
    }
  }

  // Value validation with the original messages, in the original order:
  // resistors and current sources first (single pass), then voltage sources.
  for (const comp of circuit.components) {
    if (comp.type === 'RESISTOR') {
      if (!Number.isFinite(comp.value) || comp.value <= 0) {
        throw new Error(`Invalid resistance on ${comp.id}: ${comp.value}`);
      }
    } else if (comp.type === 'CURRENT_SOURCE') {
      if (!Number.isFinite(comp.value)) {
        throw new Error(`Invalid current source value on ${comp.id}: ${comp.value}`);
      }
    }
  }
  for (const comp of circuit.components) {
    if (comp.type === 'VOLTAGE_SOURCE' && !Number.isFinite(comp.value)) {
      throw new Error(`Invalid voltage source value on ${comp.id}: ${comp.value}`);
    }
  }

  // Translate the engineering circuit model to the workbench model.
  // The component `name` is set to the engineering `id`: the workbench
  // engine keys its result records by name — or, since REM-020, by id
  // for any name that occurs more than once — and engineering ids are
  // unique, so with name = id the adapter's lookups by id below are
  // exact under either rule. The adapter re-keys them to the
  // engineering `I_<id>` / `P_<id>` form.
  const wbComponents: WorkbenchComponent[] = circuit.components.map(comp => ({
    id: comp.id,
    name: comp.id,
    // Engineering-only types (CAPACITOR, INDUCTOR, DIODE, OPAMP, BJT,
    // MOSFET) are not stamped by either DC solver; they pass through so
    // connectivity behaviour matches the original implementation.
    type: comp.type as CircuitComponentType,
    value: comp.value,
    unit: comp.unit ?? '',
    nodeA: comp.nodes[0],
    nodeB: comp.nodes[1]
  }));

  const res = solveCircuitMNA({ components: wbComponents, groundNode: 'GND' });

  // Node voltages: the canonical engine already keys by node name and
  // includes GND: 0; re-emit in the original node order.
  const nodeVoltages: Record<string, number> = {};
  for (const n of nodes) {
    nodeVoltages[n] = res.nodeVoltages[n] ?? 0;
  }
  for (const [node, v] of Object.entries(res.nodeVoltages)) {
    if (!(node in nodeVoltages)) nodeVoltages[node] = v;
  }

  // Branch currents and power, re-keyed to the engineering naming.
  const branchCurrents: Record<string, number> = {};
  const powerDissipation: Record<string, number> = {};
  for (const comp of circuit.components) {
    const wbCurrent = res.branchCurrents[comp.id];
    if (wbCurrent !== undefined) {
      // Workbench reports voltage-source current as delivered current
      // (-passive); the engineering contract is the passive current.
      branchCurrents[`I_${comp.id}`] = comp.type === 'VOLTAGE_SOURCE' ? -wbCurrent : wbCurrent;
    }
    const wbPower = res.powerDissipation[comp.id];
    if (wbPower !== undefined) {
      powerDissipation[`P_${comp.id}`] = wbPower;
    }
  }

  const totalPowerGenerated = res.validation.powerGenerated;
  const totalPowerDissipated = res.validation.powerDissipated;

  // REM-008: forward the engine's warnings instead of dropping them.
  // The engine's first four status notes are its standard summary
  // (solve size, KCL, KVL, power balance) — already represented by
  // the engineering-format notes below — so only the conditional
  // notes that follow them (unsupported components, AC sources
  // analysed as DC, ill-conditioning) are appended; nothing the
  // engine reports is lost, and a clean circuit's notes are
  // unchanged. The component names inside the forwarded notices and
  // notes are the engineering component ids, because the workbench
  // components above carry name = id.
  const ENGINE_SUMMARY_NOTE_PREFIXES = [
    'MNA solved',
    'KCL Conservation:',
    'KVL Loop Consistency:',
    'Power Balance:'
  ];
  const extraEngineNotes = res.statusNotes.filter(
    note => !ENGINE_SUMMARY_NOTE_PREFIXES.some(prefix => note.startsWith(prefix))
  );

  // REM-021: the solve is complete only if every element was
  // modelled. Forward the engine's flag, and fail closed if an
  // unsupported-component notice is present regardless.
  const hasUnsupported = res.safetyNotices.some(n => n.hazard === 'UNSUPPORTED_COMPONENT_TYPE');
  const complete = (res.validation.complete ?? true) && !hasUnsupported;

  return {
    mode: 'DC',
    solverType: 'NUMERICAL',
    nodeVoltages,
    branchCurrents,
    powerDissipation,
    statusNotes: [
      `Numerical DC MNA Solver Completed.`,
      `Power Generated: ${(totalPowerGenerated * 1000).toFixed(2)} mW`,
      `Power Dissipated: ${(totalPowerDissipated * 1000).toFixed(2)} mW`,
      `Max KCL/KVL Residual: ${(res.validation.numericalResidual ?? 0).toExponential(2)} A/V`,
      ...extraEngineNotes
    ],
    safetyNotices: res.safetyNotices,
    validation: {
      kclValid: res.validation.kclValid,
      kvlValid: res.validation.kvlValid,
      powerBalanced: res.validation.powerBalanced,
      powerError: res.validation.powerError,
      complete
    }
  };
}
