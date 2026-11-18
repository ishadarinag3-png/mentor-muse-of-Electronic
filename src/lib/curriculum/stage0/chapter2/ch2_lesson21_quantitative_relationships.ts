import { CurriculumLesson } from '../../types';

export const LESSON_21_QUANTITATIVE_RELATIONSHIPS: CurriculumLesson = {
  id: 'ch2-quantitative-relationships',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_2_QUANTITIES',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 2: Fundamental Electrical Quantities',
  title: 'Quantitative Circuit Relationships: The 12 Formulas of the Ohm-Power Wheel',
  shortDescription: 'Master the 12 algebraic equations linking Voltage (V), Current (I), Resistance (R), and Power (P): instantaneous derivation, rapid mental substitution, and formula selection.',
  estimatedMinutes: 26,
  learningObjectives: [
    'Memorize and navigate the 12 algebraic permutations connecting V, I, R, and P in linear DC circuits.',
    'Select the optimal formula based on given and unknown circuit parameters to minimize arithmetic steps.',
    'Derive any of the 12 formulas algebraically starting from only two fundamental axioms: V = I·R and P = V·I.',
    'Evaluate non-linear power scaling: why doubling voltage quadruples power dissipation (P ∝ V²).'
  ],
  prerequisites: ['ch2-voltage-energy-per-charge', 'ch2-electric-current', 'ch2-power', 'ch2-resistance-physical-foundation'],
  whyItMatters: 'The 12 formulas of the Ohm-Power Wheel are the universal arithmetic dialect of electrical engineering. Whether analyzing a high-voltage substation or designing an ultra-low-power BLE sensor, selecting the direct formula saves time and eliminates calculation errors.',
  intuitionAnalogy: 'Think of V, I, R, and P as four corners of a tetrahedron. If you know the values of any two corners, the other two corners are completely locked and determined by physics. The Ohm-Power wheel is simply a compass that gives you a direct 1-step highway between any two known corners and any unknown corner.',
  microscopicPhysics: 'The 12 formulas are macroscopic consequences of combining two microscopic conservation laws:\n1. Microscopic Ohm’s Law: \\vec{J} = \\sigma \\vec{E} (relating charge carrier flux to local electric field).\n2. Local Joule Heating: p = \\vec{J} \\cdot \\vec{E} (relating power density to electric field work).\nIntegrating over a constant-geometry lumped component produces the macroscopic axioms V = I·R and P = V·I. All other 10 formulas are algebraic combinations of these two.',
  formalDefinition: 'The Ohm-Power Wheel is the complete 12-formula quadrant system expressing each of the four primary DC electrical quantities (V, I, R, P) in terms of all possible pairs of the remaining three quantities.',
  coreTheory: 'RMS PRIMER — read this first, because the worked example below uses RMS values.\nRMS stands for Root Mean Square. For an AC waveform, the RMS value is defined by heating equivalence: V_rms is the steady DC voltage that would dissipate exactly the same average power (heat) in the same resistor. That definition is why RMS is the natural AC partner for the power formulas in this lesson: for a resistive load, P = V_rms \\cdot I_rms, with no correction factor.\nFor a sine wave specifically:\n   V_{\\text{rms}} = \\frac{V_{\\text{peak}}}{\\sqrt{2}} \\approx 0.707 \\cdot V_{\\text{peak}} \\quad (\\text{and likewise } I_{\\text{rms}} = I_{\\text{peak}} / \\sqrt{2})\nSo a sine peaking at 56.6 V has V_rms = 40.0 V. Mains voltages are always quoted as RMS (230 V mains peaks at about 325 V).\nWhat the worked example means by \\u201c200.0 Watts RMS\\u201d: it is the standard audio shorthand for 200 W of continuous average power delivered to the load, computed from RMS quantities — V_rms = \\sqrt{P \\cdot R} and I_rms = \\sqrt{P / R}. Whenever this chapter (or a meter, in Chapter 6) says RMS, it is this heating-equivalent value that is meant.\n\nThe 12 Formulas of the Ohm-Power Wheel:\n\nQuadrant 1: Formulas for VOLTAGE (V) [Volts]:\n1. Given (I, R):   V = I \\cdot R\n2. Given (P, I):   V = \\frac{P}{I}\n3. Given (P, R):   V = \\sqrt{P \\cdot R}\n\nQuadrant 2: Formulas for CURRENT (I) [Amperes]:\n4. Given (V, R):   I = \\frac{V}{R}\n5. Given (P, V):   I = \\frac{P}{V}\n6. Given (P, R):   I = \\sqrt{\\frac{P}{R}}\n\nQuadrant 3: Formulas for RESISTANCE (R) [Ohms]:\n7. Given (V, I):   R = \\frac{V}{I}\n8. Given (P, I):   R = \\frac{P}{I^2}\n9. Given (V, P):   R = \\frac{V^2}{P}\n\nQuadrant 4: Formulas for POWER (P) [Watts]:\n10. Given (V, I):  P = V \\cdot I\n11. Given (I, R):  P = I^2 \\cdot R\n12. Given (V, R):  P = \\frac{V^2}{R}\n\nNon-Linear Scaling Rules:\n- Power scales with the SQUARE of Voltage: If supply voltage increases by 20% (1.20×), power dissipation increases by (1.20)² = 1.44× (+44% heat!).\n- Power scales with the SQUARE of Current: Tripling current increases heat dissipation by 3² = 9×.',
  mathematicalModel: [
    {
      id: 'eq-wheel-voltage-pr',
      name: 'Voltage from Power and Resistance',
      latex: 'V = \\sqrt{P \\cdot R}',
      plain: 'V = sqrt(P * R)',
      variables: [
        { symbol: 'V', meaning: 'Voltage', unit: 'Volts (V)' },
        { symbol: 'P', meaning: 'Power Rating', unit: 'Watts (W)' },
        { symbol: 'R', meaning: 'Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'P = 0.25 W (1/4W resistor), R = 100.0 kΩ (100,000 Ω) => V_max = sqrt(0.25 * 100,000) = sqrt(25,000) = 158.11 Volts',
      result: '158.1 V',
      calculatorFormulaId: 'voltage_from_pr'
    },
    {
      id: 'eq-wheel-current-pr',
      name: 'Current from Power and Resistance',
      latex: 'I = \\sqrt{\\frac{P}{R}}',
      plain: 'I = sqrt(P / R)',
      variables: [
        { symbol: 'I', meaning: 'Current', unit: 'Amperes (A)' },
        { symbol: 'P', meaning: 'Power Rating', unit: 'Watts (W)' },
        { symbol: 'R', meaning: 'Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'P = 5.0 W, R = 0.20 Ω => I_max = sqrt(5.0 / 0.20) = sqrt(25.0) = 5.00 Amperes',
      result: '5.00 A',
      calculatorFormulaId: 'current_from_pr'
    },
    {
      id: 'eq-wheel-resistance-vp',
      name: 'Resistance from Voltage and Power',
      latex: 'R = \\frac{V^2}{P}',
      plain: 'R = V^2 / P',
      variables: [
        { symbol: 'R', meaning: 'Operating Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'V', meaning: 'Nominal Operating Voltage', unit: 'Volts (V)' },
        { symbol: 'P', meaning: 'Rated Power', unit: 'Watts (W)' }
      ],
      workedSubstitution: 'V = 230.0 V, P = 2000.0 W (2 kW electric kettle) => R = (230.0)^2 / 2000.0 = 52,900 / 2000 = 26.45 Ω',
      result: '26.45 Ω',
      calculatorFormulaId: 'resistance_from_vp'
    }
  ],
  derivationSteps: [
    'Start from Axiom 1: V = I · R, and Axiom 2: P = V · I.',
    'To express V in terms of P and R: from Axiom 2, I = P / V. Substitute into Axiom 1: V = (P / V) · R => V² = P · R => V = √(P · R).',
    'To express I in terms of P and R: from Axiom 1, V = I · R. Substitute into Axiom 2: P = (I · R) · I = I² · R => I² = P / R => I = √(P / R).',
    'To express R in terms of V and P: from Axiom 2, I = P / V. Substitute into R = V / I: R = V / (P / V) = V² / P.',
    'Repeat algebraic substitutions across all combinations to generate the full 12-formula wheel.'
  ],
  assumptions: [
    'Linear ohmic resistors (constant R).',
    'DC steady-state conditions.'
  ],
  workedExample: {
    problemStatement: 'An audio amplifier output stage is designed to drive an 8.0 Ω loudspeaker. The amplifier is specified to deliver 200.0 Watts RMS of continuous power into this 8.0 Ω load.\n(a) Calculate the RMS output voltage V_rms delivered across the speaker terminals.\n(b) Calculate the RMS output current I_rms flowing through the speaker voice coil.\n(c) If the user accidentally connects a 4.0 Ω speaker to the same voltage output, calculate the new power delivered and explain why this can trigger amplifier overcurrent protection.',
    givenValues: {
      'Load Resistance (R_nominal)': '8.0 Ω',
      'Target Power (P)': '200.0 W',
      'Lower Load Resistance (R_low)': '4.0 Ω'
    },
    stepByStepSolution: [
      'Step 1: Calculate output voltage using direct formula V = √(P · R):\n  V_rms = √(200.0 W * 8.0 Ω) = √1600 = 40.0 Volts RMS.',
      'Step 2: Calculate output current using direct formula I = √(P / R) or I = P / V:\n  I_rms = √(200.0 W / 8.0 Ω) = √25.0 = 5.00 Amperes RMS\n  (Check with I = P/V: 200 W / 40 V = 5.0 A - Exact!).',
      'Step 3: Calculate power if a 4.0 Ω speaker is connected across the same 40.0 V output:\n  P_new = V² / R_low = (40.0 V)² / 4.0 Ω = 1600 / 4.0 = 400.0 Watts.',
      'Step 4: Calculate new current draw: I_new = V / R_low = 40.0 V / 4.0 Ω = 10.0 Amperes.',
      'Step 5: Analysis: Halving load resistance doubles the current draw (5A -> 10A) and doubles power dissipation (200W -> 400W), which will overheat output transistors or trigger overcurrent shutdown.'
    ],
    finalAnswer: 'V_rms = 40.0 V; I_rms = 5.00 A; With 4 Ω load: Power = 400 W and Current = 10.0 A (Overload risk)'
  },
  circuitDiagram: {
    title: 'The 12-Equation Ohm’s Law & Power Relationship Wheel',
    circuitId: 'ch2-ohm-power-wheel',
    type: 'BLOCK',
    asciiDiagram: `                        [ VOLTS (V) ]
                        /     |     \\
                  V = I*R     |      V = sqrt(P*R)
                              |
                           V = P/I
                 ---------------------------------
                /                                 \\
    [ AMPS (I) ]                                   [ OHMS (R) ]
     I = V/R                                         R = V/I
     I = P/V                   +                     R = V^2/P
     I = sqrt(P/R)             |                     R = P/I^2
                \\                                 /
                 ---------------------------------
                           P = V*I
                              |
                  P = I^2*R   |      P = V^2 / R
                        \\     |     /
                        [ WATTS (P) ]`,
    diagramExplanation: {
      whatItRepresents: 'Quadrant representation of the 12 mathematical formulas connecting Voltage, Current, Resistance, and Power.',
      keyParts: ['Voltage Quadrant (top)', 'Current Quadrant (left)', 'Resistance Quadrant (right)', 'Power Quadrant (bottom)'],
      signalRelationships: 'Knowing any two variables allows immediate direct calculation of the remaining two without intermediate steps.',
      whatToNotice: 'Square root operations appear when relating Power (a second-order quantity) to single first-order quantities like Voltage or Current.',
      commonMistake: 'Using P = I²R when only Voltage and Resistance are known, requiring an unnecessary intermediate calculation of I = V/R.'
    }
  },
  visuals: [
    {
      id: "ch2-quantitative-relationships-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The bench where formulas earn their keep",
      caption: "A home electronics lab: the place where V = IR stops being homework and becomes the difference between a working circuit and a burnt one. This lesson organises the twelve everyday formulas into one wheel.",
      photo: {
        src: "/photos/ch2-l21-home-lab.jpg",
        alt: "The bench where formulas earn their keep",
        fileName: "Home Electronics Lab.jpg",
        credit: "Jason Stephens from New York, USA",
        license: "CC BY 2.0",
        licenseUrl: "https://creativecommons.org/licenses/by/2.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Home_Electronics_Lab.jpg",
      },
    },
    {
      id: "ch2-quantitative-relationships-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The wheel, drawn properly",
      caption: "Four quantities at the wheel's heart, twelve formulas in the boxes around it: three ways to find each of V, I, R and P from any two others. Underneath the twelve stand just two laws — Ohm's law and the power law.",
      primary: true,
      diagramId: "ch2-d-ohm-wheel",
    },
    {
      id: "ch2-quantitative-relationships-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Using the wheel in three steps",
      caption: "Name the unknown first, pick its formula second, do arithmetic last: 12 V across 4 Ω wants I, the wheel offers V/R, and 3 A falls out — then the same wheel hands you P = 36 W. Order matters more than memory.",
      diagramId: "ch2-p-wheel-usage",
    },
    {
      id: "ch2-quantitative-relationships-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A breadboard circuit that obeys the wheel",
      caption: "An LED, a resistor and connecting wires on a breadboard: choosing that resistor is the wheel in action — supply voltage minus LED drop, divided by the wanted current, gives the ohms to reach for.",
      photo: {
        src: "/photos/ch2-l21-breadboard.jpg",
        alt: "A breadboard circuit that obeys the wheel",
        fileName: "Circuit with components visible and breadboard with led and resistance and wire.jpg",
        credit: "T Matheij",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Circuit_with_components_visible_and_breadboard_with_led_and_resistance_and_wire.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Selecting Current Sense Resistors: When measuring a 10 A motor current with an ADC that has a 0-to-1V input range, select R using R = V / I = 1.0 V / 10 A = 0.10 Ω. Check power rating with P = I² · R = 10² × 0.10 = 10.0 Watts.',
    'Automotive 12V to 24V Conversion: In commercial trucks using 24V instead of 12V, a headlight of the same wattage (P = 60W) draws only half the current (I = P/V = 2.5A vs 5.0A), allowing wire copper cross-section to be cut in half.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Measure circuit voltage V with DMM in DC Volts mode (e.g. V = 12.0 V).',
      'Measure circuit current I with DMM in series Amperes mode (e.g. I = 2.0 A).',
      'Compute resistance: R = V / I = 12.0 / 2.0 = 6.0 Ω.',
      'Compute power: P = V · I = 12.0 · 2.0 = 24.0 W.',
      'Verify with alternative formula: P = I² · R = (2.0)² · 6.0 = 24.0 W (Both formulas confirm result).'
    ],
    expectedReading: 'Calculated values match across all formula permutations.',
    safetyPrecautions: ['Ensure load resistor is rated for at least 50W before dissipating 24W.']
  },
  commonMisconceptions: [
    {
      misconception: 'If you double the voltage across a resistor, the power dissipated also doubles.',
      scientificReality: 'Power is proportional to the SQUARE of voltage (P = V² / R). Doubling voltage causes current to also double (I = 2·I_0), so power quadruples (P_new = 4 · P_0).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'A 120V heating element connected to a 240V supply burns out in 15 seconds',
      probableCause: 'Applied voltage was doubled (2×), causing power dissipation to increase by (2)² = 400% (4× rated wattage), destroying the heater element',
      diagnosticCheck: 'Calculate P_240 = V² / R = 240² / R = 4 × (120² / R) = 4 × P_rated',
      remedy: 'Only connect heating elements to their rated nominal supply voltage, or use a step-down transformer'
    }
  ],
  hardwareApplication: 'Loudspeaker crossover network design, heater element sizing, power supply current-limiting shunt calculation, and automotive harness specification.',
  practiceQuestions: [
    {
      id: 'q-ch2-21',
      question: 'A 1/4-Watt (0.25 W) metal film resistor has a resistance of 10.0 kΩ (10,000 Ω). What is the maximum DC voltage that can be continuously applied across this resistor without exceeding its power rating?',
      options: [
        'V_max = 50.0 Volts',
        'V_max = 2500 Volts',
        'V_max = 5.0 Volts',
        'V_max = 25.0 Volts'
      ],
      correctOptionIndex: 0,
      explanation: 'Using the direct Ohm-Power formula V = √(P · R): V_max = √(0.25 W · 10,000 Ω) = √2,500 = 50.0 Volts.',
      hint: 'Use the formula V = √(P · R).',
      punjabiExplanation: 'ਵੋਲਟੇਜ ਫਾਰਮੂਲਾ $V = \\sqrt{P \\cdot R} = \\sqrt{0.25 \\times 10,000} = \\sqrt{2500} = 50.0\\text{ Volts}$ ਹੈ।'
    }
  ],
  masteryCheck: {
    prompt: 'Derive the formulas V = √(P · R) and R = V² / P starting strictly from the fundamental definitions V = I · R and P = V · I, and explain what happens to power dissipation when voltage is increased by 50% across a constant resistance.',
    rubricCriteria: [
      'Derives V = √(P · R) by substituting I = P / V into V = I · R.',
      'Derives R = V² / P by substituting I = P / V into R = V / I.',
      'Explains that when voltage increases by 1.5×, power increases by (1.5)² = 2.25× (+125% increase).'
    ]
  },
  bookReferences: [
    {
      bookId: 'boylestad',
      bookTitle: 'Introductory Circuit Analysis (13th Edition)',
      author: 'Boylestad',
      chapter: 'Chapter 2: Current and Voltage',
      pageNumber: 58,
      sectionTitle: '2.10 The Ohm’s Law and Power Circle'
    }
  ],
  punjabiSummary: 'ਓਹਮ ਅਤੇ ਪਾਵਰ ਦੇ 12 ਫਾਰਮੂਲੇ $V, I, R, P$ ਨੂੰ ਆਪਸ ਵਿੱਚ ਜੋੜਦੇ ਹਨ। ਮੁੱਖ ਗੱਲ ਇਹ ਹੈ ਕਿ ਪਾਵਰ ਵੋਲਟੇਜ ਦੇ ਵਰਗ ($P = V^2 / R$) ਅਤੇ ਕਰੰਟ ਦੇ ਵਰਗ ($P = I^2 R$) ਅਨੁਪਾਤ ਵਿੱਚ ਵਧਦੀ ਹੈ। ਵੋਲਟੇਜ ਦੁੱਗਣੀ ਕਰਨ ਨਾਲ ਪਾਵਰ ਅਤੇ ਗਰਮੀ 4 ਗੁਣਾ ਹੋ ਜਾਂਦੀ ਹੈ।'
};
