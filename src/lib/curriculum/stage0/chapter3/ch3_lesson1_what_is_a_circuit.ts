import { CurriculumLesson } from '../../types';

export const ch3_lesson1_what_is_a_circuit: CurriculumLesson = {
  id: 'ch3_l1_what_is_a_circuit',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 1: What is an Electrical Circuit?',
  shortDescription: 'Master the fundamental definition of an electric circuit: continuous closed conductive loops, active sources, passive loads, return paths, and the physical mechanism of closed-loop energy transfer.',
  estimatedMinutes: 25,
  learningObjectives: [
    'Define an electric circuit from physical and topological perspectives as a closed loop for charge circulation.',
    'Identify the essential elements of every operating circuit: energy source, load, forward conductor, and return path.',
    'Explain why a battery and resistor sitting disconnected on a bench form no circuit and dissipate zero energy.',
    'Distinguish between closed, open, and short circuit states and their physical voltage/current consequences.',
    'Contrast the idealized lumped circuit abstraction with real physical distributed systems.'
  ],
  prerequisites: ['ch2-charge-circuit-quantity', 'ch2-electric-current', 'ch2-voltage-energy-per-charge'],
  whyItMatters: 'Every electronic device—from a flashlight to a multi-core smartphone processor—relies entirely on complete, unbroken closed paths for electric charge. Understanding the closed-loop requirement is the bedrock of all circuit analysis and hardware troubleshooting.',
  intuitionAnalogy: 'Think of a bicycle chain: the chain does not create energy; it is a closed mechanical loop that transmits energy from the pedals (source) to the rear wheel (load). If you cut the chain anywhere, no power can be delivered to the wheel. Similarly, moving electrons form a continuous chain transferring chemical energy from the battery into light and heat in the load.',
  microscopicPhysics: 'In a complete circuit, an active source (such as a battery) uses non-electrostatic forces to pump electrons against internal electric fields from the positive terminal to the negative terminal. Once outside the source, the established electric field inside the conductors drives mobile valence electrons through the load back to the positive terminal. Because electrons are incompressible charged particles in metallic conductors (bulk neutrality: ρ_charge ≈ 0), charge cannot accumulate indefinitely at any point; for every electron exiting one terminal, exactly one electron must enter the opposing terminal simultaneously.',
  formalDefinition: 'An electrical circuit is a closed interconnection of electrical components (sources, resistors, capacitors, inductors, semiconductor devices) containing at least one closed path through which electric charge can continuously circulate, enabling energy transfer from sources to sinks.',
  coreTheory: 'An electrical circuit requires four fundamental components to function:\n1. Energy Source: Converts non-electrical energy (chemical, solar, mechanical) into electrical energy, establishing a potential difference V.\n2. Load: Converts electrical energy into heat, light, mechanical work, or magnetic fields.\n3. Conductors: Provide low-resistance forward and return pathways for mobile charge carriers.\n4. Closed Loop Topology: Charge must be able to return to its starting potential. If any part of the path is severed (Open Circuit), the electric field drives surface charges to the break within picoseconds until the internal field in the wire drops to zero, instantly halting all current flow throughout the entire loop.',
  mathematicalModel: [
    {
      id: 'eq-ch3-1-ohm-circuit',
      name: 'Ohm’s Law in a Fundamental Circuit Loop',
      latex: 'I = \\frac{V_s}{R_{\\text{total}}} = \\frac{V_s}{R_{\\text{load}} + R_{\\text{wire}} + R_{\\text{source}}}',
      plain: 'I = V_s / (R_load + R_wire + R_source)',
      variables: [
        { symbol: 'I', meaning: 'Loop Current', unit: 'Amperes (A)' },
        { symbol: 'V_s', meaning: 'Source Electromotive Force / Voltage', unit: 'Volts (V)' },
        { symbol: 'R_load', meaning: 'Load Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_wire', meaning: 'Total Conductor & Contact Resistance (forward + return wires together)', unit: 'Ohms (Ω)' },
        { symbol: 'R_source', meaning: 'Internal Source Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I = 9.0V / (100Ω + 0.2Ω + 0.8Ω) = 9.0V / 101Ω = 89.1 mA',
      result: '89.1 mA'
    },
    {
      id: 'eq-ch3-1-power-transfer',
      name: 'Energy Conservation in a Closed Loop',
      latex: 'P_{\\text{supplied}} = P_{\\text{dissipated}} \\implies V_s \\cdot I = I^2 R_{\\text{load}} + I^2 (R_{\\text{wire}} + R_{\\text{source}})',
      plain: 'P_supplied = V_s * I = I^2 * R_load + I^2 * (R_wire + R_source)',
      variables: [
        { symbol: 'P_supplied', meaning: 'Total Power Generated by Source', unit: 'Watts (W)' },
        { symbol: 'P_dissipated', meaning: 'Total Power Converted to Heat/Light', unit: 'Watts (W)' }
      ],
      workedSubstitution: 'P_supplied = 9.0V * 0.0891A = 0.802 W; P_load = (0.0891)^2 * 100 = 0.794 W',
      result: '0.802 Watts'
    }
  ],
  derivationSteps: [
    'Assume an ideal DC voltage source V_s connected to a load resistor R via conductive wires.',
    'Under steady-state conditions, electrostatic potential is conservative around the closed loop: ∮ E · dl = 0.',
    'The potential gained across the source (+V_s) must equal the sum of potential drops across conductors, load and the source internal resistance: V_s - I·R_wire1 - I·R_load - I·R_wire2 - I·R_source = 0 (R_wire1 and R_wire2 are the forward and return wire resistances).',
    'Factoring current I gives: V_s = I · (R_load + R_wire1 + R_wire2 + R_source) = I · (R_load + R_wire,total + R_source), where R_wire,total = R_wire1 + R_wire2 is the single R_wire term of the model above (for two equal wires, R_wire,total = 2·R_wire per wire).',
    'Solving for current yields I = V_s / R_total. If the circuit is broken (R_break → ∞), I = V_s / ∞ = 0 A.'
  ],
  assumptions: [
    'Lumped-matter discipline: circuit physical dimensions are significantly smaller than the electromagnetic wavelength (c / f).',
    'Steady-state DC current where magnetic induction (dΦ/dt) is negligible outside designated inductive elements.'
  ],
  workedExample: {
    problemStatement: 'A 12.0 V automotive battery powers a headlamp with a rated resistance of 2.40 Ω. The copper wiring harness has a total forward plus return resistance of 0.15 Ω, and the battery internal resistance is 0.05 Ω. (a) Calculate the total current flowing in the closed circuit. (b) Calculate the actual voltage delivered across the headlamp terminals. (c) Calculate the power delivered to the headlamp versus the power wasted in the wires and battery. (d) What is the current if the return wire is disconnected?',
    givenValues: {
      'Source Voltage (V_s)': '12.0 V',
      'Lamp Resistance (R_load)': '2.40 Ω',
      'Wiring Resistance (R_wire)': '0.15 Ω',
      'Battery Internal Resistance (R_int)': '0.05 Ω'
    },
    stepByStepSolution: [
      'Step 1: Calculate total circuit loop resistance: R_total = R_load + R_wire + R_int = 2.40 + 0.15 + 0.05 = 2.60 Ω.',
      'Step 2: Calculate loop current: I = V_s / R_total = 12.0 V / 2.60 Ω = 4.615 A.',
      'Step 3: Calculate terminal voltage delivered across the headlamp: V_lamp = I · R_load = 4.615 A · 2.40 Ω = 11.08 V.',
      'Step 4: Calculate headlamp useful power: P_lamp = I² · R_load = (4.615 A)² · 2.40 Ω = 51.12 W.',
      'Step 5: Calculate total wasted power in parasitics: P_waste = I² · (R_wire + R_int) = (4.615 A)² · (0.20 Ω) = 4.26 W.',
      'Step 6: Total source power: P_total = V_s · I = 12.0 V · 4.615 A = 55.38 W. Check: 51.12 W + 4.26 W = 55.38 W (Conservation of Energy verified).',
      'Step 7: If the return wire is disconnected, R_break = ∞, so I = 12.0 V / ∞ = 0.00 A. Current immediately ceases.'
    ],
    finalAnswer: 'Loop Current = 4.62 A; Lamp Voltage = 11.08 V; Lamp Power = 51.1 W (Wasted Power = 4.26 W); Disconnected Current = 0 A'
  },
  circuitDiagram: {
    title: 'Anatomy of a Fundamental Closed Electric Circuit',
    circuitId: 'ch3-fundamental-circuit-anatomy',
    type: 'SCHEMATIC',
    asciiDiagram: `      FORWARD CONDUCTION PATH: Current I ===>
    +-------------------------------------------------------+
    |                                                       |
  +---+ (+)                                               +---+
  |   |                                                   |   |
  | V |  DC Energy Source (12V)                           | R |  Passive Load (Lamp)
  |   |  Chemical -> Electrical                           |   |  Electrical -> Light/Heat
  +---+ (-)                                               +---+
    |                                                       |
    +-------------------[ Switch S1 ]-----------------------+
      <=== RETURN PATH: Return Current I (0V Reference)`,
    schematicNodes: ['Node 1 (Top Forward Rail): +12.0V Potential', 'Node 2 (Bottom Return Rail): 0.0V Ground Reference'],
    diagramExplanation: {
      whatItRepresents: 'A complete operating closed loop showing the continuous circulation path of electric current from source through load and back via the return path.',
      keyParts: ['Active DC Voltage Source', 'Forward Conductor Path', 'Passive Load Resistor', 'Series Control Switch S1', 'Return Conductor Path'],
      signalRelationships: 'When S1 is closed, the exact same current I flows through every single series element. When S1 opens, current drops to 0 everywhere instantaneously.',
      whatToNotice: 'Current does NOT get "used up" in the resistor. The current entering the top terminal of the resistor exactly equals the current exiting the bottom terminal.',
      commonMistake: 'Believing that electricity flows only along the "positive" wire and does not need a complete, continuous return conductor.'
    }
  },
  visuals: [
    {
      id: "ch3-l01-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A circuit you can hold: the flashlight",
      caption: "Inside this torch is the simplest useful circuit: cells, a switch and a lamp joined in one unbroken loop. Break the loop anywhere — a flat cell, a loose contact — and the light dies, which is exactly the closed-loop rule this lesson builds on.",
      photo: {
        src: "/photos/ch3-l01-flashlight.jpg",
        alt: "A circuit you can hold: the flashlight",
        fileName: "Flashlight.jpg",
        credit: "KMJ at German Wikipedia",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Flashlight.jpg",
      },
    },
    {
      id: "ch3-l01-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Anatomy of a circuit",
      caption: "Every circuit, however complex, is this loop wearing more clothes: a source that pushes, conductors that carry, a load that converts, and a return path that completes the circle. The ammeter sits in series and reads the same current everywhere in the loop.",
      primary: true,
      diagramId: "ch3-d-circuit-anatomy",
    },
    {
      id: "ch3-l01-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The energy round trip",
      caption: "Follow one delivery: the battery's chemistry becomes electrical push, the drifting charges carry that energy to the lamp, and light and heat leave. The charges themselves are not consumed — they circulate and are ready to carry the next delivery.",
      diagramId: "ch3-p-energy-round-trip",
    },
    {
      id: "ch3-l01-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The loop at work: a desk lamp",
      caption: "A mains lamp is the same four parts at higher voltage: the plug and flex are the forward and return conductors, the switch breaks the loop, and the filament converts electrical energy into light and heat — the flashlight's circuit, scaled up.",
      photo: {
        src: "/photos/ch3-l01-desk-lamp.jpg",
        alt: "The loop at work: a desk lamp",
        fileName: "Incandescent bulb lamp glowing on a desk at night.jpg",
        credit: "Sihyeon0621",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Incandescent_bulb_lamp_glowing_on_a_desk_at_night.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Automotive Chassis Grounding: In cars, the metal vehicle chassis serves as the shared physical return path (Ground) for all electrical circuits, cutting the required copper wire harness mass in half.',
    'Broken Ground Wire Symptoms: When an automotive tail-light ground connection corrodes, current from the brake light finds alternative sneak paths through the turn signal filament, causing strange ghost illumination when braking.'
  ],
  realWorldNonIdeal: [
    'Contact resistance on switches and terminal blocks degrades over time due to oxidation (adds 50 mΩ to 2 Ω in series with the loop).',
    'Real switches spark slightly on opening inductive loads due to collapsing magnetic fields attempting to sustain current across the air gap.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Set DMM selector dial to DC Volts (V=).',
      'Measure source open-circuit voltage across battery terminals with switch OPEN (reads +12.60 V).',
      'Close switch S1; remeasure voltage across battery terminals (reads +12.10 V under load).',
      'Measure voltage drop across the load resistor (reads +11.85 V).',
      'Measure voltage drop along the forward copper wire (reads +0.15 V) and return wire (reads +0.10 V).',
      'Switch DMM to DC Current mode (10A jack), break the return path, and insert meter in series to measure loop current (reads 4.62 A).'
    ],
    expectedReading: 'Sum of wire drops + load drop equals loaded source terminal voltage (11.85V + 0.15V + 0.10V = 12.10V).',
    safetyPrecautions: ['Never connect an ammeter directly across voltage source terminals (causes a dead short circuit).']
  },
  commonMisconceptions: [
    {
      misconception: 'Current is consumed or used up by the load as it passes through.',
      scientificReality: 'Electric charge is strictly conserved. The number of electrons entering a load per second identically equals the number exiting per second. Only the potential energy carried by the charge carriers is converted into heat or light.'
    },
    {
      misconception: 'A single wire from a battery to a light bulb is enough to make it glow.',
      scientificReality: 'Without a return path to complete the loop, electrons cannot circulate. A minute quantity of charge will shift for a picosecond until electrostatic repulsion stops further movement, leaving the bulb unlit.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Circuit delivers zero power to the load despite a fully charged battery',
      probableCause: 'Open circuit condition due to blown fuse, disconnected wire, cold solder joint, or open switch',
      diagnosticCheck: 'Use DMM in DC Voltage mode: measure voltage across each component in the loop. The open element will drop the entire 12V source voltage across its open terminals.',
      remedy: 'Locate the component or connection with full voltage across it and repair the broken conductor or replace the open component.'
    },
    {
      symptom: 'Battery discharges extremely rapidly, wires get hot, and load receives zero voltage',
      probableCause: 'Short circuit bypassing the load directly across source terminals',
      diagnosticCheck: 'Check resistance between forward and return rails with power disconnected (reads ~0.0 Ω instead of rated load resistance).',
      remedy: 'Inspect PCB or harness for pinched wires, solder bridges, or conductive debris shorting the power rails.'
    }
  ],
  hardwareApplication: 'Battery-powered embedded systems, automotive wiring looms, industrial relay control loops, and power distribution units (PDUs).',
  practiceQuestions: [
    {
      id: 'q-ch3-1-1',
      question: 'Why does current instantly cease in every part of a series circuit the moment a single wire is cut?',
      options: [
        'Electrons at the battery run out of pushing force immediately',
        'Surface charges accumulate at the break within picoseconds, creating an opposing electric field that cancels the driving field throughout the loop',
        'The cut wire absorbs all remaining electrons from the conductor',
        'Resistance drops to zero at the severed wire ends'
      ],
      correctOptionIndex: 1,
      explanation: 'When a wire is cut, electrons bunch up at the open ends within picoseconds. These surface charges establish an electrostatic field equal and opposite to the battery’s field, reducing net internal E-field to zero throughout the conductor and halting current everywhere.',
      hint: 'Think about what surface charges do at the cut ends.'
    },
    {
      id: 'q-ch3-1-2',
      question: 'A 24V industrial supply powers a 48 Ω solenoid valve. If the return cable has a contact resistance of 2.0 Ω, what is the current in the loop?',
      options: [
        '0.500 A',
        '0.480 A',
        '0.520 A',
        '12.0 A'
      ],
      correctOptionIndex: 1,
      explanation: 'Total loop resistance R_total = 48 Ω + 2.0 Ω = 50.0 Ω. Loop current I = V / R_total = 24.0 V / 50.0 Ω = 0.480 A (480 mA).',
      hint: 'Add the solenoid resistance and return cable resistance together.'
    }
  ],
  challengeProblem: {
    statement: 'An off-grid 24V solar monitoring station powers a 12W microcontroller node located 50 meters away using 22 AWG copper wire (resistance = 0.053 Ω/meter). (a) Calculate the total round-trip wire resistance. (b) Calculate the voltage drop across the cable and the actual voltage received at the 12W load (assuming the load draws approximately 0.50 A). (c) What minimum wire gauge would ensure voltage drop remains under 2% (0.48 V)?',
    solutionHint: 'Remember that round-trip length is 2 × 50 m = 100 meters. For (c), set R_max = V_drop / I and find resistance per meter.',
    numericalAnswer: 'Round-trip R = 5.3 Ω; Voltage drop = 2.65 V (11.0% drop, 21.35V at load); Requires 14 AWG or thicker wire.'
  },
  masteryCheck: {
    prompt: 'Explain from first principles why an open circuit has zero current but maximum voltage across its break, whereas a dead short circuit has maximum current but near-zero voltage across the fault.',
    rubricCriteria: [
      'States that an open circuit has infinite resistance (R → ∞), so I = V/R = 0 A, and all source potential appears across the break.',
      'States that a short circuit has near-zero resistance (R → 0), collapsing the voltage drop V = I·R to near zero while current is limited only by source internal resistance.',
      'Connects the open circuit behavior to electrostatic surface charge accumulation blocking current flow.'
    ]
  },
  bookReferences: [
    {
      bookId: 'practical-electronics-inventors',
      bookTitle: 'Practical Electronics for Inventors',
      author: 'Paul Scherz & Simon Monk',
      chapter: 'Chapter 2: Theory of Electricity',
      pageNumber: 7,
      sectionTitle: '2.1 Basic Circuit Concepts and Closed Loops',
      quoteSnippet: 'An electric circuit is any continuous path along which charge can flow. If the path is broken at any point, charge stops moving everywhere in the circuit.'
    }
  ],
  punjabiSummary: 'ਇੱਕ ਇਲੈਕਟ੍ਰੀਕਲ ਸਰਕਟ (Electrical Circuit) ਬਿਜਲਈ ਚਾਰਜ ਦੇ ਲਗਾਤਾਰ ਘੁੰਮਣ ਲਈ ਇੱਕ ਬੰਦ ਰਸਤਾ (Closed Loop) ਹੁੰਦਾ ਹੈ। ਇਸ ਵਿੱਚ ਚਾਰ ਮੁੱਖ ਚੀਜ਼ਾਂ ਹੁੰਦੀਆਂ ਹਨ: ਊਰਜਾ ਸਰੋਤ (Energy Source ਜਿਵੇਂ ਬੈਟਰੀ), ਲੋਡ (Load ਜਿਵੇਂ ਬਲਬ ਜਾਂ ਮੋਟਰ), ਅੱਗੇ ਜਾਣ ਵਾਲੀ ਤਾਰ (Forward Conductor), ਅਤੇ ਵਾਪਸ ਮੁੜਨ ਵਾਲਾ ਰਸਤਾ (Return Path)। ਜੇਕਰ ਸਰਕਟ ਕਿਤੋਂ ਵੀ ਟੁੱਟ ਜਾਵੇ (Open Circuit), ਤਾਂ ਪੂਰੇ ਲੂਪ ਵਿੱਚੋਂ ਕਰੰਟ ਤੁਰੰਤ ਜ਼ੀਰੋ ਹੋ ਜਾਂਦਾ ਹੈ ਕਿਉਂਕਿ ਇਲੈਕਟ੍ਰੌਨਾਂ ਦਾ ਘੁੰਮਣਾ ਰੁਕ ਜਾਂਦਾ ਹੈ।'
};
