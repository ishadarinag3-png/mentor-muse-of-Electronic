/**
 * ELECTROMECHANICAL & FREQUENCY COMPONENTS CALCULATOR ENGINE (CHAPTER 11 — 5 CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the sensors engine style.
 *  1. Crystal load-capacitance selection (CL target + stray -> equal C1 = C2)
 *  2. Relay coil current/power + driver transistor stress check (forced-beta base design)
 *  3. DC motor stall current + driver dissipation estimate (stall/run, back-EMF)
 *  4. Switch debounce RC time (Schmitt thresholds, same mathematics as Logic Calc 5)
 *  5. Speaker voltage/power from a sine peak-to-peak drive
 *
 * FACTS DISCIPLINE: device constants (coil resistance, winding resistance, stray
 * capacitance, thresholds, RDS(on)) are ENTERED from the exact part's datasheet.
 * Defaults reproduce this chapter's hand-verified worked examples: Songle
 * SRD-05VDC-SL-C CLASS relay (5 V coil, ~70 ohm class, ~71 mA), crystal CL = 18 pF
 * with 5 pF stray, a 6 V / 3 ohm ILLUSTRATIVE small DC motor, the Logic chapter's
 * debounce anchor, and a 10 Vpp sine into 8 ohm.
 */
export interface EmCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface EmCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: EmCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }

// 1. Crystal load capacitance: CL = (C1*C2)/(C1+C2) + Cstray; equal caps -> C1 = C2 = 2*(CL - Cstray)
export interface CrystalLoadResult extends EmCalcBaseResult {
  eachCapacitorPf: number; seriesCombinationPf: number; achievedClPf: number;
}
export function calculateCrystalLoadCaps(p: { targetClPf: number; strayPf: number }): CrystalLoadResult {
  const warnings: string[] = [];
  const assumptions = [
    'Pierce oscillator topology (Capacitors chapter, Diagram diag-cap-10): the crystal sees the SERIES combination of C1 and C2 plus the stray capacitance of pins, pads and traces: CL = (C1*C2)/(C1+C2) + Cstray. With the standard equal-cap choice C1 = C2 = C, the series combination is C/2, so C = 2*(CL - Cstray).',
    'CL is entered from the CRYSTAL datasheet (not the MCU datasheet) and Cstray is an entered estimate for the actual layout — a few pF class on a tidy board. The result is the exact (pre-standard-value) capacitance for each leg.',
  ];
  const limitations = [
    'Fit the nearest standard value, then re-check the achieved CL with Calculator arithmetic: a 26 pF requirement fitted with 27 pF gives CL = 13.5 + Cstray. Frequency pulling from a small CL error is a ppm-class effect — acceptable for most MCU clocks, budgeted for RTC-class 32.768 kHz parts.',
    'For 32.768 kHz tuning-fork crystals the drive level is microwatt class: excess drive (wrong gain, wrong caps) ages and can damage the crystal — see Lesson 5. This calculator sizes capacitance only; it does not certify drive level.',
  ];
  const bad: CrystalLoadResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], eachCapacitorPf: 0, seriesCombinationPf: 0, achievedClPf: 0 };
  if (!pos(p.targetClPf) || !nonNeg(p.strayPf) || p.strayPf >= p.targetClPf) {
    return { ...bad, error: 'Target CL must be > 0 and the stray estimate must be smaller than CL (otherwise no positive capacitor pair can present that load).' };
  }
  const eachCapacitorPf = 2 * (p.targetClPf - p.strayPf);
  const seriesCombinationPf = eachCapacitorPf / 2;
  const achievedClPf = seriesCombinationPf + p.strayPf;
  if (eachCapacitorPf < 4) warnings.push('The required leg capacitance is very small: layout stray dominates and the oscillator becomes layout-sensitive. Re-check the stray estimate and the crystal CL grade.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Capacitance available for the series pair', formulaLatex: 'C_{series} = C_L - C_{stray}', valueDisplay: `${seriesCombinationPf.toPrecision(5)} pF` },
      { label: 'Each leg capacitor (equal-cap choice)', formulaLatex: 'C_1 = C_2 = 2\\,(C_L - C_{stray})', valueDisplay: `${eachCapacitorPf.toPrecision(5)} pF each` },
      { label: 'Achieved load (check)', formulaLatex: 'C_L = \\frac{C_1 C_2}{C_1 + C_2} + C_{stray}', valueDisplay: `${achievedClPf.toPrecision(5)} pF` },
    ],
    eachCapacitorPf, seriesCombinationPf, achievedClPf,
  };
}

// 2. Relay coil + driver transistor
export interface RelayDriverResult extends EmCalcBaseResult {
  coilCurrentMa: number; coilPowerMw: number; baseCurrentMa: number; baseResistorOhms: number; transistorPowerMw: number;
}
export function calculateRelayDriver(p: {
  coilVoltageV: number; coilResistanceOhms: number; forcedBeta: number; driveVoltageV: number; vbeV: number; vceSatV: number;
}): RelayDriverResult {
  const warnings: string[] = [];
  const assumptions = [
    'The coil is a resistor at DC steady state: Icoil = Vcoil / Rcoil and Pcoil = Vcoil * Icoil. Coil resistance is entered from the exact relay datasheet at room temperature (SRD-05VDC-SL-C CLASS anchor: 5 V, ~70 ohm class, ~71 mA, ~0.36 W class) — copper resistance rises with temperature, so a hot coil draws slightly less.',
    'The driver transistor is designed as a SWITCH with a FORCED beta (BJT chapter): IB = Icoil / forcedBeta and RB = (Vdrive - VBE) / IB. Transistor dissipation in saturation is approximated as VCE(sat) * Icoil; the flyback diode (syllabus Folder 02) carries the coil current at turn-off and is not sized by this calculator.',
  ];
  const limitations = [
    'Must-operate voltage is a fraction of nominal (class ~75% for many DC relays — exact part governs): a coil that pulls in on the bench at full voltage may not pull in at the supply corner. Check the entered supply against the datasheet must-operate figure, not against nominal.',
    'Contact rating is a separate budget (Lesson 5): this calculator says nothing about whether the CONTACTS survive the load — resistive and inductive ratings differ by a large factor.',
  ];
  const bad: RelayDriverResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], coilCurrentMa: 0, coilPowerMw: 0, baseCurrentMa: 0, baseResistorOhms: 0, transistorPowerMw: 0 };
  if (!pos(p.coilVoltageV) || !pos(p.coilResistanceOhms) || !pos(p.forcedBeta) || !pos(p.driveVoltageV) || !nonNeg(p.vbeV) || p.driveVoltageV <= p.vbeV || !nonNeg(p.vceSatV)) {
    return { ...bad, error: 'Coil voltage/resistance, forced beta and drive voltage must be > 0, and the drive voltage must exceed VBE.' };
  }
  const coilCurrentA = p.coilVoltageV / p.coilResistanceOhms;
  const coilCurrentMa = coilCurrentA * 1000;
  const coilPowerMw = p.coilVoltageV * coilCurrentA * 1000;
  const baseCurrentMa = coilCurrentMa / p.forcedBeta;
  const baseResistorOhms = (p.driveVoltageV - p.vbeV) / (baseCurrentMa / 1000);
  const transistorPowerMw = p.vceSatV * coilCurrentMa;
  if (coilCurrentMa > 100) warnings.push('Coil current above 100 mA class: check the driver transistor rating, the GPIO/base drive budget, and whether a MOSFET or a ULN2003 channel is the better driver (Lesson 6).');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Coil current (DC steady state)', formulaLatex: 'I_{coil} = \\frac{V_{coil}}{R_{coil}}', valueDisplay: `${coilCurrentMa.toPrecision(5)} mA` },
      { label: 'Coil power', formulaLatex: 'P_{coil} = V_{coil} \\cdot I_{coil}', valueDisplay: `${coilPowerMw.toPrecision(5)} mW` },
      { label: 'Base current at the entered forced beta', formulaLatex: 'I_B = \\frac{I_{coil}}{\\beta_{forced}}', valueDisplay: `${baseCurrentMa.toPrecision(5)} mA` },
      { label: 'Base resistor', formulaLatex: 'R_B = \\frac{V_{drive} - V_{BE}}{I_B}', valueDisplay: `${baseResistorOhms.toPrecision(5)} ohm` },
      { label: 'Driver transistor dissipation (saturated)', formulaLatex: 'P_Q \\approx V_{CE(sat)} \\cdot I_{coil}', valueDisplay: `${transistorPowerMw.toPrecision(5)} mW` },
    ],
    coilCurrentMa, coilPowerMw, baseCurrentMa, baseResistorOhms, transistorPowerMw,
  };
}

// 3. DC motor stall / run + driver dissipation
export interface MotorStallResult extends EmCalcBaseResult {
  stallCurrentA: number; backEmfAtRunV: number; stallToRunRatio: number; driverPowerAtStallW: number; driverPowerAtRunW: number;
}
export function calculateMotorStall(p: {
  supplyV: number; windingResistanceOhms: number; runCurrentA: number; driverRdsOnMilliOhms: number;
}): MotorStallResult {
  const warnings: string[] = [];
  const assumptions = [
    'A brushed DC motor at standstill has NO back-EMF, so the stall (locked-rotor / starting) current is set by winding resistance alone: Istall = V / R. When running, the spinning motor generates back-EMF E = V - Irun * R, which is what limits the run current — the same motor therefore draws several times more current stalled than running (ratio is motor-specific; this calculator reports the entered motor, not a class promise).',
    'Driver dissipation is the conduction estimate P = I^2 * RDS(on) with the entered RDS(on), evaluated at BOTH run and stall current: a driver comfortable at run current may be destroyed by a sustained stall.',
  ];
  const limitations = [
    'Winding resistance is entered cold; a stalled motor heats its winding, resistance rises, and stall current sags — the cold figure is the worst case for the driver and the right design figure.',
    'Brush/commutator behaviour, inductance (current rise time, PWM ripple) and gearbox friction are outside this DC model. The driver must also survive the inductive turn-off (flyback path — Folder 02).',
  ];
  const bad: MotorStallResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], stallCurrentA: 0, backEmfAtRunV: 0, stallToRunRatio: 0, driverPowerAtStallW: 0, driverPowerAtRunW: 0 };
  if (!pos(p.supplyV) || !pos(p.windingResistanceOhms) || !pos(p.runCurrentA) || !nonNeg(p.driverRdsOnMilliOhms)) {
    return { ...bad, error: 'Supply, winding resistance and run current must be > 0; driver RDS(on) must be >= 0.' };
  }
  const stallCurrentA = p.supplyV / p.windingResistanceOhms;
  if (p.runCurrentA >= stallCurrentA) {
    return { ...bad, error: 'Run current must be below the stall current of the same motor — a run current at or above stall contradicts the back-EMF model (re-measure both).' };
  }
  const backEmfAtRunV = p.supplyV - p.runCurrentA * p.windingResistanceOhms;
  const stallToRunRatio = stallCurrentA / p.runCurrentA;
  const rds = p.driverRdsOnMilliOhms / 1000;
  const driverPowerAtStallW = stallCurrentA * stallCurrentA * rds;
  const driverPowerAtRunW = p.runCurrentA * p.runCurrentA * rds;
  if (backEmfAtRunV <= 0) warnings.push('The entered run current meets or exceeds the stall current (back-EMF <= 0): the "run" figure is not a running operating point for this supply and winding — re-enter measured values.');
  if (stallToRunRatio >= 3) warnings.push(`Stall is ${stallToRunRatio.toFixed(1)}x the run current: size the driver, supply and fuse for the STALL figure (or add current limiting / soft start), not for the run figure.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Stall current (no back-EMF at standstill)', formulaLatex: 'I_{stall} = \\frac{V}{R_{winding}}', valueDisplay: `${stallCurrentA.toPrecision(5)} A` },
      { label: 'Back-EMF at the entered run current', formulaLatex: 'E = V - I_{run} \\cdot R_{winding}', valueDisplay: `${backEmfAtRunV.toPrecision(5)} V` },
      { label: 'Stall-to-run ratio', formulaLatex: '\\frac{I_{stall}}{I_{run}}', valueDisplay: `${stallToRunRatio.toPrecision(4)} x` },
      { label: 'Driver conduction dissipation, stall vs run', formulaLatex: 'P = I^2 \\cdot R_{DS(on)}', valueDisplay: `${driverPowerAtStallW.toPrecision(4)} W at stall · ${driverPowerAtRunW.toPrecision(4)} W at run` },
    ],
    stallCurrentA, backEmfAtRunV, stallToRunRatio, driverPowerAtStallW, driverPowerAtRunW,
  };
}

// 4. Switch debounce RC (same mathematics as Logic Calculator 5 — cross-referenced, not duplicated in prose)
export interface DebounceEmResult extends EmCalcBaseResult {
  tauMs: number; chargeTimeMs: number;
  /** Through-R (bleed-path) discharge time: the time for the node to fall to VT- when discharge runs through R. That is the COMPLEMENTARY topology (switch to the rail, R to GND). In this chapter's drawn Flagship D circuit the press discharges C through the closed switch itself (microseconds class), so this field does NOT describe the drawn circuit's press — for Flagship D, only chargeTimeMs governs (see assumptions/limitations). Field name and value are unchanged from the original engine so existing consumers and tests are unaffected. */
  dischargeTimeMs: number; coversBounce: boolean;
}
export function calculateDebounceRc(p: {
  resistanceOhms: number; capacitanceNf: number; vccV: number; vtPlusV: number; vtMinusV: number; bounceMs: number;
}): DebounceEmResult {
  const warnings: string[] = [];
  const assumptions = [
    'Identical model to Logic Calculator 5 (cross-reference the Logic chapter for the full treatment): the RC node charges toward VCC and reaches the Schmitt VT+ at t+ = -tau * ln(1 - VT+/VCC); discharging THROUGH R (the bleed path), it reaches VT- at t- = tau * ln(VCC/VT-), with tau = R*C. TOPOLOGY DISTINCTION: the t- line models discharge through R — the complementary topology (switch to the rail, R to GND). In this chapter\u2019s drawn Flagship D circuit (R to VCC, switch from the node to GND) the press discharges C through the closed switch itself — contact/wiring resistance of ohms class, tau \u2248 R_switch\u00B7C, microseconds class — so there is NO R\u00B7C discharge time in the drawn circuit and the single governing debounce time is the CHARGE time t+. The verdict below applies the through-R (complementary) model, in which the bounce is covered only if BOTH through-R times exceed it; for the drawn Flagship D circuit, read only the t+ (charge) line against the bounce.',
    'Thresholds are entered from the exact Schmitt device at the actual VCC (74HC14-class thresholds are fractions of VCC). Contact bounce time is entered from the switch datasheet or measured on a scope (Lesson 5) — milliseconds class for tact switches, part-specific.',
  ];
  const limitations = [
    'Capacitor tolerance and threshold spread move the real times: design nominal comfortably above the worst bounce, and remember excess delay limits legitimate re-trigger rate.',
    'The discharge result (t-, dischargeTimeMs) is the through-R (bleed-path) discharge time of the complementary topology — it is NOT the discharge time of the drawn Flagship D switch path, which is microseconds-class through the closed switch. Do not quote t- as the drawn circuit\u2019s press time.',
    'Hardware RC+Schmitt is one cure; firmware debounce (sample-and-agree) is the other. Many production designs use both — this calculator sizes the hardware half.',
  ];
  const bad: DebounceEmResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], tauMs: 0, chargeTimeMs: 0, dischargeTimeMs: 0, coversBounce: false };
  if (!pos(p.resistanceOhms) || !pos(p.capacitanceNf) || !pos(p.vccV) || !pos(p.vtPlusV) || p.vtPlusV >= p.vccV || !pos(p.vtMinusV) || p.vtMinusV >= p.vtPlusV || !nonNeg(p.bounceMs)) {
    return { ...bad, error: 'R, C and VCC must be > 0; thresholds must satisfy 0 < VT- < VT+ < VCC; bounce time must be >= 0.' };
  }
  const tauMs = p.resistanceOhms * p.capacitanceNf * 1e-9 * 1000;
  const chargeTimeMs = -tauMs * Math.log(1 - p.vtPlusV / p.vccV);
  const dischargeTimeMs = tauMs * Math.log(p.vccV / p.vtMinusV);
  const coversBounce = Math.min(chargeTimeMs, dischargeTimeMs) >= p.bounceMs;
  if (p.bounceMs > 0 && !coversBounce) warnings.push(`Through-R model: the shorter threshold time (${Math.min(chargeTimeMs, dischargeTimeMs).toFixed(3)} ms) is below the entered bounce (${p.bounceMs} ms): raise R or C, or add firmware debounce. (For the drawn Flagship D topology, judge the charge time alone — its switch-path discharge is microseconds-class.)`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'RC time constant', formulaLatex: '\\tau = R C', valueDisplay: `${tauMs.toPrecision(5)} ms` },
      { label: 'Rising: node reaches VT+', formulaLatex: 't_{+} = -\\tau \\ln\\left(1 - \\frac{V_{T+}}{V_{CC}}\\right)', valueDisplay: `${chargeTimeMs.toPrecision(5)} ms` },
      { label: 'Falling through R (bleed path, complementary topology): node falls to VT-', formulaLatex: 't_{-} = \\tau \\ln\\left(\\frac{V_{CC}}{V_{T-}}\\right)', valueDisplay: `${dischargeTimeMs.toPrecision(5)} ms (through-R model — the drawn Flagship D switch-path discharge is microseconds class, not this figure)` },
      { label: 'Bounce verdict (through-R model, both lines)', formulaLatex: '\\min(t_{+}, t_{-}) \\ge t_{bounce} \\; ?', valueDisplay: `${Math.min(chargeTimeMs, dischargeTimeMs).toPrecision(4)} ms vs bounce ${p.bounceMs} ms — ${coversBounce ? 'COVERS the entered bounce' : 'does NOT cover the entered bounce'} (in the drawn Flagship D topology only the charge line t+ governs)` },
    ],
    tauMs, chargeTimeMs, dischargeTimeMs, coversBounce,
  };
}

// 5. Speaker power from sine peak-to-peak drive
export interface SpeakerPowerResult extends EmCalcBaseResult {
  vrmsV: number; powerW: number; currentRmsA: number;
}
export function calculateSpeakerPower(p: { vppV: number; impedanceOhms: number }): SpeakerPowerResult {
  const warnings: string[] = [];
  const assumptions = [
    'For a SINE drive, Vrms = Vpp / (2*sqrt(2)). Average power into a resistive load of the entered impedance is P = Vrms^2 / R and Irms = Vrms / R. Speaker impedance is entered at the frequency of interest — the headline 4 ohm / 8 ohm figure is a nominal class value, and the real impedance curve swings widely with frequency.',
    'A passive buzzer is NOT a speaker: it must be driven with a square wave near its resonant frequency (entered part governs). An ACTIVE buzzer contains its own oscillator and is driven with plain DC (Lesson 4) — applying this sine-power model to either is a category error the chapter teaches explicitly.',
  ];
  const limitations = [
    'Music/speech waveforms have crest factors far above a sine: the same amplifier delivers much less average power on programme material than this sine figure suggests.',
    'Small-speaker power ratings are thermal/mechanical class figures for the exact part; sustained sine at rated power is a destructive test for many miniature speakers.',
  ];
  const bad: SpeakerPowerResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], vrmsV: 0, powerW: 0, currentRmsA: 0 };
  if (!pos(p.vppV) || !pos(p.impedanceOhms)) {
    return { ...bad, error: 'Peak-to-peak voltage and impedance must both be > 0.' };
  }
  const vrmsV = p.vppV / (2 * Math.sqrt(2));
  const powerW = (vrmsV * vrmsV) / p.impedanceOhms;
  const currentRmsA = vrmsV / p.impedanceOhms;
  if (powerW > 1) warnings.push('Above 1 W sine into a small speaker: verify the exact part power rating and expect heat/distortion — most miniature speakers are rated well below this.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'RMS voltage of the sine', formulaLatex: 'V_{rms} = \\frac{V_{pp}}{2\\sqrt{2}}', valueDisplay: `${vrmsV.toPrecision(5)} V` },
      { label: 'Average power', formulaLatex: 'P = \\frac{V_{rms}^2}{R}', valueDisplay: `${powerW.toPrecision(5)} W` },
      { label: 'RMS current', formulaLatex: 'I_{rms} = \\frac{V_{rms}}{R}', valueDisplay: `${currentRmsA.toPrecision(5)} A` },
    ],
    vrmsV, powerW, currentRmsA,
  };
}
