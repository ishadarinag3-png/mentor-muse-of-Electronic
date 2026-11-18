/**
 * SENSORS & TRANSDUCERS ENGINEERING CALCULATOR ENGINE (CHAPTER 10 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the logic engine style.
 *  1. NTC beta equation, both directions (R from T, T from R) + temperature coefficient
 *  2. Thermistor divider readout (output voltage, sensitivity, current, self-heating power)
 *  3. ADC resolution in physical units (LSB in volts and in °C for an entered sensitivity)
 *  4. Ultrasonic ranging from echo pulse width (speed of sound with temperature dependence)
 *  5. Wheatstone bridge output from ΔR/R (exact + small-signal form, with amplifier gain)
 *
 * FACTS DISCIPLINE: sensor constants (R25, beta, sensitivity, excitation) are ENTERED by the
 * user from the exact part's datasheet. The only built-in physics is the mathematics itself
 * plus the standard speed-of-sound-in-air relation c ≈ 331.3 + 0.606·T m/s (T in °C), whose
 * value at 20 °C is 343.42 m/s — the 343 m/s class figure taught in the chapter.
 * Defaults reproduce the chapter's hand-verified worked examples (10K/B3950-class NTC,
 * LM35-class 10 mV/°C sensitivity, HC-SR04-class echo timing).
 */
export interface SenCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface SenCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: SenCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }
const T25_K = 298.15;

// 1a. NTC beta equation: resistance from temperature
export interface NtcResistanceResult extends SenCalcBaseResult {
  resistanceOhms: number; alphaPercentPerK: number;
}
export function calculateNtcResistance(p: {
  r25Ohms: number; betaK: number; temperatureC: number;
}): NtcResistanceResult {
  const warnings: string[] = [];
  const assumptions = [
    'The beta (B) equation models an NTC thermistor as R(T) = R25 · exp(B · (1/T − 1/T25)), with all temperatures in kelvin and T25 = 298.15 K (25 °C). R25 and B are entered from the exact part: the chapter anchor is the 10K/B3950 CLASS (R25 = 10 kΩ nominal, B ≈ 3950 K nominal) — both carry tolerance, so a computed resistance is a nominal prediction, never a guarantee for an individual part.',
    'The local temperature coefficient follows by differentiation: α = (1/R)·dR/dT = −B/T², expressed in %/K. It is strongly temperature-dependent (about −4.44 %/K at 25 °C for B = 3950 K, much smaller in magnitude when hot) — which is why NTC sensitivity falls as temperature rises.',
  ];
  const limitations = [
    'The single-B model is an approximation over a limited range (commonly quoted for 25/85 °C class spans). Precision work uses the Steinhart–Hart equation or the manufacturer R–T table; treat beta-model results outside roughly −20 °C to +100 °C as estimates.',
    'Beta itself is specified between two temperatures (e.g. B25/85) and varies between manufacturers for parts all sold as "10K B3950 class" — the exact part number\'s table governs a production design.',
  ];
  const bad: NtcResistanceResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], resistanceOhms: 0, alphaPercentPerK: 0 };
  if (!pos(p.r25Ohms) || !pos(p.betaK) || !Number.isFinite(p.temperatureC) || p.temperatureC <= -273.15 || p.temperatureC > 300) {
    return { ...bad, error: 'R25 and beta must be > 0; temperature must be a finite value above absolute zero and at most 300 °C for this class model.' };
  }
  const tK = p.temperatureC + 273.15;
  const resistanceOhms = p.r25Ohms * Math.exp(p.betaK * (1 / tK - 1 / T25_K));
  const alphaPercentPerK = (-p.betaK / (tK * tK)) * 100;
  if (p.temperatureC < -20 || p.temperatureC > 100) warnings.push('Outside the −20 °C to +100 °C class span the single-beta model drifts from real R–T tables: use the manufacturer table or Steinhart–Hart coefficients for a relied-upon reading.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Beta exponent', formulaLatex: 'B\\left(\\frac{1}{T} - \\frac{1}{T_{25}}\\right)', valueDisplay: `${(p.betaK * (1 / tK - 1 / T25_K)).toPrecision(5)} (T = ${tK.toFixed(2)} K)` },
      { label: 'Resistance at the entered temperature', formulaLatex: 'R(T) = R_{25} \\cdot e^{B\\left(\\frac{1}{T} - \\frac{1}{T_{25}}\\right)}', valueDisplay: `${resistanceOhms.toPrecision(5)} Ω` },
      { label: 'Local temperature coefficient', formulaLatex: '\\alpha = \\frac{-B}{T^2}', valueDisplay: `${alphaPercentPerK.toPrecision(4)} %/K at ${p.temperatureC} °C` },
    ],
    resistanceOhms, alphaPercentPerK,
  };
}

// 1b. NTC beta equation: temperature from resistance
export interface NtcTemperatureResult extends SenCalcBaseResult {
  temperatureC: number;
}
export function calculateNtcTemperature(p: {
  r25Ohms: number; betaK: number; resistanceOhms: number;
}): NtcTemperatureResult {
  const warnings: string[] = [];
  const assumptions = [
    'Inverting the beta equation: 1/T = 1/T25 + ln(R/R25)/B, then T(°C) = T(K) − 273.15. This is the computation a microcontroller performs on a measured divider resistance — every error in R (divider tolerance, ADC error, self-heating) flows through this logarithm into the temperature.',
    'R25 and B are entered nominal class/datasheet values (chapter anchor: 10 kΩ, 3950 K class). Part tolerance on R25 shifts the whole curve; tolerance on B tilts it, growing with distance from 25 °C.',
  ];
  const limitations = [
    'Same beta-model limits as the forward direction: precision designs use the R–T table or Steinhart–Hart. A resistance implying a temperature far outside the part\'s rated range usually means a wiring fault (open reads as very cold, short as very hot) — the calculator reports the arithmetic, the engineer judges the plausibility.',
  ];
  const bad: NtcTemperatureResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], temperatureC: 0 };
  if (!pos(p.r25Ohms) || !pos(p.betaK) || !pos(p.resistanceOhms)) {
    return { ...bad, error: 'R25, beta and the measured resistance must all be > 0.' };
  }
  const invT = 1 / T25_K + Math.log(p.resistanceOhms / p.r25Ohms) / p.betaK;
  if (!(invT > 0)) {
    return { ...bad, error: 'The entered resistance implies a temperature at or below absolute zero (1/T ≤ 0 in the beta inversion), which is physically impossible — check for a short circuit or the wrong R25/Beta pair instead of reading a temperature.' };
  }
  const temperatureC = 1 / invT - 273.15;
  if (temperatureC <= -273.15) {
    return { ...bad, error: `The entered resistance implies ${temperatureC.toFixed(1)} °C, at or below absolute zero, which is physically impossible — check for a short circuit or the wrong R25/Beta pair instead of reading a temperature.` };
  }
  if (temperatureC < -40 || temperatureC > 150) warnings.push(`The implied temperature (${temperatureC.toFixed(1)} °C) is outside the usual bead-thermistor working span: check for an open circuit (reads extremely cold), a short (reads extremely hot), or the wrong R25/Beta pair before believing it.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Logarithm term', formulaLatex: '\\frac{\\ln(R / R_{25})}{B}', valueDisplay: `${(Math.log(p.resistanceOhms / p.r25Ohms) / p.betaK).toExponential(4)} K⁻¹` },
      { label: 'Temperature from resistance', formulaLatex: 'T = \\left(\\frac{1}{T_{25}} + \\frac{\\ln(R/R_{25})}{B}\\right)^{-1} - 273.15', valueDisplay: `${temperatureC.toPrecision(5)} °C` },
    ],
    temperatureC,
  };
}

// 2. Thermistor divider readout
export interface ThermistorDividerResult extends SenCalcBaseResult {
  rNtcOhms: number; voutV: number; sensitivityMvPerC: number; currentMa: number; powerMw: number;
}
export function calculateThermistorDivider(p: {
  vccV: number; fixedOhms: number; r25Ohms: number; betaK: number; temperatureC: number;
}): ThermistorDividerResult {
  const warnings: string[] = [];
  const assumptions = [
    'Topology (as drawn in Diagram 6): VCC → fixed resistor → output node → NTC thermistor → GND, so Vout = VCC · R_NTC / (R_fixed + R_NTC). The output FALLS as temperature rises (NTC in the lower leg). Sensitivity is the exact derivative at the setpoint: dV/dT = VCC · R_fixed / (R_fixed + R_NTC)² · dR/dT with dR/dT = −B·R_NTC/T².',
    'Sensitivity is maximised near the setpoint when R_fixed ≈ R_NTC at that setpoint — the reason the classic design pairs a 10 kΩ NTC with a 10 kΩ fixed resistor for room-temperature work. The divider current and the NTC dissipation (I²R) are reported because self-heating is the divider\'s built-in error (Lesson 7).',
  ];
  const limitations = [
    'The divider is only locally linear: sensitivity at 50 °C (−24.3 mV/°C class for the anchor values) is two-thirds of its 25 °C value (−36.7 mV/°C). Firmware must invert the beta equation (Calculator 1), not assume a constant mV/°C.',
    'Self-heating error = dissipated power × the part\'s dissipation constant in its actual mounting (still air vs stirred liquid differ severalfold) — the calculator reports the power; the error needs the entered mounting figure from the datasheet.',
  ];
  const bad: ThermistorDividerResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], rNtcOhms: 0, voutV: 0, sensitivityMvPerC: 0, currentMa: 0, powerMw: 0 };
  if (!pos(p.vccV) || !pos(p.fixedOhms) || !pos(p.r25Ohms) || !pos(p.betaK) || !Number.isFinite(p.temperatureC) || p.temperatureC <= -273.15 || p.temperatureC > 300) {
    return { ...bad, error: 'VCC, fixed resistor, R25 and beta must be > 0; temperature must be above absolute zero and at most 300 °C.' };
  }
  const tK = p.temperatureC + 273.15;
  const rNtcOhms = p.r25Ohms * Math.exp(p.betaK * (1 / tK - 1 / T25_K));
  const voutV = (p.vccV * rNtcOhms) / (p.fixedOhms + rNtcOhms);
  const dRdT = (-p.betaK * rNtcOhms) / (tK * tK);
  const sensitivityMvPerC = ((p.vccV * p.fixedOhms) / Math.pow(p.fixedOhms + rNtcOhms, 2)) * dRdT * 1000;
  const currentMa = (p.vccV / (p.fixedOhms + rNtcOhms)) * 1000;
  const powerMw = Math.pow(p.vccV / (p.fixedOhms + rNtcOhms), 2) * rNtcOhms * 1000;
  if (powerMw > 1) warnings.push(`NTC dissipation is ${powerMw.toFixed(2)} mW: with a still-air dissipation constant of order 1 mW/°C class (ILLUSTRATIVE — the exact part/mounting governs), self-heating alone could bias the reading by roughly ${powerMw.toFixed(1)} °C class. Raise the divider resistances, lower VCC, or excite only during measurement.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'NTC resistance at the setpoint (beta equation)', formulaLatex: 'R_{NTC} = R_{25} \\cdot e^{B\\left(\\frac{1}{T} - \\frac{1}{T_{25}}\\right)}', valueDisplay: `${rNtcOhms.toPrecision(5)} Ω` },
      { label: 'Divider output (NTC in the lower leg)', formulaLatex: 'V_{out} = V_{CC} \\cdot \\frac{R_{NTC}}{R_{fixed} + R_{NTC}}', valueDisplay: `${voutV.toPrecision(4)} V` },
      { label: 'Sensitivity at the setpoint', formulaLatex: '\\frac{dV}{dT} = V_{CC} \\cdot \\frac{R_{fixed}}{(R_{fixed} + R_{NTC})^2} \\cdot \\frac{-B \\cdot R_{NTC}}{T^2}', valueDisplay: `${sensitivityMvPerC.toPrecision(4)} mV/°C` },
      { label: 'Divider current and NTC self-heating power', formulaLatex: 'I = \\frac{V_{CC}}{R_{fixed} + R_{NTC}}, \\qquad P = I^2 R_{NTC}', valueDisplay: `${currentMa.toPrecision(4)} mA · ${powerMw.toPrecision(4)} mW in the NTC` },
    ],
    rNtcOhms, voutV, sensitivityMvPerC, currentMa, powerMw,
  };
}

// 3. ADC resolution in physical units
export interface AdcResolutionResult extends SenCalcBaseResult {
  lsbV: number; lsbMv: number; unitsPerLsb: number; fullScaleUnits: number; codeAtInput: number;
}
export function calculateAdcResolution(p: {
  vrefV: number; bits: number; sensitivityMvPerUnit: number; inputVoltageV: number;
}): AdcResolutionResult {
  const warnings: string[] = [];
  const assumptions = [
    'An ideal N-bit ADC divides its reference into 2^N codes: LSB = Vref / 2^N. Dividing the LSB (in mV) by the sensor sensitivity (mV per physical unit, entered — chapter anchor 10 mV/°C for the LM35 class) gives the resolution in physical units per code. Resolution is NOT accuracy: offset, gain error, sensor tolerance and noise all sit on top of it (Lesson 5).',
    'The code for an entered input voltage is code = Vin / LSB, before clipping at 0 and 2^N − 1. The full-scale physical span is Vref / sensitivity — a theoretical span the sensor itself may never reach (an LM35-class part on a 5 V reference spans 500 °C of codes but the part is not a 500 °C sensor).',
  ];
  const limitations = [
    'Real converters deliver fewer effective bits (ENOB) than their headline resolution once noise and distortion are counted, and a noisy sensor signal can straddle codes — averaging trades sample rate for effective resolution.',
    'The reference is part of the measurement: a ratiometric sensor (divider from the same rail as Vref) cancels reference drift; an absolute-output sensor (LM35 class) does not — its reading moves with Vref error directly.',
  ];
  const bad: AdcResolutionResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], lsbV: 0, lsbMv: 0, unitsPerLsb: 0, fullScaleUnits: 0, codeAtInput: 0 };
  if (!pos(p.vrefV) || !Number.isFinite(p.bits) || p.bits < 1 || p.bits > 24 || Math.floor(p.bits) !== p.bits || !pos(p.sensitivityMvPerUnit) || !nonNeg(p.inputVoltageV)) {
    return { ...bad, error: 'Vref and sensitivity must be > 0; bits must be a whole number from 1 to 24; the input voltage must be >= 0.' };
  }
  const codes = Math.pow(2, p.bits);
  const lsbV = p.vrefV / codes;
  const lsbMv = lsbV * 1000;
  const unitsPerLsb = lsbMv / p.sensitivityMvPerUnit;
  const fullScaleUnits = (p.vrefV * 1000) / p.sensitivityMvPerUnit;
  const codeAtInput = p.inputVoltageV / lsbV;
  if (p.inputVoltageV > p.vrefV) warnings.push('The entered input exceeds Vref: a real ADC clips at full scale (code 2^N − 1). The unclipped code is shown for diagnosis — check for a scaling or wiring fault, not a hotter sensor.');
  if (unitsPerLsb > 1) warnings.push(`Resolution is ${unitsPerLsb.toFixed(2)} units per LSB — coarser than 1 unit: single-code steps will be visible in the reading. Add gain before the ADC, lower Vref (within the ADC\'s allowed range), or use more bits.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Least significant bit (voltage)', formulaLatex: 'V_{LSB} = \\frac{V_{ref}}{2^N}', valueDisplay: `${lsbMv.toPrecision(5)} mV (${codes} codes)` },
      { label: 'Resolution in physical units', formulaLatex: '\\Delta_{unit} = \\frac{V_{LSB}\\;(\\text{mV})}{S\\;(\\text{mV/unit})}', valueDisplay: `${unitsPerLsb.toPrecision(4)} units per LSB` },
      { label: 'Code for the entered input voltage', formulaLatex: 'code = \\frac{V_{in}}{V_{LSB}}', valueDisplay: `${codeAtInput.toPrecision(5)} (ideal, before clipping/rounding)` },
      { label: 'Theoretical full-scale span in units', formulaLatex: 'FS_{unit} = \\frac{V_{ref}\\;(\\text{mV})}{S}', valueDisplay: `${fullScaleUnits.toPrecision(5)} units — codes\' span, not the sensor\'s rated span` },
    ],
    lsbV, lsbMv, unitsPerLsb, fullScaleUnits, codeAtInput,
  };
}

// 4. Ultrasonic ranging
export interface UltrasonicResult extends SenCalcBaseResult {
  speedOfSoundMps: number; distanceM: number; distanceCm: number;
}
export function calculateUltrasonicDistance(p: {
  echoPulseUs: number; airTemperatureC: number;
}): UltrasonicResult {
  const warnings: string[] = [];
  const assumptions = [
    'An HC-SR04-class ranger measures the ECHO pulse width: the time for sound to travel to the target AND BACK, so distance = (pulse width × speed of sound) / 2. The speed of sound in air is temperature-dependent: c ≈ 331.3 + 0.606·T m/s (T in °C), giving 343.42 m/s at 20 °C — the 343 m/s class figure used for quick mental arithmetic.',
    'The entered pulse width is in microseconds, the unit a microcontroller timer naturally reports. Temperature is the AIR temperature along the path — using a fixed 343 m/s while the air is at 0 °C (c = 331.3 m/s) over-reads distance by about 3.7%.',
  ];
  const limitations = [
    'The formula assumes a hard, flat, perpendicular target in still air. Soft/angled surfaces scatter or deflect the echo (no return = maximum-range reading, not a far object), and wind/temperature gradients bend the path. Module blind zone (a few cm class) and beam width (a cone, not a ray) are properties of the exact module.',
    'Humidity raises the speed of sound slightly (order 0.1–0.3% class) — ignored here and in most class designs; precision ranging compensates temperature first.',
  ];
  const bad: UltrasonicResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], speedOfSoundMps: 0, distanceM: 0, distanceCm: 0 };
  if (!pos(p.echoPulseUs) || !Number.isFinite(p.airTemperatureC) || p.airTemperatureC < -50 || p.airTemperatureC > 60) {
    return { ...bad, error: 'Echo pulse width must be > 0 µs; air temperature must be between −50 °C and +60 °C for this relation.' };
  }
  const speedOfSoundMps = 331.3 + 0.606 * p.airTemperatureC;
  const distanceM = (p.echoPulseUs * 1e-6 * speedOfSoundMps) / 2;
  const distanceCm = distanceM * 100;
  if (distanceCm < 2) warnings.push('Inside the few-cm class blind zone of HC-SR04-class modules the reading is unreliable (the receiver is still blanked after transmitting): a computed sub-2 cm distance should be treated as "too close", not as a measurement.');
  if (distanceM > 4) warnings.push('Beyond the ~4 m class practical range of HC-SR04-class modules, echoes are weak/absent and the module typically reports its timeout value: treat an over-range computation as "no reliable echo", not as a distant target.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Speed of sound at the entered air temperature', formulaLatex: 'c \\approx 331.3 + 0.606 \\cdot T_{air}', valueDisplay: `${speedOfSoundMps.toPrecision(5)} m/s at ${p.airTemperatureC} °C` },
      { label: 'One-way distance (halve the round trip)', formulaLatex: 'd = \\frac{t_{echo} \\cdot c}{2}', valueDisplay: `${distanceM.toPrecision(5)} m = ${distanceCm.toPrecision(5)} cm` },
    ],
    speedOfSoundMps, distanceM, distanceCm,
  };
}

// 5. Wheatstone bridge output
export interface BridgeResult extends SenCalcBaseResult {
  voutApproxMv: number; voutExactMv: number; amplifiedApproxV: number; amplifiedExactV: number;
}
export function calculateBridgeOutput(p: {
  excitationV: number; deltaROverR: number; gain: number;
}): BridgeResult {
  const warnings: string[] = [];
  const assumptions = [
    'Quarter bridge: one active arm R + ΔR against three fixed arms R, excitation Vex across the bridge. The EXACT output is Vout = Vex · (ΔR/R) / (4 + 2·(ΔR/R)); the textbook small-signal form Vout ≈ Vex · (ΔR/R)/4 drops the second-order term. Both are reported so the approximation\'s error is visible, not hidden. ΔR/R is entered as a ratio (e.g. 0.002 for a foil gauge at 1000 µstrain with gauge factor 2: ΔR/R = GF · ε = 2 × 0.001).',
    'The amplifier gain (an instrumentation-amplifier stage, Op-Amps chapter) multiplies BOTH the signal and any bridge offset — which is why real designs null the offset or AC-couple/chop, and why gain is applied after the bridge arithmetic is understood, not instead of it.',
  ];
  const limitations = [
    'Quarter-bridge output is mildly nonlinear in ΔR/R (the exact form above) and a single active arm gives no temperature compensation — a dummy gauge or half/full bridge is the standard cure (Lesson 4). Lead resistance in the excitation/sense wiring adds its own errors (Lesson 7).',
    'The model assumes the bridge starts balanced (all arms equal at zero measurand). Real gauge installation tolerance unbalances the bridge by far more than the signal — budget offset separately.',
  ];
  const bad: BridgeResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], voutApproxMv: 0, voutExactMv: 0, amplifiedApproxV: 0, amplifiedExactV: 0 };
  if (!pos(p.excitationV) || !Number.isFinite(p.deltaROverR) || p.deltaROverR <= -0.5 || p.deltaROverR > 0.5 || !pos(p.gain)) {
    return { ...bad, error: 'Excitation and gain must be > 0; ΔR/R must lie in (−0.5, +0.5] — outside that span the "small resistance change" bridge model no longer describes the circuit.' };
  }
  const x = p.deltaROverR;
  const voutApproxMv = ((p.excitationV * x) / 4) * 1000;
  const voutExactMv = ((p.excitationV * x) / (4 + 2 * x)) * 1000;
  const amplifiedApproxV = (voutApproxMv / 1000) * p.gain;
  const amplifiedExactV = (voutExactMv / 1000) * p.gain;
  if (Math.abs(x) > 0.01) {
    const errorPercent = ((voutApproxMv - voutExactMv) / voutExactMv) * 100;
    warnings.push(errorPercent >= 0
      ? `|ΔR/R| = ${Math.abs(x)} is beyond the small-signal comfort zone: the approximation overstates the exact output by ${errorPercent.toFixed(2)}%. Use the exact figure (or a half/full bridge, whose output is linear by symmetry).`
      : `|ΔR/R| = ${Math.abs(x)} is beyond the small-signal comfort zone: the approximation understates the magnitude of the exact output by ${Math.abs(errorPercent).toFixed(2)}%. Use the exact figure (or a half/full bridge, whose output is linear by symmetry).`);
  }
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Small-signal (textbook) bridge output', formulaLatex: 'V_{out} \\approx V_{ex} \\cdot \\frac{\\Delta R / R}{4}', valueDisplay: `${voutApproxMv.toPrecision(5)} mV` },
      { label: 'Exact quarter-bridge output', formulaLatex: 'V_{out} = V_{ex} \\cdot \\frac{\\Delta R / R}{4 + 2 \\cdot (\\Delta R / R)}', valueDisplay: `${voutExactMv.toPrecision(5)} mV` },
      { label: 'After the instrumentation gain', formulaLatex: 'V_{amp} = G \\cdot V_{out}', valueDisplay: `${amplifiedExactV.toPrecision(5)} V (exact) · ${amplifiedApproxV.toPrecision(5)} V (approx)` },
    ],
    voutApproxMv, voutExactMv, amplifiedApproxV, amplifiedExactV,
  };
}
