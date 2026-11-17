import { CurriculumLesson } from '../../types';

export const ch3_lesson7_voltage_divider: CurriculumLesson = {
  id: 'ch3_l7_voltage_divider',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 7: The Voltage Divider',
  shortDescription: 'Master the fundamental voltage divider: mathematical derivation, potentiometer architectures, analog sensor signal conditioning (LDRs, thermistors), ADC voltage scaling, and divider design rules.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Derive the standard unloaded voltage divider equation V_out = V_in · [R2 / (R1 + R2)] from Ohm’s Law and KVL.',
    'Extend voltage division principles to multi-resistor tap ladders.',
    'Explain how potentiometers function as continuously adjustable three-terminal voltage dividers.',
    'Design sensor conditioning circuits using resistive sensors (photocells, NTC thermistors, strain gauges).',
    'Calculate proper resistor values to scale high input voltages (e.g. 12V/24V) down to microcontroller ADC input ranges (3.3V/5.0V).'
  ],
  prerequisites: ['ch3_l4_series_circuits', 'ch3_l6_series_parallel_reduction'],
  whyItMatters: 'The voltage divider is the most ubiquitous sub-circuit in all of electronics. It forms the core of potentiometer volume controls, analog sensor front-ends, microcontroller ADC input scalers, and reference voltage bias networks.',
  intuitionAnalogy: 'Think of a tall mechanical ruler standing vertically against a wall: if you place a marker halfway up the ruler, it measures exactly 50% of the total height. If you slide the marker 3/4 of the way up, it captures 75% of the height. A voltage divider splits electrical potential in direct proportion to the resistance ratio.',
  microscopicPhysics: 'A steady electric field is established across the series resistive chain. Because charge neutrality enforces equal drift current through both resistors, the potential drops linearly across each resistive segment in direct proportion to its length and resistivity: dV/dx = -E = -I·(ρ/A). The output node taps the electrostatic potential at the boundary between the two resistive regions.',
  formalDefinition: 'A voltage divider is a linear series circuit of two or more passive resistive elements that produces an output potential (V_out) that is a precise mathematical fraction of its input potential (V_in), determined by the ratio of the tapped resistance to the total series resistance.',
  coreTheory: 'Key governing principles of unloaded voltage dividers:\n1. Fundamental Formula: For two series resistors R1 (top/pull-up) and R2 (bottom/pull-down) connected across V_in: V_out = V_in · [R2 / (R1 + R2)].\n2. Transfer Ratio: The transfer ratio α = V_out / V_in = R2 / (R1 + R2) is always strictly between 0 and 1.\n3. Quiescent Current / Bleeder Current: The unloaded divider draws a continuous quiescent bias current I_q = V_in / (R1 + R2) from the supply.\n4. Design Trade-Off: Low resistor values (e.g. 100 Ω) yield low output impedance but waste substantial battery power (P = V²/R_total). High resistor values (e.g. 1 MΩ) conserve power but make the divider extremely vulnerable to ADC input loading and parasitic noise pickup.\n5. Multi-Tap Divider: For n series resistors, the voltage across any resistor R_k is V_k = V_in · [R_k / ∑ R_i].',
  mathematicalModel: [
    {
      id: 'eq-ch3-7-vdiv-standard',
      name: 'Unloaded Two-Resistor Voltage Divider Formula',
      latex: 'V_{\\text{out}} = V_{\\text{in}} \\cdot \\left( \\frac{R_2}{R_1 + R_2} \\right)',
      plain: 'V_out = V_in * (R2 / (R1 + R2))',
      variables: [
        { symbol: 'V_out', meaning: 'Output Voltage at Midpoint Node', unit: 'Volts (V)' },
        { symbol: 'V_in', meaning: 'Input Applied Voltage', unit: 'Volts (V)' },
        { symbol: 'R_1', meaning: 'Top / High-Side Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'R_2', meaning: 'Bottom / Low-Side Resistor (to Ground)', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'V_out = 12.0V * [ 10 kΩ / (20 kΩ + 10 kΩ) ] = 12.0V * (10 / 30) = 4.00 V',
      result: '4.00 Volts',
      calculatorFormulaId: 'voltage-divider'
    },
    {
      id: 'eq-ch3-7-vdiv-quiescent',
      name: 'Divider Quiescent Current & Power',
      latex: 'I_q = \\frac{V_{\\text{in}}}{R_1 + R_2}, \\quad P_{\\text{static}} = \\frac{V_{\\text{in}}^2}{R_1 + R_2}',
      plain: 'I_q = V_in / (R1 + R2), P_static = V_in^2 / (R1 + R2)',
      variables: [
        { symbol: 'I_q', meaning: 'Quiescent Bleeder Current', unit: 'Amperes (A)' },
        { symbol: 'P_static', meaning: 'Static Continuous Power Dissipated', unit: 'Watts (W)' }
      ],
      workedSubstitution: 'I_q = 12V / 30,000Ω = 0.40 mA; P_static = (12)^2 / 30,000 = 4.8 mW',
      result: '0.40 mA (4.8 mW)'
    }
  ],
  derivationSteps: [
    'Connect resistors R1 and R2 in series across input voltage source V_in.',
    'Under unloaded conditions (no current leaves the output terminal, I_out = 0), the exact same current I flows through both R1 and R2: I = I_q.',
    'By Ohm’s Law across the total series string: I_q = V_in / (R1 + R2).',
    'The output voltage V_out is defined as the potential difference across R2: V_out = I_q · R2.',
    'Substitute the expression for I_q: V_out = [V_in / (R1 + R2)] · R2.',
    'Rearranging gives the universal voltage divider equation: V_out = V_in · [R2 / (R1 + R2)] (Q.E.D.).'
  ],
  assumptions: [
    'Zero load current drawn from the output tap (R_load → ∞).',
    'Resistors are linear and temperature-stable.'
  ],
  workedExample: {
    problemStatement: 'You need to interface a 12.0 V lead-acid automotive battery monitor with a 3.3V microcontroller ADC input. The maximum battery voltage during alternator charging can reach 15.0 V. (a) Design a voltage divider using standard resistors that scales 15.0 V down to exactly 3.0 V (leaving 0.3V margin below 3.3V). (b) Select standard E24 resistor values such that total quiescent current drawn from the battery is approximately 1.0 mA. (c) Calculate the exact output voltage for a nominal 12.0 V battery state and a fully charged 14.4 V state. (d) Calculate static power consumption.',
    givenValues: {
      'Maximum Battery Input (V_in_max)': '15.0 V',
      'Target Maximum Output (V_out_max)': '3.0 V',
      'Target Quiescent Current (I_q)': '~1.0 mA',
      'Nominal Battery Voltage': '12.0 V'
    },
    stepByStepSolution: [
      'Step 1: Calculate the required divider ratio α: α = V_out / V_in = 3.0 V / 15.0 V = 0.200 (1/5th).',
      'Step 2: Calculate total divider resistance for 1.0 mA current: R_total = V_in_max / I_q = 15.0 V / 1.0 mA = 15.0 kΩ.',
      'Step 3: Calculate individual resistor values: R2 = α · R_total = 0.200 · 15.0 kΩ = 3.0 kΩ. R1 = R_total - R2 = 15.0 kΩ - 3.0 kΩ = 12.0 kΩ.',
      'Step 4: Check standard values: Both 12.0 kΩ and 3.0 kΩ are standard 1% E96 values (1% tolerance parts come from the E96 series; E24 is the 5% series)!',
      'Step 5: Verify exact divider ratio: α = 3.0 / (12.0 + 3.0) = 3.0 / 15.0 = 0.2000.',
      'Step 6: Calculate output voltage for nominal 12.0 V battery: V_out = 12.0 V · 0.200 = 2.40 V.',
      'Step 7: Calculate output voltage for fully charged 14.4 V battery: V_out = 14.4 V · 0.200 = 2.88 V (Safely below 3.3V ADC limit).',
      'Step 8: Calculate static power at 15.0 V: P = (15.0 V)² / 15.0 kΩ = 225 / 15,000 = 0.015 W = 15.0 mW.'
    ],
    finalAnswer: 'Selected R1 = 12.0 kΩ, R2 = 3.0 kΩ; V_out(15V) = 3.00 V, V_out(12V) = 2.40 V; Static Power = 15 mW'
  },
  circuitDiagram: {
    title: 'Microcontroller ADC Input Voltage Divider & Potentiometer',
    circuitId: 'ch3-voltage-divider-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ Raw Input Voltage: V_in = 12V to 15V ]
                       |
                     +---+
                     |   |  R1 = 12.0 kΩ (High-Side Resistor)
                     |   |  Drops (V_in - V_out)
                     +---+
                       |
                       +-------------------> [ Scaled Output V_out = 0.2 · V_in ]
                       |                     (Connected to High-Z Microcontroller ADC)
                     +---+
                     |   |  R2 = 3.0 kΩ (Low-Side Resistor)
                     |   |  Taps V_out across its terminals
                     +---+
                       |
      [ Reference Ground: 0.0 V ]
      
      POTENTIOMETER EQUIVALENT (3-Terminal Variable Divider):
          Terminal 1 (V_in) ---> [ === Top Track: R1 === ]
                                         ^ Wiper (V_out)
          Terminal 2 (GND)  ---> [ === Bottom Track: R2 == ]`,
    schematicNodes: [
      'Node 1: Raw Input Battery Rail (V_in)',
      'Node 2: Scaled Divider Midpoint (V_out = 2.4V at 12V in)',
      'Node 0: Common System Ground (0.0V)'
    ],
    diagramExplanation: {
      whatItRepresents: 'A standard 2-resistor voltage divider scaling down an automotive voltage rail, alongside the internal equivalent of a 3-terminal potentiometer.',
      keyParts: ['Input Power Rail V_in', 'Top Resistor R1 (12 kΩ)', 'Midpoint Output Tap V_out', 'Bottom Resistor R2 (3 kΩ)', 'Ground Rail (0V)'],
      signalRelationships: 'The output voltage is strictly linear: V_out = 0.200 · V_in. Moving the wiper of a potentiometer varies R1 and R2 inversely, sweeping V_out smoothly from 0V to V_in.',
      whatToNotice: 'The output voltage is taken across R2 (from midpoint to Ground), NOT across R1.',
      commonMistake: 'Inverting the formula and using R1/(R1+R2), which calculates the voltage drop across R1 rather than the potential at the output node relative to ground.'
    }
  },
  visuals: [
    {
      id: "ch3-l07-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The divider as a component: a potentiometer",
      caption: "This rotary potentiometer is a voltage divider in a can: a resistive track with a wiper that taps off any fraction of the input. The fixed two-resistor divider of this lesson is the same idea frozen at one setting.",
      photo: {
        src: "/photos/ch3-l07-potentiometer.jpg",
        alt: "The divider as a component: a potentiometer",
        fileName: "Potentiometer.jpg",
        credit: "Iainf",
        license: "CC BY 2.5",
        licenseUrl: "https://creativecommons.org/licenses/by/2.5",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Potentiometer.jpg",
      },
    },
    {
      id: "ch3-l07-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Two resistors, one tap",
      caption: "With 12 kΩ above and 3.0 kΩ below, the output node sits at the R2 share of the input: 12 V × 3/15 = 2.4 V. Only the ratio matters — double both resistors and V_out is unchanged, though the divider current halves.",
      primary: true,
      diagramId: "ch3-d-voltage-divider",
    },
    {
      id: "ch3-l07-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Sliding the tap",
      caption: "As the wiper travels the track, the resistance below it grows from zero to the full track, and V_out sweeps smoothly from 0 V to V_in. Every fixed divider is one frozen frame of this motion — choose the frame by choosing the ratio.",
      diagramId: "ch3-p-wiper-sweep",
    },
    {
      id: "ch3-l07-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The divider you turn every day",
      caption: "This amplifier's volume knob is a potentiometer divider between the source and the power stage: turn it and you re-ratio the divider, feeding a smaller or larger fraction of the signal onward. Audio pots use a tapered track, but the dividing principle is identical.",
      photo: {
        src: "/photos/ch3-l07-volume-knob.jpg",
        alt: "The divider you turn every day",
        fileName: "Volume control knob and rec out selector knob on Denon PMA-980R audio stereo amplifier (cropped).jpg",
        credit: "Pittigrilli",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Volume_control_knob_and_rec_out_selector_knob_on_Denon_PMA-980R_audio_stereo_amplifier_(cropped).jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Ambient Light Sensor (LDR) Interface: Connect a 10 kΩ Light Dependent Resistor (LDR) as R1 and a fixed 10 kΩ resistor as R2. In bright light (LDR drops to 1 kΩ), V_out rises to 91% of V_cc. In darkness (LDR rises to 100 kΩ), V_out drops to 9% of V_cc.',
    'Potentiometer Volume Controls: An audio volume pot connects Terminal 1 to audio input, Terminal 3 to ground, and the center wiper (Terminal 2) to the amplifier input, allowing continuous adjustment of the signal level from 0% to 100%.'
  ],
  realWorldNonIdeal: [
    'Resistor self-heating at high voltages causes resistance drift according to temperature coefficient of resistance (TCR), leading to slight measurement calibration errors.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble R1 = 12 kΩ and R2 = 3 kΩ on breadboard.',
      'Connect bench power supply set to 12.00 V DC.',
      'Set DMM to DC Volts (V=). Clip Black lead to Ground (Node 0).',
      'Probe input node: verify V_in = 12.00 V.',
      'Probe midpoint node: verify V_out = 2.40 V.',
      'Adjust bench supply to 15.00 V: verify V_out rises precisely to 3.00 V.',
      'Measure voltage across R1 directly: verify V_R1 = 12.00 V (15.0V - 3.0V = 12.0V).'
    ],
    expectedReading: 'V_out = 2.40V at 12.0V in; V_out = 3.00V at 15.0V in.',
    safetyPrecautions: ['Ensure V_out never exceeds the maximum allowable microcontroller ADC input voltage rating (typically VDD + 0.3V).']
  },
  commonMisconceptions: [
    {
      misconception: 'A voltage divider can be used as an efficient power supply to power a 5V motor from a 12V battery.',
      scientificReality: 'A voltage divider has high output impedance. Connecting a low-resistance load like a motor in parallel with R2 drastically alters R2, collapsing V_out, and wastes massive power as heat in R1. Voltage dividers are strictly for signal conditioning, NOT power delivery.'
    },
    {
      misconception: 'Increasing the resistor values in a divider changes the output voltage ratio.',
      scientificReality: 'The output ratio α = R2 / (R1 + R2) depends ONLY on the ratio of resistances, not their absolute values (e.g. 1k/2k, 10k/20k, and 100k/200k all produce the identical 2/3 output voltage).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Divider output voltage measures much lower than calculated formula',
      probableCause: 'The circuit connected to V_out has significant input impedance (loading the divider) or R1 and R2 values were accidentally swapped',
      diagnosticCheck: 'Disconnect the downstream load: if V_out jumps up to calculated value, loading is the cause. Also measure R1 and R2 with power off.',
      remedy: 'Add an op-amp unity-gain voltage follower buffer between the divider output and the load.'
    },
    {
      symptom: 'Potentiometer volume control produces scratchy static noise when turned',
      probableCause: 'Dirty carbon resistive track or oxidized wiper contact in the potentiometer',
      diagnosticCheck: 'Measure wiper resistance to ground while rotating slowly with an analog ohmmeter; look for erratic resistance spikes.',
      remedy: 'Clean potentiometer with specialized electronic contact cleaner spray (e.g. DeoxIT) or replace worn potentiometer.'
    }
  ],
  hardwareApplication: 'Microcontroller analog ADC front-ends, audio volume controls, thermistor temperature sensing, battery state-of-charge monitors, and op-amp reference biases.',
  practiceQuestions: [
    {
      id: 'q-ch3-7-1',
      question: 'A 9.0 V battery is connected to a voltage divider consisting of R1 = 10 kΩ and R2 = 20 kΩ. What is the unloaded output voltage V_out across R2?',
      options: [
        '3.0 V',
        '6.0 V',
        '4.5 V',
        '1.5 V'
      ],
      correctOptionIndex: 1,
      explanation: 'V_out = V_in · [R2 / (R1 + R2)] = 9.0 V · [20k / (10k + 20k)] = 9.0 V · (2/3) = 6.0 V.',
      hint: 'Multiply 9V by 20k / (10k + 20k).'
    },
    {
      id: 'q-ch3-7-2',
      question: 'Why should a voltage divider never be used to step down 12V to 5V to power a 500 mA micro-USB device?',
      options: [
        'Voltage dividers cannot step down DC voltages',
        'The load current causes massive voltage collapse across R1 and wastes enormous power as heat, resulting in near-zero efficiency',
        'Voltage dividers create high-frequency AC oscillation',
        'Resistors destroy DC voltage polarity'
      ],
      correctOptionIndex: 1,
      explanation: 'Drawing 500 mA through R1 would drop huge voltage and dissipate watts of wasted heat. As the device varies its current, V_out would wildly fluctuate. A switching buck regulator or LDO linear regulator must be used for power delivery.',
      hint: 'Think about the loading effect and power dissipation in R1.'
    }
  ],
  challengeProblem: {
    statement: 'An NTC thermistor has a resistance of 10.0 kΩ at 25°C and 2.5 kΩ at 60°C. It is placed in the lower branch (R2) of a voltage divider with a fixed 10.0 kΩ upper resistor (R1) powered by a 5.00 V supply. (a) Calculate V_out at 25°C. (b) Calculate V_out at 60°C. (c) Calculate the temperature sensitivity (ΔV_out / ΔT) in mV/°C over this range.',
    solutionHint: 'Apply V_out = 5.0 · [R_therm / (10k + R_therm)] for both temperatures, then compute (V_60 - V_25) / (60 - 25).',
    numericalAnswer: '(a) V_out(25°C) = 2.50 V; (b) V_out(60°C) = 1.00 V; (c) Sensitivity = (1.00V - 2.50V)/35°C = -42.86 mV/°C.'
  },
  masteryCheck: {
    prompt: 'Derive the voltage divider formula from first principles. Discuss the engineering trade-offs between selecting low-value resistors (e.g. 100 Ω) versus high-value resistors (e.g. 1 MΩ) when designing a battery voltage monitor.',
    rubricCriteria: [
      'Derives V_out = V_in · [R2 / (R1 + R2)] from I = V_in / (R1 + R2) and V_out = I·R2.',
      'Identifies that low resistance values waste excessive battery power through static quiescent current (I_q = V/R).',
      'Identifies that high resistance values increase output impedance, making the output vulnerable to ADC input sampling capacitor loading and external noise pickup.',
      'Recommends an optimal middle ground (e.g. 10 kΩ to 100 kΩ) or buffering with an op-amp.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics',
      author: 'Paul Horowitz & Winfield Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 8,
      sectionTitle: '1.2.3 Voltage Dividers',
      quoteSnippet: 'The voltage divider is one of the most useful subcircuits you will encounter. It produces an output voltage that is a fraction of its input voltage.'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ (Voltage Divider) ਦੋ ਜਾਂ ਦੋ ਤੋਂ ਵੱਧ ਸੀਰੀਜ਼ ਰਜਿਸਟਰਾਂ ਦਾ ਸਰਕਟ ਹੁੰਦਾ ਹੈ ਜੋ ਵੱਡੀ ਵੋਲਟੇਜ ਨੂੰ ਛੋਟੀ ਵੋਲਟੇਜ ਵਿੱਚ ਬਦਲਦਾ ਹੈ।\nਫਾਰਮੂਲਾ: V_out = V_in · [R2 / (R1 + R2)]\nਵਰਤੋਂ:\n1. ਪੋਟੈਂਸ਼ੀਓਮੀਟਰ (Potentiometer) ਨਾਲ ਵਾਲੀਅਮ ਘਟਾਉਣਾ ਜਾਂ ਵਧਾਉਣਾ।\n2. ਸੈਂਸਰਾਂ (ਜਿਵੇਂ LDR ਲਾਈਟ ਸੈਂਸਰ ਜਾਂ Thermistor ਤਾਪਮਾਨ ਸੈਂਸਰ) ਦੇ ਸਿਗਨਲ ਪੜ੍ਹਨਾ।\n3. ਮਾਈਕ੍ਰੋਕੰਟਰੋਲਰ ADC ਲਈ ਵੱਡੀ ਵੋਲਟੇਜ (12V) ਨੂੰ ਸੁਰੱਖਿਅਤ 3.3V ਵਿੱਚ ਬਦਲਣਾ।\nਨੋਟ: ਇਹ ਸਿਰਫ਼ ਸਿਗਨਲ ਲਈ ਹੁੰਦਾ ਹੈ, ਮੋਟਰ ਜਾਂ ਵੱਡੇ ਲੋਡ ਚਲਾਉਣ ਲਈ ਨਹੀਂ!'
};
