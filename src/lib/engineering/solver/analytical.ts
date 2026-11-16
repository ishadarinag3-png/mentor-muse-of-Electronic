// src/lib/engineering/solver/analytical.ts
import { CircuitAnalysisResult, CircuitComponent } from '../core/types';

export function createAnalyticalResult(
  mode: CircuitAnalysisResult['mode'],
  nodeVoltages: Record<string, number>,
  branchCurrents: Record<string, number>,
  powerDissipation: Record<string, number>,
  statusNotes: string[],
  waveformData?: CircuitAnalysisResult['waveformData'],
  kclValid: boolean = true,
  powerBalanced: boolean = true
): CircuitAnalysisResult {
  return {
    mode,
    solverType: 'ANALYTICAL',
    nodeVoltages,
    branchCurrents,
    powerDissipation,
    statusNotes,
    waveformData,
    validation: {
      kclValid,
      kvlValid: true,
      powerBalanced,
      powerError: 0
    }
  };
}
