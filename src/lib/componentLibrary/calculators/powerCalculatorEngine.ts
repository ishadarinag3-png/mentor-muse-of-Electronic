/**
 * POWER MANAGEMENT ENGINEERING CALCULATOR ENGINE (CHAPTER 9 — 5 INTERACTIVE CALCULATORS)
 * Pure, deterministic, range-validated functions mirroring the op-amp engine style.
 *  1. LM317 output voltage + resistor selection for a target output
 *  2. Linear regulator dissipation, efficiency ceiling and junction temperature (heatsink check)
 *  3. Buck converter duty cycle, inductor ripple and conduction-loss estimate
 *  4. LDO headroom / dropout check with worst-case dissipation
 *  5. Battery runtime from regulator efficiency
 *
 * FACTS DISCIPLINE: every figure the engines use is either entered by the user
 * from the exact part's datasheet or is the LM317 reference voltage
 * VREF = 1.25 V (OUT–ADJ, datasheet-anchored for the LM317 family). Ideal
 * switching relations (D = Vout/Vin) are labelled ideal; loss estimates are
 * conduction-only and are reported as upper bounds on efficiency, never as
 * measured efficiency.
 */
export interface PwrCalcStep { label: string; formulaLatex: string; valueDisplay: string; }
export interface PwrCalcBaseResult {
  valid: boolean; error?: string; warnings: string[]; assumptions: string[]; limitations: string[]; steps: PwrCalcStep[];
}
function pos(n: number): boolean { return Number.isFinite(n) && n > 0; }
function nonNeg(n: number): boolean { return Number.isFinite(n) && n >= 0; }

export const LM317_VREF_V = 1.25;

// 1. LM317 output + resistor selection
export interface Lm317Result extends PwrCalcBaseResult {
  outputV: number; dividerCurrentMa: number; suggestedR2Ohms: number; suggestedOutputV: number;
}
export function calculateLm317Output(p: {
  r1Ohms: number; r2Ohms: number; iAdjUa: number; targetOutputV: number;
}): Lm317Result {
  const warnings: string[] = [];
  const assumptions = [
    'LM317 regulation law: the device holds VREF = 1.25 V between OUT and ADJ, so Vout = VREF x (1 + R2/R1) + IADJ x R2. R1 sits between OUT and ADJ; R2 between ADJ and ground. IADJ is entered in microamps (50 µA class typical for LM317 — the exact part datasheet governs; it is small but NOT zero, and it grows in relative importance as R2 grows).',
    'The divider current through R1 is VREF/R1. The LM317 needs a minimum load current (mA class, datasheet governs) to stay in regulation; with R1 = 240 Ω the divider alone draws 5.21 mA, which is the classic reason 240 Ω (or lower) is the standard R1 choice.',
  ];
  const limitations = [
    'This is the DC set-point only: dropout (the LM317 needs roughly 3 V class of IN–OUT headroom at full current — datasheet governs), ripple rejection, line/load regulation and thermal limits are audited by Calculators 2 and 4 and Lesson 5.',
    'Resistor tolerance lands directly on Vout: 1% resistors give roughly ±1–2% class set-point spread before the VREF tolerance itself is counted.',
  ];
  const bad: Lm317Result = { valid: false, error: '', warnings, assumptions, limitations, steps: [], outputV: 0, dividerCurrentMa: 0, suggestedR2Ohms: 0, suggestedOutputV: 0 };
  if (!pos(p.r1Ohms) || !nonNeg(p.r2Ohms) || !nonNeg(p.iAdjUa) || !pos(p.targetOutputV) || p.targetOutputV <= LM317_VREF_V) {
    return { ...bad, error: 'R1 must be > 0; R2 and IADJ must be >= 0; the target output must be greater than VREF (1.25 V) — an LM317 cannot regulate below its own reference.' };
  }
  const iAdjA = p.iAdjUa * 1e-6;
  const outputV = LM317_VREF_V * (1 + p.r2Ohms / p.r1Ohms) + iAdjA * p.r2Ohms;
  const dividerCurrentMa = (LM317_VREF_V / p.r1Ohms) * 1000;
  // Exact inversion: Vtarget = VREF + R2 x (VREF/R1 + IADJ)  =>  R2 = (Vtarget - VREF) / (VREF/R1 + IADJ)
  const suggestedR2Ohms = (p.targetOutputV - LM317_VREF_V) / (LM317_VREF_V / p.r1Ohms + iAdjA);
  const suggestedOutputV = LM317_VREF_V * (1 + suggestedR2Ohms / p.r1Ohms) + iAdjA * suggestedR2Ohms;
  if (dividerCurrentMa < 3) warnings.push(`Divider current is only ${dividerCurrentMa.toFixed(2)} mA: check the exact part's minimum load current — below it the output rises out of regulation at light load. Lower R1 (and R2 in proportion) to raise the divider current.`);
  if (p.r2Ohms > 10000) warnings.push('R2 above 10 kΩ makes the IADJ x R2 term and noise pickup significant; the classic design keeps R1 at 120–240 Ω and scales R2 from there.');
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Output voltage from the fitted divider', formulaLatex: 'V_{out} = V_{REF}\\left(1 + \\frac{R_2}{R_1}\\right) + I_{ADJ} R_2', valueDisplay: `${outputV.toPrecision(5)} V` },
      { label: 'Divider (minimum-load) current through R1', formulaLatex: 'I_{R1} = \\frac{V_{REF}}{R_1}', valueDisplay: `${dividerCurrentMa.toPrecision(4)} mA` },
      { label: 'R2 that hits the target exactly (same R1 and IADJ)', formulaLatex: 'R_2 = \\frac{V_{target} - V_{REF}}{V_{REF}/R_1 + I_{ADJ}}', valueDisplay: `${suggestedR2Ohms.toPrecision(5)} Ω → Vout ${suggestedOutputV.toPrecision(5)} V (fit the nearest E24/E96 value and re-check)` },
    ],
    outputV, dividerCurrentMa, suggestedR2Ohms, suggestedOutputV,
  };
}

// 2. Linear regulator dissipation / efficiency / thermal
export interface LinearThermalResult extends PwrCalcBaseResult {
  dissipationW: number; efficiencyPercent: number; tjNoHeatsinkC: number; tjWithHeatsinkC: number;
  heatsinkRequired: boolean; noHeatsinkOk: boolean;
}
export function calculateLinearThermal(p: {
  vinV: number; voutV: number; ioutA: number; iqMa: number; ambientC: number;
  rThetaJaCW: number; rThetaJcCW: number; rThetaSinkCW: number; tjMaxC: number;
}): LinearThermalResult {
  const warnings: string[] = [];
  const assumptions = [
    'A linear regulator burns the dropped voltage as heat: P = (Vin − Vout) x Iout + Vin x Iq. The ground-pin/quiescent current term is small next to the load term at amp-class loads but dominates the battery drain at light load (Lesson 5).',
    'Efficiency of a linear stage is η = (Vout x Iout) / (Vin x (Iout + Iq)), which can never exceed the ceiling Vout/Vin — that ceiling is reached only as Iq → 0. Dropping 12 V to 5 V therefore caps efficiency at 41.7% before any other loss exists.',
    'Junction temperature follows the thermal-resistance chain: Tj = Ta + P x Rθ. Without a heatsink Rθ is the package RθJA (board-dependent — datasheet test-board figure); with a heatsink it is RθJC + RθCS+SA (junction-to-case plus interface and sink-to-ambient, entered here as one sink figure).',
  ];
  const limitations = [
    'RθJA is not a constant of nature: copper area, airflow and neighbouring heat sources move it substantially. Treat a Tj within ~25 °C of the limit as a fail and design with margin.',
    'Thermal shutdown (Lesson 7) protects the die by cycling the output — it is a survival mechanism, not a design operating point.',
  ];
  const bad: LinearThermalResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], dissipationW: 0, efficiencyPercent: 0, tjNoHeatsinkC: 0, tjWithHeatsinkC: 0, heatsinkRequired: false, noHeatsinkOk: false };
  if (!pos(p.vinV) || !pos(p.voutV) || p.voutV >= p.vinV || !nonNeg(p.ioutA) || !nonNeg(p.iqMa) || !Number.isFinite(p.ambientC) || !pos(p.rThetaJaCW) || !pos(p.rThetaJcCW) || !pos(p.rThetaSinkCW) || !pos(p.tjMaxC)) {
    return { ...bad, error: 'Vin must exceed Vout (a linear regulator cannot boost); currents must be >= 0; all thermal resistances and Tj(max) must be > 0.' };
  }
  const iqA = p.iqMa * 1e-3;
  const dissipationW = (p.vinV - p.voutV) * p.ioutA + p.vinV * iqA;
  const efficiencyPercent = p.ioutA > 0 ? ((p.voutV * p.ioutA) / (p.vinV * (p.ioutA + iqA))) * 100 : 0;
  const tjNoHeatsinkC = p.ambientC + dissipationW * p.rThetaJaCW;
  const tjWithHeatsinkC = p.ambientC + dissipationW * (p.rThetaJcCW + p.rThetaSinkCW);
  const noHeatsinkOk = tjNoHeatsinkC <= p.tjMaxC;
  const heatsinkRequired = !noHeatsinkOk;
  if (heatsinkRequired && tjWithHeatsinkC <= p.tjMaxC) warnings.push(`Without a heatsink Tj would reach ${tjNoHeatsinkC.toFixed(1)} °C — beyond the ${p.tjMaxC} °C limit: a heatsink is REQUIRED, and with the entered sink chain Tj = ${tjWithHeatsinkC.toFixed(1)} °C passes.`);
  if (tjWithHeatsinkC > p.tjMaxC) warnings.push(`Even with the entered heatsink chain Tj = ${tjWithHeatsinkC.toFixed(1)} °C exceeds ${p.tjMaxC} °C: this operating point is not viable as a linear design — lower the drop (pre-regulate), lower the current, use a bigger sink, or switch to a buck converter (Calculator 3).`);
  if (efficiencyPercent > 0 && efficiencyPercent < 50) warnings.push(`Efficiency is ${efficiencyPercent.toFixed(1)}% (ceiling Vout/Vin = ${((p.voutV / p.vinV) * 100).toFixed(1)}%): more than half the input power becomes heat. This is the linear trade — quiet and simple, never efficient across a large drop.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Regulator dissipation', formulaLatex: 'P_D = (V_{in} - V_{out}) I_{out} + V_{in} I_Q', valueDisplay: `${dissipationW.toPrecision(4)} W` },
      { label: 'Efficiency (ceiling Vout/Vin)', formulaLatex: '\\eta = \\frac{V_{out} I_{out}}{V_{in} (I_{out} + I_Q)}', valueDisplay: `${efficiencyPercent.toPrecision(4)} % (ceiling ${((p.voutV / p.vinV) * 100).toPrecision(4)} %)` },
      { label: 'Junction temperature, no heatsink', formulaLatex: 'T_j = T_a + P_D R_{\\theta JA}', valueDisplay: `${tjNoHeatsinkC.toPrecision(5)} °C — ${noHeatsinkOk ? 'within limit' : 'OVER LIMIT'}` },
      { label: 'Junction temperature, with heatsink chain', formulaLatex: 'T_j = T_a + P_D (R_{\\theta JC} + R_{\\theta sink})', valueDisplay: `${tjWithHeatsinkC.toPrecision(5)} °C — ${tjWithHeatsinkC <= p.tjMaxC ? 'within limit' : 'OVER LIMIT'}` },
    ],
    dissipationW, efficiencyPercent, tjNoHeatsinkC, tjWithHeatsinkC, heatsinkRequired, noHeatsinkOk,
  };
}

// 3. Buck duty cycle + ripple + conduction-loss estimate
export interface BuckResult extends PwrCalcBaseResult {
  dutyCycle: number; rippleCurrentA: number; peakCurrentA: number; valleyCurrentA: number;
  hsConductionW: number; lsConductionW: number; totalConductionW: number; efficiencyUpperBoundPercent: number; ccm: boolean;
}
export function calculateBuckDutyLoss(p: {
  vinV: number; voutV: number; ioutA: number; inductanceUh: number; frequencyKhz: number;
  rdsHighSideMohm: number; rdsLowSideMohm: number;
}): BuckResult {
  const warnings: string[] = [];
  const assumptions = [
    'Ideal buck in continuous conduction (CCM): the switch node averages to Vout, so D ≈ Vout/Vin. Real converters need a slightly larger D to cover conduction drops — the datasheet/control-loop compensates automatically; D here is the ideal design starting point.',
    'Inductor ripple from volt-second balance: during the on-time the inductor sees (Vin − Vout) for D/f seconds, so ΔIL = (Vin − Vout) x D / (L x f). The average inductor current equals Iout in a buck.',
    'Conduction loss estimate only: the high-side switch conducts Iout for fraction D and the low-side switch (synchronous rectifier) for (1 − D), each dissipating I² x RDS(on) while on. Switching loss, gate-drive loss, inductor DCR/core loss and controller consumption are NOT included — the efficiency figure is therefore an UPPER BOUND.',
  ];
  const limitations = [
    'If the valley current reaches zero the converter enters discontinuous conduction (DCM) at light load and D ≈ Vout/Vin no longer holds exactly; many controllers switch to pulse-skipping there (audible noise and ripple change character).',
    'RDS(on) rises with temperature (roughly +50–100% class from 25 °C to hot — exact curve in the MOSFET datasheet): re-run with hot RDS(on) for a worst-case budget.',
  ];
  const bad: BuckResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], dutyCycle: 0, rippleCurrentA: 0, peakCurrentA: 0, valleyCurrentA: 0, hsConductionW: 0, lsConductionW: 0, totalConductionW: 0, efficiencyUpperBoundPercent: 0, ccm: false };
  if (!pos(p.vinV) || !pos(p.voutV) || p.voutV >= p.vinV || !pos(p.ioutA) || !pos(p.inductanceUh) || !pos(p.frequencyKhz) || !nonNeg(p.rdsHighSideMohm) || !nonNeg(p.rdsLowSideMohm)) {
    return { ...bad, error: 'A buck needs Vin > Vout; Vin, Vout, Iout, L and f must be > 0; RDS(on) values must be >= 0.' };
  }
  const dutyCycle = p.voutV / p.vinV;
  const lH = p.inductanceUh * 1e-6;
  const fHz = p.frequencyKhz * 1e3;
  const rippleCurrentA = ((p.vinV - p.voutV) * dutyCycle) / (lH * fHz);
  const peakCurrentA = p.ioutA + rippleCurrentA / 2;
  const valleyCurrentA = p.ioutA - rippleCurrentA / 2;
  const ccm = valleyCurrentA > 0;
  const hsConductionW = p.ioutA * p.ioutA * (p.rdsHighSideMohm * 1e-3) * dutyCycle;
  const lsConductionW = p.ioutA * p.ioutA * (p.rdsLowSideMohm * 1e-3) * (1 - dutyCycle);
  const totalConductionW = hsConductionW + lsConductionW;
  const poutW = p.voutV * p.ioutA;
  const efficiencyUpperBoundPercent = (poutW / (poutW + totalConductionW)) * 100;
  if (!ccm) warnings.push(`Valley current is ${valleyCurrentA.toFixed(3)} A (≤ 0): at this load the inductor current would hit zero — DCM territory. The duty and loss figures are the CCM design point; expect different behaviour at this exact load.`);
  if (rippleCurrentA > 0.4 * p.ioutA) warnings.push(`Ripple ΔIL = ${rippleCurrentA.toFixed(3)} A is above the common 20–40%-of-Iout design band: peak current, core loss and output ripple all grow. Raise L or f to bring it into band.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Ideal duty cycle (CCM)', formulaLatex: 'D \\approx \\frac{V_{out}}{V_{in}}', valueDisplay: `${dutyCycle.toPrecision(4)} (${(dutyCycle * 100).toPrecision(4)} %)` },
      { label: 'Inductor ripple current', formulaLatex: '\\Delta I_L = \\frac{(V_{in} - V_{out}) D}{L f_{SW}}', valueDisplay: `${rippleCurrentA.toPrecision(4)} A` },
      { label: 'Peak / valley inductor current', formulaLatex: 'I_{pk} = I_{out} + \\frac{\\Delta I_L}{2}, \\quad I_{valley} = I_{out} - \\frac{\\Delta I_L}{2}', valueDisplay: `${peakCurrentA.toPrecision(4)} A / ${valleyCurrentA.toPrecision(4)} A — ${ccm ? 'CCM' : 'DCM boundary crossed'}` },
      { label: 'Conduction loss (HS + LS)', formulaLatex: 'P_{cond} = I_{out}^2 R_{DS,HS} D + I_{out}^2 R_{DS,LS} (1 - D)', valueDisplay: `${hsConductionW.toPrecision(4)} W + ${lsConductionW.toPrecision(4)} W = ${totalConductionW.toPrecision(4)} W` },
      { label: 'Efficiency UPPER BOUND (conduction loss only)', formulaLatex: '\\eta_{max} \\approx \\frac{P_{out}}{P_{out} + P_{cond}}', valueDisplay: `${efficiencyUpperBoundPercent.toPrecision(4)} % — real efficiency is lower (switching, drive, magnetics losses excluded)` },
    ],
    dutyCycle, rippleCurrentA, peakCurrentA, valleyCurrentA, hsConductionW, lsConductionW, totalConductionW, efficiencyUpperBoundPercent, ccm,
  };
}

// 4. LDO headroom / dropout check
export interface LdoHeadroomResult extends PwrCalcBaseResult {
  headroomV: number; dropoutMarginV: number; dropoutOk: boolean; worstCaseDissipationW: number;
  efficiencyAtVinMinPercent: number; efficiencyAtVinMaxPercent: number;
}
export function calculateLdoHeadroom(p: {
  vinMinV: number; vinMaxV: number; voutV: number; ioutA: number; dropoutV: number; iqMa: number;
}): LdoHeadroomResult {
  const warnings: string[] = [];
  const assumptions = [
    'An LDO stays in regulation only while Vin − Vout ≥ VDO at the actual load current and temperature. The dropout figure must be the value at YOUR current and worst-case temperature from the datasheet curves — dropout rises with current and (for bipolar pass devices) with cold; a headline typical at light load is not a design figure.',
    'Worst-case dissipation is priced at Vin(max): P = (Vin,max − Vout) x Iout + Vin,max x Iq, and must still pass the thermal audit of Calculator 2.',
  ];
  const limitations = [
    'Headroom margin also buys ripple rejection: PSRR collapses as the pass device approaches dropout, so a design that barely clears dropout on DC may still fail on ripple (Lesson 5). Keep margin for both.',
    'Input transients and source tolerance belong in Vin(min)/Vin(max) — enter the true extremes at the regulator pins, not the nominal supply value.',
  ];
  const bad: LdoHeadroomResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], headroomV: 0, dropoutMarginV: 0, dropoutOk: false, worstCaseDissipationW: 0, efficiencyAtVinMinPercent: 0, efficiencyAtVinMaxPercent: 0 };
  if (!pos(p.vinMinV) || !pos(p.vinMaxV) || p.vinMaxV < p.vinMinV || !pos(p.voutV) || !nonNeg(p.ioutA) || !pos(p.dropoutV) || !nonNeg(p.iqMa)) {
    return { ...bad, error: 'Vin(max) must be >= Vin(min) > 0; Vout > 0; dropout must be > 0; currents must be >= 0.' };
  }
  // REM-007 domain check: an LDO can only step DOWN. With Vout at or above Vin(min)
  // there is no headroom to regulate with, and the arithmetic below would return
  // physically impossible results marked valid (the audit reproduced efficiency
  // 166.5% and dissipation −1.997 W for Vin 3 V → Vout 5 V). The sibling linear
  // calculator (Calculator 2) has always rejected this domain; this one now does too.
  if (p.voutV >= p.vinMinV) {
    return { ...bad, error: 'Vout must be below Vin(min): an LDO can only step DOWN — it cannot boost, and it cannot regulate an output at or above its lowest input voltage. Past that boundary the efficiency would exceed 100% and the dissipation would go negative, which are physically impossible. Raise Vin(min) or lower Vout.' };
  }
  const iqA = p.iqMa * 1e-3;
  const headroomV = p.vinMinV - p.voutV;
  const dropoutMarginV = headroomV - p.dropoutV;
  const dropoutOk = dropoutMarginV >= 0;
  const worstCaseDissipationW = (p.vinMaxV - p.voutV) * p.ioutA + p.vinMaxV * iqA;
  const effAt = (vin: number) => (p.ioutA > 0 ? ((p.voutV * p.ioutA) / (vin * (p.ioutA + iqA))) * 100 : 0);
  const efficiencyAtVinMinPercent = effAt(p.vinMinV);
  const efficiencyAtVinMaxPercent = effAt(p.vinMaxV);
  // REM-007 backstop: with Vout < Vin(min) <= Vin(max) and Iq >= 0, efficiency is
  // bounded by Vout/Vin < 100% and dissipation is a sum of non-negative terms, so
  // this can never fire — if a future change broke that structure, refuse the
  // result rather than present impossible physics as valid.
  if (!(worstCaseDissipationW >= 0) || efficiencyAtVinMinPercent > 100 || efficiencyAtVinMaxPercent > 100) {
    return { ...bad, error: 'Internal check failed: the computed efficiency/dissipation left the physically possible range for an LDO (efficiency <= 100%, dissipation >= 0). Please report this input set.' };
  }
  if (!dropoutOk) warnings.push(`Headroom ${headroomV.toFixed(3)} V is BELOW the entered dropout ${p.dropoutV.toFixed(3)} V: at Vin(min) the regulator drops out and Vout follows Vin down (minus the drop). Raise Vin(min), lower Vout, or choose a lower-dropout part.`);
  else if (dropoutMarginV < 0.3) warnings.push(`Dropout margin is only ${dropoutMarginV.toFixed(3)} V: regulation holds on DC, but PSRR near dropout is poor and tolerance/temperature corners may eat the margin. Prefer ≥ 0.3–0.5 V class margin where the source allows it.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Headroom at Vin(min)', formulaLatex: 'V_{headroom} = V_{in,min} - V_{out}', valueDisplay: `${headroomV.toPrecision(4)} V` },
      { label: 'Dropout margin', formulaLatex: 'V_{margin} = V_{headroom} - V_{DO}', valueDisplay: `${dropoutMarginV.toPrecision(4)} V — ${dropoutOk ? 'IN REGULATION at Vin(min)' : 'DROPOUT at Vin(min)'}` },
      { label: 'Worst-case dissipation at Vin(max)', formulaLatex: 'P_{D,max} = (V_{in,max} - V_{out}) I_{out} + V_{in,max} I_Q', valueDisplay: `${worstCaseDissipationW.toPrecision(4)} W — audit it in Calculator 2` },
      { label: 'Efficiency at the input extremes', formulaLatex: '\\eta = \\frac{V_{out} I_{out}}{V_{in} (I_{out} + I_Q)}', valueDisplay: `${efficiencyAtVinMinPercent.toPrecision(4)} % at Vin(min) · ${efficiencyAtVinMaxPercent.toPrecision(4)} % at Vin(max)` },
    ],
    headroomV, dropoutMarginV, dropoutOk, worstCaseDissipationW, efficiencyAtVinMinPercent, efficiencyAtVinMaxPercent,
  };
}

// 5. Battery runtime from regulator efficiency
export interface BatteryRuntimeResult extends PwrCalcBaseResult {
  batteryEnergyWh: number; outputPowerW: number; inputPowerW: number; averageBatteryCurrentA: number; runtimeHours: number;
}
export function calculateBatteryRuntime(p: {
  capacityMah: number; batteryVoltageV: number; voutV: number; loadCurrentMa: number; efficiencyPercent: number;
}): BatteryRuntimeResult {
  const warnings: string[] = [];
  const assumptions = [
    'Battery energy = capacity x nominal voltage (Wh = mAh x V / 1000). The load draws Pout = Vout x Iload at the regulated output; the battery must supply Pin = Pout / η, so runtime = Energy x η / Pout — efficiency is a direct multiplier on runtime, which is why switching regulators dominate battery design.',
    'Nominal battery voltage is used throughout; a real discharge curve (voltage falling as charge depletes) and the converter’s behaviour across that range are second-order corrections (Lesson 8 selection run).',
  ];
  const limitations = [
    'Usable capacity is less than nameplate: depth-of-discharge limits, temperature, age and the discharge rate itself (Peukert-type effects in lead-acid; smaller in lithium) all reduce it. Treat the answer as an upper estimate and derate for service.',
    'Quiescent current of the regulator and any always-on loads drain the battery even at zero load — at very light loads Iq, not efficiency at full load, sets the runtime (Lesson 5).',
  ];
  const bad: BatteryRuntimeResult = { valid: false, error: '', warnings, assumptions, limitations, steps: [], batteryEnergyWh: 0, outputPowerW: 0, inputPowerW: 0, averageBatteryCurrentA: 0, runtimeHours: 0 };
  if (!pos(p.capacityMah) || !pos(p.batteryVoltageV) || !pos(p.voutV) || !pos(p.loadCurrentMa) || !pos(p.efficiencyPercent) || p.efficiencyPercent > 100) {
    return { ...bad, error: 'Capacity, battery voltage, Vout and load current must be > 0; efficiency must be in (0, 100] percent.' };
  }
  const batteryEnergyWh = (p.capacityMah * p.batteryVoltageV) / 1000;
  const outputPowerW = p.voutV * (p.loadCurrentMa / 1000);
  const eta = p.efficiencyPercent / 100;
  const inputPowerW = outputPowerW / eta;
  const averageBatteryCurrentA = inputPowerW / p.batteryVoltageV;
  const runtimeHours = batteryEnergyWh / inputPowerW;
  if (p.efficiencyPercent < 60) warnings.push(`At ${p.efficiencyPercent}% efficiency, ${(100 - p.efficiencyPercent).toFixed(0)}% of the battery's energy becomes heat in the regulator. Compare a switching option in Calculator 3 before accepting this runtime.`);
  return {
    valid: true, warnings, assumptions, limitations,
    steps: [
      { label: 'Battery energy', formulaLatex: 'E = \\frac{C_{mAh} \\times V_{bat}}{1000}', valueDisplay: `${batteryEnergyWh.toPrecision(4)} Wh` },
      { label: 'Load power at the regulated output', formulaLatex: 'P_{out} = V_{out} I_{load}', valueDisplay: `${outputPowerW.toPrecision(4)} W` },
      { label: 'Power drawn from the battery', formulaLatex: 'P_{in} = \\frac{P_{out}}{\\eta}', valueDisplay: `${inputPowerW.toPrecision(4)} W (average battery current ${averageBatteryCurrentA.toPrecision(4)} A)` },
      { label: 'Runtime', formulaLatex: 't = \\frac{E}{P_{in}} = \\frac{E \\, \\eta}{P_{out}}', valueDisplay: `${runtimeHours.toPrecision(4)} h` },
    ],
    batteryEnergyWh, outputPowerW, inputPowerW, averageBatteryCurrentA, runtimeHours,
  };
}
