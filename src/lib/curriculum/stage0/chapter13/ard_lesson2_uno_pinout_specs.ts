import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Gap-Fill Phase 3 (Arduino), Lesson 2 — The Uno Pinout & Specifications.
 * The flagship reference lesson of the phase. Pin list is the OFFICIAL
 * pinout (Uno datasheet A000066 §5); current figures are Arduino's
 * published guidance (20 mA per I/O pin) and the Microchip ATmega328P
 * datasheet absolute maxima (40 mA per pin, 200 mA through VCC/GND).
 * LED numbers follow the course convention in the build brief:
 * red LED Vf ≈ 2.0 V, 220 Ω from 5 V → 13.6 mA.
 */
export const LESSON_ARD_2_UNO_PINOUT_SPECS: ArduinoLesson = {
  id: 'ard-uno-pinout-specs',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  lessonType: 'DATASHEET',
  contentStatus: 'REVIEWED',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'The Uno Pinout & Specifications',
  shortDescription: "The complete, official map of the Uno R3: every header pin named and explained — POWER (IOREF, RESET, 3V3, 5V, GND, Vin), ANALOG A0–A5 with their hidden I2C job, DIGITAL D0–D13 with PWM (~), SPI and the serial pins — plus the current rules that keep the chip alive: design to 20 mA per pin, never treat the 40 mA absolute maximum as a target, and respect the 200 mA chip total. Ends with the LED resistor design you will reuse in every build.",
  estimatedMinutes: 35,
  learningObjectives: [
    'Name every pin on the three Uno headers from the official pinout and state what each pin is for.',
    'Identify the six PWM pins (3, 5, 6, 9, 10, 11), the SPI pins (10–13), the I2C pins (A4/A5) and the serial pins (D0/D1), and explain why D0/D1 are best left free.',
    'State and correctly use the current rules: 20 mA per I/O pin design guidance, 40 mA absolute maximum per pin, 200 mA total through the chip, 50 mA maximum from the 3.3 V pin.',
    'Design an LED series resistor from first principles: compute 200 Ω for exactly 15 mA, choose the standard 220 Ω, and verify the resulting 13.6 mA against the 20 mA guidance.',
    'Reject an over-current load (a load needing more than a pin may supply) and route it to a transistor/driver instead of a bare pin.',
  ],
  prerequisites: ['ard-what-is-arduino', 'ohms-law-constitutive-model', 'res-color-codes-standard-values', 'ch3_l7_voltage_divider'],
  relatedLessonIds: ['ard-what-is-arduino', 'ard-choosing-your-board'],
  whyItMatters: "Almost every damaged Arduino board was killed at a pin: too much current drawn, 12 V touched to a 5 V input, or a motor wired straight to a digital output. This lesson is the reference that prevents all three. It is also the lesson you will re-open during every project — the pinout diagram here is drawn from the official datasheet pinout and can be trusted as the course's single source of pin truth.",
  intuitionAnalogy: "Think of the chip's pins as the taps and pipes of a house. Each tap (I/O pin) is rated for a comfortable flow — 20 mA. The tap can survive a short push to 40 mA the way a pipe survives a pressure spike, but designing your house so a tap runs at its bursting pressure every day is how you flood the kitchen. And the whole house has one main pipe: however many taps you open, their flows add up, and the main (200 mA through the chip's power pins) must never be exceeded. The 5 V and 3.3 V header pins are different again — they are small auxiliary tanks fed by the regulator, each with its own limit.",
  microscopicPhysics: "A digital output pin is a pair of tiny transistor switches inside the chip connecting the pin to either 5 V or ground. Those transistors and the fine metal tracks feeding them have real resistance and real heating limits: current through them warms the silicon, and beyond the rated current the tracks and bond wires degrade — first the pin's voltage sags, then the pin (or the whole port) fails permanently. The ATmega328P datasheet therefore states absolute maxima (40.0 mA per pin, 200.0 mA through the VCC and GND pins, and sink-current sums of at most 100 mA per port group); Arduino's gentler 20 mA figure is the design guidance that keeps you far from that damage zone.",
  formalDefinition: "The Uno R3 pinout (official datasheet A000066 §5) is: POWER header — NC, IOREF (the board's 5 V logic reference), RESET, 3V3, 5V, GND, GND, VIN; ANALOG header — A0–A5, where A4 is also I2C SDA and A5 is also I2C SCL; DIGITAL header — D0 (RX) and D1 (TX) for hardware serial, D2–D13, of which D3, D5, D6, D9, D10, D11 provide PWM output (marked ~ on the board, about 490 Hz, with D5 and D6 about 980 Hz), D10 = SPI SS, D11 = SPI MOSI, D12 = SPI MISO, D13 = SPI SCK; plus an AREF pin and an extra SDA/SCL pair near AREF. LED_BUILTIN is pin 13; on the genuine R3 the on-board 'L' LED is buffered by an op-amp stage, so the header pin 13 behaves as a normal digital pin.",
  coreTheory: "(1) The POWER header is about feeding and referencing, not signals. 5V is the board's regulated rail — an output when the board is powered by USB or the barrel jack. 3V3 is a small auxiliary rail, 50 mA maximum — enough for a small sensor, never for motors or LED strips. The two GND pins are the common 0 V return; every circuit needs one. VIN accepts the unregulated input (same point as the barrel jack: recommended 7–12 V, limits 6–20 V) and can also feed the board. IOREF simply tells shields 'this board's logic is 5 V'. RESET restarts the chip when pulled to GND — the reset button does exactly this. NC is not connected. (2) The ANALOG header A0–A5 feeds the chip's analog-to-digital converter for measuring voltages; the same pins double as I2C: A4 = SDA, A5 = SCL — remember this before using A4/A5 as plain analog inputs in a project that also uses an I2C display. (3) The DIGITAL header D0–D13 switches pins between 0 V and 5 V. D0/D1 are the hardware serial port (RX/TX) shared with the USB bridge — leave them free while uploading and while using Serial Monitor. Six pins carry the ~ mark: PWM pins 3, 5, 6, 9, 10, 11. Four pins double as SPI: D10 SS, D11 MOSI, D12 MISO, D13 SCK. (4) Power paths: USB gives 5 V directly; the barrel jack / VIN at 7–12 V passes through the on-board SPX1117 regulator to make the 5 V rail — the regulator must throw away the extra voltage as heat, which is why 7–12 V is recommended and 20 V, though an absolute limit, is 'not recommended'. (5) The current rules, which the worked examples apply: design each I/O pin to 20 mA or less (Arduino guidance); 40 mA per pin is the ATmega328P absolute maximum — a damage threshold, not a target; the sum through the chip must stay within 200 mA; the 3.3 V pin gives at most 50 mA.",
  mathematicalModel: [
    {
      id: 'eq-ard-led-resistor',
      name: 'LED Series Resistor (pin voltage minus LED drop, over resistor)',
      latex: 'I = \\frac{V_{\\text{pin}} - V_f}{R} \\qquad R = \\frac{V_{\\text{pin}} - V_f}{I_{\\text{target}}}',
      plain: 'I = (V_pin - V_f) / R   and   R = (V_pin - V_f) / I_target',
      variables: [
        { symbol: 'V_{\\text{pin}}', meaning: 'Voltage at a HIGH digital output pin', unit: 'Volts (V) — 5 V on the Uno' },
        { symbol: 'V_f', meaning: 'Forward voltage drop of the LED (course convention for a red LED)', unit: 'Volts (V) — ≈ 2.0 V' },
        { symbol: 'R', meaning: 'Series resistor between pin and LED', unit: 'Ohms (Ω)' },
        { symbol: 'I', meaning: 'Current through pin, resistor and LED (one series path)', unit: 'Amperes (A)' },
      ],
      workedSubstitution: 'For exactly 15 mA: R = (5 − 2.0) / 0.015 = 200 Ω → choose the standard value 220 Ω → actual current I = (5 − 2.0) / 220 = 0.0136 A = 13.6 mA, safely under the 20 mA per-pin guidance.',
      result: '220 Ω chosen; I = 13.6 mA per LED pin (under the 20 mA guidance)',
    },
    {
      id: 'eq-ard-chip-total',
      name: 'Chip Total Current Budget',
      latex: 'I_{\\text{total}} = \\sum I_{\\text{pin}} \\le 200\\ \\text{mA}',
      plain: 'I_total = sum of all pin currents, must stay at or below 200 mA (chip VCC/GND absolute maximum)',
      variables: [
        { symbol: 'I_{\\text{pin}}', meaning: 'Current sourced or sunk by one I/O pin', unit: 'Milliamperes (mA) — design each to ≤ 20 mA' },
        { symbol: 'I_{\\text{total}}', meaning: 'Sum of all pin currents through the chip', unit: 'Milliamperes (mA)' },
      ],
      workedSubstitution: 'Eight LEDs at 13.6 mA each: I_total = 8 × 13.6 mA = 108.8 mA ≤ 200 mA — allowed, with each pin also within its own 20 mA guidance.',
      result: 'Budget check: per-pin ≤ 20 mA AND total ≤ 200 mA — both must pass',
    },
  ],
  derivationSteps: [
    'Start from the series loop: pin (5 V) → resistor → LED → GND (0 V). One path means one current everywhere.',
    'Apply Kirchhoff\u2019s voltage law around the loop: V_pin = V_R + V_f, so the resistor sees V_R = V_pin − V_f = 5 − 2.0 = 3.0 V.',
    'Apply Ohm\u2019s law to the resistor: I = V_R / R, or turned around for design, R = V_R / I_target.',
    'Design pass: choose the target current first (15 mA — bright, and inside the 20 mA guidance), then compute R.',
    'Standard-value pass: 200 Ω is not the value in our kit\u2019s hand; the next standard value up, 220 Ω (red-red-brown — see the resistor colour-code lesson), lowers the current slightly to 13.6 mA. Always round UP in resistance for LED safety: more resistance can only reduce current.',
    'Budget pass: check the pin (13.6 mA ≤ 20 mA ✓) and, when several loads run together, check the chip total against 200 mA.',
  ],
  assumptions: [
    'Red LED forward voltage Vf ≈ 2.0 V (the course convention stated in the build brief); other LED colours drop different voltages and need the same calculation with their own Vf.',
    'The digital pin is at the full 5 V when HIGH and the board is powered normally (USB or 7–12 V at the barrel jack).',
    'Currents quoted are DC steady-state design figures from the official Arduino guidance and the ATmega328P datasheet absolute maxima.',
  ],
  workedExample: {
    problemStatement: 'Design the resistor for one red LED driven from an Uno digital pin at 5 V. The LED drops Vf ≈ 2.0 V and you want about 15 mA. (a) Compute the exact resistance. (b) Choose the standard value you would actually fit. (c) Compute the real current and check it against the pin rules.',
    givenValues: {
      'Pin voltage (HIGH)': '5 V',
      'LED forward voltage Vf': '≈ 2.0 V (red LED, course convention)',
      'Target current': '15 mA',
      'Per-pin design guidance': '20 mA',
    },
    stepByStepSolution: [
      'Step 1: Voltage across the resistor: V_R = 5 V − 2.0 V = 3.0 V (KVL around the series loop).',
      'Step 2: Exact resistance for 15 mA: R = V_R / I = 3.0 V / 0.015 A = 200 Ω.',
      'Step 3: Choose the standard value: 220 Ω — the next common value above 200 Ω, so the current can only fall, never rise.',
      'Step 4: Real current with 220 Ω: I = 3.0 V / 220 Ω = 0.0136 A = 13.6 mA.',
      'Step 5: Check the rules: 13.6 mA ≤ 20 mA per-pin guidance ✓. It is also far below the 40 mA absolute maximum, as a design should be.',
      'Step 6: This is why every LED build in this course uses 220 Ω: one memorised, verified number — pin, 220 Ω, LED, GND.',
    ],
    finalAnswer: 'R = 200 Ω computed → 220 Ω fitted → I = 13.6 mA, safely inside the 20 mA per-pin guidance (computed from the published pin voltage and course LED convention).',
  },
  workedExamples: [
    {
      problemStatement: 'A teammate proposes connecting a load that needs 70 mA directly to one Uno digital pin, arguing that "70 is not much more than 40". Decide, with numbers, whether any single pin may drive it, and state the correct architecture.',
      givenValues: {
        'Load current required': '70 mA',
        'Per-pin design guidance': '20 mA',
        'Per-pin absolute maximum (ATmega328P datasheet)': '40.0 mA',
      },
      stepByStepSolution: [
        'Step 1: Compare with the design guidance: 70 mA is 3.5 × the 20 mA guidance — already a clear no.',
        'Step 2: Compare with the absolute maximum: 70 mA > 40.0 mA. The load exceeds even the damage threshold of the chip; the pin\u2019s output transistors and bond wires would be overstressed and the pin can fail permanently.',
        'Step 3: The "not much more" argument confuses a survival limit with a rating. 40 mA is the line beyond which Microchip no longer guarantees the chip survives at all — it is never a design target.',
        'Step 4: Correct architecture: the pin drives only a small control signal (a transistor base/gate or a driver/relay module input, a few mA), and the transistor switches the 70 mA load current from the 5 V rail. The pin stays within guidance; the load gets its current from the supply, not from the chip.',
      ],
      finalAnswer: 'REJECTED: 70 mA exceeds both the 20 mA guidance and the 40 mA absolute maximum. Use the pin as a control signal for a transistor/driver stage that carries the load current.',
    },
  ],
  circuitDiagram: {
    title: 'Reference Output Circuit: Digital Pin Driving One LED Safely',
    circuitId: 'ard-l02-led-reference',
    type: 'SCHEMATIC',
    components: [
      { id: 'D9', name: 'Uno digital pin D9 (example output)', type: 'VOLTAGE_SOURCE', value: '5 V when HIGH', pinA: 'D9', pinB: 'GND' },
      { id: 'R1', name: 'Series resistor', type: 'RESISTOR', value: '220 Ω', pinA: 'D9', pinB: 'LED anode' },
      { id: 'LED1', name: 'Red LED', type: 'DIODE', value: 'Vf ≈ 2.0 V', pinA: 'LED anode (long leg)', pinB: 'LED cathode (short leg)' },
      { id: 'GND1', name: 'Ground return', type: 'GROUND', pinA: 'LED cathode', pinB: 'Uno GND pin' },
    ],
    connections: ['D9 -> R1 (220 Ω)', 'R1 -> LED anode (long leg)', 'LED cathode (short leg, flat side) -> Uno GND', 'Series current everywhere: I = (5 − 2.0) / 220 = 13.6 mA'],
    groundNode: 'Uno GND (POWER header)',
    asciiDiagram: `  Uno D9 (5 V when HIGH) ----[ R1 = 220 Ω ]----|>|---- Uno GND
                                                LED1
                                          anode (long)  cathode (short)
  I = (5 - 2.0) / 220 = 13.6 mA  <=  20 mA per-pin guidance  ✓`,
    schematicNodes: ['D9 output', 'Resistor node', 'LED anode', 'LED cathode', 'GND'],
    diagramExplanation: {
      whatItRepresents: 'The one output circuit this whole module reuses: a digital pin, a 220 Ω series resistor, an LED, and ground.',
      keyParts: ['Digital output pin (5 V / 0 V)', '220 Ω series resistor', 'LED with correct polarity', 'GND return pin'],
      signalRelationships: 'The resistor — not the LED — sets the current, because the LED holds its own voltage drop (≈2.0 V) nearly constant: I = (5 − Vf) / R.',
      whatToNotice: 'Without the resistor the current is limited only by the pin itself and climbs past the 40 mA absolute maximum — the classic way beginners kill pin 13.',
      commonMistake: 'Putting the resistor on the cathode side is fine electrically, but leaving it out entirely "just to test" is not — the damage can happen in the first second.',
    },
  },
  visuals: [
    {
      id: 'ard-l02-v1',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'The complete Uno pinout (official)',
      caption: "Every pin on all three headers, from the official datasheet pinout: POWER with IOREF, RESET, 3V3, 5V, GND, GND and VIN; ANALOG A0–A5 with A4 = SDA and A5 = SCL; DIGITAL D0–D13 with RX/TX on 0/1, the ~ PWM mark on 3, 5, 6, 9, 10, 11, and SPI (SS, MOSI, MISO, SCK) on 10–13. There is deliberately no photo in this lesson — the one other genuine-Uno photo available shows the SMD-chip edition, which would contradict the R3's socketed DIP chip; the pinout is taught by this drawn diagram instead.",
      primary: true,
      diagramId: 'ard-d-uno-pinout',
    },
    {
      id: 'ard-l02-v2',
      kind: 'DIAGRAM',
      placement: 'MECHANISM',
      title: 'Where the power goes: the Uno power tree',
      caption: "USB feeds 5 V directly; the barrel jack or VIN at 7–12 V passes through the SPX1117 regulator to become the 5 V rail; the 3.3 V rail branches off with only 50 mA to give. Beside the tree, the two numbers that protect the chip: 20 mA per pin by design, 40 mA absolute maximum — and 200 mA for the whole chip.",
      diagramId: 'ard-d-power-tree',
    },
  ],
  practicalInterpretation: [
    "Design to 20, respect 40: treat 20 mA per pin as your working limit in every calculation. If a design 'needs' 35 mA from a pin, the design — not the limit — is wrong: add a transistor.",
    "Totals matter: ten pins at 20 mA each already reach the chip's 200 mA ceiling. Bright multi-LED projects are exactly where the total budget, not the per-pin budget, bites first.",
    "Keep D0/D1 free during development: they carry the USB serial link. A circuit wired to D0 or D1 can block uploads and garble Serial Monitor text — the single most common 'my Uno will not upload' cause after cable faults.",
    "A4/A5 have a second job: the moment a project adds an I2C display or sensor, A4 (SDA) and A5 (SCL) are spoken for. Plan analog inputs on A0–A3 in such projects.",
    "Voltage discipline: header pins expect 5 V logic. The only places higher voltage may enter the board are VIN and the barrel jack (7–12 V recommended) — exactly the divider lesson's warning, one level up: know which node a voltage belongs to before you connect it.",
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'With the board powered by USB and nothing else connected, set the DMM to DC volts.',
      'Measure between the 5V pin and a GND pin on the POWER header: expect approximately 5 V (computed/expected from the regulated rail — a reading exercise, not a bench-verified result in this course).',
      'Measure between the 3V3 pin and GND: expect approximately 3.3 V.',
      'Measure between VIN and GND only when a barrel-jack supply is connected: expect the unregulated input voltage (7–12 V recommended range).',
      'Power off before wiring any load; never measure resistance or continuity on a powered board.',
    ],
    expectedReading: '5V rail ≈ 5 V, 3V3 rail ≈ 3.3 V, VIN = the external supply voltage when present. (Expected values from the published specifications; labelled computed/expected, not bench-tested.)',
    safetyPrecautions: [
      'Never connect a voltage above 5 V to any I/O, 5V, 3V3 or AREF pin.',
      'Never draw load current from an I/O pin beyond the 20 mA design guidance; use a transistor stage for motors, relays and lamps.',
      'Double-check polarity before connecting a barrel-jack supply; keep its voltage inside the recommended 7–12 V.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'In Tinkercad Circuits, wire the reference circuit: Uno D9 → 220 Ω → LED anode, LED cathode → GND.',
      'Run the simulation with a sketch that sets D9 HIGH and read the simulated LED current (or compute it from the simulated resistor voltage).',
      'Repeat with the resistor removed in simulation only, and observe how far the simulated current rises past the pin limits — in simulation this mistake is free.',
    ],
    expectedResult: 'Simulated/computed LED current ≈ 13.6 mA with 220 Ω fitted — matching I = (5 − 2.0) / 220 — and an over-limit current with no resistor.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes: 'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: "'40 mA per pin' is the current a pin is designed to deliver, since it is printed in the datasheet.",
      scientificReality: "40.0 mA is the ATmega328P's absolute maximum rating — the stress level beyond which permanent damage can occur. Arduino's design guidance is 20 mA per pin. Engineers design to the guidance and treat the absolute maximum the way drivers treat a cliff edge: good to know exactly where it is, never a place to park.",
    },
    {
      misconception: 'The 5V header pin and an I/O pin are equally strong sources of 5 V.',
      scientificReality: "They are different paths. An I/O pin's current passes through the chip's tiny output transistors (20 mA guidance, 200 mA chip total). The 5V header pin comes from the board's regulator/USB supply rail, bypassing those transistors — which is why heavier 5 V loads are fed from the 5V pin (through proper switching) and only signals come from I/O pins.",
    },
    {
      misconception: 'Pin 13 is special and fragile because it has the built-in LED on it.',
      scientificReality: "On the genuine Uno R3 the 'L' LED is buffered by an on-board op-amp stage, so header pin 13 is a normal digital pin (it is also SPI SCK). LED_BUILTIN = 13 is a convenience for first sketches, not a restriction.",
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Upload fails or Serial Monitor shows garbage whenever a circuit is connected',
      probableCause: 'Something is wired to D0 (RX) or D1 (TX), fighting the USB serial bridge during upload and serial communication',
      diagnosticCheck: 'Disconnect everything from D0 and D1 and retry the upload',
      remedy: 'Move the circuit to other pins (D2 onwards) and keep D0/D1 free while developing',
    },
    {
      symptom: 'One digital pin stops working after driving a load without a resistor/transistor',
      probableCause: 'Pin current exceeded the 40 mA absolute maximum and damaged the output stage',
      diagnosticCheck: 'Test the suspect pin with the plain reference circuit (220 Ω + LED, expected 13.6 mA computed) and compare with a known-good pin',
      remedy: 'There is no repair for a burnt output stage — reassign the job to a healthy pin, add the resistor/transistor the load always needed, and note that on the genuine R3 the socketed DIP chip itself can be replaced',
    },
    {
      symptom: 'Board resets or USB disconnects when a load switches on',
      probableCause: 'Total current demand (loads plus board) exceeds what the supply path can give, dragging the 5 V rail down — often a load wrongly fed from an I/O pin or the 50 mA 3.3 V rail',
      diagnosticCheck: 'Add up the load currents and compare with the budgets: per pin 20 mA, chip total 200 mA, 3.3 V rail 50 mA',
      remedy: 'Feed the load from the 5V rail through a transistor switch, and give large loads their own suitable supply with a common GND',
    },
  ],
  safetyNotes: [
    {
      level: 'SAFE_LOW_VOLTAGE',
      severity: 'LOW',
      description: 'All circuits in this lesson are 5 V DC. The hazards taught here are to the board, not to you: over-current and wrong-voltage connections permanently damage pins and chips.',
    },
  ],
  designConsiderations: [
    'Budget currents before wiring: list every load, its current, and its pin; check per-pin (≤ 20 mA), port-group sink sums (≤ 100 mA per the ATmega328P datasheet) and chip total (≤ 200 mA).',
    'Choose standard resistor values by rounding UP from the computed value for LED circuits (200 Ω → 220 Ω) so the real current stays at or below target.',
    'Reserve pins with second jobs deliberately: D0/D1 serial, A4/A5 I2C, D10–D13 SPI, D3/D5/D6/D9/D10/D11 PWM — assign plain digital work to pins with no conflicting role in your project.',
  ],
  hardwareApplication: "This pinout is the wiring contract for every build in the course kit — Uno, breadboards, HC-SR04-type distance sensor, IR sensors and motors. The LED resistor design (220 Ω → 13.6 mA) is reused verbatim in the blink, chase and traffic-light builds, and the 20 mA / 40 mA / 200 mA rules decide, in the motor lessons, exactly where transistor drivers become mandatory.",
  practiceQuestions: [
    {
      id: 'q-ard-02-1',
      question: 'You need exactly 15 mA through a red LED (Vf ≈ 2.0 V) from a 5 V Uno pin. What resistance do you compute, and what standard value do you fit?',
      options: [
        'Compute 333 Ω, fit 330 Ω',
        'Compute 200 Ω, fit 220 Ω — giving 13.6 mA',
        'Compute 100 Ω, fit 100 Ω — giving 30 mA',
        'No resistor is needed below 20 mA',
      ],
      correctOptionIndex: 1,
      explanation: 'The resistor drops 5 − 2.0 = 3.0 V. R = 3.0 V / 0.015 A = 200 Ω computed; the next standard value up is 220 Ω, which gives I = 3.0 / 220 = 13.6 mA — bright, and inside the 20 mA per-pin guidance. The 100 Ω option would push 30 mA, past the guidance.',
      hint: 'The resistor only sees the voltage left after the LED drop: 5 − 2.0 = 3.0 V.',
    },
    {
      id: 'q-ard-02-2',
      question: 'Which statement about Uno pin currents is correct?',
      options: [
        'Each pin is designed for 40 mA continuous, and the chip total is unlimited',
        'Design each pin to 20 mA or less; 40 mA per pin and 200 mA chip total are absolute maxima never to be designed to',
        'The 3.3 V pin can supply motors because it is a separate rail',
        'PWM pins can supply more current than ordinary pins',
      ],
      correctOptionIndex: 1,
      explanation: "Arduino's guidance is 20 mA per I/O pin. The ATmega328P datasheet's 40.0 mA per pin and 200.0 mA through VCC/GND are absolute maximum (damage) ratings. The 3.3 V pin is limited to 50 mA, and PWM is a signal pattern, not extra current strength.",
      hint: 'Separate the two kinds of numbers: design guidance versus absolute maximum.',
    },
  ],
  masteryCheck: {
    prompt: 'From memory, reproduce the Uno pinout table (all three headers), mark the PWM, SPI, I2C and serial pins, then design an LED resistor for a stated target current and defend a decision to reject a 70 mA direct pin load.',
    rubricCriteria: [
      'Lists the POWER header in order (NC, IOREF, RESET, 3V3, 5V, GND, GND, VIN) and the 3.3 V pin\u2019s 50 mA limit.',
      'Marks PWM on 3, 5, 6, 9, 10, 11; SPI on 10 (SS), 11 (MOSI), 12 (MISO), 13 (SCK); I2C on A4 (SDA) / A5 (SCL); serial on D0 (RX) / D1 (TX).',
      'States 20 mA design guidance, 40 mA absolute maximum per pin and 200 mA chip total, in those roles.',
      'Computes R = (5 − 2.0) / I_target, rounds up to a standard value, and verifies the resulting current; rejects the 70 mA load with the transistor alternative.',
    ],
  },
  sources: [
    {
      id: 'src-ard-uno-datasheet-pinout',
      type: 'DATASHEET',
      title: 'Arduino Uno Rev3 official datasheet A000066 — §5 official pinout',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'Official datasheet A000066, via docs.arduino.cc',
      claimClassification: 'SOURCE',
      isVerified: true,
      verificationNotes: 'POWER / ANALOG / DIGITAL header pin order, AREF and the extra SDA/SCL pair taken from this pinout as verified for the Phase 3 build brief (2026-11-20).',
    },
    {
      id: 'src-ard-uno-docs-specs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation and tech specs (20 mA per I/O pin, 3.3 V pin 50 mA, input 7–12 V recommended / 6–20 V limits)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'docs.arduino.cc/hardware/uno-rev3 and store.arduino.cc Uno Rev3 tech specs',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard-atmega328p-datasheet',
      type: 'DATASHEET',
      title: 'ATmega328P datasheet — absolute maximum ratings (40.0 mA per I/O pin, 200.0 mA through VCC/GND, port-group sink sums ≤ 100 mA)',
      authorOrMfr: 'Microchip',
      referenceOrUrl: 'Microchip ATmega328P datasheet, absolute maximum ratings',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard-pwm-reference',
      type: 'WEB',
      title: 'Arduino Language Reference — analogWrite (Uno PWM pins 3, 5, 6, 9, 10, 11; ~490 Hz, pins 5 and 6 ~980 Hz)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'Arduino Language Reference, analogWrite',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  punjabiSummary: "Uno R3 ਦਾ pinout ਹਰ project ਦੀ ਬੁਨਿਆਦ ਹੈ। POWER header ਵਿੱਚ 5V, 3V3 (ਸਿਰਫ਼ 50 mA), GND ਤੇ VIN ਹਨ; ANALOG pins A0–A5 ਹਨ, ਜਿਨ੍ਹਾਂ ਵਿੱਚ A4 = SDA ਤੇ A5 = SCL (I2C) ਵੀ ਹਨ; DIGITAL pins D0–D13 ਹਨ, ਜਿਨ੍ਹਾਂ ਵਿੱਚ 3, 5, 6, 9, 10, 11 PWM pins ਹਨ। ਹਰ I/O pin ਲਈ design guidance 20 mA ਹੈ, 40 mA absolute maximum ਹੈ — ਉਹ ਨਿਸ਼ਾਨਾ ਨਹੀਂ, ਨੁਕਸਾਨ ਦੀ ਹੱਦ ਹੈ — ਤੇ ਪੂਰੀ chip ਦੀ limit 200 mA ਹੈ। LED ਲਈ resistor R = (5 − 2.0) / I ਨਾਲ ਕੱਢੋ: 15 mA ਲਈ 200 Ω ਬਣਦਾ ਹੈ, ਅਸੀਂ standard 220 Ω ਲਗਾਉਂਦੇ ਹਾਂ ਤੇ current 13.6 mA ਰਹਿੰਦਾ ਹੈ।",
};
