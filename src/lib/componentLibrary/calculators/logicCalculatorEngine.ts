/**
 * LOGIC / DIGITAL IC ENGINEERING CALCULATOR ENGINE (CHAPTER 8 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the power engine style.
 *  1. Noise margins from datasheet logic levels
 *  2. Fanout / drive budget with a package-total current check
 *  3. Open-drain pull-up bounds (Rp min from VOL/IOL, Rp max from rise time + bus capacitance)
 *  4. Propagation-delay path budget (slack + maximum clock frequency)
 *  5. RC debounce / Schmitt-trigger timing
 *
 * FACTS DISCIPLINE: every level, current and delay figure is ENTERED by the
 * user from the exact part's datasheet. The only built-in constants are the
 * I2C rise-time factor 0.8473 (= ln(0.7/0.3), the 30%–70% thresholds of the
 * I2C specification) and the mathematics itself. Defaults reproduce the
 * chapter's hand-verified worked examples, which use the classic published
 * 74LS TTL levels/currents as their entered values.
 */
export interface LogCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface LogCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: LogCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }

// 1. Noise margins
export interface NoiseMarginResult extends LogCalcBaseResult {
  noiseMarginHighV: number; noiseMarginLowV: number; worstCaseMarginV: number; compatible: boolean;
}
export function calculateNoiseMargins(p: {
  vohMinV: number; volMaxV: number; vihMinV: number; vilMaxV: number;
}): NoiseMarginResult {
  const warnings: string[] = [];
  const assumptions = [
    'Noise margin HIGH is the slack between the worst (lowest) voltage a driver guarantees for a HIGH output, VOH(min), and the lowest voltage a receiver guarantees to read as HIGH, VIH(min): NMH = VOH(min) − VIH(min). Noise margin LOW is the slack between the highest voltage a receiver guarantees to read as LOW, VIL(max), and the worst (highest) LOW output, VOL(max): NML = VIL(max) − VOL(max). A positive margin is spare noise room; a negative margin means the two datasheets do not guarantee correct transfer at all.',
    'All four levels must come from the SAME operating corner (same supply voltage, temperature range and output loading) of the exact driver and receiver datasheets. Mixing a typical VOH from one corner with a worst-case VIH from another manufactures margin that does not exist.',
  ];
  const limitations = [
    'DC noise margins say nothing about fast transients: ground bounce and crosstalk (Lesson 7) can eat volts for nanoseconds that a DC margin calculation never sees. Keep both budgets.',
    'CMOS thresholds are often specified as fractions of VCC (e.g. VIH ≈ 0.7 x VCC class for 74HC at a stated VCC), so the margins scale with the supply — re-run at the lowest supply the system allows.',
  ];
  const bad: NoiseMarginResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], noiseMarginHighV: 0, noiseMarginLowV: 0, worstCaseMarginV: 0, compatible: false };
  if (!nonNeg(p.vohMinV) || !nonNeg(p.volMaxV) || !nonNeg(p.vihMinV) || !nonNeg(p.vilMaxV) || p.vohMinV <= p.volMaxV || p.vihMinV <= p.vilMaxV) {
    return { ...bad, error: 'Levels must be >= 0, with VOH(min) above VOL(max) and VIH(min) above VIL(max) — otherwise the entered levels describe no real logic family.' };
  }
  const noiseMarginHighV = p.vohMinV - p.vihMinV;
  const noiseMarginLowV = p.vilMaxV - p.volMaxV;
  const worstCaseMarginV = Math.min(noiseMarginHighV, noiseMarginLowV);
  const compatible = noiseMarginHighV > 0 && noiseMarginLowV > 0;
  if (!compatible) warnings.push(`A margin is ${worstCaseMarginV.toFixed(3)} V (zero or negative): this driver/receiver pairing is NOT guaranteed to work. This is exactly the classic 74LS-output into 74HC-input (at 5 V) failure — the fix is an HCT receiver, a pull-up, or a level translator (Lesson 7), not hope.`);
  else if (worstCaseMarginV < 0.2) warnings.push(`Worst-case margin is only ${worstCaseMarginV.toFixed(3)} V: it passes on DC arithmetic but leaves almost nothing for ground bounce, supply droop or crosstalk. Treat under ~0.2 V class as a design smell.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'HIGH-state noise margin', formulaLatex: 'NM_H = V_{OH(min)} - V_{IH(min)}', valueDisplay: `${noiseMarginHighV.toPrecision(4)} V` },
      { label: 'LOW-state noise margin', formulaLatex: 'NM_L = V_{IL(max)} - V_{OL(max)}', valueDisplay: `${noiseMarginLowV.toPrecision(4)} V` },
      { label: 'Worst-case margin (the one that governs)', formulaLatex: 'NM_{worst} = \\min(NM_H, NM_L)', valueDisplay: `${worstCaseMarginV.toPrecision(4)} V — ${compatible ? 'pairing guaranteed on DC levels' : 'NOT GUARANTEED'}` },
    ],
    noiseMarginHighV, noiseMarginLowV, worstCaseMarginV, compatible,
  };
}

// 2. Fanout / drive budget with package-total check
export interface FanoutResult extends LogCalcBaseResult {
  fanoutHigh: number; fanoutLow: number; fanout: number; limitingState: string;
  perOutputLowCurrentMa: number; packageTotalMa: number; packageOk: boolean;
}
export function calculateFanout(p: {
  iohMa: number; iolMa: number; iihMa: number; iilMa: number;
  loadsPerOutput: number; outputsSwitching: number; packageLimitMa: number;
}): FanoutResult {
  const warnings: string[] = [];
  const assumptions = [
    'Fanout is computed separately for the two states because driver and receiver currents are asymmetric. HIGH state: the driver SOURCES IOH while each load SINK-draws IIH into its input, so fanout(H) = floor(IOH / IIH). LOW state: the driver SINKS IOL while each load pushes IIL out of its input (classic TTL convention: input current flows OUT of a TTL input in the LOW state), so fanout(L) = floor(IOL / IIL). The usable fanout is the SMALLER of the two.',
    'All currents are entered as positive magnitudes in mA from the datasheets (drivers at their guaranteed VOH/VOL operating point, loads at their worst-case input current). The package check multiplies the actual per-output LOW current (loads fitted x IIL) by the number of outputs switching LOW together and compares it with the entered package total (the datasheet ICC/GND-pin or total-output-current limit for the exact package).',
  ];
  const limitations = [
    'DC fanout ignores capacitive loading: every input adds its input capacitance (CIN, pF class) plus trace capacitance, and the resulting charge is what sets real rise/fall times and dynamic current. A fanout that passes on DC can still fail on timing — Calculator 4 budgets the delay side.',
    'Simultaneous switching of many outputs also creates ground bounce through package inductance (Lesson 7): the package-total check here is a DC current audit, not a noise audit.',
  ];
  const bad: FanoutResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], fanoutHigh: 0, fanoutLow: 0, fanout: 0, limitingState: '', perOutputLowCurrentMa: 0, packageTotalMa: 0, packageOk: false };
  if (!pos(p.iohMa) || !pos(p.iolMa) || !pos(p.iihMa) || !pos(p.iilMa) || !pos(p.loadsPerOutput) || !pos(p.outputsSwitching) || !pos(p.packageLimitMa)) {
    return { ...bad, error: 'All currents, the loads per output, the switching-output count and the package limit must be > 0.' };
  }
  const fanoutHigh = Math.floor(p.iohMa / p.iihMa);
  const fanoutLow = Math.floor(p.iolMa / p.iilMa);
  const fanout = Math.min(fanoutHigh, fanoutLow);
  const limitingState = fanoutHigh < fanoutLow ? 'HIGH state (source current)' : fanoutLow < fanoutHigh ? 'LOW state (sink current)' : 'both states equal';
  const perOutputLowCurrentMa = p.loadsPerOutput * p.iilMa;
  const packageTotalMa = perOutputLowCurrentMa * p.outputsSwitching;
  const packageOk = packageTotalMa <= p.packageLimitMa;
  if (p.loadsPerOutput > fanout) warnings.push(`You have fitted ${p.loadsPerOutput} loads per output but the DC fanout is only ${fanout} (limited by the ${limitingState}): at least one state leaves its guaranteed level band. Buffer the net or split the loads.`);
  if (!packageOk) warnings.push(`Package total ${packageTotalMa.toFixed(2)} mA exceeds the entered package limit ${p.packageLimitMa} mA with ${p.outputsSwitching} outputs LOW together: per-pin fanout passing is NOT enough — the package/GND-pin total governs (the 74HC595 LED lesson is built on this distinction).`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'HIGH-state fanout', formulaLatex: 'N_H = \\left\\lfloor \\frac{I_{OH}}{I_{IH}} \\right\\rfloor', valueDisplay: `${fanoutHigh} loads` },
      { label: 'LOW-state fanout', formulaLatex: 'N_L = \\left\\lfloor \\frac{I_{OL}}{I_{IL}} \\right\\rfloor', valueDisplay: `${fanoutLow} loads` },
      { label: 'Usable fanout and its limit', formulaLatex: 'N = \\min(N_H, N_L)', valueDisplay: `${fanout} loads — limited by the ${limitingState}` },
      { label: 'Package-total check (outputs LOW together)', formulaLatex: 'I_{pkg} = N_{fitted} \\cdot I_{IL} \\cdot N_{outputs}', valueDisplay: `${perOutputLowCurrentMa.toPrecision(4)} mA per output x ${p.outputsSwitching} = ${packageTotalMa.toPrecision(4)} mA — ${packageOk ? 'within the entered package limit' : 'OVER the entered package limit'}` },
    ],
    fanoutHigh, fanoutLow, fanout, limitingState, perOutputLowCurrentMa, packageTotalMa, packageOk,
  };
}

// 3. Open-drain pull-up bounds
export interface PullupResult extends LogCalcBaseResult {
  rpMinOhms: number; rpMaxOhms: number; windowExists: boolean; enteredOk: boolean;
  riseTimeAtEnteredNs: number; lowStateCurrentMa: number;
}
export function calculateOpenDrainPullup(p: {
  vccV: number; volMaxV: number; iolMa: number; busCapacitancePf: number; riseTimeMaxNs: number; enteredRpOhms: number;
}): PullupResult {
  const warnings: string[] = [];
  const assumptions = [
    'An open-drain output can only pull DOWN; the pull-up resistor does everything else, and it is bounded from both sides. LOWER bound (the resistor must not overload the driver in the LOW state): Rp(min) = (VCC − VOL(max)) / IOL(max), so that even the weakest allowed driver holds the bus at VOL while sinking the resistor current. UPPER bound (the resistor must recharge the bus capacitance fast enough): from the I2C rise-time relation tr = 0.8473 x Rp x Cb (30% to 70% thresholds), Rp(max) = tr(max) / (0.8473 x Cb). This mirrors the method of the syllabus I2C lesson (Folder 09).',
    'Bus capacitance Cb is the TOTAL on the net: device pins, traces, connectors and any fitted capacitance, entered in pF. The rise-time budget tr(max) is the bus specification at the chosen speed (e.g. 1000 ns class for I2C Standard-mode, 300 ns class for Fast-mode — the bus specification in hand governs).',
  ];
  const limitations = [
    'The 0.8473 factor belongs to the 30%/70% threshold definition. A bus specified with different thresholds (or a plain RC 10–90% rise, factor ≈ 2.2) needs its own factor — the calculator names its assumption on every result.',
    'Leakage currents of all devices on the bus add a further lower-bound pressure on the HIGH level, and at very large Cb the distributed (trace) behaviour replaces the lumped model. Verify the final choice on the scope at the furthest receiver.',
  ];
  const bad: PullupResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], rpMinOhms: 0, rpMaxOhms: 0, windowExists: false, enteredOk: false, riseTimeAtEnteredNs: 0, lowStateCurrentMa: 0 };
  if (!pos(p.vccV) || !nonNeg(p.volMaxV) || p.volMaxV >= p.vccV || !pos(p.iolMa) || !pos(p.busCapacitancePf) || !pos(p.riseTimeMaxNs) || !pos(p.enteredRpOhms)) {
    return { ...bad, error: 'VCC must exceed VOL(max) >= 0; IOL, bus capacitance, rise-time budget and the entered Rp must all be > 0.' };
  }
  const rpMinOhms = (p.vccV - p.volMaxV) / (p.iolMa * 1e-3);
  const cbF = p.busCapacitancePf * 1e-12;
  const rpMaxOhms = (p.riseTimeMaxNs * 1e-9) / (0.8473 * cbF);
  const windowExists = rpMaxOhms >= rpMinOhms;
  const enteredOk = windowExists && p.enteredRpOhms >= rpMinOhms && p.enteredRpOhms <= rpMaxOhms;
  const riseTimeAtEnteredNs = 0.8473 * p.enteredRpOhms * cbF * 1e9;
  const lowStateCurrentMa = ((p.vccV - p.volMaxV) / p.enteredRpOhms) * 1000;
  if (!windowExists) warnings.push(`No valid window exists: Rp(min) ${rpMinOhms.toFixed(0)} Ω is ABOVE Rp(max) ${rpMaxOhms.toFixed(0)} Ω. Reduce bus capacitance, relax the rise-time budget (slower bus mode), raise the drivers' IOL capability, or split the bus with a buffer/repeater.`);
  else if (!enteredOk) warnings.push(`Entered Rp ${p.enteredRpOhms} Ω is outside the valid window ${rpMinOhms.toFixed(0)} Ω to ${rpMaxOhms.toFixed(0)} Ω: ${p.enteredRpOhms < rpMinOhms ? 'too small — the LOW-state driver is overloaded and VOL rises' : 'too large — the bus rises too slowly and receivers sample a moving edge'}.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Lower bound from the LOW-state driver', formulaLatex: 'R_{P(min)} = \\frac{V_{CC} - V_{OL(max)}}{I_{OL(max)}}', valueDisplay: `${rpMinOhms.toPrecision(5)} Ω` },
      { label: 'Upper bound from rise time and bus capacitance', formulaLatex: 'R_{P(max)} = \\frac{t_{r(max)}}{0.8473 \\cdot C_b}', valueDisplay: `${rpMaxOhms.toPrecision(5)} Ω` },
      { label: 'Entered resistor verdict', formulaLatex: 'R_{P(min)} \\le R_P \\le R_{P(max)}', valueDisplay: `${p.enteredRpOhms} Ω — ${enteredOk ? 'INSIDE the window' : 'OUTSIDE the window'}${windowExists ? '' : ' (no window exists at all)'}` },
      { label: 'What the entered resistor actually gives', formulaLatex: 't_r = 0.8473 \\cdot R_P \\cdot C_b, \\qquad I_{LOW} = \\frac{V_{CC} - V_{OL}}{R_P}', valueDisplay: `rise time ${riseTimeAtEnteredNs.toPrecision(4)} ns · LOW-state resistor current ${lowStateCurrentMa.toPrecision(4)} mA` },
    ],
    rpMinOhms, rpMaxOhms, windowExists, enteredOk, riseTimeAtEnteredNs, lowStateCurrentMa,
  };
}

// 4. Propagation-delay path budget
export interface DelayBudgetResult extends LogCalcBaseResult {
  totalLogicDelayNs: number; requiredPeriodNs: number; slackNs: number; maxClockMhz: number; meetsTiming: boolean;
}
export function calculateDelayBudget(p: {
  stageDelaysNs: number[]; setupTimeNs: number; clockPeriodNs: number; skewMarginNs: number;
}): DelayBudgetResult {
  const warnings: string[] = [];
  const assumptions = [
    'A synchronous path is a relay race with a deadline: the launching register\'s clock-to-output plus every logic stage\'s propagation delay (tpd, entered per stage at the actual loading and supply corner) plus the receiving register\'s setup time plus a clock-skew/uncertainty margin must fit inside ONE clock period. Slack = period − required; negative slack is a path that fails on paper before it fails on the bench.',
    'Stage delays must be the datasheet MAXIMUM tpd at your supply, temperature and load capacitance — typical tpd figures are commonly ~half the maximum class, and a budget built on typicals is a budget built to fail in production (Lesson 5).',
  ];
  const limitations = [
    'Hold-time (minimum-delay) analysis is a separate budget and is not computed here; a path can pass setup and still fail hold.',
    'Real tools add wire/interconnect delay and derating; this calculator is the hand-budget that catches order-of-magnitude errors and teaches where the time goes.',
  ];
  const bad: DelayBudgetResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], totalLogicDelayNs: 0, requiredPeriodNs: 0, slackNs: 0, maxClockMhz: 0, meetsTiming: false };
  if (!p.stageDelaysNs || p.stageDelaysNs.length === 0 || p.stageDelaysNs.some((d) => !nonNeg(d)) || !nonNeg(p.setupTimeNs) || !pos(p.clockPeriodNs) || !nonNeg(p.skewMarginNs)) {
    return { ...bad, error: 'Provide at least one stage delay (>= 0); setup and skew margin must be >= 0; the clock period must be > 0.' };
  }
  const totalLogicDelayNs = p.stageDelaysNs.reduce((a, b) => a + b, 0);
  const requiredPeriodNs = totalLogicDelayNs + p.setupTimeNs + p.skewMarginNs;
  if (!(requiredPeriodNs > 0)) {
    return { ...bad, error: 'Required period must be > 0: a path whose stage delays, setup time and skew margin are all zero is a degenerate input with no finite maximum clock frequency — enter at least one non-zero delay, setup time or margin.' };
  }
  const slackNs = p.clockPeriodNs - requiredPeriodNs;
  const maxClockMhz = 1000 / requiredPeriodNs;
  const meetsTiming = slackNs >= 0;
  if (!meetsTiming) warnings.push(`Slack is ${slackNs.toFixed(2)} ns (NEGATIVE): this path cannot run at the entered clock period. Shorten the logic chain, pipeline it (add a register stage), choose faster parts, or slow the clock to at most ${maxClockMhz.toFixed(2)} MHz.`);
  else if (slackNs < 0.1 * p.clockPeriodNs) warnings.push(`Slack is only ${slackNs.toFixed(2)} ns (under 10% of the period): it passes on the entered maxima, but any unmodelled wire delay or corner eats it. Prefer a visibly comfortable slack for hand designs.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Total logic delay (sum of stage tpd maxima)', formulaLatex: 't_{logic} = \\sum t_{pd,i}', valueDisplay: `${totalLogicDelayNs.toPrecision(5)} ns (${p.stageDelaysNs.length} stages: ${p.stageDelaysNs.join(' + ')} ns)` },
      { label: 'Required period (logic + setup + skew margin)', formulaLatex: 'T_{req} = t_{logic} + t_{su} + t_{skew}', valueDisplay: `${requiredPeriodNs.toPrecision(5)} ns` },
      { label: 'Slack at the entered clock period', formulaLatex: 'Slack = T_{clk} - T_{req}', valueDisplay: `${slackNs.toPrecision(5)} ns — ${meetsTiming ? 'MEETS TIMING' : 'FAILS TIMING'}` },
      { label: 'Fastest clock this path allows', formulaLatex: 'f_{max} = \\frac{1}{T_{req}}', valueDisplay: `${maxClockMhz.toPrecision(5)} MHz` },
    ],
    totalLogicDelayNs, requiredPeriodNs, slackNs, maxClockMhz, meetsTiming,
  };
}

// 5. RC debounce / Schmitt timing
export interface DebounceResult extends LogCalcBaseResult {
  tauMs: number; chargeTimeMs: number; dischargeTimeMs: number; coversBounce: boolean;
}
export function calculateRcDebounce(p: {
  resistanceOhms: number; capacitanceNf: number; vccV: number; vtPlusV: number; vtMinusV: number; bounceMs: number;
}): DebounceResult {
  const warnings: string[] = [];
  const assumptions = [
    'A switch contact does not close once — it bounces for milliseconds. The RC network slows the node so the bounce cannot drag it across both Schmitt thresholds, and the Schmitt input (hysteresis between VT+ rising and VT− falling) converts the slow RC ramp into one clean edge. Charging from 0 toward VCC, the node reaches VT+ at t = −τ · ln(1 − VT+/VCC) with τ = R·C. Discharging from VCC toward 0, it reaches VT− at t = τ · ln(VCC/VT−).',
    'Thresholds are entered from the exact Schmitt device\'s datasheet at the actual VCC (74HC14-class thresholds are fractions of VCC and move with it — Lesson 6 uses entered class values, and the exact part governs).',
  ];
  const limitations = [
    'The model treats the switch as an ideal short/open and ignores contact resistance, capacitor tolerance (electrolytics can be −20/+80% class) and threshold spread: design the nominal delay comfortably ABOVE the worst bounce, not equal to it.',
    'Too much delay is also a fault: it limits how fast a human or a machine may legitimately re-trigger the input. Debounce is a window, not a maximum.',
  ];
  const bad: DebounceResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], tauMs: 0, chargeTimeMs: 0, dischargeTimeMs: 0, coversBounce: false };
  if (!pos(p.resistanceOhms) || !pos(p.capacitanceNf) || !pos(p.vccV) || !pos(p.vtPlusV) || p.vtPlusV >= p.vccV || !pos(p.vtMinusV) || p.vtMinusV >= p.vtPlusV || !nonNeg(p.bounceMs)) {
    return { ...bad, error: 'R, C and VCC must be > 0; thresholds must satisfy 0 < VT− < VT+ < VCC; the bounce time must be >= 0.' };
  }
  const tauMs = (p.resistanceOhms * p.capacitanceNf * 1e-9) * 1000;
  const chargeTimeMs = -tauMs * Math.log(1 - p.vtPlusV / p.vccV);
  const dischargeTimeMs = tauMs * Math.log(p.vccV / p.vtMinusV);
  const coversBounce = Math.min(chargeTimeMs, dischargeTimeMs) >= p.bounceMs;
  if (p.bounceMs > 0 && !coversBounce) warnings.push(`The shorter threshold time (${Math.min(chargeTimeMs, dischargeTimeMs).toFixed(3)} ms) is BELOW the entered bounce duration (${p.bounceMs} ms): bounce can still cross a threshold mid-ramp and produce extra edges. Raise R or C (watch the re-trigger limit in the limitations) or add firmware debounce on top.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'RC time constant', formulaLatex: '\\tau = R C', valueDisplay: `${tauMs.toPrecision(5)} ms` },
      { label: 'Rising: time for the node to reach VT+', formulaLatex: 't_{+} = -\\tau \\ln\\left(1 - \\frac{V_{T+}}{V_{CC}}\\right)', valueDisplay: `${chargeTimeMs.toPrecision(5)} ms` },
      { label: 'Falling: time for the node to fall to VT−', formulaLatex: 't_{-} = \\tau \\ln\\left(\\frac{V_{CC}}{V_{T-}}\\right)', valueDisplay: `${dischargeTimeMs.toPrecision(5)} ms` },
      { label: 'Bounce verdict', formulaLatex: '\\min(t_{+}, t_{-}) \\ge t_{bounce} \\; ?', valueDisplay: `${Math.min(chargeTimeMs, dischargeTimeMs).toPrecision(4)} ms vs bounce ${p.bounceMs} ms — ${coversBounce ? 'COVERS the entered bounce' : 'does NOT cover the entered bounce'}` },
    ],
    tauMs, chargeTimeMs, dischargeTimeMs, coversBounce,
  };
}
