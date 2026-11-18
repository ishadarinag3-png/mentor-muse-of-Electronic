import { CurriculumLesson } from './types';
import { CHAPTER_1_LESSONS } from './stage0/chapter1_intro';
import { CHAPTER_2_LESSONS } from './stage0/chapter2_quantities';
import { CHAPTER_3_LESSONS } from './stage0/chapter3_circuits';
import { CHAPTER_4_LESSONS } from './stage0/chapter4_resistors';
import { CHAPTER_5_LESSONS } from './stage0/chapter5_ohms_law';
import { CHAPTER_6_LESSONS } from './stage0/chapter6_measurement';
import { CHAPTER_7_LESSONS } from './stage0/chapter7_labs';

const FOUNDATIONAL_TOPIC_LESSONS: CurriculumLesson[] = [
  {
    id: 'lesson-ohms-law',
    level: 'LEVEL_1_FOUNDATIONS',
    moduleTitle: 'Module 1: Electrical Fundamentals',
    title: "Ohm's Law, Voltage, Current & Resistance",
    shortDescription: 'Master the core relationship governing linear electrical circuits, microscopic drift velocity, and power dissipation.',
    estimatedMinutes: 20,
    learningObjectives: [
      'Explain the relationship between voltage, current, and resistance at both microscopic and macroscopic levels.',
      'Calculate voltage drops, branch currents, and power dissipation using deterministic formulas.',
      'Measure circuit voltage and current accurately using a digital multimeter (DMM) without blowing the fuse.',
      'Diagnose common circuit faults including open circuits, short circuits, and thermal drift.'
    ],
    prerequisites: ['ch1-electric-charge'],
    intuitionAnalogy: 'Think of voltage as water pressure produced by a pump, current as the volumetric flow rate of water (liters per second) moving through a pipe, and resistance as a constriction or valve in the pipe. Increasing pressure increases flow; constricting the pipe reduces flow.',
    microscopicPhysics: 'In metallic conductors, valence electrons form a delocalized "electron sea". When an electric field (E = V/L) is applied across a wire, electrons accelerate and collide inelasticly with the vibrating lattice ions with a mean free time τ. The resulting average drift velocity vd = μ × E creates macroscopic current I = n × q × A × vd.',
    coreTheory: "Ohm's law states that for a conductor at constant temperature, the current is directly proportional to the potential difference across it. If resistance remains constant regardless of applied voltage, the device is considered 'ohmic'.",
    mathematicalModel: [
      {
        id: 'eq-v',
        name: "Ohm's Law (Voltage)",
        latex: "V = I \\times R",
        plain: "V = I * R",
        variables: [
          { symbol: 'V', meaning: 'Voltage (Potential Difference)', unit: 'Volts (V)' },
          { symbol: 'I', meaning: 'Current', unit: 'Amperes (A)' },
          { symbol: 'R', meaning: 'Resistance', unit: 'Ohms (Ω)' }
        ],
        workedSubstitution: 'V = (0.022 A) * (150 Ω) = 3.3 V',
        result: '3.3 V',
        calculatorFormulaId: 'ohms_law_v'
      },
      {
        id: 'eq-p',
        name: "Joule's Power Law",
        latex: "P = V \\times I = I^2 R = \\frac{V^2}{R}",
        plain: "P = V * I = I^2 * R = V^2 / R",
        variables: [
          { symbol: 'P', meaning: 'Power Dissipated', unit: 'Watts (W)' }
        ],
        workedSubstitution: 'P = (0.022 A)^2 * (150 Ω) = 0.0726 W (72.6 mW)',
        result: '72.6 mW',
        calculatorFormulaId: 'power_i2r'
      }
    ],
    derivationSteps: [
      'Start from microscopic current density: J = n × q × vd',
      'Substitute electron drift velocity: vd = (q × E × τ) / m',
      'Combine into conductivity: J = (n × q² × τ / m) × E = σ × E',
      'Integrate over conductor geometry: I / A = σ × (V / L)',
      'Rearrange for potential difference: V = I × (L / (σ × A)) = I × R, where R = ρ × L / A.'
    ],
    workedExample: {
      problemStatement: 'A micro-controller GPIO output provides 3.3V to drive a sensor load through a 150 Ω resistor. Calculate the circuit current in mA and the power dissipated in the resistor.',
      givenValues: {
        'Supply Voltage (V)': '3.3 V',
        'Series Resistance (R)': '150 Ω'
      },
      stepByStepSolution: [
        'Step 1: Apply Ohm’s Law for Current: I = V / R',
        'Step 2: Substitute values: I = 3.3 V / 150 Ω = 0.022 A = 22 mA',
        'Step 3: Calculate thermal power dissipation: P = I² × R = (0.022 A)² × 150 Ω = 0.0726 W = 72.6 mW',
        'Step 4: Check safety margin: A standard 1/4W (250 mW) resistor will operate safely at ~29% load.'
      ],
      finalAnswer: 'Current = 22.0 mA, Power = 72.6 mW',
      calculatorId: 'ohms_law_i'
    },
    circuitDiagram: {
      title: 'Simple DC Resistor Circuit',
      circuitId: 'dc-basic-circuit',
      type: 'SCHEMATIC',
      asciiDiagram: `  [+ 3.3V DC Source] ----[ 150 Ω Resistor ]----+
           |                                     |
           +-----------------( GND )-------------+`,
      schematicNodes: ['Node 1: 3.3V Supply Rail', 'Node 2: Resistor Input', 'Node 0: 0V System Ground'],
      workbenchPresetId: 'basic-dc-divider'
    },
    visuals: [
      {
        id: "fnd-l01-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The simplest circuit there is",
        caption: "A battery, a bulb, two wires: the filament's resistance alone decides the current, the brightness and the heat. This lesson turns that observation into the most useful equation in electronics.",
        photo: {
          src: "/photos/fnd-l01-simple-circuit.jpg",
          alt: "The simplest circuit there is",
          fileName: "Battery Single Bulb.jpg",
          credit: "Ruudschramp",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Battery_Single_Bulb.jpg",
        },
      },
      {
        id: "fnd-l01-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The law in one loop",
        caption: "3.3 V across 150 Ω drives I = V/R = 22 mA, and the resistor dissipates P = V × I = 72.6 mW. Voltage pushes, resistance opposes, current is the result — every DC circuit you will ever analyse is this loop wearing a costume.",
        primary: true,
        diagramId: "fnd-d-ohms-circuit",
      },
      {
        id: "fnd-l01-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "The triangle mnemonic",
        caption: "Cover the quantity you want: what remains visible is its formula. V = I × R, I = V / R, R = V / I — plus P = V × I when power joins the question. Tape this triangle inside your notebook cover.",
        diagramId: "fnd-p-ohms-triangle",
      },
      {
        id: "fnd-l01-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Ohm's law in your pocket",
        caption: "A multi-port USB charger: every port is an Ohm's-law bargain between a 5 V source, cable resistance and a hungry phone. The voltage sag on a thin cable at 2 A is this lesson, happening in your pocket.",
        photo: {
          src: "/photos/fnd-l01-usb-charger.jpg",
          alt: "Ohm's law in your pocket",
          fileName: "Multi-USB and charger.jpg",
          credit: "SD hehua",
          license: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Multi-USB_and_charger.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Real resistors have physical power ratings (1/8W, 1/4W, 1/2W, 1W, 5W). Exceeding the rating causes thermal breakdown or fire.',
      'Always observe the 50% power derating rule in hardware design: if a resistor dissipates 0.15W, specify at least a 0.5W rated component for long-term reliability.',
      'Resistor tolerance (e.g. ±1% metal film vs ±5% carbon film) introduces voltage variations.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'To measure Voltage: Connect DMM probes in PARALLEL across the component. Red lead to positive node, black lead to negative/ground.',
        'To measure Current: Break the circuit open and insert the DMM in SERIES. Red lead to the 10A or mA fused jack.',
        'To measure Resistance: Ensure power is completely REMOVED from the circuit before measuring with the ohmmeter function.'
      ],
      expectedReading: 'Voltage across resistor: 3.30 V; Series current: 22.0 mA ± 1%.',
      safetyPrecautions: [
        'NEVER place an ammeter in parallel across a voltage source; this creates a dead short circuit that will instantly blow the internal meter fuse.',
        'Always discharge large electrolytic capacitors before measuring resistance.'
      ]
    },
    commonMisconceptions: [
      {
        misconception: 'Current is "used up" as it travels through a resistor.',
        scientificReality: 'Current (charge flow rate) is strictly conserved (Kirchhoff’s Current Law). The exact same number of electrons enter the resistor as leave it. What is consumed is electrical potential energy (voltage), which transforms into thermal vibrations.'
      },
      {
        misconception: 'Electrons travel near the speed of light through wires.',
        scientificReality: 'The electromagnetic signal wave propagates near the speed of light (~0.7c in copper), but physical electron drift velocity is extremely slow—typically less than 1 millimeter per second.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Zero current reading on DMM when testing branch.',
        probableCause: 'Blown DMM internal mA fuse or open circuit connection.',
        diagnosticCheck: 'Switch meter to resistance mode and verify probe continuity; check power rail voltage.',
        remedy: 'Replace blown DMM fast-acting ceramic fuse and verify circuit continuity.'
      },
      {
        symptom: 'Resistor is burning hot and discolored.',
        probableCause: 'Excessive current dissipation exceeding the wattage rating (P = I²R).',
        diagnosticCheck: 'Measure voltage drop and calculate power P = V²/R.',
        remedy: 'Increase resistor power rating (e.g. switch to 1W metal oxide) or increase resistance value.'
      }
    ],
    hardwareApplication: 'Current-limiting in LED circuits, pull-up and pull-down resistors for microcontroller inputs, and shunt current sensing amplifiers.',
    practiceQuestions: [
      {
        id: 'q1',
        question: 'If a 12V automotive battery is connected across a 24 Ω power resistor, what is the current draw and total power dissipated?',
        options: [
          '0.5 A current and 6.0 W power',
          '0.25 A current and 3.0 W power',
          '2.0 A current and 24.0 W power',
          '0.5 A current and 12.0 W power'
        ],
        correctOptionIndex: 0,
        explanation: 'I = V / R = 12 V / 24 Ω = 0.5 A. Power P = V × I = 12 V × 0.5 A = 6.0 W.',
        hint: 'Use I = V/R first, then P = V × I.',
        punjabiExplanation: 'I = 12 / 24 = 0.5 A ਅਤੇ P = 12 * 0.5 = 6.0 W।'
      },
      {
        id: 'q2',
        question: 'Why should you never connect an ammeter directly across a 5V power supply?',
        options: [
          'The ammeter has very high resistance and will drop the supply voltage to zero.',
          'The ammeter has nearly 0 Ω internal shunt resistance, creating a catastrophic short circuit that blows the meter fuse.',
          'The ammeter can only measure AC signals and cannot read DC.',
          'The ammeter requires external calibration before every measurement.'
        ],
        correctOptionIndex: 1,
        explanation: 'An ammeter has an extremely low internal shunt resistance (typically <0.1 Ω) so it does not disturb the circuit when placed in series. Placing it across a supply creates a dead short.',
        hint: 'Think about the internal resistance of an ideal ammeter.',
        punjabiExplanation: 'ਐਮੀਟਰ ਦੀ ਰੇਜ਼ਿਸਟੈਂਸ ਬਹੁਤ ਘੱਟ ਹੁੰਦੀ ਹੈ। ਪੈਰਲਲ ਲਗਾਉਣ ਨਾਲ ਸ਼ਾਰਟ ਸਰਕਟ ਹੋ ਜਾਂਦਾ ਹੈ ਤੇ ਫਿਊਜ਼ ਉੱਡ ਜਾਂਦਾ ਹੈ।'
      }
    ],
    masteryCheck: {
      prompt: 'A 5V rail powers an unknown resistive sensor. You measure 15 mA flowing into the device. What is the sensor resistance, and what minimum resistor wattage rating is required for a 2× safety margin?',
      rubricCriteria: [
        'Calculated resistance R = 5V / 0.015A = 333.3 Ω',
        'Calculated power dissipation P = 5V * 0.015A = 0.075 W (75 mW)',
        'Recommended minimum wattage rating with 2x derating = 150 mW (e.g. 1/4W / 250 mW resistor)'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-inventors',
        bookTitle: 'Practical Electronics for Inventors',
        author: 'Scherz & Monk',
        chapter: 'Chapter 2: Theory of Electricity',
        pageNumber: 24,
        sectionTitle: '2.3 Ohm’s Law and Electrical Resistance',
        quoteSnippet: 'Ohm’s law is the fundamental governing relationship in electrical engineering: V = I × R.'
      },
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 1,
        sectionTitle: '1.2 Voltage, Current, and Resistance',
        quoteSnippet: 'Voltage is the potential difference between two points; current is the rate of flow of charge.'
      }
    ],
    punjabiSummary: 'ਓਹਮ ਦਾ ਨਿਯਮ: ਵੋਲਟੇਜ (V) = ਕਰੰਟ (I) × ਰੇਜ਼ਿਸਟੈਂਸ (R)। ਪਾਵਰ (P) = V × I = I²R। ਐਮੀਟਰ ਨੂੰ ਹਮੇਸ਼ਾ ਸੀਰੀਜ਼ ਵਿੱਚ ਲਗਾਓ ਅਤੇ ਵੋਲਟਮੀਟਰ ਨੂੰ ਪੈਰਲਲ ਵਿੱਚ।'
  },
  {
    id: 'lesson-voltage-dividers',
    level: 'LEVEL_1_FOUNDATIONS',
    moduleTitle: 'Module 1: Electrical Fundamentals',
    title: 'Voltage Dividers & The Loading Effect',
    shortDescription: 'Understand voltage division ratios, Thévenin equivalent output impedance, and how downstream loads distort divider voltages.',
    estimatedMinutes: 25,
    learningObjectives: [
      'Derive and calculate output voltages for two-resistor voltage dividers.',
      'Explain the "loading effect" and calculate voltage sag when a finite load is attached.',
      'Model a voltage divider as a Thévenin equivalent voltage source and resistance.',
      'Design buffered voltage references using operational amplifiers.'
    ],
    prerequisites: ['lesson-ohms-law', 'ch3_l4_series_circuits'],
    intuitionAnalogy: 'Imagine two pipes in series draining a reservoir. The pressure at the junction between them depends on the ratio of how restrictive each pipe is. If the second pipe is very narrow compared to the first, almost the full reservoir pressure appears at the junction.',
    microscopicPhysics: 'In a series string of resistors, the same electron drift current passes sequentially through each resistive element. By Ohm’s Law, the potential drop across each resistor is directly proportional to its resistance value.',
    coreTheory: 'For two resistors R1 and R2 connected in series across supply Vin, the open-circuit output voltage across R2 is: Vout = Vin × [ R2 / (R1 + R2) ]. However, attaching a load resistance RL creates a parallel equivalent R2||RL, pulling the output voltage down.',
    mathematicalModel: [
      {
        id: 'eq-vdiv',
        name: 'Unloaded Voltage Divider',
        latex: "V_{out} = V_{in} \\times \\frac{R_2}{R_1 + R_2}",
        plain: "Vout = Vin * (R2 / (R1 + R2))",
        variables: [
          { symbol: 'Vin', meaning: 'Supply Input Voltage', unit: 'V' },
          { symbol: 'R1', meaning: 'Upper Series Resistor', unit: 'Ω' },
          { symbol: 'R2', meaning: 'Lower Branch Resistor', unit: 'Ω' }
        ],
        workedSubstitution: 'Vout = 12 V * (3.3 kΩ / (8.70 kΩ + 3.3 kΩ)) = 3.3 V',
        result: '3.3 V',
        calculatorFormulaId: 'voltage_divider'
      },
      {
        id: 'eq-vthev',
        name: 'Thévenin Source Resistance',
        latex: "R_{th} = R_1 \\parallel R_2 = \\frac{R_1 \\times R_2}{R_1 + R_2}",
        plain: "Rth = (R1 * R2) / (R1 + R2)",
        variables: [
          { symbol: 'Rth', meaning: 'Equivalent Output Resistance', unit: 'Ω' }
        ],
        workedSubstitution: 'Rth = (8.70 kΩ * 3.3 kΩ) / (8.70 kΩ + 3.3 kΩ) = 2.39 kΩ',
        result: '2.39 kΩ'
      }
    ],
    derivationSteps: [
      'Calculate total series loop resistance: R_total = R1 + R2',
      'Find loop current: I = Vin / (R1 + R2)',
      'Calculate voltage drop across R2: Vout = I × R2',
      'Substitute I: Vout = (Vin / (R1 + R2)) × R2 = Vin × [ R2 / (R1 + R2) ]'
    ],
    workedExample: {
      problemStatement: 'You have a 12V battery and need a 3.3V reference for an ADC input with high input impedance. If you choose R2 = 3.3 kΩ, what value should R1 be? What is the quiescent current?',
      givenValues: {
        'Vin': '12.0 V',
        'Vout Target': '3.3 V',
        'R2': '3.3 kΩ'
      },
      stepByStepSolution: [
        'Step 1: Rearrange divider formula: R1 = R2 × (Vin / Vout - 1)',
        'Step 2: Substitute values: R1 = 3.3 kΩ × (12.0 / 3.3 - 1) = 3.3 kΩ × 2.636 = 8.70 kΩ (select standard 8.66 kΩ 1% resistor)',
        'Step 3: Calculate quiescent current: Iq = 12V / (8.70 kΩ + 3.3 kΩ) = 1.0 mA',
        'Step 4: Output Thévenin resistance: Rth = (8.70 kΩ || 3.3 kΩ) = 2.39 kΩ.'
      ],
      finalAnswer: 'R1 = 8.70 kΩ, Quiescent Current = 1.0 mA',
      calculatorId: 'voltage_divider'
    },
    circuitDiagram: {
      title: 'Resistive Voltage Divider Circuit',
      circuitId: 'voltage-divider-circuit',
      type: 'SCHEMATIC',
      asciiDiagram: `  [+ 12V Supply] 
         |
      [ R1 = 8.7 kΩ ]
         |
         +-----> [ Vout = 3.3V ] ---- ( Optional Load RL )
         |
      [ R2 = 3.3 kΩ ]
         |
       ( GND )`,
      schematicNodes: ['Vin: 12V Rail', 'Vout Midpoint: 3.3V Node', 'GND: 0V Reference'],
      workbenchPresetId: 'basic-dc-divider'
    },
    visuals: [
      {
        id: "fnd-l02-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "A divider doing a real job",
        caption: "Resistors dividing a supply rail on a working board: level-shifting, biasing and sensor scaling all reduce to this two-resistor pattern. It is the most-used circuit in analogue electronics.",
        photo: {
          src: "/photos/fnd-l02-divider-board.jpg",
          alt: "A divider doing a real job",
          fileName: "Build a buffer - step 4. Resistors soldered to board (1999-06-01 14.13.33 by germanium).jpg",
          credit: "germanium from Eichwalde, Germany",
          license: "CC BY 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Build_a_buffer_-_step_4._Resistors_soldered_to_board_%281999-06-01_14.13.33_by_germanium%29.jpg",
        },
      },
      {
        id: "fnd-l02-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The divider equation",
        caption: "12 V in, R₁ = 8.7 kΩ over R₂ = 3.3 kΩ: V_out = 12 × 3.3 / (8.7 + 3.3) = 3.30 V, with 1.0 mA of quiescent current and a Thévenin stiffness of 2.39 kΩ. Ratio sets the voltage; values set the current.",
        primary: true,
        diagramId: "fnd-d-divider-circuit",
      },
      {
        id: "fnd-l02-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Watch the output sag",
        caption: "Connect a load equal to the divider's Thévenin resistance and the output halves, 3.30 V → 1.65 V. At ten times R_th it sags only 9%. Loading is not a defect of dividers — it is their defining behaviour.",
        diagramId: "fnd-p-loading-sag",
      },
      {
        id: "fnd-l02-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Dividers feed microcontrollers",
        caption: "An Arduino Uno: its analogue pins read the outside world almost exclusively through voltage dividers — sensors above, fixed resistors below. The pin's own input impedance is the load of this lesson, quietly sagging careless designs.",
        photo: {
          src: "/photos/fnd-l02-arduino.jpg",
          alt: "Dividers feed microcontrollers",
          fileName: "Arduino Uno board.jpg",
          credit: "JrawX",
          license: "CC0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Arduino_Uno_board.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'NEVER use a resistive voltage divider as a power supply for active loads (like motors or relays) because the voltage will collapse when load current is drawn.',
      'For battery operation, choose high resistor values (100kΩ - 1MΩ) to reduce idle power, but add a buffer op-amp to drive capacitive ADC inputs.'
    ],
    measurementProcedure: {
      tool: 'DMM',
      steps: [
        'Measure Vin with DMM to verify supply stability.',
        'Measure Vout with DMM (unloaded).',
        'Connect the load circuit and measure Vout again to quantify the loading voltage drop.'
      ],
      expectedReading: 'Unloaded Vout = 3.30 V; Loaded Vout should remain within ±1% if R_load > 100 × Rth.',
      safetyPrecautions: ['Ensure power is off before inserting or replacing divider resistors.']
    },
    commonMisconceptions: [
      {
        misconception: 'A voltage divider output remains at the calculated voltage regardless of what is connected to it.',
        scientificReality: 'Any connected load draws current, effectively placing a resistor in parallel with R2 and lowering the output voltage.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Vout is significantly lower than calculated value.',
        probableCause: 'The load impedance is too low (excessive loading effect) or R2 value is too small.',
        diagnosticCheck: 'Disconnect the load and re-measure open-circuit voltage; verify load resistance.',
        remedy: 'Add a unity-gain op-amp buffer between the divider output and the load.'
      }
    ],
    hardwareApplication: 'ADC analog voltage sensing, battery level monitoring, potentiometer volume controls, and sensor biasing.',
    practiceQuestions: [
      {
        id: 'q1',
        question: 'A 10V supply feeds a divider with R1 = 10 kΩ and R2 = 10 kΩ. What is the unloaded Vout, and what happens if a 10 kΩ load is connected in parallel with R2?',
        options: [
          'Unloaded 5.0 V; Loaded drops to 3.33 V',
          'Unloaded 5.0 V; Loaded stays at 5.0 V',
          'Unloaded 10.0 V; Loaded drops to 5.0 V',
          'Unloaded 5.0 V; Loaded drops to 2.5 V'
        ],
        correctOptionIndex: 0,
        explanation: 'Unloaded: 10 × (10/20) = 5.0V. When 10 kΩ load is attached, R2||RL = 5 kΩ. New Vout = 10 × (5 / (10 + 5)) = 3.33V.',
        hint: 'Calculate parallel combination of R2 and RL first.',
        punjabiExplanation: 'ਅਨਲੋਡਿਡ ਵੋਲਟੇਜ 5V ਹੈ। ਜਦੋਂ 10k ਲੋਡ ਲੱਗਦਾ ਹੈ ਤਾਂ ਹੇਠਲੀ ਰੇਜ਼ਿਸਟੈਂਸ 5k ਬਣ ਜਾਂਦੀ ਹੈ ਅਤੇ ਵੋਲਟੇਜ 3.33V ਰਹਿ ਜਾਂਦੀ ਹੈ।'
      }
    ],
    masteryCheck: {
      prompt: 'Design a voltage divider to convert a 24V industrial PLC signal to 3.3V microcontroller logic with less than 2 mA current draw. Specify R1, R2, and Thévenin resistance.',
      rubricCriteria: [
        'Correctly set R_total > 12 kΩ for Iq < 2mA',
        'Derived ratio R2 / (R1+R2) = 3.3 / 24 = 0.1375',
        'Calculated R2 ≈ 3.3 kΩ and R1 ≈ 20.7 kΩ'
      ]
    },
    bookReferences: [
      {
        bookId: 'practical-electronics-inventors',
        bookTitle: 'Practical Electronics for Inventors',
        author: 'Scherz & Monk',
        chapter: 'Chapter 2: Theory of Electricity',
        pageNumber: 28,
        sectionTitle: '2.11 The Voltage Divider Rule',
        quoteSnippet: 'A voltage divider produces a fractional output: Vout = Vin × R2 / (R1 + R2).'
      },
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 8,
        sectionTitle: '1.2.3 Voltage Dividers',
        quoteSnippet: 'The voltage divider is one of the most useful subcircuits, but its Thévenin output resistance must never be neglected.'
      }
    ],
    punjabiSummary: 'ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ: Vout = Vin × R2 / (R1+R2)। ਧਿਆਨ ਰੱਖੋ ਕਿ ਕੋਈ ਵੀ ਲੋਡ ਲਗਾਉਣ ਨਾਲ ਵੋਲਟੇਜ ਡ੍ਰੌਪ ਹੋ ਜਾਂਦੀ ਹੈ (Loading Effect)।'
  },
  {
    id: 'lesson-rc-filters',
    level: 'LEVEL_2_CIRCUITS',
    moduleTitle: 'Module 2: Reactive AC Circuits',
    title: 'RC Filters, Time Constants & Frequency Response',
    shortDescription: 'Analyze single-pole low-pass RC networks in both time-domain (transient τ) and frequency-domain (Bode cutoff fc).',
    estimatedMinutes: 30,
    learningObjectives: [
      'Calculate the RC time constant τ and charging/discharging curves.',
      'Derive and calculate the -3dB cutoff frequency fc = 1 / (2πRC).',
      'Interpret Bode magnitude and phase shift characteristics.',
      'Design anti-aliasing filters and debounce circuits for hardware switches.'
    ],
    prerequisites: ['lesson-ohms-law', 'lesson-voltage-dividers'],
    intuitionAnalogy: 'Think of a capacitor as an elastic diaphragm in a pipe. At very slow oscillations (low frequencies), the diaphragm moves back and forth easily without letting fluid pass continuously (blocking DC). At very fast oscillations (high frequencies), the diaphragm rapidly absorbs pressure changes, behaving like an open conduit.',
    microscopicPhysics: 'When voltage across a capacitor changes, dielectric polarization and displacement current flow: I = C (dV/dt). High frequencies correspond to rapid voltage changes, allowing high displacement currents with minimal impedance (Xc = 1 / ωC).',
    coreTheory: 'Decibels, used throughout this lesson: gain in decibels is dB = 10·log₁₀(P₂/P₁), which for voltages across equal impedances is dB = 20·log₁₀(V₂/V₁). So −3 dB means half the power, which is 0.707× the amplitude (1/√2). An RC low-pass filter passes low frequencies while attenuating frequencies above cutoff fc = 1 / (2πRC) at a rate of -20 dB/decade (each tenfold increase in frequency divides the amplitude by 10, i.e. −20 dB). At fc, the output amplitude is attenuated to 70.7% (-3dB) and lags by 45°.',
    mathematicalModel: [
      {
        id: 'eq-tau',
        name: 'RC Time Constant',
        latex: "\\tau = R \\times C",
        plain: "tau = R * C",
        variables: [
          { symbol: 'τ', meaning: 'Time Constant', unit: 'seconds (s)' },
          { symbol: 'R', meaning: 'Resistance', unit: 'Ω' },
          { symbol: 'C', meaning: 'Capacitance', unit: 'Farads (F)' }
        ],
        workedSubstitution: 'τ = (15.9 kΩ) * (10 nF) = 159 µs',
        result: '159 µs',
        calculatorFormulaId: 'rc_time_constant'
      },
      {
        id: 'eq-fc',
        name: 'Cutoff Frequency (-3dB)',
        latex: "f_c = \\frac{1}{2\\pi R C}",
        plain: "fc = 1 / (2 * pi * R * C)",
        variables: [
          { symbol: 'fc', meaning: 'Cutoff Frequency', unit: 'Hertz (Hz)' }
        ],
        workedSubstitution: 'fc = 1 / (2 * π * 15.9 kΩ * 10 nF) = 1001 Hz (≈ 1.0 kHz)',
        result: '1001 Hz',
        calculatorFormulaId: 'rc_cutoff'
      }
    ],
    derivationSteps: [
      'Express transfer function using voltage division: H(jω) = Zc / (R + Zc)',
      'Substitute Zc = 1 / (jωC): H(jω) = (1/jωC) / (R + 1/jωC) = 1 / (1 + jωRC)',
      'Find magnitude: |H(jω)| = 1 / √(1 + (ωRC)²)',
      'Set |H(jω)| = 1/√2 (-3dB): 1 + (ωRC)² = 2  =>  ωRC = 1',
      'Solve for frequency: 2πfcRC = 1  =>  fc = 1 / (2πRC).'
    ],
    workedExample: {
      problemStatement: 'Design an RC low-pass filter with a cutoff frequency of exactly 1.0 kHz. If you select a standard capacitor value C = 10 nF, calculate the required resistance R.',
      givenValues: {
        'fc Target': '1000 Hz',
        'C Value': '10 nF'
      },
      stepByStepSolution: [
        'Step 1: Rearrange cutoff formula: R = 1 / (2π × fc × C)',
        'Step 2: Substitute values: R = 1 / (2 × π × 1000 Hz × 10×10⁻⁹ F) = 15,915.5 Ω ≈ 15.9 kΩ',
        'Step 3: Select nearest standard 1% E96 resistor value: 15.8 kΩ or 16.2 kΩ',
        'Step 4: Check time constant: τ = 15.9 kΩ × 10 nF = 159 µs.'
      ],
      finalAnswer: 'R = 15.9 kΩ (Standard 15.8 kΩ 1%)',
      calculatorId: 'rc_cutoff'
    },
    circuitDiagram: {
      title: 'First-Order RC Low-Pass Filter',
      circuitId: 'rc-filter-circuit',
      type: 'SCHEMATIC',
      asciiDiagram: `  [ Vin AC Signal ] ----[ R = 15.9 kΩ ]----+----> [ Vout Filtered ]
                                           |
                                      [ C = 10 nF ]
                                           |
                                        ( GND )`,
      schematicNodes: ['Vin: Input Signal Node', 'Vout: Filter Output Node', 'GND: 0V Ground'],
      workbenchPresetId: 'rc-lowpass-filter'
    },
    visuals: [
      {
        id: "fnd-l03-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The other half of the filter",
        caption: "Aluminium electrolytic capacitors: paired with a resistor, a capacitor decides which frequencies pass and which are turned away. This lesson's RC low-pass is the gentlest possible introduction to frequency-domain thinking.",
        photo: {
          src: "/photos/fnd-l03-capacitors.jpg",
          alt: "The other half of the filter",
          fileName: "Aluminium Electrolytic Capacitors.jpg",
          credit: "Brihaspati",
          license: "CC BY-SA 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Aluminium_Electrolytic_Capacitors.jpg",
        },
      },
      {
        id: "fnd-l03-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The RC low-pass",
        caption: "R = 15.9 kΩ feeding C = 10 nF to ground: below cutoff the capacitor looks open and signals pass; above it the capacitor shunts them away. The boundary is f_c = 1/(2πRC) ≈ 1.0 kHz.",
        primary: true,
        diagramId: "fnd-d-rc-lowpass",
      },
      {
        id: "fnd-l03-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Reading the Bode plot",
        caption: "Flat at 0 dB through the passband, −3 dB (70.7%) exactly at f_c, then a relentless −20 dB per decade. The Bode plot compresses this whole story into one picture engineers read at a glance.",
        diagramId: "fnd-p-bode-plot",
      },
      {
        id: "fnd-l03-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Filters you can hear",
        caption: "Inside a guitar effects pedal, RC networks shape the tone before it ever reaches the amplifier. The tone control on a pedal like this is an adjustable RC filter — the Bode plot of this lesson, played through a loudspeaker.",
        photo: {
          src: "/photos/fnd-l03-pedal.jpg",
          alt: "Filters you can hear",
          fileName: "Printed circuit inside a guitar effects pedal (14499623563).jpg",
          credit: "Mercado Viagens from Brasil",
          license: "CC BY 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Printed_circuit_inside_a_guitar_effects_pedal_%2814499623563%29.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Use C0G/NP0 ceramic capacitors for filters whenever possible to prevent temperature drift and microphonic piezoelectric noise.',
      'In hardware switch debounce circuits, an RC network with τ = 10 ms to 20 ms absorbs mechanical contact bounce.'
    ],
    measurementProcedure: {
      tool: 'OSCILLOSCOPE',
      steps: [
        'Connect Function Generator to Vin: 1 Vpp sine wave.',
        'Connect Scope Channel 1 to Vin, Scope Channel 2 to Vout.',
        'Sweep frequency from 100 Hz to 10 kHz; observe output amplitude attenuation and 45° phase lag at 1 kHz.'
      ],
      expectedReading: 'At 1.0 kHz, Vout amplitude = 0.707 Vpp with Ch2 lagging Ch1 by 45°.',
      safetyPrecautions: ['Ensure oscilloscope ground clip is connected to system ground, not a floating node.']
    },
    commonMisconceptions: [
      {
        misconception: 'A low-pass filter completely blocks all frequencies above the cutoff frequency.',
        scientificReality: 'A first-order passive filter only attenuates by -20 dB/decade (-6 dB/octave). Signals at 10× fc are attenuated by 10× (20 dB), not eliminated.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Cutoff frequency measured on bench is higher than calculated.',
        probableCause: 'Capacitor value has dropped due to DC bias voltage effect (common in Class 2 ceramic X7R/X5R capacitors).',
        diagnosticCheck: 'Measure actual in-circuit capacitance with LCR meter under DC bias.',
        remedy: 'Replace capacitor with a C0G dielectric or a higher voltage rated component.'
      }
    ],
    hardwareApplication: 'Anti-aliasing filters before ADC sampling, audio tone controls, and switch debounce circuits.',
    practiceQuestions: [
      {
        id: 'q1',
        question: 'What is the phase shift between output and input of a first-order RC low-pass filter at exactly the cutoff frequency fc?',
        options: [
          '45° phase lag (-45°)',
          '90° phase lag (-90°)',
          '0° (in phase)',
          '180° phase inversion'
        ],
        correctOptionIndex: 0,
        explanation: 'At fc, the real and imaginary parts of the denominator in 1/(1+j) are equal, yielding a phase angle of -arctan(1) = -45°.',
        hint: 'Recall the transfer function H(jωc) = 1 / (1 + j1).',
        punjabiExplanation: 'ਕੱਟ-ਆਫ ਫ੍ਰੀਕੁਐਂਸੀ (fc) ਤੇ ਆਊਟਪੁੱਟ ਸਿਗਨਲ ਇਨਪੁੱਟ ਤੋਂ 45 ਡਿਗਰੀ ਪਿੱਛੇ (-45° Phase Lag) ਹੁੰਦਾ ਹੈ।'
      }
    ],
    masteryCheck: {
      prompt: 'Explain why a 10 kΩ / 100 nF RC filter behaves differently when connected to a 1 MΩ oscilloscope probe versus a 1 kΩ load resistor.',
      rubricCriteria: [
        'Identified that 1 MΩ probe has negligible loading (>100x filter impedance)',
        'Recognized that 1 kΩ load severely distorts both the DC attenuation and shifts the effective cutoff frequency'
      ]
    },
    bookReferences: [
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 1: Foundations',
        pageNumber: 18,
        sectionTitle: '1.4 RC Circuits: Low-Pass and High-Pass Filters',
        quoteSnippet: 'The 3-dB cutoff frequency occurs where Xc = R: fc = 1 / (2πRC).'
      },
      {
        bookId: 'practical-electronics-inventors',
        bookTitle: 'Practical Electronics for Inventors',
        author: 'Scherz & Monk',
        chapter: 'Chapter 3: Basic Electronic Components',
        pageNumber: 105,
        sectionTitle: '3.4 Capacitors and RC Charging Dynamics',
        quoteSnippet: 'In time domain, τ = R × C governs the 63.2% step charge response.'
      }
    ],
    punjabiSummary: 'RC ਫਿਲਟਰ: ਕੱਟ-ਆਫ ਫ੍ਰੀਕੁਐਂਸੀ fc = 1 / (2πRC)। ਟਾਈਮ ਕਾਂਸਟੈਂਟ τ = R × C। fc ਤੇ ਆਊਟਪੁੱਟ 70.7% (-3dB) ਰਹਿ ਜਾਂਦੀ ਹੈ ਅਤੇ 45° ਫੇਜ਼ ਲੈਗ ਹੁੰਦਾ ਹੈ।'
  },
  {
    id: 'lesson-opamps',
    level: 'LEVEL_3_ACTIVE_DEVICES',
    moduleTitle: 'Module 3: Operational Amplifiers',
    title: 'Op-Amp Fundamentals: Inverting & Non-Inverting Amplifiers',
    shortDescription: 'Master the ideal op-amp golden rules, closed-loop negative feedback, virtual ground concepts, and gain-bandwidth trade-offs.',
    estimatedMinutes: 35,
    learningObjectives: [
      'Apply the two Golden Rules of ideal operational amplifiers with negative feedback.',
      'Derive and calculate gain for Inverting and Non-Inverting amplifier topologies.',
      'Understand Gain-Bandwidth Product (GBWP) limitations and slew rate.',
      'Troubleshoot real-world op-amp circuits including rail saturation and parasitic oscillations.'
    ],
    prerequisites: ['lesson-ohms-law', 'lesson-voltage-dividers', 'ch3_l9_kirchhoff_current_law', 'ch3_l10_kirchhoff_voltage_law'],
    intuitionAnalogy: 'Think of an op-amp with negative feedback as a diligent cruise control system. It continuously measures the difference between its two inputs (the setpoint and current speed) and adjusts its output throttle with enormous effort until the difference is driven precisely to zero.',
    microscopicPhysics: 'An operational amplifier contains an internal high-gain differential transistor pair. With open-loop gain Aol exceeding 100,000 (100 dB), any tiny differential voltage (V+ - V-) is magnified until the negative feedback loop forces V- to match V+ within microvolts.',
    coreTheory: 'The Two Golden Rules for Op-Amps in Negative Feedback:\n1. Virtual Short: The output drives to maintain V+ ≈ V- (differential input voltage is 0V).\n2. Zero Input Current: High input impedance means I+ = I- = 0.',
    mathematicalModel: [
      {
        id: 'eq-inv-gain',
        name: 'Inverting Amplifier Gain',
        latex: "V_{out} = -V_{in} \\times \\frac{R_f}{R_{in}}, \\quad A_v = -\\frac{R_f}{R_{in}}",
        plain: "Vout = -Vin * (Rf / Rin)",
        variables: [
          { symbol: 'Vout', meaning: 'Output Voltage', unit: 'V' },
          { symbol: 'Vin', meaning: 'Input Signal Voltage', unit: 'V' },
          { symbol: 'Rf', meaning: 'Feedback Resistor', unit: 'Ω' },
          { symbol: 'Rin', meaning: 'Input Resistor', unit: 'Ω' }
        ],
        workedSubstitution: 'Vout = -(0.25 V) * (100 kΩ / 10 kΩ) = -2.50 V',
        result: '-2.50 V',
        calculatorFormulaId: 'opamp_inverting'
      },
      {
        id: 'eq-noninv-gain',
        name: 'Non-Inverting Amplifier Gain',
        latex: "V_{out} = V_{in} \\times \\left(1 + \\frac{R_f}{R_{in}}\\right), \\quad A_v = 1 + \\frac{R_f}{R_{in}}",
        plain: "Vout = Vin * (1 + Rf / Rin)",
        variables: [
          { symbol: 'Av', meaning: 'Voltage Gain', unit: 'V/V' }
        ],
        workedSubstitution: 'Vout = (0.25 V) * (1 + 100 kΩ / 10 kΩ) = +2.75 V',
        result: '+2.75 V'
      }
    ],
    derivationSteps: [
      'For Inverting Op-Amp: Connect non-inverting terminal V+ to 0V (Ground).',
      'By Golden Rule 1, inverting node V- is at Virtual Ground: V- = 0V.',
      'Input current flowing through Rin: I_in = (Vin - V-) / Rin = Vin / Rin.',
      'By Golden Rule 2, no current enters op-amp: I_feedback = I_in.',
      'Current through feedback resistor: I_feedback = (V- - Vout) / Rf = -Vout / Rf.',
      'Equate currents: Vin / Rin = -Vout / Rf  =>  Vout = -Vin × (Rf / Rin).'
    ],
    workedExample: {
      problemStatement: 'Design an inverting amplifier with a closed-loop gain of -10.0 V/V and an input impedance of at least 10 kΩ. Calculate Rin and Rf, and find the output voltage for a 0.25V input.',
      givenValues: {
        'Target Gain (Av)': '-10.0',
        'Minimum Rin': '10.0 kΩ',
        'Vin': '0.25 V'
      },
      stepByStepSolution: [
        'Step 1: For an inverting amplifier, the input impedance equals Rin. Set Rin = 10.0 kΩ.',
        'Step 2: Apply gain formula: |Av| = Rf / Rin  =>  Rf = 10.0 × 10.0 kΩ = 100.0 kΩ.',
        'Step 3: Calculate output voltage: Vout = -Vin × (Rf / Rin) = -0.25 V × 10 = -2.50 V.',
        'Step 4: Verify supply rails: A ±5V or ±12V dual supply easily accommodates the -2.5V output.'
      ],
      finalAnswer: 'Rin = 10 kΩ, Rf = 100 kΩ, Vout = -2.50 V',
      calculatorId: 'opamp_inverting'
    },
    circuitDiagram: {
      title: 'Inverting Operational Amplifier',
      circuitId: 'opamp-inverting-circuit',
      type: 'SCHEMATIC',
      asciiDiagram: `  Vin ----[ Rin = 10k ]----+----\\[ - ]
                           |      \\   [ Op-Amp ]---- Vout = -2.5V
                           +--[ Rf=100k ]--+  /
                                              /[ + ]
                                                |
                                             ( GND )`,
      schematicNodes: ['Vin: Input Signal', 'V-: Virtual Ground Node (0V)', 'Vout: Amplified Inverted Output'],
      workbenchPresetId: 'opamp-inverting-amp'
    },
    visuals: [
      {
        id: "fnd-l04-v1",
        kind: "PHOTO",
        placement: "INTRO",
        title: "The triangle that amplifies",
        caption: "An op-amp IC on a real board: eight pins, one triangle in the schematic, and behaviour governed by two golden rules. This lesson's inverting amplifier is the first of a hundred circuits built from this part.",
        photo: {
          src: "/photos/fnd-l04-opamp-chip.jpg",
          alt: "The triangle that amplifies",
          fileName: "741 op amp (2).JPG",
          credit: "CyberXRef",
          license: "CC BY-SA 3.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:741_op_amp_%282%29.JPG",
        },
      },
      {
        id: "fnd-l04-v2",
        kind: "DIAGRAM",
        placement: "THEORY",
        title: "The inverting amplifier",
        caption: "R_in = 10 kΩ, R_f = 100 kΩ: gain = −R_f/R_in = −10, so +0.25 V in becomes −2.50 V out. The − input sits at virtual ground, held there by feedback — the op-amp's output does whatever that requires.",
        primary: true,
        diagramId: "fnd-d-inverting-amp",
      },
      {
        id: "fnd-l04-v3",
        kind: "PROCESS",
        placement: "MECHANISM",
        title: "Follow the current",
        caption: "25 µA flows in through R_in; the op-amp's input takes none of it, so all 25 µA continues through R_f, dropping 2.50 V and parking the output at −2.50 V. Two golden rules, one journey, every op-amp circuit explained.",
        diagramId: "fnd-p-signal-journey",
      },
      {
        id: "fnd-l04-v4",
        kind: "PHOTO",
        placement: "APPLICATION",
        title: "Op-amps at work: audio amplification",
        caption: "Inside a homemade 2.1 audio power amplifier: op-amp preamplifier stages set the gain with exactly the resistor ratios of this lesson before the power stage drives the speakers. The inverting amplifier, earning a living.",
        photo: {
          src: "/photos/fnd-l04-audio-amp.jpg",
          alt: "Op-amps at work: audio amplification",
          fileName: "Inside of Homemade 2.1 Audio Power Amplifier (6639649273).jpg",
          credit: "Dilshan Jayakody from Maharagama, Sri Lanka",
          license: "CC BY-SA 2.0",
          licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Inside_of_Homemade_2.1_Audio_Power_Amplifier_%286639649273%29.jpg",
        },
      },
    ],
    practicalInterpretation: [
      'Always install 0.1 µF ceramic bypass capacitors directly adjacent to the V+ and V- supply pins to prevent high-frequency oscillation.',
      'Observe output voltage swing limitations: An LM358\'s output can swing to within a few millivolts of its negative rail (5 mV typ, 20 mV max) but stays about 1.5 V short of its positive rail.',
      'LM741 output swing (Texas Instruments LM741 datasheet SNOSC25D, §6.5): on ±15 V supplies the output swing is ±12 V min / ±14 V typ with a load of RL ≥ 10 kΩ, and ±10 V min / ±13 V typ with RL ≥ 2 kΩ — so an LM741 stays at least about 3 V short of each rail into a light load (5 V short guaranteed into 2 kΩ), and about 1–2 V short typically.'
    ],
    measurementProcedure: {
      tool: 'OSCILLOSCOPE',
      steps: [
        'Power op-amp with clean ±12V rails.',
        'Build the inverting amplifier with Rin = 10 kΩ, Rf = 100 kΩ (gain −10, as in the worked example).',
        'Inject a 1 kHz, 100 mVpp sine wave into Vin.',
        'Measure Vout on Channel 2: Verify 1.0 Vpp output amplitude with 180° phase inversion.'
      ],
      expectedReading: 'Output amplitude 1.00 Vpp inverted 180° relative to input.',
      safetyPrecautions: ['Never reverse power supply polarities on op-amp ICs.']
    },
    commonMisconceptions: [
      {
        misconception: 'The op-amp virtual ground node can source or sink unlimited current.',
        scientificReality: 'The virtual ground is a low-power measurement feedback balance point; all load current actually comes from the op-amp output stage and power supply rails.'
      }
    ],
    troubleshootingMatrix: [
      {
        symptom: 'Output clips at positive or negative supply rail.',
        probableCause: 'Input signal exceeds allowable input range or feedback resistor is open circuit (infinite gain).',
        diagnosticCheck: 'Measure input voltage and check solder joint / continuity on feedback resistor Rf.',
        remedy: 'Reduce input amplitude or re-solder feedback resistor.'
      }
    ],
    hardwareApplication: 'Sensor signal conditioning (thermocouples, strain gauges), audio preamplifiers, active analog filtering, and instrumentation.',
    practiceQuestions: [
      {
        id: 'q1',
        question: 'In a non-inverting op-amp with Rin = 10 kΩ and Rf = 40 kΩ, what is the voltage gain Av?',
        options: [
          '+5.0 V/V',
          '+4.0 V/V',
          '-4.0 V/V',
          '+0.25 V/V'
        ],
        correctOptionIndex: 0,
        explanation: 'Non-inverting gain Av = 1 + (Rf / Rin) = 1 + (40 / 10) = 1 + 4 = +5.0 V/V.',
        hint: 'Use the non-inverting formula: Av = 1 + (Rf/Rin).',
        punjabiExplanation: 'ਨਾਨ-ਇਨਵਰਟਿੰਗ ਗੇਨ Av = 1 + (40/10) = 5 ਹੁੰਦਾ ਹੈ।'
      }
    ],
    masteryCheck: {
      prompt: 'If an op-amp has a Gain-Bandwidth Product (GBWP) of 1 MHz and is configured for a gain of 100 V/V, what is the resulting -3dB bandwidth?',
      rubricCriteria: [
        'Used Bandwidth = GBWP / Gain',
        'Calculated Bandwidth = 1,000,000 Hz / 100 = 10 kHz'
      ]
    },
    bookReferences: [
      {
        bookId: 'opamps-for-everyone',
        bookTitle: 'Op Amps for Everyone',
        author: 'Ron Mancini',
        chapter: 'Chapter 3: Standard Op Amp Configurations',
        pageNumber: 42,
        sectionTitle: '3.1 The Inverting and Non-Inverting Amplifier',
        quoteSnippet: 'The inverting amplifier provides stable gain Av = -Rf / Rin governed by the virtual ground rule.'
      },
      {
        bookId: 'art-of-electronics',
        bookTitle: 'The Art of Electronics',
        author: 'Horowitz & Hill',
        chapter: 'Chapter 4: Operational Amplifiers',
        pageNumber: 221,
        sectionTitle: '4.1 Introduction to Op-Amps',
        quoteSnippet: 'The two golden rules govern op-amp behavior in negative feedback circuits.'
      }
    ],
    punjabiSummary: 'ਓਪ-ਐਂਪ (Op-Amp): ਇਨਵਰਟਿੰਗ ਗੇਨ Av = -Rf / Rin। ਨਾਨ-ਇਨਵਰਟਿੰਗ ਗੇਨ Av = 1 + (Rf / Rin)। ਵਰਚੁਅਲ ਗਰਾਊਂਡ ਰੂਲ: V+ ਅਤੇ V- ਬਰਾਬਰ ਰਹਿੰਦੇ ਹਨ।'
  }
];

export const CURRICULUM_LESSONS: CurriculumLesson[] = [
  ...CHAPTER_1_LESSONS,
  ...CHAPTER_2_LESSONS,
  ...CHAPTER_3_LESSONS,
  ...CHAPTER_4_LESSONS,
  ...CHAPTER_5_LESSONS,
  ...CHAPTER_6_LESSONS,
  ...CHAPTER_7_LESSONS,
  ...FOUNDATIONAL_TOPIC_LESSONS
];

export function getLessonById(id: string): CurriculumLesson | undefined {
  return CURRICULUM_LESSONS.find(l => l.id === id);
}

