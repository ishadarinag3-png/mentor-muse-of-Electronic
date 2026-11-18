import { CurriculumLesson } from '../../types';

export const ch3_lesson14_short_circuits: CurriculumLesson = {
  id: 'ch3_l14_short_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 14: Short Circuits',
  shortDescription: 'Master the physics, hazards, and mitigation of short circuits: zero resistance (R → 0), zero voltage drop (V = 0), massive fault currents (I_sc), Joule heating fires, PCB solder bridge faults, and protective interruption devices (fuses, breakers, PTCs).',
  estimatedMinutes: 30,
  learningObjectives: [
    'Define a short circuit from ideal circuit theory (R → 0, G → ∞, V = 0) and practical parasitic impedance perspectives.',
    'Calculate prospective short-circuit fault currents limited only by source internal resistance and wiring impedance.',
    'Explain the physical mechanisms of thermal destruction, explosive arc flash, magnetic repulsion forces, and battery thermal runaway.',
    'Differentiate between intentional zero-ohm jumpers / shunt switches and catastrophic unintentional fault shorts.',
    'Design multi-tiered short-circuit protection using fast-acting fuses, thermal-magnetic circuit breakers, and resettable PTC polyfuses.'
  ],
  prerequisites: ['ch3_l1_what_is_a_circuit', 'ch3_l5_parallel_circuits', 'ch3_l12_circuit_power_balance'],
  whyItMatters: 'Short circuits represent the most destructive failure mode in electrical engineering. A dead short on a 12V car battery or 480V industrial switchgear can release tens of thousands of amperes in milliseconds, vaporizing copper, starting fires, and destroying silicon without proper protection.',
  intuitionAnalogy: 'Think of a hydroelectric dam where the entire concrete spillway suddenly collapses to sea level: instead of water turning turbines at a controlled flow rate, the entire reservoir empties all at once in a catastrophic, uncontrolled torrent. A short circuit bypasses all intended load resistance, unleashing the full destructive energy of the power source.',
  microscopicPhysics: 'When an ideal zero-resistance conductor bridges two nodes of differing potential, the macroscopic resistance approaches the atomic lattice scattering limit of the copper itself. Because the electric field in the shorting strap is virtually zero (E ≈ 0, V = 0), electrons experience zero resistive drag, and the current surges toward astronomical magnitudes until limited purely by the chemical reaction rate in batteries or the internal winding impedance of power transformers.',
  formalDefinition: 'A short circuit is a zero-resistance connection between two nodes of a circuit that forces the potential difference between them to zero (V_short = 0 V) while allowing an arbitrary and potentially destructive fault current (I_sc) to flow through the connection.',
  coreTheory: 'Key governing principles of Short Circuits:\n1. Zero Voltage Constraint: V_{\\text{short}} = 0.00 V across the short circuit terminals.\n2. Prospective Short-Circuit Current (PSCC): In any real circuit, short-circuit current is limited only by the source internal resistance R_{source} and conductor loop resistance R_{wire}: I_{sc} = V_s / (R_{source} + R_{wire}).\n3. Catastrophic Joule Heating: The power dissipated in the internal source and wiring resistance scales with the SQUARE of the fault current: P_{fault} = I_{sc}^2 · R_{parasitic}. In a 12V car battery (R_int = 10 mΩ), I_{sc} = 1200 A, generating P = (1200)² · (0.01) = 14.4 kiloWatts of explosive heat in the battery!\n4. Parallel Load Starvation: Connecting a short circuit in parallel with a load reduces the parallel equivalent resistance to zero (R_{parallel} = 0 Ω), dropping the voltage across the load to 0V and starving it of all current (I_{load} = 0 A).\n5. Protective Devices:\n   - Fast-Acting Fuses: Thin metal wire melts via I²t Joule heating in milliseconds.\n   - Circuit Breakers: Bimetallic strip (thermal trip for mild overloads) combined with an electromagnet (magnetic trip for instantaneous short circuits).\n   - PTC Polyfuses: Conductive polymer matrix expands and becomes insulating when heated by overcurrent.',
  mathematicalModel: [
    {
      id: 'eq-ch3-14-short-limit',
      name: 'Mathematical Definition & Prospective Short-Circuit Current',
      latex: 'R_{\\text{short}} \\to 0, \\quad V = 0\\text{ V}, \\quad I_{\\text{sc}} = \\frac{V_s}{R_{\\text{int}} + R_{\\text{wire}}}',
      plain: 'R_short -> 0, V = 0 V, I_sc = V_s / (R_int + R_wire)',
      variables: [
        { symbol: 'I_sc', meaning: 'Prospective Short-Circuit Fault Current', unit: 'Amperes (A)' },
        { symbol: 'V_s', meaning: 'Open-Circuit Source Voltage', unit: 'Volts (V)' },
        { symbol: 'R_int', meaning: 'Internal Source Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_wire', meaning: 'Total Loop Wiring Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'I_sc = 12.0 V / (0.008 Ω + 0.004 Ω) = 12.0 V / 0.012 Ω = 1,000.0 A',
      result: '1,000.0 Amperes'
    },
    {
      id: 'eq-ch3-14-i2t-energy',
      name: 'Joule Integral / Let-Through Energy (I²t)',
      latex: 'I^2 t = \\int_0^{t_{\\text{clear}}} i(t)^2 \\, dt',
      plain: 'I^2 t = integral(i^2 dt)',
      variables: [
        { symbol: 'I^2t', meaning: 'Melting Energy Rating of Fuse / Conductor', unit: 'Ampere²-seconds (A²s)' },
        { symbol: 't_clear', meaning: 'Fault Clearing Time', unit: 'Seconds (s)' }
      ],
      workedSubstitution: 'I^2 t = (1000 A)^2 * 0.002 s = 2,000 A²s',
      result: '2,000 A²s'
    }
  ],
  derivationSteps: [
    'Consider a practical voltage source V_s with non-zero internal resistance R_int connected to a load R_L via wiring resistance R_wire.',
    'Circuit current under normal conditions is I = V_s / (R_int + R_wire + R_L).',
    'Now introduce a dead short circuit across the load terminals (R_L → 0).',
    'By Ohm’s Law across the shorted terminals: V_term = I · R_L = I · (0) = 0.0 V (Terminal voltage collapses to zero).',
    'The total circuit resistance is now just R_total = R_int + R_wire.',
    'The fault current reaches its prospective maximum: I_sc = V_s / (R_int + R_wire).',
    'Because R_int + R_wire is typically a few milliohms, I_sc becomes extremely large (hundreds to thousands of amperes) (Q.E.D.).'
  ],
  assumptions: [
    'Conductor temperature rise does not instantly melt the conductor before peak current is reached.',
    'Linear source model (battery or transformer) valid during the initial millisecond transient.'
  ],
  workedExample: {
    problemStatement: 'A 12.0 V automotive lead-acid battery has an internal resistance of R_int = 10.0 mΩ (0.010 Ω). A mechanic accidentally drops a steel wrench across the battery terminals, creating a short circuit with a contact resistance of R_wrench = 5.0 mΩ (0.005 Ω). (a) Calculate the prospective short-circuit current I_sc. (b) Calculate the terminal voltage of the battery while shorted. (c) Calculate the power dissipated inside the battery and the power dissipated in the wrench. (d) If the wrench remains in place for 3.0 seconds, how much thermal energy (in Joules) is released?',
    givenValues: {
      'Battery Open-Circuit Voltage': '12.0 V',
      'Battery Internal Resistance (R_int)': '10.0 mΩ (0.010 Ω)',
      'Wrench Resistance (R_wrench)': '5.0 mΩ (0.005 Ω)',
      'Duration (t)': '3.0 seconds'
    },
    stepByStepSolution: [
      'Step 1: Calculate total loop resistance: R_total = R_int + R_wrench = 0.010 Ω + 0.005 Ω = 0.015 Ω (15.0 mΩ).',
      'Step 2: Calculate prospective short-circuit current: I_sc = V_s / R_total = 12.0 V / 0.015 Ω = 800.0 Amperes.',
      'Step 3: Calculate battery terminal voltage during the short: V_term = I_sc · R_wrench = 800.0 A · 0.005 Ω = 4.00 V (The remaining 8.0 V is dropped internally inside the battery!).',
      'Step 4: Calculate power dissipated inside the battery: P_battery = I_sc² · R_int = (800 A)² · 0.010 Ω = 640,000 · 0.010 = 6,400 Watts (6.4 kW!).',
      'Step 5: Calculate power dissipated in the wrench: P_wrench = I_sc² · R_wrench = (800 A)² · 0.005 Ω = 3,200 Watts (3.2 kW of red-hot heat!).',
      'Step 6: Calculate total thermal energy released in 3 seconds: E_total = P_total · t = (6,400 W + 3,200 W) · 3.0 s = 9,600 W · 3.0 s = 28,800 Joules (28.8 kJ) — enough energy to boil electrolyte and weld the wrench to the terminals!'
    ],
    finalAnswer: 'Short-Circuit Current I_sc = 800.0 A; Terminal Voltage = 4.00 V; Battery Power = 6.4 kW; Wrench Power = 3.2 kW; Thermal Energy = 28.8 kJ'
  },
  circuitDiagram: {
    title: 'Short Circuit Fault and Internal Power Dissipation Diagram',
    circuitId: 'ch3-short-circuit-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      +---------------------[ Real 12V Battery ]---------------------+
      |                                                             |
      |   [ Ideal 12V Source ]               [ R_int: 10 mΩ ]       |
      |          +---+                             +---+            |
      |          | + |                             |   |            |
      +--------->|   |---------------------------->|   |------------+
                 | - |                             +---+            |
                 +---+                        (P_int = 6,400 W!)    | [ Pos Terminal ]
                   |                                                |   V_term = 4.0V
                   +------------------------------------------------+   
                                                                    |
                                                     ===============+===============
                                                     |  DEAD SHORT (R_wrench = 5 mΩ) |
                                                     |  I_sc = 800 AMPERES SURGE!   |
                                                     |  P_wrench = 3,200 WATTS!      |
                                                     ===============================
                                                                    |
      [ Negative Terminal / Common Ground: 0.0 V ]------------------+`,
    schematicNodes: [
      'Internal Ideal Source Node: +12.0 V',
      'Battery Positive Terminal: Drops from 12V down to 4.0 V under 800A load',
      'Battery Negative Terminal: 0.0 V Reference'
    ],
    diagramExplanation: {
      whatItRepresents: 'A real 12V battery subjected to a dead short circuit, illustrating internal voltage drop, terminal voltage collapse, and massive 9.6 kW total heat generation.',
      keyParts: ['Ideal 12V Source', 'Internal Resistance R_int (10 mΩ)', 'Dead Short Fault (5 mΩ)', 'Battery Terminals'],
      signalRelationships: 'The 800A fault current drops 8.0V across internal resistance and 4.0V across the wrench, converting chemical energy directly into destructive heat.',
      whatToNotice: 'The terminal voltage does not measure 12V during a short; it collapses to 4V due to internal resistance.',
      commonMistake: 'Believing that a short circuit has 0 Watts of power (the short itself drops low voltage, but the entire circuit dissipates massive kilowatt power).'
    }
  },
  visuals: [
    {
      id: "ch3-l14-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "A short circuit's signature: a heat-damaged plug",
      caption: "This plug's melted, scorched body is what uncontrolled current does to plastic and copper. A short circuit removes the load that was supposed to limit the current — and this lesson calculates just how violent the result can be.",
      photo: {
        src: "/photos/ch3-l14-burnt-plug.jpg",
        alt: "A short circuit's signature: a heat-damaged plug",
        fileName: "Failed schuko plug.jpg",
        credit: "Phiarc",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Failed_schuko_plug.jpg",
      },
    },
    {
      id: "ch3-l14-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "Anatomy of a short circuit",
      caption: "A wrench across a car battery leaves only milliohms in the loop: 15 mΩ total lets 800 A flow. The battery's own internal resistance drops 8 V inside the case, the terminals collapse to 4 V, and kilowatts turn into heat where no heat was designed for.",
      primary: true,
      diagramId: "ch3-d-short-circuit",
    },
    {
      id: "ch3-l14-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "The first second of a short",
      caption: "A short is a race: current leaps within microseconds, heating follows the square of the current, and the protection — fuse or breaker — must clear the fault before insulation melts. The event is won or lost in the first cycles, which is why clearing ratings are specified in milliseconds.",
      diagramId: "ch3-p-short-event",
    },
    {
      id: "ch3-l14-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "The short's opponent: a circuit breaker",
      caption: "This DIN-rail breaker is the engineered answer to the short circuit: a magnetic trip senses the fault current's surge and snaps the contacts open in milliseconds. Where a fuse sacrifices itself once, a breaker can be reset and returned to duty.",
      photo: {
        src: "/photos/ch3-l14-circuit-breaker.jpg",
        alt: "The short's opponent: a circuit breaker",
        fileName: "Circuit breaker 2 pole on DIN rail.JPG",
        credit: "Kae",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Circuit_breaker_2_pole_on_DIN_rail.JPG",
      },
    },
  ],
  practicalInterpretation: [
    'PCB Solder Bridges (Tin Whiskers / Solder Blobs): During SMD reflow soldering, excess solder paste can bridge adjacent 0.5 mm pitch pins (e.g. bridging 3.3V power to GND). A bench supply with current-limiting (CC mode set to 100 mA) prevents frying the IC during initial bring-up.',
    'Thermal Camera Short Localization: Technicians inject 1.0 V at 500 mA into a shorted power plane and use an infrared thermal camera (FLIR) to spot the glowing hot shorted ceramic capacitor in seconds.'
  ],
  realWorldNonIdeal: [
    'Inductance in long wiring harnesses limits the initial rate of current rise (di/dt = V/L), delaying peak short-circuit current by several microseconds.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'DISCONNECT POWER COMPLETELY before checking for unpowered PCB shorts.',
      'Set DMM to Continuity / Resistance Mode (Ω / Beeper).',
      'Touch probes across V_cc rail and Ground.',
      'If DMM beeps continuously and displays < 0.5 Ω, a dead short exists.',
      'To locate the short without desoldering components: switch DMM to high-resolution 4-wire milliohm mode or inject 1V with a current-limited bench supply and measure millivolt drops along the PCB trace toward the lowest resistance point.'
    ],
    expectedReading: 'Unpowered short measures < 0.5 Ω; Powered short causes power supply to hit Current Limit with voltage collapsing near 0V.',
    safetyPrecautions: ['NEVER test high-energy short circuits without proper eye protection, arc flash gear, and fused test leads.']
  },
  commonMisconceptions: [
    {
      misconception: 'A short circuit always produces infinite current.',
      scientificReality: 'In the real physical world, infinite current is impossible; fault current is strictly limited by the finite internal resistance of the power source, battery chemistry, wiring resistance, and transformer impedance.'
    },
    {
      misconception: 'Fuses protect circuits by eliminating short circuits.',
      scientificReality: 'A fuse does NOT prevent a short circuit from happening; it is a sacrificial thermal link that safely OPENS the circuit to interrupt the fault current after it occurs, preventing fires.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Bench power supply voltage collapses to 0.1V and red "CC" (Constant Current) LED illuminates',
      probableCause: 'Dead short between VDD and GND on the device under test (e.g. reversed polarized tantalum capacitor or solder bridge)',
      diagnosticCheck: 'Feel board components with a finger or thermal camera to find the component dissipating heat.',
      remedy: 'Remove solder bridge with solder wick or replace shorted ceramic decoupling capacitor.'
    },
    {
      symptom: 'Main circuit breaker trips with a loud bang and flash immediately upon flipping switch',
      probableCause: 'Direct line-to-neutral or line-to-ground dead short in appliance wiring',
      diagnosticCheck: 'Check resistance between plug prongs with an ohmmeter (must NOT read 0 Ω with switch on).',
      remedy: 'Locate and repair pinched or frayed power cord insulation.'
    }
  ],
  hardwareApplication: 'Fast-acting ceramic fuses, thermal-magnetic breakers, PTC resettable fuses (polyfuses), current-limited bench supplies, and hot-swap controllers.',
  practiceQuestions: [
    {
      id: 'q-ch3-14-1',
      question: 'A 24.0 V DC power supply has an internal resistance of 0.08 Ω. What is the prospective short-circuit current if a zero-resistance wire short-circuits the output?',
      options: [
        '24 A',
        '300 A',
        '0 A',
        '1.92 A'
      ],
      correctOptionIndex: 1,
      explanation: 'I_sc = V_s / R_int = 24.0 V / 0.08 Ω = 300.0 Amperes.',
      hint: 'Divide source voltage by internal resistance.'
    },
    {
      id: 'q-ch3-14-2',
      question: 'What happens to the voltage across a 1 kΩ load resistor when a dead short circuit is placed directly in parallel with it?',
      options: [
        'Voltage doubles',
        'Voltage collapses to 0 V because the short provides an ideal zero-resistance path',
        'Voltage remains unchanged',
        'Voltage reverses polarity'
      ],
      correctOptionIndex: 1,
      explanation: 'In a parallel combination, components share identical voltage. Because a short circuit forces terminal voltage to 0 V, the parallel resistor also has 0 V across it (starving it of current).',
      hint: 'Parallel components share the exact same voltage.'
    }
  ],
  challengeProblem: {
    statement: 'A 120 V AC utility line has a source impedance of Z_source = 0.25 Ω (including transformer and service drop wire). A dead short occurs at a wall outlet. (a) Calculate the instantaneous peak short-circuit current. (b) If a Type B 15 A magnetic circuit breaker trips in about 10 milliseconds (an idealised clearing time assumed for this exercise — IEC 60898-1 guarantees the Type B instantaneous trip range of 3–5 × I_n, here 45–75 A, not an exact trip time; at 480 A, about 32 × I_n, the breaker is deep in its instantaneous zone), calculate the total let-through energy (I²t) in A²s. (c) Calculate the peak instantaneous power dissipated in the utility wiring during the fault.',
    solutionHint: 'I_rms = 120 / 0.25 = 480 A. I_peak = 480 · √2 = 678.8 A. I²t = (480)² · 0.010 s.',
    numericalAnswer: '(a) I_peak = 678.8 A (symmetrical peak, neglecting DC offset; I_rms = 480 A); (b) I²t = (480)² · 0.010 = 2,304 A²s; (c) The cycle-average power is (480)² · 0.25 = 57.6 kW; the peak instantaneous power is P_peak = I_peak² · 0.25 = (678.8)² · 0.25 = 115.2 kW.'
  },
  masteryCheck: {
    prompt: 'Define a short circuit mathematically and physically. Explain how a short circuit causes voltage collapse across parallel loads, and describe three distinct hardware protection mechanisms used to prevent electrical fires.',
    rubricCriteria: [
      'Defines R → 0, V = 0, I_sc = V_s / R_internal.',
      'Explains that because parallel branches share identical potential, V = 0 forces current through parallel loads to zero (I_load = 0/R = 0).',
      'Describes Fuses (thermal melting), Circuit Breakers (magnetic solenoid / bimetallic strip), and PTC Polyfuses (conductive polymer phase expansion).',
      'Mentions I²t let-through energy and prospective fault current.'
    ]
  },
  bookReferences: [
    {
      bookId: 'practical-electronics-inventors',
      bookTitle: 'Practical Electronics for Inventors',
      author: 'Paul Scherz & Simon Monk',
      chapter: 'Chapter 2: Theory of Electricity',
      pageNumber: 13,
      sectionTitle: '2.3.2 Short Circuits and Overcurrent Protection',
      quoteSnippet: 'A short circuit provides an unintended path of low resistance, bypassing the load and causing huge currents that can destroy power sources and ignite wiring.'
    }
  ],
  punjabiSummary: 'ਸ਼ਾਰਟ ਸਰਕਟ (Short Circuit) ਵਿੱਚ ਦੋ ਬਿੰਦੂਆਂ ਵਿਚਕਾਰ ਜ਼ੀਰੋ ਵਿਰੋਧ (R → 0) ਵਾਲਾ ਸਿੱਧਾ ਰਸਤਾ ਬਣ ਜਾਂਦਾ ਹੈ:\n1. ਵੋਲਟੇਜ ਡ੍ਰੌਪ 0V ਹੁੰਦਾ ਹੈ, ਪਰ ਕਰੰਟ ਬਹੁਤ ਤੇਜ਼ੀ ਨਾਲ ਸੈਂਕੜੇ/ਹਜ਼ਾਰਾਂ ਐਂਪੀਅਰ ਤੱਕ ਵੱਧ ਜਾਂਦਾ ਹੈ (I_sc = V/R_internal)।\n2. ਖ਼ਤਰਾ: ਭਾਰੀ ਕਰੰਟ ਕਾਰਨ ਤਾਰਾਂ ਬਹੁਤ ਜ਼ਿਆਦਾ ਗਰਮ ਹੋ ਕੇ ਅੱਗ ਫੜ ਲੈਂਦੀਆਂ ਹਨ (P = I²R) ਅਤੇ ਬੈਟਰੀਆਂ ਧਮਾਕੇ ਨਾਲ ਫਟ ਸਕਦੀਆਂ ਹਨ।\n3. ਬਚਾਅ: ਫਿਊਜ਼ (Fuse), ਸਰਕਟ ਬ੍ਰੇਕਰ (MCB), ਅਤੇ ਰੀਸੈਟੇਬਲ ਪੌਲੀਫਿਊਜ਼ (PTC) ਦੀ ਵਰਤੋਂ ਕਰਕੇ ਕਰੰਟ ਨੂੰ ਮਿਲੀਸਕਿੰਟਾਂ ਵਿੱਚ ਕੱਟਿਆ ਜਾਂਦਾ ਹੈ।'
};
