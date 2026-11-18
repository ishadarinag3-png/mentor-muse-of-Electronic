/**
 * MOSFET / JFET ENGINEERING CALCULATOR ENGINE (CHAPTER 6 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the BJT engine style.
 *  1. RDS(on) conduction loss & junction temperature (P = ID^2 x RDS(on))
 *  2. Gate-drive average current & gate power from total gate charge (Qg x f)
 *  3. Switching-loss estimate (triangular overlap: 0.5 x VDS x ID x (tr+tf) x f)
 *  4. Square-law drain current (ROUGH first-order model — labelled as such everywhere)
 *  5. JFET self-bias Q-point (exact quadratic solution of the Shockley transfer equation)
 *
 * FACTS DISCIPLINE: VGS(th) is a min/max RANGE measured at a tiny test current —
 * no engine here designs a switch "at" VGS(th). RDS(on) is only valid at the VGS,
 * ID and temperature it was specified at. The square-law calculator is the rough
 * long-channel teaching model; real short-channel power MOSFETs deviate strongly,
 * which is exactly why switching design uses RDS(on) and Qg from the datasheet.
 */
export interface MosCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface MosCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: MosCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }

// 1. Conduction loss & junction temperature
export interface ConductionLossResult extends MosCalcBaseResult {
  conductionPowerW: number; vdsOnV: number; junctionTempC: number; marginToMaxC: number; status: string;
}
export function calculateConductionLoss(p: {
  drainCurrentA: number; rdsOnMilliOhms: number; ambientTempC: number; thermalResistanceCPerW: number; maxJunctionTempC: number;
}): ConductionLossResult {
  const warnings: string[] = [];
  const assumptions = [
    'Fully-enhanced conduction only: Pcond = ID^2 x RDS(on) with the device held ON by a gate voltage at (or above) the VGS at which that RDS(on) was specified. RDS(on) rises with junction temperature (roughly +0.4–0.7 %/°C class for silicon power MOSFETs, part-dependent) — re-run with the HOT RDS(on) from the datasheet normalised curve for a worst-case audit.',
    'VDS(on) = ID x RDS(on) is the voltage the load does NOT receive while the switch is on.',
  ];
  const limitations = [
    'Switching (overlap) losses and body-diode conduction are NOT included here — Calculator 3 estimates the overlap term; total device heat is conduction + switching.',
    'RthJA must be the datasheet value for YOUR package and mounting (free air vs heatsink changes it by an order of magnitude).',
  ];
  const bad: ConductionLossResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], conductionPowerW: 0, vdsOnV: 0, junctionTempC: 0, marginToMaxC: 0, status: '' };
  if (!pos(p.drainCurrentA) || !pos(p.rdsOnMilliOhms) || !Number.isFinite(p.ambientTempC) || !pos(p.thermalResistanceCPerW) || !pos(p.maxJunctionTempC)) {
    return { ...bad, error: 'Drain current, RDS(on), RthJA and Tj(max) must be > 0; ambient must be finite.' };
  }
  const rds = p.rdsOnMilliOhms / 1e3;
  const pcond = p.drainCurrentA * p.drainCurrentA * rds;
  const vdsOn = p.drainCurrentA * rds;
  const tj = p.ambientTempC + pcond * p.thermalResistanceCPerW;
  const margin = p.maxJunctionTempC - tj;
  const status = margin < 0 ? 'OVERHEATED (Tj exceeds maximum)' : margin < 25 ? 'HOT (less than 25 °C margin)' : 'SAFE (≥25 °C margin)';
  if (margin < 0) warnings.push(`Junction temperature ${tj.toFixed(1)} °C exceeds the ${p.maxJunctionTempC} °C maximum — lower ID, choose a lower-RDS(on) part, parallel devices, or heatsink.`);
  if (vdsOn > 1) warnings.push(`VDS(on) is ${vdsOn.toFixed(2)} V: the "switch" is dropping real voltage. Check that the gate is driven at the VGS the RDS(on) was specified at — driving a standard MOSFET at logic voltage without a logic-level part is the classic cause.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'On-state voltage drop', formulaLatex: 'V_{DS(on)} = I_D R_{DS(on)}', valueDisplay: `${vdsOn.toPrecision(4)} V` },
      { label: 'Conduction loss', formulaLatex: 'P_{cond} = I_D^2 R_{DS(on)}', valueDisplay: `${pcond.toPrecision(4)} W` },
      { label: 'Junction temperature (conduction only)', formulaLatex: 'T_J = T_A + P_{cond} R_{\\theta JA}', valueDisplay: `${tj.toPrecision(4)} °C (${status})` },
    ],
    conductionPowerW: pcond, vdsOnV: vdsOn, junctionTempC: tj, marginToMaxC: margin, status,
  };
}

// 2. Gate-drive average current & gate power from total gate charge
export interface GateDriveResult extends MosCalcBaseResult {
  averageGateCurrentMa: number; gatePowerMw: number; peakGateCurrentA: number; chargePerCycleNc: number;
}
export function calculateGateDrive(p: {
  totalGateChargeNc: number; switchingFreqKhz: number; driveVoltageV: number; gateResistorOhms: number;
}): GateDriveResult {
  const warnings: string[] = [];
  const assumptions = [
    'Total gate charge Qg (at the stated VGS and VDS test conditions) is the charge the driver must deliver every turn-on and remove every turn-off: IG(avg) = Qg x fSW and Pgate = Qg x Vdrive x fSW. The gate power is dissipated in the driver + gate resistor, NOT in the MOSFET die.',
    'Peak gate current is the crude initial estimate IG(pk) ≈ Vdrive / RG (gate at 0 V, internal gate resistance neglected). The Miller plateau current — which sets the actual switching time — is (Vdrive − Vplateau)/RG; both are estimates, the plateau form is the design-useful one.',
  ];
  const limitations = [
    'Qg depends on VDS (Miller charge Qgd grows with bus voltage) and on VGS: use the datasheet Qg at YOUR bus voltage and drive voltage, not the headline test point.',
    'A bare MCU pin is a weak gate driver (tens of mA class): at high fSW or large Qg the average AND peak currents here decide whether a dedicated driver IC is required.',
  ];
  const bad: GateDriveResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], averageGateCurrentMa: 0, gatePowerMw: 0, peakGateCurrentA: 0, chargePerCycleNc: 0 };
  if (!pos(p.totalGateChargeNc) || !pos(p.switchingFreqKhz) || !pos(p.driveVoltageV) || !pos(p.gateResistorOhms)) {
    return { ...bad, error: 'Qg, switching frequency, drive voltage and gate resistance must all be > 0.' };
  }
  const qgC = p.totalGateChargeNc * 1e-9;
  const fHz = p.switchingFreqKhz * 1e3;
  const igAvgA = qgC * fHz;
  const pGateW = qgC * p.driveVoltageV * fHz;
  const igPk = p.driveVoltageV / p.gateResistorOhms;
  if (igAvgA * 1e3 > 20) warnings.push(`Average gate current is ${(igAvgA * 1e3).toFixed(1)} mA — beyond what many MCU pins should source continuously. A gate-driver IC is the professional answer at this Qg x f product.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Average gate current', formulaLatex: 'I_{G(avg)} = Q_g f_{SW}', valueDisplay: `${(igAvgA * 1e3).toPrecision(4)} mA` },
      { label: 'Gate-drive power (in driver + RG)', formulaLatex: 'P_{gate} = Q_g V_{drive} f_{SW}', valueDisplay: `${(pGateW * 1e3).toPrecision(4)} mW` },
      { label: 'Initial peak gate current estimate', formulaLatex: 'I_{G(pk)} \\approx \\frac{V_{drive}}{R_G}', valueDisplay: `${igPk.toPrecision(4)} A` },
    ],
    averageGateCurrentMa: igAvgA * 1e3, gatePowerMw: pGateW * 1e3, peakGateCurrentA: igPk, chargePerCycleNc: p.totalGateChargeNc,
  };
}

// 3. Switching-loss estimate (triangular voltage/current overlap)
export interface SwitchingLossResult extends MosCalcBaseResult {
  energyPerCycleUj: number; switchingPowerW: number; transitionTimeNs: number;
}
export function calculateSwitchingLoss(p: {
  busVoltageV: number; drainCurrentA: number; riseTimeNs: number; fallTimeNs: number; switchingFreqKhz: number;
}): SwitchingLossResult {
  const warnings: string[] = [];
  const assumptions = [
    'Hard-switched triangular-overlap estimate: during each transition, voltage and current cross linearly, so E(one transition) ≈ ½ x VDS x ID x t and Psw = ½ x VDS x ID x (tr + tf) x fSW. This is the standard first estimate taught for switch design — not a substitute for double-pulse measurement.',
    'Transition times tr/tf are the DATASHEET values at the stated RG, VGS and ID test conditions, or measured values. A larger RG stretches them roughly proportionally and raises Psw while softening EMI and dv/dt stress.',
  ];
  const limitations = [
    'Body-diode reverse-recovery loss (Qrr) in bridge/half-bridge service, output-capacitance (Coss) energy, and gate-drive loss (Calculator 2) are additional terms not included here.',
    'Inductive clamping, layout inductance ringing and dv/dt false turn-on are layout/drive problems this estimate cannot see — Lesson 7 covers them.',
  ];
  const bad: SwitchingLossResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], energyPerCycleUj: 0, switchingPowerW: 0, transitionTimeNs: 0 };
  if (!pos(p.busVoltageV) || !pos(p.drainCurrentA) || !nonNeg(p.riseTimeNs) || !nonNeg(p.fallTimeNs) || !pos(p.switchingFreqKhz)) {
    return { ...bad, error: 'Bus voltage, drain current and frequency must be > 0; transition times must be >= 0.' };
  }
  const tTot = p.riseTimeNs + p.fallTimeNs;
  if (tTot <= 0) return { ...bad, error: 'At least one of tr / tf must be > 0, otherwise there is no transition to estimate.' };
  const eCycleJ = 0.5 * p.busVoltageV * p.drainCurrentA * (tTot * 1e-9);
  const psw = eCycleJ * p.switchingFreqKhz * 1e3;
  if (psw > 5) warnings.push(`Estimated switching loss is ${psw.toFixed(2)} W — at this level the design needs a faster drive (smaller RG / driver IC), a lower bus/current, a lower fSW, or a soft-switching topology.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Energy per switching cycle (both transitions)', formulaLatex: 'E_{SW} = \\tfrac{1}{2} V_{DS} I_D (t_r + t_f)', valueDisplay: `${(eCycleJ * 1e6).toPrecision(4)} µJ` },
      { label: 'Switching power', formulaLatex: 'P_{SW} = E_{SW} f_{SW}', valueDisplay: `${psw.toPrecision(4)} W` },
    ],
    energyPerCycleUj: eCycleJ * 1e6, switchingPowerW: psw, transitionTimeNs: tTot,
  };
}

// 4. Square-law drain current — the ROUGH long-channel teaching model
export interface SquareLawResult extends MosCalcBaseResult {
  overdriveV: number; drainCurrentMa: number; transconductanceMs: number; region: string;
}
export function calculateSquareLaw(p: {
  kMaPerV2: number; vgsV: number; vthV: number; vdsV: number;
}): SquareLawResult {
  const warnings: string[] = [];
  const assumptions = [
    'ROUGH MODEL WARNING: ID = K x (VGS − Vth)^2 in saturation is the long-channel, first-order teaching model with K = kn/2 lumping mobility, oxide capacitance and W/L. Real short-channel and power MOSFETs deviate strongly (velocity saturation makes ID grow more nearly linearly at high VGS). Use it to build intuition and for small-signal estimates — NEVER to promise a production drain current.',
    'Vth here is ONE point inside the datasheet VGS(th) min/max range. Re-run at both range edges before believing any conclusion: Lesson 3 shows the same circuit predicting a 9:1 current spread across a 2–4 V threshold range.',
  ];
  const limitations = [
    'Channel-length modulation (lambda), body effect, mobility degradation and temperature are all neglected.',
    'Switching design must NOT use this model: a switch is designed fully-enhanced from RDS(on) at the applied VGS (Calculator 1).',
  ];
  const bad: SquareLawResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], overdriveV: 0, drainCurrentMa: 0, transconductanceMs: 0, region: '' };
  if (!pos(p.kMaPerV2) || !Number.isFinite(p.vgsV) || !pos(p.vthV) || !nonNeg(p.vdsV)) {
    return { ...bad, error: 'K and Vth must be > 0; VGS finite; VDS >= 0.' };
  }
  const vov = p.vgsV - p.vthV;
  if (vov <= 0) {
    return {
      valid: true, warnings: ['VGS is at or below the chosen Vth point: the model device is OFF (sub-threshold leakage aside). Remember Vth is a range — a lower-Vth sample of the same part may already conduct.'], assumptions, limitations,
      steps: [{ label: 'Overdrive voltage', formulaLatex: 'V_{OV} = V_{GS} - V_{th}', valueDisplay: `${vov.toPrecision(4)} V (≤ 0 → cutoff)` }],
      overdriveV: vov, drainCurrentMa: 0, transconductanceMs: 0, region: 'CUTOFF (VGS ≤ Vth in this model)',
    };
  }
  const saturated = p.vdsV >= vov;
  const idMa = saturated ? p.kMaPerV2 * vov * vov : p.kMaPerV2 * (2 * vov * p.vdsV - p.vdsV * p.vdsV);
  const gmMs = saturated ? 2 * p.kMaPerV2 * vov : 2 * p.kMaPerV2 * p.vdsV;
  const region = saturated ? 'SATURATION (active) — VDS ≥ VOV' : 'LINEAR / TRIODE — VDS < VOV';
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Overdrive voltage', formulaLatex: 'V_{OV} = V_{GS} - V_{th}', valueDisplay: `${vov.toPrecision(4)} V` },
      { label: saturated ? 'Drain current (saturation, square law)' : 'Drain current (linear region)', formulaLatex: saturated ? 'I_D = K (V_{GS} - V_{th})^2' : 'I_D = K \\left( 2 V_{OV} V_{DS} - V_{DS}^2 \\right)', valueDisplay: `${idMa.toPrecision(4)} mA` },
      { label: 'Transconductance at this point', formulaLatex: saturated ? 'g_m = \\frac{2 I_D}{V_{OV}} \\;\\text{(saturation form)}' : 'g_m = 2 K V_{DS} \\;\\text{(triode form)}', valueDisplay: `${gmMs.toPrecision(4)} mS` },
    ],
    overdriveV: vov, drainCurrentMa: idMa, transconductanceMs: gmMs, region,
  };
}

// 5. JFET self-bias Q-point (exact solution)
export interface JfetSelfBiasResult extends MosCalcBaseResult {
  drainCurrentMa: number; vgsV: number; gmMs: number; gm0Ms: number; vdsV: number; region: string;
}
export function calculateJfetSelfBias(p: {
  idssMa: number; pinchOffMagnitudeV: number; sourceResistorOhms: number; drainResistorOhms: number; supplyV: number;
}): JfetSelfBiasResult {
  const warnings: string[] = [];
  const assumptions = [
    'N-channel JFET transfer (Shockley) equation: ID = IDSS x (1 − VGS/VP)^2 with VP negative (entered here as its magnitude). Self-bias sets VGS = −ID x RS, and the calculator solves the resulting quadratic exactly, taking the physical (smaller) root.',
    'IDSS and VP are WIDE-RANGE parameters (a single JFET type can span several-to-one in IDSS). The Q-point found here is for the IDSS/VP pair entered — re-run at the datasheet min/max corners before trusting a production bias.',
  ];
  const limitations = [
    'The solution assumes the device stays in saturation: the calculator checks VDS ≥ VGS − VP (i.e. VDS ≥ |VP| − |VGS| headroom form) and flags pinch-off violation.',
    'Gate leakage, channel-length modulation and temperature drift of IDSS/VP are neglected.',
  ];
  const bad: JfetSelfBiasResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], drainCurrentMa: 0, vgsV: 0, gmMs: 0, gm0Ms: 0, vdsV: 0, region: '' };
  if (!pos(p.idssMa) || !pos(p.pinchOffMagnitudeV) || !pos(p.sourceResistorOhms) || !nonNeg(p.drainResistorOhms) || !pos(p.supplyV)) {
    return { ...bad, error: 'IDSS, |VP|, RS and supply must be > 0; RD must be >= 0.' };
  }
  const idssA = p.idssMa / 1e3;
  const vp = p.pinchOffMagnitudeV;
  // ID = IDSS (1 - ID*RS/VPmag)^2  →  IDSS*a² ID² − (2 IDSS a + 1) ID + IDSS = 0, a = RS/VPmag
  const a = p.sourceResistorOhms / vp;
  const A = idssA * a * a;
  const B = -(2 * idssA * a + 1);
  const C = idssA;
  const disc = B * B - 4 * A * C;
  if (disc < 0) return { ...bad, error: 'No real self-bias solution for these values (check IDSS, VP and RS).' };
  const idA = (-B - Math.sqrt(disc)) / (2 * A);
  const vgs = -idA * p.sourceResistorOhms;
  const gm0 = (2 * idssA) / vp;
  const gm = gm0 * (1 - Math.abs(vgs) / vp);
  const vds = p.supplyV - idA * (p.drainResistorOhms + p.sourceResistorOhms);
  const satHeadroom = vp - Math.abs(vgs); // minimum VDS for saturation ≈ VGS − VP = |VP| − |VGS|
  const region = vds >= satHeadroom ? 'SATURATION (active) — self-bias Q-point valid' : 'BELOW PINCH-OFF HEADROOM — device enters the linear region; raise supply or lower RD/ID';
  if (vds < satHeadroom) warnings.push(`VDS (${vds.toFixed(2)} V) is below the saturation headroom (|VP| − |VGS| = ${satHeadroom.toFixed(2)} V): the Q-point slides into the linear region and gain collapses.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Solve ID = IDSS(1 − ID·RS/|VP|)² (smaller root)', formulaLatex: 'I_D = I_{DSS} \\left(1 - \\frac{I_D R_S}{|V_P|}\\right)^2', valueDisplay: `${(idA * 1e3).toPrecision(4)} mA` },
      { label: 'Gate-source bias produced by RS', formulaLatex: 'V_{GS} = -I_D R_S', valueDisplay: `${vgs.toPrecision(4)} V` },
      { label: 'Transconductance at the Q-point', formulaLatex: 'g_m = g_{m0} \\left(1 - \\frac{|V_{GS}|}{|V_P|}\\right), \\quad g_{m0} = \\frac{2 I_{DSS}}{|V_P|}', valueDisplay: `gm = ${(gm * 1e3).toPrecision(4)} mS (gm0 = ${(gm0 * 1e3).toPrecision(4)} mS)` },
      { label: 'Drain-source voltage', formulaLatex: 'V_{DS} = V_{DD} - I_D (R_D + R_S)', valueDisplay: `${vds.toPrecision(4)} V` },
    ],
    drainCurrentMa: idA * 1e3, vgsV: vgs, gmMs: gm * 1e3, gm0Ms: gm0 * 1e3, vdsV: vds, region,
  };
}
