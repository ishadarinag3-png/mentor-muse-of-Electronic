import { CurriculumLesson } from '../../types';

export const ch3_lesson23_bridge_circuits: CurriculumLesson = {
  id: 'ch3_l23_bridge_circuits',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 23: Bridge Circuits & The Wheatstone Bridge',
  shortDescription: 'Master Wheatstone bridge circuits: balance condition derivation (R1·R4 = R2·R3), differential output voltage calculation V_out = V_in·[R4/(R3+R4) - R2/(R1+R2)], sensor interfacing with strain gauges / RTDs, quarter/half/full bridge topologies, and instrumentation amplifier conditioning.',
  estimatedMinutes: 35,
  learningObjectives: [
    'Derive the fundamental Wheatstone Bridge balance condition: R1 · R4 = R2 · R3 (resulting in zero galvanometer detector voltage V_det = 0 V).',
    'Calculate the differential output voltage V_out across the detector terminals of an unbalanced bridge network.',
    'Derive the small-signal linearized sensitivity for a quarter-bridge sensor: V_out ≈ (V_in / 4) · (ΔR / R).',
    'Compare Quarter-Bridge, Half-Bridge, and Full-Bridge configurations regarding sensor sensitivity, linearity, and ambient temperature compensation.',
    'Interface bridge sensor outputs with precision low-noise Instrumentation Amplifiers (In-Amps).'
  ],
  prerequisites: ['ch3_l7_voltage_divider', 'ch3_l16_loaded_voltage_dividers', 'ch3_l19_thevenin_theorem'],
  whyItMatters: 'The Wheatstone Bridge is the bedrock of analog sensor instrumentation. Strain gauges, load cells, RTD temperature probes, pressure sensors, and piezoresistive MEMS accelerometers produce minute resistance changes (ΔR/R ≈ 0.001) that cannot be detected with simple dividers but are converted into clean, temperature-compensated differential voltages by a bridge.',
  intuitionAnalogy: 'Think of a precision balance scale with two equal pans: rather than trying to measure the massive weight of a truck on a bathroom scale, you place identical 1,000 kg counterweights on both pans so the needle sits exactly at ZERO. Now, even a tiny 1-gram feather placed on one pan creates a noticeable deflection. A Wheatstone bridge balances out the massive static DC voltage, allowing microvolt sensor variations to be detected with extreme precision.',
  microscopicPhysics: 'A Wheatstone bridge consists of two parallel voltage dividers excited by a common potential difference V_in. When the ratio of resistances in both branches is identical, the intermediate electric potential at Node B matches the potential at Node C exactly (V_B = V_C). Consequently, the net electric field between B and C is zero (E = -∇V = 0), and zero electron drift occurs across the detector galvanometer (I_G = 0).',
  formalDefinition: 'A Wheatstone Bridge is a 4-resistor electrical network arranged in a diamond topology consisting of two parallel voltage dividers connected across an excitation source, where the differential output voltage across the bridge midpoint nodes reflects relative resistance ratios.',
  coreTheory: 'Key governing principles of Wheatstone Bridge Circuits:\n1. Bridge Balance Condition: When no current flows through the detector (V_det = V_B - V_C = 0):\n   - \\frac{R_1}{R_2} = \\frac{R_3}{R_4} \\iff R_1 R_4 = R_2 R_3\n   - Unknown Resistance Formula: R_x = R_3 \\cdot \\left( \\frac{R_2}{R_1} \\right)\n2. Unbalanced Bridge Differential Voltage:\n   - V_{\\text{out}} = V_B - V_C = V_{\\text{in}} \\cdot \\left[ \\frac{R_2}{R_1 + R_2} - \\frac{R_4}{R_3 + R_4} \\right]\n3. Sensor Bridge Configurations (for baseline resistance R and sensor variation ΔR):\n   - Quarter-Bridge (1 active gauge): V_{\\text{out}} \\approx \\frac{V_{\\text{in}}}{4} \\left( \\frac{\\Delta R}{R} \\right) \\quad (\\text{Non-linear, vulnerable to thermal drift})\n   - Half-Bridge (2 active gauges, push-pull): V_{\\text{out}} = \\frac{V_{\\text{in}}}{2} \\left( \\frac{\\Delta R}{R} \\right) \\quad (\\text{2× Sensitivity, perfectly linear, auto temperature compensated})\n   - Full-Bridge (4 active gauges, push-pull): V_{\\text{out}} = V_{\\text{in}} \\left( \\frac{\\Delta R}{R} \\right) \\quad (\\text{4× Sensitivity, highly linear, complete temperature rejection})\n4. Thévenin Output Impedance: Seen across detector terminals B-C, R_{\\text{th}} = (R_1 \\parallel R_2) + (R_3 \\parallel R_4) = R (for equal resistors R).',
  mathematicalModel: [
    {
      id: 'eq-ch3-23-bridge-balance',
      name: 'Wheatstone Bridge Balance Condition',
      latex: 'R_1 R_4 = R_2 R_3 \\iff R_x = R_3 \\left( \\frac{R_2}{R_1} \\right)',
      plain: 'R1 * R4 = R2 * R3 => Rx = R3 * (R2 / R1)',
      variables: [
        { symbol: 'R_x', meaning: 'Unknown Measured Resistance', unit: 'Ohms (Ω)' },
        { symbol: 'R_1, R_2', meaning: 'Precision Ratio Resistors', unit: 'Ohms (Ω)' },
        { symbol: 'R_3', meaning: 'Calibrated Variable Standard Resistor', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'Rx = 100.0 Ω * (1000.0 Ω / 100.0 Ω) = 1000.0 Ω',
      result: '1000.0 Ohms'
    },
    {
      id: 'eq-ch3-23-full-bridge-voltage',
      name: 'Full-Bridge Differential Sensor Output',
      latex: 'V_{\\text{out}} = V_{\\text{in}} \\cdot \\left( \\frac{\\Delta R}{R} \\right)',
      plain: 'V_out = V_in * (Delta_R / R)',
      variables: [
        { symbol: 'V_out', meaning: 'Differential Output Voltage (V_B - V_C)', unit: 'Volts (V)' },
        { symbol: 'V_in', meaning: 'Bridge Excitation Voltage', unit: 'Volts (V)' },
        { symbol: 'Delta_R / R', meaning: 'Fractional Resistance Strain / Change', unit: 'Dimensionless' }
      ],
      workedSubstitution: 'V_out = 10.0 V * (0.35 Ω / 350.0 Ω) = 10.0 V * 0.0010 = 10.0 mV',
      result: '10.00 Millivolts'
    }
  ],
  derivationSteps: [
    'Apply input voltage V_in across bridge top terminal A and bottom ground terminal D.',
    'Express the voltage at midpoint node B (between R1 and R2): V_B = V_in · [ R2 / (R1 + R2) ].',
    'Express the voltage at midpoint node C (between R3 and R4): V_C = V_in · [ R4 / (R3 + R4) ].',
    'Define the differential output voltage across the detector: V_out = V_B - V_C = V_in · [ R2/(R1+R2) - R4/(R3+R4) ].',
    'For the bridge to be balanced, V_out must equal zero: R2/(R1+R2) = R4/(R3+R4).',
    'Cross-multiply: R2 · (R3 + R4) = R4 · (R1 + R2) => R2·R3 + R2·R4 = R1·R4 + R2·R4.',
    'Subtract R2·R4 from both sides: R2 · R3 = R1 · R4 (Q.E.D.).'
  ],
  assumptions: [
    'Linear resistive arms with matched temperature coefficients.',
    'Detector impedance is sufficiently high to avoid loading the bridge.'
  ],
  workedExample: {
    problemStatement: 'A load cell uses a 350.0 Ω full-bridge strain gauge network powered by a V_in = 10.00 V DC excitation source. Under an applied mechanical load of 500 kg, each strain gauge experiences a resistance change of ΔR = ±0.70 Ω (R1, R4 = 350.70 Ω under tension; R2, R3 = 349.30 Ω under compression). (a) Calculate the differential output voltage V_out across the bridge terminals B and C. (b) If the bridge is connected to an Instrumentation Amplifier with a gain of G = 250, what is the amplified output voltage V_amp? (c) Calculate the Thévenin equivalent output resistance R_th seen by the amplifier.',
    givenValues: {
      'Excitation Voltage (V_in)': '10.00 V',
      'Nominal Gauge Resistance (R)': '350.0 Ω',
      'Strain Resistance Shift (ΔR)': '±0.70 Ω',
      'Instrumentation Amp Gain (G)': '250'
    },
    stepByStepSolution: [
      'Step 1: Write the exact node voltages for the strained full bridge:\n- Node B (between tension R1 and compression R2): V_B = V_in · [ R2 / (R1 + R2) ] = 10.00 V · [ 349.30 / (350.70 + 349.30) ] = 10.00 · (349.30 / 700.00) = 4.9900 V.\n- Node C (between compression R3 and tension R4): V_C = V_in · [ R4 / (R3 + R4) ] = 10.00 V · [ 350.70 / (349.30 + 350.70) ] = 10.00 · (350.70 / 700.00) = 5.0100 V.',
      'Step 2: Calculate differential output voltage V_out:\n- V_out = V_C - V_B = 5.0100 V - 4.9900 V = +0.0200 V = 20.00 mV.\n- Check with full-bridge formula: V_out = V_in · (ΔR / R) = 10.00 V · (0.70 Ω / 350.0 Ω) = 10.00 · 0.0020 = 0.0200 V = 20.00 mV (Exact match!).',
      'Step 3: Calculate amplified output voltage V_amp:\n- V_amp = G · V_out = 250 · 20.00 mV = 5.000 Volts (Perfect 0 to 5V span for a microcontroller ADC!).',
      'Step 4: Calculate Thévenin output resistance R_th across B and C:\n- R_th = (R1 || R2) + (R3 || R4) ≈ (350 || 350) + (350 || 350) = 175.0 Ω + 175.0 Ω = 350.0 Ω.'
    ],
    finalAnswer: 'Differential Bridge Output V_out = 20.00 mV; Amplified Output V_amp = 5.000 V; Thévenin Resistance R_th = 350.0 Ω'
  },
  circuitDiagram: {
    title: 'Wheatstone Bridge Sensor Interfacing with Instrumentation Amplifier',
    circuitId: 'ch3-wheatstone-bridge-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `                     [ +10.0V Excitation (V_in) ]
                                  |
                                  +
                                /   \\
                     (R1: +ΔR) /     \\ (R3: -ΔR)
                              /       \\
                             /         \\
      [ NODE B: 4.99V ]-----+           +-----[ NODE C: 5.01V ]
                            |\\         /|
                            | \\       / |
                            |  \\     /  |
                            |   \\   /   |
               (R2: -ΔR)    |    \\ /    |    (R4: +ΔR)
                            |     +     |
                            |     |     |
      [ Ground 0V ]---------+-----+-----+
                            |           |
                            |           |
               +------------+           +------------+
               |                                     |
               v                                     v
           +-------+                             +-------+
           | (-)   |                             | (+)   |
           |       \\                             /       |
           |        \\--[ IN-AMP: Gain = 250 ]---/        |
           +---------------------------------------------+
                                  |
                                  v
                        [ V_amp = 5.000 V ] ===> [ Microcontroller ADC ]`,
    schematicNodes: [
      'Top Excitation Node: +10.00 V Reference',
      'Bridge Left Node B: 4.990 V',
      'Bridge Right Node C: 5.010 V',
      'Bottom Ground Node: 0.0 V Reference',
      'In-Amp Output: +5.000 V to ADC'
    ],
    diagramExplanation: {
      whatItRepresents: 'A full-bridge strain gauge load cell circuit connected to an Instrumentation Amplifier, converting tiny ±0.7Ω resistance changes into a clean 0-5V signal.',
      keyParts: ['10V DC Excitation Source', '4 Strain Gauges (R1-R4 = 350Ω)', 'Differential Nodes B and C', 'Instrumentation Amplifier (Gain=250)', '5V ADC Interface'],
      signalRelationships: 'Under 500kg load, the bridge produces a 20.0 mV differential voltage across B-C, which the In-Amp scales by 250× to exactly 5.000 V.',
      whatToNotice: 'Both Node B (4.99V) and Node C (5.01V) have a high common-mode DC voltage of ~5V. The In-Amp rejects the 5V common-mode voltage and amplifies only the 20 mV difference.',
      commonMistake: 'Attempting to measure Node B to ground with a single-ended ADC rather than measuring the true differential voltage (V_C - V_B).'
    }
  },
  visuals: [
    {
      id: "ch3-l23-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "The sensor inside the bridge: a strain gauge",
      caption: "This foil gauge's resistance changes by fractions of an ohm as the surface beneath it strains — far too small a change to measure directly. The bridge circuit of this lesson exists to turn such whispers into readable voltages.",
      photo: {
        src: "/photos/ch3-l23-strain-gauge.jpg",
        alt: "The sensor inside the bridge: a strain gauge",
        fileName: "Strain gauge -.jpg",
        credit: "Cristian V.",
        license: "CC BY 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Strain_gauge_-.jpg",
      },
    },
    {
      id: "ch3-l23-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The Wheatstone bridge",
      caption: "Four arms form a diamond: a 10 V excitation across one diagonal, a detector across the other, reading the difference between two divider midpoints. With the sensor arm strained, the midpoints sit at 4.99 V and 5.01 V, and the detector sees their 20 mV difference.",
      primary: true,
      diagramId: "ch3-d-wheatstone-bridge",
    },
    {
      id: "ch3-l23-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Excite, detect, null, compute",
      caption: "The bridge ritual: apply the excitation, read the detector, trim the reference arm until the detector nulls, then compute the unknown from the ratio. At null the detector draws no current, so its own resistance cannot corrupt the measurement.",
      diagramId: "ch3-p-bridge-balance",
    },
    {
      id: "ch3-l23-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A bridge in a box: a load-cell weighing module",
      caption: "Inside this weighing module, four strain gauges are wired as a complete bridge — one in each arm — so temperature effects cancel and the signal quadruples. Every digital scale you have ever stood on trusts this lesson's circuit.",
      photo: {
        src: "/photos/ch3-l23-load-cell.jpg",
        alt: "A bridge in a box: a load-cell weighing module",
        fileName: "Load Cell Sensor Module from a Digital Weighing Scale 02.jpg",
        credit: "Gannu03",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:Load_Cell_Sensor_Module_from_a_Digital_Weighing_Scale_02.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Digital Weighing Scale Load Cells: Industrial floor scales and bathroom scales use a 4-gauge aluminum binocular load cell wired in a full Wheatstone bridge with a 24-bit HX711 ADC.',
    'PT100 RTD Precision Thermometry: High-precision RTD temperature probes use a 3-wire or 4-wire Wheatstone bridge to cancel out lead wire resistance errors over long cable runs.'
  ],
  realWorldNonIdeal: [
    'Real strain gauges suffer from lead wire resistance and self-heating: excessive excitation voltage (e.g. >10V on 120Ω gauges) heats the gauge foil, causing false thermal strain readings.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Construct a 350 Ω Wheatstone bridge with four 0.1% tolerance resistors on a breadboard powered by 10.00 V DC.',
      'Connect DMM in DC Millivolts mode across detector nodes B and C.',
      'Adjust trim potentiometer on R3 until the DMM reads exactly 0.000 mV (Balanced null state).',
      'Add a 1.0 Ω resistor in series with R1 (simulating sensor strain ΔR = +1.0 Ω).',
      'Measure differential voltage V_out: verify reading matches V_out = (10V / 4) · (1.0 / 350) = 7.14 mV.',
      'Invert probe polarity to confirm positive/negative strain sign.'
    ],
    expectedReading: 'Null voltage = 0.00 mV; Strained voltage = 7.14 mV.',
    safetyPrecautions: ['Use low-noise shielded twisted-pair cables for nodes B and C to prevent 50/60 Hz mains hum pickup.']
  },
  commonMisconceptions: [
    {
      misconception: 'A Wheatstone bridge output voltage is referenced to ground.',
      scientificReality: 'The Wheatstone bridge output is strictly a FLOATING DIFFERENTIAL voltage (V_B - V_C). Both terminals sit at a high common-mode DC voltage (typically V_in / 2) relative to ground.'
    },
    {
      misconception: 'Quarter-bridge sensors are linear over large resistance changes.',
      scientificReality: 'Quarter-bridge response is non-linear for large ΔR; only full-bridge push-pull configurations remain perfectly linear over wide dynamic ranges.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Bridge sensor output drifts dramatically with ambient room temperature',
      probableCause: 'Single active gauge used (quarter-bridge) without temperature compensation dummy gauge',
      diagnosticCheck: 'Heat the sensor body with a heat gun without applying mechanical stress: if output changes, thermal drift is uncompensated.',
      remedy: 'Upgrade to a half-bridge with an unstressed identical dummy gauge or switch to a full-bridge configuration.'
    },
    {
      symptom: 'Large 60 Hz hum noise swamps the microvolt bridge signal at the ADC',
      probableCause: 'Connecting bridge differential terminals to a single-ended amplifier rather than a high-CMRR instrumentation amplifier',
      diagnosticCheck: 'Check common-mode rejection ratio (CMRR) of input stage.',
      remedy: 'Use an instrumentation amplifier (e.g. INA333, AD620) with CMRR > 100 dB and use shielded twisted-pair cabling.'
    }
  ],
  hardwareApplication: 'Electronic weigh scales (HX711), pressure transducers, wind tunnel aerodynamic balance balances, RTD temperature controllers, and structural health monitoring.',
  practiceQuestions: [
    {
      id: 'q-ch3-23-1',
      question: 'A Wheatstone bridge is balanced when R1 = 500 Ω, R2 = 250 Ω, and R3 = 1000 Ω. What is the value of unknown resistor R_x (R4)?',
      options: [
        '500 Ω',
        '2000 Ω',
        '1000 Ω',
        '250 Ω'
      ],
      correctOptionIndex: 0,
      explanation: 'By the balance condition: R1 · R4 = R2 · R3 => 500 · R4 = 250 · 1000 => 500 · R4 = 250,000 => R4 = 500 Ω.',
      hint: 'Cross-multiply: R1 · R4 = R2 · R3.'
    },
    {
      id: 'q-ch3-23-2',
      question: 'Why does a Full-Bridge strain gauge configuration provide 4× higher output voltage than a Quarter-Bridge?',
      options: [
        'Because four gauges draw 4 times higher current from the supply',
        'Because two gauges undergo positive strain (+ΔR) while two undergo negative strain (-ΔR), adding constructively in all four arms',
        'Because the excitation voltage is quadrupled',
        'Because the amplifier gain is automatically 4×'
      ],
      correctOptionIndex: 1,
      explanation: 'In a full bridge, two tension gauges (+ΔR) pull Node C up and Node B down, while two compression gauges (-ΔR) also pull Node B down and Node C up, so all four arm changes add constructively, quadrupling differential sensitivity to V_out = V_in · (ΔR/R).',
      hint: 'Think about push-pull constructive interference across both bridge legs.'
    }
  ],
  challengeProblem: {
    statement: 'A PT100 Platinum RTD temperature sensor has a resistance of R_T = 100.00 Ω at 0 °C and a temperature coefficient of α = 0.00385 / °C (R_T = 100 · (1 + α·T)). The RTD is placed in arm R4 of a Wheatstone bridge where R1 = R2 = R3 = 100.00 Ω, powered by V_in = 5.000 V. (a) What is the bridge output voltage V_out at T = 0 °C? (b) Calculate the bridge differential output voltage V_out at T = 100.0 °C. (c) What is the small-signal linearized approximation for V_out at 100 °C, and what is the linearization error?',
    solutionHint: 'At 100°C: R_T = 100·(1 + 0.385) = 138.50 Ω. V_out = 5.0 · [ 138.5/(238.5) - 0.5 ] = 5.0 · (0.58071 - 0.5) = 0.40357 V. Linearized: V_out ≈ (5/4)·(38.5/100) = 0.48125 V.',
    numericalAnswer: '(a) At 0°C: V_out = 0.000 mV (Balanced); (b) At 100°C: Exact V_out = 403.57 mV; (c) Linearized V_out = 481.25 mV (Linearization error = +19.2% due to large ΔR).'
  },
  masteryCheck: {
    prompt: 'Derive the Wheatstone bridge balance formula R1·R4 = R2·R3. Explain why bridge circuits are preferred over simple voltage dividers for sensor measurements, and describe the advantages of a full bridge over a quarter bridge.',
    rubricCriteria: [
      'Derives V_B = V_in·[R2/(R1+R2)] and V_C = V_in·[R4/(R3+R4)], equating them to yield R1·R4 = R2·R3.',
      'Explains that a bridge cancels out the large static baseline DC voltage, allowing high-gain amplification of microvolt differential sensor signals.',
      'Explains that a full bridge provides 4× sensitivity, perfect linearity, and complete rejection of common-mode ambient temperature drift.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics',
      author: 'Paul Horowitz & Winfield Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 28,
      sectionTitle: '1.2.6 Bridge Circuits',
      quoteSnippet: 'The Wheatstone bridge is a classic method for measuring small changes in resistance. It converts a resistance change to a voltage change that can be amplified by a differential amplifier.'
    }
  ],
  punjabiSummary: 'ਵ੍ਹੀਟਸਟੋਨ ਬ੍ਰਿਜ ਸਰਕਟ (Wheatstone Bridge Circuits):\n1. ਸੰਤੁਲਨ ਸ਼ਰਤ (Balance Condition): ਜਦੋਂ ਬ੍ਰਿਜ ਬੈਲੇਂਸ ਹੁੰਦਾ ਹੈ, ਤਾਂ ਵਿਚਕਾਰਲੀ ਗੈਲਵੈਨੋਮੀਟਰ/ਮੀਟਰ ਵਿੱਚ ਜ਼ੀਰੋ ਕਰੰਟ ਵਗਦਾ ਹੈ: R1 · R4 = R2 · R3।\n2. ਅਣਜਾਣ ਵਿਰੋਧ ਲੱਭਣਾ: R_x = R3 · (R2 / R1)।\n3. ਸੈਂਸਰਾਂ ਵਿੱਚ ਵਰਤੋਂ: ਲੋਡ ਸੈੱਲ (Load Cells), ਭਾਰ ਤੋਲਣ ਵਾਲੇ ਕੰਡੇ, ਅਤੇ ਤਾਪਮਾਨ ਸੈਂਸਰਾਂ (RTD) ਵਿੱਚ ਸੂਖਮ ਵਿਰੋਧ ਬਦਲਾਅ (ΔR) ਨੂੰ ਵੋਲਟੇਜ ਵਿੱਚ ਬਦਲਣ ਲਈ ਬ੍ਰਿਜ ਸਭ ਤੋਂ ਵਧੀਆ ਤਰੀਕਾ ਹੈ।\n4. ਫੁੱਲ-ਬ੍ਰਿਜ (Full Bridge): ਚਾਰ ਸੈਂਸਰਾਂ ਵਾਲਾ ਫੁੱਲ-ਬ੍ਰਿਜ 4 ਗੁਣਾ ਜ਼ਿਆਦਾ ਸਿਗਨਲ ਦਿੰਦਾ ਹੈ ਅਤੇ ਤਾਪਮਾਨ ਦੇ ਅਸਰ ਨੂੰ ਆਪੇ ਖਤਮ ਕਰ ਦਿੰਦਾ ਹੈ।'
};
