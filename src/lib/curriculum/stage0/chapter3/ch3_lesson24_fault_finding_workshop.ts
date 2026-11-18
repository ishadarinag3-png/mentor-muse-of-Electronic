import { CurriculumLesson } from '../../types';

export const ch3_lesson24_fault_finding_workshop: CurriculumLesson = {
  id: 'ch3_l24_fault_finding_workshop',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 24: Practical Circuit Analysis & Fault Finding Workshop',
  shortDescription: 'Master systematic circuit debugging and fault finding: the Half-Split method, voltage drop probing, diagnosing open-circuit vs short-circuit vs value-shift failures, in-circuit vs out-of-circuit testing, and bench troubleshooting workflows.',
  estimatedMinutes: 40,
  learningObjectives: [
    'Apply the systematic Half-Split troubleshooting method to isolate circuit faults in logarithmic time: O(log₂ N).',
    'Diagnose open-circuit component failures using the Full Voltage Drop Signature across the open element (V_fault = V_supply).',
    'Diagnose short-circuit component failures using the Zero Voltage Drop Signature across the shorted element (V_fault = 0 V) and high upstream current.',
    'Identify component value drift (thermal stress, aging) using node voltage deviation analysis.',
    'Execute in-circuit vs out-of-circuit resistance testing safely without destroying semiconductor junctions or misdiagnosing parallel paths.'
  ],
  prerequisites: ['ch3_l9_kirchhoff_current_law', 'ch3_l10_kirchhoff_voltage_law', 'ch3_l13_open_circuits', 'ch3_l14_short_circuits', 'ch3_l19_thevenin_theorem'],
  whyItMatters: 'More than 70% of a practicing electrical engineer’s time in the laboratory or manufacturing floor is spent debugging, commissioning, and repairing circuits rather than designing from scratch. Systematic, physics-based fault diagnosis separates expert engineers from random component-swappers.',
  intuitionAnalogy: 'Think of a high-speed fiber internet line broken somewhere along a 100-mile highway: instead of walking the entire 100 miles mile-by-mile, the technician drives to Mile 50 (the half-way point) and tests for signal. If signal is good, the cut must be in the second half (Miles 50-100); if dead, the cut is in the first half. Driving to Mile 25 or Mile 75 next isolates the break in just a few measurements. This is the Half-Split debugging strategy.',
  microscopicPhysics: 'When an electrical component suffers a mechanical or semiconductor failure, it alters the boundary continuity conditions for electric fields and charge carriers. An open failure creates an infinite potential barrier where charge accumulates until the static electrostatic potential difference equals the total open-circuit Thévenin voltage. A short failure eliminates the energy-dissipating potential barrier completely, collapsing the electric field to zero and directing electron flux along path of zero resistance.',
  formalDefinition: 'Circuit Fault Finding is the structured, empirical application of circuit network theorems (KVL, KCL, Ohm’s Law, Thévenin models) combined with algorithmic search strategies (Half-Split, Signal Tracing) to isolate, verify, and resolve physical hardware defects in electrical assemblies.',
  coreTheory: 'Key governing principles of Practical Fault Finding:\n1. The 4 Universal Component Fault Modes:\n   - Open Circuit (R → ∞ Ω): Zero current flows through branch (I = 0 A); FULL source voltage appears across the open terminals (V_open = V_th); downstream nodes drop to 0 V.\n   - Short Circuit (R → 0 Ω): Zero voltage drops across the short (V_short = 0 V); maximum fault current flows; upstream series components overheat; power rails collapse.\n   - Value Shift / Degradation (R shifts +20% to +500%): Resistor burned or cracked by thermal overload; node voltages shift moderately, throwing biasing out of specification.\n   - Intermittent / High-Resistance Solder Joint (Cold Solder): Parasitic resistance (10 Ω to 100 kΩ) that varies with vibration or temperature.\n2. The Half-Split Rule: In a sequential multi-stage circuit chain, measure the midpoint node first. This eliminates 50% of the candidate failure points in a single measurement.\n3. The Voltage Probing Golden Rule: Measure DC node voltages with respect to system Ground while the circuit is POWERED ON. If a passive series component drops 100% of the supply voltage across its two terminals, THAT COMPONENT IS OPEN!\n4. In-Circuit Resistance Traps: NEVER measure resistance with circuit power ON! When measuring resistance in-circuit with power OFF, parallel sneak paths (other resistors, diodes, IC internal ESD protection) will cause the multimeter to read LOWER than the true nominal value. Desolder one leg to measure out-of-circuit.',
  mathematicalModel: [
    {
      id: 'eq-ch3-24-half-split',
      name: 'Half-Split Search Complexity',
      latex: 'N_{\\text{tests}} = \\lceil \\log_2(M) \\rceil',
      plain: 'N_tests = ceil(log2(M))',
      variables: [
        { symbol: 'N_tests', meaning: 'Maximum Number of Voltage Probes Required', unit: 'Dimensionless' },
        { symbol: 'M', meaning: 'Total Number of Suspect Stages / Components', unit: 'Dimensionless' }
      ],
      workedSubstitution: 'N_tests = ceil(log2(64 stages)) = 6 measurements to find defective stage out of 64!',
      result: '6 Measurements'
    },
    {
      id: 'eq-ch3-24-open-voltage-signature',
      name: 'Open-Circuit Fault Voltage Signature',
      latex: 'V_{\\text{fault}}(\\text{open}) = V_{\\text{th}} = V_{\\text{supply}}, \\quad I_{\\text{branch}} = 0',
      plain: 'V_fault = V_th, I = 0',
      variables: [
        { symbol: 'V_fault', meaning: 'Voltage Measured Across Open Element', unit: 'Volts (V)' }
      ],
      workedSubstitution: 'V_fault = 24.0 V across broken series resistor (0V on all downstream nodes)',
      result: '24.0 V'
    }
  ],
  derivationSteps: [
    'Assume a series chain of N resistors R1, R2, ..., RN connected across power supply V_s.',
    'Case 1: Normal healthy circuit: Current I = V_s / ∑R_k. Node voltage at node j is V_j = V_s · [ (∑_{k=j}^N R_k) / ∑R_total ].',
    'Case 2: Resistor R_m burns OPEN (R_m = ∞):\n- Total circuit resistance becomes R_total = ∞.\n- By Ohm’s Law, circuit current collapses to zero: I = V_s / ∞ = 0 A.\n- Voltage drop across all healthy resistors (k ≠ m) is V_k = I · R_k = 0 · R_k = 0.00 V.\n- By KVL around the loop: V_s - V_1 - ... - V_m - ... - V_N = 0 => V_s - 0 - ... - V_m - ... - 0 = 0 => V_m = V_s.\n- Conclusion: The entire supply voltage appears exclusively across the single open component (Q.E.D.).'
  ],
  assumptions: [
    'Multimeter input impedance is high (10 MΩ) to prevent measurement loading.',
    'Circuit power rails are properly fused and current-limited during testing.'
  ],
  workedExample: {
    problemStatement: 'A technician is troubleshooting a faulty 24.0 V industrial relay driver board. The circuit consists of: 24.0 V supply feeding R1 = 100 Ω, connected to Node A. Node A branches into: (Branch 1) R2 = 200 Ω in series with a status LED (V_f = 2.0 V) to Ground, and (Branch 2) R3 = 300 Ω in series with relay coil resistor R4 = 500 Ω to Ground (Node B is between R3 and R4). The symptom is: Relay does NOT click and the status LED is completely OFF. The technician measures the following DC node voltages with respect to Ground: V_Supply = 24.0 V, V_NodeA = 24.0 V, V_NodeB = 0.0 V. Diagnose the exact failed component and failure mode.',
    givenValues: {
      'Power Supply Rail': '24.0 V',
      'Measured Node A Voltage': '24.0 V',
      'Measured Node B Voltage': '0.0 V',
      'Status': 'LED OFF, Relay inactive'
    },
    stepByStepSolution: [
      'Step 1: Calculate expected healthy voltages (the two branches share R1, so they must be solved together by KCL at Node A — neither branch can be solved on its own):\n- KCL at Node A: (24 - V_A) / 100 = (V_A - 2) / 200 + V_A / 800, which gives V_A = 15.38 V.\n- Normal Node A expected voltage: 15.38 V.\n- Normal Node B expected voltage: V_B = V_A · [500 / (300 + 500)] = 15.38 · (500/800) = 9.62 V.\n- Normal Branch 1 current: I1 = (V_A - 2.0 V) / 200 Ω = (15.38 - 2.0) / 200 = 66.9 mA.',
      'Step 2: Analyze measured Node A voltage (V_NodeA = 24.0 V):\n- The voltage drop across R1 is ΔV_R1 = V_Supply - V_NodeA = 24.0 V - 24.0 V = 0.00 V.\n- By Ohm’s Law, the total current flowing through R1 is I_total = ΔV_R1 / R1 = 0.00 V / 100 Ω = 0.00 mA.\n- Zero current is being drawn from the power supply by either branch!',
      'Step 3: Analyze Branch 1 (LED branch):\n- Because V_NodeA = 24.0 V, Branch 1 has 24.0 V applied across it, yet the LED is OFF and drawing zero current.\n- Therefore, Branch 1 contains an OPEN CIRCUIT (either R2 is open, or the LED is burned open).',
      'Step 4: Analyze Branch 2 (Relay branch):\n- Node A is at 24.0 V, but Node B is at 0.0 V.\n- Voltage drop across R3 is ΔV_R3 = V_NodeA - V_NodeB = 24.0 V - 0.0 V = 24.0 V.\n- Voltage drop across R4 is ΔV_R4 = V_NodeB - 0.0 V = 0.0 V.\n- Current through R4 is I_R4 = 0V / 500Ω = 0 mA.\n- Resistor R3 is dropping 100% of the applied 24.0 V voltage across its terminals while passing 0 mA.\n- By the Open-Circuit Voltage Signature, Resistor R3 is BURNED OPEN (R3 = ∞)!',
      'Step 5: Final Comprehensive Diagnosis:\n- Primary Failure: Resistor R3 is open (cut/blown), disconnecting Node B from power.\n- Secondary Failure: LED or R2 is also open (likely damaged during the same overvoltage surge event).'
    ],
    finalAnswer: 'Primary Fault: Resistor R3 is BURNED OPEN (dropping full 24V across its terminals with 0V on Node B); Secondary Fault: LED or R2 open in Branch 1.'
  },
  circuitDiagram: {
    title: 'Practical Industrial Circuit Diagnostic Schematic with Fault Signatures',
    circuitId: 'ch3-fault-finding-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      FAULTY INDUSTRIAL CONTROL BOARD (POWER ON):
      [ +24.0V Supply ]
            |
          +---+  (ΔV_R1 = 24V - 24V = 0.00V ===> ZERO SUPPLY CURRENT!)
          |   |  R1 = 100 Ω
          +---+
            |
      [ NODE A: Measured = 24.0V ]-----------------------------------+
            |                                                        |
            | (Branch 1: LED)                                        | (Branch 2: Relay)
          +---+                                                    +---+
          |   | R2 = 200 Ω                                         | X | R3 = 300 Ω (BLOWN OPEN!)
          +---+                                                    +---+ (ΔV_R3 = 24V - 0V = 24.0V!)
            |                                                        |
           --- (LED: OFF)                                  [ NODE B: Measured = 0.00V ]
          \\ v /                                                      |
           ---                                                     +---+
            |                                                      |   | R4 = 500 Ω (Relay Coil)
            |                                                      +---+ (ΔV_R4 = 0.00V)
            |                                                        |
      [ Ground 0.0V ]------------------------------------------------+
      
      DIAGNOSTIC MATRIX:
      - Across R1: 0.0V drop ===> I = 0 A (Total circuit draws 0 current)
      - Across R3: 24.0V drop ===> Full supply voltage across single component = OPEN FAULT!
      - Across R4: 0.0V drop ===> Unpowered downstream element`,
    schematicNodes: [
      'Power Supply Rail: +24.0 V (Normal)',
      'Node A: +24.0 V (Abnormal: High due to zero load current)',
      'Node B: 0.00 V (Abnormal: Collapsed due to upstream open at R3)',
      'Ground Reference: 0.00 V'
    ],
    diagramExplanation: {
      whatItRepresents: 'A schematic diagram showing voltage measurement probes diagnosing an open-circuit failure on an industrial control board.',
      keyParts: ['24V Supply Rail', 'Series Resistor R1', 'Open Resistor R3 (Fault Point)', 'Relay Coil R4', 'Status LED Branch'],
      signalRelationships: 'Measuring 24V on Node A and 0V on Node B proves instantly that resistor R3 is dropping all 24 volts and is physically open.',
      whatToNotice: 'Zero current in a series branch causes healthy components to drop 0V, directing the technician directly to the single component dropping full voltage.',
      commonMistake: 'Replacing the unpowered relay coil R4 because it reads 0V, without checking the voltage drop across the upstream feeding resistor R3.'
    }
  },
  visuals: [
    {
      id: "ch3-l24-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Fault-finding as a trade: field electrical repairs",
      caption: "This technician's work is the lesson in uniform: a dead system, a meter, and a method. Fault-finding is not inspiration — it is the disciplined application of everything this chapter has taught, used in the order this lesson sets out.",
      photo: {
        src: "/photos/ch3-l24-field-repairs.jpg",
        alt: "Fault-finding as a trade: field electrical repairs",
        fileName: "Camp Margarita Electrical Repairs 140524-M-EP759-020.jpg",
        credit: "Sgt. Luis Vega",
        license: "Public domain",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Camp_Margarita_Electrical_Repairs_140524-M-EP759-020.jpg",
      },
    },
    {
      id: "ch3-l24-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The workshop board, diagnosed",
      caption: "The rail is live — Node A reads 24 V — yet R1 drops nothing, so no branch is drawing current: the relay branch proves healthy parts exist, the dark LED's branch is suspect, and R3 stands with the full 24 V across it and no current, the signature of an open component.",
      primary: true,
      diagramId: "ch3-d-faulty-board",
    },
    {
      id: "ch3-l24-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Half-split: search by halving",
      caption: "Measure at the midpoint of the suspect chain and a single reading discards half the suspects; repeat, and a sixteen-stage chain surrenders in about four measurements. Half-splitting is binary search performed with a multimeter.",
      diagramId: "ch3-p-half-split",
    },
    {
      id: "ch3-l24-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "Where faults hide: a power station's control panels",
      caption: "Panels like these concentrate hundreds of terminations, any one of which can open, short or corrode. The technicians who keep such plants running work exactly as this lesson teaches: symptoms first, midpoint measurements, prove the part, then repair.",
      photo: {
        src: "/photos/ch3-l24-control-panels.jpg",
        alt: "Where faults hide: a power station's control panels",
        fileName: "Electrical control panels in the Peenemünde Power Station.jpg",
        credit: "Siarhei Besarab",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Electrical_control_panels_in_the_Peenem%C3%BCnde_Power_Station.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Automotive Fuse and Wiring Harness Debugging: An automotive mechanic tests a dead headlight by probing voltage on both test tabs of the fuse; 12V on one side and 0V on the other proves the fuse is blown open without removing it.',
    'PCB Short-Circuit Localization with Thermal Camera: When a VDD power rail is shorted to ground (0.01 Ω), injecting 1.0 A of current from a bench supply causes the shorted MLCC capacitor to heat up to 60 °C, glowing instantly on a FLIR thermal camera.'
  ],
  realWorldNonIdeal: [
    'High-impedance multimeters can read phantom "ghost voltages" on open, ungrounded wire floating pins due to capacitive coupling from adjacent AC mains wires.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Step 1 (Visual Inspection): Inspect PCB under microscope for charred resistors, cracked ceramic capacitors, blown IC packages, or solder whiskers.',
      'Step 2 (Power-OFF Resistance Check): With power disconnected, measure resistance across power rails (VDD to GND) in Ohms mode; verify no dead shorts (<1 Ω).',
      'Step 3 (Power-ON Rail Check): Apply power with current limit set to 100 mA; measure DC voltage on all voltage regulator outputs (5V, 3.3V, 1.8V).',
      'Step 4 (Half-Split Node Probing): Connect black DMM probe to chassis GND; probe signal path at midpoint node.',
      'Step 5 (Component Voltage Drop Signature): Measure differential voltage across suspicious series components; look for 100% supply drop (Open) or 0% drop under high current (Short).'
    ],
    expectedReading: 'Healthy components show expected proportional drops; open components drop full rail voltage; shorted components drop 0.00 V.',
    safetyPrecautions: ['Set bench power supply current limits BEFORE powering on untested or repaired circuit boards to prevent component explosions.']
  },
  commonMisconceptions: [
    {
      misconception: 'If a node measures 0 Volts, that node must be shorted directly to Ground.',
      scientificReality: 'A node can read 0 Volts either because it is shorted to ground OR because an upstream series component is open, cutting off all power to that node.'
    },
    {
      misconception: 'You should always desolder every component to test it with a multimeter.',
      scientificReality: 'Systematic in-circuit voltage probing with power ON reveals 95% of faults in seconds without damaging fragile PCB copper pads through unnecessary desoldering.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Bench power supply instantly enters CC (Constant Current) mode and voltage collapses to 0.5V',
      probableCause: 'Dead short circuit on power rail (e.g. cracked ceramic bypass capacitor or backwards tantalum capacitor)',
      diagnosticCheck: 'Disconnect power, use DMM in milliohm 4-wire mode or use a thermal imaging camera with 1A current injected to locate the hot spot.',
      remedy: 'Remove shorted MLCC bypass capacitor and replace with correctly rated component.'
    },
    {
      symptom: 'Circuit operates intermittently when the PCB is flexed or tapped',
      probableCause: 'Cold solder joint, fractured BGA solder ball, or cracked surface-mount resistor',
      diagnosticCheck: 'Use freeze spray (aerosol cold spray) and a wooden probe stick while monitoring output on an oscilloscope.',
      remedy: 'Reflow suspect solder joints with flux and fresh solder.'
    }
  ],
  hardwareApplication: 'PCB manufacturing test fixtures, automotive electronic diagnostics, aerospace avionics line maintenance, and consumer electronics repair benches.',
  practiceQuestions: [
    {
      id: 'q-ch3-24-1',
      question: 'In a series circuit powered by a 12.0 V battery containing three resistors (R1, R2, R3), a technician measures 0 V across R1, 12.0 V across R2, and 0 V across R3. What is the fault?',
      options: [
        'Resistor R1 is shorted',
        'Resistor R2 is burned open',
        'Resistor R3 is burned open',
        'The battery is dead'
      ],
      correctOptionIndex: 1,
      explanation: 'Because resistor R2 is dropping the ENTIRE 12.0 V supply voltage across its terminals while R1 and R3 drop 0 V (due to zero loop current), resistor R2 is open (R2 = ∞).',
      hint: 'The component that drops 100% of the supply voltage in a series circuit is the open component.'
    },
    {
      id: 'q-ch3-24-2',
      question: 'Why does an in-circuit resistance measurement with a multimeter often read LOWER than the actual component value marked on the resistor?',
      options: [
        'Multimeters lose calibration inside circuits',
        'Parallel alternate circuit paths (other resistors, IC internal diodes) provide parallel conduction paths',
        'In-circuit copper traces add negative resistance',
        'Multimeter test leads have high capacitance'
      ],
      correctOptionIndex: 1,
      explanation: 'Other components connected in parallel across the resistor provide parallel current paths (R_measured = R_target || R_circuit), lowering the measured equivalent resistance.',
      hint: 'Parallel branches always reduce total equivalent resistance.'
    }
  ],
  challengeProblem: {
    statement: 'A 5-stage cascade voltage divider consists of five series resistors (R1 through R5, each nominally 1.0 kΩ) connected across a 50.0 V DC power supply. Node 0 is +50V, Node 1 is between R1-R2, Node 2 is between R2-R3, Node 3 is between R3-R4, Node 4 is between R4-R5, and Node 5 is Ground (0V). A technician measures the following node voltages: V_Node0 = 50.0 V, V_Node1 = 50.0 V, V_Node2 = 50.0 V, V_Node3 = 0.0 V, V_Node4 = 0.0 V, V_Node5 = 0.0 V. (a) Identify the defective resistor and its failure mode. (b) Explain why Node 1 and Node 2 read 50.0 V. (c) Explain why Node 3 and Node 4 read 0.0 V.',
    solutionHint: 'Look at the voltage drop across each resistor: ΔV_R1 = 50-50=0V, ΔV_R2 = 50-50=0V, ΔV_R3 = 50-0=50.0V!, ΔV_R4 = 0-0=0V, ΔV_R5 = 0-0=0V.',
    numericalAnswer: '(a) Resistor R3 is BURNED OPEN (R3 = ∞); (b) Nodes 1 and 2 are tied to +50V through zero-current healthy resistors R1 and R2; (c) Nodes 3 and 4 are tied to Ground (0V) through zero-current healthy resistors R4 and R5.'
  },
  masteryCheck: {
    prompt: 'Describe the systematic procedure for troubleshooting an electronic circuit using voltage probing and the Half-Split method. Detail the specific voltage signatures of open circuits versus short circuits.',
    rubricCriteria: [
      'Explains Half-Split method: probing at the circuit midpoint to isolate fault to upstream or downstream half in O(log₂ N) steps.',
      'Defines Open Circuit Signature: drops 100% of available Thévenin supply voltage across its terminals while current is zero.',
      'Defines Short Circuit Signature: drops 0.00 V across its terminals while drawing excessive current and causing power rails to collapse.',
      'Explains why in-circuit resistance measurements read low due to parallel sneak paths and why power must be disconnected before Ohm measurements.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics',
      author: 'Paul Horowitz & Winfield Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 42,
      sectionTitle: '1.4 Circuit Troubleshooting Principles',
      quoteSnippet: 'When troubleshooting, think like a detective: use voltage measurements relative to ground to trace where current is flowing or blocked. An open component drops all the voltage; a shorted component drops none.'
    }
  ],
  punjabiSummary: 'ਸਰਕਟ ਫਾਲਟ ਫਾਈਂਡਿੰਗ ਅਤੇ ਰਿਪੇਅਰ ਵਰਕਸ਼ਾਪ (Fault Finding Workshop):\n1. ਹਾਫ-ਸਪਲਿਟ ਤਰੀਕਾ (Half-Split Method): ਵੱਡੇ ਸਰਕਟ ਦੇ ਅੱਧ ਵਿਚਕਾਰ ਵੋਲਟੇਜ ਮਾਪੋ; ਇਸ ਨਾਲ ਇੱਕੋ ਮਿਣਤੀ ਵਿੱਚ ਅੱਧੀ ਸਮੱਸਿਆ ਛਾਂਟੀ ਜਾਂਦੀ ਹੈ।\n2. ਓਪਨ ਸਰਕਟ ਦੀ ਪਛਾਣ (Open Circuit Signature):\n   - ਖਰਾਬ ਓਪਨ ਰਜਿਸਟਰ/ਤਾਰ ਦੇ ਦੋਵਾਂ ਸਿਰਿਆਂ ਵਿਚਕਾਰ ਪੂਰੀ ਦੀ ਪੂਰੀ ਸਪਲਾਈ ਵੋਲਟੇਜ (100% Drop) ਦਿਖਾਈ ਦਿੰਦੀ ਹੈ, ਅਤੇ ਅਗਲੇ ਸਾਰੇ ਨੋਡ 0V ਹੋ ਜਾਂਦੇ ਹਨ।\n3. ਸ਼ਾਰਟ ਸਰਕਟ ਦੀ ਪਛਾਣ (Short Circuit Signature):\n   - ਸ਼ਾਰਟ ਹੋਏ ਕੰਪੋਨੈਂਟ ਦੇ ਆਰ-ਪਾਰ 0V ਡ੍ਰੌਪ ਹੁੰਦਾ ਹੈ ਅਤੇ ਬਿਜਲੀ ਸਪਲਾਈ ਬਹੁਤ ਜ਼ਿਆਦਾ ਕਰੰਟ ਖਿੱਚਦੀ ਹੈ।\n4. ਸੁਨਹਿਰੀ ਨਿਯਮ: ਚੱਲਦੇ ਸਰਕਟ ਵਿੱਚ ਕਦੇ ਵੀ ਓਹਮ (ਰਜਿਸਟੈਂਸ) ਨਾ ਮਾਪੋ; ਹਮੇਸ਼ਾ ਗਰਾਊਂਡ ਦੇ ਮੁਕਾਬਲੇ ਡੀਸੀ ਵੋਲਟੇਜ ਮਾਪ ਕੇ ਫਾਲਟ ਫੜੋ।'
};
