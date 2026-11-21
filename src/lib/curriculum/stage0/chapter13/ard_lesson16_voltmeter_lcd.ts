import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 16 — Project: I2C LCD Digital Voltmeter.
 * Numbers ONLY from the build brief: divider 100 kΩ / 20 kΩ, ratio
 * exactly 6, so 0–30 V in maps to 0–5 V at A0. Computed transfer
 * table (MNA + ADC, counts = floor(node × 1024/5), clamp 1023;
 * display = counts × (5/1023) × 6): 0 V→0 counts→0.00; 5→170→4.99;
 * 10→341→10.00; 12→409→11.99; 24→819→24.02; 30→1023→30.00 —
 * within ±0.02 V from quantisation alone; one count ≈ 29.3 mV at
 * the input. Divider current at 30 V = 0.250 mA; R1 dissipates
 * 6.25 mW. Source resistance at A0 = 100k‖20k = 16.7 kΩ, above the
 * 10 kΩ ADC guidance — the 100 nF reservoir capacitor at the node
 * is part of the design. SAFETY: DC only, NEVER mains, NEVER above
 * 30 V, never negative, mind the polarity. The sketch assumes
 * Vref = exactly 5.00 V; real USB 5 V varies — verify against a
 * multimeter. LCD backpack: PCF8574 expander (addresses 0x20–0x27;
 * PCF8574A 0x38–0x3F; typical backpacks 0x27), SDA = A4, SCL = A5.
 * Sketch compiled with arduino-cli (AVR core 1.8.8) for
 * arduino:avr:uno with LiquidCrystal I2C 1.1.2 — 6140 B flash
 * (19%), 480 B globals (23%). Expected results are
 * COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_16_VOLTMETER_LCD: ArduinoLesson = {
  id: 'ard-digital-voltmeter-lcd',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Project: I2C LCD Digital Voltmeter',
  shortDescription:
    'An arduino voltmeter and arduino lcd project in one: a 100 kΩ / 20 kΩ divider (ratio exactly 6) stretches the Uno\'s 0–5 V ADC into a 0–30 V DC voltmeter read on A0, a 100 nF reservoir capacitor at the node keeps the ADC honest against the divider\'s 16.7 kΩ source resistance, and a 16×2 LCD on an I2C backpack (SDA A4, SCL A5, address 0x27 typical) shows the result — computed readings land within ±0.02 V, one display step is ≈ 29.3 mV, and the range is DC only: never mains, never above 30 V.',
  estimatedMinutes: 65,
  learningObjectives: [
    'Wire the meter: measured + → 100 kΩ → A0 node → 20 kΩ → GND with measured − sharing the Uno\'s GND, a 100 nF capacitor across the 20 kΩ at the node, and the LCD backpack on A4 (SDA) / A5 (SCL) — and state the safety limits before touching a wire: DC only, never mains, never above 30 V, never negative, mind the polarity.',
    'Carry a voltage through the whole chain by hand: divider node = Vin / 6, counts = floor(node × 1024/5), display = counts × (5/1023) × 6 — for a 12 V battery: 2.000 V → 409 counts → 11.99 V displayed.',
    'Explain why the 100 nF capacitor is part of the design, not decoration: the divider\'s source resistance at A0 is 100 kΩ ‖ 20 kΩ = 16.7 kΩ, above the ADC\'s 10 kΩ guidance, so the capacitor acts as a reservoir that feeds the ADC\'s sampling instant.',
    'Quote the meter\'s honesty limits: one count ≈ 29.3 mV at the input, computed readings within ±0.02 V from quantisation alone, and the sketch\'s assumption Vref = exactly 5.00 V — real USB 5 V varies slightly, so the finished meter is verified against a multimeter.',
  ],
  prerequisites: ['ard-analog-input-adc', 'ard-ldr-night-light'],
  whyItMatters:
    'Every maker eventually needs to measure a voltage the Arduino cannot touch: a 12 V battery, a 24 V supply, a solar panel. This project is the professional answer, and it is three lessons wearing one coat. First, range extension by division — a resistor divider scales 0–30 V down to the ADC\'s 0–5 V, the same trick inside every multimeter and oscilloscope front end. Second, a subtlety most tutorials skip: a high-resistance divider starves the ADC\'s sampling capacitor, so a small reservoir capacitor at the node is engineering, not garnish. Third, a real display — an I2C LCD that costs the build only two pins (A4/A5) because a PCF8574 expander chip on its backpack turns two wires into a whole parallel interface. Add the safety discipline (DC only, 30 V maximum, polarity respected) and the calibration honesty (the display is only as truthful as its assumed 5.00 V reference), and this stops being a demo and becomes an instrument you understand end to end.',
  intuitionAnalogy:
    'Think of the divider as a translator who only ever whispers one sixth of what he hears. Shout 30 V at the input and the ADC hears a polite 5 V; a 12 V battery becomes a 2 V murmur. The sketch\'s job is to multiply the whisper back by 6 and print what was really said — and like any translation, it is faithful only if the translator\'s fraction is exact and the listener\'s reference (Vref) is honest. The 100 nF capacitor is a small water tank at the ADC\'s tap: the divider is a very narrow pipe (16.7 kΩ of source resistance), too narrow to fill the ADC\'s measuring cup in the instant it dips it in — so the tank sits at the node, kept full by the pipe, and the cup is filled from the tank instead. Remove the tank and the cup comes up short and the reading sags, even though the pipe and the water level never changed.',
  microscopicPhysics:
    'The divider is two resistors in series across the measured voltage, and the same current flows through both: at the full 30 V input that current is 30 V / 120 kΩ = 0.250 mA (computed), with the top resistor dropping 25 V and dissipating just 25 × 0.250 mA = 6.25 mW — any ¼ W part is loafing. The node between them sits at exactly one sixth of the input because the 20 kΩ leg is one sixth of the 120 kΩ total. Inside the ATmega328P, the ADC does not sip continuously: at each conversion it connects a small internal sampling capacitor to the pin for a brief instant and lets it charge to the pin\'s voltage. That instant is the whole problem — the charge must arrive through whatever resistance feeds the pin, and 16.7 kΩ is slow for such a gulp. The 100 nF capacitor at the node stores a local reservoir of charge, roughly thousands of times what the sampling capacitor needs, so the sample is filled from the reservoir and the divider quietly refills it between conversions. The reading chain then quantises: the node is cut into 1024 slices of the 5 V reference, and each surviving count is worth 5/1023 × 6 ≈ 29.3 mV back at the input — the finest step this instrument can ever show, no matter how many decimals the LCD prints.',
  formalDefinition:
    'A divider voltmeter extends an ADC\'s range by the divider ratio: with R1 = 100 kΩ (top) and R2 = 20 kΩ (bottom), V_node = V_in × R2/(R1 + R2) = V_in × 20/120 = V_in/6, so a 0–5 V ADC input range becomes a 0–30 V measurement range. The ADC reports counts = floor(V_node × 1024/Vref), clamped to 1023; the sketch reconstructs the input as V_display = counts × (5/1023) × 6, assuming Vref = exactly 5.00 V. The source resistance seen by the ADC is R1 ‖ R2 = 16.7 kΩ; where this exceeds the ≈ 10 kΩ guidance for the ATmega328P ADC, a reservoir capacitor (100 nF here) at the node supplies the sampling charge. The display device is a 16×2 character LCD driven through a PCF8574 I2C I/O expander backpack (I2C at 100 kHz; PCF8574 addresses 0x20–0x27, PCF8574A 0x38–0x3F, typical backpacks at 0x27) on the Uno\'s I2C pins A4 (SDA) and A5 (SCL). The instrument measures DC voltage only, 0–30 V, correct polarity.',
  coreTheory:
    'Safety first, stated plainly before any theory: this meter measures DC ONLY — never mains, never AC, never above 30 V, never a negative voltage, and always with the polarity the wiring expects (measured + to the 100 kΩ, measured − to GND). An analogue input pin must stay within its supply rails; the divider exists precisely so the pin sees a safe fraction while the input stays within the 30 V design limit. THE WIRING (see the voltmeter wiring diagram): measured + → 100 kΩ → the A0 node → 20 kΩ → GND; 100 nF from the node to GND; measured − → the Uno\'s GND (shared — a voltmeter with no common ground measures nothing); LCD backpack VCC to 5 V, GND to GND, SDA to A4, SCL to A5. Note there is no clash: the voltmeter input stays on A0 while the display uses A4/A5. (1) THE DIVIDER AND THE TABLE (worked example): ratio exactly 6, so the computed transfer table runs 0 V→0 counts→0.00 shown; 5→170→4.99; 10→341→10.00; 12→2.000 V at the node→409→11.99; 24→819→24.02; 30→node 5.000 V→1023→30.00. Every row lands within ±0.02 V of the truth from quantisation alone — the small errors are the 29.3 mV steps showing through, not mistakes. (2) THE RESERVOIR CAPACITOR: the divider\'s source resistance at A0 is 100 kΩ ‖ 20 kΩ = 16.7 kΩ, above the 10 kΩ guidance for feeding this ADC. Without help, the sampling instant pulls the node down and readings come out low and restless. The 100 nF capacitor across the 20 kΩ resistor is the fix designed in from the start: it holds the node stiff at the sampling instant and is refilled by the divider between samples. It does not change the ratio, the range or the average voltage — it defends the instant that matters. (3) THE DISPLAY AND ITS ADDRESS: the LCD\'s backpack carries a PCF8574 expander, a contrast pot and a backlight jumper; the LiquidCrystal I2C library (1.1.2) talks to it with LiquidCrystal_I2C lcd(0x27, 16, 2), lcd.init(), lcd.backlight(). That 0x27 is labelled typical for a reason: PCF8574 parts address 0x20–0x27 and the A-variant 0x38–0x3F, set by three address pins — if a display stays dark, a scanner sketch finds the true address instead of guessing. (4) THE VREF HONESTY NOTE: the sketch converts with 5.0 in its maths, assuming the reference is exactly 5.00 V. Real USB 5 V varies slightly from port to port, and every reading scales with that error. The professional finish is to compare the finished meter against a multimeter on a known voltage and know its offset — an instrument you have characterised, not a number you merely believe.',
  mathematicalModel: [
    {
      id: 'eq-ard16-divider',
      name: 'The Divider: Vin → Node Voltage',
      latex: 'V_{\\text{node}} = V_{\\text{in}} \\times \\frac{R_2}{R_1 + R_2} = V_{\\text{in}} \\times \\frac{20}{100 + 20} = \\frac{V_{\\text{in}}}{6}',
      plain: 'Node = Vin × 20 kΩ/(100 kΩ + 20 kΩ) = Vin/6 — a 0–30 V input becomes 0–5 V at A0',
      variables: [
        { symbol: 'R_1', meaning: 'Top divider resistor, between measured + and the A0 node', unit: 'Ohms (100 kΩ)' },
        { symbol: 'R_2', meaning: 'Bottom divider resistor, between the A0 node and GND; the 100 nF reservoir capacitor sits across it', unit: 'Ohms (20 kΩ)' },
        { symbol: 'V_{\\text{node}}', meaning: 'Voltage the ADC actually sees at A0 — always one sixth of the input', unit: 'Volts (0–5 V for 0–30 V in)' },
      ],
      workedSubstitution:
        'For the worked example\'s 12 V battery: V_node = 12 × 20/(100 + 20) = 12 × 20/120 = 12/6 = 2.000 V — the exact row of the computed table. Range check at the top of the scale: 30 × 1/6 = 5.000 V, exactly the ADC\'s full scale, which is why 30 V is the meter\'s maximum and not one volt more.',
      result: '12 V in → 2.000 V at A0; 30 V in → 5.000 V (full scale, the design limit)',
    },
    {
      id: 'eq-ard16-readback-chain',
      name: 'The Full Readback Chain: Node → Counts → Displayed Volts',
      latex: '\\text{counts} = \\left\\lfloor V_{\\text{node}} \\times \\frac{1024}{5} \\right\\rfloor, \\qquad V_{\\text{display}} = \\text{counts} \\times \\frac{5}{1023} \\times 6',
      plain: 'Counts = floor(node × 1024/5), clamped to 1023; display = counts × (5/1023) × 6 — one count ≈ 29.3 mV at the input',
      variables: [
        { symbol: '\\text{counts}', meaning: 'The ADC\'s 10-bit result for the node voltage (0–1023)', unit: 'Counts (409 for a 12 V input)' },
        { symbol: 'V_{\\text{display}}', meaning: 'The reconstructed input voltage the LCD shows, assuming Vref = exactly 5.00 V', unit: 'Volts (11.99 V shown for 12 V in)' },
        { symbol: '\\Delta V_{\\text{count}}', meaning: 'One display step: 5/1023 × 6 ≈ 0.0293 V — the finest change the meter can show at the input', unit: 'Volts (≈ 29.3 mV)' },
      ],
      workedSubstitution:
        '12 V battery, carried through: node = 2.000 V. Counts = floor(2.000 × 1024/5) = floor(409.6) = 409. Display = 409 × (5/1023) × 6 = 409 × 0.02933 ≈ 11.99 V. The missing 0.01 V is quantisation — the floor threw away 0.6 of a count, and one whole count is worth ≈ 29.3 mV at the input. The same chain on the computed table gives 24 V → node 4.000 V → 819 counts → 24.02 V, and 30 V → 5.000 V → 1023 (clamped) → 30.00 V.',
      result: '12 V → 409 counts → 11.99 V displayed; all table rows within ±0.02 V from quantisation alone',
    },
  ],
  derivationSteps: [
    'Design the range first: the ADC accepts 0–5 V and the meter must accept 0–30 V, so the divider ratio must be 30/5 = 6 — the node must be exactly one sixth of the input.',
    'Pick resistors for that ratio with a sane current: R2/(R1 + R2) = 1/6 with R1 = 100 kΩ and R2 = 20 kΩ gives 20/120 = 1/6 exactly, and the divider draws only 0.250 mA at 30 V (R1 dissipating 6.25 mW).',
    'Convert node to counts with the ADC transfer from Lesson 8: counts = floor(V_node × 1024/5), clamped at 1023 — and notice the top of the range lands exactly there: 30 V → 5.000 V → 1023 counts.',
    'Invert the chain for the display: multiply counts by (5/1023) to recover the node voltage, then by the divider ratio 6 to recover the input — and compute the step size, 5/1023 × 6 ≈ 29.3 mV, so the display\'s resolution is known, not assumed.',
    'Check the source-resistance problem the divider creates: at A0 the ADC is fed by R1 ‖ R2 = 100 kΩ ‖ 20 kΩ = 16.7 kΩ, above the 10 kΩ guidance — so add the 100 nF reservoir capacitor at the node as part of the design, feeding the ADC\'s sampling instant from stored charge.',
    'Verify the whole chain against the computed table (0→0.00, 5→4.99, 10→10.00, 12→11.99, 24→24.02, 30→30.00) and state the remaining honesty limit: every figure assumes Vref = exactly 5.00 V, so the real meter is checked against a multimeter.',
  ],
  assumptions: [
    'The measured source is DC, within 0–30 V, connected with the stated polarity, and shares its negative side with the Uno\'s GND. AC, mains and negative voltages are outside this design entirely.',
    'Divider resistors are the nominal 100 kΩ and 20 kΩ, the ADC reference is the 5 V rail, and the sketch\'s 5.0 constant stands for Vref = exactly 5.00 V — the Vref honesty note in the theory covers what happens when the real rail differs slightly.',
    'Voltages, counts and displayed values are COMPUTED (divider arithmetic + the ADC transfer, cross-checked with the app solver) and the sketch is compile-verified — the meter is not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'A 12 V battery (a safe, low-voltage DC source, inside this meter\'s range) is connected to the voltmeter: + to the 100 kΩ resistor, − to the shared GND. (a) What voltage appears at the A0 node? (b) What count does the ADC return? (c) What does the LCD display, and why is it not exactly 12.00? (d) The same meter then measures a 24 V DC supply — predict the node, counts and display from the computed table. (e) What is the smallest input change this meter can possibly show?',
    givenValues: {
      'Divider': 'R1 = 100 kΩ top, R2 = 20 kΩ bottom, ratio exactly 6, 100 nF across R2',
      'ADC transfer': 'Counts = floor(node × 1024/5), clamp 1023; display = counts × (5/1023) × 6',
      'Computed table': '12 V → node 2.000 V → 409 counts → 11.99 V; 24 V → 4.000 V → 819 → 24.02 V',
    },
    stepByStepSolution: [
      'Step 1 (a): V_node = 12 × 20/(100 + 20) = 12/6 = 2.000 V. The pin sees a safe, in-range voltage; the other 10 V drops across the 100 kΩ resistor.',
      'Step 2 (b): counts = floor(2.000 × 1024/5) = floor(409.6) = 409. The floor matters: the ADC reports whole counts only, and 0.6 of a count is discarded here.',
      'Step 3 (c): display = 409 × (5/1023) × 6 ≈ 11.99 V. It is not 12.00 because quantisation is real: one count is worth ≈ 29.3 mV at the input, so the display can only land on multiples of that step near the truth — 11.99 is within 0.01 V, inside the table\'s ±0.02 V quantisation band.',
      'Step 4 (d): 24 V → node 24/6 = 4.000 V → counts = floor(4.000 × 1024/5) = floor(819.2) = 819 → display = 819 × (5/1023) × 6 ≈ 24.02 V. Same chain, same size of quantisation step, this time rounding the other way.',
      'Step 5 (e): One count: 5/1023 × 6 ≈ 0.0293 V ≈ 29.3 mV. A 10 mV change at the input cannot move the count, so it cannot move the display — the two decimals on the LCD are the step size made visible, not a promise of 10 mV accuracy (and the Vref assumption limits real accuracy further — verify against a multimeter).',
    ],
    finalAnswer: '12 V battery → node 2.000 V → 409 counts → 11.99 V displayed (quantisation, within ±0.02 V); 24 V → 4.000 V → 819 → 24.02 V; smallest showable change ≈ 29.3 mV',
  },
  circuitDiagram: {
    title: 'Voltmeter Wiring: 100 kΩ / 20 kΩ Divider into A0 with 100 nF, I2C LCD on A4/A5',
    circuitId: 'ard-l16-voltmeter-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  Measured + ----[ 100 kohm ]----+--------- A0
                                  |
                     +------------+------------+
                     |                         |
                  100 nF                    20 kohm
                     |                         |
  Measured - --------+------------+------------+---- GND (shared with Uno)

  LCD backpack: VCC -> 5 V, GND -> GND, SDA -> A4, SCL -> A5
  Address 0x27 typical - scan if yours differs.
  Divider ratio exactly 6: 0-30 V in becomes 0-5 V at A0.
  DC ONLY. NEVER mains. NEVER above 30 V. Mind the polarity.`,
    schematicNodes: ['100 kΩ top resistor (measured + to node)', 'A0 node — one sixth of the input', '20 kΩ bottom resistor (node to GND)', '100 nF reservoir capacitor across the 20 kΩ', 'LCD backpack on A4 (SDA) / A5 (SCL), address 0x27 typical'],
    diagramExplanation: {
      whatItRepresents: 'A range-extended ADC input plus a two-wire display: the divider scales the measured DC voltage into the ADC\'s world, the capacitor defends the sampling instant, and the I2C backpack carries the result to the LCD.',
      keyParts: ['100 kΩ / 20 kΩ divider (ratio exactly 6)', '100 nF reservoir capacitor at the A0 node', 'Shared GND between the measured source and the Uno', 'PCF8574 LCD backpack on A4/A5 at 0x27 (typical)'],
      signalRelationships: 'The measured voltage sets the node (Vin/6); the ADC turns the node into counts; the sketch multiplies counts back by (5/1023) × 6; the LCD shows the reconstruction on its second row while the same value is reported on Serial.',
      whatToNotice: 'Two grounds meet here and both are essential: the measured − must share the Uno\'s GND, or the divider has no reference and A0 floats. And the capacitor sits across the BOTTOM resistor — at the node — because that is where the ADC drinks.',
      commonMistake: 'Swapping the divider resistors (20 kΩ on top, 100 kΩ at the bottom): the node then takes five sixths of the input — 25 V at a 30 V input — far beyond what the A0 pin can survive. Resistor order in a divider is the design; check it before power, every time.',
    },
  },
  visuals: [
    {
      id: 'ard-l16-v1',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Voltmeter wiring: divider, reservoir capacitor and I2C LCD',
      caption:
        'Measured + feeds the 100 kΩ top resistor; the A0 node (one sixth of the input) is held by the 20 kΩ leg with the 100 nF reservoir capacitor across it; measured − shares the Uno\'s GND. The LCD backpack takes 5 V and GND with SDA on A4 and SCL on A5, its address labelled 0x27 — typical, scan if yours differs. The safety line is part of the diagram: DC only, never mains, never above 30 V.',
      primary: true,
      diagramId: 'ard-d-voltmeter-lcd-wiring',
    },
    {
      id: 'ard-l16-v2',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'The signal chain: volts in, counts, volts displayed',
      caption:
        'The computed transfer table drawn as a flow: 0 V → 0 counts → 0.00; 5 → 170 → 4.99; 10 → 341 → 10.00; 12 → 409 → 11.99; 24 → 819 → 24.02; 30 → 1023 → 30.00. Every row sits within ±0.02 V of the truth from quantisation alone, and one step of the chain — one count — is ≈ 29.3 mV at the input.',
      diagramId: 'ard-p-voltmeter-signal-chain',
    },
    {
      id: 'ard-l16-v3',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The LCD, shown from the side this lesson solders to',
      caption:
        'The BACK of a 16×2 LCD module (MELT MT-16S2H): the dark controller blobs and the 16-pin row along the bottom edge, which is exactly where an I2C backpack solders on to give the display its two-wire interface. It is shown from the back on purpose — the backpack, its PCF8574 expander, contrast pot and backlight jumper all live on this side, while the characters appear on the other.',
      photo: {
        src: '/photos/ard-l16-lcd.jpg',
        alt: 'The back of a 16 by 2 LCD module showing its controller blobs and the 16-pin row along the bottom edge where an I2C backpack solders on',
        fileName: 'MELT 16x2 LCD alphanumeric display 07(DXO).jpg',
        credit: 'Retired electrician',
        license: 'CC0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:MELT_16x2_LCD_alphanumeric_display_07(DXO).jpg',
      },
    },
  ],
  practicalInterpretation: [
    'Division is the universal range extender: multimeters, oscilloscope probes (a ×10 probe is a divider) and battery monitors on real products all scale a big voltage into an ADC\'s small world exactly this way — choose the ratio for the range, then design the resistances for the current and the ADC\'s needs.',
    'Source resistance is a budget, not a detail: any high-resistance source (this divider, a large-value sensor divider) meets an ADC that drinks in gulps. The reservoir-capacitor fix — a local charge store at the node — recurs across analogue design, and knowing WHY it works (sampling charge, not "smoothing") is what lets you size it instead of copying it.',
    'Two pins for a display is the I2C bargain: the PCF8574 turns SDA/SCL into eight parallel lines on the backpack, so A0 stays free for measuring and only A4/A5 are spent. The price is an address to get right — and a scanner sketch in your toolkit for the day it is not 0x27.',
    'An instrument is a claim plus its limits: this one claims ±0.02 V from quantisation on the computed table, a 29.3 mV step size, and an assumed 5.00 V reference that real USB power only approximates. Stating all three — and verifying against a multimeter — is the difference between a voltmeter and a random-number display with decimals.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE Serial Monitor at 9600 baud + the I2C LCD (a multimeter for the final honesty check)',
    steps: [
      'SAFETY GATE, before any wire moves: the source must be DC, between 0 V and 30 V, with + to the 100 kΩ resistor and − to the shared GND. Never mains, never AC, never above 30 V, never reversed — if a source fails any of these checks, it does not get measured with this meter.',
      'Wire the divider and capacitor per the diagram, then the LCD backpack (VCC 5 V, GND, SDA A4, SCL A5). Upload the sketch: the LCD should light and show "DC Voltmeter" on its top row.',
      'Connect a known low-voltage DC source — for example a 12 V battery — and compare: COMPUTED expectation for 12 V in is 11.99 V displayed (node 2.000 V, 409 counts), with the same value printed on Serial every 500 ms.',
      'Work through other safe known voltages you have (for example 5 V and 10 V from a bench supply): COMPUTED expectations 4.99 V and 10.00 V displayed — the quantisation pattern of the computed table, never exact to the last digit by design.',
      'Finish with the honesty check: measure the same source with a multimeter. If the LCD disagrees by more than a few counts\' worth (≈ 29.3 mV each), the likely cause is the sketch\'s assumption Vref = exactly 5.00 V against your USB port\'s real rail — note the offset as this meter\'s character.',
      'If the LCD stays blank, do not rewire the divider: go to the troubleshooting matrix — address first (0x27 typical, A-variant boards 0x3F), then contrast, then A4/A5.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): 0 V → 0.00; 5 V → 4.99; 10 V → 10.00; 12 V → 11.99 (409 counts); 24 V → 24.02 (819 counts); 30 V → 30.00 (1023 counts) — every row within ±0.02 V from quantisation alone, one display step ≈ 29.3 mV, divider drawing 0.250 mA at 30 V.',
    safetyPrecautions: [
      'DC ONLY — never connect this divider to mains or any AC source, at any voltage, ever. The 30 V maximum is a design limit, not a challenge: above it the node would pass 5 V and endanger the A0 pin.',
      'Mind the polarity and the shared ground: measured + goes only to the 100 kΩ resistor, measured − only to GND. A negative input drives the node below ground, outside the pin\'s safe range.',
      'Check the divider order before power (100 kΩ on top, 20 kΩ at the bottom): swapped, the node would take five sixths of the input and a 30 V source would put 25 V on A0.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) for the divider/ADC half, plus the physical kit for the I2C display',
    steps: [
      'Be honest about the tool first: the simulator rehearses the measuring half of this project — divider, node capacitor and ADC — while the I2C backpack LCD is rehearsed on the physical kit, where the real backpack, its address and its contrast pot are.',
      'In Tinkercad, build the input side exactly as the diagram: a DC source, 100 kΩ to the A0 node, 20 kΩ and 100 nF from the node to GND, source − to GND.',
      'Drive the input with the computed table\'s voltages (5, 10, 12, 24 V) using a simple reporter sketch (analogRead, then counts × (5/1023) × 6 on Serial) and check each result against the signal-chain diagram: 4.99, 10.00, 11.99, 24.02.',
      'In the simulator only, remove the 100 nF capacitor and watch the readings on the higher voltages sag or wobble — the sampling-starvation the capacitor was designed to prevent — then restore it.',
      'On the physical kit, run the full sketch and practise the display drills: the "DC Voltmeter" banner, the 500 ms refresh, and the scanner-sketch check if the backpack\'s address is not 0x27.',
    ],
    expectedResult:
      'The divider/ADC rehearsal reproduces the computed table within its ±0.02 V quantisation band, the no-capacitor experiment shows why the reservoir capacitor belongs in the design, and on the physical kit the LCD shows the same value the Serial Monitor reports.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli 1.6.0 (Arduino AVR core 1.8.8, FQBN arduino:avr:uno; LiquidCrystal I2C 1.1.2) — S20_Voltmeter uses 6140 B flash (19%) and 480 B globals (23%); the transfer table was computed from the divider arithmetic and the ADC transfer and cross-checked with the app MNA solver. No circuit simulator was executed and the meter is not bench-tested; the simulation steps above are instructions for the learner\'s own run.',
  },
  commonMisconceptions: [
    {
      misconception: 'The Arduino measures 30 V because the sketch multiplies by 6 — the divider is just for tidiness.',
      scientificReality:
        'The multiplication is only arithmetic on a number the ADC already survived reading. The pin itself must never see more than its 5 V world: the hardware divider is what scales 30 V down to a safe 5.000 V at A0. Software cannot un-damage a pin — remove the divider and the first 30 V measurement is also the last.',
    },
    {
      misconception: 'The 100 nF capacitor is optional smoothing — the meter works the same without it.',
      scientificReality:
        'Its job is not smoothing the measured voltage (a DC input has nothing to smooth) but feeding the ADC\'s sampling instant. The divider presents 16.7 kΩ of source resistance — above the 10 kΩ guidance — so without the reservoir the sampling capacitor charges incompletely and readings land low and unstable. It is part of the design calculation, not decoration.',
    },
    {
      misconception: 'Two decimal places on the LCD mean the meter is accurate to 0.01 V.',
      scientificReality:
        'The decimals show the step size, not the accuracy: one count is ≈ 29.3 mV at the input, so the last digit can only move in ~0.03 V jumps, and on top of quantisation the sketch assumes Vref is exactly 5.00 V while real USB power varies slightly. Honest spec: within ±0.02 V from quantisation on the computed table, and verified against a multimeter for the rest.',
    },
    {
      misconception: 'The LCD\'s I2C address is 0x27 — it says so in the sketch, so a dark display must be broken.',
      scientificReality:
        '0x27 is only the typical address: the PCF8574\'s three address pins give 0x20–0x27, and PCF8574A-variant backpacks live at 0x38–0x3F (commonly 0x3F). A dark display is usually a healthy display at a different address — run an I2C scanner sketch, read the address it finds, and put that in the constructor.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The LCD backlight is on but no characters appear, or the display is completely dark',
      probableCause: 'The backpack\'s I2C address is not 0x27 (A-variant boards are commonly 0x3F), the contrast pot on the backpack needs adjusting, or SDA/SCL are swapped',
      diagnosticCheck: 'Upload an I2C scanner sketch and read the address it reports — that is the truth, not the label. Check SDA goes to A4 and SCL to A5, and turn the backpack\'s contrast pot slowly while watching for characters.',
      remedy: 'Put the scanned address in LiquidCrystal_I2C lcd(0x27, 16, 2), set the contrast until the text is crisp, and confirm lcd.init() and lcd.backlight() are both in setup().',
    },
    {
      symptom: 'The display always reads 0.00 V whatever DC source is connected',
      probableCause: 'The measured source\'s negative side is not sharing the Uno\'s GND, so the divider has no reference; or the input is landed on the wrong side of the divider',
      diagnosticCheck: 'Trace the loop with your finger: measured + → 100 kΩ → A0 node → 20 kΩ → GND, and measured − → that same GND. One unbroken loop, one shared ground.',
      remedy: 'Connect measured − to the Uno\'s GND rail and the + through the 100 kΩ resistor; the node must sit between the two resistors, with A0 tapped there.',
    },
    {
      symptom: 'Readings sit noticeably low or jump around, worse at higher voltages',
      probableCause: 'The 100 nF reservoir capacitor is missing or landed in the wrong place, so the divider\'s 16.7 kΩ source resistance starves the ADC\'s sampling instant',
      diagnosticCheck: 'Find the capacitor: it must connect from the A0 node directly to GND, across the 20 kΩ resistor — not in series with anything, not across the 100 kΩ.',
      remedy: 'Fit the 100 nF capacitor across the 20 kΩ leg at the node. The divider ratio does not change; the sampling instant now draws from the reservoir instead of through 16.7 kΩ.',
    },
    {
      symptom: 'The display pegs at 30.00 V (counts 1023) for a modest input voltage',
      probableCause: 'The divider resistors are swapped — 20 kΩ on top, 100 kΩ at the bottom — so the node takes five sixths of the input and saturates the ADC (and a large input would endanger the pin)',
      diagnosticCheck: 'Power down FIRST. Read the resistor positions against the diagram: top must be 100 kΩ, bottom 20 kΩ. Check values by their bands or a multimeter, out of circuit if unsure.',
      remedy: 'Rebuild the divider in the correct order (100 kΩ top, 20 kΩ bottom, capacitor across the bottom leg), then re-test from a low voltage upward — 5 V first, expecting 4.99 displayed.',
    },
  ],
  hardwareApplication:
    'Divider-front-end voltmeters are built into battery monitors, solar charge controllers, automotive gauges and bench supplies everywhere — anywhere a controller must supervise a voltage larger than itself. This build is that instrument in honest miniature: a designed ratio, a defended sampling node, a two-wire display, a stated step size, and a reference assumption you verify against a multimeter before trusting it.',
  practiceQuestions: [
    {
      id: 'q-ard-16-1',
      question: 'A 12 V battery is connected to the voltmeter (+ to the 100 kΩ, − to the shared GND). What are the node voltage, the ADC count and the displayed voltage?',
      options: [
        'Node 12.000 V, counts 1023, display 30.00 V — the pin takes the full voltage.',
        'Node 2.000 V, counts 409, display 11.99 V.',
        'Node 2.000 V, counts 410, display exactly 12.00 V.',
        'Node 0.400 V, counts 82, display 2.40 V — the divider divides twice.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Node = 12 × 20/(100 + 20) = 2.000 V. Counts = floor(2.000 × 1024/5) = floor(409.6) = 409. Display = 409 × (5/1023) × 6 ≈ 11.99 V — not exactly 12.00, because the floor discarded 0.6 of a count and one count is worth ≈ 29.3 mV at the input. That is the computed table\'s own row.',
      hint: 'Divide by 6 first, then run the ADC chain — and remember the count is floored, not rounded.',
    },
    {
      id: 'q-ard-16-2',
      question: 'Why is the 100 nF capacitor across the 20 kΩ resistor a designed part of this meter, not an optional extra?',
      options: [
        'It increases the divider ratio so the range reaches 30 V.',
        'It smooths the AC ripple on the measured supply.',
        'The divider\'s source resistance at A0 is 100 kΩ ‖ 20 kΩ = 16.7 kΩ — above the ADC\'s 10 kΩ guidance — so the capacitor acts as a charge reservoir that feeds the ADC\'s sampling instant.',
        'It protects the A0 pin if 30 V is exceeded.',
      ],
      correctOptionIndex: 2,
      explanation:
        'The ADC charges a small internal sampling capacitor through whatever resistance feeds the pin. Fed through 16.7 kΩ (the divider\'s parallel combination), that charge arrives too slowly and readings sag. The 100 nF at the node stores far more charge than one sample needs, so the sample is filled from the reservoir and the divider refills it between conversions. It changes neither the ratio nor the protection — only the honesty of each sample.',
      hint: 'Ask what resistance the ADC "sees" looking back into the divider — and compare it with 10 kΩ.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the voltmeter like an engineer handing over an instrument: state the safety limits before anything else; carry 12 V and 24 V through the full chain (node, counts, display) and explain the small errors; defend the 100 nF capacitor from the source-resistance calculation; and close with the meter\'s honesty limits — step size, quantisation band, and the Vref assumption with its multimeter check.',
    rubricCriteria: [
      'States the safety envelope unprompted: DC only, never mains, never above 30 V, never negative, correct polarity, shared ground — and checks divider order (100 kΩ top, 20 kΩ bottom) before power.',
      'Computes the chain both ways: 12 V → node 2.000 V → 409 counts → 11.99 V displayed, and 24 V → 4.000 V → 819 → 24.02 V, attributing the ±0.02 V differences to quantisation (one count ≈ 29.3 mV).',
      'Derives the source resistance 100 kΩ ‖ 20 kΩ = 16.7 kΩ, compares it with the 10 kΩ ADC guidance, and explains the 100 nF reservoir capacitor as the designed fix for the sampling instant.',
      'Handles the display like a professional: SDA A4 / SCL A5, constructor LiquidCrystal_I2C lcd(0x27, 16, 2) with 0x27 labelled typical (PCF8574 0x20–0x27, A-variant 0x38–0x3F, scanner finds the truth) — and states that the sketch assumes Vref = exactly 5.00 V, so the finished meter is verified against a multimeter.',
    ],
  },
  sources: [
    {
      id: 'src-ard16-pcf8574-datasheet',
      type: 'DATASHEET',
      title: 'PCF8574/PCF8574A datasheet Rev. 5 (NXP) — remote 8-bit I/O expander for I2C, 100 kHz bus, address ranges 0x20–0x27 (PCF8574) and 0x38–0x3F (PCF8574A)',
      referenceOrUrl: 'https://www.nxp.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard16-liquidcrystal-i2c',
      type: 'WEB',
      title: 'LiquidCrystal I2C library (Frank de Brabander / Marco Schwartz) — LiquidCrystal_I2C lcd(0x27, 16, 2), lcd.init(), lcd.backlight(); version 1.1.2 used by the sketch',
      referenceOrUrl: 'https://github.com/marcoschwartz/LiquidCrystal_I2C',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard16-atmega328p-adc',
      type: 'DATASHEET',
      title: 'ATmega328P datasheet (Microchip) — ADC chapter: 10-bit conversion, input channel sampling and source-resistance guidance behind the reservoir-capacitor design',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-analog-input-adc', 'ard-ldr-night-light'],
  punjabiSummary:
    'Digital Voltmeter: SAFETY ਪਹਿਲਾਂ — ਇਹ meter ਸਿਰਫ਼ DC voltage ਮਾਪਦਾ ਹੈ, ਕਦੇ mains ਨਹੀਂ, ਕਦੇ 30 V ਤੋਂ ਵੱਧ ਨਹੀਂ, ਅਤੇ polarity ਦਾ ਧਿਆਨ ਰੱਖੋ। 100 kΩ ਅਤੇ 20 kΩ ਦਾ voltage divider input ਨੂੰ 6 ਨਾਲ divide ਕਰਦਾ ਹੈ, ਇਸ ਲਈ 0–30 V ਦੀ range A0 ’ਤੇ 0–5 V ਬਣ ਜਾਂਦੀ ਹੈ: 12 V battery → node ’ਤੇ 2.000 V → 409 counts → LCD ’ਤੇ 11.99 V। Node ’ਤੇ ਲੱਗਾ 100 nF capacitor decoration ਨਹੀਂ ਹੈ — divider ਦਾ source resistance 16.7 kΩ ਹੈ, ਇਸ ਲਈ capacitor ADC ਦੇ sampling instant ਲਈ charge reservoir ਦਾ ਕੰਮ ਕਰਦਾ ਹੈ। LCD ਇੱਕ I2C backpack (address ਆਮ ਤੌਰ ’ਤੇ 0x27) ਨਾਲ A4/A5 ’ਤੇ ਚੱਲਦਾ ਹੈ, ਅਤੇ sketch Vref ਨੂੰ ਠੀਕ 5.00 V ਮੰਨਦਾ ਹੈ, ਇਸ ਲਈ ਅਸਲੀ meter ਨੂੰ multimeter ਨਾਲ verify ਕਰਨਾ ਜ਼ਰੂਰੀ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l16-ex1',
      title: 'I2C LCD digital voltmeter: 0–30 V DC via a ÷6 divider',
      code: `// Digital voltmeter: a 100 kohm / 20 kohm divider feeds A0, an I2C
// LCD shows the result. The divider divides by 6, so the 0-5 V ADC
// range becomes a 0-30 V meter. A 100 nF capacitor across the 20 kohm
// resistor (at the A0 node) steadies the ADC reading.
// Wiring: measured + -> 100 kohm -> A0 node -> 20 kohm -> GND;
// measured - -> GND (shared with the Uno). LCD backpack: SDA to A4,
// SCL to A5, VCC to 5 V, GND to GND. DC ONLY - never mains.

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);  // backpack address 0x27 (typical)
const int voltPin = A0;
const float dividerRatio = 6.0;      // (100k + 20k) / 20k

void setup() {
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("DC Voltmeter");
}

void loop() {
  int counts = analogRead(voltPin);
  float pinVolts = counts * (5.0 / 1023.0);
  float inputVolts = pinVolts * dividerRatio;

  lcd.setCursor(0, 1);
  lcd.print(inputVolts, 2);
  lcd.print(" V   ");

  Serial.print("Measured: ");
  Serial.print(inputVolts, 2);
  Serial.println(" V");

  delay(500);
}
`,
      explanation:
        'The divider does the range work in hardware (100 kΩ / 20 kΩ, ratio 6, with the 100 nF reservoir capacitor at the A0 node); the sketch reads counts, converts them back with counts × (5.0/1023.0) × 6.0, and shows the result on the I2C LCD and on Serial every 500 ms. It needs the LiquidCrystal I2C library (1.1.2, via the Library Manager). Compiled with arduino-cli for arduino:avr:uno (flash 6140 B, 19%; globals 480 B, 23%); the transfer table is simulation/computation-checked, NOT bench-tested. DC only — never mains, never above 30 V.',
      lineNotes: [
        { line: '#include <LiquidCrystal_I2C.h>', note: 'A library is required: install "LiquidCrystal I2C" (the Frank de Brabander / Marco Schwartz library, 1.1.2) from the IDE\'s Library Manager. Wire.h above it is the Arduino I2C library the backpack talks over.' },
        { line: 'LiquidCrystal_I2C lcd(0x27, 16, 2);  // backpack address 0x27 (typical)', note: 'The constructor takes the I2C address and the display size (16 columns, 2 rows). 0x27 is the TYPICAL backpack address — PCF8574 parts span 0x20–0x27 and A-variant boards 0x38–0x3F, so if the display stays dark, scan for the real address and change this one number.' },
        { line: 'const float dividerRatio = 6.0;      // (100k + 20k) / 20k', note: 'The hardware\'s scaling, stated once as data: (100 kΩ + 20 kΩ)/20 kΩ = 6. If the divider resistors ever change, this constant — and only this constant — changes with them.' },
        { line: 'int counts = analogRead(voltPin);', note: 'One ADC conversion of the node on A0: for a 12 V input this returns 409 (node 2.000 V). The 100 nF reservoir capacitor at the node is what lets this sample charge honestly through the divider\'s 16.7 kΩ source resistance.' },
        { line: 'float pinVolts = counts * (5.0 / 1023.0);', note: 'Counts back to node volts, assuming Vref is exactly 5.00 V — the sketch\'s stated assumption. Real USB 5 V varies slightly, which is why the finished meter is verified against a multimeter.' },
        { line: 'float inputVolts = pinVolts * dividerRatio;', note: 'Undo the divider: node volts × 6 = the measured input. For 409 counts this gives ≈ 11.99 V — the 0.01 V shortfall against a true 12 V is quantisation (one count ≈ 29.3 mV), not a bug.' },
        { line: 'lcd.print(inputVolts, 2);', note: 'Print with two decimals on the LCD\'s second row (the first row holds the "DC Voltmeter" banner from setup()). The trailing spaces in the next print clear stale digits when the value shrinks.' },
        { line: 'delay(500);', note: 'Refresh twice a second: fast enough to feel live, slow enough that the display is readable and the divider\'s reservoir capacitor is always refilled between samples.' },
      ],
    },
  ],
};
