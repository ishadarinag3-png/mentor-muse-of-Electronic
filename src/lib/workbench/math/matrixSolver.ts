// src/lib/workbench/math/matrixSolver.ts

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
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
      throw new Error(`Matrix bounds error: (${r}, ${c}) for size (${this.rows}, ${this.cols})`);
    }
    this.data[r][c] = val;
  }

  get(r: number, c: number): number {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
      throw new Error(`Matrix bounds error: (${r}, ${c}) for size (${this.rows}, ${this.cols})`);
    }
    return this.data[r][c];
  }

  add(r: number, c: number, val: number) {
    if (r < 0 || r >= this.rows || c < 0 || c >= this.cols) {
      throw new Error(`Matrix bounds error: (${r}, ${c}) for size (${this.rows}, ${this.cols})`);
    }
    this.data[r][c] += val;
  }
}

export interface EquilibrationFactors {
  rowScale: number[];
  colScale: number[];
  hasZeroRowOrCol: boolean;
}

export interface LinearSolveResult {
  solution: number[];
  residualNorm: number;
  isSingular: boolean;
  isIllConditioned?: boolean;
  /** Formal infinity-norm condition number estimate ||A_hat||_inf * ||A_hat^-1||_inf of the equilibrated matrix */
  conditionEstimate?: number;
  /** Heuristic ratio p_max / p_min of equilibrated pivot magnitudes (not a formal condition number) */
  pivotRatioHeuristic?: number;
  rowScale?: number[];
  colScale?: number[];
}

/**
 * Computes exact power-of-two (radix-2) row and column equilibration factors Dr and Dc
 * such that A_hat = Dr * A * Dc has unit-order row and column infinity norms without
 * introducing IEEE-754 mantissa rounding errors.
 */
export function computeMatrixEquilibration(A: Matrix): EquilibrationFactors {
  const n = A.rows;
  const rowScale = new Array<number>(n).fill(1);
  const colScale = new Array<number>(n).fill(1);

  // Step 1: Row infinity norms r_i = max_j |A_{i,j}|
  for (let i = 0; i < n; i++) {
    let maxRowAbs = 0;
    for (let j = 0; j < n; j++) {
      const val = A.data[i][j];
      if (!Number.isFinite(val)) {
        throw new Error('NON_FINITE_MATRIX_INPUT');
      }
      const absVal = Math.abs(val);
      if (absVal > maxRowAbs) {
        maxRowAbs = absVal;
      }
    }
    if (maxRowAbs === 0) {
      return { rowScale, colScale, hasZeroRowOrCol: true };
    }
    const expR = Math.max(-950, Math.min(950, -Math.round(Math.log2(maxRowAbs))));
    rowScale[i] = Math.pow(2, expR);
  }

  // Step 2: Column infinity norms c_j = max_i |d_{r,i} * A_{i,j}|
  for (let j = 0; j < n; j++) {
    let maxColAbs = 0;
    for (let i = 0; i < n; i++) {
      const scaledAbs = Math.abs(rowScale[i] * A.data[i][j]);
      if (scaledAbs > maxColAbs) {
        maxColAbs = scaledAbs;
      }
    }
    if (maxColAbs === 0) {
      return { rowScale, colScale, hasZeroRowOrCol: true };
    }
    const expC = Math.max(-950, Math.min(950, -Math.round(Math.log2(maxColAbs))));
    colScale[j] = Math.pow(2, expC);
  }

  return { rowScale, colScale, hasZeroRowOrCol: false };
}

/**
 * Helper to solve L * U * y = P * rhs using an in-place LU decomposition with permutation vector perm.
 */
function solveFromLU(lu: number[][], perm: number[], rhs: number[], n: number): number[] {
  const y = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    let sum = rhs[perm[i]];
    for (let j = 0; j < i; j++) {
      sum -= lu[i][j] * y[j];
    }
    y[i] = sum;
  }

  const xHat = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = y[i];
    for (let j = i + 1; j < n; j++) {
      sum -= lu[i][j] * xHat[j];
    }
    xHat[i] = sum / lu[i][i];
  }
  return xHat;
}

/**
 * Computes the infinity-norm condition number ||A_hat||_inf * ||A_hat^-1||_inf
 * of the equilibrated matrix using its LU factorization.
 */
function estimateEquilibratedConditionInfinity(
  aHat: number[][],
  lu: number[][],
  perm: number[],
  n: number
): number {
  let normAHatInf = 0;
  for (let i = 0; i < n; i++) {
    let rowSum = 0;
    for (let j = 0; j < n; j++) {
      rowSum += Math.abs(aHat[i][j]);
    }
    if (rowSum > normAHatInf) {
      normAHatInf = rowSum;
    }
  }

  if (normAHatInf === 0) return Infinity;

  // For n <= 64, compute exact ||A_hat^-1||_inf by solving A_hat * col_j = e_j
  if (n <= 64) {
    const invRowSums = new Array<number>(n).fill(0);
    const eCol = new Array<number>(n).fill(0);
    for (let j = 0; j < n; j++) {
      eCol[j] = 1;
      const colVec = solveFromLU(lu, perm, eCol, n);
      eCol[j] = 0;
      for (let i = 0; i < n; i++) {
        const v = Math.abs(colVec[i]);
        if (!Number.isFinite(v)) return Infinity;
        invRowSums[i] += v;
      }
    }
    let normInvInf = 0;
    for (let i = 0; i < n; i++) {
      if (invRowSums[i] > normInvInf) {
        normInvInf = invRowSums[i];
      }
    }
    return normAHatInf * normInvInf;
  }

  // O(n^2) Cline-Moler-Stewart-Wilkinson probe for large matrices
  const probe = new Array<number>(n).fill(1 / n);
  const z = solveFromLU(lu, perm, probe, n);
  let maxZ = 0;
  for (let i = 0; i < n; i++) {
    const absZ = Math.abs(z[i]);
    if (absZ > maxZ) maxZ = absZ;
  }
  return normAHatInf * maxZ * n;
}

/**
 * Solves Ax = b using two-sided radix-2 row/column equilibration (A_hat = Dr * A * Dc),
 * scaled partial pivoting, infinity-norm condition estimation, optional single-step
 * residual refinement, and exact coordinate recovery (x = Dc * x_hat).
 */
export function solveLinearSystem(A: Matrix, b: number[]): LinearSolveResult {
  const n = A.rows;
  if (n !== A.cols || n !== b.length) {
    throw new Error(`Matrix dimension mismatch: A is ${A.rows}x${A.cols}, b has length ${b.length}`);
  }

  if (n === 0) {
    return {
      solution: [],
      residualNorm: 0,
      isSingular: false,
      isIllConditioned: false,
      conditionEstimate: 1,
      pivotRatioHeuristic: 1,
      rowScale: [],
      colScale: []
    };
  }

  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(b[i])) {
      throw new Error('NON_FINITE_MATRIX_INPUT');
    }
  }

  const { rowScale, colScale, hasZeroRowOrCol } = computeMatrixEquilibration(A);
  if (hasZeroRowOrCol) {
    return {
      solution: new Array(n).fill(NaN),
      residualNorm: Infinity,
      isSingular: true,
      isIllConditioned: true,
      conditionEstimate: Infinity,
      pivotRatioHeuristic: Infinity,
      rowScale,
      colScale
    };
  }

  // Form equilibrated matrix A_hat = Dr * A * Dc and scaled RHS b_hat = Dr * b
  const aHat: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => rowScale[i] * A.data[i][j] * colScale[j])
  );
  const lu: number[][] = Array.from({ length: n }, (_, i) => [...aHat[i]]);
  const bHat: number[] = Array.from({ length: n }, (_, i) => rowScale[i] * b[i]);
  const perm: number[] = Array.from({ length: n }, (_, i) => i);

  const singularThreshold = n * Number.EPSILON;
  let minPivot = Infinity;
  let maxPivot = 0;

  for (let i = 0; i < n; i++) {
    // Scaled partial pivoting on the active residual submatrix lu[k][i..n-1]
    let bestRow = i;
    let bestScore = -1;
    let bestAbsPivot = 0;

    for (let k = i; k < n; k++) {
      let rowMax = 0;
      for (let j = i; j < n; j++) {
        const v = Math.abs(lu[k][j]);
        if (v > rowMax) rowMax = v;
      }
      const candAbs = Math.abs(lu[k][i]);
      const score = rowMax > 0 ? candAbs / rowMax : 0;
      if (score > bestScore || (score === bestScore && candAbs > bestAbsPivot)) {
        bestScore = score;
        bestAbsPivot = candAbs;
        bestRow = k;
      }
    }

    if (!Number.isFinite(bestAbsPivot) || bestAbsPivot <= singularThreshold) {
      return {
        solution: new Array(n).fill(NaN),
        residualNorm: Infinity,
        isSingular: true,
        isIllConditioned: true,
        conditionEstimate: Infinity,
        pivotRatioHeuristic: Infinity,
        rowScale,
        colScale
      };
    }

    if (bestRow !== i) {
      const tmpRow = lu[i];
      lu[i] = lu[bestRow];
      lu[bestRow] = tmpRow;

      const tmpPerm = perm[i];
      perm[i] = perm[bestRow];
      perm[bestRow] = tmpPerm;
    }

    const pivotVal = lu[i][i];
    const absPivot = Math.abs(pivotVal);
    if (absPivot < minPivot) minPivot = absPivot;
    if (absPivot > maxPivot) maxPivot = absPivot;

    for (let k = i + 1; k < n; k++) {
      const factor = lu[k][i] / pivotVal;
      lu[k][i] = factor; // Store L multiplier in lower triangle
      for (let j = i + 1; j < n; j++) {
        lu[k][j] -= factor * lu[i][j];
      }
    }
  }

  // Solve equilibrated system A_hat * x_hat = b_hat and recover x = Dc * x_hat
  const xHat = solveFromLU(lu, perm, bHat, n);
  let x = new Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    x[j] = colScale[j] * xHat[j];
    if (!Number.isFinite(x[j])) {
      return {
        solution: new Array(n).fill(NaN),
        residualNorm: Infinity,
        isSingular: true,
        isIllConditioned: true,
        conditionEstimate: Infinity,
        pivotRatioHeuristic: Infinity,
        rowScale,
        colScale
      };
    }
  }

  const pivotRatioHeuristic = minPivot > 0 ? maxPivot / minPivot : Infinity;
  const conditionEstimate = estimateEquilibratedConditionInfinity(aHat, lu, perm, n);
  const isIllConditioned =
    minPivot <= 1e-8 || pivotRatioHeuristic >= 1e8 || conditionEstimate >= 1e8;

  // Compute unscaled residual norm ||A*x - b||_2
  const computeUnscaledResidualNorm = (sol: number[]): { norm: number; residualVec: number[] } => {
    let sq = 0;
    const resVec = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      let rowSum = 0;
      for (let j = 0; j < n; j++) {
        rowSum += A.data[i][j] * sol[j];
      }
      const r = b[i] - rowSum;
      resVec[i] = r;
      sq += r * r;
    }
    return { norm: Math.sqrt(sq), residualVec: resVec };
  };

  let { norm: residualNorm, residualVec } = computeUnscaledResidualNorm(x);

  // Single-step Wilkinson iterative residual refinement when ill-conditioned
  if (isIllConditioned && residualNorm > 0 && Number.isFinite(residualNorm)) {
    const rHat = Array.from({ length: n }, (_, i) => rowScale[i] * residualVec[i]);
    const dxHat = solveFromLU(lu, perm, rHat, n);
    const xRefined = Array.from({ length: n }, (_, j) => x[j] + colScale[j] * dxHat[j]);
    if (xRefined.every(Number.isFinite)) {
      const refinedCheck = computeUnscaledResidualNorm(xRefined);
      if (Number.isFinite(refinedCheck.norm) && refinedCheck.norm < residualNorm) {
        x = xRefined;
        residualNorm = refinedCheck.norm;
      }
    }
  }

  return {
    solution: x,
    residualNorm,
    isSingular: false,
    isIllConditioned,
    conditionEstimate,
    pivotRatioHeuristic,
    rowScale,
    colScale
  };
}
