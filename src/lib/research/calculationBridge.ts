// src/lib/research/calculationBridge.ts
import { DatasheetRecord, CalculatedEngineeringValue } from './types';
import { formatEngineeringSI } from '../workbench/units/unitEngine';

export interface CalculationInputParams {
  currentA?: number;
  voltageV?: number;
  ambientTempC?: number;
  dutyCycle?: number;
  frequencyHz?: number;
  heatsinkRth?: number;
}

export function calculateComponentOperatingMetrics(
  datasheet: DatasheetRecord,
  inputs: CalculationInputParams = {}
): CalculatedEngineeringValue[] {
  const calculatedValues: CalculatedEngineeringValue[] = [];
  const ambientTempC = inputs.ambientTempC ?? 25;

  // 1. MOSFET Conduction Loss & Thermal Rise
  if (datasheet.description.toLowerCase().includes('mosfet') || datasheet.partNumber.startsWith('IRF') || datasheet.partNumber.startsWith('IRL')) {
    const rdsOnChar = datasheet.electricalCharacteristics.find(e => e.symbol.includes('R_DS(on)'));
    let rdsOnOhms = 0.02; // default fallback if unstated
    let rdsOnUnit = 'mΩ';
    let rdsOnSource = 'DATASHEET (Typical / Max)';

    if (rdsOnChar) {
      const val = typeof rdsOnChar.typ === 'number' ? rdsOnChar.typ : (typeof rdsOnChar.max === 'number' ? rdsOnChar.max : 20);
      rdsOnOhms = rdsOnChar.unit === 'mΩ' ? val / 1000 : val;
      rdsOnUnit = rdsOnChar.unit;
    }

    const currentA = inputs.currentA ?? 5.0; // default to 5A test case
    const pLossW = Math.pow(currentA, 2) * rdsOnOhms;

    // Thermal Resistance
    const rthJaChar = datasheet.thermalCharacteristics.find(t => t.symbol.includes('R_θJA') || t.symbol.includes('RthJA'));
    const rthJa = rthJaChar?.max ?? rthJaChar?.typ ?? 62.0; // °C/W

    const deltaTempC = pLossW * rthJa;
    const estJunctionTempC = ambientTempC + deltaTempC;

    // Max limits check
    const vdsMaxEntry = datasheet.absoluteMaximumRatings.find(r => r.symbol.includes('V_DS'));
    const idMaxEntry = datasheet.absoluteMaximumRatings.find(r => r.symbol.includes('I_D'));
    const tjMaxEntry = datasheet.absoluteMaximumRatings.find(r => r.symbol.includes('T_J') || r.symbol.includes('T_j'));

    const vdsMax = vdsMaxEntry?.max ?? 55;
    const idMax = idMaxEntry?.max ?? 49;
    const tjMax = tjMaxEntry?.max ?? 175;

    const safetyWarnings: string[] = [];
    if (currentA > idMax) {
      safetyWarnings.push(`CRITICAL: Operating current (${currentA} A) exceeds Absolute Maximum Rating ID(max) of ${idMax} A! Silicon destruction imminent.`);
    } else if (currentA > idMax * 0.7) {
      safetyWarnings.push(`WARNING: Operating current (${currentA} A) exceeds 70% of continuous ID(max) (${idMax} A). High current derating strongly recommended.`);
    }

    if (estJunctionTempC > tjMax) {
      safetyWarnings.push(`THERMAL RUNAWAY: Estimated junction temperature (${estJunctionTempC.toFixed(1)}°C) exceeds Absolute Maximum TJ(max) of ${tjMax}°C. An external heatsink or forced airflow is required.`);
    } else if (estJunctionTempC > 100) {
      safetyWarnings.push(`ELEVATED TEMPERATURE: Estimated junction temp is ${estJunctionTempC.toFixed(1)}°C. At higher temperatures, RDS(on) increases by ~1.5x to 2.0x, further increasing conduction losses.`);
    }

    calculatedValues.push({
      id: 'MOSFET_CONDUCTION_LOSS',
      name: 'MOSFET Conduction Power Loss',
      formula: 'P_{loss} = I_D^2 \\cdot R_{DS(on)}',
      inputs: {
        'I_D': { value: currentA, unit: 'A', source: inputs.currentA ? 'USER_CIRCUIT' : 'ASSUMPTION' },
        'R_DS(on)': { value: rdsOnOhms, unit: 'Ω', source: 'DATASHEET' }
      },
      result: {
        value: pLossW,
        unit: 'W',
        formatted: formatEngineeringSI(pLossW, 'W')
      },
      assumptions: [
        `Continuous DC drain conduction (100% duty cycle)`,
        `Junction temperature assumed near room temperature 25°C baseline`,
        `Switching gate charge losses excluded (pure conduction)`
      ],
      safetyWarnings,
      derivationSteps: [
        `R_{DS(on)} from datasheet = ${rdsOnChar?.typ ?? rdsOnChar?.max} ${rdsOnUnit} = ${rdsOnOhms} Ω`,
        `Operating current I_D = ${currentA} A`,
        `P = (${currentA} A)^2 \\times (${rdsOnOhms} \\text{ }\\Omega) = ${currentA * currentA} \\times ${rdsOnOhms} = ${pLossW.toFixed(3)} W`
      ]
    });

    calculatedValues.push({
      id: 'MOSFET_TEMPERATURE_RISE',
      name: 'Junction Temperature Rise in Free Air',
      formula: '\\Delta T = P_{loss} \\cdot R_{\\theta JA}, \\quad T_J = T_A + \\Delta T',
      inputs: {
        'P_{loss}': { value: pLossW, unit: 'W', source: 'DATASHEET' },
        'R_{\\theta JA}': { value: rthJa, unit: '°C/W', source: 'DATASHEET' },
        'T_A': { value: ambientTempC, unit: '°C', source: inputs.ambientTempC ? 'USER_CIRCUIT' : 'ASSUMPTION' }
      },
      result: {
        value: estJunctionTempC,
        unit: '°C',
        formatted: `${estJunctionTempC.toFixed(1)} °C`
      },
      assumptions: [
        `Device mounted in still free air without external heatsink (RθJA = ${rthJa} °C/W)`,
        `Ambient temperature TA = ${ambientTempC} °C`
      ],
      safetyWarnings: estJunctionTempC > 125 ? ['Exceeds standard 125°C long-term reliability target.'] : [],
      derivationSteps: [
        `Thermal resistance R_{\\theta JA} = ${rthJa} °C/W`,
        `\\Delta T = ${pLossW.toFixed(3)} W \\times ${rthJa} °C/W = ${deltaTempC.toFixed(1)} °C`,
        `T_J = ${ambientTempC} °C + ${deltaTempC.toFixed(1)} °C = ${estJunctionTempC.toFixed(1)} °C`
      ]
    });
  }

  // 2. Diode Conduction Loss & Safe Margin
  if (datasheet.category === 'DIODE' || datasheet.partNumber.startsWith('1N')) {
    const vfChar = datasheet.electricalCharacteristics.find(e => e.symbol.includes('V_F'));
    const vfVal = typeof vfChar?.typ === 'number' ? vfChar.typ : (typeof vfChar?.max === 'number' ? vfChar.max : 0.7);
    const ifCurrent = inputs.currentA ?? 0.5;

    const pDiode = vfVal * ifCurrent;
    const rthJa = datasheet.thermalCharacteristics.find(t => t.symbol.includes('R_θJA'))?.max ?? 200;
    const deltaT = pDiode * rthJa;
    const tj = ambientTempC + deltaT;

    calculatedValues.push({
      id: 'DIODE_CONDUCTION_LOSS',
      name: 'Diode Forward Conduction Dissipation',
      formula: 'P_D = V_F \\cdot I_F',
      inputs: {
        'V_F': { value: vfVal, unit: 'V', source: 'DATASHEET' },
        'I_F': { value: ifCurrent, unit: 'A', source: inputs.currentA ? 'USER_CIRCUIT' : 'ASSUMPTION' }
      },
      result: {
        value: pDiode,
        unit: 'W',
        formatted: formatEngineeringSI(pDiode, 'W')
      },
      assumptions: [
        `Constant forward voltage drop VF = ${vfVal} V`,
        `Continuous forward current IF = ${ifCurrent} A`
      ],
      safetyWarnings: pDiode > 0.5 ? ['High dissipation for axial diode package. Check lead temperature.'] : [],
      derivationSteps: [
        `Forward voltage drop VF = ${vfVal} V`,
        `Forward current IF = ${ifCurrent} A`,
        `P_D = ${vfVal} V \\times ${ifCurrent} A = ${pDiode.toFixed(3)} W`,
        `Estimated temp rise in free air: \\Delta T = ${pDiode.toFixed(3)} W \\times ${rthJa} °C/W = ${deltaT.toFixed(1)} °C (TJ = ${tj.toFixed(1)} °C)`
      ]
    });
  }

  // 3. Op-Amp Slew Rate & Power Bandwidth
  if (datasheet.description.toLowerCase().includes('operational amplifier') || datasheet.partNumber.startsWith('LM358')) {
    const srChar = datasheet.electricalCharacteristics.find(e => e.symbol === 'SR');
    const srVal = typeof srChar?.typ === 'number' ? srChar.typ : 0.5; // V/µs
    const srVoltsPerSec = srVal * 1e6;
    const vPeak = inputs.voltageV ?? 5.0; // 5V peak output swing

    // Power Bandwidth (Full-Power Bandwidth) = SR / (2 * pi * Vp)
    const fMaxHz = srVoltsPerSec / (2 * Math.PI * vPeak);

    calculatedValues.push({
      id: 'OPAMP_FULL_POWER_BANDWIDTH',
      name: 'Full-Power Bandwidth (Slew-Rate Limited)',
      formula: 'f_{max} = \\frac{SR}{2 \\pi V_p}',
      inputs: {
        'SR': { value: srVal, unit: 'V/µs', source: 'DATASHEET' },
        'V_p': { value: vPeak, unit: 'V', source: inputs.voltageV ? 'USER_CIRCUIT' : 'ASSUMPTION' }
      },
      result: {
        value: fMaxHz,
        unit: 'Hz',
        formatted: formatEngineeringSI(fMaxHz, 'Hz')
      },
      assumptions: [
        `Undistorted sinusoidal output swing of ${vPeak} V peak`,
        `Output stage operating within linear range without clipping into rails`
      ],
      safetyWarnings: fMaxHz < 20000 ? [`Full-power bandwidth is only ${formatEngineeringSI(fMaxHz, 'Hz')}. Audio or high-frequency signals above this frequency will exhibit severe slew-rate distortion (triangle waves).`] : [],
      derivationSteps: [
        `Slew Rate from datasheet: ${srVal} V/µs = ${srVoltsPerSec.toExponential(2)} V/s`,
        `Peak output swing V_p = ${vPeak} V`,
        `f_{max} = \\frac{${srVoltsPerSec.toExponential(2)}}{2 \\times \\pi \\times ${vPeak}} = ${formatEngineeringSI(fMaxHz, 'Hz')}`
      ]
    });
  }

  // 4. BJT Saturation Dissipation
  if (datasheet.category === 'BJT' || datasheet.partNumber.startsWith('2N3904')) {
    const vceSatChar = datasheet.electricalCharacteristics.find(e => e.symbol.includes('V_CE(sat)'));
    const vceSatVal = typeof vceSatChar?.typ === 'number' ? vceSatChar.typ : (typeof vceSatChar?.max === 'number' ? vceSatChar.max : 0.2);
    const icCurrent = inputs.currentA ?? 0.05; // 50mA
    const ibCurrent = icCurrent / 10; // Forced beta = 10
    const vbeSat = 0.75;

    const pBjt = vceSatVal * icCurrent + vbeSat * ibCurrent;

    calculatedValues.push({
      id: 'BJT_SATURATION_LOSS',
      name: 'BJT Saturated Switch Conduction Loss',
      formula: 'P_D = V_{CE(sat)} \\cdot I_C + V_{BE(sat)} \\cdot I_B',
      inputs: {
        'V_{CE(sat)}': { value: vceSatVal, unit: 'V', source: 'DATASHEET' },
        'I_C': { value: icCurrent, unit: 'A', source: inputs.currentA ? 'USER_CIRCUIT' : 'ASSUMPTION' },
        'I_B': { value: ibCurrent, unit: 'A', source: 'ASSUMPTION' }
      },
      result: {
        value: pBjt,
        unit: 'W',
        formatted: formatEngineeringSI(pBjt, 'W')
      },
      assumptions: [
        `Transistor driven into deep saturation with standard forced beta = 10 (IB = IC / 10)`,
        `VCE(sat) = ${vceSatVal} V, VBE(sat) = ${vbeSat} V`
      ],
      safetyWarnings: [],
      derivationSteps: [
        `Collector dissipation: P_C = ${vceSatVal} V \\times ${icCurrent} A = ${(vceSatVal * icCurrent).toFixed(4)} W`,
        `Base dissipation: P_B = ${vbeSat} V \\times ${ibCurrent} A = ${(vbeSat * ibCurrent).toFixed(4)} W`,
        `Total P_D = ${(vceSatVal * icCurrent).toFixed(4)} + ${(vbeSat * ibCurrent).toFixed(4)} = ${formatEngineeringSI(pBjt, 'W')}`
      ]
    });
  }

  return calculatedValues;
}
