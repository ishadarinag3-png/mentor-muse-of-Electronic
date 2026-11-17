import { registry } from '../../calculator/engine';

export function runDeterministicTests() {
  const results: string[] = [];
  
  function assert(condition: boolean, msg: string) {
    if (condition) {
      results.push(`✅ PASS: ${msg}`);
    } else {
      results.push(`❌ FAIL: ${msg}`);
      throw new Error(`Test failed: ${msg}`);
    }
  }

  // 1. Ohm's Law tests
  const ohmsLawV = registry['ohms_law_v'].func({
    'I': { name: 'I', value: 2, unit: 'A' },
    'R': { name: 'R', value: 5, unit: 'ohm' }
  });
  assert(ohmsLawV.record?.result === 10, "Ohm's Law V = I*R: 2A * 5Ω = 10V");

  const ohmsLawI = registry['ohms_law_i'].func({
    'V': { name: 'V', value: 10, unit: 'V' },
    'R': { name: 'R', value: 5, unit: 'ohm' }
  });
  assert(ohmsLawI.record?.result === 2, "Ohm's Law I = V/R: 10V / 5Ω = 2A");

  // 2. RC Time Constant
  const rcTime = registry['rc_time_constant'].func({
    'R': { name: 'R', value: 10, unit: 'kOhm' },
    'C': { name: 'C', value: 100, unit: 'uF' }
  });
  // Tolerance comparison (same pattern as the AC impedance case below):
  // 100 µF normalises to 100 × 1e-6, which is not exact in binary floating
  // point, so the engine correctly returns 0.9999999999999999 s — strict
  // equality against 1 could never hold. The expected value is unchanged.
  assert(Math.abs((rcTime.record?.result || 0) - 1) < 1e-9, "RC Time Constant: 10kΩ * 100µF = 1s");

  // 3. Voltage Divider
  const vDivider = registry['voltage_divider'].func({
    'Vin': { name: 'Vin', value: 12, unit: 'V' },
    'R1': { name: 'R1', value: 1000, unit: 'ohm' },
    'R2': { name: 'R2', value: 1000, unit: 'ohm' }
  });
  assert(vDivider.record?.result === 6, "Voltage Divider: 12V, R1=1k, R2=1k -> 6V");

  // 4. Series Resistors
  const seriesRes = registry['series_resistors'].func({
    'R1': { name: 'R1', value: 100, unit: 'ohm' },
    'R2': { name: 'R2', value: 200, unit: 'ohm' }
  });
  assert(seriesRes.record?.result === 300, "Series Resistors: 100 + 200 = 300Ω");

  // 5. Parallel Resistors
  const parallelRes = registry['parallel_resistors'].func({
    'R1': { name: 'R1', value: 100, unit: 'ohm' },
    'R2': { name: 'R2', value: 100, unit: 'ohm' }
  });
  assert(parallelRes.record?.result === 50, "Parallel Resistors: 100 || 100 = 50Ω");

  // 6. Non-inverting Op-Amp
  const opamp = registry['non_inverting_opamp'].func({
    'Rf': { name: 'Rf', value: 10, unit: 'kOhm' },
    'Rg': { name: 'Rg', value: 1, unit: 'kOhm' }
  });
  assert(opamp.record?.result === 11, "Non-Inverting Op-Amp: 1 + 10k/1k = 11 V/V");

  // 7. AC Impedance Cap
  const acCap = registry['ac_impedance_cap'].func({
    'f': { name: 'f', value: 1, unit: 'kHz' },
    'C': { name: 'C', value: 1, unit: 'uF' }
  });
  const expectedXc = 1 / (2 * Math.PI * 1000 * 1e-6);
  assert(Math.abs((acCap.record?.result || 0) - expectedXc) < 0.001, "AC Impedance Cap calculation matches Math.PI");

  return results.join('\\n');
}
