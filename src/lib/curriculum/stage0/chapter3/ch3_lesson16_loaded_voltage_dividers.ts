import { CurriculumLesson } from '../../types';

export const ch3_lesson16_loaded_voltage_dividers: CurriculumLesson = {
  id: 'ch3_l16_loaded_voltage_dividers',
  stageId: 'STAGE_0_FOUNDATIONS',
  chapterId: 'CH_3_CIRCUITS',
  level: 'LEVEL_1_FOUNDATIONS',
  depthClassification: 'CORE',
  moduleTitle: 'Chapter 3: Electric Circuits & Network Analysis',
  title: 'Lesson 16: Loaded Voltage Dividers & The Loading Effect',
  shortDescription: 'Master the loading effect on voltage dividers: derivation of loaded output voltage V_out(loaded), calculation of percentage loading error, the "10× Stiff Divider Rule", impedance matching limits, and op-amp buffer isolation.',
  estimatedMinutes: 30,
  learningObjectives: [
    'Derive the exact mathematical formula for a loaded voltage divider: V_out = V_in · [(R2 || RL) / (R1 + (R2 || RL))].',
    'Calculate the percentage voltage reduction (loading error) caused by finite load resistance RL.',
    'Apply the "10× Stiff Divider Rule" (RL ≥ 10 · R2) and "100× Precision Rule" (RL ≥ 100 · R2) in practical circuit design.',
    'Analyze why voltage dividers fail catastrophically when used as power supply step-down converters for dynamic loads.',
    'Design active op-amp voltage follower buffers to eliminate loading errors completely while maintaining high source impedance.'
  ],
  prerequisites: ['ch3_l6_series_parallel_reduction', 'ch3_l7_voltage_divider'],
  whyItMatters: 'The "loading effect" is the most common pitfall encountered by novice circuit designers. Whenever a sensor divider, potentiometer, or filter is connected to an ADC, amplifier, or motor load, the load draws current and pulls the voltage down. Understanding loading is essential for precision measurement and analog design.',
  intuitionAnalogy: 'Think of a classroom teacher grading homework: if one curious student asks a question, the teacher easily answers without slowing down the class. But if 30 students all demand individual help at once (a heavy load), the teacher’s attention is overwhelmed and the lecture completely stalls. Connecting a low-resistance load to a voltage divider over-demands current, collapsing the divider’s voltage.',
  microscopicPhysics: 'Under unloaded conditions, all drift electrons flowing through R1 continue straight through R2. When load resistor RL is attached in parallel with R2, an additional conductive path opens. Electrons arriving at the midpoint node split by KCL: I_R1 = I_R2 + I_RL. The increased total current flowing through R1 creates a larger Ohm’s Law voltage drop across R1 (ΔV_R1 = I_total · R1), which directly subtracts from the available potential at the output node.',
  formalDefinition: 'The loading effect is the unintentional attenuation of an electrical network’s output voltage caused by the connection of a finite load impedance that draws non-zero current from the source or divider.',
  coreTheory: 'Key governing laws of Loaded Voltage Dividers:\n1. Loaded Output Voltage Formula: V_{\\text{out(loaded)}} = V_{\\text{in}} \\cdot \\left[ \\frac{R_2 \\parallel R_L}{R_1 + (R_2 \\parallel R_L)} \\right] = V_{\\text{in}} \\cdot \\left[ \\frac{R_2 R_L}{R_1 R_2 + R_1 R_L + R_2 R_L} \\right].\n2. Unloaded vs Loaded Discrepancy: Because (R2 || RL) is strictly smaller than R2 alone, V_{\\text{out(loaded)}} is ALWAYS strictly lower than V_{\\text{out(unloaded)}}.\n3. Percentage Loading Error: \\text{Error}\\% = \\left( \\frac{V_{\\text{unloaded}} - V_{\\text{loaded}}}{V_{\\text{unloaded}}} \\right) \\times 100\\% = \\left( \\frac{R_1 R_2 / R_L}{R_1 + R_2 + (R_1 R_2 / R_L)} \\right) \\times 100\\% = \\left( \\frac{R_{th}}{R_{th} + R_L} \\right) \\times 100\\%, \\text{ with } R_{th} = R_1 \\parallel R_2.\n4. The 10× Stiff Divider Rule: To keep loading error under ~9%, design R_L \\ge 10 \\cdot R_2 (or R_L \\ge 10 · R_{th}). For precision instrumentation (<1% error), ensure R_L \\ge 100 \\cdot R_2.\n5. Active Buffering: An operational amplifier connected in unity-gain voltage follower configuration presents near-infinite input impedance (R_{in} > 10¹² Ω), drawing zero current from the divider (0% loading error) while driving low-resistance loads with high current from its own power supply rails.',
  mathematicalModel: [
    {
      id: 'eq-ch3-16-loaded-vdiv',
      name: 'Loaded Voltage Divider Equation',
      latex: 'V_{\\text{out}} = V_{\\text{in}} \\cdot \\left( \\frac{R_2 R_L}{R_1 R_2 + R_1 R_L + R_2 R_L} \\right)',
      plain: 'V_out = V_in * (R2 * RL) / (R1*R2 + R1*RL + R2*RL)',
      variables: [
        { symbol: 'V_out', meaning: 'Loaded Output Voltage', unit: 'Volts (V)' },
        { symbol: 'V_in', meaning: 'Input Applied Voltage', unit: 'Volts (V)' },
        { symbol: 'R_1', meaning: 'High-Side Series Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'R_2', meaning: 'Low-Side Divider Resistor', unit: 'Ohms (Ω)' },
        { symbol: 'R_L', meaning: 'Connected Load Resistance', unit: 'Ohms (Ω)' }
      ],
      workedSubstitution: 'V_out = 10.0V * (10k * 10k) / (10k*10k + 10k*10k + 10k*10k) = 10.0V * (100M / 300M) = 3.333 V',
      result: '3.33 Volts (Dropped from 5.00 V!)'
    },
    {
      id: 'eq-ch3-16-loading-error',
      name: 'Percentage Loading Error Formula',
      latex: '\\%\\text{Error} = \\left( \\frac{V_{\\text{unloaded}} - V_{\\text{loaded}}}{V_{\\text{unloaded}}} \\right) \\times 100\\% = \\left( \\frac{R_1 R_2}{R_1 R_2 + R_L (R_1 + R_2)} \\right) \\times 100\\%',
      plain: '%Error = (V_unloaded - V_loaded)/V_unloaded * 100%',
      variables: [
        { symbol: '%Error', meaning: 'Percentage Attenuation from Ideal', unit: 'Percent (%)' }
      ],
      workedSubstitution: '%Error = (5.00V - 3.333V) / 5.00V * 100% = (1.667 / 5.00) * 100% = 33.3%',
      result: '33.3% Error'
    }
  ],
  derivationSteps: [
    'Start with a standard voltage divider: R1 in series with R2 across input voltage V_in.',
    'Connect load resistor R_L in parallel across R2.',
    'Calculate the equivalent parallel resistance of the bottom branch: R_bottom = R2 || R_L = (R2 · R_L) / (R2 + R_L).',
    'Substitute R_bottom into the standard series voltage divider formula: V_out = V_in · [ R_bottom / (R1 + R_bottom) ].',
    'Substitute (R2 · R_L) / (R2 + R_L) for R_bottom: V_out = V_in · [ ((R2·RL)/(R2+RL)) / (R1 + ((R2·RL)/(R2+RL))) ].',
    'Multiply numerator and denominator by (R2 + R_L): V_out = V_in · [ (R2 · R_L) / (R1 · (R2 + R_L) + R2 · R_L) ].',
    'Expand the denominator: V_out = V_in · [ (R2 · R_L) / (R1 · R2 + R1 · R_L + R2 · R_L) ] (Q.E.D.).'
  ],
  assumptions: [
    'Linear resistive load R_L with no active internal EMF or inductive back-EMF.',
    'DC steady-state conditions.'
  ],
  workedExample: {
    problemStatement: 'A designer creates a 5.0 V reference voltage from a 10.0 V DC supply using two equal 10.0 kΩ resistors (R1 = 10.0 kΩ, R2 = 10.0 kΩ). (a) Calculate the ideal unloaded output voltage V_unloaded. (b) Calculate the actual output voltage when a 10.0 kΩ load is connected (R_L = 10.0 kΩ) and determine the percentage error. (c) Calculate the actual output voltage when a 100.0 kΩ load is connected (10× Rule) and find the percentage error. (d) Calculate the output voltage when buffered by an ideal unity-gain op-amp follower driving the 10.0 kΩ load.',
    givenValues: {
      'Input Voltage (V_in)': '10.0 V',
      'Divider Resistors': 'R1 = 10.0 kΩ, R2 = 10.0 kΩ',
      'Load 1': 'R_L1 = 10.0 kΩ',
      'Load 2': 'R_L2 = 100.0 kΩ'
    },
    stepByStepSolution: [
      'Step 1: Calculate unloaded voltage: V_unloaded = 10.0 V · [10k / (10k + 10k)] = 10.0 · 0.500 = 5.000 V.',
      'Step 2: Connect Load 1 (R_L = 10.0 kΩ): R_bottom = 10k || 10k = 5.00 kΩ. V_out = 10.0 V · [ 5.0k / (10.0k + 5.0k) ] = 10.0 · (5/15) = 3.333 V.',
      'Step 3: Calculate Load 1 Error: Error% = [(5.000 - 3.333) / 5.000] · 100% = (1.667 / 5.000) · 100% = 33.33% (Catastrophic error!).',
      'Step 4: Connect Load 2 (R_L = 100.0 kΩ, 10× Rule): R_bottom = (10k · 100k) / (10k + 100k) = 1000M / 110k = 9.0909 kΩ. V_out = 10.0 V · [ 9.0909k / (10.0k + 9.0909k) ] = 10.0 · (9.0909 / 19.0909) = 4.762 V.',
      'Step 5: Calculate Load 2 Error: Error% = [(5.000 - 4.762) / 5.000] · 100% = (0.238 / 5.000) · 100% = 4.76% (Within 5% engineering tolerance!).',
      'Step 6: Op-Amp Buffer: The non-inverting op-amp terminal draws near-zero input current (I_bias ≈ 1 pA). The divider remains completely unloaded at V_node = 5.000 V. The op-amp output reproduces 5.000 V at its output terminal and supplies 5.0V / 10k = 0.50 mA from the op-amp power rails. Output = 5.000 V (0.00% Error!).'
    ],
    finalAnswer: 'Unloaded = 5.000 V; Loaded with 10kΩ = 3.333 V (33.3% Error); Loaded with 100kΩ = 4.762 V (4.76% Error); With Op-Amp Buffer = 5.000 V (0.0% Error)'
  },
  circuitDiagram: {
    title: 'Loaded Voltage Divider vs Op-Amp Buffered Voltage Follower',
    circuitId: 'ch3-loaded-vdiv-buffer-schematic',
    type: 'SCHEMATIC',
    asciiDiagram: `      UNLOADED / LOADED DIVIDER (COLLAPSES):
      [ +10V ]----+----[ R1 = 10.0 kΩ ]----+-------------------+
                  |                         |                   |
                  |                         v                   v
                +---+                     +---+               +---+
                |   |                     |   | R2: 10 kΩ     |   | R_L: 10 kΩ
                |   |                     |   |               |   | (Load)
                +---+                     +---+               +---+
                  |                         |                   |
      [ 0V Ground ]+-------------------------+-------------------+
        V_out(unloaded) = 5.00 V ===> V_out(loaded with 10k) = 3.33 V (COLLAPSE!)
      
      ACTIVE OP-AMP BUFFERED SOLUTION (0% ERROR):
      [ +10V ]----[ R1: 10 kΩ ]---+
                                  |           Op-Amp Buffer
                                +---+         +----+
                                | R2| 10 kΩ   | \\  |
                                +---+    +--->|+ \\ |----------------+---> [ V_out = 5.000 V ]
                                  |      |    |   >-+               |     (Zero Loading!)
      [ 0V Ground ]---------------+      |  +-|- /  |               v
                                  |      |  | +----+              +---+
                                  +------+  |   |                 |   | R_L: 10 kΩ
                                            +---+                 +---+
                                                                    |
                                                          [ 0V Ground ]`,
    schematicNodes: [
      'Input Supply Rail: +10.00 V',
      'Divider Midpoint Node: 5.00V unloaded, drops to 3.33V under 10k load',
      'Op-Amp Buffer Output: 5.000 V stable regardless of load',
      'Ground Reference: 0.00 V'
    ],
    diagramExplanation: {
      whatItRepresents: 'A comparison between a passive loaded voltage divider showing severe 33% voltage collapse versus an active op-amp voltage follower maintaining exact 5.000 V.',
      keyParts: ['10V Input Source', 'Divider Pair R1 & R2 (10k each)', '10k Load Resistor R_L', 'Unity-Gain Op-Amp Buffer'],
      signalRelationships: 'Connecting R_L directly cuts the bottom resistance in half (5kΩ), pulling V_out down to 3.33V. The op-amp isolates the divider, drawing zero current while driving the load.',
      whatToNotice: 'An op-amp buffer converts a high-impedance divider into a low-impedance voltage source.',
      commonMistake: 'Designing a voltage divider on paper assuming ideal V_out, then connecting a low-impedance circuit and wondering why the voltage collapsed.'
    }
  },
  visuals: [
    {
      id: "ch3-l16-v1",
      kind: "PHOTO",
      placement: "INTRO",
      title: "Meters are loads too: a bench of multimeters",
      caption: "Every instrument in this row has a finite input resistance, and connecting one to a circuit changes the circuit it measures. This lesson is about that universal effect — loading — first met in the humble voltage divider.",
      photo: {
        src: "/photos/ch3-l16-multimeters.jpg",
        alt: "Meters are loads too: a bench of multimeters",
        fileName: "All multimeters.jpg",
        credit: "Ecomponents",
        license: "CC BY-SA 4.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:All_multimeters.jpg",
      },
    },
    {
      id: "ch3-l16-v2",
      kind: "DIAGRAM",
      placement: "THEORY",
      title: "The loading effect, side by side",
      caption: "The unloaded divider promises 5.00 V, but a 10 kΩ load parallels the lower 10 kΩ leg, halving it to 5 kΩ and re-ratioing the output to 3.33 V. The load is not a passive observer: it joins the divider and rewrites it.",
      primary: true,
      diagramId: "ch3-d-loaded-divider",
    },
    {
      id: "ch3-l16-v3",
      kind: "PROCESS",
      placement: "MECHANISM",
      title: "Four steps to the loaded answer",
      caption: "The method never changes: parallel the load with the leg it touches, recompute the ratio with the combined value, sanity-check the direction (loading a divider's output always pulls it down), and only then measure — with the meter's own resistance kept in mind.",
      diagramId: "ch3-p-loading-steps",
    },
    {
      id: "ch3-l16-v4",
      kind: "PHOTO",
      placement: "APPLICATION",
      title: "A divider you can turn: potentiometer into a microcontroller",
      caption: "This potentiometer wired to a microcontroller is a loaded divider in daily service: the analogue input draws a small current, and the wiper's reading is the loaded voltage. It works because the input resistance dwarfs the potentiometer's — the ten-times rule in action.",
      photo: {
        src: "/photos/ch3-l16-pot-arduino.jpg",
        alt: "A divider you can turn: potentiometer into a microcontroller",
        fileName: "PotentiometerToArduino.jpg",
        credit: "Dmoreno1899",
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
        sourceUrl: "https://commons.wikimedia.org/wiki/File:PotentiometerToArduino.jpg",
      },
    },
  ],
  practicalInterpretation: [
    'Microcontroller ADC Sampling Loading: Microcontroller ADCs have an internal sampling capacitor (e.g. 15 pF) and switch resistance that requires source impedance < 10 kΩ; high-resistance sensor dividers (>100 kΩ) must be buffered by an op-amp or bypassed with an external capacitor.',
    'Audio Volume Potentiometer Loading: If a 100 kΩ audio volume pot drives a power amplifier with a low 10 kΩ input impedance, the volume response curve becomes severely distorted and non-linear.'
  ],
  realWorldNonIdeal: [
    'Real operational amplifiers have small input bias currents (e.g. 50 pA for JFET/CMOS, 50 nA for BJT) and non-zero offset voltages (typically 0.5 to 2 mV) that introduce minor millivolt offsets.'
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Build voltage divider with R1 = 10 kΩ and R2 = 10 kΩ on breadboard powered by 10.00 V.',
      'Measure output voltage with DMM with NO load attached: verify V_unloaded = 5.00 V.',
      'Connect a 10.0 kΩ resistor as R_L across R2.',
      'Measure output voltage again: verify V_loaded collapses to 3.33 V.',
      'Replace R_L with a 100.0 kΩ resistor: verify V_loaded rises to 4.76 V.',
      'Remove load, insert a LM358 op-amp in unity-gain follower mode, and connect R_L = 10 kΩ to the op-amp output pin: verify V_out = 5.00 V.'
    ],
    expectedReading: 'Unloaded = 5.00V; 10k load = 3.33V; 100k load = 4.76V; Op-amp buffered = 5.00V.',
    safetyPrecautions: ['Ensure op-amp power supply rails (VCC and GND) exceed the input signal range (rail-to-rail op-amp recommended).']
  },
  commonMisconceptions: [
    {
      misconception: 'A digital multimeter does not load a circuit because it has high resistance.',
      scientificReality: 'A standard DMM typically has an internal resistance of 10 MΩ (the usual handheld-DMM figure; actual meters vary). While negligible for 1 kΩ circuits, if you measure a megaohm divider (e.g. R1 = 10 MΩ, R2 = 10 MΩ), the DMM creates a 33% loading error, reading 3.33V instead of 5.0V!'
    },
    {
      misconception: 'You can fix loading by making the divider resistors as small as possible (e.g. 1 Ω).',
      scientificReality: 'Making divider resistors tiny (1 Ω) eliminates loading errors, but a 10V supply across 2 Ω will draw 5.0 Amperes (50 Watts of wasted battery heat!), draining batteries in minutes.'
    }
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Analog sensor reading measured by microcontroller ADC is 20% lower than DMM reading',
      probableCause: 'Microcontroller ADC input sampling capacitor is loading a high-impedance sensor divider during sampling windows',
      diagnosticCheck: 'Place a 100 nF ceramic capacitor directly between the ADC input pin and GND or check ADC input impedance specification.',
      remedy: 'Add an op-amp buffer or place a 100 nF reservoir capacitor across R2 to provide instant charge to the ADC sampling capacitor.'
    },
    {
      symptom: 'Potentiometer output voltage does not adjust linearly when turned',
      probableCause: 'Low load resistance connected to potentiometer wiper is loading the divider non-linearly',
      diagnosticCheck: 'Disconnect the load: if the potentiometer sweeps smoothly and linearly from 0V to V_in, loading is the cause.',
      remedy: 'Insert an op-amp voltage follower between the wiper and the load.'
    }
  ],
  hardwareApplication: 'ADC analog front-ends, active op-amp buffers, impedance matching stages, sensor conditioning networks, and audio preamplifiers.',
  practiceQuestions: [
    {
      id: 'q-ch3-16-1',
      question: 'A 12.0 V source feeds a divider with R1 = 6.0 kΩ and R2 = 6.0 kΩ. What is the output voltage when a load resistor of R_L = 3.0 kΩ is connected across R2?',
      options: [
        '6.0 V',
        '3.0 V',
        '4.0 V',
        '2.0 V'
      ],
      correctOptionIndex: 1,
      explanation: 'First compute R_bottom = R2 || RL = (6k · 3k)/(6k + 3k) = 18M / 9k = 2.0 kΩ. Then V_out = 12.0 V · [2.0k / (6.0k + 2.0k)] = 12.0 · (2/8) = 3.0 V.',
      hint: 'First find parallel equivalent of R2 and RL, then apply voltage division.'
    },
    {
      id: 'q-ch3-16-2',
      question: 'According to the "10× Stiff Divider Rule", if R2 = 4.7 kΩ, what is the minimum load resistance required to keep loading error below ~10%?',
      options: [
        '470 Ω',
        '4.7 kΩ',
        '47.0 kΩ',
        '470.0 kΩ'
      ],
      correctOptionIndex: 2,
      explanation: 'The 10× rule states R_L ≥ 10 · R2 => R_L ≥ 10 · 4.7 kΩ = 47.0 kΩ.',
      hint: 'Multiply R2 by 10.'
    }
  ],
  challengeProblem: {
    statement: 'A precision voltage divider with R1 = 100.0 kΩ and R2 = 100.0 kΩ is powered by a 10.00 V reference. (a) What is the theoretical unloaded output voltage? (b) An engineer measures the output with a standard handheld DMM (internal resistance R_meter = 10.0 MΩ — the typical handheld-DMM value, taken as the stated assumption here; actual meters vary). What voltage does the DMM actually display? (c) If the engineer uses an inexpensive older analog multimeter with an internal sensitivity of 20,000 Ω/V on the 10V range (R_meter = 200 kΩ), what voltage will the analog meter indicate?',
    solutionHint: 'For (b), R_bottom = 100k || 10M = 99.01 kΩ. For (c), R_meter = 200 kΩ; R_bottom = 100k || 200k = 66.67 kΩ.',
    numericalAnswer: '(a) Unloaded = 5.000 V; (b) DMM (10MΩ) = 4.975 V (0.5% Error); (c) Analog Meter (200kΩ) = 4.000 V (20.0% Error!).'
  },
  masteryCheck: {
    prompt: 'Derive the mathematical formula for a loaded voltage divider. Explain the 10× rule and how an active op-amp voltage follower solves the loading effect without wasting static quiescent power.',
    rubricCriteria: [
      'Derives V_out = V_in · [(R2·RL)/(R1·R2 + R1·RL + R2·RL)].',
      'Explains that loading error occurs because RL in parallel lowers the effective resistance of the bottom branch.',
      'Defines the 10× rule (RL ≥ 10·R2) to limit error to <10%.',
      'Explains that an op-amp follower offers >10¹² Ω input impedance (drawing zero divider current) while supplying required load current from its DC power rails.'
    ]
  },
  bookReferences: [
    {
      bookId: 'art-of-electronics',
      bookTitle: 'The Art of Electronics',
      author: 'Paul Horowitz & Winfield Hill',
      chapter: 'Chapter 1: Foundations',
      pageNumber: 9,
      sectionTitle: '1.2.4 Loading and Thevenin’s Theorem',
      quoteSnippet: 'A voltage divider is not a stiff voltage source: its output voltage drops when current is drawn by a load. This is the classic loading effect.'
    }
  ],
  punjabiSummary: 'ਲੋਡਿਡ ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ ਅਤੇ ਲੋਡਿੰਗ ਪ੍ਰਭਾਵ (Loading Effect):\n1. ਜਦੋਂ ਵੋਲਟੇਜ ਡਿਵਾਈਡਰ ਦੇ ਆਊਟਪੁੱਟ ਨਾਲ ਕੋਈ ਲੋਡ (RL) ਜੋੜਿਆ ਜਾਂਦਾ ਹੈ, ਤਾਂ ਉਹ ਰਜਿਸਟਰ R2 ਦੇ ਪੈਰਲਲ ਵਿੱਚ ਆ ਜਾਂਦਾ ਹੈ (R2 || RL)।\n2. ਇਸ ਨਾਲ ਹੇਠਲਾ ਵਿਰੋਧ ਘਟ ਜਾਂਦਾ ਹੈ ਅਤੇ ਆਊਟਪੁੱਟ ਵੋਲਟੇਜ ਡਿੱਗ (Collapse ਹੋ) ਜਾਂਦੀ ਹੈ!\n3. 10× ਨਿਯਮ (10× Rule): ਲੋਡਿੰਗ ਗਲਤੀ ਨੂੰ ਘਟਾਉਣ ਲਈ ਲੋਡ ਦਾ ਵਿਰੋਧ R2 ਨਾਲੋਂ ਘੱਟੋ-ਘੱਟ 10 ਗੁਣਾ ਵੱਡਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ (RL ≥ 10·R2)।\n4. ਪੱਕਾ ਹੱਲ: ਆਪ-ਐਂਪ (Op-Amp) ਵੋਲਟੇਜ ਫਾਲੋਅਰ ਬਫਰ ਲਗਾਓ; ਇਹ ਡਿਵਾਈਡਰ ਵਿੱਚੋਂ ਬਿਲਕੁਲ ਕਰੰਟ ਨਹੀਂ ਖਿੱਚਦਾ ਅਤੇ ਲੋਡ ਨੂੰ ਪੂਰੀ ਸਹੀ ਵੋਲਟੇਜ ਦਿੰਦਾ ਹੈ।'
};
