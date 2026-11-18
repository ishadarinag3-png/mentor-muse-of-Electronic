import { CurriculumLesson } from '../../types';

export const LESSON_16_RESISTANCE_MEASURABLE_QUANTITY: CurriculumLesson = {
  id: 'ch2-resistance-measurable-quantity',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Resistance as a Measurable Quantity: DMM Test Currents, 4-Wire Kelvin Probing, and In-Circuit Sneak Paths',
  shortDescription: 'Master practical resistance measurement: internal DMM constant-current injection, 2-wire vs 4-wire Kelvin probing, in-circuit parallel sneak paths, and measurement uncertainty.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Explain the internal architecture of a DMM ohmmeter: constant current injection (I_test), differential voltage sensing (V_meas), and Ohm’s Law calculation (R = V_meas / I_test).',
    'Demonstrate why resistance MUST ALWAYS be measured on fully unpowered, discharged circuits.',
    'Identify and eliminate in-circuit parallel sneak paths when measuring components on assembled circuit boards.',
    'Differentiate 2-Wire resistance measurement (limited by lead/contact resistance ~0.2 Ω) from 4-Wire Kelvin measurement (capable of micro-Ohm precision).',
    'Calculate component tolerance boundaries, DMM measurement accuracy, and resolution limits.'
  ],
  prerequisites: ['ch2-resistance-physical-foundation', 'ch2-conductance'],
  whyItMatters: 'Measuring resistance incorrectly is one of the most common mistakes in hardware engineering. Measuring a powered circuit will blow the DMM internal protection or yield nonsensical readings; measuring a resistor in-circuit without lifting a pin measures the parallel combination of all surrounding components; and measuring a 10 mΩ current shunt with 2-wire leads produces a +3200% measurement error in this lesson\'s worked example (the exact figure depends on the lead resistance).',
  intuitionAnalogy: 'Imagine measuring the weight of a person (the resistor). A 2-wire scale weighs the person plus the heavy shoes, backpack, and coat they are wearing (test lead resistance and contact resistance). For a 200-pound person, 2-pound shoes are a minor error. But for a 1-ounce hummingbird (a 10 mΩ shunt), the 2-pound shoes completely bury the measurement. A 4-Wire Kelvin scale separates the support frame from the sensor, measuring ONLY the exact object resting on the platform with zero shoe error.',
  microscopicPhysics: 'When a DMM is placed in Resistance mode, its internal circuitry disconnects the input from external voltage channels and connects an internal precision bandgap reference current source (e.g. I_test = 1.000 mA on the 1 kΩ range). This test current is injected through the positive probe, flows through the test resistor, and returns through the COM probe. The DMM’s high-impedance internal analog-to-digital converter (ADC) measures the resulting voltage drop V_meas across the input jacks. The microprocessor then computes R = V_meas / I_test. If an external voltage exists on the circuit, it corrupts V_meas or forces massive reverse current into the DMM current source, tripping the internal PTC protection.',
  formalDefinition: 'Two-Wire resistance measurement measures total loop resistance R_{\\text{loop}} = R_{\\text{DUT}} + 2 R_{\\text{lead}} + 2 R_{\\text{contact}}. Four-Wire Kelvin measurement utilizes separate pairs of current-carrying (Force) and voltage-measuring (Sense) leads to measure the true Device Under Test resistance R_{\\text{DUT}} independent of lead resistance.',
  coreTheory: 'Key Measurement Principles:\n1. DMM Ohmmeter Operating Mechanism:\n   R_{\\text{displayed}} = \\frac{V_{\\text{measured}}}{I_{\\text{test}}}\n   Example DMM Test Currents by Range (example values for one typical handheld meter, shown to give the right orders of magnitude — test currents are model-specific, differ between meters, and are NOT a standard; always check your own meter\'s manual):\n   - 200 Ω Range: I_test ≈ 1.0 mA (V_meas = 0 to 200 mV)\n   - 2 kΩ Range: I_test ≈ 1.0 mA (V_meas = 0 to 2.0 V)\n   - 20 kΩ Range: I_test ≈ 100 µA (V_meas = 0 to 2.0 V)\n   - 200 kΩ Range: I_test ≈ 10 µA\n   - 2 MΩ Range: I_test ≈ 1.0 µA\n   - 20 MΩ Range: I_test ≈ 100 nA\n2. Why Circuits MUST Be Unpowered:\n   - If external power is ON, circuit voltages add to V_meas, displaying negative resistances, "OL" overloads, or erratic values.\n   - Charged capacitors discharge into the DMM, potentially blowing internal protection.\n3. The In-Circuit Sneak Path Problem:\n   When a resistor R1 is soldered on a PCB, measuring across its pads measures R1 in parallel with whatever other circuitry is connected across those same nodes:\n   R_{\\text{measured}} = R1 \\parallel R_{\\text{circuit}} = \\frac{R1 \\cdot R_{\\text{circuit}}}{R1 + R_{\\text{circuit}}} \\le R1\n   Rule: An in-circuit resistance reading can NEVER be higher than the true value of the resistor; it is always equal to or LOWER than the nominal value.\n4. 2-Wire vs 4-Wire (Kelvin) Probing:\n   - 2-Wire: Lead resistance (R_lead ≈ 0.1 to 0.3 Ω per lead) and probe tip contact resistance (R_contact ≈ 0.05 to 0.2 Ω) are in series with the DUT: R_measured = R_DUT + 2·R_lead + 2·R_contact. Error is negligible for R > 1 kΩ, but catastrophic for R < 1 Ω.\n   - 4-Wire Kelvin: Force leads inject test current I_force; separate Sense leads connect to a high-impedance ADC (I_sense ≈ 0). Because zero current flows through Sense leads, there is zero IR drop along Sense leads (V_sense_drop = 0), so V_sense = V_DUT exactly.',
  mathematicalModel: [
    {
      id: 'eq-two-wire-error',
      name: 'Two-Wire Resistance Measurement Error',
      latex: 'R_{\\text{meas, 2-wire}} = R_{\\text{DUT}} + 2 R_{\\text{lead}} + 2 R_{\\text{contact}}',
      plain: 'R_meas = R_DUT + 2*R_lead + 2*R_contact',
      variables: [
        { symbol: 'R_{\\text{meas}}', meaning: 'Measured Resistance displayed by 2-wire DMM', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{DUT}}', meaning: 'True Device Under Test Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{lead}}', meaning: 'Single Test Lead Wire Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{contact}}', meaning: 'Probe Tip Contact Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'R_DUT = 0.050 Ω (50 mΩ shunt), R_lead = 0.15 Ω, R_contact = 0.05 Ω => R_meas = 0.050 + 2(0.15) + 2(0.05) = 0.050 + 0.30 + 0.10 = 0.450 Ω (800% Error!)',
      result: '0.450 Ω (800% Error)',
      calculatorFormulaId: 'two_wire_error'
    },
    {
      id: 'eq-in-circuit-parallel-error',
      name: 'In-Circuit Sneak Path Resistance',
      latex: 'R_{\\text{measured}} = \\frac{R_1 \\cdot R_{\\text{sneak}}}{R_1 + R_{\\text{sneak}}}',
      plain: 'R_measured = (R1 * R_sneak) / (R1 + R_sneak)',
      variables: [
        { symbol: 'R_{\\text{measured}}', meaning: 'Apparent In-Circuit Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_1', meaning: 'Resistor Under Test Nominal Value', unit: 'Ohms (Ω)' },
        { symbol: 'R_{\\text{sneak}}', meaning: 'Equivalent Parallel Impedance of Surrounding PCB Circuitry', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'R1 = 10.0 kΩ, R_sneak = 2.5 kΩ => R_measured = (10.0 * 2.5) / (10.0 + 2.5) = 25.0 / 12.5 = 2.00 kΩ',
      result: '2.00 kΩ'
    }
  ],
  derivationSteps: [
    'In a 4-wire Kelvin measurement, current source forces I_force through outer Force (+) and Force (-) leads.',
    'By KCL, all current I_force passes through the DUT: I_DUT = I_force.',
    'Inner Sense (+) and Sense (-) leads connect directly to DUT terminals and route to an internal ADC with input impedance R_in > 10 GΩ.',
    'Current through sense leads is I_sense = V_DUT / R_in ≈ 10⁻¹¹ A ≈ 0.',
    'Voltage drop along sense leads is V_sense_lead = I_sense · R_lead ≈ (10⁻¹¹ A) · (0.2 Ω) = 2 × 10⁻¹² V = 0.',
    'Therefore, the ADC measures the exact voltage V_DUT across the component terminals, and R_DUT = V_sense / I_force with zero lead resistance error.'
  ],
  assumptions: [
    'DMM sense channel input impedance is vastly greater than test lead resistance (R_in >> 10 GΩ vs R_lead < 1 Ω).',
    'Thermal EMF voltages at thermocouple junctions are zeroed or cancelled using offset-compensation.'
  ],
  workedExample: {
    problemStatement: 'A technician is testing a high-precision 0.010 Ω (10.0 mΩ), ±0.5% current sense resistor using two different instruments:\n(a) Instrument A: A standard handheld DMM in 2-wire Ohms mode with test leads having a total round-trip resistance of R_leads = 0.280 Ω and contact resistance R_contact = 0.040 Ω. Calculate the resistance displayed by Instrument A and the percentage measurement error.\n(b) Instrument B: A 6.5-digit benchtop multimeter in 4-wire Kelvin mode with I_force = 10.0 mA. If the DMM ADC measures V_sense = 100.12 µV, calculate the measured resistance in mΩ and determine if the resistor is within its ±0.5% manufacturing tolerance.',
    givenValues: {
      'True Resistor Value (R_true)': '0.0100 Ω (10.0 mΩ)',
      'Tolerance': '±0.5% (9.95 mΩ to 10.05 mΩ)',
      '2-Wire Lead Resistance': '0.280 Ω',
      '2-Wire Contact Resistance': '0.040 Ω',
      '4-Wire Force Current (I_force)': '10.0 mA (0.010 A)',
      '4-Wire Sense Voltage (V_sense)': '100.12 µV (1.0012 x 10^-4 V)'
    },
    stepByStepSolution: [
      'Step 1: Calculate 2-wire displayed resistance: R_disp_2wire = R_true + R_leads + R_contact = 0.0100 + 0.280 + 0.040 = 0.3300 Ω (330.0 mΩ).',
      'Step 2: Calculate 2-wire measurement error: Error% = [(0.3300 - 0.0100) / 0.0100] * 100% = +3200% Error (Completely useless measurement!).',
      'Step 3: Calculate 4-wire measured resistance: R_DUT_4wire = V_sense / I_force = (1.0012 x 10^-4 V) / (0.010 A) = 0.010012 Ω = 10.012 mΩ.',
      'Step 4: Check tolerance boundaries: Lower Limit = 10.0 * 0.995 = 9.95 mΩ; Upper Limit = 10.0 * 1.005 = 10.05 mΩ.',
      'Step 5: Compare 10.012 mΩ with boundaries: 9.95 mΩ <= 10.012 mΩ <= 10.05 mΩ -> PASSED (Resistor is within ±0.5% tolerance).'
    ],
    finalAnswer: '2-Wire Display = 330 mΩ (+3200% Error); 4-Wire Display = 10.012 mΩ (+0.12% deviation - PASSED Tolerance Specification)'
  },
  circuitDiagram: {
    title: 'Four-Wire Kelvin Resistance Measurement Architecture vs Two-Wire Probing',
    circuitId: 'ch2-kelvin-measurement',
    type: 'SCHEMATIC',
    asciiDiagram: `  ====================== 4-WIRE KELVIN MEASUREMENT ======================
  
  [ DMM CURRENT SOURCE: I_force = 10 mA ]
      ( + Force ) ---------[ R_lead1: 0.15 Ω ]-----------------+
                                                               |
  [ DMM VOLTMETER ADC: R_in > 10 GΩ ]                          |
      ( + Sense ) ---------[ R_lead2: 0.15 Ω ]--------+        |
                                                      |        |
                                                   +--------------+
                                                   | R_DUT = 10mΩ | (Sense voltage = 100.0 µV)
                                                   +--------------+
                                                      |        |
      ( - Sense ) ---------[ R_lead3: 0.15 Ω ]--------+        |
                                                               |
      ( - Force ) ---------[ R_lead4: 0.15 Ω ]-----------------+`,
    diagramExplanation: {
      whatItRepresents: 'Four-wire Kelvin connection separating current drive lines from voltage sensing lines to eliminate lead resistance errors.',
      keyParts: ['Precision Current Source (Force Leads)', 'High-Z Voltmeter ADC (Sense Leads)', 'Lead Resistances (R_lead)', 'Device Under Test (R_DUT)'],
      signalRelationships: 'Current flows exclusively through outer Force leads. Inner Sense leads connect directly to DUT terminals and draw ~0 Amperes, meaning zero voltage drop across sense lead resistances.',
      whatToNotice: 'Lead resistance (0.15 Ω each) carries no current in the sense path and has zero impact on the measured voltage.',
      commonMistake: 'Attempting to measure milliohm current shunts or PCB trace resistances using standard 2-wire multimeter probes.'
    }
  },
  visuals: [
    {
      id: "ch2-resistance-measurable-quantity-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A precision shunt: a resistor you can trust",
      caption: "This Philips measurement shunt is a resistor built to be measured — a known, stable value with terminals arranged for accurate work. Resistance sounds simple to measure; at low values it becomes an art this lesson teaches.",
      photo: {
        src: "/photos/ch2-l16-shunt.jpg",
        alt: "A precision shunt: a resistor you can trust",
        fileName: "Philips Shunt PM 9244.jpg",
        credit: "Harke",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Philips_Shunt_PM_9244.jpg",
      },
    },
    {
      id: "ch2-resistance-measurable-quantity-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Two wires lie, four wires tell the truth",
      caption: "Measure a 0.1 Ω part with two wires and the leads add their own 0.4 Ω: the meter reads 0.50 Ω. Add a separate sense pair carrying almost no current and the lead drops vanish — the Kelvin connection reads the part itself.",
      primary: true,
      diagramId: "ch2-d-kelvin",
    },
    {
      id: "ch2-resistance-measurable-quantity-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The in-circuit sneak path",
      caption: "Clip an ohmmeter across a resistor still soldered into its board and the test current splits: some through the part, some sneaking through the rest of the circuit. The meter reports the parallel combination and swears it was your resistor.",
      diagramId: "ch2-p-sneak-path",
    },
    {
      id: "ch2-resistance-measurable-quantity-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Kelvin shunts on production boards",
      caption: "These surface-mount shunt resistors carry four terminals for exactly the Kelvin reason: two to carry the load current, two to sense the voltage. Milliohm current sensing in motor drives and battery monitors depends on them.",
      photo: {
        src: "/photos/ch2-l16-smd-shunts.jpg",
        alt: "Kelvin shunts on production boards",
        fileName: "SMD Shunt Resistors.jpg",
        credit: "wdwd",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:SMD_Shunt_Resistors.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Testing Resistors In-Circuit (Desoldering Rule): When troubleshooting a PCB, if a 10 kΩ resistor reads 2.2 kΩ in-circuit, desolder ONE pin (lift leg) and remeasure. If it now reads 10.0 kΩ, the resistor is good and an adjacent IC or capacitor is loading the node.',
    'Kelvin Clips for Battery Testing: Battery internal resistance testers use dual-conductor spring clips (Kelvin clips) where one jaw carries force current and the opposing insulated jaw carries the voltage sense connection.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'ALWAYS ensure the circuit under test is completely unpowered and main capacitors are discharged to 0.0V before connecting resistance probes.',
      'For 2-wire measurements: plug Black lead into COM and Red lead into V/Ω.',
      'Touch probe tips together and note lead resistance (e.g. 0.25 Ω). Use DMM "REL" (Relative/Zero) button to null out lead resistance.',
      'Touch probes firmly to component leads; avoid touching metal probe tips with bare fingers (human body resistance ~100 kΩ in parallel will corrupt readings on megaohm ranges).',
      'For sub-Ohm measurements: connect 4-wire Kelvin leads to Force (+/-) and Sense (+/-) jacks; attach clips directly to component body.'
    ],
    expectedReading: 'Stable resistance reading within manufacturer tolerance (e.g. 4.70 kΩ ± 5%).',
    safetyPrecautions: ['NEVER measure resistance on a live circuit; external voltage can destroy meter circuitry or blow internal fuses.']
  },
  commonMisconceptions: [
    {
      misconception: 'If a 10 kΩ resistor measures 3.5 kΩ while soldered on a circuit board, the resistor is definitely burned out and defective.',
      scientificReality: 'In-circuit measurements connect surrounding components in parallel sneak paths, which always lowers the apparent resistance (R_measured ≤ R_nominal). The resistor may be perfectly healthy; you must isolate at least one pin to measure true resistance.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'DMM displays "-0.450 kΩ" or erratic jumping numbers when measuring a resistor on a newly assembled PCB',
      probableCause: 'Circuit is still powered ON or large power supply filter capacitors are still charged, injecting external voltage into the ohmmeter',
      diagnosticCheck: 'Switch DMM to DC Voltage mode; measure voltage across the resistor (reads > 0.05 V)',
      remedy: 'Turn OFF power supply, discharge filter capacitors with a 100 Ω 5W bleeder resistor, and remeasure resistance'
    }
  ],
  hardwareApplication: 'Automated test equipment (ATE) in-circuit testing (ICT), precision current sense shunt verification, and cable harness continuity checking.',
  practiceQuestions: [
    {
      id: 'q-ch2-16',
      question: 'A technician measures a 470 kΩ (0.47 MΩ) resistor while holding both metal probe tips firmly with bare sweaty fingers (body resistance R_body ≈ 80 kΩ in parallel). What approximate resistance will the DMM display?',
      options: [
        'R ≈ 550 kΩ',
        'R ≈ 470 kΩ',
        'R ≈ 68.4 kΩ',
        'R ≈ 80.0 kΩ'
      ],
      correctOptionIndex: 2,
      explanation: 'The technician’s body is in parallel with the resistor: R_meas = (470 kΩ · 80 kΩ) / (470 kΩ + 80 kΩ) = 37,600 / 550 = 68.36 kΩ. The measurement is corrupted by over 85% because of human skin conduction.',
      hint: 'Calculate parallel resistance: R_meas = R_resistor || R_body.',
      punjabiExplanation: 'ਮਨੁੱਖੀ ਸਰੀਰ ਦੀ ਰਜਿਸਟੈਂਸ ($80\\text{ k}\\Omega$) ਰਜਿਸਟਰ ਨਾਲ ਪੈਰਲਲ ਵਿੱਚ ਜੁੜ ਜਾਵੇਗੀ: $R_{\\text{meas}} = (470 \\times 80) / (470 + 80) = 68.4\\text{ k}\\Omega$। ਇਸ ਲਈ ਵੱਡੇ ਰਜਿਸਟਰ ਮਾਪਦੇ ਸਮੇਂ ਪ੍ਰੋਬਾਂ ਨੂੰ ਉਂਗਲਾਂ ਨਾਲ ਨਹੀਂ ਛੂਹਣਾ ਚਾਹੀਦਾ।'
    }
  ],
  masteryCheck: {
    prompt: 'Explain why a DMM must only measure resistance on unpowered circuits, describe how 4-Wire Kelvin probing eliminates test lead resistance errors, and explain why in-circuit resistance readings are always less than or equal to the true resistor value.',
    rubricCriteria: [
      'Explains that DMM ohmmeters operate by injecting an internal test current (I_test) and measuring voltage drop; external circuit voltages corrupt this reading or blow internal protection.',
      'Explains that 4-wire Kelvin systems separate Force (current drive) from Sense (high-Z voltage sensing) leads, eliminating lead resistance IR drops from the measurement.',
      'Explains that surrounding circuit components create parallel sneak paths, and parallel resistances always produce an equivalent resistance lower than the smallest individual branch (R_meas ≤ R_nominal).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 3: Resistance',
      pageNumber: 84,
      sectionTitle: '3.6 Resistance Measurements and Multimeters'
    }
  ],
  punjabiSummary: 'ਮਲਟੀਮੀਟਰ ਰਜਿਸਟੈਂਸ ਮਾਪਣ ਲਈ ਆਪਣਾ ਅੰਦਰੂਨੀ ਟੈਸਟ ਕਰੰਟ ($I_{\\text{test}}$) ਛੱਡਦਾ ਹੈ ਅਤੇ ਵੋਲਟੇਜ ਮਾਪ ਕੇ $R = V/I$ ਕੱਢਦਾ ਹੈ। ਇਸ ਲਈ ਸਰਕਟ ਹਮੇਸ਼ਾ ਬੰਦ (Unpowered) ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। ਮਿਲੀ-ਓਹਮ ਸ਼ੰਟਾਂ ਲਈ 4-ਵਾਇਰ ਕੈਲਵਿਨ (Kelvin) ਵਿਧੀ ਵਰਤੀ ਜਾਂਦੀ ਹੈ ਤਾਂ ਜੋ ਤਾਰਾਂ ਦੀ ਆਪਣੀ ਰਜਿਸਟੈਂਸ ਦਾ ਅਸਰ ਖਤਮ ਹੋ ਸਕੇ।'
};
