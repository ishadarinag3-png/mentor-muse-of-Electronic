import { CurriculumLesson } from '../../types';

export const ch3_lesson13_open_circuits: CurriculumLesson = {
  id: 'ch3_l13_open_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 13: Open Circuits',
  shortDescription: 'Master the physics and diagnostics of open circuits: infinite resistance (R → ∞), zero current (I = 0), full potential difference across the break, microscopic surface charge dynamics, and systematic DMM voltage drop troubleshooting.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Define an open circuit from ideal circuit theory (R → ∞, G = 0, I = 0) and physical electrostatic perspectives.',
    'Explain why an open circuit in a series path always drops the FULL available source voltage across the break.',
    'Describe the microscopic mechanism of surface charge accumulation establishing an opposing E-field within picoseconds.',
    'Differentiate between an intentional open circuit (open switch, relay) and an unintentional open fault (cracked trace, blown fuse).',
    'Execute the standard "Voltmeter Across the Break" diagnostic procedure to locate hidden circuit opens in hardware.'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit', 'ch3_l4_series_circuits', 'ch3_l10_kirchhoff_voltage_law'],
  whyItMatters: 'Open circuits account for over 70% of all real-world electrical failures (broken wires, cold solder joints, corroded connector pins, blown fuses). Understanding that an open circuit drops MAXIMUM voltage across its gap is the key to rapid hardware troubleshooting.',
  intuitionAnalogy: 'Think of a closed valve in a high-pressure municipal water line: zero water flows through the closed valve (I = 0), but the full municipal water pressure (e.g. 60 PSI) is held directly across the two sides of the closed valve gate. Opening a wire in an electrical circuit is the exact electrical equivalent.',
  microscopicPhysics: 'When a wire is severed, the mobile valence electrons in the conductor continue moving for a fraction of a picosecond under the battery’s applied electric field. They quickly reach the severed air gap, where they can go no further. Negative electrons pile up on one cut surface while leaving positive atomic nuclei exposed on the opposing cut surface. Within picoseconds, these accumulated surface charges establish an electrostatic field E_opp equal and opposite to the battery’s field, canceling the net field inside the wire to zero and halting all current flow everywhere in the loop.',
  formalDefinition: 'An open circuit is a two-terminal circuit condition characterized by infinite electrical resistance (R → ∞) and zero electrical conductance (G = 0), strictly constraining the terminal current to zero (I = 0 A) while allowing arbitrary potential difference (V_open) to exist across the terminals.',
  coreTheory: 'Key governing laws of Open Circuits:\n1. Zero Current Constraint: I_{\\text{open}} = 0 A identically, regardless of the magnitude of applied voltage.\n2. Arbitrary Terminal Voltage: The voltage V_{\\text{open}} across an open circuit is determined entirely by the external network connected to it, NOT by Ohm’s Law V = 0/∞.\n3. Series Voltage Drop Phenomenon: In a series loop with an open fault, because I = 0 A, all functional series resistors drop zero voltage (V_R = I·R = 0V). By KVL, the ENTIRE source voltage appears across the open break: V_{\\text{break}} = V_s.\n4. Zero Power Dissipation: P = V_{\\text{open}} · I_{\\text{open}} = V · (0) = 0 Watts. An open circuit dissipates zero energy.\n5. Practical Fault Causes: Mechanical fatigue, thermal expansion fractures, PCB via delamination, connector oxidation, and blown fusible links.',
  mathematicalModel: [
    {
      id: 'eq-ch3-13-open-limit',
      name: 'Mathematical Definition of Open Circuit',
      latex: 'R_{\\text{open}} \\to \\infty, \\quad G_{\\text{open}} = 0, \\quad I = \\lim_{R \\to \\infty} \\frac{V}{R} = 0\\text{ A}',
      plain: 'R_open -> infinity, G_open = 0, I = 0 A',
      variables: [
        { symbol: 'R_open', meaning: 'Open Circuit Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'I', meaning: 'Current through the open gap', unit: 'Amperes (A)' },
        { symbol: 'V', meaning: 'Potential difference across the open gap', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'I = 120V / infinity = 0.00 A',
      result: '0.00 Amperes'
    },
    {
      id: 'eq-ch3-13-open-kvl',
      name: 'Voltage Drop Across an Open Series Break',
      latex: 'V_{\\text{break}} = V_s - \\sum (I \\cdot R_k) = V_s - \\sum (0 \\cdot R_k) = V_s',
      plain: 'V_break = V_s - sum(0 * R_k) = V_s',
      variables: [
        { symbol: 'V_break', meaning: 'Voltage Measured Directly Across the Break', unit: 'Volts (V)' },
        { symbol: 'V_s', meaning: 'Source Potential', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'V_break = 24.0V - (0A * 100Ω) - (0A * 220Ω) = 24.0 V',
      result: '24.0 Volts'
    }
  ],
  derivationSteps: [
    'Consider a single-loop series circuit with source V_s and series resistors R1, R2, ..., Rn containing an open break of resistance R_gap.',
    'Total loop resistance is R_total = R1 + R2 + ... + Rn + R_gap.',
    'Let R_gap approach infinity (R_gap → ∞).',
    'Loop current becomes I = lim_{R_gap → ∞} [V_s / (∑ R_k + R_gap)] = 0 A.',
    'Voltage drop across any intact resistor R_k is V_k = I · R_k = 0 · R_k = 0 V.',
    'Apply KVL around the loop: V_s - V_1 - V_2 - ... - V_break = 0 => V_s - 0 - 0 - ... - V_break = 0.',
    'Therefore: V_break = V_s (The entire source voltage appears across the open gap) (Q.E.D.).'
  ],
  assumptions: [
    'Air gap breakdown voltage (dielectric dielectric strength ~3 kV/mm) is not exceeded, preventing arcing.',
    'Quasi-static conditions after surface charge transients have settled.'
  ],
  workedExample: {
    problemStatement: 'An industrial 24.0 V DC conveyor motor circuit contains a 24V supply, a 2.0 A slow-blow fuse F1, an emergency stop switch S1, a relay coil K1 (resistance = 120 Ω), and a limit switch S2 in series. During operation, the conveyor halts. A technician measures the following voltages relative to the 0V ground rail: Power Rail = +24.0 V; Downstream of F1 = +24.0 V; Downstream of S1 = +24.0 V; Downstream of K1 = +24.0 V; Downstream of S2 = 0.0 V. (a) Determine which component is OPEN. (b) What is the voltage across the terminals of the open component? (c) What is the voltage drop across the 120 Ω relay coil?',
    givenValues: {
      'Source Voltage': '24.0 V',
      'Relay Coil Resistance': '120 Ω',
      'Measured Node Potentials': 'Supply: 24V, Post-F1: 24V, Post-S1: 24V, Post-K1: 24V, Post-S2: 0V'
    },
    stepByStepSolution: [
      'Step 1: Check voltage drop across fuse F1: V_F1 = 24.0 V - 24.0 V = 0.0 V (Fuse is intact and closed).',
      'Step 2: Check voltage drop across emergency switch S1: V_S1 = 24.0 V - 24.0 V = 0.0 V (Switch S1 is closed).',
      'Step 3: Check voltage drop across relay coil K1: V_K1 = 24.0 V - 24.0 V = 0.0 V. Because current is 0 A, V_K1 = I·R = 0·120 = 0.0 V (Relay coil is intact, but inactive).',
      'Step 4: Check voltage drop across limit switch S2: Input terminal is at +24.0 V; Output terminal connected to ground is at 0.0 V. Voltage across S2: V_S2 = 24.0 V - 0.0 V = 24.0 V!',
      'Step 5: Because the FULL 24.0 V source voltage appears across switch S2, switch S2 is OPEN (faulty or physically tripped).',
      'Step 6: Current in the loop: I = 0.00 A.'
    ],
    finalAnswer: 'Faulty Open Component = Limit Switch S2; Voltage across S2 = 24.0 V; Voltage drop across Relay Coil K1 = 0.0 V'
  },
  circuitDiagram: {
    title: 'Open Circuit Voltage Drop and Troubleshooting Diagram',
    circuitId: 'ch3-open-circuit-diagnostics',
    type: 'SCHEMATIC',
    asciiDiagram: `      [ +24V Supply ]
            |
          +---+
          | F |  F1 (Fuse: Intact, ΔV = 0.0 V)
          +---+
            | [ Node 1: +24.0 V ]
            |
          \\    S1 (E-Stop Switch: Closed, ΔV = 0.0 V)
            | [ Node 2: +24.0 V ]
            |
          +---+
          |   |  K1 Relay Coil (120 Ω)
          |   |  Current I = 0 A => ΔV = I·R = 0.0 V !
          +---+
            | [ Node 3: +24.0 V ]
            |
          |   |  S2 (Limit Switch: OPEN FAULT!)
          |   |  === FULL 24.0 V DROPS ACROSS THIS OPEN BREAK ===
            | [ Node 4: 0.0 V ]
            |
      [ Ground 0V ]`,
    schematicNodes: [
      'Node 1: Supply Rail +24.0V',
      'Node 2: Post-Switch +24.0V',
      'Node 3: Post-Relay Coil +24.0V',
      'Node 4: Ground Rail 0.0V'
    ],
    diagramExplanation: {
      whatItRepresents: 'A series control loop containing a hidden open-circuit fault at switch S2, showing how all intermediate nodes stay at +24V until the open break is crossed.',
      keyParts: ['24V Supply', 'Fuse F1', 'Closed Switch S1', 'Relay Coil K1', 'Open Switch S2 (Fault)', '0V Return'],
      signalRelationships: 'Because I = 0 A throughout the loop, no voltage drops occur across any healthy conductor or coil. All +24V extends straight to the top of S2.',
      whatToNotice: 'The open switch S2 has 0V on its bottom terminal and +24V on its top terminal, dropping the entire 24V supply voltage.',
      commonMistake: 'Assuming a component with 24V on both terminals is dropping 24V (the voltage DROP is 24V - 24V = 0V).'
    }
  },
  visuals: [
    {
      id: "ch3-l13-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A break waiting to happen: tangled cables in a shaft",
      caption: "Chafed insulation, strained joints and corroded contacts are where open circuits are born: a conductor that parts company with itself. This lesson teaches what an open does to voltages and currents, and how to hunt one with a meter.",
      photo: {
        src: "/photos/ch3-l13-cable-tangle.jpg",
        alt: "A break waiting to happen: tangled cables in a shaft",
        fileName: "Cable salad in shaft.JPG",
        credit: "Dmitry G",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Cable_salad_in_shaft.JPG",
      },
    },
    {
      id: "ch3-l13-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "An open circuit, drawn",
      caption: "The open switch breaks the only path, so current is zero everywhere — yet the circuit is not voltage-free: with no current flowing, nothing else drops voltage, and the full 24 V appears across the gap itself. An open circuit hides its voltage at the break.",
      diagramId: "ch3-d-open-circuit",
    },
    {
      id: "ch3-l13-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The voltage hunt",
      caption: "Finding an open is a voltage measurement, not a resistance one: energise the circuit, walk the meter along the chain from the source, and the element standing with the full supply across it is the break. Everything before it reads live; everything after reads dead.",
      diagramId: "ch3-p-voltage-hunt",
    },
    {
      id: "ch3-l13-v5",
      kind: "DIAGRAM",
      placement: "MECHANISM",
      title: "The open-circuit hunt: full voltage across the break",
      caption: "With the loop open at S2 the current is zero everywhere, so the fuse, the closed switch and even the 120 Ω relay coil all drop 0.0 V — every node up to the break sits at +24.0 V. The entire supply voltage appears across the open switch, which is how a voltmeter finds the fault.",
      primary: true,
      diagramId: "ch3-d-open-circuit-hunt",
    },
    {
      id: "ch3-l13-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The open, made visible: a blown fuse",
      caption: "A fuse is a deliberate open circuit waiting for permission: when current exceeds its rating, the element melts and breaks the loop. This one's glass tube shows the gap plainly — the protective open that sacrifices itself to save everything downstream.",
      photo: {
        src: "/photos/ch3-l13-blown-fuse.jpg",
        alt: "The open, made visible: a blown fuse",
        fileName: "G-Sicherung ausgelöst.png",
        credit: "SLXViper",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:G-Sicherung_ausgel%C3%B6st.png",
      },
    },
  ],
  practicalInterpretation: [
    'Automotive Blown Fuse Diagnosis: A mechanic checks fuses without pulling them out by touching a test light to the two exposed metal test tabs on top of the fuse. If the fuse is GOOD, both tabs have 12V (ΔV = 0V). If the fuse is BLOWN (Open), one tab has 12V and the other has 0V (ΔV = 12V).',
    'Microcontroller Floating Input Pins: Leaving a digital CMOS input pin unconnected creates an open circuit with near-infinite impedance (>10¹² Ω), allowing ambient electrostatic noise to randomly toggle the input between 0 and 1 (requires pull-up/pull-down resistor).'
  ],
  realWorldNonIdeal: [
    'Air is not a perfect insulator at ultra-high voltages; if electric field strength across an open gap exceeds ~30 kV/cm, dielectric breakdown occurs, creating an ionizing electric spark/arc.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Set DMM to DC Volts (V=).',
      'Connect Black DMM probe to chassis Ground (0V).',
      'Probe along the series circuit path from power source to load.',
      'Observe the reading: node potential remains at full supply voltage (+24V) as you move down the chain.',
      'The exact moment your red probe crosses the defective component and the reading drops from +24V to 0V, you have located the OPEN fault.',
      'Measure directly across the suspected component terminals: DMM will read +24.0 V.'
    ],
    expectedReading: 'Full supply voltage measured directly across the open break; 0V across all intact closed components.',
    safetyPrecautions: ['High-voltage open circuits (e.g. 480V mains) carry full lethal voltage across the open gap; never touch open switch terminals.']
  },
  commonMisconceptions: [
    {
      misconception: 'An open circuit has 0 Volts across it because no electricity is flowing.',
      scientificReality: 'An open circuit has 0 Amperes of current, but it holds the FULL source voltage across the open gap! This is why touching an open light switch socket can electrocute you.'
    },
    {
      misconception: 'If a multimeter reads 12V on both sides of a resistor, the resistor is dropping 12V.',
      scientificReality: 'Voltage drop is the difference between two terminals (ΔV = V1 - V2). If both terminals are at 12V, ΔV = 12V - 12V = 0V, meaning zero current is flowing through the resistor.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Machine power indicator is on, but all actuators and motors are completely dead',
      probableCause: 'Series safety interlock switch, thermal overload contact, or fuse is OPEN',
      diagnosticCheck: 'Walk down the series chain with a DMM in DC Volts mode relative to ground; find the node where voltage steps from supply potential down to 0V.',
      remedy: 'Reset tripped thermal overload switch or replace the open safety interlock switch.'
    },
    {
      symptom: 'DMM measures floating, erratic millivolt readings on an disconnected circuit board trace',
      probableCause: 'High-impedance DMM (10 MΩ) is picking up 60Hz ambient capacitive EMI on an open, floating node',
      diagnosticCheck: 'Connect a 10 kΩ resistor from the trace to ground: if voltage instantly drops to 0.0 mV, the node was floating/open.',
      remedy: 'Connect trace to proper pull-up or pull-down termination.'
    }
  ],
  hardwareApplication: 'Blown fuse indicators, safety interlock loops, microswitch limit sensors, pull-up/pull-down resistor design, and high-impedance ADC inputs.',
  practiceQuestions: [
    {
      id: 'q-ch3-13-1',
      question: 'In a series circuit powered by a 120 V AC source containing three light bulbs, one bulb burns out (filament opens). What voltage appears across the burned-out bulb socket?',
      options: [
        '0 V',
        '40 V',
        '120 V',
        '360 V'
      ],
      correctOptionIndex: 2,
      explanation: 'Because current drops to zero (I = 0 A), the two intact bulbs drop 0 V (V = I·R = 0·R). By KVL, the entire 120 V line voltage appears directly across the open socket.',
      hint: 'Apply KVL with I = 0 A through all other components.'
    },
    {
      id: 'q-ch3-13-2',
      question: 'What is the power dissipated by an ideal open circuit with 500 V across its terminals?',
      options: [
        '500 Watts',
        '0 Watts',
        'Infinite Watts',
        '250 kiloWatts'
      ],
      correctOptionIndex: 1,
      explanation: 'Power is P = V · I. Because an open circuit has strictly zero current (I = 0 A), P = 500 V · 0 A = 0 Watts.',
      hint: 'Multiply voltage by current (I = 0).'
    }
  ],
  challengeProblem: {
    statement: 'A 48V DC telecom battery system powers three series indicator lamps (R1 = 100 Ω, R2 = 100 Ω, R3 = 100 Ω). A high-impedance digital voltmeter with an internal resistance of R_meter = 10.0 MΩ is connected across R2 when R2 opens (R2 = ∞). (10.0 MΩ is the typical DC-volts input resistance of a handheld DMM, taken as the stated assumption for this exercise — actual meters vary.) (a) Calculate the exact voltage measured by the voltmeter. (b) Calculate the minute current that flows through the meter during the measurement.',
    solutionHint: 'The voltmeter in parallel with the open R2 provides a path of 10.0 MΩ. Total resistance is 100 + 10M + 100 ≈ 10.0002 MΩ.',
    numericalAnswer: '(a) V_measured = 48.0 V · (10M / 10.0002M) = 47.999 V ≈ 48.0 V; (b) I_meter = 48V / 10MΩ = 4.80 µA.'
  },
  masteryCheck: {
    prompt: 'Explain the microscopic physics of why an open circuit drops the full source voltage across the break. Detail how a technician uses this principle with a DMM to locate a broken wire in a series circuit.',
    rubricCriteria: [
      'Explains that electrons accumulate at the negative break boundary and positive ions at the positive boundary until the opposing electrostatic field cancels the internal driving field.',
      'Shows mathematically that because I = 0 A, all functional series elements have V = I·R = 0 V drop.',
      'Explains that by KVL, the entire supply voltage appears across the open gap.',
      'Outlines the step-by-step probing method from power rail to ground where voltage abruptly steps from supply potential to 0V.'
    ]
  },
  bookReferences: [
    {
      bookId: 'practical-electronics-inventors',
      bookTitle: 'Practical Electronics for Inventors',
      author: 'Paul Scherz & Simon Monk',
      chapter: 'Chapter 2: Theory of Electricity',
      pageNumber: 12,
      sectionTitle: '2.3 Open and Short Circuits',
      quoteSnippet: 'An open circuit occurs when there is a break in the circuit path, resulting in infinite resistance. No current flows, but the full source voltage can appear across the break.'
    }
  ],
  punjabiSummary: 'ਓਪਨ ਸਰਕਟ (Open Circuit) ਵਿੱਚ ਰਸਤਾ ਟੁੱਟਿਆ ਹੁੰਦਾ ਹੈ:\n1. ਵਿਰੋਧ ਅਨੰਤ ਹੁੰਦਾ ਹੈ (R → ∞) ਅਤੇ ਕਰੰਟ ਬਿਲਕੁਲ ਜ਼ੀਰੋ ਹੁੰਦਾ ਹੈ (I = 0 A)।\n2. ਸਭ ਤੋਂ ਵੱਡਾ ਭੁਲੇਖਾ: ਲੋਕ ਸੋਚਦੇ ਹਨ ਕਿ ਓਪਨ ਸਰਕਟ ਵਿੱਚ ਵੋਲਟੇਜ 0V ਹੁੰਦੀ ਹੈ। ਅਸਲ ਵਿੱਚ ਟੁੱਟੇ ਹੋਏ ਹਿੱਸੇ ਦੇ ਦੋਵਾਂ ਸਿਰਿਆਂ ’ਤੇ ਪੂਰੀ ਸਪਲਾਈ ਵੋਲਟੇਜ (Full Source Voltage) ਮੌਜੂਦ ਹੁੰਦੀ ਹੈ!\n3. ਫਾਲਟ ਲੱਭਣ ਦਾ ਤਰੀਕਾ: ਮਲਟੀਮੀਟਰ ਨਾਲ ਲੜੀਵਾਰ ਵੋਲਟੇਜ ਚੈੱਕ ਕਰਦੇ ਜਾਓ; ਜਿਸ ਪੁਰਜ਼ੇ ਦੇ ਆਰ-ਪਾਰ ਪੂਰੀ ਵੋਲਟੇਜ (ਜਿਵੇਂ 24V) ਦਿਖਾਈ ਦੇਵੇ, ਉਹੀ ਪੁਰਜ਼ਾ ਖਰਾਬ/ਓਪਨ ਹੁੰਦਾ ਹੈ।'
};
