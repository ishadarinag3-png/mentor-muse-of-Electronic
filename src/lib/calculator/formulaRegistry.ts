import { FormulaMetadata } from './types';

// §7.1 item 19 / Register L (C3): citation status truthfulness.
// Every entry's sourceStatus is 'FORMULA-VERIFIED': the FORMULA has
// been verified (independent recomputation, Content Authentication
// Audit 2026-11-18). The bibliographic details in sourceCitation
// (author, edition, chapter, equation number) have NOT been checked
// against the physical texts and are UNVERIFIED as citations — the
// status must never be read as bibliographic verification. This
// mirrors the curriculum validation code's "Source Citation Status"
// pattern, which likewise separates what is established about a
// citation from claim-level verification. The former label
// 'SOURCE-SUPPORTED' claimed more than was checked and is retired.

export const FORMULA_REGISTRY: Record<string, FormulaMetadata> = {
  'ohms_law_v': {
    id: 'ohms_law_v',
    name: "Ohm's Law: Voltage (V = I × R)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the electrical potential difference (voltage) across an ideal linear resistor given current and resistance.",
    latexEquation: "V = I \\times R",
    plainEquation: "V = I * R",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'I', name: 'Current', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA', 'nA', 'pA'], description: 'Current flowing through the element' },
      { symbol: 'R', name: 'Resistance', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Resistance of the element' }
    ],
    assumptions: ['Linear ohmic conductor', 'Constant temperature', 'Steady-state DC or instantaneous AC'],
    limitations: ['Does not apply to non-linear devices like diodes, transistors, or breakdown regimes'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2, Eq. 2.1',
    punjabiExplanation: "ਓਹਮ ਦਾ ਨਿਯਮ: ਵੋਲਟੇਜ (V) ਕਰੰਟ (I) ਅਤੇ ਰੇਜ਼ਿਸਟੈਂਸ (R) ਦੇ ਗੁਣਨਫਲ ਦੇ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ। ਜੇ ਕਰੰਟ ਵਧੇਗਾ ਤਾਂ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਵੀ ਵਧੇਗਾ।"
  },
  'ohms_law_i': {
    id: 'ohms_law_i',
    name: "Ohm's Law: Current (I = V / R)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates current through a resistor given applied voltage and resistance.",
    latexEquation: "I = \\frac{V}{R}",
    plainEquation: "I = V / R",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'A',
    variables: [
      { symbol: 'V', name: 'Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV', 'uV'], description: 'Applied potential difference' },
      { symbol: 'R', name: 'Resistance', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Ohmic resistance' }
    ],
    assumptions: ['R > 0 Ω (finite non-zero resistance)', 'Constant temperature'],
    limitations: ['R cannot be zero (short circuit singularity)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2',
    punjabiExplanation: "ਕਰੰਟ ਪਤਾ ਕਰਨ ਲਈ ਵੋਲਟੇਜ ਨੂੰ ਰੇਜ਼ਿਸਟੈਂਸ ਨਾਲ ਵੰਡੋ। ਰੇਜ਼ਿਸਟੈਂਸ ਜਿੰਨੀ ਜ਼ਿਆਦਾ ਹੋਵੇਗੀ, ਕਰੰਟ ਓਨਾ ਹੀ ਘੱਟ ਲੰਘੇਗਾ।"
  },
  'ohms_law_r': {
    id: 'ohms_law_r',
    name: "Ohm's Law: Resistance (R = V / I)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the resistance needed to produce a given voltage drop for a specified current.",
    latexEquation: "R = \\frac{V}{I}",
    plainEquation: "R = V / I",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'V', name: 'Voltage Drop', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Desired voltage drop' },
      { symbol: 'I', name: 'Current', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA'], description: 'Design circuit current' }
    ],
    assumptions: ['I ≠ 0 (non-zero current)'],
    limitations: ['Current cannot be 0'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਲੋੜੀਂਦੀ ਰੇਜ਼ਿਸਟੈਂਸ ਪਤਾ ਕਰਨ ਲਈ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਨੂੰ ਕਰੰਟ ਨਾਲ ਵੰਡਿਆ ਜਾਂਦਾ ਹੈ।"
  },
  'power_vi': {
    id: 'power_vi',
    name: 'Electrical Power (P = V × I)',
    category: 'ELECTRICAL_BASICS',
    description: "Instantaneous or DC power dissipated or absorbed by an electrical branch.",
    latexEquation: "P = V \\times I",
    plainEquation: "P = V * I",
    outputDimension: 'POWER',
    defaultOutputUnit: 'W',
    variables: [
      { symbol: 'V', name: 'Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Voltage across element' },
      { symbol: 'I', name: 'Current', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA', 'uA'], description: 'Current entering positive terminal' }
    ],
    assumptions: ['Passive sign convention', 'Real power in DC circuits'],
    limitations: ['For AC with reactive components, power factor cos(θ) is required'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1, Eq. 1.7',
    punjabiExplanation: "ਬਿਜਲਈ ਪਾਵਰ (ਵਾਟ): ਵੋਲਟੇਜ ਅਤੇ ਕਰੰਟ ਦਾ ਗੁਣਨਫਲ। ਇਹ ਦਰਸਾਉਂਦਾ ਹੈ ਕਿ ਸਰਕਟ ਵਿੱਚ ਪ੍ਰਤੀ ਸੈਕਿੰਡ ਕਿੰਨੀ ਊਰਜਾ ਖਰਚ ਹੋ ਰਹੀ ਹੈ।"
  },
  'power_i2r': {
    id: 'power_i2r',
    name: "Joule's Law / Thermal Power (P = I² × R)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates thermal power dissipated as heat in a resistive element.",
    latexEquation: "P = I^2 \\times R",
    plainEquation: "P = I^2 * R",
    outputDimension: 'POWER',
    defaultOutputUnit: 'W',
    variables: [
      { symbol: 'I', name: 'Current', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA', 'uA'], description: 'Current flowing through resistor' },
      { symbol: 'R', name: 'Resistance', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistance value' }
    ],
    assumptions: ['Pure ohmic heating', 'Constant resistance with temperature'],
    limitations: ['High currents may cause thermal drift and alter R'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Hayt, Kemmerly & Durbin, Engineering Circuit Analysis, 9th Ed., Ch. 2',
    punjabiExplanation: "ਜੂਲ ਦਾ ਨਿਯਮ: ਗਰਮੀ ਦੇ ਰੂਪ ਵਿੱਚ ਪਾਵਰ ਦਾ ਨੁਕਸਾਨ ਕਰੰਟ ਦੇ ਵਰਗ (I²) ਅਤੇ ਰੇਜ਼ਿਸਟੈਂਸ (R) ਦੇ ਗੁਣਨਫਲ ਦੇ ਬਰਾਬਰ ਹੁੰਦਾ ਹੈ।"
  },
  'power_v2r': {
    id: 'power_v2r',
    name: 'Voltage-Based Power Dissipation (P = V² / R)',
    category: 'ELECTRICAL_BASICS',
    description: 'Calculates power dissipated in a resistor directly from the voltage across it and its resistance.',
    latexEquation: "P = \\frac{V^2}{R}",
    plainEquation: "P = V^2 / R",
    outputDimension: 'POWER',
    defaultOutputUnit: 'W',
    variables: [
      { symbol: 'V', name: 'Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Voltage across resistor' },
      { symbol: 'R', name: 'Resistance', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistance value' }
    ],
    assumptions: ['Linear resistor (R > 0 Ω)', 'DC or RMS AC voltage'],
    limitations: ['Resistance must be strictly greater than zero'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2'
  },
  'series_resistors': {
    id: 'series_resistors',
    name: 'Series Resistance (Req = R1 + R2)',
    category: 'ELECTRICAL_BASICS',
    description: 'Calculates the total equivalent resistance of two resistors connected in series.',
    latexEquation: "R_{eq} = R_1 + R_2",
    plainEquation: "Req = R1 + R2",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'R1', name: 'Resistor 1 (R1)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'First series resistor' },
      { symbol: 'R2', name: 'Resistor 2 (R2)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Second series resistor' }
    ],
    assumptions: ['Identical current flows through both series elements', 'Linear passive resistors'],
    limitations: ['Neglects stray series inductance at RF frequencies'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 2.5'
  },
  'parallel_resistors': {
    id: 'parallel_resistors',
    name: 'Parallel Resistance (Req = (R1 × R2) / (R1 + R2))',
    category: 'ELECTRICAL_BASICS',
    description: 'Calculates the equivalent resistance of two resistors connected in parallel across the same nodes.',
    latexEquation: "R_{eq} = \\frac{R_1 \\times R_2}{R_1 + R_2}",
    plainEquation: "Req = (R1 * R2) / (R1 + R2)",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'R1', name: 'Resistor 1 (R1)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'First parallel branch resistor' },
      { symbol: 'R2', name: 'Resistor 2 (R2)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Second parallel branch resistor' }
    ],
    assumptions: ['Both resistors share identical node voltage', 'R1 > 0 and R2 > 0'],
    limitations: ['Equivalent resistance is always strictly less than the smallest branch resistor'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 2.6'
  },
  'series_capacitors': {
    id: 'series_capacitors',
    name: 'Series Capacitance (Ceq = (C1 × C2) / (C1 + C2))',
    category: 'CAPACITORS_TIMING',
    description: 'Calculates the equivalent capacitance of two capacitors connected in series.',
    latexEquation: "C_{eq} = \\frac{C_1 \\times C_2}{C_1 + C_2}",
    plainEquation: "Ceq = (C1 * C2) / (C1 + C2)",
    outputDimension: 'CAPACITANCE',
    defaultOutputUnit: 'uF',
    variables: [
      { symbol: 'C1', name: 'Capacitor 1 (C1)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'First series capacitor' },
      { symbol: 'C2', name: 'Capacitor 2 (C2)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Second series capacitor' }
    ],
    assumptions: ['Equal charge displacement Q across series capacitors', 'Negligible leakage current mismatch'],
    limitations: ['In DC high-voltage strings, unequal leakage resistance requires balancing resistors'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 6.2'
  },
  'parallel_capacitors': {
    id: 'parallel_capacitors',
    name: 'Parallel Capacitance (Ceq = C1 + C2)',
    category: 'CAPACITORS_TIMING',
    description: 'Calculates the total equivalent capacitance of two capacitors connected in parallel.',
    latexEquation: "C_{eq} = C_1 + C_2",
    plainEquation: "Ceq = C1 + C2",
    outputDimension: 'CAPACITANCE',
    defaultOutputUnit: 'uF',
    variables: [
      { symbol: 'C1', name: 'Capacitor 1 (C1)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'First parallel capacitor' },
      { symbol: 'C2', name: 'Capacitor 2 (C2)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Second parallel capacitor' }
    ],
    assumptions: ['Shared terminal voltage across both capacitors', 'Effective plate area sums linearly'],
    limitations: ['Ensure voltage rating of the lowest-rated capacitor exceeds applied rail voltage'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 6.2'
  },
  'series_inductors': {
    id: 'series_inductors',
    name: 'Series Inductance (Leq = L1 + L2)',
    category: 'INDUCTORS_MAGNETICS',
    description: 'Calculates the total equivalent inductance of two inductors in series with zero magnetic coupling.',
    latexEquation: "L_{eq} = L_1 + L_2",
    plainEquation: "Leq = L1 + L2",
    outputDimension: 'INDUCTANCE',
    defaultOutputUnit: 'mH',
    variables: [
      { symbol: 'L1', name: 'Inductor 1 (L1)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'First series inductor' },
      { symbol: 'L2', name: 'Inductor 2 (L2)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Second series inductor' }
    ],
    assumptions: ['Zero mutual inductance (k = 0, no magnetic flux coupling between coils)'],
    limitations: ['If coils are magnetically coupled, Leq = L1 + L2 ± 2M'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 6.5'
  },
  'parallel_inductors': {
    id: 'parallel_inductors',
    name: 'Parallel Inductance (Leq = (L1 × L2) / (L1 + L2))',
    category: 'INDUCTORS_MAGNETICS',
    description: 'Calculates the equivalent inductance of two uncoupled inductors connected in parallel.',
    latexEquation: "L_{eq} = \\frac{L_1 \\times L_2}{L_1 + L_2}",
    plainEquation: "Leq = (L1 * L2) / (L1 + L2)",
    outputDimension: 'INDUCTANCE',
    defaultOutputUnit: 'mH',
    variables: [
      { symbol: 'L1', name: 'Inductor 1 (L1)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'First parallel inductor' },
      { symbol: 'L2', name: 'Inductor 2 (L2)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Second parallel inductor' }
    ],
    assumptions: ['Zero mutual magnetic coupling (M = 0)', 'L1 > 0 and L2 > 0'],
    limitations: ['Neglects DC winding resistance (DCR) current sharing at DC steady state'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, 7th Ed., Ch. 6.5'
  },
  'voltage_divider': {
    id: 'voltage_divider',
    name: 'Unloaded Voltage Divider (Vout = Vin × R2 / (R1 + R2))',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the output voltage across R2 in a series two-resistor voltage divider under zero-load conditions.",
    latexEquation: "V_{out} = V_{in} \\times \\frac{R_2}{R_1 + R_2}",
    plainEquation: "Vout = Vin * (R2 / (R1 + R2))",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'Vin', name: 'Input Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Total supply voltage' },
      { symbol: 'R1', name: 'Upper Resistor (R1)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Top series resistor' },
      { symbol: 'R2', name: 'Lower Resistor (R2)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Bottom resistor across which Vout is tapped' }
    ],
    assumptions: ['Zero output current drawn (infinite load impedance)', 'Ideal resistors'],
    limitations: ['Connecting a load resistor in parallel with R2 will decrease Vout (loading effect)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Scherz & Monk, Practical Electronics for Inventors, 4th Ed., Ch. 2.11',
    punjabiExplanation: "ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ: ਦੋ ਰੇਜ਼ਿਸਟਰਾਂ ਦੀ ਮਦਦ ਨਾਲ ਵੋਲਟੇਜ ਨੂੰ ਵੰਡਣਾ। ਹੇਠਲੇ ਰੇਜ਼ਿਸਟਰ (R2) 'ਤੇ ਵੋਲਟੇਜ Vout = Vin × R2 / (R1+R2) ਹੁੰਦੀ ਹੈ।"
  },
  'loaded_voltage_divider': {
    id: 'loaded_voltage_divider',
    name: 'Loaded Voltage Divider (Vout with RL Load)',
    category: 'ELECTRICAL_BASICS',
    description: 'Calculates the true output voltage of a resistive divider when loaded by a finite load resistance RL across R2.',
    latexEquation: "V_{out} = V_{in} \\times \\frac{R_2 \\parallel R_L}{R_1 + (R_2 \\parallel R_L)}",
    plainEquation: "Vout = Vin * (R2||RL) / (R1 + (R2||RL))",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'Vin', name: 'Input Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Supply voltage' },
      { symbol: 'R1', name: 'Upper Resistor (R1)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Series upper element' },
      { symbol: 'R2', name: 'Lower Resistor (R2)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Lower divider element' },
      { symbol: 'RL', name: 'Load Resistor (RL)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Connected load impedance across R2' }
    ],
    assumptions: ['Linear resistive load RL in parallel with R2'],
    limitations: ['For stiff voltage regulation (<10% droop), choose RL >= 10 × R2 or buffer with an op-amp'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 1.2'
  },
  'current_divider': {
    id: 'current_divider',
    name: 'Current Divider Rule (I1 = Itotal × R2 / (R1 + R2))',
    category: 'ELECTRICAL_BASICS',
    description: 'Calculates the branch current I1 flowing through resistor R1 when two resistors R1 and R2 are in parallel.',
    latexEquation: "I_1 = I_{total} \\times \\frac{R_2}{R_1 + R_2}",
    plainEquation: "I1 = Itotal * (R2 / (R1 + R2))",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'mA',
    variables: [
      { symbol: 'Itotal', name: 'Total Entering Current', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA'], description: 'Total current entering the parallel node' },
      { symbol: 'R1', name: 'Target Branch Resistor (R1)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistance of branch 1 where I1 is measured' },
      { symbol: 'R2', name: 'Opposite Branch Resistor (R2)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistance of parallel branch 2' }
    ],
    assumptions: ['Two parallel linear resistive branches sharing identical node voltage'],
    limitations: ['Notice the numerator uses opposite resistor R2, not R1'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2.6'
  },
  'kcl_node_current': {
    id: 'kcl_node_current',
    name: "Kirchhoff's Current Law (Iout = I1 + I2)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the outgoing current at an electrical node given two incoming branch currents (Σ I_in = Σ I_out).",
    latexEquation: "I_{out} = I_1 + I_2",
    plainEquation: "Iout = I1 + I2",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'mA',
    variables: [
      { symbol: 'I1', name: 'Branch Current 1 (I1)', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA'], description: 'First current entering node (use negative if leaving)' },
      { symbol: 'I2', name: 'Branch Current 2 (I2)', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA'], description: 'Second current entering node' }
    ],
    assumptions: ['Conservation of electric charge', 'No charge accumulation at a lumped circuit node'],
    limitations: ['Lumped element approximation'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2.4'
  },
  'kvl_loop_voltage': {
    id: 'kvl_loop_voltage',
    name: "Kirchhoff's Voltage Law (VR2 = Vsource - VR1)",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the remaining voltage drop across an element in a closed series loop where Σ V_rises = Σ V_drops.",
    latexEquation: "V_{R2} = V_{source} - V_{R1}",
    plainEquation: "VR2 = Vsource - VR1",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'Vsource', name: 'Source Voltage Rise', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Total EMF rise around the closed loop' },
      { symbol: 'VR1', name: 'Known Voltage Drop (VR1)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Known potential drop across first series element' }
    ],
    assumptions: ['Conservative electrostatic field around closed loop (∮ E · dl = 0)'],
    limitations: ['Neglects time-varying external magnetic flux linking the loop (Faraday induction)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2.4'
  },
  'rc_time_constant': {
    id: 'rc_time_constant',
    name: 'RC Time Constant (τ = R × C)',
    category: 'CAPACITORS_TIMING',
    description: "Time required for a capacitor to charge to approximately 63.2% of supply voltage or discharge by 63.2%.",
    latexEquation: "\\tau = R \\times C",
    plainEquation: "tau = R * C",
    outputDimension: 'TIME',
    defaultOutputUnit: 's',
    variables: [
      { symbol: 'R', name: 'Series Resistance', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Charging/discharging resistance' },
      { symbol: 'C', name: 'Capacitance', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['uF', 'nF', 'pF', 'mF', 'F'], description: 'Capacitance value' }
    ],
    assumptions: ['Linear dielectric', 'Lumped RC network', 'Step voltage excitation'],
    limitations: ['Full charge/discharge requires 5τ (99.3%)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 1.4',
    punjabiExplanation: "RC ਟਾਈਮ ਕਾਂਸਟੈਂਟ (τ = R × C): ਉਹ ਸਮਾਂ ਜਿਸ ਵਿੱਚ ਕਪੈਸਿਟਰ 63.2% ਚਾਰਜ ਹੋ ਜਾਂਦਾ ਹੈ। 5τ ਸਮੇਂ ਵਿੱਚ ਪੂਰਾ 99.3% ਚਾਰਜ ਮੰਨਿਆ ਜਾਂਦਾ ਹੈ।"
  },
  'rl_time_constant': {
    id: 'rl_time_constant',
    name: 'RL Time Constant (τ = L / R)',
    category: 'INDUCTORS_MAGNETICS',
    description: 'Calculates the magnetic flux buildup/decay time constant of a series RL circuit.',
    latexEquation: "\\tau = \\frac{L}{R}",
    plainEquation: "tau = L / R",
    outputDimension: 'TIME',
    // FA-067d: 'µs' — the calculator parser now accepts µ-prefixed
    // units (units.ts UNIT_FACTORS), aligning this output-unit string
    // with the µ spelling the formatter emits.
    defaultOutputUnit: 'µs',
    variables: [
      { symbol: 'L', name: 'Inductance', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Inductor value' },
      { symbol: 'R', name: 'Total Series Resistance', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Total loop resistance including inductor DCR' }
    ],
    assumptions: ['Unsaturated magnetic core', 'Constant series resistance R > 0'],
    limitations: ['Include coil winding resistance R_DCR in total R for accurate results'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 7.3'
  },
  'freq_to_period': {
    id: 'freq_to_period',
    name: 'Frequency to Period Conversion (T = 1 / f)',
    category: 'AC_FREQUENCY',
    description: 'Calculates the time period T of one complete cycle of a periodic waveform from its frequency f.',
    latexEquation: "T = \\frac{1}{f}",
    plainEquation: "T = 1 / f",
    outputDimension: 'TIME',
    defaultOutputUnit: 'ms',
    variables: [
      { symbol: 'f', name: 'Frequency (f)', dimension: 'FREQUENCY', defaultUnit: 'kHz', acceptedUnits: ['Hz', 'kHz', 'MHz', 'GHz'], description: 'Signal repetition frequency' }
    ],
    assumptions: ['Periodic stationary waveform (f > 0 Hz)'],
    limitations: ['Frequency must be strictly positive'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 9.2'
  },
  'period_to_freq': {
    id: 'period_to_freq',
    name: 'Period to Frequency Conversion (f = 1 / T)',
    category: 'AC_FREQUENCY',
    description: 'Calculates the repetition frequency f in Hertz given the waveform cycle period T.',
    latexEquation: "f = \\frac{1}{T}",
    plainEquation: "f = 1 / T",
    outputDimension: 'FREQUENCY',
    defaultOutputUnit: 'Hz',
    variables: [
      { symbol: 'T', name: 'Time Period (T)', dimension: 'TIME', defaultUnit: 'ms', acceptedUnits: ['s', 'ms', 'us', 'ns'], description: 'Duration of one complete cycle' }
    ],
    assumptions: ['Periodic waveform (T > 0 s)'],
    limitations: ['Period must be strictly positive'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 9.2'
  },
  'ac_impedance_cap': {
    id: 'ac_impedance_cap',
    name: 'Capacitive Reactance (Xc = 1 / (2πfC))',
    category: 'AC_FREQUENCY',
    description: 'Calculates the magnitude of AC capacitive reactance Xc for an ideal capacitor at frequency f.',
    latexEquation: "X_C = \\frac{1}{2 \\pi f C}",
    plainEquation: "Xc = 1 / (2 * pi * f * C)",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'f', name: 'Frequency', dimension: 'FREQUENCY', defaultUnit: 'kHz', acceptedUnits: ['Hz', 'kHz', 'MHz', 'GHz'], description: 'AC signal frequency' },
      { symbol: 'C', name: 'Capacitance', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Capacitor value' }
    ],
    assumptions: ['Ideal capacitor', 'Sinusoidal steady-state excitation (Zc = -jXc)'],
    limitations: ['Does not include capacitor ESR or lead inductance ESL above self-resonant frequency'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 9.4'
  },
  'ac_impedance_ind': {
    id: 'ac_impedance_ind',
    name: 'Inductive Reactance (Xl = 2πfL)',
    category: 'AC_FREQUENCY',
    description: 'Calculates the magnitude of AC inductive reactance Xl for an ideal inductor at frequency f.',
    latexEquation: "X_L = 2 \\pi f L",
    plainEquation: "Xl = 2 * pi * f * L",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'f', name: 'Frequency', dimension: 'FREQUENCY', defaultUnit: 'kHz', acceptedUnits: ['Hz', 'kHz', 'MHz', 'GHz'], description: 'AC signal frequency' },
      { symbol: 'L', name: 'Inductance', dimension: 'INDUCTANCE', defaultUnit: 'uH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Inductor value' }
    ],
    assumptions: ['Ideal inductor', 'Sinusoidal steady-state excitation (Zl = +jXl)'],
    limitations: ['Does not include winding DCR, skin effect, or inter-winding capacitance'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 9.4'
  },
  'rlc_series_impedance': {
    id: 'rlc_series_impedance',
    name: 'Series RLC Impedance Magnitude (|Z| = √(R² + (XL - XC)²))',
    category: 'AC_IMPEDANCE',
    description: 'Calculates the total complex impedance magnitude |Z| and phase angle θ of a series RLC network at frequency f.',
    latexEquation: "|Z| = \\sqrt{R^2 + \\left(2\\pi f L - \\frac{1}{2\\pi f C}\\right)^2}",
    plainEquation: "|Z| = sqrt(R^2 + (2*pi*f*L - 1/(2*pi*f*C))^2)",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'R', name: 'Series Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistive component' },
      { symbol: 'L', name: 'Series Inductance (L)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Inductive component' },
      { symbol: 'C', name: 'Series Capacitance (C)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Capacitive component' },
      { symbol: 'f', name: 'Operating Frequency (f)', dimension: 'FREQUENCY', defaultUnit: 'kHz', acceptedUnits: ['Hz', 'kHz', 'MHz'], description: 'Sinusoidal excitation frequency' }
    ],
    assumptions: ['Linear time-invariant series R, L, C elements', 'Steady-state sinusoidal excitation'],
    limitations: ['At resonance XL = XC, impedance reduces to pure resistance |Z| = R'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 9.5'
  },
  'rc_cutoff': {
    id: 'rc_cutoff',
    name: 'RC Low-Pass Filter Cutoff Frequency (fc = 1 / (2πRC))',
    category: 'RC_RL_FILTERS',
    description: "Calculates the -3dB half-power cutoff frequency of a first-order passive RC low-pass filter.",
    latexEquation: "f_c = \\frac{1}{2\\pi R C}",
    plainEquation: "fc = 1 / (2 * pi * R * C)",
    outputDimension: 'FREQUENCY',
    defaultOutputUnit: 'Hz',
    variables: [
      { symbol: 'R', name: 'Filter Resistance', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Series resistor' },
      { symbol: 'C', name: 'Filter Capacitance', dimension: 'CAPACITANCE', defaultUnit: 'nF', acceptedUnits: ['uF', 'nF', 'pF', 'F'], description: 'Shunt filter capacitor' }
    ],
    assumptions: ['First-order filter (-20 dB/decade roll-off)', 'Source impedance << R, Load impedance >> R'],
    limitations: ['Passive filter has insertion loss and loading sensitivity'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Sedra & Smith, Microelectronic Circuits, 8th Ed., Ch. 1',
    punjabiExplanation: "RC ਕੱਟ-ਆਫ ਫ੍ਰੀਕੁਐਂਸੀ (fc): ਉਹ ਫ੍ਰੀਕੁਐਂਸੀ ਜਿੱਥੇ ਸਿਗਨਲ ਪਾਵਰ ਅੱਧੀ (-3dB) ਰਹਿ ਜਾਂਦੀ ਹੈ। fc = 1 / (2πRC)।"
  },
  'rc_highpass': {
    id: 'rc_highpass',
    name: 'RC High-Pass Filter Cutoff (fc = 1 / (2πRC))',
    category: 'RC_RL_FILTERS',
    description: 'Calculates the -3dB cutoff frequency for a first-order RC high-pass filter.',
    latexEquation: "f_c = \\frac{1}{2 \\pi R C}",
    plainEquation: "fc = 1 / (2 * pi * R * C)",
    outputDimension: 'FREQUENCY',
    defaultOutputUnit: 'Hz',
    variables: [
      { symbol: 'R', name: 'Filter Resistance', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Shunt resistor value' },
      { symbol: 'C', name: 'Filter Capacitance', dimension: 'CAPACITANCE', defaultUnit: 'nF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Series coupling capacitor value' }
    ],
    assumptions: ['Ideal components', 'Zero source impedance', 'Infinite load impedance'],
    limitations: ['Phase shift is +45° at f = fc'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 1.7'
  },
  'rl_cutoff': {
    id: 'rl_cutoff',
    name: 'RL Filter Cutoff Frequency (fc = R / (2πL))',
    category: 'RC_RL_FILTERS',
    description: 'Calculates the -3dB half-power cutoff frequency of a first-order RL low-pass or high-pass filter.',
    latexEquation: "f_c = \\frac{R}{2 \\pi L}",
    plainEquation: "fc = R / (2 * pi * L)",
    outputDimension: 'FREQUENCY',
    defaultOutputUnit: 'Hz',
    variables: [
      { symbol: 'R', name: 'Filter Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Filter resistance' },
      { symbol: 'L', name: 'Filter Inductance (L)', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Filter inductance' }
    ],
    assumptions: ['At f = fc, inductive reactance XL equals resistance R'],
    limitations: ['Core losses and winding capacitance degrade high-frequency performance'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Nilsson & Riedel, Electric Circuits, 11th Ed., Ch. 14'
  },
  'rlc_resonance_freq': {
    id: 'rlc_resonance_freq',
    name: 'RLC Resonant Frequency (f0 = 1 / (2π√(LC)))',
    category: 'RLC_RESONANCE',
    description: "Calculates the undamped natural resonant frequency where inductive reactance equals capacitive reactance (XL = XC).",
    latexEquation: "f_0 = \\frac{1}{2\\pi \\sqrt{L C}}",
    plainEquation: "f0 = 1 / (2 * pi * sqrt(L * C))",
    outputDimension: 'FREQUENCY',
    defaultOutputUnit: 'kHz',
    variables: [
      { symbol: 'L', name: 'Inductance', dimension: 'INDUCTANCE', defaultUnit: 'mH', acceptedUnits: ['H', 'mH', 'uH', 'nH'], description: 'Inductance value' },
      { symbol: 'C', name: 'Capacitance', dimension: 'CAPACITANCE', defaultUnit: 'nF', acceptedUnits: ['uF', 'nF', 'pF', 'F'], description: 'Capacitance value' }
    ],
    assumptions: ['Lossless ideal L and C components', 'Pure sinusoidal excitation'],
    limitations: ['Real inductors have parasitic series winding resistance ESR'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Nilsson & Riedel, Electric Circuits, 11th Ed., Ch. 14',
    punjabiExplanation: "RLC ਰੈਜ਼ੋਨੈਂਸ ਫ੍ਰੀਕੁਐਂਸੀ: ਉਹ ਫ੍ਰੀਕੁਐਂਸੀ ਜਿੱਥੇ ਇੰਡਕਟਰ ਅਤੇ ਕਪੈਸਿਟਰ ਦਾ ਰਿਐਕਟੈਂਸ ਬਰਾਬਰ ਹੋ ਜਾਂਦਾ ਹੈ ਅਤੇ ਸਰਕਟ ਰੈਜ਼ੋਨੇਟ ਕਰਦਾ ਹੈ।"
  },
  'led_resistor': {
    id: 'led_resistor',
    name: 'LED Current-Limiting Resistor (R = (Vsupply - Vled) / Iled)',
    category: 'DIODES_LEDS',
    description: "Calculates the exact series current-limiting resistor required to bias an LED safely at a specified forward current.",
    latexEquation: "R = \\frac{V_{supply} - V_{led}}{I_{led}}",
    plainEquation: "R = (Vsupply - Vled) / Iled",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'Vsupply', name: 'Supply Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV'], description: 'DC power supply rail' },
      { symbol: 'Vled', name: 'LED Forward Voltage (Vf)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV'], description: 'Typical forward drop (Red ~1.8-2V, Blue/White ~3-3.3V)' },
      { symbol: 'Iled', name: 'Target Forward Current (If)', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['mA', 'A', 'uA'], description: 'Operating current (typically 10-20mA for standard LEDs)' }
    ],
    assumptions: ['Vsupply > Vled', 'Constant forward diode voltage drop Vf'],
    limitations: ['Always verify resistor power rating P = I²R to avoid thermal burnout'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Scherz & Monk, Practical Electronics for Inventors, 4th Ed., Ch. 4.2',
    punjabiExplanation: "LED ਸੀਰੀਜ਼ ਰੇਜ਼ਿਸਟਰ: LED ਨੂੰ ਸੜਨ ਤੋਂ ਬਚਾਉਣ ਲਈ ਸੀਰੀਜ਼ ਰੇਜ਼ਿਸਟਰ R = (Vsupply - Vled) / Iled ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ।"
  },
  'battery_energy_wh': {
    id: 'battery_energy_wh',
    name: 'Battery Stored Energy (E = Vnom × Q)',
    category: 'POWER_SUPPLIES',
    description: 'Calculates nominal stored electrical energy in Joules (and Watt-hours) from battery nominal voltage and charge capacity.',
    latexEquation: "E = V_{nom} \\times Q",
    plainEquation: "E = Vnom * Q",
    outputDimension: 'ENERGY',
    defaultOutputUnit: 'J',
    variables: [
      { symbol: 'Vnom', name: 'Nominal Battery Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Nominal cell or pack voltage (e.g., 3.7V Li-Ion, 12V Lead-Acid)' },
      { symbol: 'Q', name: 'Battery Capacity (Q)', dimension: 'CHARGE', defaultUnit: 'Ah', acceptedUnits: ['Ah', 'mAh', 'C'], description: 'Rated charge capacity in Amp-hours (Ah), mAh, or Coulombs' }
    ],
    assumptions: ['Constant nominal discharge voltage', 'Rated C-rate discharge at 25°C'],
    limitations: ['Peukert effect reduces usable capacity at high discharge currents'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Scherz & Monk, Practical Electronics for Inventors, 4th Ed., Ch. 3.5'
  },
  'battery_runtime': {
    id: 'battery_runtime',
    name: 'Battery Discharge Runtime (t = Q / Iload)',
    category: 'POWER_SUPPLIES',
    description: 'Calculates ideal continuous operating time before complete discharge for a constant-current load.',
    latexEquation: "t = \\frac{Q}{I_{load}}",
    plainEquation: "t = Q / Iload",
    outputDimension: 'TIME',
    defaultOutputUnit: 's',
    variables: [
      { symbol: 'Q', name: 'Battery Capacity (Q)', dimension: 'CHARGE', defaultUnit: 'Ah', acceptedUnits: ['Ah', 'mAh', 'C'], description: 'Available battery capacity' },
      { symbol: 'Iload', name: 'Average Load Current', dimension: 'CURRENT', defaultUnit: 'mA', acceptedUnits: ['A', 'mA', 'uA'], description: 'Continuous load current drawn from battery' }
    ],
    assumptions: ['100% Depth of Discharge (DoD)', 'Constant current draw'],
    limitations: ['Practical designs derate usable capacity to 80% to preserve cycle life'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 9'
  },
  'decibel_power': {
    id: 'decibel_power',
    name: 'Decibel Power Ratio (GdB = 10 × log10(P2 / P1))',
    category: 'AC_FREQUENCY',
    description: 'Calculates power gain or attenuation in decibels (dB) between output power P2 and reference input power P1.',
    latexEquation: "G_{\\text{dB}} = 10 \\log_{10}\\left(\\frac{P_2}{P_1}\\right)",
    plainEquation: "GdB = 10 * log10(P2 / P1)",
    outputDimension: 'DIMENSIONLESS',
    defaultOutputUnit: 'dB',
    variables: [
      { symbol: 'P2', name: 'Output Power (P2)', dimension: 'POWER', defaultUnit: 'mW', acceptedUnits: ['W', 'mW', 'uW', 'kW'], description: 'Measured output power' },
      { symbol: 'P1', name: 'Input Reference Power (P1)', dimension: 'POWER', defaultUnit: 'mW', acceptedUnits: ['W', 'mW', 'uW', 'kW'], description: 'Reference input power (P1 > 0)' }
    ],
    assumptions: ['P1 > 0 and P2 > 0'],
    limitations: ['Factor of 2× power equals +3.01 dB; factor of 10× power equals +10 dB'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 14.4'
  },
  'decibel_voltage': {
    id: 'decibel_voltage',
    name: 'Decibel Voltage Gain (GdB = 20 × log10(V2 / V1))',
    category: 'AC_FREQUENCY',
    description: 'Calculates voltage gain or attenuation in decibels (dB) between output amplitude V2 and input amplitude V1 across equal impedances.',
    latexEquation: "G_{\\text{dB}} = 20 \\log_{10}\\left(\\frac{V_2}{V_1}\\right)",
    plainEquation: "GdB = 20 * log10(V2 / V1)",
    outputDimension: 'DIMENSIONLESS',
    defaultOutputUnit: 'dB',
    variables: [
      { symbol: 'V2', name: 'Output Voltage (V2)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'uV', 'kV'], description: 'Output voltage magnitude' },
      { symbol: 'V1', name: 'Input Voltage (V1)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'uV', 'kV'], description: 'Input reference voltage magnitude (V1 > 0)' }
    ],
    assumptions: ['Equal input and output termination impedances (R_in = R_out)', 'V1 > 0 and V2 > 0'],
    limitations: ['At the -3.01 dB half-power point, V2 / V1 = 1 / √2 ≈ 0.7071'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Sedra & Smith, Microelectronic Circuits, 8th Ed., Ch. 1.6'
  },
  'bjt_collector_current': {
    id: 'bjt_collector_current',
    name: 'BJT Active Region Collector Current (IC = β × IB)',
    category: 'TRANSISTORS_BJT_MOSFET',
    description: "Calculates collector current for an NPN/PNP bipolar junction transistor operating in the active forward-bias amplification region.",
    latexEquation: "I_C = \\beta \\times I_B",
    plainEquation: "IC = beta * IB",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'mA',
    variables: [
      { symbol: 'beta', name: 'DC Current Gain (hFE / β)', dimension: 'DIMENSIONLESS', defaultUnit: 'ratio', acceptedUnits: ['ratio'], description: 'Transistor current gain factor (typically 50-300)' },
      { symbol: 'IB', name: 'Base Current', dimension: 'CURRENT', defaultUnit: 'uA', acceptedUnits: ['uA', 'mA', 'A'], description: 'Base input current' }
    ],
    assumptions: ['Transistor is strictly in forward active region (Vce > Vce_sat ~ 0.2V)', 'Ignoring Early effect'],
    limitations: ['In saturation, IC is limited by external collector circuit to IC_sat < β × IB'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Sedra & Smith, Microelectronic Circuits, 8th Ed., Ch. 6.1',
    punjabiExplanation: "BJT ਟਰਾਂਜਿਸਟਰ ਐਕਟਿਵ ਰੀਜਨ ਵਿੱਚ ਕਲੈਕਟਰ ਕਰੰਟ IC = β × IB ਹੁੰਦਾ ਹੈ, ਜਿੱਥੇ β ਕਰੰਟ ਗੇਨ ਹੈ।"
  },
  'opamp_inverting': {
    id: 'opamp_inverting',
    name: 'Inverting Op-Amp Amplifier (Vout = -Vin × (Rf / Rin))',
    category: 'OP_AMPS',
    description: "Calculates the closed-loop output voltage and gain of an inverting operational amplifier circuit with negative feedback.",
    latexEquation: "V_{out} = -V_{in} \\times \\frac{R_f}{R_{in}}",
    plainEquation: "Vout = -Vin * (Rf / Rin)",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'Vin', name: 'Input Voltage', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'uV'], description: 'Input signal voltage' },
      { symbol: 'Rin', name: 'Input Resistor (Rin)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['kOhm', 'ohm', 'MOhm'], description: 'Resistor between source and inverting input' },
      { symbol: 'Rf', name: 'Feedback Resistor (Rf)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['kOhm', 'ohm', 'MOhm'], description: 'Feedback resistor between output and inverting input' },
      { symbol: 'VsupPos', name: 'Positive Supply Rail (+Vs)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V'], description: 'Positive op-amp supply rail; output cannot exceed this rail minus 1.2 V headroom (C3-31(d))' },
      { symbol: 'VsupNeg', name: 'Negative Supply Rail (−Vs)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V'], description: 'Negative op-amp supply rail — enter its magnitude (15 for a −15 V rail); output cannot go below this rail plus 1.2 V headroom (C3-31(d))' }
    ],
    assumptions: ['Ideal op-amp (infinite open-loop gain, infinite input impedance, zero offset)', 'Output within power supply rails (no saturation)'],
    limitations: ['Vout is strictly bounded by op-amp supply rails V+ and V-'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Mancini, Op Amps for Everyone, 5th Ed., Ch. 3',
    punjabiExplanation: "ਇਨਵਰਟਿੰਗ ਓਪ-ਐਂਪ: ਸਿਗਨਲ ਨੂੰ ਉਲਟਾ (180° ਫੇਜ਼ ਸ਼ਿਫਟ) ਕਰਕੇ ਐਂਪਲੀਫਾਈ ਕਰਦਾ ਹੈ। ਗੇਨ Av = -Rf / Rin।"
  },
  'non_inverting_opamp': {
    id: 'non_inverting_opamp',
    name: 'Non-Inverting Op-Amp Gain (Av = 1 + Rf / Rg)',
    category: 'OP_AMPS',
    description: 'Calculates closed-loop voltage gain of a non-inverting operational amplifier.',
    latexEquation: "A_v = 1 + \\frac{R_f}{R_g}",
    plainEquation: "Av = 1 + (Rf / Rg)",
    outputDimension: 'DIMENSIONLESS',
    defaultOutputUnit: 'ratio',
    variables: [
      { symbol: 'Rf', name: 'Feedback Resistor (Rf)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistor from output to inverting input' },
      { symbol: 'Rg', name: 'Ground Resistor (Rg)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistor from inverting input to ground' }
    ],
    assumptions: ['Ideal op-amp', 'Infinite open-loop gain', 'Zero input bias current'],
    limitations: ['Does not account for gain-bandwidth product (GBW) roll-off or rail saturation'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Mancini, Op Amps for Everyone, 5th Ed., Ch. 3'
  },
  'mosfet_switching': {
    id: 'mosfet_switching',
    name: 'MOSFET Conduction Power Loss (P = Id² × Rds(on))',
    category: 'TRANSISTORS_BJT_MOSFET',
    description: 'Calculates the static conduction power dissipation of a power MOSFET in the fully enhanced ON state.',
    latexEquation: "P_{cond} = I_D^2 \\times R_{DS(on)}",
    plainEquation: "P = Id^2 * Rds(on)",
    outputDimension: 'POWER',
    defaultOutputUnit: 'W',
    variables: [
      { symbol: 'Id', name: 'Drain Current (Id)', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA'], description: 'RMS or continuous drain current' },
      { symbol: 'Rds', name: 'On-Resistance Rds(on)', dimension: 'RESISTANCE', defaultUnit: 'mOhm', acceptedUnits: ['ohm', 'mOhm'], description: 'On-state drain-source resistance' }
    ],
    assumptions: ['MOSFET gate is driven well above Vgs(th) into ohmic triode region'],
    limitations: ['Rds(on) has a positive temperature coefficient and increases ~1.5x at Tj = 125°C'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 3.5'
  },
  'adc_resolution_lsb': {
    id: 'adc_resolution_lsb',
    name: 'ADC Quantization LSB Resolution (Vlsb = Vref / 2^N)',
    category: 'ADC_DAC',
    description: "Calculates the voltage step size corresponding to 1 Least Significant Bit (LSB) in an N-bit analog-to-digital converter.",
    latexEquation: "V_{LSB} = \\frac{V_{ref}}{2^N}",
    plainEquation: "Vlsb = Vref / (2^N)",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'mV',
    variables: [
      { symbol: 'Vref', name: 'Reference Voltage (Vref)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV'], description: 'Full-scale ADC voltage reference' },
      { symbol: 'N', name: 'Bit Resolution (N)', dimension: 'DIMENSIONLESS', defaultUnit: 'bits', acceptedUnits: ['bits'], description: 'Number of ADC conversion bits (e.g., 10, 12, 16, 24)' }
    ],
    assumptions: ['Ideal uniform quantization steps', 'Monotonic converter'],
    limitations: ['Real ADCs have Integral Non-Linearity (INL) and Differential Non-Linearity (DNL)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Analog Devices, The Data Conversion Handbook, Ch. 2',
    punjabiExplanation: "ADC ਕੁਆਂਟਾਈਜ਼ੇਸ਼ਨ: 1 ਬਿੱਟ (LSB) ਦੀ ਵੋਲਟੇਜ ਸਟੈੱਪ ਸਾਈਜ਼ Vlsb = Vref / 2^N ਹੁੰਦੀ ਹੈ।"
  },
  'thevenin_to_norton': {
    id: 'thevenin_to_norton',
    name: 'Thévenin to Norton Equivalent (IN = Vth / Rth)',
    category: 'NETWORK_THEOREMS',
    description: "Converts a Thévenin voltage source with series resistance into an equivalent Norton current source with parallel resistance.",
    latexEquation: "I_N = \\frac{V_{th}}{R_{th}}, \\quad R_N = R_{th}",
    plainEquation: "IN = Vth / Rth (RN = Rth)",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'A',
    variables: [
      { symbol: 'Vth', name: 'Thévenin Voltage (Vth)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Open-circuit Thévenin voltage' },
      { symbol: 'Rth', name: 'Thévenin Resistance (Rth)', dimension: 'RESISTANCE', defaultUnit: 'kOhm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Equivalent internal resistance' }
    ],
    assumptions: ['Linear time-invariant bilateral network', 'Rth > 0 Ω'],
    limitations: ['Only valid for linear circuit representations'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 4.6',
    punjabiExplanation: "ਥੇਵਨਿਨ ਤੋਂ ਨੌਰਟਨ ਬਦਲਾਅ: ਨੌਰਟਨ ਕਰੰਟ IN = Vth / Rth ਹੁੰਦਾ ਹੈ ਅਤੇ ਪੈਰਲਲ ਰੇਜ਼ਿਸਟੈਂਸ RN = Rth ਹੁੰਦੀ ਹੈ।"
  },

  // REM-009 (2026-12-03): formulas the Stage-0 lessons already taught
  // and linked to, registered so those links resolve. Each entry is
  // the exact equation its lesson teaches (same worked examples);
  // the FORMULA has been verified by independent recomputation
  // against the lessons' worked substitutions. Citation details
  // carry the same status as the rest of this registry (see header).
  'charge_q_ne': {
    id: 'charge_q_ne',
    name: 'Charge Quantization (Q = n × e)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates total electric charge as an integer number of elementary charges (electrons or protons).",
    latexEquation: "Q = n \\cdot e",
    plainEquation: "Q = n * e",
    outputDimension: 'CHARGE',
    defaultOutputUnit: 'C',
    variables: [
      { symbol: 'n', name: 'Number of Elementary Charges (n)', dimension: 'DIMENSIONLESS', defaultUnit: 'DIMENSIONLESS', acceptedUnits: ['DIMENSIONLESS'], description: 'Count of excess or deficient electrons (a whole number)' }
    ],
    assumptions: ['e = 1.602176634e-19 C exactly (SI definition)', 'n is an integer count'],
    limitations: ['For macroscopic charges n is astronomically large; the formula states the quantization principle'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਚਾਰਜ ਕੁਆਂਟਾਈਜ਼ੇਸ਼ਨ: ਹਰ ਚਾਰਜ Q = n × e ਹੁੰਦਾ ਹੈ, ਜਿੱਥੇ e ਇੱਕ ਇਲੈਕਟ੍ਰੌਨ ਦਾ ਚਾਰਜ (1.602e-19 C) ਹੈ।"
  },
  'coulombs_law': {
    id: 'coulombs_law',
    name: "Coulomb's Law (F = q1·q2 / (4πε0·εr·r²))",
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the electrostatic force magnitude between two point charges in a dielectric medium.",
    latexEquation: "F_e = \\frac{1}{4 \\pi \\varepsilon_0 \\varepsilon_r} \\frac{|q_1 q_2|}{r^2}",
    plainEquation: "F = (q1 * q2) / (4 * pi * eps0 * eps_r * r^2)",
    outputDimension: 'FORCE',
    defaultOutputUnit: 'N',
    variables: [
      { symbol: 'q1', name: 'First Point Charge (q1)', dimension: 'CHARGE', defaultUnit: 'uC', acceptedUnits: ['C', 'mC', 'uC'], description: 'Magnitude of the first point charge' },
      { symbol: 'q2', name: 'Second Point Charge (q2)', dimension: 'CHARGE', defaultUnit: 'uC', acceptedUnits: ['C', 'mC', 'uC'], description: 'Magnitude of the second point charge' },
      { symbol: 'r', name: 'Separation Distance (r)', dimension: 'LENGTH', defaultUnit: 'm', acceptedUnits: ['m', 'mm'], description: 'Distance between charge centres' },
      { symbol: 'eps_r', name: 'Relative Permittivity (εr)', dimension: 'DIMENSIONLESS', defaultUnit: 'ratio', acceptedUnits: ['ratio', 'DIMENSIONLESS'], description: 'Dielectric constant of the medium (1.0 for vacuum/air)' }
    ],
    assumptions: ['Point charges in a uniform dielectric', 'Electrostatic (stationary) conditions'],
    limitations: ['Returns the force magnitude; like charges repel and unlike charges attract'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਕੂਲੌਮ ਦਾ ਨਿਯਮ: ਦੋ ਚਾਰਜਾਂ ਵਿਚਕਾਰ ਬਲ ਉਹਨਾਂ ਦੇ ਗੁਣਨਫਲ ਦੇ ਸਿੱਧਾ ਅਤੇ ਦੂਰੀ ਦੇ ਵਰਗ ਦੇ ਉਲਟ ਅਨੁਪਾਤੀ ਹੁੰਦਾ ਹੈ।"
  },
  'electric_field_f_q': {
    id: 'electric_field_f_q',
    name: 'Electric Field Strength (E = F / q0)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates electric field strength from the force experienced by a small positive test charge.",
    latexEquation: "E = \\frac{F_e}{q_0}",
    plainEquation: "E = F / q0",
    outputDimension: 'ELECTRIC_FIELD',
    defaultOutputUnit: 'V/m',
    variables: [
      { symbol: 'F', name: 'Electrostatic Force (F)', dimension: 'FORCE', defaultUnit: 'N', acceptedUnits: ['N', 'mN'], description: 'Force acting on the test charge' },
      { symbol: 'q0', name: 'Test Charge (q0)', dimension: 'CHARGE', defaultUnit: 'uC', acceptedUnits: ['C', 'mC', 'uC'], description: 'Magnitude of the positive test charge' }
    ],
    assumptions: ['Test charge small enough not to disturb the field'],
    limitations: ['Returns the field magnitude; direction is along F for a positive test charge'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 1',
    punjabiExplanation: "ਬਿਜਲਈ ਖੇਤਰ: ਪ੍ਰਤੀ ਇਕਾਈ ਟੈਸਟ ਚਾਰਜ 'ਤੇ ਲੱਗਣ ਵਾਲਾ ਬਲ, E = F / q0, ਵੋਲਟ ਪ੍ਰਤੀ ਮੀਟਰ ਵਿੱਚ।"
  },
  'breakdown_voltage': {
    id: 'breakdown_voltage',
    name: 'Dielectric Breakdown Voltage (V = E × d)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the maximum voltage an insulating layer of given thickness can sustain before dielectric breakdown.",
    latexEquation: "V_{\\text{breakdown}} = E_{\\text{breakdown}} \\cdot d",
    plainEquation: "V_breakdown = E_breakdown * d",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'E', name: 'Dielectric Strength (E)', dimension: 'ELECTRIC_FIELD', defaultUnit: 'kV/mm', acceptedUnits: ['V/m', 'kV/mm'], description: 'Breakdown field of the material (FR-4 ≈ 20 kV/mm, air ≈ 3 kV/mm)' },
      { symbol: 'd', name: 'Insulation Thickness (d)', dimension: 'LENGTH', defaultUnit: 'mm', acceptedUnits: ['m', 'mm'], description: 'Thickness of the insulating layer' }
    ],
    assumptions: ['Uniform field across a uniform layer', 'Room-temperature dielectric strength value'],
    limitations: ['Real breakdown depends on defects, humidity, waveform and ageing; design with a safety margin'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Scherz & Monk, Practical Electronics for Inventors, 4th Ed., Ch. 2',
    punjabiExplanation: "ਬ੍ਰੇਕਡਾਊਨ ਵੋਲਟੇਜ: ਕੋਈ ਇੰਸੂਲੇਟਰ ਵੱਧ ਤੋਂ ਵੱਧ V = E × d ਵੋਲਟੇਜ ਸਹਿ ਸਕਦਾ ਹੈ, ਜਿੱਥੇ E ਉਸ ਦੀ ਡਾਈਇਲੈਕਟ੍ਰਿਕ ਤਾਕਤ ਹੈ।"
  },
  'capacitance_parallel_plate': {
    id: 'capacitance_parallel_plate',
    name: 'Parallel-Plate Capacitance (C = εr·ε0·A / d)',
    category: 'CAPACITORS_TIMING',
    description: "Calculates the capacitance of a parallel-plate capacitor with a dielectric layer.",
    latexEquation: "C = \\varepsilon_r \\varepsilon_0 \\frac{A}{d}",
    plainEquation: "C = eps_r * eps_0 * A / d",
    outputDimension: 'CAPACITANCE',
    defaultOutputUnit: 'F',
    variables: [
      { symbol: 'eps_r', name: 'Relative Permittivity (εr)', dimension: 'DIMENSIONLESS', defaultUnit: 'ratio', acceptedUnits: ['ratio', 'DIMENSIONLESS'], description: 'Dielectric constant (FR-4 ≈ 4.4, air ≈ 1.0)' },
      { symbol: 'A', name: 'Plate Overlap Area (A)', dimension: 'AREA', defaultUnit: 'mm2', acceptedUnits: ['m2', 'mm2'], description: 'Overlapping area of the conductive plates' },
      { symbol: 'd', name: 'Dielectric Thickness (d)', dimension: 'LENGTH', defaultUnit: 'mm', acceptedUnits: ['m', 'mm'], description: 'Separation between the plates' }
    ],
    assumptions: ['Plate dimensions much larger than the separation (fringing neglected)', 'Uniform dielectric'],
    limitations: ['Fringing fields add a small extra capacitance in real geometries'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 6',
    punjabiExplanation: "ਪੈਰਲਲ-ਪਲੇਟ ਕਪੈਸਿਟੈਂਸ: C = εr × ε0 × A / d — ਖੇਤਰ ਵੱਧ ਤੇ ਦੂਰੀ ਘੱਟ ਹੋਵੇ ਤਾਂ ਕਪੈਸਿਟੈਂਸ ਵੱਧ ਹੁੰਦੀ ਹੈ।"
  },
  'voltage_work_formula': {
    id: 'voltage_work_formula',
    name: 'Voltage as Work per Unit Charge (V = W / Q)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates electric potential (voltage) from the work done moving a charge — the definition 1 V = 1 J/C.",
    latexEquation: "V = \\frac{W}{Q}",
    plainEquation: "V = W / Q",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'W', name: 'Work / Energy Transferred (W)', dimension: 'ENERGY', defaultUnit: 'J', acceptedUnits: ['J', 'mJ', 'Wh'], description: 'Work done moving the charge' },
      { symbol: 'Q', name: 'Charge Moved (Q)', dimension: 'CHARGE', defaultUnit: 'C', acceptedUnits: ['C', 'mC', 'uC', 'Ah', 'mAh'], description: 'Quantity of charge moved' }
    ],
    assumptions: ['Work measured against a uniform potential difference'],
    limitations: ['Q cannot be zero'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਵੋਲਟੇਜ ਦੀ ਪਰਿਭਾਸ਼ਾ: V = W / Q — ਇੱਕ ਕੂਲੌਮ ਚਾਰਜ ਨੂੰ ਲਿਜਾਣ ਵਿੱਚ ਕੀਤਾ ਕੰਮ ਹੀ ਵੋਲਟੇਜ ਹੈ (1 V = 1 J/C)।"
  },
  'energy_stored_capacitor': {
    id: 'energy_stored_capacitor',
    name: 'Energy Stored in a Capacitor (U = ½·C·V²)',
    category: 'CAPACITORS_TIMING',
    description: "Calculates the electrostatic energy stored in a charged capacitor.",
    latexEquation: "U_C = \\frac{1}{2} C V^2",
    plainEquation: "U = 0.5 * C * V^2",
    outputDimension: 'ENERGY',
    defaultOutputUnit: 'J',
    variables: [
      { symbol: 'C', name: 'Capacitance (C)', dimension: 'CAPACITANCE', defaultUnit: 'uF', acceptedUnits: ['F', 'mF', 'uF', 'nF', 'pF'], description: 'Capacitor value' },
      { symbol: 'V', name: 'Voltage Across Capacitor (V)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Final charged voltage' }
    ],
    assumptions: ['Ideal linear capacitor', 'Energy stored in the electric field'],
    limitations: ['Real capacitors lose some energy to ESR during charge/discharge'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 6',
    punjabiExplanation: "ਕਪੈਸਿਟਰ ਵਿੱਚ ਸਟੋਰ ਊਰਜਾ: U = ½ × C × V² ਜੂਲ — ਵੋਲਟੇਜ ਦੁੱਗਣੀ ਹੋਵੇ ਤਾਂ ਊਰਜਾ ਚਾਰ ਗੁਣਾ।"
  },
  'resistance_geometry_formula': {
    id: 'resistance_geometry_formula',
    name: 'Resistance from Geometry (R = ρ·L / A)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the resistance of a uniform conductor from its material resistivity, length and cross-sectional area.",
    latexEquation: "R = \\rho \\cdot \\frac{L}{A}",
    plainEquation: "R = rho * L / A",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'rho', name: 'Material Resistivity (ρ)', dimension: 'RESISTIVITY', defaultUnit: 'ohm*m', acceptedUnits: ['ohm*m'], description: 'Copper 1.724e-8 Ω·m, aluminium 2.82e-8 Ω·m at 20 °C' },
      { symbol: 'L', name: 'Conductor Length (L)', dimension: 'LENGTH', defaultUnit: 'm', acceptedUnits: ['m', 'mm'], description: 'Length of the conductor' },
      { symbol: 'A', name: 'Cross-Sectional Area (A)', dimension: 'AREA', defaultUnit: 'mm2', acceptedUnits: ['m2', 'mm2'], description: 'Uniform cross-section of the conductor' }
    ],
    assumptions: ['Uniform cross-section and material', 'Constant temperature'],
    limitations: ['Resistivity changes with temperature (see the temperature-resistance formula)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਤਾਰ ਦੀ ਰੇਜ਼ਿਸਟੈਂਸ: R = ρ × L / A — ਲੰਬੀ ਤੇ ਪਤਲੀ ਤਾਰ ਦੀ ਰੇਜ਼ਿਸਟੈਂਸ ਜ਼ਿਆਦਾ ਹੁੰਦੀ ਹੈ।"
  },
  'resistivity_definition': {
    id: 'resistivity_definition',
    name: 'Resistivity from Measurement (ρ = R·A / L)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates a material's resistivity from a measured resistance and the sample's geometry.",
    latexEquation: "\\rho = R \\cdot \\frac{A}{L}",
    plainEquation: "rho = R * A / L",
    outputDimension: 'RESISTIVITY',
    defaultOutputUnit: 'ohm*m',
    variables: [
      { symbol: 'R', name: 'Measured Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Resistance measured across the sample' },
      { symbol: 'A', name: 'Cross-Sectional Area (A)', dimension: 'AREA', defaultUnit: 'mm2', acceptedUnits: ['m2', 'mm2'], description: 'Uniform cross-section of the sample' },
      { symbol: 'L', name: 'Sample Length (L)', dimension: 'LENGTH', defaultUnit: 'm', acceptedUnits: ['m', 'mm'], description: 'Length between the measurement points' }
    ],
    assumptions: ['Uniform cross-section and material'],
    limitations: ['Contact resistance in a 2-wire measurement inflates the result (see the two-wire error formula)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਰੇਜ਼ਿਸਟਿਵਿਟੀ: ρ = R × A / L — ਇਹ ਪਦਾਰਥ ਦੀ ਆਪਣੀ ਖ਼ਾਸੀਅਤ ਹੈ, ਨਮੂਨੇ ਦੇ ਆਕਾਰ 'ਤੇ ਨਿਰਭਰ ਨਹੀਂ ਕਰਦੀ।"
  },
  'conductance_definition': {
    id: 'conductance_definition',
    name: 'Conductance (G = 1 / R)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates electrical conductance, the reciprocal of resistance, in siemens.",
    latexEquation: "G = \\frac{1}{R}",
    plainEquation: "G = 1 / R",
    outputDimension: 'CONDUCTANCE',
    defaultOutputUnit: 'S',
    variables: [
      { symbol: 'R', name: 'Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Resistance of the element' }
    ],
    assumptions: ['Linear ohmic element'],
    limitations: ['R cannot be zero (a perfect short has infinite conductance)'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2',
    punjabiExplanation: "ਕੰਡਕਟੈਂਸ: G = 1 / R ਸੀਮੈਂਸ ਵਿੱਚ — ਰੇਜ਼ਿਸਟੈਂਸ ਦਾ ਉਲਟਾ; ਪੈਰਲਲ ਸਰਕਟਾਂ ਵਿੱਚ ਕੰਡਕਟੈਂਸ ਸਿੱਧੀਆਂ ਜੁੜਦੀਆਂ ਹਨ।"
  },
  'current_average': {
    id: 'current_average',
    name: 'Average Current (I = Q / t)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the average current from the total charge transferred over a time interval.",
    latexEquation: "I_{\\text{avg}} = \\frac{Q}{t}",
    plainEquation: "I_avg = Q / t",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'A',
    variables: [
      { symbol: 'Q', name: 'Total Charge Transferred (Q)', dimension: 'CHARGE', defaultUnit: 'C', acceptedUnits: ['C', 'mC', 'uC', 'Ah', 'mAh'], description: 'Charge that flowed during the interval' },
      { symbol: 't', name: 'Time Interval (t)', dimension: 'TIME', defaultUnit: 's', acceptedUnits: ['s', 'ms', 'h'], description: 'Duration of the interval' }
    ],
    assumptions: ['Average over the whole interval'],
    limitations: ['Instantaneous current may vary inside the interval; this is the mean value'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਔਸਤ ਕਰੰਟ: I = Q / t — ਜਿੰਨਾ ਚਾਰਜ ਜਿੰਨੇ ਸਮੇਂ ਵਿੱਚ ਲੰਘਿਆ, ਉਹੀ ਔਸਤ ਕਰੰਟ ਹੈ।"
  },
  'current_density': {
    id: 'current_density',
    name: 'Current Density (J = I / A)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates uniform current density in a conductor — the quantity that decides heating and trace/wire sizing.",
    latexEquation: "J = \\frac{I}{A}",
    plainEquation: "J = I / A",
    outputDimension: 'CURRENT_DENSITY',
    defaultOutputUnit: 'A/m2',
    variables: [
      { symbol: 'I', name: 'Total Current (I)', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA', 'uA'], description: 'Current flowing through the cross-section' },
      { symbol: 'A', name: 'Cross-Sectional Area (A)', dimension: 'AREA', defaultUnit: 'mm2', acceptedUnits: ['m2', 'mm2'], description: 'Area perpendicular to current flow' }
    ],
    assumptions: ['Uniform distribution across the section (DC / low frequency)'],
    limitations: ['At high frequency the skin effect crowds current toward the surface, raising the effective density'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਕਰੰਟ ਘਣਤਾ: J = I / A — ਪ੍ਰਤੀ ਵਰਗ ਮਿਲੀਮੀਟਰ ਕਰੰਟ; ਇਹੀ ਤਾਰ ਦੇ ਗਰਮ ਹੋਣ ਦਾ ਫੈਸਲਾ ਕਰਦੀ ਹੈ।"
  },
  'drift_velocity': {
    id: 'drift_velocity',
    name: 'Electron Drift Velocity (v = I / (n·e·A))',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the average drift velocity of electrons in a conductor (surprisingly slow — signals travel by field, not by electron motion).",
    latexEquation: "v_d = \\frac{I}{n \\cdot e \\cdot A}",
    plainEquation: "v_d = I / (n * e * A)",
    outputDimension: 'VELOCITY',
    defaultOutputUnit: 'm/s',
    variables: [
      { symbol: 'I', name: 'Conductor Current (I)', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA'], description: 'Current in the conductor' },
      { symbol: 'n', name: 'Free Electron Density (n)', dimension: 'CARRIER_DENSITY', defaultUnit: 'per_m3', acceptedUnits: ['per_m3'], description: 'Copper: 8.49e28 electrons/m³' },
      { symbol: 'A', name: 'Cross-Sectional Area (A)', dimension: 'AREA', defaultUnit: 'mm2', acceptedUnits: ['m2', 'mm2'], description: 'Conductor cross-section' }
    ],
    assumptions: ['e = 1.602176634e-19 C', 'Uniform current density'],
    limitations: ['Drift velocity is the tiny average drift; individual electron speeds are far higher and random'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਡ੍ਰਿਫਟ ਵੇਗ: ਇਲੈਕਟ੍ਰੌਨ ਬਹੁਤ ਹੌਲੀ ਸਰਕਦੇ ਹਨ (v = I / (n·e·A)); ਸਿਗਨਲ ਖੇਤਰ ਰਾਹੀਂ ਤੇਜ਼ ਜਾਂਦਾ ਹੈ, ਇਲੈਕਟ੍ਰੌਨ ਰਾਹੀਂ ਨਹੀਂ।"
  },
  'dc_energy_formula': {
    id: 'dc_energy_formula',
    name: 'DC Electrical Energy (W = V × I × t)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the energy transferred by a constant DC voltage and current over a time interval.",
    latexEquation: "W = V \\cdot I \\cdot t",
    plainEquation: "W = V * I * t",
    outputDimension: 'ENERGY',
    defaultOutputUnit: 'J',
    variables: [
      { symbol: 'V', name: 'DC Voltage (V)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Constant voltage during the interval' },
      { symbol: 'I', name: 'DC Current (I)', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA', 'uA'], description: 'Constant current during the interval' },
      { symbol: 't', name: 'Time Duration (t)', dimension: 'TIME', defaultUnit: 's', acceptedUnits: ['s', 'ms', 'h'], description: 'How long the power flows (1 kWh = 3.6 MJ)' }
    ],
    assumptions: ['Constant V and I over the interval'],
    limitations: ['For varying waveforms, integrate p(t) = v(t)·i(t) instead'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਬਿਜਲਈ ਊਰਜਾ: W = V × I × t ਜੂਲ — ਪਾਵਰ × ਸਮਾਂ ਹੀ ਊਰਜਾ ਹੈ (1 kWh = 36 ਲੱਖ ਜੂਲ)।"
  },
  'voltage_from_pr': {
    id: 'voltage_from_pr',
    name: 'Voltage from Power & Resistance (V = √(P·R))',
    category: 'ELECTRICAL_BASICS',
    description: "Ohm-power wheel: calculates the voltage across a resistive load from its power dissipation and resistance.",
    latexEquation: "V = \\sqrt{P \\cdot R}",
    plainEquation: "V = sqrt(P * R)",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'P', name: 'Power Dissipated (P)', dimension: 'POWER', defaultUnit: 'W', acceptedUnits: ['W', 'mW', 'kW'], description: 'Power absorbed by the load' },
      { symbol: 'R', name: 'Load Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Resistance of the load' }
    ],
    assumptions: ['Purely resistive load', 'RMS values for AC'],
    limitations: ['Returns the voltage magnitude'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 4',
    punjabiExplanation: "ਓਮ-ਪਾਵਰ ਚੱਕਰ: V = √(P × R) — ਪਾਵਰ ਅਤੇ ਰੇਜ਼ਿਸਟੈਂਸ ਤੋਂ ਵੋਲਟੇਜ ਪਤਾ ਕਰੋ।"
  },
  'current_from_pr': {
    id: 'current_from_pr',
    name: 'Current from Power & Resistance (I = √(P/R))',
    category: 'ELECTRICAL_BASICS',
    description: "Ohm-power wheel: calculates load current from power dissipation and resistance (the fuse/rating check form).",
    latexEquation: "I = \\sqrt{\\frac{P}{R}}",
    plainEquation: "I = sqrt(P / R)",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'A',
    variables: [
      { symbol: 'P', name: 'Power Dissipated (P)', dimension: 'POWER', defaultUnit: 'W', acceptedUnits: ['W', 'mW', 'kW'], description: 'Power absorbed by the load' },
      { symbol: 'R', name: 'Load Resistance (R)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Resistance of the load' }
    ],
    assumptions: ['Purely resistive load', 'RMS values for AC'],
    limitations: ['Returns the current magnitude'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 4',
    punjabiExplanation: "ਓਮ-ਪਾਵਰ ਚੱਕਰ: I = √(P / R) — ਕਿਸੇ ਰੇਟਿੰਗ ਵਾਲੇ ਲੋਡ ਦਾ ਵੱਧ ਤੋਂ ਵੱਧ ਕਰੰਟ ਪਤਾ ਕਰੋ।"
  },
  'resistance_from_vp': {
    id: 'resistance_from_vp',
    name: 'Resistance from Voltage & Power (R = V² / P)',
    category: 'ELECTRICAL_BASICS',
    description: "Ohm-power wheel: calculates the operating (hot) resistance of a load from its rated voltage and power.",
    latexEquation: "R = \\frac{V^2}{P}",
    plainEquation: "R = V^2 / P",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'V', name: 'Operating Voltage (V)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Nominal voltage across the load' },
      { symbol: 'P', name: 'Rated Power (P)', dimension: 'POWER', defaultUnit: 'W', acceptedUnits: ['W', 'mW', 'kW'], description: 'Power rating at that voltage' }
    ],
    assumptions: ['Purely resistive load at its operating point'],
    limitations: ['Gives the hot operating resistance; cold resistance of lamps/heaters is much lower'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 4',
    punjabiExplanation: "ਓਮ-ਪਾਵਰ ਚੱਕਰ: R = V² / P — ਜਿਵੇਂ 230 V, 2000 W ਕੇਟਲੀ ਦੀ ਗਰਮ ਰੇਜ਼ਿਸਟੈਂਸ ≈ 26.5 Ω।"
  },
  'terminal_voltage_emf': {
    id: 'terminal_voltage_emf',
    name: 'Terminal Voltage of a Real Source (VT = EMF − I·Rint)',
    category: 'POWER_SUPPLIES',
    description: "Calculates the voltage a real source (battery/supply) delivers at its terminals under load, after its internal resistance drop.",
    latexEquation: "V_T = \\mathcal{E} - I \\cdot R_{\\text{int}}",
    plainEquation: "V_T = EMF - I * R_int",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'EMF', name: 'Source EMF (ℰ)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Open-circuit voltage of the source' },
      { symbol: 'I', name: 'Load Current (I)', dimension: 'CURRENT', defaultUnit: 'A', acceptedUnits: ['A', 'mA', 'uA'], description: 'Current drawn from the source' },
      { symbol: 'Rint', name: 'Internal Resistance (Rint)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'mOhm'], description: 'Source internal resistance' }
    ],
    assumptions: ['Discharge (load) direction; for charging use VT = EMF + I·Rint'],
    limitations: ['At very heavy load the linear model overstates the drop; real sources also current-limit'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 2',
    punjabiExplanation: "ਟਰਮੀਨਲ ਵੋਲਟੇਜ: VT = EMF − I × Rint — ਲੋਡ ਵਧੇ ਤਾਂ ਬੈਟਰੀ ਦੀ ਵੋਲਟੇਜ ਅੰਦਰੂਨੀ ਰੇਜ਼ਿਸਟੈਂਸ ਕਾਰਨ ਡਿੱਗਦੀ ਹੈ।"
  },
  'loop_current': {
    id: 'loop_current',
    name: 'Total Loop Current (I = EMF / (Rint + 2·Rwire + Rload))',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the current in a complete real-world loop: source internal resistance, both wire runs, and the load in series.",
    latexEquation: "I = \\frac{\\mathcal{E}}{R_{\\text{int}} + 2 R_{\\text{wire}} + R_{\\text{load}}}",
    plainEquation: "I = EMF / (R_int + 2*R_wire + R_load)",
    outputDimension: 'CURRENT',
    defaultOutputUnit: 'A',
    variables: [
      { symbol: 'EMF', name: 'Source EMF (ℰ)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Open-circuit source voltage' },
      { symbol: 'Rint', name: 'Internal Resistance (Rint)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'mOhm'], description: 'Source internal resistance' },
      { symbol: 'Rwire', name: 'Single Wire Resistance (Rwire)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'mOhm'], description: 'Resistance of ONE wire run (counted twice: out and back)' },
      { symbol: 'Rload', name: 'Load Resistance (Rload)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm'], description: 'Load resistance' }
    ],
    assumptions: ['Single series loop', 'Both wire runs have equal resistance'],
    limitations: ['Total loop resistance cannot be zero'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 2',
    punjabiExplanation: "ਪੂਰੇ ਲੂਪ ਦਾ ਕਰੰਟ: I = EMF / (Rint + 2×Rwire + Rload) — ਸਰੋਤ, ਦੋਵੇਂ ਤਾਰਾਂ ਅਤੇ ਲੋਡ ਸਭ ਸੀਰੀਜ਼ ਵਿੱਚ।"
  },
  'temp_resistance_linear': {
    id: 'temp_resistance_linear',
    name: 'Resistance vs Temperature (R(T) = R0·[1 + α·(T − T0)])',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates a conductor's resistance at a new temperature from its reference resistance and temperature coefficient.",
    latexEquation: "R(T) = R_0 \\left[ 1 + \\alpha_0 (T - T_0) \\right]",
    plainEquation: "R(T) = R0 * (1 + alpha * (T - T0))",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'R0', name: 'Reference Resistance (R0)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'MOhm', 'mOhm'], description: 'Resistance at the reference temperature' },
      { symbol: 'alpha', name: 'Temperature Coefficient (α)', dimension: 'TEMP_COEFF', defaultUnit: 'perDegC', acceptedUnits: ['perDegC'], description: 'Copper ≈ 0.00393 /°C, aluminium ≈ 0.00403 /°C' },
      { symbol: 'T_op', name: 'Operating Temperature (T)', dimension: 'TEMPERATURE', defaultUnit: 'degC', acceptedUnits: ['degC'], description: 'Temperature at which resistance is wanted' },
      { symbol: 'T_ref', name: 'Reference Temperature (T0)', dimension: 'TEMPERATURE', defaultUnit: 'degC', acceptedUnits: ['degC'], description: 'Temperature at which R0 was measured (usually 20 °C)' }
    ],
    assumptions: ['Linear approximation around T0', 'Constant α over the range'],
    limitations: ['The linear model is not valid when α·(T − T0) approaches −1, and α itself drifts over wide ranges'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Boylestad, Introductory Circuit Analysis, 13th Ed., Ch. 3',
    punjabiExplanation: "ਤਾਪਮਾਨ ਨਾਲ ਰੇਜ਼ਿਸਟੈਂਸ: R(T) = R0 × [1 + α × (T − T0)] — ਤਾਂਬਾ ਗਰਮ ਹੋਵੇ ਤਾਂ ਰੇਜ਼ਿਸਟੈਂਸ ਵਧਦੀ ਹੈ।"
  },
  'thermal_ohms_law': {
    id: 'thermal_ohms_law',
    name: "Thermal Ohm's Law (Tj = Ta + P × RθJA)",
    category: 'POWER_SUPPLIES',
    description: "Calculates a component's junction temperature from dissipated power and junction-to-ambient thermal resistance.",
    latexEquation: "T_J = T_A + P \\cdot R_{\\theta JA}",
    plainEquation: "T_J = T_A + P * R_theta_JA",
    outputDimension: 'TEMPERATURE',
    defaultOutputUnit: 'degC',
    variables: [
      { symbol: 'P', name: 'Dissipated Power (P)', dimension: 'POWER', defaultUnit: 'W', acceptedUnits: ['W', 'mW', 'kW'], description: 'Power turned into heat in the component' },
      { symbol: 'Rtheta', name: 'Thermal Resistance (RθJA)', dimension: 'THERMAL_RESISTANCE', defaultUnit: 'degC/W', acceptedUnits: ['degC/W'], description: 'Junction-to-ambient thermal resistance from the datasheet (or including heatsink)' },
      { symbol: 'Ta', name: 'Ambient Temperature (Ta)', dimension: 'TEMPERATURE', defaultUnit: 'degC', acceptedUnits: ['degC'], description: 'Surrounding air temperature' }
    ],
    assumptions: ['Steady-state thermal equilibrium', 'Constant thermal resistance'],
    limitations: ['RθJA depends strongly on PCB copper, airflow and mounting; datasheet values assume a stated test board'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Scherz & Monk, Practical Electronics for Inventors, 4th Ed., Ch. 4',
    punjabiExplanation: "ਥਰਮਲ ਓਮ ਨਿਯਮ: Tj = Ta + P × RθJA — ਪਾਵਰ × ਥਰਮਲ ਰੇਜ਼ਿਸਟੈਂਸ = ਤਾਪਮਾਨ ਵਾਧਾ; ਹੀਟਸਿੰਕ Rθ ਘਟਾਉਂਦਾ ਹੈ।"
  },
  'two_wire_error': {
    id: 'two_wire_error',
    name: 'Two-Wire Measurement Error (Rmeas = RDUT + 2·Rlead + 2·Rcontact)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates what a 2-wire ohmmeter actually displays: the true resistance plus both test leads and both probe contacts in series.",
    latexEquation: "R_{\\text{meas}} = R_{\\text{DUT}} + 2 R_{\\text{lead}} + 2 R_{\\text{contact}}",
    plainEquation: "R_meas = R_DUT + 2*R_lead + 2*R_contact",
    outputDimension: 'RESISTANCE',
    defaultOutputUnit: 'ohm',
    variables: [
      { symbol: 'RDUT', name: 'True Resistance (RDUT)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'kOhm', 'mOhm'], description: 'Actual resistance of the device under test' },
      { symbol: 'Rlead', name: 'Single Lead Resistance (Rlead)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'mOhm'], description: 'Resistance of one test lead (≈ 0.1–0.3 Ω)' },
      { symbol: 'Rcontact', name: 'Single Contact Resistance (Rcontact)', dimension: 'RESISTANCE', defaultUnit: 'ohm', acceptedUnits: ['ohm', 'mOhm'], description: 'Probe-tip contact resistance at one end (≈ 0.05–0.2 Ω)' }
    ],
    assumptions: ['Both leads and both contacts contribute equally'],
    limitations: ['Explains why sub-ohm work needs 4-wire (Kelvin) measurement, which removes these terms'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Horowitz & Hill, The Art of Electronics, 3rd Ed., Ch. 1',
    punjabiExplanation: "2-ਵਾਇਰ ਗਲਤੀ: ਮੀਟਰ RDUT + 2×ਲੀਡ + 2×ਕਾਂਟੈਕਟ ਵਿਖਾਉਂਦਾ ਹੈ — ਛੋਟੀਆਂ ਰੇਜ਼ਿਸਟੈਂਸਾਂ ਲਈ 4-ਵਾਇਰ (Kelvin) ਵਰਤੋਂ।"
  },
  'voltage_two_points': {
    id: 'voltage_two_points',
    name: 'Voltage Between Two Points (VAB = VA − VB)',
    category: 'ELECTRICAL_BASICS',
    description: "Calculates the double-subscript voltage between two nodes from their potentials relative to the reference.",
    latexEquation: "V_{AB} = V_A - V_B",
    plainEquation: "V_AB = V_A - V_B",
    outputDimension: 'VOLTAGE',
    defaultOutputUnit: 'V',
    variables: [
      { symbol: 'VA', name: 'Potential at A (VA)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Potential of node A relative to reference (red probe point)' },
      { symbol: 'VB', name: 'Potential at B (VB)', dimension: 'VOLTAGE', defaultUnit: 'V', acceptedUnits: ['V', 'mV', 'kV'], description: 'Potential of node B relative to reference (black probe point)' }
    ],
    assumptions: ['Both potentials measured against the same reference'],
    limitations: ['Sign matters: VBA = −VAB'],
    sourceStatus: 'FORMULA-VERIFIED',
    sourceCitation: 'Alexander & Sadiku, Fundamentals of Electric Circuits, 7th Ed., Ch. 1',
    punjabiExplanation: "ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰ ਵੋਲਟੇਜ: VAB = VA − VB — ਪਹਿਲਾ ਅੱਖਰ ਲਾਲ ਪ੍ਰੋਬ, ਦੂਜਾ ਕਾਲਾ ਪ੍ਰੋਬ।"
  }
};
