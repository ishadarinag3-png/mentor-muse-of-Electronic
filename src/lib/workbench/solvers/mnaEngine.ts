// src/lib/workbench/solvers/mnaEngine.ts
import { WorkbenchComponent, WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric } from '../types';
import { Matrix, solveLinearSystem } from '../math/matrixSolver';
import { formatEngineeringSI } from '../units/unitEngine';

export interface MNACircuitInput {
  components: WorkbenchComponent[];
  groundNode?: string;
}

/**
 * Robust Modified Nodal Analysis (MNA) DC Circuit Solver.
 * Enforces passive sign convention, BFS connectivity/floating-node detection,
 * genuine KCL & KVL residual calculation, and Tellegen's theorem power-balance verification.
 */
export function solveCircuitMNA(circuit: MNACircuitInput): WorkbenchAnalysisResult {
  const requestedGnd = circuit.groundNode || '0';
  const components = (circuit.components || []).filter(c => (c as { enabled?: boolean }).enabled !== false);

  if (components.length === 0) {
    throw new Error('EMPTY_CIRCUIT: No enabled components in circuit.');
  }

  // C3-31(e) (D-CALC-015): component types the stamper does not
  // support must be REPORTED, never silently ignored. Only RESISTOR,
  // VOLTAGE_SOURCE, AC_VOLTAGE_SOURCE and CURRENT_SOURCE are stamped
  // below; anything else (CAPACITOR, INDUCTOR, DIODE, OPAMP, …) is
  // collected here and surfaced in the result's warnings.
  const MNA_SUPPORTED_TYPES = new Set(['RESISTOR', 'VOLTAGE_SOURCE', 'AC_VOLTAGE_SOURCE', 'CURRENT_SOURCE']);
  const unsupportedComponents = components.filter(c => !MNA_SUPPORTED_TYPES.has(c.type));
  const hasACSource = components.some(c => c.type === 'AC_VOLTAGE_SOURCE');

  // Step 1: Discover all unique nodes and validate component terminals
  const nodeSet = new Set<string>();
  const adjacency = new Map<string, Set<string>>();

  for (const c of components) {
    if (!c.nodeA || !c.nodeB) {
      throw new Error(`INVALID_CONNECTIVITY: Component ${c.name || c.id} has an unconnected terminal.`);
    }
    if (c.nodeA === c.nodeB) {
      if ((c.type === 'VOLTAGE_SOURCE' || c.type === 'AC_VOLTAGE_SOURCE') && Math.abs(c.value) > 0) {
        throw new Error(`SHORTED_VOLTAGE_SOURCE: Voltage source ${c.name} is shorted across node ${c.nodeA}.`);
      }
    }
    nodeSet.add(c.nodeA);
    nodeSet.add(c.nodeB);
    if (!adjacency.has(c.nodeA)) adjacency.set(c.nodeA, new Set());
    if (!adjacency.has(c.nodeB)) adjacency.set(c.nodeB, new Set());
    adjacency.get(c.nodeA)!.add(c.nodeB);
    adjacency.get(c.nodeB)!.add(c.nodeA);
  }

  // Resolve reference ground node
  let effectiveGnd: string | null = null;
  if (nodeSet.has(requestedGnd)) {
    effectiveGnd = requestedGnd;
  } else if (nodeSet.has('0')) {
    effectiveGnd = '0';
  } else if (nodeSet.has('GND')) {
    effectiveGnd = 'GND';
  }

  if (!effectiveGnd) {
    throw new Error('MISSING_GROUND: Circuit must include a reference ground node ("0" or "GND").');
  }

  // Step 1B: Check graph connectivity from reference ground (detect floating nodes)
  const visitedNodes = new Set<string>([effectiveGnd]);
  const queue: string[] = [effectiveGnd];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    const neighbors = adjacency.get(curr);
    if (neighbors) {
      for (const next of neighbors) {
        if (!visitedNodes.has(next)) {
          visitedNodes.add(next);
          queue.push(next);
        }
      }
    }
  }

  for (const node of nodeSet) {
    if (!visitedNodes.has(node)) {
      throw new Error(`FLOATING_NODE: Node "${node}" has no conductive or source path to ground (${effectiveGnd}).`);
    }
  }

  // Filter out non-ground nodes for indexing
  const nonGroundNodes = Array.from(nodeSet).filter(n => n !== effectiveGnd);
  const nodeIndexMap = new Map<string, number>();
  nonGroundNodes.forEach((n, idx) => nodeIndexMap.set(n, idx));

  const numNodes = nonGroundNodes.length;

  // Step 2: Discover voltage sources (which add auxiliary equations to MNA)
  const vSources = components.filter(c => c.type === 'VOLTAGE_SOURCE' || c.type === 'AC_VOLTAGE_SOURCE');
  const numVSources = vSources.length;

  const totalMNAVars = numNodes + numVSources;

  if (totalMNAVars === 0) {
    throw new Error('EMPTY_CIRCUIT: No active components or non-ground nodes found.');
  }

  // Check for parallel voltage sources across the same nodes
  for (let i = 0; i < vSources.length; i++) {
    for (let j = i + 1; j < vSources.length; j++) {
      const v1 = vSources[i];
      const v2 = vSources[j];
      const sameDirection = v1.nodeA === v2.nodeA && v1.nodeB === v2.nodeB;
      const oppDirection = v1.nodeA === v2.nodeB && v1.nodeB === v2.nodeA;
      if (sameDirection || oppDirection) {
        throw new Error(`CONTRADICTORY_VOLTAGE_SOURCES: Sources ${v1.name} and ${v2.name} are connected in parallel.`);
      }
    }
  }

  // Construct MNA Matrix A and Right-Hand-Side vector z: A * x = z
  const A = new Matrix(totalMNAVars, totalMNAVars);
  const z = new Array(totalMNAVars).fill(0);

  function stampResistor(nodeA: string, nodeB: string, conductance: number) {
    const idxA = nodeIndexMap.get(nodeA);
    const idxB = nodeIndexMap.get(nodeB);

    if (idxA !== undefined) {
      A.add(idxA, idxA, conductance);
    }
    if (idxB !== undefined) {
      A.add(idxB, idxB, conductance);
    }
    if (idxA !== undefined && idxB !== undefined) {
      A.add(idxA, idxB, -conductance);
      A.add(idxB, idxA, -conductance);
    }
  }

  function stampCurrentSource(nodeFrom: string, nodeTo: string, current: number) {
    // Current flows from nodeFrom (nodeA) to nodeTo (nodeB): leaves nodeFrom, enters nodeTo
    const idxFrom = nodeIndexMap.get(nodeFrom);
    const idxTo = nodeIndexMap.get(nodeTo);

    if (idxFrom !== undefined) {
      z[idxFrom] -= current;
    }
    if (idxTo !== undefined) {
      z[idxTo] += current;
    }
  }

  function stampVoltageSource(vSourceIdx: number, nodePos: string, nodeNeg: string, voltage: number) {
    // Auxiliary variable j_k is current entering nodePos (+ terminal) and leaving nodeNeg (- terminal)
    const auxEqIdx = numNodes + vSourceIdx;
    const idxPos = nodeIndexMap.get(nodePos);
    const idxNeg = nodeIndexMap.get(nodeNeg);

    if (idxPos !== undefined) {
      A.add(idxPos, auxEqIdx, 1);
      A.add(auxEqIdx, idxPos, 1);
    }
    if (idxNeg !== undefined) {
      A.add(idxNeg, auxEqIdx, -1);
      A.add(auxEqIdx, idxNeg, -1);
    }
    z[auxEqIdx] = voltage;
  }

  // Stamp all resistors and current sources
  for (const comp of components) {
    if (comp.type === 'RESISTOR') {
      if (!Number.isFinite(comp.value) || comp.value <= 0) {
        throw new Error(`INVALID_RESISTANCE: Component ${comp.name} has invalid resistance (${comp.value}). Must be > 0 Ω.`);
      }
      const g = 1 / comp.value;
      stampResistor(comp.nodeA, comp.nodeB, g);
    } else if (comp.type === 'CURRENT_SOURCE') {
      if (!Number.isFinite(comp.value)) {
        throw new Error(`INVALID_CURRENT_SOURCE: Component ${comp.name} has non-finite current.`);
      }
      stampCurrentSource(comp.nodeA, comp.nodeB, comp.value);
    }
  }

  // Stamp all voltage sources
  vSources.forEach((vSrc, idx) => {
    if (!Number.isFinite(vSrc.value)) {
      throw new Error(`INVALID_VOLTAGE_SOURCE: Component ${vSrc.name} has non-finite voltage.`);
    }
    stampVoltageSource(idx, vSrc.nodeA, vSrc.nodeB, vSrc.value);
  });

  // Step 3: Solve linear system A * x = z with radix-2 row/column equilibration
  const solveRes = solveLinearSystem(A, z);

  if (solveRes.isSingular) {
    throw new Error('SINGULAR_MATRIX: Circuit matrix is singular (check for loops of voltage sources or cutsets of current sources).');
  }

  // Step 4: Extract node voltages and branch currents
  const nodeVoltages: Record<string, number> = { [effectiveGnd]: 0 };
  nonGroundNodes.forEach((nodeName, idx) => {
    nodeVoltages[nodeName] = solveRes.solution[idx];
  });

  // Neumaier compensated summation helper for signed and unsigned power terms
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

  // Map each component's passive branch current (flowing from nodeA -> nodeB)
  const passiveBranchCurrents = new Map<string, number>();
  const branchCurrents: Record<string, number> = {};
  const powerDissipation: Record<string, number> = {};

  // REM-020: branchCurrents / powerDissipation were keyed by component
  // NAME, so two stamped components sharing a name silently overwrote
  // each other — one branch vanished from the reported records while
  // the (id-keyed) KCL/power totals still balanced, so nothing looked
  // wrong. Keying rule now: a name that occurs once among the stamped
  // components keys its branch exactly as before (every existing
  // consumer and pinned result is unchanged); a name that occurs more
  // than once keys EACH of its branches by the component's stable id
  // instead, so every branch is reported. Ids are the engine's
  // identity (the internal current map above is id-keyed already).
  const nameCounts = new Map<string, number>();
  for (const comp of components) {
    if (MNA_SUPPORTED_TYPES.has(comp.type)) {
      nameCounts.set(comp.name, (nameCounts.get(comp.name) ?? 0) + 1);
    }
  }
  const duplicatedNames = [...nameCounts.entries()].filter(([, n]) => n > 1).map(([name]) => name);
  const branchKey = (comp: WorkbenchComponent): string =>
    (nameCounts.get(comp.name) ?? 0) > 1 ? comp.id : comp.name;
  // Per-component absorbed power by id, for the overheating check
  // below (which must not read the name-keyed record back — with
  // duplicate names that read could pick the wrong branch).
  const absorbedPowerById = new Map<string, number>();
  let maxKvlResidual = 0;
  let kvlValid = true;

  for (const comp of components) {
    const vA = nodeVoltages[comp.nodeA] ?? 0;
    const vB = nodeVoltages[comp.nodeB] ?? 0;
    const vDiff = vA - vB;
    const vBranchScale = Math.max(Math.abs(vA), Math.abs(vB), Math.abs(vDiff));

    if (comp.type === 'RESISTOR') {
      const i = vDiff / comp.value; // Current from nodeA to nodeB (passive sign convention)
      const pAbsorbed = vDiff * i; // Always >= 0 for positive resistor
      passiveBranchCurrents.set(comp.id, i);
      branchCurrents[branchKey(comp)] = i;
      powerDissipation[branchKey(comp)] = pAbsorbed;
      absorbedPowerById.set(comp.id, pAbsorbed);
      addDissipatedPower(pAbsorbed);
      addSignedBranchPower(pAbsorbed);
      const vMax = Math.max(Math.abs(vA), Math.abs(vB));
      powerQuantizationFloor += ((vMax * vMax) / comp.value) * Number.EPSILON * 64;

      const kvlErr = Math.abs(vDiff - i * comp.value);
      if (kvlErr > maxKvlResidual) maxKvlResidual = kvlErr;
      if (kvlErr > 1e-6 * vBranchScale + 1e-15) {
        kvlValid = false;
      }
    } else if (comp.type === 'VOLTAGE_SOURCE' || comp.type === 'AC_VOLTAGE_SOURCE') {
      const vSrcIdx = vSources.findIndex(vs => vs.id === comp.id);
      // j_k is current entering nodeA (+ terminal) and exiting nodeB (- terminal)
      const iPassive = solveRes.solution[numNodes + vSrcIdx];
      passiveBranchCurrents.set(comp.id, iPassive);
      // Report magnitude of delivered current (from - to + terminal = -iPassive) for intuitive source display
      branchCurrents[branchKey(comp)] = -iPassive;

      const pAbsorbed = vDiff * iPassive;
      powerDissipation[branchKey(comp)] = pAbsorbed;
      absorbedPowerById.set(comp.id, pAbsorbed);
      addSignedBranchPower(pAbsorbed);
      if (pAbsorbed < 0) {
        addGeneratedPower(Math.abs(pAbsorbed));
      } else {
        addDissipatedPower(pAbsorbed);
      }

      const vSrcScale = Math.max(vBranchScale, Math.abs(comp.value));
      const kvlErr = Math.abs(vDiff - comp.value);
      if (kvlErr > maxKvlResidual) maxKvlResidual = kvlErr;
      if (kvlErr > 1e-6 * vSrcScale + 1e-15) {
        kvlValid = false;
      }
    } else if (comp.type === 'CURRENT_SOURCE') {
      // comp.value flows from nodeA to nodeB
      const iPassive = comp.value;
      passiveBranchCurrents.set(comp.id, iPassive);
      branchCurrents[branchKey(comp)] = comp.value;

      const pAbsorbed = vDiff * iPassive;
      powerDissipation[branchKey(comp)] = pAbsorbed;
      absorbedPowerById.set(comp.id, pAbsorbed);
      addSignedBranchPower(pAbsorbed);
      if (pAbsorbed < 0) {
        addGeneratedPower(Math.abs(pAbsorbed));
      } else {
        addDissipatedPower(pAbsorbed);
      }
    }
  }

  const totalPowerGenerated = genSum + genComp;
  const totalPowerDissipated = dissSum + dissComp;
  const tellegenResidual = Math.abs(tellegenSum + tellegenComp);

  // Step 5: Compute local per-node KCL residuals at every node (including ground) using passive branch currents
  const condEst = Number.isFinite(solveRes.conditionEstimate) ? (solveRes.conditionEstimate as number) : 1;
  const effectiveRelTol = Math.max(1e-6, Math.min(1e-2, 64 * condEst * Number.EPSILON));

  // Precompute direct IEEE-754 resistor current quantization floor at each node
  const directNodeQFloor = new Map<string, number>();
  for (const node of nodeSet) {
    let qFloor = 0;
    for (const comp of components) {
      if (comp.type === 'RESISTOR' && (comp.nodeA === node || comp.nodeB === node)) {
        const vA = Math.abs(nodeVoltages[comp.nodeA] ?? 0);
        const vB = Math.abs(nodeVoltages[comp.nodeB] ?? 0);
        qFloor += (Math.max(vA, vB) / comp.value) * Number.EPSILON * 64;
      }
    }
    directNodeQFloor.set(node, qFloor);
  }

  let maxKclResidual = 0;
  let kclValid = true;
  for (const node of nodeSet) {
    let nodeCurrentLeaving = 0;
    let nodeCurrentScale = 0;
    let nodeQuantizationFloor = directNodeQFloor.get(node) ?? 0;
    for (const comp of components) {
      const iPassive = passiveBranchCurrents.get(comp.id) ?? 0;
      const touchesA = comp.nodeA === node;
      const touchesB = comp.nodeB === node;
      if (touchesA) {
        nodeCurrentLeaving += iPassive;
        nodeCurrentScale += Math.abs(iPassive);
      }
      if (touchesB) {
        nodeCurrentLeaving -= iPassive;
        nodeCurrentScale += Math.abs(iPassive);
      }
      if ((touchesA || touchesB) && (comp.type === 'VOLTAGE_SOURCE' || comp.type === 'AC_VOLTAGE_SOURCE')) {
        const partnerNode = touchesA ? comp.nodeB : comp.nodeA;
        nodeQuantizationFloor += directNodeQFloor.get(partnerNode) ?? 0;
      }
    }
    const absResidual = Math.abs(nodeCurrentLeaving);
    if (absResidual > maxKclResidual) {
      maxKclResidual = absResidual;
    }
    if (absResidual > effectiveRelTol * nodeCurrentScale + nodeQuantizationFloor + 1e-18) {
      kclValid = false;
    }
  }

  const powerError = Math.abs(totalPowerGenerated - totalPowerDissipated);
  const powerBalanced =
    Math.max(tellegenResidual, powerError) <= effectiveRelTol * totalAbsPower + powerQuantizationFloor + 1e-18;

  const metrics: TelemetryMetric[] = [];
  nonGroundNodes.forEach(node => {
    const v = nodeVoltages[node];
    metrics.push({
      id: `v_${node}`,
      label: `Node Voltage (${node})`,
      value: v,
      unit: 'V',
      formatted: formatEngineeringSI(v, 'V'),
      category: 'VOLTAGE'
    });
  });

  const safetyNotices: SafetyNotice[] = [];
  if (unsupportedComponents.length > 0) {
    const listing = unsupportedComponents.map(c => `${c.name} (${c.type})`).join(', ');
    safetyNotices.push({
      severity: 'CAUTION',
      hazard: 'UNSUPPORTED_COMPONENT_TYPE',
      message: `Unsupported component type(s) not stamped by the DC MNA solver and excluded from the solution: ${listing}.`,
      recommendation: 'Replace unsupported components with supported DC elements (resistor, voltage source, current source) or use the dedicated analytical solver for that device; do not read this solution as including them.'
    });
  }
  for (const comp of components) {
    if (comp.type === 'RESISTOR') {
      const p = absorbedPowerById.get(comp.id) ?? 0;
      const rated = comp.ratedPower ?? 0.25;
      if (p > rated) {
        safetyNotices.push({
          severity: 'WARNING',
          hazard: 'RESISTOR_OVERHEATING',
          message: `Resistor ${comp.name} dissipates ${formatEngineeringSI(p, 'W')}, exceeding rated ${rated}W.`,
          recommendation: `Replace ${comp.name} with a power resistor rated for at least ${formatEngineeringSI(p * 2, 'W')}.`
        });
      }
    }
  }

  const statusNotes: string[] = [
    `MNA solved ${numNodes} node voltages and ${numVSources} voltage-source branch currents.`,
    `KCL Conservation: ${kclValid ? 'VERIFIED' : 'FAILED'} (max node residual = ${maxKclResidual.toExponential(2)} A)`,
    `KVL Loop Consistency: ${kvlValid ? 'VERIFIED' : 'FAILED'} (max branch residual = ${maxKvlResidual.toExponential(2)} V)`,
    `Power Balance: Supplied ${formatEngineeringSI(totalPowerGenerated, 'W')} vs Absorbed ${formatEngineeringSI(totalPowerDissipated, 'W')} (ΔP = ${powerError.toExponential(2)} W)`
  ];
  if (unsupportedComponents.length > 0) {
    statusNotes.push(
      `Unsupported Components: ${unsupportedComponents.map(c => `${c.name} (${c.type})`).join(', ')} — not stamped, excluded from the solution (see warnings).`
    );
  }
  if (duplicatedNames.length > 0) {
    statusNotes.push(
      `Duplicate Component Names: ${duplicatedNames.map(n => `${n} (×${nameCounts.get(n)})`).join(', ')} — branch currents and power for those components are keyed by component id in the result records, so every branch is reported (REM-020).`
    );
  }
  if (hasACSource) {
    statusNotes.push('AC voltage source(s) are stamped at their stated value and analysed as DC sources in this DC MNA solve.');
  }
  if (solveRes.isIllConditioned) {
    statusNotes.push(
      `Conditioning Notice: Equilibrated system is ill-conditioned (estimated infinity-norm condition number ≈ ${(solveRes.conditionEstimate ?? Infinity).toExponential(2)}). Iterative residual refinement applied.`
    );
  }

  return {
    mode: 'DC',
    solverType: 'NUMERICAL_MNA',
    modelType: 'IDEAL',
    modelAssumptions: [
      'Linear DC Modified Nodal Analysis (MNA) — Not a nonlinear transient SPICE engine',
      'Radix-2 row/column equilibration, scaled partial pivoting, and connectivity verification',
      `Verified KCL max residual: ${maxKclResidual.toExponential(2)} A; KVL max residual: ${maxKvlResidual.toExponential(2)} V`
    ],
    primaryEquation: '\\mathbf{A} \\mathbf{x} = \\mathbf{z} \\implies \\begin{bmatrix} \\mathbf{G} & \\mathbf{B} \\\\ \\mathbf{C} & \\mathbf{D} \\end{bmatrix} \\begin{bmatrix} \\mathbf{v} \\\\ \\mathbf{j} \\end{bmatrix} = \\begin{bmatrix} \\mathbf{i} \\\\ \\mathbf{e} \\end{bmatrix}',
    substitutedEquation: `Solved system of ${totalMNAVars} linear equations. Matrix residual ||Ax - z|| = ${solveRes.residualNorm.toExponential(3)}`,
    nodeVoltages,
    branchCurrents,
    powerDissipation,
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid,
      kvlValid,
      powerBalanced,
      powerGenerated: totalPowerGenerated,
      powerDissipated: totalPowerDissipated,
      powerError,
      numericalResidual: Math.max(solveRes.residualNorm, maxKclResidual, maxKvlResidual),
      // REM-021: the KCL/KVL/power checks above are computed solely
      // from the stamped subset. When unsupported components were
      // excluded (C3-31(e) collects them), the solve is NOT complete
      // and must not be read as "the whole circuit was solved".
      complete: unsupportedComponents.length === 0
    },
    engineeringInterpretation: `Circuit reached steady-state DC equilibrium across ${numNodes + 1} nodes with total system power transfer of ${formatEngineeringSI(totalPowerDissipated, 'W')}.`
  };
}
