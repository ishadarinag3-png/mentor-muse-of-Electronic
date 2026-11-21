import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 5 — Anatomy of a Sketch: setup(), loop() and Your First
 * External LED. The single codeExample is sketch S2 from the build brief,
 * verbatim: it IS both the annotated skeleton and the pin-9 external-LED
 * blink. LED maths uses ONLY the brief's verified numbers: red LED Vf ≈ 2.0 V,
 * 220 Ω from a 5 V pin → I = (5 − 2)/220 ≈ 13.6 mA (< 20 mA guidance).
 * Expected meter readings are COMPUTED and labelled as such — never
 * bench-tested (Knight has no time/space for experiments).
 */
export const LESSON_ARD_5_SKETCH_ANATOMY: ArduinoLesson = {
  id: 'ard-sketch-anatomy',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Anatomy of a Sketch: setup(), loop() and Your First External LED',
  shortDescription:
    'Every Arduino sketch has the same skeleton — setup() runs once, loop() repeats forever. Learn pinMode, digitalWrite (HIGH = 5 V, LOW = 0 V), delay, and the grammar of semicolons, braces and comments, then wire your first external LED: D9 → 220 Ω → LED → GND, with the current worked out before you plug anything in.',
  estimatedMinutes: 40,
  learningObjectives: [
    'Explain the two required functions of every sketch: setup() runs once at power-up or reset; loop() then repeats forever.',
    'Use pinMode to claim a pin as an OUTPUT, digitalWrite to set it HIGH (5 V) or LOW (0 V), and delay() to hold a state for a chosen number of milliseconds.',
    'Wire an external LED correctly: D9 → 220 Ω resistor → anode (long leg) → cathode (short leg, flat side) → GND, and state why the resistor is not optional.',
    'Calculate the LED current I = (5 − 2)/220 ≈ 13.6 mA and check it against the 20 mA per-pin guidance before powering the circuit.',
  ],
  prerequisites: ['ard-ide-first-upload', 'lesson-ohms-law', 'res-color-codes-standard-values'],
  whyItMatters:
    'Blink on pin 13 proved the board works; this lesson makes it yours. The setup()/loop() skeleton, pinMode/digitalWrite/delay, and one correctly current-limited LED are the complete grammar of hundreds of later projects. Just as important, the resistor calculation here — done on paper before wiring — is the professional habit that keeps pins alive: an Uno pin is a 5 V source that must never be asked for more than the 20 mA design guidance.',
  intuitionAnalogy:
    'Think of a sketch as the routine of a lighthouse keeper. setup() is everything done once when the shift starts: unlock the lamp room, claim the lamp switch, check the oil. loop() is the shift itself, repeated all night without end: lamp on, wait, lamp off, wait, lamp on, wait… pinMode is claiming the switch ("this switch is mine to flip"), digitalWrite is flipping it (HIGH = on = 5 V, LOW = off = 0 V), and delay(500) is the keeper counting "five hundred milliseconds" before the next flip. The keeper never goes home — loop() never returns.',
  microscopicPhysics:
    'When digitalWrite sets pin 9 HIGH, transistors inside the ATmega328P connect that pin to the board\'s 5 V rail. Conventional current flows out of pin 9, through the 220 Ω resistor, then through the LED, then to GND. Inside the LED, electrons fall across the semiconductor junction and each fall releases its energy as a photon — that is the light. The LED holds its junction at roughly its forward voltage, about 2.0 V for a red LED, almost regardless of current; the resistor takes whatever voltage is left (5 − 2 = 3 V) and, by Ohm\'s law, decides the current: I = 3 V / 220 Ω ≈ 13.6 mA. Remove the resistor and nothing decides the current except the pin and junction themselves — it surges far past the 20 mA guidance and can destroy the LED, the pin, or both.',
  formalDefinition:
    'A sketch is an Arduino C++ programme built around two required functions: setup(), executed exactly once after power-up or reset, in which pins are configured with pinMode(pin, OUTPUT|INPUT); and loop(), executed repeatedly forever, in which digitalWrite(pin, HIGH) drives the pin to 5 V and digitalWrite(pin, LOW) drives it to 0 V, with delay(ms) pausing execution for the given milliseconds. An external LED driven from a pin requires a series current-limiting resistor sized by I = (V_pin − V_f) / R.',
  coreTheory:
    'The anatomy, piece by piece — and the one code card in this lesson shows every piece in a single working sketch. (1) The two required functions. Every sketch must contain setup() and loop(), even if one of them is empty. After the bootloader finishes (Lesson 4), the chip calls setup() once: this is where one-time configuration belongs. Then it calls loop(), and when loop() reaches its last line it simply starts loop() again, forever, until power is removed. Our sketch claims its pin in setup() with pinMode(ledPin, OUTPUT) — a pin that is never claimed as an OUTPUT cannot be driven HIGH or LOW reliably. (2) Naming the pin once: const int ledPin = 9; at the top gives the pin number a name and a promise — const means the value never changes while the programme runs. Use the name everywhere; when the LED moves to another pin later, you edit one line, not six. (3) digitalWrite and delay. digitalWrite(ledPin, HIGH) puts 5 V on pin 9; the LED lights. delay(500) freezes the whole programme for 500 ms — delay is blocking: while it waits, the chip does nothing else, which is fine for a blink and a trap we will meet in later lessons. digitalWrite(ledPin, LOW) puts 0 V on the pin; the LED goes dark for another 500 ms; loop() restarts. One full on-off cycle therefore takes 500 + 500 = 1000 ms = 1 s — twice as fast as Lesson 4\'s Blink. (4) The grammar that the compiler enforces: every statement ends with a semicolon; every function body is wrapped in braces { } that must balance; // starts a comment the compiler ignores — comments are for humans, and the lineNotes in the code card lean on them. Most beginner compile errors are grammar, not ideas: a missing semicolon or brace. (5) The build itself (see the wiring diagram): a jumper from D9 to one end of a 220 Ω resistor (red-red-brown bands — the colour-code lesson), the resistor\'s other end to the LED anode (the long leg), the LED cathode (short leg, flat side of the rim) to a GND pin. Polarity is not negotiable: reversed, the LED simply will not light (it blocks like any diode); missing the resistor is the one error that can cause damage. (6) The maths before the power: the resistor, not the LED, sets the current — I = (5 − 2)/220 ≈ 13.6 mA, comfortably under the 20 mA per-pin guidance, and the worked example shows why 220 Ω is also the right standard value for a 15 mA target.',
  mathematicalModel: [
    {
      id: 'eq-ard5-led-current',
      name: 'LED Series-Resistor Current (Ohm\'s Law)',
      latex: 'I = \\frac{V_{\\text{pin}} - V_f}{R} = \\frac{5\\ \\text{V} - 2.0\\ \\text{V}}{220\\ \\Omega} \\approx 13.6\\ \\text{mA}',
      plain: 'I = (V_pin − V_f) / R = (5 − 2) / 220 ≈ 0.0136 A ≈ 13.6 mA',
      variables: [
        { symbol: 'I', meaning: 'Current through the resistor and LED (the same current — they are in series)', unit: 'Milliamperes (mA)' },
        { symbol: 'V_{\\text{pin}}', meaning: 'Voltage on the pin when HIGH', unit: 'Volts (5 V)' },
        { symbol: 'V_f', meaning: 'LED forward voltage (red LED, course convention)', unit: 'Volts (≈ 2.0 V)' },
        { symbol: 'R', meaning: 'Series current-limiting resistor', unit: 'Ohms (220 Ω)' },
      ],
      workedSubstitution:
        'Voltage left for the resistor = 5 V − 2.0 V = 3.0 V. I = 3.0 V / 220 Ω = 0.0136 A ≈ 13.6 mA. Check against the rule: 13.6 mA < 20 mA per-pin guidance ✓. Resistor power = 3.0 V × 0.0136 A ≈ 0.041 W — any common 0.25 W resistor is loafing.',
      result: 'I ≈ 13.6 mA — safely under the 20 mA per-pin guidance',
    },
  ],
  derivationSteps: [
    'Draw the series loop: pin 9 (5 V when HIGH) → 220 Ω resistor → LED → GND (0 V). One loop, one current.',
    'Apply KVL around the loop: 5 V = V_resistor + V_f, so V_resistor = 5 − 2.0 = 3.0 V.',
    'Apply Ohm\'s law to the resistor only: I = V_resistor / R = 3.0 / 220 ≈ 0.0136 A.',
    'Convert: 0.0136 A ≈ 13.6 mA, and compare with the design rule from the fact sheet: 20 mA per I/O pin guidance (40 mA is the ATmega328P absolute-maximum damage threshold, never a target). 13.6 mA passes with margin.',
    'Reverse the calculation for design: to aim at exactly 15 mA, R = (5 − 2) / 0.015 = 200 Ω; 200 Ω is not the shelf value you reach for — the next standard value, 220 Ω, gives slightly less current and slightly more safety, which is why this whole course standardises on 220 Ω.',
  ],
  assumptions: [
    'Red LED with forward voltage Vf ≈ 2.0 V (the course convention from the verified fact sheet); other LED colours differ and need their own Vf.',
    'Pin HIGH is a full 5 V at this modest current, per the Uno\'s 5 V operating voltage.',
    'Expected meter readings in the measurement procedure are COMPUTED from these values, not bench-measured.',
  ],
  workedExample: {
    problemStatement:
      'You want the pin-9 LED to run at a target of 15 mA. (a) Calculate the exact resistor value needed. (b) Explain why the course builds with 220 Ω instead. (c) With 220 Ω fitted, what current actually flows, and what voltage would a meter read across the resistor?',
    givenValues: {
      'Pin voltage (HIGH)': '5 V',
      'Red LED Vf': '≈ 2.0 V',
      'Target current': '15 mA',
      'Fitted resistor': '220 Ω',
    },
    stepByStepSolution: [
      'Step 1: Voltage available for the resistor = 5 V − 2.0 V = 3.0 V.',
      'Step 2: Exact resistor for 15 mA: R = V / I = 3.0 V / 0.015 A = 200 Ω.',
      'Step 3: 200 Ω is not the standard value in the kit drawer; the next standard value upward is 220 Ω. Going up in resistance can only reduce current, so it is the safe direction to round.',
      'Step 4: Actual current with 220 Ω: I = 3.0 V / 220 Ω ≈ 0.0136 A ≈ 13.6 mA — a little under target, still bright, and further from the 20 mA guidance limit.',
      'Step 5: Meter across the resistor (COMPUTED expectation): V = I × R = 0.0136 A × 220 Ω ≈ 3.0 V — exactly the leftover voltage from Step 1, as KVL demands.',
      'Step 6: Conclusion: choose 220 Ω; expect ≈ 13.6 mA and ≈ 3.0 V across the resistor, ≈ 2.0 V across the LED.',
    ],
    finalAnswer: 'Exact R = 200 Ω → use standard 220 Ω; actual I ≈ 13.6 mA (< 20 mA ✓); computed V across resistor ≈ 3.0 V, across LED ≈ 2.0 V',
  },
  circuitDiagram: {
    title: 'External LED on Pin 9: D9 → 220 Ω → LED → GND',
    circuitId: 'ard-l05-led-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  Uno D9 (5 V when HIGH) ----[ R = 220 ohm ]----+ 
                                                  |
                                            LED anode (long leg)
                                            LED cathode (short leg, flat side)
                                                  |
  Uno GND (0 V) ----------------------------------+

  Series loop current: I = (5 - 2) / 220 = 13.6 mA (same everywhere in the loop)`,
    schematicNodes: ['D9 Output (5 V / 0 V)', '220 Ω Resistor', 'LED Anode (+)', 'LED Cathode (−)', 'GND (0 V)'],
    diagramExplanation: {
      whatItRepresents: 'The complete series circuit the sketch drives: one pin, one resistor, one LED, one ground return.',
      keyParts: ['Digital pin D9', '220 Ω current-limiting resistor', 'LED with anode/cathode polarity', 'GND return'],
      signalRelationships: 'digitalWrite HIGH puts 5 V at the top of the chain; the resistor drops ≈ 3.0 V, the LED drops ≈ 2.0 V, and ≈ 13.6 mA flows through all three parts alike.',
      whatToNotice: 'The resistor may sit on either side of the LED electrically, but the LED\'s own polarity may not flip: anode toward the pin, cathode toward GND.',
      commonMistake: 'Wiring the LED straight from pin to GND with no resistor because "it worked for a second" — the current is then limited only by the pin and junction, far beyond the 20 mA guidance.',
    },
  },
  visuals: [
    {
      id: 'ard-l05-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The build you are about to make',
      caption:
        'A beginner\'s desk build: an Uno wired to a breadboard where a single LED glows. By the end of this lesson your version of this photo has one deliberate difference you can defend with maths — a 220 Ω resistor in series, sized on paper before it was plugged in.',
      photo: {
        src: '/photos/ard-l05-breadboard-led.jpg',
        alt: 'A beginner\'s desk build: an Uno wired to a breadboard where a single yellow LED glows',
        fileName: 'Arduino Blinking LED.jpg',
        credit: 'Khaifuture',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Blinking_LED.jpg',
      },
    },
    {
      id: 'ard-l05-v2',
      kind: 'PROCESS',
      placement: 'THEORY',
      title: 'setup() once, loop() forever',
      caption:
        'Power or reset → setup() runs exactly once (pinMode claims pin 9) → loop() repeats forever: HIGH, wait 500 ms, LOW, wait 500 ms. The pin-9 LED states drawn under the loop are the sketch made visible — one full cycle every 1000 ms.',
      diagramId: 'ard-p-sketch-flow',
    },
    {
      id: 'ard-l05-v3',
      kind: 'DIAGRAM',
      placement: 'MECHANISM',
      title: 'Wiring the external LED on D9',
      caption:
        'D9 → 220 Ω → anode (long leg) → cathode (short leg, flat side) → GND, with the formula panel worked in full: I = (5 − 2)/220 ≈ 13.6 mA < 20 mA ✓. Copy the polarity callouts exactly; a reversed LED is the harmless mistake, a missing resistor is the expensive one.',
      primary: true,
      diagramId: 'ard-d-led-wiring',
    },
  ],
  practicalInterpretation: [
    'setup() vs loop() is a design decision you will make in every sketch: "must this happen once, or keep happening?" Claiming pins, starting the Serial Monitor and setting initial states belong in setup(); anything that reacts, blinks, reads or repeats belongs in loop().',
    'const int ledPin = 9; is small but professional: one named, unchangeable fact at the top. Programmes that repeat the raw number 9 in six places break in five places when the wiring changes.',
    'delay() blocks everything. At 500 ms that is invisible; later, when a sketch must blink AND watch a button, this same delay would make the button feel dead — remember this moment when Lesson 7 introduces timing without blocking.',
  ],
  measurementProcedure: {
    tool: 'DMM',
    steps: [
      'Power the board from USB only and upload the pin-9 sketch from the code card.',
      'With the LED blinking, set the DMM to DC Volts and probe across the LED legs (red on anode side, black on cathode side). Read at the top of a blink; the value holds for 500 ms at a time.',
      'Move the probes across the 220 Ω resistor (one probe each end) and read its voltage the same way.',
      'Probe pin 9 against GND: read once while the LED is lit and once while it is dark.',
      'Optional current check: power down, lift the resistor\'s pin-9 end, and bridge D9 → DMM (DC mA, in series) → resistor, then power up and read the current while the LED is lit.',
      'Compare every reading with the COMPUTED expectations below — small differences are the LED\'s real Vf differing slightly from 2.0 V, not an error in your wiring.',
    ],
    expectedReading:
      'COMPUTED expected readings (from I = (5 − 2)/220 ≈ 13.6 mA; labelled COMPUTED, not bench-tested): across the LED ≈ 2.0 V while lit and ≈ 0 V while dark; across the resistor ≈ 3.0 V while lit; pin 9 vs GND = 5 V (HIGH) and 0 V (LOW) in step with the blink; series current ≈ 13.6 mA while lit, 0 mA while dark. Note the DMM averages a blinking signal if its reading time spans both states — read during one 500 ms half-cycle.',
    safetyPrecautions: [
      'Never measure current with the DMM probes in parallel — current mode is series only, as in Step 5, with power off while rewiring.',
      'USB 5 V only; keep the barrel jack unplugged for all breadboard work in this chapter.',
      'If the LED or resistor becomes warm, power down and re-check: warmth here means the resistor is missing or shorted — the correct circuit runs cold at ≈ 0.04 W in the resistor.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'In Tinkercad Circuits, place an Uno, a breadboard, one red LED and one 220 Ω resistor.',
      'Wire D9 → resistor → LED anode; LED cathode → GND, matching the wiring diagram.',
      'Paste the code card sketch exactly, start the simulation, and confirm a 500 ms on / 500 ms off blink.',
      'In the simulator only, delete the resistor and restart: observe the simulator\'s warning / LED behaviour — this is the safe place to see why the resistor is mandatory.',
    ],
    expectedResult:
      'Simulated LED blinks with a 1000 ms full period; simulated series current computes to ≈ 13.6 mA with the 220 Ω resistor fitted.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'The LED "uses up" the current, so the resistor before it sees more current than the LED does.',
      scientificReality:
        'Parts in series carry exactly the same current everywhere in the loop — here ≈ 13.6 mA through pin, resistor and LED alike. What each part "uses" is voltage: ≈ 3.0 V across the resistor and ≈ 2.0 V across the LED, summing to the 5 V supply (KVL).',
    },
    {
      misconception: 'loop() runs once, like setup(), and the sketch then ends.',
      scientificReality:
        'loop() repeats forever by design: when its last line finishes, it starts again immediately. That is why the LED keeps blinking with no further instructions — and why code placed after an infinite-feeling delay still eventually runs, 500 ms later, every cycle.',
    },
    {
      misconception: 'A resistor is only needed for "big" LEDs; a small LED straight on a pin is fine.',
      scientificReality:
        'Size changes nothing: any LED holds its junction near Vf (≈ 2.0 V red) and will draw whatever current the circuit allows. Without a series resistor the pin can be pushed far beyond the 20 mA guidance toward the 40 mA absolute-maximum damage threshold. The resistor is what sets the current — always fit one per LED.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Sketch uploads, built-in L LED works, but the external LED never lights',
      probableCause: 'LED reversed (cathode toward the pin), or the resistor/LED legs are in the wrong breadboard rows',
      diagnosticCheck: 'Check the long leg (anode) faces the resistor and D9, and the flat side of the LED rim faces GND. Temporarily run Lesson 4\'s pin-13 Blink to prove the board and upload chain are healthy.',
      remedy: 'Turn the LED around and confirm each series part shares a breadboard row with the next; re-upload the pin-9 sketch.',
    },
    {
      symptom: 'Compile fails with "expected \';\' before…" or "expected \'}\'…" errors',
      probableCause: 'A missing semicolon at the end of a statement, or an unbalanced brace in setup()/loop()',
      diagnosticCheck: 'Read the first error line\'s line number in the console; check that line and the one above it for a missing ; and count { and } in the function.',
      remedy: 'Add the missing semicolon or brace. Verify early and often — grammar errors are cheapest in the first minute.',
    },
    {
      symptom: 'LED is very dim or glows constantly instead of blinking',
      probableCause: 'Wrong resistor value (for example 220 kΩ instead of 220 Ω), or the jumper is on the wrong pin while the sketch drives pin 9',
      diagnosticCheck: 'Read the resistor bands (220 Ω = red-red-brown) or measure it with the DMM out of circuit; confirm the jumper lands on D9 and the sketch says const int ledPin = 9;.',
      remedy: 'Fit the correct 220 Ω resistor and match the physical pin to the ledPin constant — change one to agree with the other, never both blindly.',
    },
  ],
  hardwareApplication:
    'This exact circuit — a logic pin, a series resistor, an indicator LED — is the status light on nearly every product you own: router LEDs, charger indicators, car dashboard tell-tales. The setup()/loop() pattern scales unchanged from this one LED to industrial controllers that run the same two functions for years without stopping.',
  practiceQuestions: [
    {
      id: 'q-ard-05-1',
      question: 'A red LED (Vf ≈ 2.0 V) is wired from a 5 V pin through a 220 Ω resistor to GND. What current flows, and is it within the Uno\'s per-pin guidance?',
      options: [
        'About 22.7 mA — just over the guidance, risky.',
        'About 13.6 mA — within the 20 mA guidance. ✓',
        'About 5 mA — too dim to see.',
        'About 2.0 mA — the LED voltage becomes the current.',
      ],
      correctOptionIndex: 1,
      explanation:
        'The resistor drops what the LED does not: 5 − 2.0 = 3.0 V. I = 3.0 V / 220 Ω ≈ 0.0136 A ≈ 13.6 mA, comfortably under the 20 mA per-pin design guidance (40 mA is the absolute-maximum damage threshold, not a target).',
      hint: 'Subtract the LED\'s Vf from 5 V first — Ohm\'s law applies to the resistor\'s voltage, not the full 5 V.',
    },
    {
      id: 'q-ard-05-2',
      question: 'In the pin-9 sketch, pinMode(ledPin, OUTPUT) sits in setup() while digitalWrite sits in loop(). Why is that split correct?',
      options: [
        'pinMode only works in setup() because the compiler requires it there.',
        'Claiming the pin is a one-time configuration (setup runs once); driving it on and off is the repeating behaviour (loop runs forever).',
        'loop() cannot contain pinMode; it would crash the board.',
        'setup() runs after every loop() cycle, so the pin is re-claimed each second.',
      ],
      correctOptionIndex: 1,
      explanation:
        'setup() runs exactly once after power-up or reset — the right home for one-time configuration like pinMode. loop() then repeats forever, which is where the repeating HIGH/delay/LOW/delay behaviour belongs. (pinMode inside loop() would still run, but wastefully re-claiming the pin every cycle.)',
      hint: 'Ask of each line: "once, or forever?" — the answer chooses the function.',
    },
  ],
  masteryCheck: {
    prompt:
      'Explain this lesson\'s sketch and circuit to a beginner as one story: what setup() and loop() each do and how often they run; what pinMode, digitalWrite HIGH/LOW and delay(500) mean electrically; how the LED is wired and why its legs are not interchangeable; and the full calculation that proves the LED current is safe for the pin.',
    rubricCriteria: [
      'States setup() runs once (pinMode claims pin 9 as OUTPUT) and loop() repeats forever (HIGH 500 ms, LOW 500 ms — a 1000 ms cycle).',
      'Translates HIGH = pin at 5 V and LOW = pin at 0 V, and notes delay() blocks the whole programme while it waits.',
      'Wires D9 → 220 Ω → anode (long leg) → cathode (short leg, flat side) → GND, in that order, with the resistor named as the part that sets the current.',
      'Shows I = (5 − 2)/220 ≈ 13.6 mA and compares it with the 20 mA per-pin guidance (and does not cite 40 mA as a target).',
    ],
  },
  sources: [
    {
      id: 'src-ard5-language-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — pinMode, digitalWrite, delay, setup and loop',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard5-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (5 V operation, 20 mA per I/O pin guidance)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard5-328p-datasheet',
      type: 'DATASHEET',
      title: 'Microchip ATmega328P datasheet — absolute maximum DC current per I/O pin 40.0 mA (damage threshold, not a design target)',
      authorOrMfr: 'Microchip',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['lesson-ohms-law', 'res-color-codes-standard-values', 'ard-digital-output-blink'],
  punjabiSummary:
    'Sketch ਦੀ ਬਣਤਰ: ਹਰ Arduino sketch ਵਿੱਚ setup() ਇੱਕ ਵਾਰ ਚੱਲਦਾ ਹੈ ਅਤੇ loop() ਹਮੇਸ਼ਾ ਦੁਹਰਾਉਂਦਾ ਰਹਿੰਦਾ ਹੈ। pinMode ਨਾਲ pin ਨੂੰ OUTPUT ਘੋਸ਼ਿਤ ਕਰਦੇ ਹਾਂ, digitalWrite HIGH ਮਤਲਬ pin ’ਤੇ 5 V ਅਤੇ LOW ਮਤਲਬ 0 V। ਬਾਹਰੀ LED ਲਈ D9 ਤੋਂ 220 Ω resistor ਰਾਹੀਂ LED ਦੇ anode (ਲੰਬੀ ਲੱਤ) ਤੱਕ ਅਤੇ cathode ਤੋਂ GND ਤੱਕ ਤਾਰ ਲਗਾਓ। Current ਦਾ ਹਿਸਾਬ I = (5 − 2)/220 ≈ 13.6 mA ਹੈ, ਜੋ 20 mA ਦੀ safe limit ਤੋਂ ਘੱਟ ਹੈ — resistor ਤੋਂ ਬਿਨਾਂ LED ਕਦੇ ਨਾ ਲਗਾਓ।',
  codeExamples: [
    {
      id: 'ard-l05-ex1',
      title: 'The shape of every sketch — blink an external LED on pin 9',
      code: `// The shape of every Arduino sketch: two required functions.
// setup() runs once; loop() repeats forever.

const int ledPin = 9;   // the external LED is wired to digital pin 9

void setup() {
  pinMode(ledPin, OUTPUT);        // claim pin 9 as an output, once
}

void loop() {
  digitalWrite(ledPin, HIGH);     // pin 9 -> 5 V: LED on
  delay(500);                     // hold for 500 ms
  digitalWrite(ledPin, LOW);      // pin 9 -> 0 V: LED off
  delay(500);                     // hold for 500 ms
}`,
      explanation:
        'This one sketch is both the skeleton of every programme you will write and a working blink for the external LED on pin 9: setup() claims the pin once, loop() drives it HIGH and LOW forever, 500 ms each way. Read it line by line with the notes — every future sketch is this shape with more inside.',
      lineNotes: [
        { line: 'const int ledPin = 9;   // the external LED is wired to digital pin 9', note: 'Name the pin once, at the top. const promises the value never changes; using the name everywhere means rewiring later costs one edit.' },
        { line: 'void setup() {', note: 'setup() runs exactly once after power-up, reset, or upload — the home for one-time configuration.' },
        { line: 'pinMode(ledPin, OUTPUT);        // claim pin 9 as an output, once', note: 'Claims pin 9 as an OUTPUT so digitalWrite can drive it to 5 V or 0 V. Without this line the pin cannot drive the LED properly.' },
        { line: 'void loop() {', note: 'loop() runs immediately after setup() and repeats forever — when its last line finishes, it starts again.' },
        { line: 'digitalWrite(ledPin, HIGH);     // pin 9 -> 5 V: LED on', note: 'HIGH puts 5 V on pin 9. Current flows pin → 220 Ω → LED → GND at ≈ 13.6 mA and the LED lights.' },
        { line: 'delay(500);                     // hold for 500 ms', note: 'Blocks the whole programme for 500 ms, holding the LED on. Nothing else can happen during a delay.' },
        { line: 'digitalWrite(ledPin, LOW);      // pin 9 -> 0 V: LED off', note: 'LOW puts 0 V on pin 9. No voltage across the chain, no current, LED dark.' },
        { line: 'delay(500);                     // hold for 500 ms', note: 'Holds the off state for 500 ms. One full cycle = 500 + 500 = 1000 ms, then loop() restarts at the top.' },
      ],
    },
  ],
};
