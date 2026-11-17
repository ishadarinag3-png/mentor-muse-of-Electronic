// src/lib/engineering/math/matrix.ts
//
// FA-051: this module is now a thin adapter over the canonical workbench
// matrix library (src/lib/workbench/math/matrixSolver.ts). The two
// implementations were byte-for-byte the same radix-2 equilibration +
// scaled-partial-pivoting LU algorithm (Group 7 verified both numerically
// correct); the solver mathematics now lives in exactly one place.
//
// The public surface is preserved unchanged:
//  - `Matrix` remains this module's own data holder (its set()/get() keep
//    their original no-bounds-check semantics; the workbench Matrix throws
//    on out-of-bounds access, so the class is NOT delegated).
//  - `solveLinearSystem(A, B)` still returns a bare number[] and throws
//    Error('SINGULAR_MATRIX') on a singular system.
//  - `solveLinearSystemDetailed(A, B)` still returns the fully-populated
//    EngineeringLinearSolveDetails shape.
//  - `computeMatrixEquilibration(A)` still returns EngineeringEquilibrationFactors.

import {
  Matrix as WorkbenchMatrix,
  solveLinearSystem as solveWorkbenchLinearSystem,
  computeMatrixEquilibration as computeWorkbenchEquilibration
} from '../../workbench/math/matrixSolver';

/**
 * Basic Matrix operations for small-scale circuit solving (MNA).
 */

export class Matrix {
  public rows: number;
  public cols: number;
  public data: number[][];

  constructor(rows: number, cols: number) {
    this.rows = rows;
    this.cols = cols;
    this.data = Array.from({ length: rows }, () => Array(cols).fill(0));
  }

  set(r: number, c: number, val: number) {
    this.data[r][c] = val;
  }

  get(r: number, c: number): number {
    return this.data[r][c];
  }

  add(r: number, c: number, val: number) {
    this.data[r][c] += val;
  }
}

export interface EngineeringEquilibrationFactors {
  rowScale: number[];
  colScale: number[];
  hasZeroRowOrCol: boolean;
}

export interface EngineeringLinearSolveDetails {
  solution: number[];
  residualNorm: number;
  isSingular: boolean;
  isIllConditioned: boolean;
  /** Formal infinity-norm condition number estimate ||A_hat||_inf * ||A_hat^-1||_inf of the equilibrated matrix */
  conditionEstimate: number;
  /** Heuristic ratio p_max / p_min of equilibrated pivot magnitudes (not a formal condition number) */
  pivotRatioHeuristic: number;
  rowScale: number[];
  colScale: number[];
}

function toWorkbenchMatrix(A: Matrix): WorkbenchMatrix {
  const m = new WorkbenchMatrix(A.rows, A.cols);
  for (let i = 0; i < A.rows; i++) {
    for (let j = 0; j < A.cols; j++) {
      m.data[i][j] = A.data[i][j];
    }
  }
  return m;
}

export function computeMatrixEquilibration(A: Matrix): EngineeringEquilibrationFactors {
  return computeWorkbenchEquilibration(toWorkbenchMatrix(A));
}

export function solveLinearSystemDetailed(A: Matrix, B: number[]): EngineeringLinearSolveDetails {
  if (A.rows !== A.cols || A.rows !== B.length) {
    throw new Error('Matrix dimensions do not match for solving');
  }
  const res = solveWorkbenchLinearSystem(toWorkbenchMatrix(A), B);
  return {
    solution: res.solution,
    residualNorm: res.residualNorm,
    isSingular: res.isSingular,
    isIllConditioned: res.isIllConditioned ?? res.isSingular,
    conditionEstimate: res.conditionEstimate ?? (res.isSingular ? Infinity : 1),
    pivotRatioHeuristic: res.pivotRatioHeuristic ?? (res.isSingular ? Infinity : 1),
    rowScale: res.rowScale ?? [],
    colScale: res.colScale ?? []
  };
}

/**
 * Solve Ax = B using radix-2 row/column equilibration and scaled partial pivoting.
 * A is an NxN matrix, B is an Nx1 array.
 * Returns an Nx1 array x.
 * Throws an error if the matrix is singular.
 */
export function solveLinearSystem(A: Matrix, B: number[]): number[] {
  const details = solveLinearSystemDetailed(A, B);
  if (details.isSingular) {
    throw new Error('SINGULAR_MATRIX');
  }
  return details.solution;
}
