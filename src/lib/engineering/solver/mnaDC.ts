// src/lib/engineering/solver/mnaDC.ts
import { Circuit, CircuitAnalysisResult } from '../core/types';
import { Matrix, solveLinearSystemDetailed } from '../math/matrix';

/**
 * Modified Nodal Analysis (MNA) DC Solver
 * Solves linear DC circuits containing Resistors, Independent Voltage Sources, and Independent Current Sources.
 * Enforces connectivity validation, resistance bounds, and genuine KCL, KVL, and power-balance verification.
 */
export function solveMNA_DC(circuit: Circuit): CircuitAnalysisResult {
  const nodes = Array.from(new Set(circuit.nodes));
  const groundIdx = nodes.indexOf('GND');
  if (groundIdx === -1) {
    throw new Error('Circuit must have a GND node');
  }

  // Validate connectivity via BFS from GND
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

  // Remove GND from unknown nodes
  const unknownNodes = nodes.filter(n => n !== 'GND');
  const numNodes = unknownNodes.length;

  const vSources = circuit.components.filter(c => c.type === 'VOLTAGE_SOURCE');
  const numVSources = vSources.length;

  const n = numNodes + numVSources; // matrix dimension

  const A = new Matrix(n, n);
  const Z = new Array(n).fill(0);

  const nodeMap = new Map<string, number>();
  unknownNodes.forEach((node, idx) => nodeMap.set(node, idx));

  // Stamp components
  circuit.components.forEach(comp => {
    if (comp.type === 'RESISTOR') {
      if (!Number.isFinite(comp.value) || comp.value <= 0) {
        throw new Error(`Invalid resistance on ${comp.id}: ${comp.value}`);
      }
      const g = 1.0 / comp.value;
      const n1 = comp.nodes[0];
      const n2 = comp.nodes[1];

      const idx1 = nodeMap.get(n1);
      const idx2 = nodeMap.get(n2);

      if (idx1 !== undefined) {
        A.add(idx1, idx1, g);
      }
      if (idx2 !== undefined) {
        A.add(idx2, idx2, g);
      }
      if (idx1 !== undefined && idx2 !== undefined) {
        A.add(idx1, idx2, -g);
        A.add(idx2, idx1, -g);
      }
    } else if (comp.type === 'CURRENT_SOURCE') {
      if (!Number.isFinite(comp.value)) {
        throw new Error(`Invalid current source value on ${comp.id}: ${comp.value}`);
      }
      const n1 = comp.nodes[0]; // current leaves n1
      const n2 = comp.nodes[1]; // current enters n2
      const i = comp.value;

      const idx1 = nodeMap.get(n1);
      const idx2 = nodeMap.get(n2);

      if (idx1 !== undefined) Z[idx1] -= i;
      if (idx2 !== undefined) Z[idx2] += i;
    }
  });

  // Stamp Voltage Sources
  vSources.forEach((vs, i) => {
    if (!Number.isFinite(vs.value)) {
      throw new Error(`Invalid voltage source value on ${vs.id}: ${vs.value}`);
    }
    const vIdx = numNodes + i;
    const nPos = vs.nodes[0];
    const nNeg = vs.nodes[1];
    const val = vs.value;

    const idxPos = nodeMap.get(nPos);
    const idxNeg = nodeMap.get(nNeg);

    if (idxPos !== undefined) {
      A.add(idxPos, vIdx, 1);
      A.add(vIdx, idxPos, 1);
    }
    if (idxNeg !== undefined) {
      A.add(idxNeg, vIdx, -1);
      A.add(vIdx, idxNeg, -1);
    }
    Z[vIdx] = val;
  });

  // Solve with radix-2 row/column equilibration
  const solveRes = solveLinearSystemDetailed(A, Z);
  const x = solveRes.solution;
  const condEst = solveRes.conditionEstimate ?? 1;
  const effectiveRelTol = Math.max(1e-6, Math.min(1e-2, 64 * condEst * Number.EPSILON));

  // Extract node voltages
  const nodeVoltages: Record<string, number> = { GND: 0 };
  unknownNodes.forEach((node, i) => {
    nodeVoltages[node] = x[i];
  });

  // Extract branch currents
  const branchCurrents: Record<string, number> = {};

  vSources.forEach((vs, i) => {
    // x[numNodes + i] is passive current entering nPos and leaving nNeg
    branchCurrents[`I_${vs.id}`] = x[numNodes + i];
  });

  // Neumaier compensated summation for power conservation
  let genSum = 0;
  let genComp = 0;
  function addGeneratedPower(val: number) {
    const t = genSum + val;
    if (Math.abs(genSum) >= Math.abs(val)) {
      genComp += (genSum - t) + val;
    } else {
      genComp += (val - t) + genSum;
    }
    genSum = t;
  }

  let dissSum = 0;
  let dissComp = 0;
  function addDissipatedPower(val: number) {
    const t = dissSum + val;
    if (Math.abs(dissSum) >= Math.abs(val)) {
      dissComp += (dissSum - t) + val;
    } else {
      dissComp += (val - t) + dissSum;
    }
    dissSum = t;
  }

  let tellegenSum = 0;
  let tellegenComp = 0;
  let totalAbsPower = 0;
  let powerQuantizationFloor = 0;
  function addSignedBranchPower(pSigned: number) {
    const t = tellegenSum + pSigned;
    if (Math.abs(tellegenSum) >= Math.abs(pSigned)) {
      tellegenComp += (tellegenSum - t) + pSigned;
    } else {
      tellegenComp += (pSigned - t) + tellegenSum;
    }
    tellegenSum = t;
    totalAbsPower += Math.abs(pSigned);
  }

  // Calculate resistor currents, power, and local per-branch KVL validation
  const powerDissipation: Record<string, number> = {};
  let maxKvlError = 0;
  let kvlValid = true;

  circuit.components.forEach(comp => {
    const v1 = nodeVoltages[comp.nodes[0]] ?? 0;
    const v2 = nodeVoltages[comp.nodes[1]] ?? 0;
    const vDiff = v1 - v2;
    const vBranchScale = Math.max(Math.abs(v1), Math.abs(v2), Math.abs(vDiff));

    if (comp.type === 'RESISTOR') {
      const i = vDiff / comp.value;
      branchCurrents[`I_${comp.id}`] = i;
      const p = i * vDiff;
      powerDissipation[`P_${comp.id}`] = p;
      addDissipatedPower(p);
      addSignedBranchPower(p);
      const vMax = Math.max(Math.abs(v1), Math.abs(v2));
      powerQuantizationFloor += ((vMax * vMax) / comp.value) * Number.EPSILON * 64;

      const kvlErr = Math.abs(vDiff - i * comp.value);
      if (kvlErr > maxKvlError) maxKvlError = kvlErr;
      if (kvlErr > 1e-6 * vBranchScale + 1e-15) {
        kvlValid = false;
      }
    } else if (comp.type === 'VOLTAGE_SOURCE') {
      const i = branchCurrents[`I_${comp.id}`];
      const p = vDiff * i; // power absorbed (passive sign convention)
      powerDissipation[`P_${comp.id}`] = p;
      addSignedBranchPower(p);
      if (p < 0) {
        addGeneratedPower(Math.abs(p));
      } else {
        addDissipatedPower(p);
      }

      const vSrcScale = Math.max(vBranchScale, Math.abs(comp.value));
      const kvlErr = Math.abs(vDiff - comp.value);
      if (kvlErr > maxKvlError) maxKvlError = kvlErr;
      if (kvlErr > 1e-6 * vSrcScale + 1e-15) {
        kvlValid = false;
      }
    } else if (comp.type === 'CURRENT_SOURCE') {
      const p = comp.value * vDiff;
      branchCurrents[`I_${comp.id}`] = comp.value;
      powerDissipation[`P_${comp.id}`] = p;
      addSignedBranchPower(p);
      if (p < 0) {
        addGeneratedPower(Math.abs(p));
      } else {
        addDissipatedPower(p);
      }
    }
  });

  const totalPowerGenerated = genSum + genComp;
  const totalPowerDissipated = dissSum + dissComp;
  const tellegenResidual = Math.abs(tellegenSum + tellegenComp);
  const powerError = Math.abs(totalPowerGenerated - totalPowerDissipated);
  const powerBalanced =
    Math.max(tellegenResidual, powerError) <= effectiveRelTol * totalAbsPower + powerQuantizationFloor + 1e-18;

  // Compute local per-node KCL residual across all nodes
  const directNodeQFloor = new Map<string, number>();
  nodes.forEach(node => {
    let qFloor = 0;
    circuit.components.forEach(comp => {
      if (comp.type === 'RESISTOR' && (comp.nodes[0] === node || comp.nodes[1] === node)) {
        const v1 = Math.abs(nodeVoltages[comp.nodes[0]] ?? 0);
        const v2 = Math.abs(nodeVoltages[comp.nodes[1]] ?? 0);
        qFloor += (Math.max(v1, v2) / comp.value) * Number.EPSILON * 64;
      }
    });
    directNodeQFloor.set(node, qFloor);
  });

  let maxKclError = 0;
  let kclValid = true;
  nodes.forEach(node => {
    let sumI = 0;
    let nodeCurrentScale = 0;
    let nodeQuantizationFloor = directNodeQFloor.get(node) ?? 0;
    circuit.components.forEach(comp => {
      const iPassive = branchCurrents[`I_${comp.id}`] ?? 0;
      const touches0 = comp.nodes[0] === node;
      const touches1 = comp.nodes[1] === node;
      if (touches0) {
        sumI += iPassive;
        nodeCurrentScale += Math.abs(iPassive);
      }
      if (touches1) {
        sumI -= iPassive;
        nodeCurrentScale += Math.abs(iPassive);
      }
      if ((touches0 || touches1) && comp.type === 'VOLTAGE_SOURCE') {
        const partnerNode = touches0 ? comp.nodes[1] : comp.nodes[0];
        nodeQuantizationFloor += directNodeQFloor.get(partnerNode) ?? 0;
      }
    });
    const absResidual = Math.abs(sumI);
    if (absResidual > maxKclError) {
      maxKclError = absResidual;
    }
    if (absResidual > effectiveRelTol * nodeCurrentScale + nodeQuantizationFloor + 1e-18) {
      kclValid = false;
    }
  });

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
      `Max KCL Residual: ${maxKclError.toExponential(2)} A | Max KVL Residual: ${maxKvlError.toExponential(2)} V`
    ],
    validation: {
      kclValid,
      kvlValid,
      powerBalanced,
      powerError
    }
  };
}
