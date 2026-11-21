import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 8 — Analog Input: analogRead & the ADC.
 * Figures ONLY from the build brief: 10-bit ADC, ADC = Vin × 1024 / Vref,
 * LSB = 4.88 mV, 1023 = Vref − 1 LSB; wiper 0/25/50/75/100 % →
 * 0/1.25/2.50/3.75/5.00 V → counts 0/256/512/768/1023; pot current
 * 0.500 mA at any position; reading 512 ⇔ Vin ∈ [2.5000, 2.5049) V;
 * wiper source resistance peaks at 2.5 kΩ; RAIN = 100 MΩ, loading error
 * 0.06 mV at midpoint; conversion ≈ 104 µs (prescaler 128 → 125 kHz,
 * 13 cycles); map(512) = 550 ms, map ends 100/1000 ms, map does NOT
 * constrain. Expected results are COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_8_ANALOG_INPUT_ADC: ArduinoLesson = {
  id: 'ard-analog-input-adc',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Analog Input: analogRead & the ADC',
  shortDescription:
    'Search \'arduino analogread\' or \'arduino potentiometer\' and you get a bare number, 0 to 1023, with no idea what it means. Open the box: a potentiometer wired as a voltage divider feeds A0, the Uno\'s 10-bit ADC converts the wiper voltage with ADC = Vin × 1024 / Vref (one step = 4.88 mV, one conversion ≈ 104 µs), and map() turns counts into a 100–1000 ms blink interval — 512 counts → 2.50 V → 550 ms.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Wire a potentiometer across 5 V and GND with its wiper to A0, and explain it as a voltage divider whose wiper voltage is 5 V × (fraction turned): 0/25/50/75/100 % → 0/1.25/2.50/3.75/5.00 V, drawing 0.500 mA at any position.',
    'Use the ADC transfer ADC = Vin × 1024 / Vref in both directions: wiper positions to counts (0/256/512/768/1023) and a count back to its voltage band (512 ⇔ 2.5000–2.5049 V, one LSB = 4.88 mV).',
    'Use analogRead and map() to control behaviour — blink interval 100–1000 ms with map(512) = 550 ms — stating that map() does linear integer maths and does NOT constrain out-of-range inputs.',
    'Judge whether a source suits the ADC: the wiper\'s source resistance peaks at 2.5 kΩ at midpoint (inside the ≤ 10 kΩ guidance), the loading error against the ADC\'s 100 MΩ input resistance is a negligible 0.06 mV there, and one conversion takes ≈ 104 µs.',
  ],
  prerequisites: ['ard-sketch-anatomy', 'lesson-voltage-dividers'],
  whyItMatters:
    'Almost every sensor a microcontroller ever meets — light, temperature, position, pressure, sound — speaks in voltage, not in HIGH and LOW. The ADC is the only bridge between that analog world and your code, and analogRead is how every \'arduino potentiometer\', joystick, and sensor tutorial actually works underneath. Understanding the bridge properly — what a count means, how wide one step is, how long a conversion takes, and what kind of source the ADC can honestly measure — is the difference between copying sensor sketches and designing with sensors.',
  intuitionAnalogy:
    'The potentiometer is a sliding tap on a 5-metre waterfall: clip the tap at the bottom and you collect 0 V, at the top 5 V, halfway exactly 2.50 V — every height in between is available, smoothly. The ADC is a measuring jug with 1024 lines etched on it. You pour the wiper voltage in and read off which line it reaches: line 512 for half full. But a jug with etched lines can never tell you more precisely than the nearest line — the gap between lines, 4.88 mV, is the finest thing it can say, and any voltage between two lines gets reported as the lower line. Counts are not volts; they are line numbers on the jug.',
  microscopicPhysics:
    'The potentiometer is one continuous resistive track with a sliding metal wiper touching it. The track sits across 5 V and GND, so current — a steady 0.500 mA, set by the whole track — flows through it end to end, and the voltage falls evenly along its length. The wiper picks off the voltage at the point it touches: that is the voltage divider from the earlier lesson, with the split point made movable. Inside the ATmega328P, the ADC first connects the chosen pin to a tiny internal sample capacitor and lets it charge to the pin\'s voltage — easy here, because the ADC\'s analog input resistance is 100 MΩ and the wiper\'s source resistance peaks at just 2.5 kΩ, so the measured voltage sags by a computed 0.06 mV, nothing. Then a successive-approximation circuit plays twenty-questions against the reference: is the voltage above half of Vref? Above a quarter or three-quarters? Ten questions — ten bits — narrow it to one of 1024 codes in 13 ADC clock cycles. The Arduino core runs that clock at 125 kHz (the 16 MHz system clock divided by the prescaler of 128), so one conversion takes 13 × 8 µs ≈ 104 µs.',
  formalDefinition:
    'An analog-to-digital converter (ADC) samples a continuous voltage and reports the nearest of a fixed set of codes. The Uno\'s ATmega328P ADC is 10-bit: 1024 codes numbered 0–1023, following the datasheet transfer ADC = Vin × 1024 / Vref with Vref = 5 V by default. One least significant bit (LSB) is Vref / 1024 = 4.88 mV; code 1023 represents Vref − 1 LSB and above, and every code stands for a 1-LSB-wide band of voltages, not a single exact voltage. analogRead(pin) performs one conversion (≈ 104 µs at the core\'s 125 kHz ADC clock) and returns the code.',
  coreTheory:
    'A divider you can turn, a converter that counts, and a function that rescales. THE WIRING (see the divider diagram): the potentiometer\'s two outer legs go to 5 V and GND; the middle leg — the wiper — goes to A0. You built this exact circuit in the voltage-divider lesson; the only new idea is that the division ratio is now set by a knob instead of by two fixed resistors. The whole track draws 0.500 mA from the supply no matter where the knob sits — position changes the split, never the total. (1) THE CONVERSION TABLE. Wiper voltage is 5 V × fraction turned, and the count is that voltage run through ADC = Vin × 1024 / Vref: 0 % → 0 V → 0; 25 % → 1.25 V → 256; 50 % → 2.50 V → 512; 75 % → 3.75 V → 768; 100 % → 5.00 V → 1023. Linger on the last row: full scale gives 1023, not 1024, because there are exactly 1024 codes and they are numbered from 0 — the datasheet puts it as "reading 1023 = Vref − 1 LSB", the top code covering everything from 4.995 V up to the rail. (2) RESOLUTION — THE STAIRCASE. The ADC staircase diagram draws the transfer as steps, because that is the truth of it: one LSB = 5000 mV / 1024 = 4.88 mV, so a reading is a band, not a point. Reading 512 certifies only that Vin lay in [2.5000, 2.5049) V — a 4.88 mV window. Two voltages 2 mV apart usually return the same count, and no code can ever express them differently; that quantisation floor is the price of 10 bits, and knowing it stops you from writing code that pretends to millivolt precision. Speed is the other half of the spec: at the core\'s 125 kHz ADC clock, a normal conversion takes 13 cycles ≈ 104 µs — fast enough for knobs and light sensors, a real budget item only when you sample thousands of times per second. (3) USING COUNTS — map() AND THRESHOLDS. Sketch S7 feeds the count to map(reading, 0, 1023, 100, 1000), which rescales linearly with integer maths: 0 → 100 ms, 1023 → 1000 ms, and the midpoint 512 → 550 ms (worked in the model below). Two honest warnings come with map(): it does NOT constrain — feed it 1200 and it happily returns more than 1000 — and its integer arithmetic truncates rather than rounds. Sketch S8 shows the other fundamental use: a threshold. reading >= 512 switches the LED, turning an analog signal into a digital decision at exactly half scale, 2.50 V. And the source audit closes the lesson: the wiper\'s Thévenin source resistance is the parallel of the two track halves, peaking at 2.5 kΩ at midpoint — comfortably inside the ≤ 10 kΩ source guidance for this ADC — which is why a potentiometer is the friendliest possible first analog source, and why high-resistance dividers (Lesson 11\'s LDR circuit) will deserve a second look.',
  mathematicalModel: [
    {
      id: 'eq-ard8-adc-transfer',
      name: 'ADC Transfer Function (Datasheet)',
      latex: '\\text{ADC} = \\frac{V_{in} \\times 1024}{V_{ref}} = \\frac{2.50 \\times 1024}{5} = 512',
      plain: 'Count = Vin × 1024 / Vref: 2.50 V → 512, 3.75 V → 768, 5.00 V → 1023 (top code, Vref − 1 LSB)',
      variables: [
        { symbol: 'V_{in}', meaning: 'Voltage at the analog pin (here, the potentiometer wiper)', unit: 'Volts (0–5 V)' },
        { symbol: 'V_{ref}', meaning: 'ADC reference voltage — the default is the 5 V supply', unit: 'Volts (5 V)' },
        { symbol: '\\text{ADC}', meaning: 'The returned count, one of 1024 codes', unit: 'Counts (0–1023)' },
      ],
      workedSubstitution:
        'Midpoint of the potentiometer: Vin = 2.50 V. ADC = 2.50 × 1024 / 5 = 2560 / 5 = 512 exactly. Three-quarter turn: 3.75 × 1024 / 5 = 768. Full turn: 5.00 × 1024 / 5 = 1024, which cannot exist — the codes stop at 1023, and the datasheet defines 1023 as Vref − 1 LSB and above, so the pin reports 1023. Inverting the transfer: one count (1 LSB) = 5 V / 1024 = 4.88 mV, so count 512 means Vin ∈ [512 × 4.88 mV, 513 × 4.88 mV) = [2.5000, 2.5049) V.',
      result: 'Wiper 50 % → 2.50 V → count 512; 1 LSB = 4.88 mV; count 512 ⇔ Vin ∈ [2.5000, 2.5049) V',
    },
    {
      id: 'eq-ard8-map-interval',
      name: 'map(): Counts to Blink Milliseconds',
      latex: '\\text{interval} = 100 + \\frac{\\text{reading} \\times (1000 - 100)}{1023} = 100 + \\frac{512 \\times 900}{1023} = 100 + 450 = 550\\ \\text{ms}',
      plain: 'map(512, 0, 1023, 100, 1000) = 550 ms; map ends: 0 → 100 ms, 1023 → 1000 ms; integer maths truncates, and map does not constrain',
      variables: [
        { symbol: '\\text{reading}', meaning: 'The analogRead count fed to map()', unit: 'Counts (0–1023)' },
        { symbol: '\\text{interval}', meaning: 'Blink half-period the sketch delays by, rescaled from the count', unit: 'Milliseconds (100–1000 ms)' },
      ],
      workedSubstitution:
        'map() rescales proportionally: the input range spans 1023 counts, the output range spans 900 ms, so each count is worth 900/1023 ms. At reading 512: 512 × 900 = 460,800; divided by 1023 gives 450.4, which integer maths truncates to 450; add the output minimum: 100 + 450 = 550 ms. The ends check out exactly: reading 0 → 100 ms, reading 1023 → 100 + 900 = 1000 ms. Feed map() an out-of-range 1200, though, and it returns ≈ 1156 ms without complaint — constraining is a separate function\'s job.',
      result: 'map(512) = 550 ms (full on+off blink cycle at midpoint = 1100 ms); ends 100 ms and 1000 ms',
    },
  ],
  derivationSteps: [
    'Size one step: the ADC divides the 0–5 V range into 1024 codes, so 1 LSB = 5000 mV / 1024 = 4.8828 ≈ 4.88 mV. This single number converts any count back into volts and sets the finest difference the ADC can ever report.',
    'Build the band for count 512: its lower edge is 512 × 4.88 mV = 2.5000 V and the next code starts at 513 × 4.88 mV = 2.5049 V — so "512" is the promise Vin ∈ [2.5000, 2.5049) V, nothing tighter.',
    'Derive the conversion time from the clock chain: system clock 16 MHz ÷ prescaler 128 = 125 kHz ADC clock; one cycle = 8 µs; a normal conversion takes 13 cycles (datasheet), so 13 × 8 µs = 104 µs per analogRead.',
    'Derive the wiper source resistance: at midpoint the wiper looks back into two 5 kΩ track halves in parallel (upper half to 5 V, lower half to GND): 5 kΩ ∥ 5 kΩ = 2.5 kΩ — the maximum over the whole travel, occurring exactly at the middle.',
    'Check the loading that resistance causes: the ADC input is 100 MΩ, so the divider formed by 2.5 kΩ and 100 MΩ sags the reading by a computed 0.06 mV at midpoint — about 1/80 of one LSB, honestly negligible, which is the quantitative reason potentiometers "just work" with this ADC.',
  ],
  assumptions: [
    'The reference is the default: Vref = the 5 V supply rail. If the rail sags, every count shifts with it — the transfer formula divides by whatever Vref actually is.',
    'The course kit potentiometer has a 10 kΩ track — the value consistent with the brief\'s computed figures (0.500 mA total draw at 5 V; wiper source resistance peaking at track/4 = 2.5 kΩ).',
    'Expected counts, voltages and timings are COMPUTED from the datasheet transfer function and the sketch logic, and behaviour is SIMULATED — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'The potentiometer is set exactly halfway and the S7 blink sketch is running. Answer the full chain on paper: (a) the wiper voltage at A0; (b) the count analogRead returns; (c) the blink interval map() produces, and the full on+off cycle time; (d) the exact voltage band that the count in (b) actually guarantees; (e) whether the ADC loads the wiper enough to matter at this position.',
    givenValues: {
      'Knob position': '50 % of travel',
      'Supply / Vref': '5 V',
      'ADC': '10-bit, ADC = Vin × 1024 / Vref, 1 LSB = 4.88 mV',
      'map() range': '0–1023 counts → 100–1000 ms',
      'Wiper source resistance at midpoint': '2.5 kΩ (peak)',
      'ADC input resistance RAIN': '100 MΩ',
    },
    stepByStepSolution: [
      'Step 1 (a): The wiper voltage is the divider fraction of the rail: 0.50 × 5 V = 2.50 V. (The track meanwhile draws its usual 0.500 mA, as it does at every position.)',
      'Step 2 (b): ADC = Vin × 1024 / Vref = 2.50 × 1024 / 5 = 512. Half travel, half voltage, half counts — the table\'s middle row.',
      'Step 3 (c): map(512) = 100 + (512 × 900)/1023 = 100 + 450 = 550 ms (integer maths truncates 450.4 to 450). The LED is on for 550 ms and off for 550 ms, so one full blink cycle is 1100 ms.',
      'Step 4 (d): Count 512 is a band, not a point: Vin ∈ [512 × 4.88 mV, 513 × 4.88 mV) = [2.5000, 2.5049) V. Any wiper voltage in that 4.88 mV window returns the same 512.',
      'Step 5 (e): At midpoint the wiper\'s source resistance peaks at 2.5 kΩ; against the ADC\'s 100 MΩ input resistance the computed loading error is 0.06 mV — roughly 1/80 of one LSB. It cannot change the count. Verdict: no loading concern for a potentiometer source.',
    ],
    finalAnswer: 'Wiper 2.50 V → count 512 → blink interval 550 ms (1100 ms full cycle); count 512 guarantees Vin ∈ [2.5000, 2.5049) V; loading error 0.06 mV at midpoint — negligible',
  },
  circuitDiagram: {
    title: 'Potentiometer Wiring: Divider Across 5 V/GND, Wiper to A0',
    circuitId: 'ard-l08-pot-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  5 V ---- potentiometer top leg
           [ 10k track - draws 0.500 mA at any position ]
  GND ---- potentiometer bottom leg
           wiper (middle leg) ---------- A0

  Wiper voltage = 5 V x fraction turned -> count = Vin x 1024 / 5
    0 % -> 0 V    -> 0        25 % -> 1.25 V -> 256
   50 % -> 2.50 V -> 512      75 % -> 3.75 V -> 768
  100 % -> 5.00 V -> 1023 (top code = Vref - 1 LSB and above)

  D9 ----[ 220 ohm ]---- LED anode   cathode ---- GND`,
    schematicNodes: ['Potentiometer track across 5 V and GND', 'Wiper node to A0', 'ADC input (RAIN = 100 MΩ)', 'LED branch on D9 with 220 Ω'],
    diagramExplanation: {
      whatItRepresents: 'The voltage divider with a movable split point: the potentiometer spans the rails, the wiper presents a position-dependent voltage to A0, and the ADC converts that voltage to a count. The LED branch on D9 displays what the sketches do with the count.',
      keyParts: ['Potentiometer outer legs to 5 V and GND', 'Wiper (middle leg) to A0', 'The ADC inside the ATmega328P', 'LED + 220 Ω branch on D9'],
      signalRelationships: 'Knob position → wiper voltage (0–5 V, linear in fraction turned) → count (0–1023 via ADC = Vin × 1024 / Vref) → sketch behaviour (blink interval via map(), or the threshold decision at 512). The track current, 0.500 mA, never changes with position.',
      whatToNotice: 'Only the middle leg carries information, and it carries a voltage, not a current — the ADC\'s 100 MΩ input takes essentially nothing from the wiper, which is why the divider equation from the earlier lesson still holds unloaded.',
      commonMistake: 'Wiring an outer leg to A0 and the wiper to a rail: the ADC then sees a fixed rail voltage (or a short waiting to happen at one end of travel) and the count never moves. A0 always goes to the middle leg.',
    },
  },
  visuals: [
    {
      id: 'ard-l08-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The potentiometer: three legs, one moving contact',
      caption:
        'A rotary potentiometer with its shaft, threaded bush and three solder terminals in a row. The two outer terminals are the ends of the resistive track; the middle one is the wiper — the sliding contact this lesson connects to A0. Everything analogRead reports starts at that middle leg.',
      photo: {
        src: '/photos/ard-l08-potentiometer.jpg',
        alt: 'A rotary potentiometer with its shaft, threaded bush and three solder terminals in a row',
        fileName: 'Electronic-Component-Potentiometer.jpg',
        credit: 'Evan-Amos',
        license: 'Public domain',
        licenseUrl: 'https://creativecommons.org/publicdomain/mark/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Electronic-Component-Potentiometer.jpg',
      },
    },
    {
      id: 'ard-l08-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Potentiometer divider wiring',
      caption:
        'The potentiometer spans 5 V and GND; the wiper feeds A0. The formula panel carries the whole lesson in one line — V_wiper = 5 × fraction — and the count table it produces: 0 / 256 / 512 / 768 / 1023 at 0/25/50/75/100 % of travel.',
      primary: true,
      diagramId: 'ard-d-pot-divider-wiring',
    },
    {
      id: 'ard-l08-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'The ADC staircase: 1024 steps of 4.88 mV',
      caption:
        'The transfer drawn honestly — not a straight line but a staircase of 1024 codes, each 4.88 mV wide. The highlighted band at 2.5 V is count 512, covering [2.5000, 2.5049) V. One conversion takes ≈ 104 µs at the core\'s 125 kHz ADC clock.',
      diagramId: 'ard-p-adc-staircase',
    },
  ],
  practicalInterpretation: [
    'Counts are the universal currency of sensing: once a signal is a number 0–1023, the same three moves handle every sensor — rescale it (map), threshold it (Lesson 8\'s S8, and Lesson 11\'s night light), or report it (Lesson 10\'s Serial Monitor). Learn the moves once, on a friendly potentiometer, before the sensors get opinionated.',
    'A count is a band, not a point — so never write code that depends on hitting one exact count (reading == 512) for a real-world signal; noise will make it flicker in and out. Test ranges and thresholds (>= 512), the way S8 does.',
    'map() is convenience, not protection: it rescales linearly, truncates to integers, and passes out-of-range values straight through. When the output must stay inside limits, constrain it yourself after mapping.',
  ],
  measurementProcedure: {
    tool: 'Digital multimeter (voltage) + phone stopwatch',
    steps: [
      'Wire the potentiometer (outer legs to 5 V and GND, wiper to A0) and the LED branch on D9. Upload the S8 threshold sketch.',
      'Turn the knob slowly from one end: the LED should switch at the midpoint of travel — COMPUTED threshold count 512 ⇔ wiper 2.50 V. Confirm with the DMM on the wiper at the switching point: expectation ≈ 2.50 V.',
      'Set the knob to its two ends and the middle, measuring the wiper each time: COMPUTED expectations 0 V → count 0, 2.50 V → 512, 5.00 V → 1023.',
      'Upload the S7 blink sketch, set the knob to midpoint, and time ten full on+off cycles: COMPUTED expectation 10 × 1100 ms = 11.0 s (interval 550 ms each way from map(512)).',
      'Turn to minimum and maximum and observe the blink interval reach its COMPUTED ends: 100 ms and 1000 ms.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): wiper 0/1.25/2.50/3.75/5.00 V → counts 0/256/512/768/1023; threshold switching at 2.50 V (count 512); map(512) = 550 ms interval, 1100 ms full cycle; track current 0.500 mA at any position; one conversion ≈ 104 µs.',
    safetyPrecautions: [
      'Unplug USB before rewiring; landing the wiper wire on 5 V while A0 is connected is harmless to the ADC, but shorting the rails with a stray jumper is not.',
      'Never connect a voltage above 5 V to A0 — the ADC\'s world ends at Vref, and beyond it the pin itself is at risk. This lesson\'s divider can only ever produce 0–5 V, which is part of why it is the right first analog circuit.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the circuit in Tinkercad: potentiometer outer legs to 5 V and GND, wiper to A0, LED + 220 Ω on D9.',
      'Paste the S7 sketch exactly and run it; drag the potentiometer slider and watch the blink interval sweep its computed range, 100 ms to 1000 ms, passing 550 ms at mid-travel.',
      'Replace the code with the S8 threshold sketch and run: the LED switches as the slider crosses the middle of its travel (count 512 ⇔ 2.50 V).',
      'Drag the slider in small steps near the threshold and notice the count is a band: the switch point is a 4.88 mV window (one LSB), not a mathematical hairline.',
    ],
    expectedResult:
      'Simulated: blink interval follows the knob (100–1000 ms, 550 ms at midpoint); the threshold sketch switches the LED at mid-travel. Counts follow the computed table 0/256/512/768/1023 at the quarter positions.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: both sketches compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'analogRead returns the voltage at the pin.',
      scientificReality:
        'analogRead returns a unitless count, 0–1023. Voltage is something you derive from it: volts ≈ count × 4.88 mV (count × Vref / 1024). "512" is not 512 of anything electrical — it is code number 512, the band [2.5000, 2.5049) V. Sketches that print the raw count labelled "V" are wrong by a factor of about 205.',
    },
    {
      misconception: 'Full scale should read 1024, and a perfect midpoint should be 511.5 or 512.5.',
      scientificReality:
        'There are 1024 codes but they are numbered 0 through 1023 — 1024 is not a possible reading, and the datasheet defines the top code as Vref − 1 LSB and above. The midpoint of the range falls exactly on code 512 for 2.50 V because 2.50 × 1024 / 5 = 512 exactly; the staircase diagram shows why counts are integers standing for bands, never fractions.',
    },
    {
      misconception: 'map() keeps the result inside the range you give it.',
      scientificReality:
        'map() only rescales proportionally — it performs linear integer maths and does NOT constrain. An input of 1200 into map(x, 0, 1023, 100, 1000) returns ≈ 1156 ms, beyond the stated maximum. If limits matter, apply constrain() after map(), or check the input — map() will never do it for you.',
    },
    {
      misconception: 'Turning the potentiometer changes how much current the circuit draws.',
      scientificReality:
        'The track is one fixed resistance across a fixed 5 V: it draws 0.500 mA at every position, end to end. Turning the knob only moves the wiper — it changes which fraction of the (unchanging) track voltage appears at A0, not the current through the track.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The count never changes: stuck at 0 or stuck at 1023 whatever the knob does',
      probableCause: 'A0 is wired to an outer leg instead of the wiper (so it sees a fixed rail), or the wiper leg is in the wrong breadboard row and not connected at all',
      diagnosticCheck: 'Identify the legs from the photo: the middle terminal is the wiper and must land on A0; the outer legs go to 5 V and GND. Measure the wiper with a DMM while turning — it should sweep 0–5 V.',
      remedy: 'Rewire to the diagram: outer legs to the rails, middle leg (wiper) to A0.',
    },
    {
      symptom: 'The control works backwards: blink gets faster as the knob turns "up", or the threshold LED lights at the wrong end',
      probableCause: 'The two outer legs are swapped — the leg meant for 5 V is on GND and vice versa — which inverts the divider: wiper voltage now falls as the knob turns the other way',
      diagnosticCheck: 'Measure the wiper at the knob\'s marked minimum: if it reads near 5 V instead of near 0 V, the outer legs are exchanged.',
      remedy: 'Swap the two outer-leg wires (power down first). Alternatively keep the wiring and invert deliberately in code — but one source of truth is better: fix the wiring to match the diagram.',
    },
    {
      symptom: 'Readings jump around wildly even with the knob untouched',
      probableCause: 'A0 is floating — the wiper connection is broken or the potentiometer was removed — so the high-impedance ADC input (100 MΩ) picks up noise, exactly like a floating digital pin but in analog',
      diagnosticCheck: 'Check continuity from the wiper leg to the A0 jumper; a floating analog pin returns wandering counts anywhere in 0–1023.',
      remedy: 'Restore the wiper connection. An analog input must always be driven by a real source; never read a pin you have not wired.',
    },
  ],
  hardwareApplication:
    'This is the front end of nearly all sensing: volume controls, joystick axes, throttle pedals, and the LDR and soil-moisture dividers later in this module all present a divider voltage to an ADC and let code work in counts. The potentiometer is the training-wheels version — a divider whose "sensor" is your hand — which is why every figure in this lesson (the table, the LSB, the band) transfers unchanged to real sensors.',
  practiceQuestions: [
    {
      id: 'q-ard-08-1',
      question: 'The potentiometer is turned to 75 % of its travel. What voltage does A0 see, and what does analogRead return?',
      options: [
        '3.75 V, and analogRead returns 768.',
        '3.75 V, and analogRead returns 767.',
        '1.25 V, and analogRead returns 256.',
        '5.00 V, and analogRead returns 1023.',
      ],
      correctOptionIndex: 0,
      explanation:
        'Wiper voltage = 5 V × 0.75 = 3.75 V. Count = Vin × 1024 / Vref = 3.75 × 1024 / 5 = 768 exactly — the 75 % row of the lesson\'s table (0/256/512/768/1023 at the quarter turns).',
      hint: 'Run the two-step chain: fraction → volts (× 5), then volts → counts (× 1024 / 5).',
    },
    {
      id: 'q-ard-08-2',
      question: 'analogRead returns 512 with Vref = 5 V. What do you actually know about the voltage at the pin?',
      options: [
        'It is exactly 2.50 V, to full precision.',
        'It is 512 mV — the count is in millivolts.',
        'It lies in the band [2.5000, 2.5049) V — one LSB (4.88 mV) wide.',
        'It is somewhere between 2.49 V and 2.51 V, give or take a percent.',
      ],
      correctOptionIndex: 2,
      explanation:
        'A count names a band one LSB wide, not a point. One LSB = 5 V / 1024 = 4.88 mV, so count 512 covers 512 × 4.88 mV = 2.5000 V up to (but not including) 513 × 4.88 mV = 2.5049 V. Any voltage in that window returns 512 — that quantisation is what "10-bit" costs and buys.',
      hint: 'Multiply the count by the size of one step, then ask where the next count would begin.',
    },
  ],
  masteryCheck: {
    prompt:
      'Defend this lesson\'s analog chain end to end: take a knob position through divider voltage to count and back to a voltage band; state the size of one LSB and what a single conversion costs in time; show map(512) worked in full, including map()\'s two honest limitations; and make the source-suitability judgement for the potentiometer with numbers, the way you would for any sensor that follows.',
    rubricCriteria: [
      'Converts fluently both ways with the table values: 0/25/50/75/100 % → 0/1.25/2.50/3.75/5.00 V → 0/256/512/768/1023, using ADC = Vin × 1024 / Vref, and explains why full scale is 1023, not 1024.',
      'States 1 LSB = 4.88 mV and interprets a count as a band (512 ⇔ [2.5000, 2.5049) V), and gives the conversion time ≈ 104 µs from the 125 kHz ADC clock and 13 cycles.',
      'Works map(512) = 550 ms step by step and states that map() truncates (integer maths) and does NOT constrain out-of-range inputs.',
      'Judges the source with numbers: wiper source resistance peaks at 2.5 kΩ at midpoint (inside the ≤ 10 kΩ guidance) and loading error against RAIN = 100 MΩ is 0.06 mV — negligible — while the track draws a constant 0.500 mA.',
    ],
  },
  sources: [
    {
      id: 'src-ard8-avr-datasheet',
      type: 'WEB',
      title: 'ATmega328P Datasheet (Microchip) — 10-bit ADC, transfer ADC = Vin × 1024 / Vref, RAIN = 100 MΩ, 13-cycle conversion',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard8-language-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — analogRead and map (linear integer re-mapping, no constraining)',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard8-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (analog inputs A0–A5, 5 V operation)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['lesson-voltage-dividers'],
  punjabiSummary:
    'Analog Input: Potentiometer ਇੱਕ voltage divider ਹੈ — ਉਸ ਦੀ wiper A0 ’ਤੇ 0 ਤੋਂ 5 V ਤੱਕ ਦਾ voltage ਦਿੰਦੀ ਹੈ, ਅਤੇ track ਹਰ position ’ਤੇ 0.500 mA current ਲੈਂਦੀ ਹੈ। Uno ਦਾ 10-bit ADC ਇਸ ਨੂੰ 0 ਤੋਂ 1023 ਤੱਕ ਦੇ count ਵਿੱਚ ਬਦਲਦਾ ਹੈ: count = Vin × 1024 / 5, ਅਤੇ ਇੱਕ step (LSB) = 4.88 mV। ਅੱਧੀ position ’ਤੇ wiper 2.50 V ਦਿੰਦੀ ਹੈ ਅਤੇ analogRead 512 ਪੜ੍ਹਦਾ ਹੈ, ਜਿਸ ਦਾ ਅਰਥ ਹੈ Vin 2.5000 ਤੋਂ 2.5049 V ਦੇ ਵਿਚਕਾਰ ਹੈ। map() function count ਨੂੰ 100–1000 ms ਦੇ blink interval ਵਿੱਚ ਬਦਲਦਾ ਹੈ (512 → 550 ms), ਪਰ map() value ਨੂੰ range ਵਿੱਚ constrain ਨਹੀਂ ਕਰਦਾ। ਇੱਕ conversion ਨੂੰ ਲਗਭਗ 104 µs ਲੱਗਦੇ ਹਨ।',
  codeExamples: [
    {
      id: 'ard-l08-ex1',
      title: 'Potentiometer sets the blink speed',
      code: `// Analog input: a potentiometer sets the blink speed.
// The pot is a voltage divider: its two outer legs go to 5 V and GND,
// its middle leg (the wiper) goes to A0. analogRead reports the wiper
// voltage as a count from 0 (0 V) to 1023 (5 V).

const int potPin = A0;
const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
  // No pinMode needed for A0: analog inputs are inputs by default.
}

void loop() {
  int reading = analogRead(potPin);                 // 0..1023
  int interval = map(reading, 0, 1023, 100, 1000);  // count -> ms
  digitalWrite(ledPin, HIGH);
  delay(interval);
  digitalWrite(ledPin, LOW);
  delay(interval);
}
`,
      explanation:
        'The potentiometer becomes a speed control: analogRead turns the wiper voltage into a count, map() rescales the count into a 100–1000 ms delay, and the LED blinks at the knob\'s command. At mid-travel the count is 512 and the interval is the worked 550 ms.',
      lineNotes: [
        { line: 'const int potPin = A0;', note: 'The wiper lands on A0, the first analog input. Only the middle leg of the potentiometer carries the signal; the outer legs are just 5 V and GND.' },
        { line: '// No pinMode needed for A0: analog inputs are inputs by default.', note: 'Unlike digital pins, analog inputs need no configuration call — analogRead does the whole job, one ≈ 104 µs conversion per call.' },
        { line: 'int reading = analogRead(potPin);                 // 0..1023', note: 'One conversion: the wiper voltage becomes a count via ADC = Vin × 1024 / Vref. Half travel (2.50 V) returns exactly 512.' },
        { line: 'int interval = map(reading, 0, 1023, 100, 1000);  // count -> ms', note: 'Linear rescaling with integer maths: 0 → 100 ms, 1023 → 1000 ms, 512 → 550 ms. Remember map() truncates and does NOT constrain out-of-range inputs.' },
        { line: 'digitalWrite(ledPin, HIGH);', note: 'The count now steers a digital behaviour: LED on for the mapped interval. Analog in, decision, digital out — the shape of every sensor sketch.' },
      ],
    },
    {
      id: 'ard-l08-ex2',
      title: 'Threshold: an analog signal makes a digital decision',
      code: `// Analog decisions: turn the pot and the LED switches at half scale.
// Half of the 0..1023 range is about 512 counts, and 512 counts is
// about 2.50 V at the wiper - the pot turned to its middle. Above
// the threshold the LED is on, below it the LED is off: an analog
// signal making a digital decision.

const int potPin = A0;
const int ledPin = 9;
const int threshold = 512;   // counts: half of the 0..1023 range

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int reading = analogRead(potPin);
  if (reading >= threshold) {
    digitalWrite(ledPin, HIGH);
  } else {
    digitalWrite(ledPin, LOW);
  }
}
`,
      explanation:
        'The simplest possible sensor decision: one comparison against half scale. At count 512 (wiper 2.50 V, knob at midpoint) the LED changes state — an analog quantity crossing a line you chose. Lesson 11\'s night light is this same sketch wearing a sensor and a smarter, two-threshold line.',
      lineNotes: [
        { line: 'const int threshold = 512;   // counts: half of the 0..1023 range', note: 'The decision line, named once: 512 counts ⇔ 2.50 V ⇔ the knob\'s midpoint. Naming it means the decision can be re-tuned in exactly one place.' },
        { line: 'const int potPin = A0;', note: 'Same wiring as the blink sketch — new behaviour lives in code, not in rewiring.' },
        { line: 'int reading = analogRead(potPin);', note: 'A fresh conversion every loop pass, so the LED tracks the knob with at most one loop\'s delay.' },
        { line: 'if (reading >= threshold) {', note: 'The whole decision: at or above half scale, on; below it, off. Note >= on a band-valued count — robust in a way == 512 could never be for a real sensor signal.' },
        { line: 'digitalWrite(ledPin, HIGH);', note: 'Above the line: LED on. The else branch mirrors it with LOW — an analog input producing a clean one-bit output.' },
      ],
    },
  ],
};
