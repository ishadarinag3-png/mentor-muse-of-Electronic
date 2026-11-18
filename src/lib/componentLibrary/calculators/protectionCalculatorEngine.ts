/**
 * PROTECTION COMPONENTS CALCULATOR ENGINE (CHAPTER 12 — 5 CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the electromechanical engine style.
 *  1. Fuse rating selection (derating -> minimum rating; inrush I²t margin; breaking gate)
 *  2. TVS peak pulse current / power from surge voltage + source impedance + clamp voltage
 *  3. PTC hold/trip selection with ambient derating + running drop / dissipation
 *  4. Reverse-polarity standing-loss comparison (series diode vs P-MOSFET)
 *  5. NTC inrush peak estimate (cold resistance) + bulk-capacitor stored energy
 *
 * FACTS DISCIPLINE: device constants (derating factors, melting I²t, clamping
 * voltage, PTC resistance, diode VF, RDS(on), NTC cold resistance) are ENTERED
 * from the exact part's datasheet. Defaults reproduce this chapter's
 * hand-verified worked examples: Flagship A fuse chain (1.5 A, 0.75 x 0.90,
 * 6 A x 20 ms, melting 3.6 A²s, prospective 60 A vs breaking 150 A entered),
 * Flagship B TVS event (24 V, 2 ohm, VC 9.2 V — SMBJ5.0A class clamp),
 * Flagship D PTC (0.9 A, 0.85, hold 1.1 A, 0.18 ohm), Flagship C polarity
 * (2 A, VF 0.45 V, RDS(on) 20 mohm), and Lesson 3's NTC example
 * (12 V, 1.5 ohm loop, 5 ohm cold, 1000 uF).
 */
export interface ProCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface ProCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: ProCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function factor(n: number): boolean { return Number.isFinite(n) && n > 0 && n <= 1; }

// 1. Fuse selection: min rating = load/(kcont*kamb); pulse I²t = I^2*t; margin = melt/pulse; breaking gate.
export interface FuseSelectionResult extends ProCalcBaseResult {
  minimumRatingA: number; pulseI2t: number; i2tMargin: number; breakingOk: boolean;
}
export function calculateFuseSelection(p: {
  loadCurrentA: number; continuousFactor: number; ambientFactor: number;
  inrushCurrentA: number; inrushDurationMs: number; meltingI2t: number;
  prospectiveFaultA: number; breakingCapacityA: number;
}): FuseSelectionResult {
  const warnings: string[] = [];
  const assumptions = [
    'Minimum rating = I_load / (k_cont x k_amb): the continuous factor (~0.75 class design practice) and the ambient factor (entered from the exact fuse family’s derating curve at the enclosure corner) BOTH inflate the catalogue rating before it is compared with the load (Lesson 3). Fit the next standard rating at or above the computed minimum, then check speed class (F/T, Lesson 2) against the inrush.',
    'The inrush direction uses the rectangular approximation I²t = I_inrush² x t_pulse and requires the fuse’s MELTING I²t (entered) to exceed it with margin — Flagship A’s worked margin is 5.0x. The breaking gate is a separate pass/fail: breaking capacity (entered, at the circuit voltage) must be >= the prospective fault current (entered for the real source).',
  ];
  const limitations = [
    'This calculator sizes from entered factors and integrals; the fitted part’s own time-current curve (the exact datasheet’s, not Diagram 3’s representative shape) is the final authority for clearing behaviour at moderate overloads.',
    'Clearing I²t (the victim’s let-through) is larger than melting I²t and is a separate datasheet check against the protected device’s withstand (Lesson 1) — not computed here.',
  ];
  const bad: FuseSelectionResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], minimumRatingA: 0, pulseI2t: 0, i2tMargin: 0, breakingOk: false };
  if (!pos(p.loadCurrentA) || !factor(p.continuousFactor) || !factor(p.ambientFactor) || !pos(p.inrushCurrentA) || !pos(p.inrushDurationMs) || !pos(p.meltingI2t) || !pos(p.prospectiveFaultA) || !pos(p.breakingCapacityA)) {
    return { ...bad, error: 'Load, inrush, duration, melting I²t, prospective and breaking figures must be > 0; both derating factors must lie in (0, 1].' };
  }
  const minimumRatingA = p.loadCurrentA / (p.continuousFactor * p.ambientFactor);
  const pulseI2t = p.inrushCurrentA * p.inrushCurrentA * (p.inrushDurationMs / 1000);
  const i2tMargin = p.meltingI2t / pulseI2t;
  const breakingOk = p.breakingCapacityA >= p.prospectiveFaultA;
  if (p.inrushCurrentA < p.loadCurrentA) warnings.push(`Entered inrush current (${p.inrushCurrentA} A) is below the load current (${p.loadCurrentA} A): an inrush pulse below the running load is physically odd — check the inrush entry. The arithmetic above uses the entered values as given.`);
  if (i2tMargin < 2) warnings.push(`I²t margin is only ${i2tMargin.toFixed(2)}x — below ~2x, expect fuse-fatigue / nuisance behaviour in service (Lesson 7): raise the rating/speed class or limit the inrush.`);
  if (!breakingOk) warnings.push('BREAKING GATE FAILED: the entered breaking capacity is below the prospective fault current — a bigger RATING does not fix this; the part needs a higher breaking CLASS (Lesson 5).');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Minimum rating after both deratings', formulaLatex: 'I_{rating(min)} = \\frac{I_{load}}{k_{cont} \\cdot k_{amb}}', valueDisplay: `${minimumRatingA.toPrecision(5)} A` },
      { label: 'Worst normal pulse integral', formulaLatex: 'I^2t_{pulse} = I_{inrush}^2 \\cdot t_{pulse}', valueDisplay: `${pulseI2t.toPrecision(5)} A²s` },
      { label: 'Melting margin', formulaLatex: 'margin = \\frac{I^2t_{melt}}{I^2t_{pulse}}', valueDisplay: `${i2tMargin.toPrecision(4)} x` },
      { label: 'Breaking-capacity gate', formulaLatex: 'I_{breaking} \\ge I_{prospective} \\; ?', valueDisplay: `${p.breakingCapacityA} A vs ${p.prospectiveFaultA} A — ${breakingOk ? 'PASSES' : 'FAILS'}` },
    ],
    minimumRatingA, pulseI2t, i2tMargin, breakingOk,
  };
}

// 2. TVS peak pulse: IPP = (VS - VC)/Z; PPP = VC * IPP.
export interface TvsPulseResult extends ProCalcBaseResult {
  peakPulseCurrentA: number; peakPulsePowerW: number;
}
export function calculateTvsPeakPulse(p: { surgeVoltageV: number; sourceImpedanceOhms: number; clampingVoltageV: number }): TvsPulseResult {
  const warnings: string[] = [];
  const assumptions = [
    'The clamp is modelled as a voltage source of value VC (entered — the clamping voltage at the relevant current, Lesson 5, NOT VRWM and NOT breakdown): the surge source drops (VS − VC) across its impedance, so IPP = (VS − VC)/Z and the device’s peak pulse power is PPP = VC x IPP (Flagship B’s event: 24 V, 2 Ω, 9.2 V → 7.4 A, ~68 W).',
    'All three inputs are entered for the actual event and part: surge open-circuit voltage, the impedance behind it, and the clamp voltage of the exact TVS at that current class.',
  ];
  const limitations = [
    'Compare PPP ONLY against a rating on the same test waveform (TVS power: 10/1000 µs; surge current: 8/20 µs) or derate per the datasheet’s curves (Lesson 5). A comfortable PPP on the wrong waveform comparison proves nothing.',
    'VC rises with current along the clamp curve: for surges far above the part’s rating point, re-enter the higher VC from the datasheet’s clamping data and re-run.',
  ];
  const bad: TvsPulseResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], peakPulseCurrentA: 0, peakPulsePowerW: 0 };
  if (!pos(p.surgeVoltageV) || !pos(p.sourceImpedanceOhms) || !pos(p.clampingVoltageV) || p.surgeVoltageV <= p.clampingVoltageV) {
    return { ...bad, error: 'Surge voltage must exceed the clamping voltage, and surge voltage, impedance and clamping voltage must all be > 0.' };
  }
  const peakPulseCurrentA = (p.surgeVoltageV - p.clampingVoltageV) / p.sourceImpedanceOhms;
  const peakPulsePowerW = p.clampingVoltageV * peakPulseCurrentA;
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Voltage dropped by the source impedance', formulaLatex: 'V_Z = V_S - V_C', valueDisplay: `${(p.surgeVoltageV - p.clampingVoltageV).toPrecision(5)} V` },
      { label: 'Peak pulse current', formulaLatex: 'I_{PP} = \\frac{V_S - V_C}{Z_S}', valueDisplay: `${peakPulseCurrentA.toPrecision(5)} A` },
      { label: 'Peak pulse power in the clamp', formulaLatex: 'P_{PP} = V_C \\cdot I_{PP}', valueDisplay: `${peakPulsePowerW.toPrecision(5)} W` },
    ],
    peakPulseCurrentA, peakPulsePowerW,
  };
}

// 3. PTC selection: required hold = load/kamb; derated hold = hold*kamb; trip est = 2*hold; drop = load*R; P = load²R.
export interface PtcSelectionResult extends ProCalcBaseResult {
  requiredHoldA: number; deratedHoldA: number; tripEstimateA: number; voltageDropV: number; dissipationW: number; holdsOk: boolean;
}
export function calculatePtcSelection(p: {
  loadCurrentA: number; ambientFactor: number; holdCurrentA: number; resistanceOhms: number;
}): PtcSelectionResult {
  const warnings: string[] = [];
  const assumptions = [
    'Required catalogue hold = I_load / k_amb, with k_amb entered from the exact PTC’s thermal derating curve at the design ambient (Flagship D: 0.9 A / 0.85 → 1.06 A required, 1.1 A fitted, derated hold 0.935 A). Trip is estimated at the CLASS relationship ~2x hold at 23 °C — the exact part’s hold/trip table governs production.',
    'Running cost is priced in health: voltage drop = I_load x R_PTC (entered cold resistance) and dissipation = I_load² x R_PTC — the port’s voltage budget must absorb the drop (Flagship D: 0.162 V of a 5 V rail).',
  ];
  const limitations = [
    'Trip is a thermal event with a time dimension (ms-to-s class by fault size): this calculator gives the current landmarks, not the trip time — the part’s time-to-trip curves govern that check.',
    'A tripped PTC is hot and leaky, not disconnected (Lesson 4). Where a fault must mean a true OFF, select a fuse instead — no output of this calculator can overrule that boundary.',
  ];
  const bad: PtcSelectionResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], requiredHoldA: 0, deratedHoldA: 0, tripEstimateA: 0, voltageDropV: 0, dissipationW: 0, holdsOk: false };
  if (!pos(p.loadCurrentA) || !factor(p.ambientFactor) || !pos(p.holdCurrentA) || !pos(p.resistanceOhms)) {
    return { ...bad, error: 'Load, hold and resistance must be > 0; the ambient derating factor must lie in (0, 1].' };
  }
  const requiredHoldA = p.loadCurrentA / p.ambientFactor;
  const deratedHoldA = p.holdCurrentA * p.ambientFactor;
  const tripEstimateA = 2 * p.holdCurrentA;
  const voltageDropV = p.loadCurrentA * p.resistanceOhms;
  const dissipationW = p.loadCurrentA * p.loadCurrentA * p.resistanceOhms;
  const holdsOk = deratedHoldA >= p.loadCurrentA;
  if (!holdsOk) warnings.push(`Derated hold (${deratedHoldA.toFixed(3)} A) is BELOW the load (${p.loadCurrentA} A) at this ambient: the part will nuisance-trip in service (Lesson 7, FM-5) — step up the hold grade and re-budget the drop.`);
  if (voltageDropV > 1) warnings.push(`Running drop is ${voltageDropV.toFixed(3)} V at the entered resistance — unusually large for a PTC in health. The rail voltage is not an input to this calculator, so check this drop against your actual rail yourself: if the drop meets or exceeds the rail, the entered resistance and load cannot both describe that rail — re-check the part's cold resistance.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Required catalogue hold (23 °C)', formulaLatex: 'I_{hold,23} \\ge \\frac{I_{load}}{k_{amb}}', valueDisplay: `${requiredHoldA.toPrecision(5)} A` },
      { label: 'Fitted part’s derated hold at ambient', formulaLatex: 'I_{hold,amb} = I_{hold} \\cdot k_{amb}', valueDisplay: `${deratedHoldA.toPrecision(5)} A — ${holdsOk ? 'HOLDS the load' : 'does NOT hold the load'}` },
      { label: 'Trip estimate (class ~2x hold, 23 °C)', formulaLatex: 'I_{trip} \\approx 2 \\cdot I_{hold}', valueDisplay: `${tripEstimateA.toPrecision(4)} A` },
      { label: 'Running drop and dissipation', formulaLatex: 'V_{drop} = I R, \\qquad P = I^2 R', valueDisplay: `${voltageDropV.toPrecision(4)} V · ${dissipationW.toPrecision(4)} W` },
    ],
    requiredHoldA, deratedHoldA, tripEstimateA, voltageDropV, dissipationW, holdsOk,
  };
}

// 4. Reverse-polarity loss: diode P = I*VF, drop VF; MOS P = I²R, drop I*R; ratio + saving.
export interface ReversePolarityResult extends ProCalcBaseResult {
  diodePowerW: number; diodeDropV: number; mosPowerW: number; mosDropV: number; lossRatio: number; savingW: number;
}
export function calculateReversePolarityLoss(p: {
  loadCurrentA: number; diodeVfV: number; mosfetRdsOnMilliOhms: number;
}): ReversePolarityResult {
  const warnings: string[] = [];
  const assumptions = [
    'Series-diode scheme: the diode drops its forward voltage (entered from the exact Schottky’s curve AT the load current) on every amp, so P_diode = I x VF and the rail loses VF (Flagship C: 2 A x 0.45 V = 0.90 W, 0.45 V).',
    'P-MOSFET scheme: the fully-on channel drops I x RDS(on) (entered at the ACTUAL gate drive, MOSFET chapter) and dissipates P_MOS = I² x RDS(on) (Flagship C: 0.04 V, 0.08 W). The crowbar scheme’s standing loss is zero by construction and is not computed here — its price is a fuse per reversal event (Lesson 8, Q4).',
  ];
  const limitations = [
    'The MOSFET figure assumes the channel is fully enhanced: verify RDS(on) at the available VGS and audit VGS(max) against the rail (a gate clamp joins the design on higher rails) before trusting the comparison.',
    'Losses are steady-state DC; neither scheme’s transient behaviour (reverse recovery, body-diode conduction at connection) is modelled here.',
  ];
  const bad: ReversePolarityResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], diodePowerW: 0, diodeDropV: 0, mosPowerW: 0, mosDropV: 0, lossRatio: 0, savingW: 0 };
  if (!pos(p.loadCurrentA) || !pos(p.diodeVfV) || !pos(p.mosfetRdsOnMilliOhms)) {
    return { ...bad, error: 'Load current, diode VF and MOSFET RDS(on) must all be > 0.' };
  }
  const rds = p.mosfetRdsOnMilliOhms / 1000;
  const diodePowerW = p.loadCurrentA * p.diodeVfV;
  const diodeDropV = p.diodeVfV;
  const mosDropV = p.loadCurrentA * rds;
  const mosPowerW = p.loadCurrentA * p.loadCurrentA * rds;
  const lossRatio = diodePowerW / mosPowerW;
  const savingW = diodePowerW - mosPowerW;
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Series diode: drop and standing loss', formulaLatex: 'P_{diode} = I \\cdot V_F', valueDisplay: `${diodeDropV.toPrecision(4)} V drop · ${diodePowerW.toPrecision(5)} W` },
      { label: 'P-MOSFET: drop and standing loss', formulaLatex: 'P_{MOS} = I^2 \\cdot R_{DS(on)}', valueDisplay: `${mosDropV.toPrecision(4)} V drop · ${mosPowerW.toPrecision(5)} W` },
      { label: 'Comparison', formulaLatex: '\\frac{P_{diode}}{P_{MOS}}', valueDisplay: `${lossRatio.toPrecision(4)} x less loss · saves ${savingW.toPrecision(4)} W` },
    ],
    diodePowerW, diodeDropV, mosPowerW, mosDropV, lossRatio, savingW,
  };
}

// 5. NTC inrush: peak without = V/Rloop; with = V/(Rloop+RNTC); cap energy = 0.5*C*V².
export interface NtcInrushResult extends ProCalcBaseResult {
  peakWithoutA: number; peakWithA: number; capacitorEnergyJ: number; reductionRatio: number;
}
export function calculateNtcInrush(p: {
  supplyVoltageV: number; loopResistanceOhms: number; ntcColdResistanceOhms: number; capacitanceUf: number;
}): NtcInrushResult {
  const warnings: string[] = [];
  const assumptions = [
    'Switch-on peak into a discharged bulk capacitor is set by total loop resistance: without a limiter, I = V / R_loop; with the NTC’s COLD resistance inserted, I = V / (R_loop + R_NTC,cold) (Lesson 3: 12 V, 1.5 Ω, 5 Ω → 8.0 A falls to ~1.85 A).',
    'The energy event is sized by the capacitor: E = ½CV² is stored in the capacitor and a comparable energy is dissipated in the charging path (dominated by the NTC) — the part’s datasheet maximum-allowable-capacitance figure is the gate this energy informs.',
  ];
  const limitations = [
    'A HOT restart defeats the limiter: the still-warm NTC offers a fraction of its cold resistance and the second switch-on peak approaches the unlimited figure. Designs that must survive hot restarts need a relay bypass, an active limiter, or a cool-down discipline — none is modelled here.',
    'The NTC’s hot (running) resistance and its standing loss depend on its self-heating at the load current — entered part data governs; this calculator prices the switch-on event only.',
  ];
  const bad: NtcInrushResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], peakWithoutA: 0, peakWithA: 0, capacitorEnergyJ: 0, reductionRatio: 0 };
  if (!pos(p.supplyVoltageV) || !pos(p.loopResistanceOhms) || !(Number.isFinite(p.ntcColdResistanceOhms) && p.ntcColdResistanceOhms >= 0) || !pos(p.capacitanceUf)) {
    return { ...bad, error: 'Supply and capacitance must be > 0, loop resistance > 0, and NTC cold resistance >= 0.' };
  }
  const peakWithoutA = p.supplyVoltageV / p.loopResistanceOhms;
  const peakWithA = p.supplyVoltageV / (p.loopResistanceOhms + p.ntcColdResistanceOhms);
  const capacitorEnergyJ = 0.5 * p.capacitanceUf * 1e-6 * p.supplyVoltageV * p.supplyVoltageV;
  const reductionRatio = peakWithoutA / peakWithA;
  if (p.ntcColdResistanceOhms === 0) warnings.push('NTC cold resistance is zero — that is the no-limiter case; the “with” peak equals the “without” peak.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Peak without a limiter', formulaLatex: 'I_{peak} = \\frac{V}{R_{loop}}', valueDisplay: `${peakWithoutA.toPrecision(5)} A` },
      { label: 'Peak with the cold NTC', formulaLatex: 'I_{peak} = \\frac{V}{R_{loop} + R_{NTC,cold}}', valueDisplay: `${peakWithA.toPrecision(5)} A` },
      { label: 'Reduction and capacitor energy', formulaLatex: 'E_C = \\tfrac{1}{2} C V^2', valueDisplay: `${reductionRatio.toPrecision(4)} x lower peak · ${capacitorEnergyJ.toPrecision(4)} J stored` },
    ],
    peakWithoutA, peakWithA, capacitorEnergyJ, reductionRatio,
  };
}
