import { CurriculumLesson } from '../../types';

export const ch3_lesson18_superposition_theorem: CurriculumLesson = {
  id: 'ch3_l18_superposition_theorem',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 18: Superposition Theorem',
  shortDescription: 'Master the Superposition Theorem: mathematical foundation in system linearity, independent source deactivation rules (voltage source → short, current source → open), algebraic response summation, handling dependent sources, and the non-linearity of electrical power.',
  estimatedMinutes: 30,
  learningObjectives: [
    'State the Superposition Theorem formally for linear electrical networks.',
    'Execute correct source deactivation rules: replace independent voltage sources with SHORT CIRCUITS (0V) and independent current sources with OPEN CIRCUITS (0A).',
    'Calculate individual partial branch currents and voltages acting under one active independent source at a time.',
    'Explain why dependent (controlled) sources must NEVER be deactivated during superposition analysis.',
    'Prove mathematically why the Superposition Theorem CANNOT be applied directly to calculate electrical power (P ≠ P1 + P2).'
  ],
  prerequisites: ['ch3_l9_kirchhoff_current_law', 'ch3_l10_kirchhoff_voltage_law', 'ch3_l13_open_circuits', 'ch3_l14_short_circuits'],
  whyItMatters: 'The Superposition Theorem is the foundational analytical principle that enables frequency-domain Fourier analysis, multi-channel audio mixing, noise analysis in analog front-ends, and understanding simultaneous AC and DC signal biasing in transistor amplifiers.',
  intuitionAnalogy: 'Think of ripples on the surface of a calm pond when you toss two pebbles into the water simultaneously: the ripples from Pebble 1 and Pebble 2 pass right through each other without distortion. The total water height at any point is simply the algebraic sum of the height caused by Pebble 1 alone plus the height caused by Pebble 2 alone. Linear circuit voltages and currents behave with the exact same wave superposition.',
  microscopicPhysics: 'In linear resistive media, Maxwell’s equations and Ohm’s Law are linear differential and algebraic operators: ∇ · (E1 + E2) = (ρ1 + ρ2)/ε and J = σ·(E1 + E2) = σ·E1 + σ·E2. Because the total electric field is the exact vector sum of the fields established by each independent charge distribution, the total electron drift velocity and resulting macroscopic currents sum linearly without cross-modulation.',
  formalDefinition: 'The Superposition Theorem states that in any linear bilateral electrical network containing two or more independent sources, the overall voltage or current response in any branch is the algebraic sum of the individual responses produced by each independent source acting alone, with all other independent sources set to zero.',
  coreTheory: 'Key governing principles of Superposition:\n1. Deactivation / "Killing" Rules for Independent Sources:\n   - Voltage Source to Zero (V = 0 V): Replace with an ideal SHORT CIRCUIT (solid zero-resistance wire).\n   - Current Source to Zero (I = 0 A): Replace with an ideal OPEN CIRCUIT (severed break in wire).\n2. Strict Retention of Dependent Sources: Controlled (dependent) sources depend on circuit variables that vary during partial solutions; they must NEVER be deactivated or replaced by open/short circuits.\n3. Algebraic Summation: Total response is x_{total} = x^{(1)} + x^{(2)} + ... + x^{(n)}, carefully tracking reference polarities and arrow directions.\n4. Non-Applicability to Power: Power is a QUADRATIC (non-linear) function of voltage and current: P = I²·R = (I1 + I2)²·R = I1²·R + I2²·R + 2·I1·I2·R. Because of the cross-term 2·I1·I2·R, total power P_{total} is NOT equal to P1 + P2! Power MUST be calculated only AFTER the total net current or voltage has been found.',
  mathematicalModel: [
    {
      id: 'eq-ch3-18-superposition-sum',
      name: 'Superposition Algebraic Summation',
      latex: 'x_{\\text{total}} = \\sum_{k=1}^N x^{(k)} = x^{(1)} + x^{(2)} + \\dots + x^{(N)}',
      plain: 'x_total = sum(x^(k)) = x^(1) + x^(2) + ... + x^(N)',
      variables: [
        { symbol: 'x_total', meaning: 'Total Net Voltage or Current Response', unit: 'V or A' },
        { symbol: 'x^(k)', meaning: 'Partial Response due to Source k acting alone', unit: 'V or A' }
      ],
      workedSubstitution: 'I_total = I^(due to 24V) + I^(due to 3A) = (+2.00 A) + (+1.50 A) = +3.50 A',
      result: '3.50 Amperes'
    },
    {
      id: 'eq-ch3-18-power-nonlinearity',
      name: 'Power Non-Linearity Proof',
      latex: 'P_{\\text{total}} = (I_1 + I_2)^2 R = I_1^2 R + I_2^2 R + 2 I_1 I_2 R = P_1 + P_2 + 2\\sqrt{P_1 P_2}',
      plain: 'P_total = (I1 + I2)^2 * R != P1 + P2',
      variables: [
        { symbol: 'P_total', meaning: 'True Total Power Dissipated', unit: 'Watts (W)' },
        { symbol: 'P1, P2', meaning: 'Individual Powers if computed separately', unit: 'Watts (W)' }
      ],
      workedSubstitution: 'P_total = (2A + 1A)^2 * 10Ω = (3A)^2 * 10Ω = 90.0 W  (Note: P1=40W, P2=10W; P1+P2=50W != 90W!)',
      result: '90.0 Watts (Cross-term +40W)'
    }
  ],
  derivationSteps: [
    'A linear circuit is governed by the matrix equation [G][V] = [I_s1] + [I_s2] + ... + [I_sN].',
    'Because matrix inversion is a linear mathematical operator: [V] = [G]⁻¹ · ( [I_s1] + [I_s2] + ... + [I_sN] ).',
    'Distribute the inverse matrix [G]⁻¹ across each source vector: [V] = [G]⁻¹[I_s1] + [G]⁻¹[I_s2] + ... + [G]⁻¹[I_sN].',
    'Define the partial response [V^(k)] = [G]⁻¹[I_sk], which represents the node voltage vector when ONLY source k is active (all other [I_sj] = 0).',
    'Therefore: [V] = [V^(1)] + [V^(2)] + ... + [V^(N)].',
    'This proves that the total network response is the exact linear sum of individual single-source responses (Q.E.D.).'
  ],
  assumptions: [
    'Strictly linear, bilateral resistive circuit elements (constant R independent of V and I).',
    'No non-linear semiconductor diodes, saturation effects, or thermal drift during analysis.'
  ],
  workedExample: {
    problemStatement: 'Use the Superposition Theorem to find: (a) The current I_L flowing downward through the 8.0 Ω load resistor R_L in the dual-source circuit shown. The circuit contains a 24.0 V independent voltage source V1, a series resistor R1 = 4.0 Ω, the 8.0 Ω load resistor R_L connected to ground, and an independent current source I_s = 3.0 A (pointing upward) connected in parallel across the load with a 12.0 Ω resistor R2. (b) The total voltage V_L across the load. (c) The true total power P_L dissipated in R_L. (d) Show why summing individual powers P_L1 + P_L2 yields an incorrect answer.',
    givenValues: {
      'Voltage Source (V1)': '24.0 V',
      'Current Source (I_s)': '3.0 A (Upward)',
      'Resistor R1': '4.0 Ω',
      'Load Resistor (R_L)': '8.0 Ω',
      'Resistor R2': '12.0 Ω (in parallel with Current Source)'
    },
    stepByStepSolution: [
      'Step 1: Sub-Circuit 1 (V1 ACTIVE, I_s DEACTIVATED):\n- Deactivate I_s by replacing it with an OPEN CIRCUIT (infinite resistance).\n- The circuit is now a simple series-parallel loop: V1 (24V) feeds R1 (4Ω) in series with the parallel combination of R_L (8Ω) and R2 (12Ω).\n- Equivalent resistance of R_L || R2 = (8 · 12) / (8 + 12) = 96 / 20 = 4.80 Ω.\n- Total resistance seen by V1: R_tot1 = 4.0 Ω + 4.80 Ω = 8.80 Ω.\n- Total source current: I_s1 = 24.0 V / 8.80 Ω = 2.7273 A.\n- Voltage across R_L due to V1 alone: V_L^(1) = I_s1 · 4.80 Ω = 2.7273 · 4.80 = 13.091 V.\n- Partial load current due to V1: I_L^(1) = V_L^(1) / R_L = 13.091 V / 8.0 Ω = 1.6364 A (downward).',
      'Step 2: Sub-Circuit 2 (I_s ACTIVE, V1 DEACTIVATED):\n- Deactivate V1 by replacing it with a SHORT CIRCUIT (0V wire to ground).\n- The current source I_s (3.0 A) feeds a 3-way parallel combination: R1 (4Ω), R_L (8Ω), and R2 (12Ω).\n- Total parallel equivalent resistance: 1/R_p = 1/4 + 1/8 + 1/12 = 6/24 + 3/24 + 2/24 = 11/24 S => R_p = 24/11 = 2.1818 Ω.\n- Total voltage across the parallel bank due to I_s alone: V_L^(2) = I_s · R_p = 3.0 A · (24/11 Ω) = 72/11 = 6.5455 V.\n- Partial load current due to I_s: I_L^(2) = V_L^(2) / R_L = 6.5455 V / 8.0 Ω = 0.8182 A (downward).',
      'Step 3: Superposition Sum for Total Current and Voltage:\n- Total Current: I_L = I_L^(1) + I_L^(2) = 1.6364 A + 0.8182 A = 2.4545 A ≈ 2.455 A (downward).\n- Total Voltage: V_L = V_L^(1) + V_L^(2) = 13.091 V + 6.545 V = 19.636 V ≈ 19.64 V.',
      'Step 4: Calculate True Total Power P_L:\n- P_L = I_L² · R_L = (2.4545 A)² · 8.0 Ω = 6.0248 · 8.0 = 48.20 Watts.',
      'Step 5: Compare with Incorrect Sum of Individual Powers:\n- P_L^(1) = (1.6364 A)² · 8.0 Ω = 21.42 W.\n- P_L^(2) = (0.8182 A)² · 8.0 Ω = 5.35 W.\n- Sum P1 + P2 = 21.42 + 5.35 = 26.77 W (Dramatically incorrect! Ignores the +21.43 W cross-term 2·I1·I2·R).'
    ],
    finalAnswer: 'Total Load Current I_L = 2.455 A (downward); Total Load Voltage V_L = 19.64 V; True Power P_L = 48.20 W (P1+P2 = 26.77 W is INVALID)'
  },
  circuitDiagram: {
    title: 'Superposition Theorem Sub-Circuit Deactivation Workflow',
    circuitId: 'ch3-superposition-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      FULL COMPLETE CIRCUIT (BOTH SOURCES ACTIVE):
      [ +24V ]----[ R1: 4 Ω ]----+------------------+------------------+
                                 |                  |                  |
                               +---+              +---+              +---+
                               |   | R_L = 8 Ω    | ^ | I_s = 3.0 A  |   | R2 = 12 Ω
                               |   | (Load)       +---+              |   |
                               +---+                |                +---+
                                 |                  |                  |
      [ Ground 0V ]--------------+------------------+------------------+
      
      SUB-CIRCUIT 1 (V1 ACTIVE, I_s OPENED):
      [ +24V ]----[ 4 Ω ]----+------------------+ [ OPEN! ]-----------+
                             |                                        |
                           +---+                                    +---+
                           |   | 8 Ω                                |   | 12 Ω
                           +---+                                    +---+
                             |                                        |
      -----------------------+----------------------------------------+
        I_L^(1) = 1.636 A
      
      SUB-CIRCUIT 2 (V1 SHORTED TO GND, I_s ACTIVE):
      [ SHORT! ]--[ 4 Ω ]----+------------------+---------------------+
                             |                  |                     |
                           +---+              +---+                 +---+
                           |   | 8 Ω          | ^ | 3.0 A           |   | 12 Ω
                           +---+              +---+                 +---+
                             |                  |                     |
      -----------------------+------------------+---------------------+
        I_L^(2) = 0.818 A ===> Total I_L = 1.636 A + 0.818 A = 2.455 A !`,
    schematicNodes: [
      'Top Common Junction Node: Combined potential V_L = 19.64 V',
      'Bottom Rail: 0.0 V Reference Ground',
      'Left Supply Rail: +24.0 V'
    ],
    diagramExplanation: {
      whatItRepresents: 'A graphical breakdown of Superposition: the full dual-source network decomposed into Sub-Circuit 1 (current source opened) and Sub-Circuit 2 (voltage source shorted).',
      keyParts: ['24V Voltage Source V1', '3A Current Source I_s', '4Ω Series Resistor R1', '8Ω Load Resistor R_L', '12Ω Parallel Resistor R2'],
      signalRelationships: 'Sub-circuit 1 contributes +1.636 A and Sub-circuit 2 contributes +0.818 A, adding constructively to 2.455 A total.',
      whatToNotice: 'When deactivating the current source, it is completely removed (open air gap). When deactivating the voltage source, it is replaced by a solid zero-ohm wire to ground.',
      commonMistake: 'Accidentally shorting out the current source instead of opening it, or attempting to calculate total power by adding P1 + P2.'
    }
  },
  visuals: [
    {
      id: "ch3-l18-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Many lights, one stage: spotlights working together",
      caption: "Each spotlight contributes its own beam, and the lighting on stage is simply the sum of those contributions — superposition in plain sight. Circuits with several sources obey the same rule, and this lesson turns it into a working method.",
      photo: {
        src: "/photos/ch3-l18-stage-spotlights.jpg",
        alt: "Many lights, one stage: spotlights working together",
        fileName: "Spotlights on a stage.png",
        credit: "Formatierer",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Spotlights_on_a_stage.png",
      },
    },
    {
      id: "ch3-l18-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The two-source circuit",
      caption: "A 24 V source through 4 Ω and a 3 A source in parallel feed an 8 Ω load that also has a 12 Ω branch beside it. Attacked whole, the circuit is awkward; superposition takes it one source at a time and adds the contributions into I_L = 2.455 A.",
      diagramId: "ch3-d-superposition-circuit",
    },
    {
      id: "ch3-l18-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Turning sources off",
      caption: "The ritual: silence every source but one — voltage sources become plain wires, current sources become open gaps — solve the simple circuit that remains, and repeat for each source. Dependent sources are the exception: they stay alive in every sub-circuit.",
      diagramId: "ch3-p-turn-off-rules",
    },
    {
      id: "ch3-l18-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "Superposition: one source at a time",
      caption: "Kill the current source (open it) and the 24 V source alone drives 1.636 A through the load; kill the voltage source (short it) and the 3.0 A source alone contributes 0.818 A. Currents add: 2.455 A total. Powers would not — superposition works on voltages and currents only.",
      primary: true,
      diagramId: "ch3-d-superposition-panels",
    },
    {
      id: "ch3-l18-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Contributions that add: a hi-fi speaker pair",
      caption: "Two loudspeakers fill a room the way two sources fill a circuit: the sound at any point is the sum of what each speaker contributes alone. Linear systems — audio, circuits, structures — share this additivity, and it fails only when something saturates or clips.",
      photo: {
        src: "/photos/ch3-l18-speaker-pair.jpg",
        alt: "Contributions that add: a hi-fi speaker pair",
        fileName: "Sansui SP-Z6 4-way 4-speaker system pair with Hi-Fi audio set (2011-06-02 16.13.57 @pxhere 355429).jpg",
        credit: "Pxhere (author unknown)",
        license: "CC0",
        licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Sansui_SP-Z6_4-way_4-speaker_system_pair_with_Hi-Fi_audio_set_(2011-06-02_16.13.57_@pxhere_355429).jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Transistor Small-Signal AC Audio Biasing: In audio preamps, a DC power supply establishes the quiescent DC operating point (Q-point), while a tiny microvolt AC microphone signal superimposes on top of the DC level without interference.',
    'Multi-Channel Audio Summing Buses: In audio mixing consoles, multiple audio channel voltage signals feed virtual ground summing amplifiers where superposition linearly combines audio channels with zero intermodulation distortion.'
  ],
  realWorldNonIdeal: [
    'Semiconductor components (diodes, BJTs, MOSFETs) have exponential and square-law non-linear V-I curves; superposition CANNOT be applied to non-linear devices unless linearized around a small-signal operating point.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Assemble the dual-source circuit on a breadboard.',
      'Step 1: Turn ON both the 24V supply and 3A current source. Measure load voltage: verify V_L = 19.64 V.',
      'Step 2: Disconnect the 3A current source (leave terminals open). Measure load voltage: verify V_L1 = 13.09 V.',
      'Step 3: Reconnect 3A source. Turn off 24V supply and replace it with a shorting jumper to ground. Measure load voltage: verify V_L2 = 6.55 V.',
      'Step 4: Sum the two partial voltages: 13.09 V + 6.55 V = 19.64 V (Exact match with Step 1!).'
    ],
    expectedReading: 'V_total (19.64V) = V_sub1 (13.09V) + V_sub2 (6.55V).',
    safetyPrecautions: ['Ensure power supplies are fully turned off before inserting shorting jumpers to avoid direct supply short circuits.']
  },
  commonMisconceptions: [
    {
      misconception: 'You can calculate total power in a resistor by adding the powers calculated in each superposition step (P_total = P1 + P2).',
      scientificReality: 'This is mathematically false! Power is non-linear (P = I²R). You MUST sum the currents first to find I_total, then compute P_total = I_total² · R.'
    },
    {
      misconception: 'To deactivate a voltage source, you remove it and leave an open circuit.',
      scientificReality: 'Deactivating a voltage source means setting its potential to ZERO VOLTS (V = 0V), which is physically an ideal SHORT CIRCUIT (solid wire). An open circuit corresponds to zero current (I = 0A).'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Superposition sum does not match full-circuit simulation or bench measurement',
      probableCause: 'Reversed polarity or sign error when adding partial responses, or accidentally deactivating a dependent source',
      diagnosticCheck: 'Check if one of the partial currents flowed in the OPPOSITE direction; if so, it must be SUBTRACTED, not added.',
      remedy: 'Establish a strict reference arrow direction for the target branch across all sub-circuits.'
    },
    {
      symptom: 'Circuit contains a non-linear diode and superposition yields completely wrong answers',
      probableCause: 'Superposition theorem is fundamentally invalid for non-linear components (diodes, clipping circuits)',
      diagnosticCheck: 'Verify linearity of all circuit elements.',
      remedy: 'Use graphical load-line analysis or SPICE non-linear Newton-Raphson solvers instead of superposition.'
    }
  ],
  hardwareApplication: 'Audio mixer summing amplifiers, ADC anti-aliasing filter bias injection, AC-coupled RF amplifiers, and DAC R-2R ladder networks.',
  practiceQuestions: [
    {
      id: 'q-ch3-18-1',
      question: 'When applying the Superposition Theorem, how are independent voltage sources and independent current sources deactivated?',
      options: [
        'Voltage sources → Open circuits; Current sources → Short circuits',
        'Voltage sources → Short circuits (0V); Current sources → Open circuits (0A)',
        'Both are replaced by 10 kΩ resistors',
        'Both are replaced by short circuits'
      ],
      correctOptionIndex: 1,
      explanation: 'To set V = 0V, replace with a short circuit. To set I = 0A, replace with an open circuit.',
      hint: '0V = short circuit wire; 0A = open circuit break.'
    },
    {
      id: 'q-ch3-18-2',
      question: 'In a resistor R = 5 Ω, Source 1 alone produces a current of +3 A, and Source 2 alone produces a current of +2 A. What is the total power dissipated in the resistor?',
      options: [
        '65 Watts (45W + 20W)',
        '125 Watts',
        '25 Watts',
        '100 Watts'
      ],
      correctOptionIndex: 1,
      explanation: 'First find total current: I_total = 3A + 2A = 5 A. Then calculate true total power: P_total = I_total² · R = (5 A)² · 5 Ω = 25 · 5 = 125 Watts. (Note that P1+P2 = 45W + 20W = 65W, which is completely wrong!).',
      hint: 'Calculate total current first (3A + 2A = 5A), then use P = I²R.'
    }
  ],
  challengeProblem: {
    statement: 'A circuit contains three independent sources: V1 = 12 V, V2 = 6 V, and I_s = 2 A. A 4.0 Ω resistor R_x carries current I_x. Under V1 alone, I_x^(1) = +1.5 A (left-to-right). Under V2 alone, I_x^(2) = -0.5 A (right-to-left). Under I_s alone, I_x^(3) = +0.8 A (left-to-right). (a) Calculate the total net current I_x. (b) Calculate the total net voltage V_x across R_x. (c) Calculate the true total power dissipated in R_x. (d) What percentage of power is missed if an engineer calculates P1 + P2 + P3?',
    solutionHint: 'I_x = 1.5 - 0.5 + 0.8 = 1.8 A. P_total = (1.8)² · 4 = 12.96 W. P1 = 1.5²·4=9W, P2 = 0.5²·4=1W, P3 = 0.8²·4=2.56W. Sum = 12.56 W.',
    numericalAnswer: '(a) I_x = 1.80 A (left-to-right); (b) V_x = 7.20 V; (c) P_total = 12.96 W; (d) Sum = 12.56 W (Missed 3.1% due to negative cross-term interference).'
  },
  masteryCheck: {
    prompt: 'State the Superposition Theorem. Detail the deactivation rules for independent sources, explain why dependent sources must not be deactivated, and prove mathematically why superposition cannot be applied directly to power.',
    rubricCriteria: [
      'States that response is the algebraic sum of individual responses from each independent source acting alone.',
      'Specifies: Voltage source → short circuit (0V); Current source → open circuit (0A).',
      'Explains that dependent sources are controlled by circuit variables that change during partial solutions and must remain active.',
      'Proves (I1 + I2)²·R = I1²R + I2²R + 2·I1·I2·R ≠ P1 + P2 due to the 2·I1·I2·R cross-term.'
    ]
  },
  bookReferences: [
    {
      bookId: 'fundamentals-electric-circuits',
      bookTitle: 'Fundamentals of Electric Circuits',
      author: 'Charles K. Alexander & Matthew N. O. Sadiku',
      chapter: 'Chapter 4: Circuit Theorems',
      pageNumber: 130,
      sectionTitle: '4.3 Superposition Theorem',
      quoteSnippet: 'The superposition principle states that the voltage across (or current through) an element in a linear circuit is the algebraic sum of the voltages across (or currents through) that element due to each independent source acting alone.'
    }
  ],
  punjabiSummary: 'ਸੁਪਰਪੋਜ਼ੀਸ਼ਨ ਥਿਊਰਮ (Superposition Theorem):\n1. ਨਿਯਮ: ਜੇਕਰ ਸਰਕਟ ਵਿੱਚ ਇੱਕ ਤੋਂ ਵੱਧ ਪਾਵਰ ਸੋਰਸ ਹੋਣ, ਤਾਂ ਕਿਸੇ ਵੀ ਤਾਰ ਦਾ ਕੁੱਲ ਕਰੰਟ/ਵੋਲਟੇਜ ਹਰੇਕ ਸੋਰਸ ਦੇ ਇਕੱਲੇ-ਇਕੱਲੇ ਪ੍ਰਭਾਵਾਂ ਦਾ ਜੋੜ ਹੁੰਦਾ ਹੈ।\n2. ਸੋਰਸ ਬੰਦ ਕਰਨ ਦੇ ਨਿਯਮ:\n   - ਵੋਲਟੇਜ ਸੋਰਸ ਨੂੰ ਬੰਦ ਕਰਨ ਲਈ: ਸ਼ਾਰਟ ਸਰਕਟ (Short Circuit - ਸਿੱਧੀ ਤਾਰ) ਬਣਾਓ (0V)।\n   - ਕਰੰਟ ਸੋਰਸ ਨੂੰ ਬੰਦ ਕਰਨ ਲਈ: ਓਪਨ ਸਰਕਟ (Open Circuit - ਖਾਲੀ ਤੋੜ) ਬਣਾਓ (0A)।\n3. ਸਭ ਤੋਂ ਵੱਡੀ ਚਿਤਾਵਨੀ: ਪਾਵਰ (Power) ਉੱਤੇ ਸੁਪਰਪੋਜ਼ੀਸ਼ਨ ਕਦੇ ਨਹੀਂ ਲੱਗਦੀ! (P ≠ P1 + P2)। ਪਹਿਲਾਂ ਕੁੱਲ ਕਰੰਟ ਕੱਢੋ, ਫਿਰ P = I²R ਨਾਲ ਪਾਵਰ ਕੱਢੋ।'
};
