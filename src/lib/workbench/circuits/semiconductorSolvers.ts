// src/lib/workbench/circuits/semiconductorSolvers.ts
import { WorkbenchAnalysisResult, SafetyNotice, TelemetryMetric, ComponentModelType } from '../types';
import { formatEngineeringSI } from '../units/unitEngine';

/**
 * 1. Diode Analysis Solver
 * Supports Constant-Vf and Shockley diode models.
 */
export function solveDiodeCircuit(params: {
  vSupply: number; // Volts
  rLimit: number; // Ohms
  modelType?: 'CONSTANT_VF' | 'SHOCKLEY';
  vfAssumed?: number; // Volts (default 0.7V for Si, 2.0V for LED)
  // C4-08 (G-CALC-001): the Shockley defaults are the published
  // fitted 1N4148 pair Is ≈ 2.52 nA, n = 1.752 (the standard LTspice
  // 1N4148 model). The former default (Is = 1e-14 A, n = 1.0) was
  // the generic SPICE diode default, misattributed to the 1N4148 —
  // real fitted 1N4148 models sit 3–6 orders of magnitude higher in
  // Is with n well above 1 (Register G).
  isSaturationCurrent?: number; // Amps (default 2.52e-9 A — LTspice 1N4148 model)
  idealityFactor?: number; // n (default 1.752 — LTspice 1N4148 model)
  temperatureC?: number; // Celsius (default 27C)
}): WorkbenchAnalysisResult {
  const {
    vSupply,
    rLimit,
    modelType = 'CONSTANT_VF',
    vfAssumed = 0.7,
    isSaturationCurrent = 2.52e-9,
    idealityFactor = 1.752,
    temperatureC = 27
  } = params;

  if (
    !Number.isFinite(vSupply) ||
    !Number.isFinite(rLimit) ||
    !Number.isFinite(vfAssumed) ||
    !Number.isFinite(isSaturationCurrent) ||
    !Number.isFinite(idealityFactor) ||
    !Number.isFinite(temperatureC)
  ) {
    throw new Error('NON_FINITE_DIODE_PARAMETER');
  }

  if (rLimit <= 0) throw new Error('LIMITING_RESISTOR_MUST_BE_GREATER_THAN_ZERO');
  if (isSaturationCurrent <= 0) throw new Error('INVALID_SATURATION_CURRENT');
  if (idealityFactor <= 0) throw new Error('INVALID_IDEALITY_FACTOR');

  const tempK = temperatureC + 273.15;
  if (tempK <= 0) {
    throw new Error('INVALID_TEMPERATURE_BELOW_ABSOLUTE_ZERO');
  }

  let vDiode = 0;
  let iDiode = 0;
  let dynamicResistance = 0;
  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];
  const metrics: TelemetryMetric[] = [];

  const k = 1.380649e-23; // J/K
  const q = 1.602176634e-19; // C
  const vt = (k * tempK) / q; // Thermal voltage ~25.865 mV at 27C
  const vEff = idealityFactor * vt;
  const EXP_MAX_ARG = 700.0; // exp(700) ~ 1.014e304 < Number.MAX_VALUE (1.797e308)

  if (modelType === 'CONSTANT_VF') {
    if (vSupply > vfAssumed) {
      vDiode = vfAssumed;
      iDiode = (vSupply - vfAssumed) / rLimit;
    } else if (vSupply < 0) {
      vDiode = vSupply;
      iDiode = 0;
      statusNotes.push('Diode is REVERSE BIASED (blocking state).');
    } else {
      vDiode = vSupply;
      iDiode = 0;
      statusNotes.push('Diode is in cut-in sub-threshold region (Vsupply < Vf).');
    }
    dynamicResistance = 0;
  } else {
    // Shockley Model: solve f(Vd) = (Vsupply - Vd)/R - Is * expm1(Vd / (n * Vt)) = 0
    if (vSupply === 0) {
      // Exact zero-bias equilibrium
      vDiode = 0;
      iDiode = 0;
      dynamicResistance = vEff / isSaturationCurrent;
    } else if (vSupply > 0) {
      // Forward bias: root is strictly bracketed in [0, vSupply]
      // f(0) = vSupply / rLimit > 0, f(vSupply) = -Is * expm1(vSupply / vEff) < 0
      let vLow = 0;
      let vHigh = vSupply;

      // Overflow-safe analytical initial iterate using difference of logarithms:
      // ln((Vs/R + Is) / Is) = ln(Vs/R + Is) - ln(Is)
      const iShort = vSupply / rLimit;
      const logInit = Math.log(iShort + isSaturationCurrent) - Math.log(isSaturationCurrent);
      let vd = Math.min(vSupply, Math.max(0, vEff * logInit));
      if (vd / vEff > EXP_MAX_ARG) {
        vd = EXP_MAX_ARG * vEff;
      }

      // SPICE3f5 DEVpnjlim critical voltage Vcrit = n*Vt * ln(n*Vt / (sqrt(2) * Is))
      const vCrit = vEff * (Math.log(vEff) - Math.log(Math.SQRT2 * isSaturationCurrent));

      const maxIter = 150;
      let converged = false;
      let prevStep = vHigh - vLow;

      for (let iter = 0; iter < maxIter; iter++) {
        const u = vd / vEff;

        // Explicit overflow guard independent of bracket: never evaluate exp(u) for u > 700
        if (u > EXP_MAX_ARG) {
          // Since u > 700, Is * expm1(u) >> vSupply / rLimit, so f(vd) < 0 is guaranteed
          vHigh = Math.min(vHigh, vd);
          const nextVd = vLow + 0.5 * (vHigh - vLow);
          prevStep = Math.abs(nextVd - vd);
          vd = nextVd;
          continue;
        }

        const expU = Math.exp(u);
        const expm1U = Math.expm1(u);
        const iModel = isSaturationCurrent * expm1U;
        const iRes = (vSupply - vd) / rLimit;
        const fVal = iRes - iModel;

        if (!Number.isFinite(fVal)) {
          vHigh = Math.min(vHigh, vd);
          vd = vLow + 0.5 * (vHigh - vLow);
          continue;
        }

        // Tighten monotonic root bracket [vLow, vHigh]
        if (fVal > 0) {
          vLow = Math.max(vLow, vd);
        } else if (fVal < 0) {
          vHigh = Math.min(vHigh, vd);
        } else {
          converged = true;
          break;
        }

        const gDiode = (isSaturationCurrent / vEff) * expU;
        const dfDvd = -1 / rLimit - gDiode;

        let vNext: number;
        if (!Number.isFinite(dfDvd) || dfDvd === 0) {
          vNext = vLow + 0.5 * (vHigh - vLow);
        } else {
          const rawStep = -fVal / dfDvd;
          const vNew = vd + rawStep;

          // SPICE3f5 DEVpnjlim logarithmic damping when step enters steep exponential region
          let vPnj = vNew;
          if (vNew > vCrit && Math.abs(vNew - vd) > 2 * vEff) {
            if (vd > 0) {
              const arg = 1 + (vNew - vd) / vEff;
              if (arg > 0) {
                vPnj = vd + vEff * Math.log(arg);
              } else {
                vPnj = vCrit;
              }
            } else {
              vPnj = vEff * Math.log(vNew / vEff);
            }
          }

          // rtsafe safeguard: fall back to bisection if step exits (vLow, vHigh) or stalls
          if (
            !Number.isFinite(vPnj) ||
            vPnj <= vLow ||
            vPnj >= vHigh ||
            Math.abs(vPnj - vd) > 0.5 * prevStep
          ) {
            vNext = vLow + 0.5 * (vHigh - vLow);
            prevStep = vHigh - vLow;
          } else {
            vNext = vPnj;
            prevStep = Math.abs(vNext - vd);
          }
        }

        const stepDiff = Math.abs(vNext - vd);
        vd = vNext;

        // Check both step convergence and physical residual convergence
        const uCheck = vd / vEff;
        if (uCheck <= EXP_MAX_ARG) {
          const iModCheck = isSaturationCurrent * Math.expm1(uCheck);
          const iResCheck = (vSupply - vd) / rLimit;
          const fCheck = Math.abs(iResCheck - iModCheck);
          const iScale = Math.abs(iResCheck) + Math.abs(iModCheck);
          const vTol = 1e-12 + 1e-10 * Math.abs(vd);
          const fTol = 1e-24 + 1e-9 * iScale;

          if ((stepDiff <= vTol || (vHigh - vLow) <= vTol) && fCheck <= fTol) {
            converged = true;
            break;
          }
        }
      }

      const finalU = vd / vEff;
      if (!converged || finalU > EXP_MAX_ARG || !Number.isFinite(vd)) {
        throw new Error('NON_CONVERGENCE_SHOCKLEY_DIODE');
      }

      vDiode = vd;
      const iResFinal = (vSupply - vDiode) / rLimit;
      const iShockleyFinal = isSaturationCurrent * Math.expm1(finalU);
      const residualMismatch = Math.abs(iResFinal - iShockleyFinal);
      const currentScale = Math.max(Math.abs(iResFinal), Math.abs(iShockleyFinal));

      if (
        !Number.isFinite(iResFinal) ||
        !Number.isFinite(iShockleyFinal) ||
        residualMismatch > 1e-22 + 1e-6 * currentScale
      ) {
        throw new Error('NON_CONVERGENCE_SHOCKLEY_DIODE');
      }

      iDiode = iResFinal;
      dynamicResistance = vEff / (iShockleyFinal + isSaturationCurrent);
    } else {
      // Reverse bias (vSupply < 0):
      // Solve in terms of resistor drop vr = vSupply - vd = iDiode * rLimit in [vLowR, 0]
      // to prevent catastrophic floating-point cancellation in (vSupply - vd) when |iDiode * rLimit| << |vSupply|.
      // Equation: g(vr) = vr / rLimit - Is * expm1((vSupply - vr) / vEff) = 0
      const iRevMin = -isSaturationCurrent; // Since expm1(u) > -1 for all finite u
      let vrLow = iRevMin * rLimit; // strictly negative lower bound on vr
      let vrHigh = 0;

      // Initial estimate of vr from u ≈ vSupply / vEff
      const iRevInit = isSaturationCurrent * Math.expm1(vSupply / vEff);
      let vr = Math.max(vrLow, Math.min(0, iRevInit * rLimit));

      const maxIter = 150;
      let converged = false;
      let prevStep = vrHigh - vrLow;

      for (let iter = 0; iter < maxIter; iter++) {
        const vdCand = vSupply - vr; // <= 0 since vr >= vrLow > vSupply
        const u = vdCand / vEff;
        const expU = Math.exp(u);
        const expm1U = Math.expm1(u);
        const iModel = isSaturationCurrent * expm1U;
        const iRes = vr / rLimit;
        const gVal = iRes - iModel;

        if (gVal < 0) {
          vrLow = Math.max(vrLow, vr);
        } else if (gVal > 0) {
          vrHigh = Math.min(vrHigh, vr);
        } else {
          converged = true;
          break;
        }

        // dg/d(vr) = 1/rLimit + (Is / vEff) * exp((vSupply - vr)/vEff) > 0
        const dgDvr = 1 / rLimit + (isSaturationCurrent / vEff) * expU;
        const rawStep = -gVal / dgDvr;
        const vrCand = vr + rawStep;

        let vrNext: number;
        if (
          !Number.isFinite(vrCand) ||
          vrCand <= vrLow ||
          vrCand >= vrHigh ||
          Math.abs(vrCand - vr) > 0.5 * prevStep
        ) {
          vrNext = vrLow + 0.5 * (vrHigh - vrLow);
          prevStep = vrHigh - vrLow;
        } else {
          vrNext = vrCand;
          prevStep = Math.abs(vrNext - vr);
        }

        const stepDiff = Math.abs(vrNext - vr);
        vr = vrNext;

        const uCheck = (vSupply - vr) / vEff;
        const iModCheck = isSaturationCurrent * Math.expm1(uCheck);
        const iResCheck = vr / rLimit;
        const gCheck = Math.abs(iResCheck - iModCheck);
        const iScale = Math.abs(iResCheck) + Math.abs(iModCheck);
        const vrTol = 1e-24 + 1e-10 * Math.abs(vr);
        const gTol = 1e-28 + 1e-9 * iScale;

        if ((stepDiff <= vrTol || (vrHigh - vrLow) <= vrTol) && gCheck <= gTol) {
          converged = true;
          break;
        }
      }

      if (!converged || !Number.isFinite(vr)) {
        throw new Error('NON_CONVERGENCE_SHOCKLEY_DIODE');
      }

      iDiode = vr / rLimit;
      vDiode = vSupply - vr;
      const gRev = (isSaturationCurrent / vEff) * Math.exp(vDiode / vEff);
      dynamicResistance = gRev > 0 ? Math.min(Number.MAX_VALUE, 1 / gRev) : Number.MAX_VALUE;
      statusNotes.push('Diode is REVERSE BIASED (Shockley reverse leakage regime).');
    }
  }

  const pResistor = iDiode * iDiode * rLimit;
  const pDiode = iDiode * vDiode;
  const pTotal = vSupply * iDiode;

  if (
    !Number.isFinite(vDiode) ||
    !Number.isFinite(iDiode) ||
    !Number.isFinite(pResistor) ||
    !Number.isFinite(pDiode) ||
    !Number.isFinite(pTotal)
  ) {
    throw new Error('NON_FINITE_DIODE_SOLUTION');
  }

  const kvlResidual = Math.abs(vSupply - (vDiode + iDiode * rLimit));
  const vScale = Math.max(Math.abs(vSupply), Math.abs(vDiode), Math.abs(iDiode * rLimit));
  const kvlValid = kvlResidual <= 1e-6 * vScale + 1e-15;
  const powerError = Math.abs(pTotal - (pDiode + pResistor));
  const pScale = Math.abs(pTotal) + Math.abs(pDiode) + Math.abs(pResistor);
  const powerBalanced = powerError <= 1e-6 * pScale + 1e-18;

  if (iDiode > 0.03 && vfAssumed >= 1.6) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'LED_EXCESSIVE_FORWARD_CURRENT',
      message: `Forward current is ${(iDiode * 1000).toFixed(1)} mA, exceeding 20-30mA standard LED maximum.`,
      recommendation: `Increase limiting resistor to at least ${Math.ceil((vSupply - vfAssumed) / 0.015)} Ω for 15mA operation.`
    });
  }

  // C3-31(h) (M-CALC-002): destructive-dissipation warnings. Until
  // now neither model checked power at all — the project's own
  // regression case (Shockley, 50 V, 1 Ω) dissipates ≈2.4 kW in the
  // limiting resistor and ≈46 W in the junction in silence. The
  // resistor check mirrors solveOhmsLaw's pattern (>0.25 W typical
  // rating, 2× derating recommendation); the junction check fires
  // above 1 W, beyond the rating of typical small-signal and
  // general-purpose diodes — the specific part's datasheet rating
  // always governs.
  if (pResistor > 0.25) {
    safetyNotices.push({
      severity: pResistor > 1.0 ? 'WARNING' : 'CAUTION',
      hazard: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION',
      message: `Limiting resistor dissipation is ${formatEngineeringSI(pResistor, 'W')}, exceeding typical 1/4W resistor rating.`,
      recommendation: `Use a resistor rated for at least ${formatEngineeringSI(pResistor * 2, 'W')} (50% derating), or increase the limiting resistance.`
    });
  }
  if (pDiode > 1.0) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'EXCESSIVE_DIODE_POWER_DISSIPATION',
      message: `Diode junction dissipation is ${formatEngineeringSI(pDiode, 'W')}, exceeding the rating of typical small-signal and general-purpose diodes and destructive without a suitably rated device and heatsinking.`,
      recommendation: 'Check the specific diode\'s datasheet power rating before building this operating point; increase the limiting resistor or choose a diode rated for this dissipation.'
    });
  }

  metrics.push(
    { id: 'vd', label: 'Diode Voltage Drop (VD)', value: vDiode, unit: 'V', formatted: `${vDiode.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'id', label: 'Forward Current (ID)', value: iDiode, unit: 'A', formatted: formatEngineeringSI(iDiode, 'A'), category: 'CURRENT' },
    { id: 'pd', label: 'Diode Power Dissipation', value: pDiode, unit: 'W', formatted: formatEngineeringSI(pDiode, 'W'), category: 'POWER' },
    { id: 'pr', label: 'Limiting Resistor Power', value: pResistor, unit: 'W', formatted: formatEngineeringSI(pResistor, 'W'), category: 'POWER' }
  );

  if (modelType === 'SHOCKLEY') {
    metrics.push(
      { id: 'rd', label: 'Small-Signal Dynamic Resistance (rd)', value: dynamicResistance, unit: 'Ω', formatted: formatEngineeringSI(dynamicResistance, 'Ω'), category: 'IMPEDANCE' },
      { id: 'vt', label: 'Thermal Voltage (Vt)', value: vt, unit: 'V', formatted: `${(vt * 1000).toFixed(2)} mV`, category: 'VOLTAGE' }
    );
  }

  statusNotes.push(`Operating State: ${iDiode > 0 ? 'FORWARD CONDUCTING' : 'OFF / REVERSE BIASED'}`);
  statusNotes.push(`Current ID = ${formatEngineeringSI(iDiode, 'A')}, Diode Drop VD = ${vDiode.toFixed(3)} V`);

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    // C4-08 (D-CALC-010): the Shockley branch is an IDEAL Shockley
    // model with user-supplied Is/n — it was labelled 'DATASHEET',
    // overstating its fidelity. It is 'TYPICAL', and its limits are
    // disclosed: no series resistance, no reverse breakdown, and Is
    // held constant with temperature (Is(T) is the dominant real
    // diode temperature effect; only Vt(T) is modelled here).
    modelType: 'TYPICAL',
    modelAssumptions: modelType === 'CONSTANT_VF'
      ? [`Assumed constant forward drop Vf = ${vfAssumed} V`, 'Neglected dynamic bulk resistance']
      : [`Shockley equation with Is = ${isSaturationCurrent.toExponential(2)} A`, `Ideality n = ${idealityFactor}`, `Temperature T = ${temperatureC}°C`, 'Ideal Shockley model: no series (bulk) resistance and no reverse breakdown modelled', 'Is is held constant with temperature — real Is roughly doubles every ~10 °C (the dominant diode temperature effect); only Vt varies with T here'],
    primaryEquation: modelType === 'CONSTANT_VF'
      ? 'I_D = \\frac{V_S - V_f}{R}'
      : 'I_D = I_S \\left(e^{\\frac{V_D}{n V_T}} - 1\\right), \\quad V_T = \\frac{kT}{q}',
    substitutedEquation: `I_D = \\frac{${vSupply.toFixed(2)} - ${vDiode.toFixed(3)}}{${rLimit} \\text{ }\\Omega} = ${formatEngineeringSI(iDiode, 'A')}`,
    nodeVoltages: { 'N_IN': vSupply, 'N_ANODE': vDiode, 'GND': 0 },
    branchCurrents: { 'I_Diode': iDiode },
    powerDissipation: { 'P_Diode': pDiode, 'P_Resistor': pResistor },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid,
      powerBalanced,
      powerGenerated: pTotal,
      powerDissipated: pDiode + pResistor,
      powerError
    },
    engineeringInterpretation: `The diode operates with a forward voltage drop of ${vDiode.toFixed(3)}V and draws ${formatEngineeringSI(iDiode, 'A')}, dissipating ${formatEngineeringSI(pDiode, 'W')} in the junction.`
  };
}

/**
 * 2. BJT NPN Transistor Common-Emitter DC Bias Solver
 */
export function solveBJTDCEmitter(params: {
  vcc: number; // Collector supply voltage (V)
  vin: number; // Base input voltage (V)
  rb: number; // Base resistor (Ohms)
  rc: number; // Collector resistor (Ohms)
  beta: number; // DC Current Gain (hFE)
  vbeOn?: number; // Base-emitter on voltage (default 0.7V)
  vceSat?: number; // Collector-emitter saturation voltage (default 0.2V)
}): WorkbenchAnalysisResult {
  const { vcc, vin, rb, rc, beta, vbeOn = 0.7, vceSat = 0.2 } = params;
  if (rb <= 0 || rc <= 0) throw new Error('RESISTANCES_MUST_BE_GREATER_THAN_ZERO');
  if (beta <= 0) throw new Error('BETA_MUST_BE_GREATER_THAN_ZERO');

  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];
  const metrics: TelemetryMetric[] = [];

  let mode: 'CUTOFF' | 'ACTIVE' | 'SATURATION';
  let iB = 0;
  let iC = 0;
  let iE = 0;
  let vCE = vcc;
  let vB = vin;

  // Step 1: Check Cutoff
  if (vin < vbeOn) {
    mode = 'CUTOFF';
    iB = 0;
    iC = 0;
    iE = 0;
    vCE = vcc;
    vB = vin;
    statusNotes.push('Transistor is in CUTOFF mode (Vin < Vbe(on)). Transistor acts as an OPEN switch.');
  } else {
    // Step 2: Assume Active Mode
    iB = (vin - vbeOn) / rb;
    vB = vbeOn;
    const iC_active = beta * iB;
    const vCE_active = vcc - iC_active * rc;

    if (vCE_active > vceSat) {
      mode = 'ACTIVE';
      iC = iC_active;
      iE = iB + iC;
      vCE = vCE_active;
      statusNotes.push(`Transistor is in ACTIVE linear amplification mode (Vce = ${vCE.toFixed(2)} V > Vce(sat)).`);
    } else {
      mode = 'SATURATION';
      vCE = vceSat;
      iC = (vcc - vceSat) / rc;
      iE = iB + iC;
      const forcedBeta = iC / iB;
      statusNotes.push(`Transistor is in SATURATION (Vce clamped at ${vceSat}V). Forced β = ${forcedBeta.toFixed(1)} (Design β = ${beta}). Transistor acts as a CLOSED switch.`);
    }
  }

  const pTransistor = vCE * iC + vB * iB;
  const pRc = Math.pow(iC, 2) * rc;
  const pRb = Math.pow(iB, 2) * rb;
  const pTotal = vcc * iC + vin * iB;

  // C4-08 (M-CALC-004): this solver previously returned empty
  // safetyNotices at every operating point, although its resistor
  // and device dissipations are among the largest in the workbench.
  // Rating guidance now mirrors the Ohm's-law / diode patterns:
  // >0.25 W in a resistor (typical 1/4 W rating, 2× derating) and
  // >0.5 W in the transistor (typical small-signal TO-92 class —
  // the specific part's datasheet rating always governs).
  if (pRc > 0.25) {
    safetyNotices.push({
      severity: pRc > 1.0 ? 'WARNING' : 'CAUTION',
      hazard: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION',
      message: `Collector resistor dissipation is ${formatEngineeringSI(pRc, 'W')}, exceeding typical 1/4W resistor rating.`,
      recommendation: `Use a collector resistor rated for at least ${formatEngineeringSI(pRc * 2, 'W')} (50% derating).`
    });
  }
  if (pRb > 0.25) {
    safetyNotices.push({
      severity: pRb > 1.0 ? 'WARNING' : 'CAUTION',
      hazard: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION',
      message: `Base resistor dissipation is ${formatEngineeringSI(pRb, 'W')}, exceeding typical 1/4W resistor rating.`,
      recommendation: `Use a base resistor rated for at least ${formatEngineeringSI(pRb * 2, 'W')} (50% derating).`
    });
  }
  if (pTransistor > 0.5) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'EXCESSIVE_TRANSISTOR_POWER_DISSIPATION',
      message: `Transistor dissipation is ${formatEngineeringSI(pTransistor, 'W')}, exceeding the rating of typical small-signal transistors (TO-92 class ≈ 0.5 W without heatsinking).`,
      recommendation: 'Check the specific transistor\'s datasheet power rating and junction-temperature limits before building this operating point; add heatsinking or reduce the dissipation.'
    });
  }

  metrics.push(
    { id: 'mode', label: 'Operating Region', value: 0, unit: '', formatted: mode, category: 'RATIO' },
    { id: 'ib', label: 'Base Current (IB)', value: iB, unit: 'A', formatted: formatEngineeringSI(iB, 'A'), category: 'CURRENT' },
    { id: 'ic', label: 'Collector Current (IC)', value: iC, unit: 'A', formatted: formatEngineeringSI(iC, 'A'), category: 'CURRENT' },
    { id: 'vce', label: 'Collector-Emitter Voltage (VCE)', value: vCE, unit: 'V', formatted: `${vCE.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'pd', label: 'Transistor Power Dissipation', value: pTransistor, unit: 'W', formatted: formatEngineeringSI(pTransistor, 'W'), category: 'POWER' }
  );

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'TYPICAL',
    modelAssumptions: [`Piecewise linear BJT model`, `Vbe(on) = ${vbeOn} V`, `Vce(sat) = ${vceSat} V`, `Constant β = ${beta}`],
    primaryEquation: 'I_B = \\frac{V_{in} - V_{BE}}{R_B}, \\quad I_C = \\beta I_B, \\quad V_{CE} = V_{CC} - I_C R_C',
    substitutedEquation: `I_C = ${formatEngineeringSI(iC, 'A')}, \\quad V_{CE} = ${vcc} - (${formatEngineeringSI(iC, 'A')})(${rc} \\text{ }\\Omega) = ${vCE.toFixed(3)} \\text{ V}`,
    nodeVoltages: { 'V_CC': vcc, 'V_IN': vin, 'V_COLLECTOR': vCE, 'V_BASE': vB, 'GND': 0 },
    branchCurrents: { 'I_Base': iB, 'I_Collector': iC, 'I_Emitter': iE },
    powerDissipation: { 'P_Transistor': pTransistor, 'P_Rc': pRc, 'P_Rb': pRb },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: pTotal,
      powerDissipated: pTransistor + pRc + pRb,
      powerError: Math.abs(pTotal - (pTransistor + pRc + pRb))
    },
    engineeringInterpretation: `BJT operates in ${mode} mode with base current of ${formatEngineeringSI(iB, 'A')} commanding collector current of ${formatEngineeringSI(iC, 'A')} and Vce = ${vCE.toFixed(2)}V.`
  };
}

/**
 * 3. MOSFET DC Conduction and Switching Solver
 */
export function solveMOSFETSwitch(params: {
  vdd: number; // Drain supply voltage (V)
  vgs: number; // Gate-source voltage (V)
  rLoad: number; // Drain load resistor (Ohms)
  vTh: number; // Threshold voltage (V, e.g. 2.5V)
  rdsOn: number; // On-state resistance (Ohms, e.g. 0.05 Ω)
  knTransconductance?: number; // A/V^2 for saturation model
}): WorkbenchAnalysisResult {
  const { vdd, vgs, rLoad, vTh, rdsOn, knTransconductance = 1.0 } = params;
  if (rLoad <= 0) throw new Error('LOAD_RESISTANCE_MUST_BE_GREATER_THAN_ZERO');
  if (!Number.isFinite(knTransconductance) || knTransconductance <= 0) throw new Error('INVALID_TRANSCONDUCTANCE_KN');

  const statusNotes: string[] = [];
  const safetyNotices: SafetyNotice[] = [];
  const metrics: TelemetryMetric[] = [];
  let mode: 'CUTOFF' | 'LINEAR_ON' | 'SATURATION';
  let iDrain = 0;
  let vDS = vdd;
  let primaryEquation = '';
  let substitutedEquation = '';

  // D-CALC-002 (C2-21): Rds(on) is a datasheet figure specified only at
  // full gate enhancement — typically Vgs = 4.5 V or 10 V. Just above
  // threshold the device is NOT a fixed Rds(on) resistor: it sits in
  // the square-law SATURATION region, ID = kn·(Vgs − Vth)², using the
  // knTransconductance parameter this solver accepts. Fully-enhanced /
  // Rds(on) behaviour is therefore claimed only when Vgs reaches the
  // stated full-enhancement gate drive AND the load line places the
  // device in the triode region. Audit case: kn = 1 A/V², Vgs − Vth =
  // 0.1 V → ID = 1 · 0.1² = 0.010 A (previously the full Rds(on)-class
  // current, 1.194 A on the preset load, was reported).
  const FULL_ENHANCEMENT_VGS = 4.5; // V — lowest Vgs at which datasheets typically specify Rds(on)
  const vOverdrive = vgs - vTh;

  if (vOverdrive <= 0) {
    mode = 'CUTOFF';
    iDrain = 0;
    vDS = vdd;
    primaryEquation = 'I_D = 0 \\quad (V_{GS} \\le V_{th})';
    substitutedEquation = `V_{GS} = ${vgs} \\text{ V} \\le V_{th} = ${vTh} \\text{ V} \\Rightarrow I_D = 0`;
    statusNotes.push(`MOSFET is in CUTOFF (Vgs ≤ Vth = ${vTh} V). Drain current ID = 0, switch is OPEN.`);
  } else {
    const iSat = knTransconductance * vOverdrive * vOverdrive;
    const vDSatTrial = vdd - iSat * rLoad; // Vds the load line would give at the saturation current
    if (vDSatTrial >= vOverdrive) {
      // The load line leaves Vds ≥ Vgs − Vth, so the channel stays
      // pinched off: square-law saturation governs the current.
      mode = 'SATURATION';
      iDrain = iSat;
      vDS = vDSatTrial;
      primaryEquation = 'I_D = k_n (V_{GS} - V_{th})^2, \\quad V_{DS} = V_{DD} - I_D R_{\\text{Load}}';
      substitutedEquation = `I_D = ${knTransconductance} \\text{ A/V}^2 \\times (${vgs} - ${vTh})^2 = ${formatEngineeringSI(iDrain, 'A')}, \\quad V_{DS} = ${vdd} - (${formatEngineeringSI(iDrain, 'A')})(${rLoad} \\text{ }\\Omega) = ${vDS.toFixed(3)} \\text{ V}`;
      statusNotes.push(`MOSFET is in SATURATION (square-law region): overdrive Vgs − Vth = ${vOverdrive.toFixed(2)} V is far below full enhancement (Vgs ≥ ${FULL_ENHANCEMENT_VGS} V), so Rds(on) does not apply. ID = kn·(Vgs − Vth)² = ${formatEngineeringSI(iDrain, 'A')}, Vds = ${vDS.toFixed(3)} V.`);
    } else if (vgs >= FULL_ENHANCEMENT_VGS) {
      // Fully enhanced and load-limited into the triode region: the
      // datasheet Rds(on) model applies exactly as before.
      mode = 'LINEAR_ON';
      iDrain = vdd / (rLoad + rdsOn);
      vDS = iDrain * rdsOn;
      primaryEquation = 'I_D = \\frac{V_{DD}}{R_{\\text{Load}} + R_{DS(\\text{on})}}, \\quad P_{\\text{loss}} = I_D^2 R_{DS(\\text{on})}';
      substitutedEquation = `I_D = \\frac{${vdd} \\text{ V}}{${rLoad} \\text{ }\\Omega + ${rdsOn} \\text{ }\\Omega} = ${formatEngineeringSI(iDrain, 'A')}`;
      statusNotes.push(`MOSFET is fully ENHANCED ON (Vgs = ${vgs} V ≥ ${FULL_ENHANCEMENT_VGS} V full-enhancement gate drive, so the datasheet Rds(on) model applies). Vds = ${(vDS * 1000).toFixed(1)} mV, Rds(on) = ${rdsOn} Ω.`);
    } else {
      // Triode (linear) region below full enhancement: solve the
      // square-law triode characteristic against the load line,
      // kn·Rload·Vds² − (2·kn·Rload·Vov + 1)·Vds + Vdd = 0, taking the
      // smaller root (the physical root, with Vds < Vov).
      mode = 'LINEAR_ON';
      const qa = knTransconductance * rLoad;
      const qb = -(2 * knTransconductance * rLoad * vOverdrive + 1);
      const disc = Math.max(0, qb * qb - 4 * qa * vdd);
      vDS = (-qb - Math.sqrt(disc)) / (2 * qa);
      iDrain = (vdd - vDS) / rLoad;
      primaryEquation = 'I_D = k_n [2 (V_{GS} - V_{th}) V_{DS} - V_{DS}^2], \\quad V_{DS} = V_{DD} - I_D R_{\\text{Load}}';
      substitutedEquation = `I_D = ${knTransconductance} \\times [2 \\times ${vOverdrive.toFixed(3)} \\times ${vDS.toFixed(3)} - (${vDS.toFixed(3)})^2] = ${formatEngineeringSI(iDrain, 'A')}`;
      statusNotes.push(`MOSFET is in the LINEAR (triode) region but NOT fully enhanced (Vgs = ${vgs} V < ${FULL_ENHANCEMENT_VGS} V): drain current follows the square-law triode characteristic, not the datasheet Rds(on) value. ID = ${formatEngineeringSI(iDrain, 'A')}, Vds = ${vDS.toFixed(3)} V.`);
    }
  }

  // Device dissipation is Vds · ID in every region (this reduces to
  // ID² · Rds(on) in the fully-enhanced branch, where Vds = ID·Rds(on)).
  const pMosfet = vDS * iDrain;
  const pLoad = Math.pow(iDrain, 2) * rLoad;
  const pTotal = vdd * iDrain;

  // C4-08 (M-CALC-004): this solver previously returned empty
  // safetyNotices at every operating point — its own preset
  // dissipates 14.26 W in the load resistor in silence. Rating
  // guidance now mirrors the Ohm's-law / diode patterns: >0.25 W
  // in the load resistor (typical 1/4 W rating, 2× derating) and
  // >1 W in the device (heatsinking / datasheet check).
  if (pLoad > 0.25) {
    safetyNotices.push({
      severity: pLoad > 1.0 ? 'WARNING' : 'CAUTION',
      hazard: 'EXCESSIVE_RESISTOR_POWER_DISSIPATION',
      message: `Load resistor dissipation is ${formatEngineeringSI(pLoad, 'W')}, exceeding typical 1/4W resistor rating.`,
      recommendation: `Use a load resistor rated for at least ${formatEngineeringSI(pLoad * 2, 'W')} (50% derating).`
    });
  }
  if (pMosfet > 1.0) {
    safetyNotices.push({
      severity: 'WARNING',
      hazard: 'EXCESSIVE_MOSFET_POWER_DISSIPATION',
      message: `MOSFET conduction dissipation is ${formatEngineeringSI(pMosfet, 'W')}, which requires a suitably rated device and heatsinking.`,
      recommendation: 'Check the specific MOSFET\'s datasheet power rating and thermal resistance before building this operating point; add a heatsink or choose a lower-Rds(on) device.'
    });
  }

  metrics.push(
    { id: 'mode', label: 'Operating State', value: 0, unit: '', formatted: mode, category: 'RATIO' },
    { id: 'id', label: 'Drain Current (ID)', value: iDrain, unit: 'A', formatted: formatEngineeringSI(iDrain, 'A'), category: 'CURRENT' },
    { id: 'vds', label: 'Drain-Source Voltage (VDS)', value: vDS, unit: 'V', formatted: `${vDS.toFixed(3)} V`, category: 'VOLTAGE' },
    { id: 'pd', label: 'MOSFET Conduction Loss', value: pMosfet, unit: 'W', formatted: formatEngineeringSI(pMosfet, 'W'), category: 'POWER' },
    { id: 'pload', label: 'Load Power Dissipated', value: pLoad, unit: 'W', formatted: formatEngineeringSI(pLoad, 'W'), category: 'POWER' }
  );

  return {
    mode: 'DC',
    solverType: 'ANALYTICAL',
    modelType: 'TYPICAL',
    modelAssumptions: [`N-Channel Enhancement MOSFET model`, `Threshold Vth = ${vTh} V`, `Square-law transconductance kn = ${knTransconductance} A/V²`, `Rds(on) = ${rdsOn} Ω, specified only at full enhancement (Vgs ≥ ${FULL_ENHANCEMENT_VGS} V)`],
    primaryEquation,
    substitutedEquation,
    nodeVoltages: { 'V_DD': vdd, 'V_GATE': vgs, 'V_DRAIN': vDS, 'GND': 0 },
    branchCurrents: { 'I_Drain': iDrain },
    powerDissipation: { 'P_MOSFET': pMosfet, 'P_Load': pLoad },
    metrics,
    statusNotes,
    safetyNotices,
    validation: {
      kclValid: true,
      kvlValid: true,
      powerBalanced: true,
      powerGenerated: pTotal,
      powerDissipated: pMosfet + pLoad,
      powerError: Math.abs(pTotal - (pMosfet + pLoad))
    },
    engineeringInterpretation: `With Vgs = ${vgs}V (Vth = ${vTh}V), the MOSFET is in ${mode}, conducting ${formatEngineeringSI(iDrain, 'A')} through the load with conduction losses of ${formatEngineeringSI(pMosfet, 'W')}.`
  };
}
