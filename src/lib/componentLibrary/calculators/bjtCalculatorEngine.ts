/**
 * BJT ENGINEERING CALCULATOR ENGINE (CHAPTER 5 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the diode engine style.
 *  1. Voltage-divider bias Q-point (Thevenin base circuit, full beta-dependent solution)
 *  2. Switch / driver base-resistor design (forced beta + saturation audit)
 *  3. Small-signal parameters (gm = IC/VT, rpi = beta/gm, re = VT/IE, CE voltage gain)
 *  4. Power dissipation & junction temperature (Pd = VCE*IC + VBE*IB, Tj = Ta + Pd*RthJA)
 *  5. Load-line endpoints (cutoff / saturation corners, Q-point, undistorted swing)
 *
 * FACTS DISCIPLINE: beta (hFE) is a WIDE-RANGE parameter. These engines never
 * present a single exact beta as a guarantee: the bias calculator shows the
 * stiffness ratio so the learner can judge beta sensitivity, and the switch
 * calculator designs with FORCED beta (typically 10) so saturation is assured
 * for any in-spec device. VT = kT/q with exact SI k and q.
 */
export interface BjtCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface BjtCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: BjtCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }
export function bjtThermalVoltageMv(tempK: number): number {
  return (1.380649e-23 * tempK / 1.602176634e-19) * 1e3;
}

// 1. Voltage-divider bias Q-point (Thevenin solution)
export interface DividerBiasResult extends BjtCalcBaseResult {
  vthV: number; rthOhms: number; ibUa: number; icMa: number; ieMa: number;
  veV: number; vcV: number; vceV: number; dividerCurrentMa: number;
  stiffnessRatio: number; icSatMa: number; region: string;
}
export function calculateDividerBias(p: {
  vccV: number; r1Ohms: number; r2Ohms: number; rcOhms: number; reOhms: number; beta: number; vbeV: number; vceSatV?: number;
}): DividerBiasResult {
  const warnings: string[] = [];
  const assumptions = [
    'Thevenin solution of the base divider: VTH = VCC*R2/(R1+R2), RTH = R1||R2, IB = (VTH - VBE)/(RTH + (beta+1)*RE). This keeps the real beta dependence visible instead of hiding it behind the stiff-divider approximation.',
    'Active-region model with constant VBE at the operating point (use ~0.7 V for silicon at mA currents; read the datasheet/base-emitter data for precision work).',
  ];
  const limitations = [
    'beta is a wide-range, temperature-dependent parameter: re-run this calculator at beta(min) and beta(max) from the datasheet hFE group to see the Q-point spread. A stiff divider (stiffness ratio >= 10) keeps that spread small.',
    'Leakage (ICBO) and Early effect are neglected; both matter at high temperature or high VCE.',
  ];
  const vceSat = p.vceSatV ?? 0.2;
  const bad: DividerBiasResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], vthV: 0, rthOhms: 0, ibUa: 0, icMa: 0, ieMa: 0, veV: 0, vcV: 0, vceV: 0, dividerCurrentMa: 0, stiffnessRatio: 0, icSatMa: 0, region: '' };
  if (!pos(p.vccV) || !pos(p.r1Ohms) || !pos(p.r2Ohms) || !pos(p.rcOhms) || !nonNeg(p.reOhms) || !pos(p.beta) || !pos(p.vbeV)) {
    return { ...bad, error: 'VCC, R1, R2, RC, beta and VBE must be > 0; RE must be >= 0.' };
  }
  const vth = p.vccV * p.r2Ohms / (p.r1Ohms + p.r2Ohms);
  const rth = p.r1Ohms * p.r2Ohms / (p.r1Ohms + p.r2Ohms);
  if (vth <= p.vbeV) return { ...bad, error: `Divider voltage VTH (${vth.toFixed(3)} V) does not exceed VBE (${p.vbeV} V): the transistor cannot turn on.` };
  const ib = (vth - p.vbeV) / (rth + (p.beta + 1) * p.reOhms);
  const ic = p.beta * ib; const ie = (p.beta + 1) * ib;
  const ve = ie * p.reOhms; const vc = p.vccV - ic * p.rcOhms; const vce = vc - ve;
  const iDiv = p.vccV / (p.r1Ohms + p.r2Ohms);
  const stiffness = ib > 0 ? iDiv / ib : Infinity;
  const icSat = (p.vccV - vceSat) / (p.rcOhms + p.reOhms);
  const region = vce <= vceSat || ic >= icSat ? 'SATURATED (or at its edge) — reduce RC/RE or raise the divider voltage' : 'ACTIVE — Q-point is in the linear region';
  if (stiffness < 10) warnings.push(`Stiffness ratio is only ${stiffness.toFixed(1)} (< 10): the Q-point will move noticeably with beta spread. Lower R1/R2 (keeping their ratio) or raise RE to stiffen the bias.`);
  if (vce < 1) warnings.push('VCE is under 1 V: the stage has almost no output swing headroom even if it is not fully saturated.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Divider (Thevenin) voltage and resistance', formulaLatex: 'V_{TH} = V_{CC}\\frac{R_2}{R_1+R_2}, \\quad R_{TH} = R_1 \\parallel R_2', valueDisplay: `VTH = ${vth.toPrecision(4)} V, RTH = ${rth.toPrecision(4)} Ω` },
      { label: 'Base current from the base loop', formulaLatex: 'I_B = \\frac{V_{TH} - V_{BE}}{R_{TH} + (\\beta+1)R_E}', valueDisplay: `${(ib * 1e6).toPrecision(4)} µA` },
      { label: 'Collector quantities and Q-point', formulaLatex: 'I_C = \\beta I_B, \\quad V_{CE} = V_{CC} - I_C R_C - I_E R_E', valueDisplay: `IC = ${(ic * 1e3).toPrecision(4)} mA, VCE = ${vce.toPrecision(4)} V (${region.split(' —')[0]})` },
    ],
    vthV: vth, rthOhms: rth, ibUa: ib * 1e6, icMa: ic * 1e3, ieMa: ie * 1e3, veV: ve, vcV: vc, vceV: vce,
    dividerCurrentMa: iDiv * 1e3, stiffnessRatio: stiffness, icSatMa: icSat * 1e3, region,
  };
}

// 2. Switch / driver base-resistor design with forced beta
export interface SwitchDesignResult extends BjtCalcBaseResult {
  requiredIbMa: number; baseResistorOhms: number; linearIbMa: number; overdriveFactor: number;
  transistorPowerMw: number; baseResistorPowerMw: number;
}
export function calculateSwitchBaseResistor(p: {
  collectorCurrentMa: number; forcedBeta: number; driveVoltageV: number; vbeSatV: number; vceSatV: number; betaMin: number;
}): SwitchDesignResult {
  const warnings: string[] = [];
  const assumptions = [
    'Switch design uses FORCED beta (beta_forced = IC/IB, typically 5–20, default teaching value 10) — NOT the datasheet hFE. Forcing IB well above IC/hFE(min) guarantees saturation across the whole hFE production spread and over temperature.',
    'VBE(sat) and VCE(sat) are typical-with-conditions teaching values (~0.7 V and ~0.2 V class for small-signal silicon at moderate current); read the datasheet saturation curves at YOUR IC/IB for production design.',
  ];
  const limitations = [
    'The driving source (MCU pin, logic gate) must actually be able to source the required IB — check its output-current rating; if it cannot, use a Darlington, a second transistor stage, or a MOSFET.',
    'Storage time grows with overdrive: very deep saturation slows turn-off. For fast PWM, moderate forced beta (10–20) or a Baker clamp / MOSFET is preferred.',
  ];
  const bad: SwitchDesignResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], requiredIbMa: 0, baseResistorOhms: 0, linearIbMa: 0, overdriveFactor: 0, transistorPowerMw: 0, baseResistorPowerMw: 0 };
  if (!pos(p.collectorCurrentMa) || !pos(p.forcedBeta) || !pos(p.driveVoltageV) || !pos(p.vbeSatV) || !nonNeg(p.vceSatV) || !pos(p.betaMin)) {
    return { ...bad, error: 'Load current, forced beta, drive voltage, VBE(sat) and hFE(min) must be > 0; VCE(sat) must be >= 0.' };
  }
  if (p.driveVoltageV <= p.vbeSatV) return { ...bad, error: 'Drive voltage must exceed VBE(sat), otherwise no base current can flow.' };
  if (p.forcedBeta >= p.betaMin) warnings.push('Forced beta is not below hFE(min): the design may not saturate for a minimum-gain device. Choose forced beta well under hFE(min) (10 is the classic teaching value).');
  const icA = p.collectorCurrentMa / 1e3;
  const ibA = icA / p.forcedBeta;
  const rb = (p.driveVoltageV - p.vbeSatV) / ibA;
  const ibLinearMa = p.collectorCurrentMa / p.betaMin;
  const overdrive = ibLinearMa > 0 ? (ibA * 1e3) / ibLinearMa : Infinity;
  const pTransMw = (p.vceSatV * icA + p.vbeSatV * ibA) * 1e3;
  const pRbMw = (p.driveVoltageV - p.vbeSatV) * ibA * 1e3;
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Required base current (forced beta)', formulaLatex: 'I_B = \\frac{I_C}{\\beta_{\\text{forced}}}', valueDisplay: `${(ibA * 1e3).toPrecision(4)} mA` },
      { label: 'Base resistor', formulaLatex: 'R_B = \\frac{V_{\\text{drive}} - V_{BE(sat)}}{I_B}', valueDisplay: `${rb.toPrecision(4)} Ω` },
      { label: 'Saturation audit vs hFE(min)', formulaLatex: '\\text{Overdrive} = \\frac{I_B}{I_C / h_{FE(min)}}', valueDisplay: `${overdrive.toPrecision(3)}x the minimum linear base current` },
    ],
    requiredIbMa: ibA * 1e3, baseResistorOhms: rb, linearIbMa: ibLinearMa, overdriveFactor: overdrive,
    transistorPowerMw: pTransMw, baseResistorPowerMw: pRbMw,
  };
}

// 3. Small-signal parameters and common-emitter voltage gain
export interface SmallSignalResult extends BjtCalcBaseResult {
  thermalVoltageMv: number; gmMs: number; rPiOhms: number; reOhms: number; voltageGain: number; voltageGainDb: number;
}
export function calculateSmallSignal(p: {
  icMa: number; betaAc: number; rcOhms: number; rlOhms?: number; reUnbypassedOhms?: number; tempK?: number;
}): SmallSignalResult {
  const warnings: string[] = [];
  const assumptions = [
    'Hybrid-pi model at the Q-point: gm = IC/VT, r_pi = beta_ac/gm, re = VT/IE ≈ VT/IC (alpha ≈ 1). VT = kT/q = 25.852 mV at 300 K.',
    'Voltage gain Av = -gm * (RC || RL) / (1 + gm*RE_unbypassed), equivalently -(RC||RL)/(re + RE_unbypassed). The minus sign is the 180° phase inversion of the common-emitter stage.',
  ];
  const limitations = [
    'beta_ac (small-signal hfe) differs from the DC hFE and varies with IC and device; r_pi inherits that spread. Gain set by RC/re is far more predictable than gain set by beta.',
    'At high frequency, junction capacitances and the Miller effect roll the gain off (see fT in Lesson 5); this calculator is the low-frequency value.',
  ];
  const bad: SmallSignalResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], thermalVoltageMv: 0, gmMs: 0, rPiOhms: 0, reOhms: 0, voltageGain: 0, voltageGainDb: 0 };
  const tempK = p.tempK ?? 300;
  const reUn = p.reUnbypassedOhms ?? 0;
  if (!pos(p.icMa) || !pos(p.betaAc) || !pos(p.rcOhms) || !nonNeg(reUn) || !pos(tempK)) {
    return { ...bad, error: 'IC, beta(ac), RC and temperature must be > 0; unbypassed RE must be >= 0.' };
  }
  const vtMv = bjtThermalVoltageMv(tempK); const vt = vtMv / 1e3;
  const icA = p.icMa / 1e3;
  const gm = icA / vt;
  const rPi = p.betaAc / gm;
  const re = vt / icA;
  const rcAc = p.rlOhms && p.rlOhms > 0 ? (p.rcOhms * p.rlOhms) / (p.rcOhms + p.rlOhms) : p.rcOhms;
  const av = -gm * rcAc / (1 + gm * reUn);
  const avDb = 20 * Math.log10(Math.abs(av));
  if (reUn > 0) warnings.push('Unbypassed emitter resistance trades gain for linearity and predictability: gain now depends mostly on resistor ratios, not on the device.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Transconductance', formulaLatex: 'g_m = \\frac{I_C}{V_T}', valueDisplay: `${(gm * 1e3).toPrecision(4)} mS at VT = ${vtMv.toPrecision(4)} mV` },
      { label: 'Base input resistance', formulaLatex: 'r_\\pi = \\frac{\\beta_{ac}}{g_m}, \\qquad r_e = \\frac{V_T}{I_C}', valueDisplay: `rπ = ${rPi.toPrecision(4)} Ω, re = ${re.toPrecision(4)} Ω` },
      { label: 'Common-emitter voltage gain', formulaLatex: 'A_v = \\frac{-g_m (R_C \\parallel R_L)}{1 + g_m R_{E,unbypassed}}', valueDisplay: `${av.toPrecision(4)} (${avDb.toPrecision(3)} dB)` },
    ],
    thermalVoltageMv: vtMv, gmMs: gm * 1e3, rPiOhms: rPi, reOhms: re, voltageGain: av, voltageGainDb: avDb,
  };
}

// 4. Power dissipation & junction temperature
export interface BjtThermalResult extends BjtCalcBaseResult {
  dissipatedPowerW: number; collectorPowerW: number; basePowerW: number; junctionTempC: number; marginToMaxC: number; status: string;
}
export function calculateBjtThermal(p: {
  vceV: number; icMa: number; vbeV: number; ibMa: number; ambientTempC: number; thermalResistanceCPerW: number; maxJunctionTempC: number;
}): BjtThermalResult {
  const warnings: string[] = [];
  const assumptions = [
    'Total device dissipation Pd = VCE*IC + VBE*IB. The collector term dominates in almost every design; the base term is kept so the accounting is exact.',
    'RthJA must be the datasheet value for YOUR package and mounting (free air, stated copper, or heatsink RthJC + interface + sink). A wrong RthJA invalidates the result.',
  ];
  const limitations = [
    'In switching service add transition (overlap) losses; in linear service check the DC Safe Operating Area (SOA) as well as average power — SOA, not Pd alone, limits power transistors.',
  ];
  const bad: BjtThermalResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], dissipatedPowerW: 0, collectorPowerW: 0, basePowerW: 0, junctionTempC: 0, marginToMaxC: 0, status: '' };
  if (!pos(p.vceV) || !nonNeg(p.icMa) || !pos(p.vbeV) || !nonNeg(p.ibMa) || !Number.isFinite(p.ambientTempC) || !pos(p.thermalResistanceCPerW) || !pos(p.maxJunctionTempC)) {
    return { ...bad, error: 'VCE, VBE, RthJA and Tj(max) must be > 0; currents >= 0; ambient finite.' };
  }
  const pColl = p.vceV * (p.icMa / 1e3);
  const pBase = p.vbeV * (p.ibMa / 1e3);
  const pd = pColl + pBase;
  const tj = p.ambientTempC + pd * p.thermalResistanceCPerW;
  const margin = p.maxJunctionTempC - tj;
  const status = margin < 0 ? 'OVERHEATED (Tj exceeds maximum)' : margin < 25 ? 'HOT (less than 25 °C margin)' : 'SAFE (≥25 °C margin)';
  if (margin < 0) warnings.push(`Junction temperature ${tj.toFixed(1)} °C exceeds the ${p.maxJunctionTempC} °C maximum — reduce Pd, improve the thermal path, or choose a larger package.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Total dissipation', formulaLatex: 'P_D = V_{CE} I_C + V_{BE} I_B', valueDisplay: `${pd.toPrecision(4)} W (collector ${pColl.toPrecision(4)} W + base ${(pBase * 1e3).toPrecision(3)} mW)` },
      { label: 'Junction temperature', formulaLatex: 'T_J = T_A + P_D R_{\\theta JA}', valueDisplay: `${tj.toPrecision(4)} °C (${status})` },
    ],
    dissipatedPowerW: pd, collectorPowerW: pColl, basePowerW: pBase, junctionTempC: tj, marginToMaxC: margin, status,
  };
}

// 5. Load-line endpoints and Q-point swing audit
export interface LoadLineResult extends BjtCalcBaseResult {
  icSatMa: number; vceCutoffV: number; vceqV: number; swingToSaturationV: number; swingToCutoffV: number; maxPeakSwingV: number; limitingSide: string;
}
export function calculateLoadLine(p: {
  vccV: number; rcOhms: number; reOhms: number; vceSatV: number; icqMa: number;
}): LoadLineResult {
  const warnings: string[] = [];
  const assumptions = [
    'DC load line for the collector-emitter loop: IC = (VCC - VCE)/(RC + RE) with IC ≈ IE. Cutoff corner: IC = 0 at VCE = VCC. Saturation corner: VCE = VCE(sat) at IC(sat) = (VCC - VCE(sat))/(RC + RE).',
    'VCE(sat) ≈ 0.2 V is a typical-with-conditions class value for small-signal silicon switches at moderate current; power devices saturate higher.',
  ];
  const limitations = [
    'The AC load line (through the Q-point with slope -1/(RC||RL + RE,ac)) decides real amplifier swing when a load is coupled; this calculator audits the DC line and the resistive-load swing.',
  ];
  const bad: LoadLineResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], icSatMa: 0, vceCutoffV: 0, vceqV: 0, swingToSaturationV: 0, swingToCutoffV: 0, maxPeakSwingV: 0, limitingSide: '' };
  if (!pos(p.vccV) || !pos(p.rcOhms) || !nonNeg(p.reOhms) || !nonNeg(p.vceSatV) || !pos(p.icqMa)) {
    return { ...bad, error: 'VCC, RC and Q-point IC must be > 0; RE and VCE(sat) must be >= 0.' };
  }
  const rTot = p.rcOhms + p.reOhms;
  const icSatMa = (p.vccV - p.vceSatV) / rTot * 1e3;
  if (p.icqMa >= icSatMa) return { ...bad, error: `Q-point IC (${p.icqMa} mA) is at or beyond the saturation corner (${icSatMa.toFixed(3)} mA): the stage is saturated, not amplifying.` };
  const vceq = p.vccV - (p.icqMa / 1e3) * rTot;
  const swingSat = vceq - p.vceSatV;
  const swingCut = (p.icqMa / 1e3) * rTot;
  const maxPeak = Math.min(swingSat, swingCut);
  const limiting = swingSat <= swingCut ? 'saturation side' : 'cutoff side';
  if (maxPeak < 0.25 * p.vccV) warnings.push('The Q-point sits far from the load-line centre: maximum undistorted swing is under a quarter of the supply. Re-centre the bias for large-signal stages.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Saturation corner (VCE = VCE(sat))', formulaLatex: 'I_{C(sat)} = \\frac{V_{CC} - V_{CE(sat)}}{R_C + R_E}', valueDisplay: `${icSatMa.toPrecision(4)} mA` },
      { label: 'Q-point collector-emitter voltage', formulaLatex: 'V_{CEQ} = V_{CC} - I_{CQ}(R_C + R_E)', valueDisplay: `${vceq.toPrecision(4)} V` },
      { label: 'Undistorted peak swing (smaller side limits)', formulaLatex: 'V_{pk,max} = \\min(V_{CEQ} - V_{CE(sat)},\\; I_{CQ}(R_C+R_E))', valueDisplay: `${maxPeak.toPrecision(4)} V peak, limited by the ${limiting}` },
    ],
    icSatMa, vceCutoffV: p.vccV, vceqV: vceq, swingToSaturationV: swingSat, swingToCutoffV: swingCut, maxPeakSwingV: maxPeak, limitingSide: limiting,
  };
}
