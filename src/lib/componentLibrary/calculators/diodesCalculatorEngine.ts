/**
 * DIODE ENGINEERING CALCULATOR ENGINE (CHAPTER 4 — 6 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the capacitor engine style.
 *  1. LED series resistor (R = (Vs - Vf)/If, E24 round-up, actual current & powers)
 *  2. Shockley equation + dynamic resistance (I = Is(exp(Vd/(nVT))-1), rd = nVT/ID)
 *  3. Half-wave rectifier (Vp, Vdc, Vrms, PIV, ripple frequency)
 *  4. Full-wave bridge rectifier (Vdc, ripple Vpp with reservoir C, PIV)
 *  5. Zener shunt regulator design (Rs, worst-case Zener current & powers)
 *  6. Diode dissipation & junction temperature (Pd = Vf*If, Tj = Ta + Pd*RthJA)
 */
export interface DiodeCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface DiodeCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: DiodeCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }
const E24 = [1.0,1.1,1.2,1.3,1.5,1.6,1.8,2.0,2.2,2.4,2.7,3.0,3.3,3.6,3.9,4.3,4.7,5.1,5.6,6.2,6.8,7.5,8.2,9.1];
export function nextE24AtOrAbove(ohms: number): number {
  if (!pos(ohms)) return 0;
  const decade = Math.pow(10, Math.floor(Math.log10(ohms)));
  const norm = ohms / decade;
  for (const v of E24) { if (v >= norm - 1e-9) return v * decade; }
  return 10 * decade;
}
export function thermalVoltageMv(tempK: number): number {
  return (1.380649e-23 * tempK / 1.602176634e-19) * 1e3;
}

// 1. LED series resistor
export interface LedResistorResult extends DiodeCalcBaseResult {
  calculatedOhms: number; recommendedE24Ohms: number; actualCurrentMa: number;
  resistorPowerW: number; ledPowerW: number; resistorVoltageV: number;
}
export function calculateLedSeriesResistor(p: { supplyVoltageV: number; ledForwardVoltageV: number; desiredCurrentMa: number; ledCountSeries?: number }): LedResistorResult {
  const warnings: string[] = []; const assumptions = ['LED forward voltage Vf is treated as constant at the chosen operating current (use the datasheet Vf at that current, e.g. Kingbright WP7113ID typ 1.9 V / max 2.3 V at 10 mA).','One resistor per series string; parallel strings each need their own resistor.'];
  const limitations = ['Vf falls by roughly 2 mV/°C and varies part-to-part. Worst-case (highest) LED current binds at Vf(min), NOT Vf(max) — Vf(max) gives the minimum current; the power checks bind at the opposite corners (LED dissipation at Vf(max), resistor dissipation at Vf(min)). Do not design worst-case current from Vf(max).'];
  const n = Math.max(1, Math.floor(p.ledCountSeries ?? 1));
  const vfTotal = p.ledForwardVoltageV * n;
  if (!pos(p.supplyVoltageV) || !pos(p.ledForwardVoltageV) || !pos(p.desiredCurrentMa)) return { valid:false, error:'Supply voltage, LED Vf and desired current must all be > 0.', warnings, assumptions, limitations, steps:[], calculatedOhms:0, recommendedE24Ohms:0, actualCurrentMa:0, resistorPowerW:0, ledPowerW:0, resistorVoltageV:0 };
  if (vfTotal >= p.supplyVoltageV) return { valid:false, error:`Total LED drop (${vfTotal.toFixed(2)} V for ${n} in series) must be below the supply (${p.supplyVoltageV} V); no headroom remains for the resistor.`, warnings, assumptions, limitations, steps:[], calculatedOhms:0, recommendedE24Ohms:0, actualCurrentMa:0, resistorPowerW:0, ledPowerW:0, resistorVoltageV:0 };
  const vr = p.supplyVoltageV - vfTotal;
  const rCalc = vr / (p.desiredCurrentMa / 1e3);
  const rRec = nextE24AtOrAbove(rCalc);
  const iActual = vr / rRec;
  const pR = iActual * iActual * rRec; const pLed = vfTotal * iActual;
  if (pR > 0.2) warnings.push(`Resistor dissipates ${pR.toFixed(3)} W — use a part rated at least 2x this power.`);
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Resistor voltage headroom', formulaLatex:'V_R = V_S - N\\cdot V_F', valueDisplay:`${vr.toPrecision(4)} V` },
    { label:'Calculated resistance', formulaLatex:'R = \\frac{V_R}{I_F}', valueDisplay:`${rCalc.toPrecision(4)} Ω → E24 ${rRec.toPrecision(4)} Ω` },
    { label:'Actual current with E24 value', formulaLatex:'I_{\\text{actual}} = \\frac{V_R}{R_{E24}}', valueDisplay:`${(iActual*1e3).toPrecision(4)} mA` },
  ], calculatedOhms:rCalc, recommendedE24Ohms:rRec, actualCurrentMa:iActual*1e3, resistorPowerW:pR, ledPowerW:pLed, resistorVoltageV:vr };
}

// 2. Shockley + dynamic resistance
export interface ShockleyResult extends DiodeCalcBaseResult {
  thermalVoltageMv: number; diodeCurrentA: number; diodeCurrentMa: number; dynamicResistanceOhms: number; dissipationMw: number;
}
export function calculateShockleyAndDynamicResistance(p: { saturationCurrentA: number; diodeVoltageV: number; idealityFactor: number; tempK: number }): ShockleyResult {
  const warnings: string[] = []; const assumptions = ['Shockley model without series bulk resistance Rs; at high currents the real Vf is higher by ID*Rs.','VT = kT/q with k = 1.380649e-23 J/K and q = 1.602176634e-19 C.'];
  const limitations = ['Is doubles roughly every 10 °C, so forward current at fixed Vd rises strongly with temperature.','The small-signal rd = nVT/ID form is valid only in forward bias well above ~4·nVT (≈100 mV at n = 1, 300 K); near zero bias the exact slope nVT/(ID + Is) is reported and flagged instead.'];
  if (!pos(p.saturationCurrentA) || !Number.isFinite(p.diodeVoltageV) || !pos(p.idealityFactor) || !pos(p.tempK)) return { valid:false, error:'Is must be > 0, n > 0, T > 0 K, and Vd finite.', warnings, assumptions, limitations, steps:[], thermalVoltageMv:0, diodeCurrentA:0, diodeCurrentMa:0, dynamicResistanceOhms:0, dissipationMw:0 };
  if (p.idealityFactor < 0.5 || p.idealityFactor > 3) return { valid:false, error:'Ideality factor n must lie in the stated range 0.5–3 (catalogue calc-dio-02).', warnings, assumptions, limitations, steps:[], thermalVoltageMv:0, diodeCurrentA:0, diodeCurrentMa:0, dynamicResistanceOhms:0, dissipationMw:0 };
  if (p.tempK < 200 || p.tempK > 450) return { valid:false, error:'Temperature T must lie in the stated range 200–450 K (catalogue calc-dio-02).', warnings, assumptions, limitations, steps:[], thermalVoltageMv:0, diodeCurrentA:0, diodeCurrentMa:0, dynamicResistanceOhms:0, dissipationMw:0 };
  const vtMv = thermalVoltageMv(p.tempK); const vt = vtMv / 1e3;
  const arg = p.diodeVoltageV / (p.idealityFactor * vt);
  if (arg > 100) return { valid:false, error:'Exponent Vd/(nVT) is too large — this voltage is far beyond a real junction (bulk resistance and high-injection dominate).', warnings, assumptions, limitations, steps:[], thermalVoltageMv:vtMv, diodeCurrentA:0, diodeCurrentMa:0, dynamicResistanceOhms:0, dissipationMw:0 };
  const iA = p.saturationCurrentA * (Math.exp(arg) - 1);
  if (iA > 10) return { valid:false, error:`Shockley current ${iA.toPrecision(3)} A is far beyond any real junction of this model class — bulk resistance, high injection and heating dominate long before this point; the pure exponential result is not a valid operating point.`, warnings, assumptions, limitations, steps:[], thermalVoltageMv:vtMv, diodeCurrentA:0, diodeCurrentMa:0, dynamicResistanceOhms:0, dissipationMw:0 };
  const rd = (p.idealityFactor * vt) / (iA + p.saturationCurrentA);
  if (p.diodeVoltageV < 4 * p.idealityFactor * vt) warnings.push(`Near-zero bias (Vd = ${p.diodeVoltageV} V < ~4·nVT): rd here is OUTSIDE the small-signal model's valid region — the value shown is the exact zero-bias slope nVT/(ID + Is), not a usable signal resistance. Bias the diode into forward conduction (ID >> Is) before using rd.`);
  if (p.diodeVoltageV > 1.0) warnings.push('Vd above ~1.0 V: series bulk resistance and heating dominate in a real diode; treat the Shockley current as an upper-bound model value.');
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Thermal voltage', formulaLatex:'V_T = \\frac{kT}{q}', valueDisplay:`${vtMv.toPrecision(4)} mV at ${p.tempK} K` },
    { label:'Shockley diode current', formulaLatex:'I_D = I_S\\left(e^{V_D/(nV_T)} - 1\\right)', valueDisplay:`${iA.toPrecision(4)} A (${(iA*1e3).toPrecision(4)} mA)` },
    { label:'Dynamic (AC) resistance', formulaLatex:'r_d = \\frac{nV_T}{I_D}', valueDisplay:`${rd.toPrecision(4)} Ω` },
  ], thermalVoltageMv:vtMv, diodeCurrentA:iA, diodeCurrentMa:iA*1e3, dynamicResistanceOhms:rd, dissipationMw:p.diodeVoltageV*iA*1e3 };
}

// 3. Half-wave rectifier (resistive load, no reservoir capacitor)
export interface HalfWaveResult extends DiodeCalcBaseResult {
  peakVoltageV: number; outputPeakV: number; dcVoltageV: number; rmsVoltageV: number; pivV: number; rippleFreqHz: number;
}
export function calculateHalfWaveRectifier(p: { secondaryRmsV: number; diodeDropV: number; lineFreqHz: number }): HalfWaveResult {
  const warnings: string[] = []; const assumptions = ['Resistive load, no reservoir capacitor; constant diode drop Vf while conducting.','PIV is stated for the resistive-load case (with a reservoir capacitor PIV approaches 2*Vp).'];
  const limitations = ['A reservoir capacitor raises Vdc toward Vp - Vf and narrows diode conduction to short high-peak pulses.'];
  if (!pos(p.secondaryRmsV) || !nonNeg(p.diodeDropV) || !pos(p.lineFreqHz)) return { valid:false, error:'Secondary Vrms and line frequency must be > 0; diode drop must be ≥ 0.', warnings, assumptions, limitations, steps:[], peakVoltageV:0, outputPeakV:0, dcVoltageV:0, rmsVoltageV:0, pivV:0, rippleFreqHz:0 };
  const vp = p.secondaryRmsV * Math.SQRT2; const vpo = Math.max(0, vp - p.diodeDropV);
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Secondary peak voltage', formulaLatex:'V_p = V_{\\text{rms}}\\sqrt{2}', valueDisplay:`${vp.toPrecision(4)} V` },
    { label:'Average (DC) output', formulaLatex:'V_{\\text{dc}} = \\frac{V_p - V_F}{\\pi}', valueDisplay:`${(vpo/Math.PI).toPrecision(4)} V` },
    { label:'Peak inverse voltage', formulaLatex:'\\text{PIV} \\approx V_p', valueDisplay:`${vp.toPrecision(4)} V` },
  ], peakVoltageV:vp, outputPeakV:vpo, dcVoltageV:vpo/Math.PI, rmsVoltageV:vpo/2, pivV:vp, rippleFreqHz:p.lineFreqHz };
}

// 4. Full-wave bridge rectifier with reservoir capacitor
export interface FullWaveResult extends DiodeCalcBaseResult {
  peakVoltageV: number; outputPeakV: number; dcVoltageV: number; rippleVpp: number; dcApproxWithRippleV: number; pivV: number; rippleFreqHz: number;
}
export function calculateFullWaveBridgeRectifier(p: { secondaryRmsV: number; diodeDropV: number; lineFreqHz: number; loadCurrentA: number; reservoirCapacitanceUf: number }): FullWaveResult {
  const warnings: string[] = []; const assumptions = ['Bridge: two diode drops conduct in series on each half-cycle.','Ripple uses the constant-current discharge approximation dV = Iload/(2*f*C); Vdc(no-cap) = 2(Vp-2Vf)/pi is also reported.'];
  const limitations = ['Diode peak current is several times Iload because conduction is confined to short pulses near the peaks.'];
  if (!pos(p.secondaryRmsV) || !nonNeg(p.diodeDropV) || !pos(p.lineFreqHz) || !pos(p.loadCurrentA) || !pos(p.reservoirCapacitanceUf)) return { valid:false, error:'Vrms, frequency, load current and capacitance must be > 0; diode drop must be ≥ 0.', warnings, assumptions, limitations, steps:[], peakVoltageV:0, outputPeakV:0, dcVoltageV:0, rippleVpp:0, dcApproxWithRippleV:0, pivV:0, rippleFreqHz:0 };
  const vp = p.secondaryRmsV * Math.SQRT2; const vpo = Math.max(0, vp - 2*p.diodeDropV);
  const vdc = 2*vpo/Math.PI; const ripple = p.loadCurrentA / (2*p.lineFreqHz*(p.reservoirCapacitanceUf*1e-6));
  if (ripple >= 2*vpo) return { valid:false, error:`Invalid approximation: computed ripple ${ripple.toPrecision(4)} Vpp is >= 2x the output peak (${vpo.toPrecision(4)} V) — the reservoir capacitor would fully discharge every half-cycle, so the constant-current ripple approximation (and any DC-with-capacitor estimate derived from it) has collapsed. Increase C or reduce the load current. No DC-with-capacitor value is reported.`, warnings, assumptions, limitations, steps:[
    { label:'Output peak (after 2 diode drops)', formulaLatex:'V_{p,\\text{out}} = V_{\\text{rms}}\\sqrt{2} - 2V_F', valueDisplay:`${vpo.toPrecision(4)} V` },
    { label:'Reservoir ripple (peak-to-peak)', formulaLatex:'\\Delta V_{\\text{pp}} \\approx \\frac{I_{\\text{load}}}{2 f C}', valueDisplay:`${ripple.toPrecision(4)} Vpp at ${2*p.lineFreqHz} Hz — INVALID (≥ 2× output peak)` },
  ], peakVoltageV:vp, outputPeakV:vpo, dcVoltageV:vdc, rippleVpp:ripple, dcApproxWithRippleV:0, pivV:vp - p.diodeDropV, rippleFreqHz:2*p.lineFreqHz };
  if (ripple > 0.2*vpo) warnings.push('Ripple exceeds 20% of peak output — the constant-current approximation is rough and regulator dropout is likely; increase C.');
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Output peak (after 2 diode drops)', formulaLatex:'V_{p,\\text{out}} = V_{\\text{rms}}\\sqrt{2} - 2V_F', valueDisplay:`${vpo.toPrecision(4)} V` },
    { label:'Average (DC) output, no reservoir cap', formulaLatex:'V_{\\text{dc}} = \\frac{2V_{p,\\text{out}}}{\\pi}', valueDisplay:`${vdc.toPrecision(4)} V` },
    { label:'Reservoir ripple (peak-to-peak)', formulaLatex:'\\Delta V_{\\text{pp}} \\approx \\frac{I_{\\text{load}}}{2 f C}', valueDisplay:`${ripple.toPrecision(4)} Vpp at ${2*p.lineFreqHz} Hz` },
  ], peakVoltageV:vp, outputPeakV:vpo, dcVoltageV:vdc, rippleVpp:ripple, dcApproxWithRippleV:vpo - ripple/2, pivV:vp - p.diodeDropV, rippleFreqHz:2*p.lineFreqHz };
}

// 5. Zener shunt regulator
export interface ZenerResult extends DiodeCalcBaseResult {
  seriesResistorOhms: number; exactSeriesResistorOhms: number; totalCurrentMa: number; zenerPowerAtDesignMw: number; worstCaseZenerCurrentMa: number; worstCaseZenerPowerMw: number; resistorPowerW: number; inputVoltageMaxV: number; zenerPowerRatingW: number;
}
export function calculateZenerRegulator(p: { inputVoltageV: number; zenerVoltageV: number; loadCurrentMa: number; designZenerCurrentMa: number; zenerPowerRatingW?: number; inputVoltageMaxV?: number }): ZenerResult {
  const ratingW = p.zenerPowerRatingW ?? 1;
  const vinMax = Math.max(p.inputVoltageV, p.inputVoltageMaxV ?? p.inputVoltageV);
  const warnings: string[] = []; const assumptions = ['Ideal Zener holding Vz constant above its knee current; load current is the maximum load current.','Worst-case Zener current occurs at maximum input voltage (Vin(max) input; defaults to the stated Vin) with the load disconnected. Rs is snapped DOWN to the nearest E24 value at or below the exact value (so the design Zener current is preserved or slightly increased, never starved) and every current below is recomputed from the snapped resistor; the resulting higher worst-case power is re-checked against the entered part rating.'];
  const limitations = ['Real Zener voltage shifts with current (dynamic impedance Zz) and temperature; check the datasheet test current, e.g. 1N4733A Vz = 5.1 V at Izt = 49 mA, 1 W max.'];
  const empty = { seriesResistorOhms:0, exactSeriesResistorOhms:0, totalCurrentMa:0, zenerPowerAtDesignMw:0, worstCaseZenerCurrentMa:0, worstCaseZenerPowerMw:0, resistorPowerW:0, inputVoltageMaxV:vinMax, zenerPowerRatingW:ratingW };
  if (!pos(p.inputVoltageV) || !pos(p.zenerVoltageV) || !nonNeg(p.loadCurrentMa) || !pos(p.designZenerCurrentMa) || !pos(ratingW) || !pos(vinMax)) return { valid:false, error:'Vin and Vz must be > 0, load current ≥ 0, design Zener current > 0, and the Zener power rating / Vin(max) must be > 0.', warnings, assumptions, limitations, steps:[], ...empty };
  if (p.inputVoltageV <= p.zenerVoltageV) return { valid:false, error:'Input voltage must exceed Vz, otherwise the Zener never breaks down and cannot regulate.', warnings, assumptions, limitations, steps:[], ...empty };
  const head = p.inputVoltageV - p.zenerVoltageV; const itotDesignMa = p.loadCurrentMa + p.designZenerCurrentMa;
  const rsExact = head / (itotDesignMa/1e3);
  const rs = e24AtOrBelow(rsExact);
  const itotMa = head/rs*1e3; const izDesignSnappedMa = itotMa - p.loadCurrentMa;
  const headMax = vinMax - p.zenerVoltageV; const izWorstMa = headMax/rs*1e3;
  const pzDesign = p.zenerVoltageV * izDesignSnappedMa; const pzWorst = p.zenerVoltageV * izWorstMa; const pRs = headMax*headMax/rs;
  if (pzWorst > ratingW*1000) warnings.push(`Worst-case Zener dissipation ${(pzWorst/1e3).toFixed(2)} W exceeds the entered part rating of ${ratingW} W — choose a higher-power Zener or larger Rs with a regulator IC instead.`);
  if (rs !== rsExact) warnings.push(`Rs snapped DOWN from the exact ${rsExact.toPrecision(4)} Ω to the E24 value ${rs.toPrecision(4)} Ω (the same substitution Project 3 makes); all currents and powers shown are recomputed from ${rs.toPrecision(4)} Ω, so the design-point Zener current is ${izDesignSnappedMa.toPrecision(4)} mA and the load-off worst case is ${izWorstMa.toPrecision(4)} mA / ${pzWorst.toPrecision(4)} mW.`);
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Series resistor (exact → E24 at-or-below)', formulaLatex:'R_S = \\frac{V_{\\text{in}} - V_Z}{I_L + I_Z}', valueDisplay:`${rsExact.toPrecision(4)} Ω → E24 ${rs.toPrecision(4)} Ω (currents below recomputed from the snapped value)` },
    { label:'Worst-case Zener current (load removed, at Vin(max))', formulaLatex:'I_{Z,\\max} = \\frac{V_{\\text{in,max}} - V_Z}{R_{S,E24}}', valueDisplay:`${izWorstMa.toPrecision(4)} mA at Vin(max) = ${vinMax} V` },
    { label:'Worst-case Zener power', formulaLatex:'P_{Z,\\max} = V_Z I_{Z,\\max}', valueDisplay:`${pzWorst.toPrecision(4)} mW (entered part rating ${ratingW} W)` },
  ], seriesResistorOhms:rs, exactSeriesResistorOhms:rsExact, totalCurrentMa:itotMa, zenerPowerAtDesignMw:pzDesign, worstCaseZenerCurrentMa:izWorstMa, worstCaseZenerPowerMw:pzWorst, resistorPowerW:pRs, inputVoltageMaxV:vinMax, zenerPowerRatingW:ratingW };
}
function e24AtOrBelow(ohms: number): number {
  if (!pos(ohms)) return 0;
  const decade = Math.pow(10, Math.floor(Math.log10(ohms)));
  const norm = ohms / decade;
  let best = 9.1;
  for (const v of E24) { if (v <= norm + 1e-9) best = v; }
  return norm < 1 ? (9.1 * decade) / 10 : best * decade;
}

// 6. Diode thermal dissipation
export interface DiodeThermalResult extends DiodeCalcBaseResult {
  dissipatedPowerW: number; junctionTempC: number; marginToMaxC: number; status: string;
}
export function calculateDiodeThermal(p: { forwardVoltageV: number; averageForwardCurrentA: number; ambientTempC: number; thermalResistanceCPerW: number; maxJunctionTempC: number }): DiodeThermalResult {
  const warnings: string[] = []; const assumptions = ['Steady-state conduction loss Pd = Vf * IF(avg); switching/recovery losses are excluded (add them separately for fast diodes at high frequency).','RthJA is the datasheet junction-to-ambient value for the stated mounting.'];
  const limitations = ['Vf itself falls ~2 mV/°C, which slightly reduces Pd at high Tj for constant-current loads but increases current in voltage-fed circuits (thermal runaway risk in parallel diodes).'];
  if (!pos(p.forwardVoltageV) || !nonNeg(p.averageForwardCurrentA) || !Number.isFinite(p.ambientTempC) || !pos(p.thermalResistanceCPerW) || !pos(p.maxJunctionTempC)) return { valid:false, error:'Vf, RthJA and Tj(max) must be > 0; current ≥ 0; ambient finite.', warnings, assumptions, limitations, steps:[], dissipatedPowerW:0, junctionTempC:0, marginToMaxC:0, status:'' };
  const pd = p.forwardVoltageV * p.averageForwardCurrentA; const tj = p.ambientTempC + pd * p.thermalResistanceCPerW; const margin = p.maxJunctionTempC - tj;
  const status = margin < 0 ? 'OVERHEATED (Tj exceeds maximum)' : margin < 25 ? 'HOT (less than 25 °C margin)' : 'SAFE (≥25 °C margin)';
  if (margin < 0) warnings.push(`Junction temperature ${tj.toFixed(1)} °C exceeds the ${p.maxJunctionTempC} °C maximum — heatsink, derate, or choose a larger package.`);
  return { valid:true, warnings, assumptions, limitations, steps:[
    { label:'Conduction dissipation', formulaLatex:'P_D = V_F \\cdot I_{F(\\text{avg})}', valueDisplay:`${pd.toPrecision(4)} W` },
    { label:'Junction temperature', formulaLatex:'T_J = T_A + P_D R_{\\theta JA}', valueDisplay:`${tj.toPrecision(4)} °C (${status})` },
  ], dissipatedPowerW:pd, junctionTempC:tj, marginToMaxC:margin, status };
}
