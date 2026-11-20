import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 6 — Digital Output: Blink Variations & LED Patterns.
 * Timing figures ONLY from the build brief: chase step 200 ms; SOS dot
 * 200 ms, dash 600 ms, flash gap 200 ms, letter gap 600 ms; SOS signal
 * duration 5.4 s, full repeat cycle 7.0 s. Current scrutiny uses the
 * brief's numbers: one LED on ≈ 13.6 mA; all three on ≈ 41 mA total
 * across 3 pins, each pin still ≈ 13.6 mA. Expected results are
 * COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_6_DIGITAL_OUTPUT_BLINK: ArduinoLesson = {
  id: 'ard-digital-output-blink',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Digital Output: Blink Variations & LED Patterns',
  shortDescription:
    'One LED blinking was grammar; three LEDs are sentences. Drive D8, D9 and D10 — each with its own 220 Ω resistor — first as a 200 ms chase written with an array and a for loop, then spell SOS in Morse with a helper function, and check the timing (5.4 s signal, 7.0 s cycle) and currents (13.6 mA per pin, ≈ 41 mA all-on) before you run either.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Wire three LEDs on D8, D9 and D10, each with its own 220 Ω series resistor to GND, and explain why one shared resistor fails.',
    'Use an array (const int ledPins[3] = {8, 9, 10}) and for loops to configure and chase three outputs with 200 ms steps instead of copy-pasting code.',
    'Write and call a helper function, flash(int durationMs), to spell SOS (··· −−− ···) with dot 200 ms, dash 600 ms, and correct gaps.',
    'Verify a pattern on paper before running it: SOS signal duration 5.4 s, full repeat cycle 7.0 s; one LED on ≈ 13.6 mA, all three on ≈ 41 mA in total with each pin still at ≈ 13.6 mA.',
  ],
  prerequisites: ['ard-sketch-anatomy', 'ard-ide-first-upload'],
  whyItMatters:
    'Real products are patterns, not single blinks: washing-machine indicators sweep, traffic lights sequence, warning beacons flash codes. This lesson teaches the two tools that turn one output into many — arrays with for loops, and your own helper functions — plus the two audits every multi-output design needs: a timing audit (does the pattern take as long as I think?) and a current audit (what does each pin carry, and what do they carry together?). It also kills a classic beginner shortcut, the shared resistor, with physics rather than opinion.',
  intuitionAnalogy:
    'Think of the three LEDs as three street performers on a pavement, each with their own collecting hat (resistor). In the chase, a spotlight passes from one to the next every 200 ms — one performer lit at a time, each hat collecting the same steady stream. Now imagine forcing all three to share ONE hat between them: whoever steps forward first grabs nearly everything, the others get leftovers, and if one performer goes home the sharing changes for everyone left. That is exactly a shared resistor: LEDs in parallel do not share current fairly, because the one with the slightly lower forward voltage hogs it. One hat — one resistor — per performer, always.',
  microscopicPhysics:
    'Each LED branch is the Lesson 5 loop repeated: pin at 5 V, resistor dropping ≈ 3.0 V, LED junction dropping ≈ 2.0 V while its falling electrons emit photons, ≈ 13.6 mA flowing. The branches are in parallel between the 5 V logic and GND, so each branch\'s current is set by its own resistor alone — currents add at the supply, voltages do not divide between branches. In the chase only one branch conducts at a time, so the board supplies ≈ 13.6 mA. If all three pins are HIGH together, three independent 13.6 mA streams flow at once: ≈ 41 mA in total leaves the 5 V rail, but — this is the point — each ATmega328P pin still carries only its own 13.6 mA, inside the 20 mA per-pin guidance. Parallel branches share the supply, never each other\'s current.',
  formalDefinition:
    'A digital output pattern is a timed sequence of HIGH/LOW states across two or more pins. With one series resistor R per LED branch, branch current is I = (V_pin − V_f)/R independently of the other branches; total supply current is the sum of the conducting branches. A chase is a pattern in which exactly one output is HIGH at a time, stepped by a fixed delay; a coded pattern such as Morse SOS (··· −−− ···) encodes symbols as timed HIGH durations (dot 200 ms, dash 600 ms) separated by defined gaps, and is most clearly written with a helper function that performs one flash of a caller-chosen duration.',
  coreTheory:
    'Two sketches, two ideas, one wiring. THE WIRING (see the chase wiring diagram): LEDs on D8, D9 and D10; each pin → its own 220 Ω resistor → its LED anode → cathode → GND. One resistor per LED is a rule, not a preference: with a single shared resistor feeding parallel LEDs, the total current is set once, but it splits unevenly — the LED with the lowest Vf takes the largest share and runs over-bright while the others starve, and the split changes again if one LED is removed or fails. Separate resistors make every branch the identical, predictable Lesson 5 circuit. (1) THE CHASE — arrays and for loops. Three pins invite copy-paste code; refuse it. const int ledPins[3] = {8, 9, 10}; stores the pin numbers in one list, and a for loop walks the list: in setup(), for (int i = 0; i < 3; i++) pinMode(ledPins[i], OUTPUT); claims all three pins in three lines. In loop(), the same walk drives each LED HIGH, waits 200 ms, drives it LOW and moves on — a 200 ms step, a 600 ms full sweep, one LED lit at any instant. Change the pattern by editing the list or the delay, not by hunting through pasted blocks. (2) SOS — your first function. Morse SOS is three dots, three dashes, three dots. Writing nine near-identical flash blocks begs for a helper: void flash(int durationMs) turns pin 9\'s LED on, delays for the caller\'s duration, turns it off, and adds the standard 200 ms gap between flashes. loop() then reads like the code it sends: flash(200) three times for S, flash(600) three times for O, flash(200) three times for S, with an extra delay(400) after each letter so the total letter gap is 200 + 400 = 600 ms, and a final delay(1400) rest before repeating. The SOS build reuses the single pin-9 LED circuit from Lesson 5 — same wiring, new behaviour, because behaviour lives in code. (3) THE TIMING AUDIT (worked example): the signal itself — first flash start to last flash end — lasts 5.4 s; the full repeat cycle including the rest pause is 7.0 s. If your observed pattern disagrees, your gaps are wrong, not the board. (4) THE CURRENT AUDIT: chase running, one LED on → ≈ 13.6 mA total. All three forced on → ≈ 41 mA total across three pins, each pin still at its own safe 13.6 mA. Both audits pass before either sketch earns an upload.',
  mathematicalModel: [
    {
      id: 'eq-ard6-sos-timing',
      name: 'SOS Signal Duration (Morse Timing Audit)',
      latex: 'T_{\\text{SOS}} = T_S + T_{\\text{gap}} + T_O + T_{\\text{gap}} + T_S = 1000 + 600 + 2200 + 600 + 1000 = 5400\\ \\text{ms} \\approx 5.4\\ \\text{s}',
      plain: 'SOS signal = S (1000 ms) + 600 + O (2200 ms) + 600 + S (1000 ms) = 5400 ms ≈ 5.4 s; full cycle with rest pause = 7.0 s',
      variables: [
        { symbol: 'T_S', meaning: 'One letter S: 3 dots (200 ms each) + 2 internal gaps (200 ms each) = 600 + 400', unit: 'Milliseconds (1000 ms)' },
        { symbol: 'T_O', meaning: 'One letter O: 3 dashes (600 ms each) + 2 internal gaps (200 ms each) = 1800 + 400', unit: 'Milliseconds (2200 ms)' },
        { symbol: 'T_{\\text{gap}}', meaning: 'Gap between letters (200 ms end-of-flash gap + 400 ms extra delay in the sketch)', unit: 'Milliseconds (600 ms)' },
        { symbol: 'T_{\\text{SOS}}', meaning: 'Signal duration, first flash start to last flash end (excludes the final rest pause)', unit: 'Seconds (≈ 5.4 s)' },
      ],
      workedSubstitution:
        'Dots and dashes from the brief: dot 200 ms, dash 600 ms, gap between flashes 200 ms, letter gap 600 ms. S = 3×200 + 2×200 = 1000 ms. O = 3×600 + 2×200 = 2200 ms. Total signal = 1000 + 600 + 2200 + 600 + 1000 = 5400 ms ≈ 5.4 s. Add the sketch\'s trailing gaps and 1400 ms rest pause and one full loop() cycle = 7000 ms = 7.0 s.',
      result: 'SOS signal ≈ 5.4 s; full repeat cycle = 7.0 s',
    },
    {
      id: 'eq-ard6-parallel-current',
      name: 'Parallel LED Branches: Currents Add, Pins Stay Independent',
      latex: 'I_{\\text{total}} = I_8 + I_9 + I_{10} = 3 \\times \\frac{5 - 2}{220} \\approx 3 \\times 13.6\\ \\text{mA} \\approx 41\\ \\text{mA}',
      plain: 'All-on total = 3 × 13.6 mA ≈ 41 mA; each pin still carries only its own 13.6 mA (< 20 mA guidance)',
      variables: [
        { symbol: 'I_8, I_9, I_{10}', meaning: 'Current in each LED branch (D8, D9, D10), each set by its own 220 Ω resistor', unit: 'Milliamperes (≈ 13.6 mA each)' },
        { symbol: 'I_{\\text{total}}', meaning: 'Sum drawn from the 5 V rail when all three LEDs are on together', unit: 'Milliamperes (≈ 41 mA)' },
      ],
      workedSubstitution:
        'Per branch (Lesson 5): I = (5 − 2)/220 ≈ 13.6 mA. Chase (one on at a time): total = 13.6 mA. All on: total = 13.6 + 13.6 + 13.6 ≈ 40.9 ≈ 41 mA, while every individual pin remains at 13.6 mA — under the 20 mA per-pin guidance, because the guidance applies per pin, and parallel branches do not stack their current through one pin.',
      result: 'One-on ≈ 13.6 mA; all-on ≈ 41 mA total, 13.6 mA per pin ✓',
    },
  ],
  derivationSteps: [
    'Time one flash as the sketch executes it: flash(d) = d ms on + 200 ms off-gap. A dot costs 400 ms of cycle time; a dash costs 800 ms.',
    'Build letter S from flashes: 3 dots = 3 × 400 = 1200 ms of cycle time; the signal-only view (excluding the trailing gap after the last dot) is 3 × 200 on + 2 × 200 between = 1000 ms.',
    'Build letter O: 3 dashes = 3 × 800 = 2400 ms cycle time; signal-only = 3 × 600 on + 2 × 200 between = 2200 ms.',
    'Assemble the signal duration (first flash start → last flash end): S 1000 + letter gap 600 + O 2200 + letter gap 600 + S 1000 = 5400 ms ≈ 5.4 s.',
    'Assemble the full cycle the way loop() actually runs it: S flashes 1200 + extra 400 + O flashes 2400 + extra 400 + S flashes 1200 + rest 1400 = 7000 ms = 7.0 s. The two numbers answer two different questions — signal length vs repeat period — and the lesson keeps them separate on purpose.',
    'Audit the chase timing the same way: 3 steps × 200 ms = 600 ms per full sweep, one LED on at a time, so average and peak supply current are both just one branch: ≈ 13.6 mA.',
  ],
  assumptions: [
    'All LEDs are red with Vf ≈ 2.0 V and each branch uses 220 Ω, so every branch repeats the Lesson 5 numbers exactly.',
    'Morse timing uses the brief\'s teaching values (dot 200 ms, dash = 3 × dot = 600 ms) rather than a words-per-minute standard.',
    'Expected timings and currents are COMPUTED from the sketch delays and Ohm\'s law, and the pattern behaviour is SIMULATED — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'Before uploading the SOS sketch, audit it completely on paper. (a) How long is the SOS signal itself, from the start of the first dot to the end of the last dot? (b) How long is one full loop() cycle before the signal repeats? (c) During the dashes, how much current does pin 9 carry, and how does it compare with the chase running at the same moment on pins 8–10 (hypothetically, if both ran)?',
    givenValues: {
      'Dot': '200 ms',
      'Dash': '600 ms',
      'Gap between flashes': '200 ms',
      'Letter gap': '600 ms (200 ms flash gap + 400 ms extra delay)',
      'Rest pause': '1400 ms',
      'Branch current': '≈ 13.6 mA per LED (220 Ω, red LED)',
    },
    stepByStepSolution: [
      'Step 1: Letter S, signal view: 3 dots on (3 × 200 = 600 ms) + 2 gaps between them (2 × 200 = 400 ms) = 1000 ms.',
      'Step 2: Letter O, signal view: 3 dashes on (3 × 600 = 1800 ms) + 2 gaps (2 × 200 = 400 ms) = 2200 ms.',
      'Step 3: Signal total: S 1000 + letter gap 600 + O 2200 + letter gap 600 + S 1000 = 5400 ms ≈ 5.4 s. (Answer a.)',
      'Step 4: Full cycle, execution view — every flash() also appends its 200 ms gap, and loop() adds its delays: S (3 × (200+200) = 1200) + 400 + O (3 × (600+200) = 2400) + 400 + S (1200) + rest 1400 = 7000 ms = 7.0 s. (Answer b.)',
      'Step 5: Pin 9 during a dash carries exactly one branch current: (5 − 2)/220 ≈ 13.6 mA — the dash is longer in time, not larger in current; digitalWrite HIGH is the same 5 V for a dot or a dash. (Answer c, first half.)',
      'Step 6: A chase on three pins peaks at one LED on = ≈ 13.6 mA total; even if all three chase LEDs and the SOS LED were on together, the total would be 4 × 13.6 ≈ 54 mA spread across four pins, each pin still at 13.6 mA — per-pin guidance is a per-pin audit, and it passes.',
    ],
    finalAnswer: 'SOS signal = 5.4 s; full repeat cycle = 7.0 s; pin current is ≈ 13.6 mA for dots and dashes alike — duration changes, current does not',
  },
  circuitDiagram: {
    title: 'Chase Wiring: Three LEDs on D8, D9, D10 — One Resistor Each',
    circuitId: 'ard-l06-chase-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  D8 ----[ 220 ohm ]---- LED1 anode   cathode ---- GND
  D9 ----[ 220 ohm ]---- LED2 anode   cathode ---- GND
  D10 ---[ 220 ohm ]---- LED3 anode   cathode ---- GND

  Three INDEPENDENT Lesson-5 branches in parallel.
  Per branch: I = (5 - 2) / 220 = 13.6 mA.
  Chase (one on): total 13.6 mA.  All on: total 3 x 13.6 = 41 mA,
  each pin still only 13.6 mA.  NEVER one shared resistor.`,
    schematicNodes: ['D8 + 220 Ω + LED1', 'D9 + 220 Ω + LED2', 'D10 + 220 Ω + LED3', 'Common GND Rail'],
    diagramExplanation: {
      whatItRepresents: 'Three identical, independent LED branches in parallel — the Lesson 5 circuit tripled, not redesigned.',
      keyParts: ['Pins D8/D9/D10', 'Three separate 220 Ω resistors', 'Three LEDs with correct polarity', 'Shared GND return'],
      signalRelationships: 'Each pin controls only its own branch. Currents add at the supply (max ≈ 41 mA all-on) but no pin ever carries another branch\'s current.',
      whatToNotice: 'The GND rail is shared legitimately — ground is a return, not a current-setting part. The resistor is the current-setting part, and it is never shared.',
      commonMistake: 'Saving two resistors by joining all three anodes through one 220 Ω resistor: current then splits unevenly by Vf, one LED hogs, and removing one LED over-drives the rest.',
    },
  },
  visuals: [
    {
      id: 'ard-l06-v1',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Chase wiring: three pins, three resistors',
      caption:
        'D8, D9 and D10 each drive their own complete Lesson 5 branch — own 220 Ω resistor, own LED, common GND. The panel keeps both current audits side by side: one-at-a-time 13.6 mA; all-on 3 × 13.6 ≈ 41 mA total, each pin still 13.6 mA.',
      primary: true,
      diagramId: 'ard-d-chase-wiring',
    },
    {
      id: 'ard-l06-v2',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'SOS timing, drawn to scale',
      caption:
        'Timing bars for ··· −−− ··· with the brief\'s exact figures: dot 200 ms, dash 600 ms, gap between flashes 200 ms, letter gap 600 ms. The signal — first flash start to last flash end — totals 5.4 s; the sketch\'s full repeat cycle, rest pause included, is 7.0 s.',
      diagramId: 'ard-p-sos-timing',
    },
    {
      id: 'ard-l06-v3',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'A traffic light on the board itself — and what we do differently',
      caption:
        'Red, yellow and green LEDs plugged straight into an Uno\'s pins 11, 12 and 13 — a traffic light squeezed onto the board itself. Look closely and learn from it honestly: in this photo the LEDs are plugged in WITHOUT series resistors, which this course never does — our builds always add one 220 Ω resistor per LED, and Lesson 15 builds this same traffic light properly on a breadboard.',
      photo: {
        src: '/photos/ard-l06-traffic-light.jpg',
        alt: 'Red, yellow and green LEDs plugged straight into an Uno\'s pins 11, 12 and 13 — a traffic light squeezed onto the board itself',
        fileName: 'Arduino semaforo no-breadboard.jpg',
        credit: 'Mattruffoni',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_semaforo_no-breadboard.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'Arrays + for loops are how real firmware scales: a 16-LED bar graph is the chase sketch with a longer list, not sixteen pasted blocks. When a pattern is data (a list of pins, a list of durations), changing the pattern means changing data.',
    'flash(int durationMs) is the shape of all good embedded code: name the repeated action once, parameterise what varies (here, duration), and let the main loop read like the specification — S is visibly three short flashes because the code literally says so three times.',
    'Keep the two audits as habits: timing audit (add up every delay on the path; know your signal length and your cycle length as separate numbers) and current audit (per pin first, then total). Both are paper exercises that take two minutes and prevent the two most common multi-LED failures.',
  ],
  measurementProcedure: {
    tool: 'Phone stopwatch + observation (DMM optional)',
    steps: [
      'Wire the three chase branches (D8/D9/D10, one 220 Ω resistor each) and upload the chase sketch.',
      'Observe one full sweep: each LED should light alone, in pin order, stepping evenly. A full sweep is COMPUTED to take 3 × 200 ms = 600 ms.',
      'Time ten full sweeps with a stopwatch: COMPUTED expectation 10 × 600 ms = 6.0 s.',
      'Rewire to the single pin-9 LED (Lesson 5 circuit) and upload the SOS sketch.',
      'Time one SOS signal from the first flash to the last flash ending: COMPUTED expectation ≈ 5.4 s. Time the silent rest until the signal restarts: full cycle COMPUTED at 7.0 s, so the dark rest after the last dot is 7.0 − 5.4 = 1.6 s (the final 200 ms flash gap + 1400 ms pause).',
      'Optional: hold all three chase LEDs on with a test edit in the simulator and confirm the COMPUTED total of ≈ 41 mA is a sum of three independent 13.6 mA branches, not 41 mA through any single pin.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): chase step 200 ms, full sweep 600 ms, ten sweeps 6.0 s; SOS signal 5.4 s, full repeat cycle 7.0 s; branch current ≈ 13.6 mA per LED, all-on total ≈ 41 mA across three pins.',
    safetyPrecautions: [
      'One resistor per LED, always — including while experimenting. The no-resistor arrangement in the APPLICATION photo is shown as a caution, not a method.',
      'Power down (unplug USB) before moving jumpers between the chase wiring and the pin-9 SOS wiring.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the chase circuit in Tinkercad: three red LEDs on D8/D9/D10, each with its own 220 Ω resistor to GND.',
      'Paste the chase sketch exactly and run it; confirm the 200 ms stepping order 8 → 9 → 10.',
      'Replace the code with the SOS sketch, rewire in the simulator to the single pin-9 LED, and run; check the pattern against the timing diagram (signal ≈ 5.4 s).',
      'In the simulator only, try the shared-resistor shortcut on the chase circuit and observe the uneven brightness — the safe place to watch the rule being broken.',
    ],
    expectedResult:
      'Simulated chase steps at 200 ms per LED (600 ms per sweep); simulated SOS reproduces the 5.4 s signal inside a 7.0 s repeat cycle.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'One 220 Ω resistor can be shared by several parallel LEDs if they are identical LEDs from the same pack.',
      scientificReality:
        '"Identical" LEDs still differ slightly in forward voltage, and parallel branches divide current by their Vf, not equally: the lowest-Vf LED hogs current and runs hottest and brightest, the others dim, and if one branch is removed the survivors\' current jumps. One resistor per LED makes every branch independently set at ≈ 13.6 mA — identical behaviour by construction, not by luck.',
    },
    {
      misconception: 'Three LEDs on together means 41 mA flows through one pin, breaking the 20 mA rule.',
      scientificReality:
        'The ≈ 41 mA is a total drawn from the 5 V rail, split across three pins. Each pin carries only its own branch\'s ≈ 13.6 mA, which is what the 20 mA per-pin guidance limits. Per-pin current and total supply current are different audits; confusing them either bans safe circuits or blesses dangerous ones.',
    },
    {
      misconception: 'A dash needs "more power" than a dot because it stays on longer.',
      scientificReality:
        'A HIGH pin is 5 V whether it lasts 200 ms or 600 ms; the branch current is ≈ 13.6 mA in both cases. The dash uses more energy (power × time), not more current — Morse timing lives entirely in durations, which is why a single flash(durationMs) function can send both.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'In the chase, two LEDs light together or the order is wrong',
      probableCause: 'Jumpers landed on neighbouring-but-wrong pins (for example D9 and D10 swapped), or two anodes share a breadboard row',
      diagnosticCheck: 'Compare the wiring pin by pin against the array in the sketch: ledPins[3] = {8, 9, 10} must meet D8, D9, D10 in that order; each anode must sit in its own row.',
      remedy: 'Move the jumpers to match the array (or edit the array to match a deliberate rewiring — one source of truth, changed in one place).',
    },
    {
      symptom: 'One chase LED is much brighter than the others and another is dim',
      probableCause: 'The bright branch is missing its resistor (or it is shorted by a stray jumper), or the branches were wired through one shared resistor',
      diagnosticCheck: 'Power down and count resistors: there must be exactly three 220 Ω resistors, one in series with each LED. Measure each out of circuit if the bands are unclear.',
      remedy: 'Rewire to the diagram: pin → own 220 Ω → own LED → GND, for all three branches.',
    },
    {
      symptom: 'SOS sounds wrong: letters run together or the pattern feels far longer than expected',
      probableCause: 'The extra delay(400) letter-gap lines were deleted, or the final rest delay was changed, breaking the audited timing',
      diagnosticCheck: 'Re-run the paper audit: signal should total 5400 ms and the cycle 7000 ms. Check loop() still has delay(400) after the S and O groups and delay(1400) at the end.',
      remedy: 'Restore the gap lines exactly as in the code card — flash() itself supplies only the 200 ms between-flash gap; letter gaps are loop()\'s job.',
    },
  ],
  hardwareApplication:
    'Chase and coded-flash patterns run real hardware everywhere: LED chasers in signage, sequenced indicators on machinery, and beacon identifiers that flash a code like SOS. The traffic-light photo points forward — Lesson 15 rebuilds that traffic light properly on a breadboard, with one resistor per LED and a state sequence instead of a simple chase.',
  practiceQuestions: [
    {
      id: 'q-ard-06-1',
      question: 'All three chase LEDs are switched on at the same time. What current does pin D9 carry, and what total current leaves the 5 V rail?',
      options: [
        'D9 carries ≈ 41 mA; total ≈ 41 mA — the pin is overloaded.',
        'D9 carries ≈ 13.6 mA; total ≈ 41 mA across the three pins.',
        'D9 carries ≈ 4.5 mA; total ≈ 13.6 mA shared three ways.',
        'D9 carries ≈ 20 mA; total ≈ 60 mA.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Parallel branches are independent: each pin drives its own 220 Ω + LED branch at (5 − 2)/220 ≈ 13.6 mA. Totals add at the supply — 3 × 13.6 ≈ 41 mA — but no pin carries another branch\'s current, so every pin stays within the 20 mA guidance.',
      hint: 'Per-pin current and total current are two different audits. Which one does the 20 mA rule govern?',
    },
    {
      id: 'q-ard-06-2',
      question: 'Using dot 200 ms, dash 600 ms, flash gap 200 ms and letter gap 600 ms, how long is the SOS signal from the first flash\'s start to the last flash\'s end?',
      options: [
        'About 3.2 s — just the dots and dashes added up.',
        'About 7.0 s — the full repeat cycle including the rest pause.',
        'About 5.4 s — S (1000 ms) + gap (600) + O (2200 ms) + gap (600) + S (1000 ms).',
        'About 6.0 s — nine flashes at an average of 400 ms plus gaps.',
      ],
      correctOptionIndex: 2,
      explanation:
        'S = 3 dots + 2 internal gaps = 600 + 400 = 1000 ms. O = 3 dashes + 2 internal gaps = 1800 + 400 = 2200 ms. Signal = 1000 + 600 + 2200 + 600 + 1000 = 5400 ms ≈ 5.4 s. The 7.0 s figure is the full cycle including the trailing gaps and the 1400 ms rest pause — a different measurement.',
      hint: 'Count the gaps inside each letter as well as between letters — but stop the clock when the last dot ends.',
    },
  ],
  masteryCheck: {
    prompt:
      'Defend this lesson\'s two builds like an engineer signing them off: justify one resistor per LED against the shared-resistor shortcut; explain how the array + for loop replaces copy-pasted pin code; show how flash(durationMs) makes loop() read like the Morse it sends; and present both audits — SOS timing (signal vs full cycle) and current (per pin vs total) — with numbers.',
    rubricCriteria: [
      'Explains that parallel LEDs share current unevenly by Vf under a shared resistor, so each LED gets its own 220 Ω branch fixed at ≈ 13.6 mA.',
      'Shows setup() and loop() walking ledPins[3] = {8, 9, 10} with for loops, and names the 200 ms chase step (600 ms per sweep).',
      'Describes flash(int durationMs) as one named action with the variable part passed in, including its built-in 200 ms gap and loop()\'s extra 400 ms that completes the 600 ms letter gap.',
      'States both timing figures distinctly — SOS signal 5.4 s, full repeat cycle 7.0 s — and both current figures — 13.6 mA per pin, ≈ 41 mA all-on total — with the 20 mA per-pin guidance applied to the right one.',
    ],
  },
  sources: [
    {
      id: 'src-ard6-language-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — digitalWrite, delay, for loops, arrays and user-defined functions',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard6-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (5 V operation, 20 mA per I/O pin guidance)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-sketch-anatomy'],
  punjabiSummary:
    'LED Patterns: ਤਿੰਨ LEDs ਨੂੰ D8, D9 ਅਤੇ D10 ’ਤੇ ਲਗਾਓ, ਪਰ ਹਰ LED ਲਈ ਆਪਣਾ ਵੱਖਰਾ 220 Ω resistor ਜ਼ਰੂਰ ਲਗਾਓ — ਇੱਕ shared resistor ਨਾਲ current ਬਰਾਬਰ ਨਹੀਂ ਵੰਡਦਾ। Array ਅਤੇ for loop ਨਾਲ 200 ms ਦੇ step ’ਤੇ chase pattern ਬਣਦਾ ਹੈ। SOS ਲਈ flash() ਨਾਂ ਦੀ helper function ਵਰਤੋ: dot 200 ms, dash 600 ms; ਪੂਰਾ SOS signal 5.4 second ਦਾ ਹੈ ਅਤੇ full cycle 7.0 second ਦਾ। ਇੱਕ LED ’ਤੇ current ≈ 13.6 mA ਹੈ; ਤਿੰਨੋਂ ਇਕੱਠੇ ਚੱਲਣ ’ਤੇ ਕੁੱਲ ≈ 41 mA ਬਣਦਾ ਹੈ, ਪਰ ਹਰ pin ’ਤੇ ਫਿਰ ਵੀ ਸਿਰਫ਼ 13.6 mA ਹੀ ਰਹਿੰਦਾ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l06-ex1',
      title: 'Chase: three LEDs take turns',
      code: `// Chase: three LEDs on pins 8, 9 and 10 take turns lighting.
// Each LED has its OWN 220 ohm resistor to GND.

const int ledPins[3] = {8, 9, 10};

void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(ledPins[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(ledPins[i], HIGH);   // this LED on
    delay(200);
    digitalWrite(ledPins[i], LOW);    // this LED off, then the next one
  }
}`,
      explanation:
        'The pin numbers live in one array, and for loops do the walking: setup() claims all three pins, loop() lights each in turn for 200 ms. One LED is on at a time, so the running current is a single branch — ≈ 13.6 mA — and a full sweep takes 3 × 200 = 600 ms.',
      lineNotes: [
        { line: 'const int ledPins[3] = {8, 9, 10};', note: 'The pattern as data: three pin numbers in one list. Add a fourth LED by extending this list and the loop limit — no new blocks of code.' },
        { line: 'for (int i = 0; i < 3; i++) {', note: 'In setup(), the loop counts i = 0, 1, 2 — once per list entry — so the body below runs once per pin.' },
        { line: 'pinMode(ledPins[i], OUTPUT);', note: 'ledPins[i] means "the pin at position i": pins 8, 9 and 10 are each claimed as OUTPUT in turn.' },
        { line: 'digitalWrite(ledPins[i], HIGH);   // this LED on', note: 'In loop(), the same walk now drives: this LED\'s pin goes to 5 V and its branch carries ≈ 13.6 mA.' },
        { line: 'delay(200);', note: 'The chase step: 200 ms per LED, 600 ms per full sweep. One number sets the speed of the whole pattern.' },
        { line: 'digitalWrite(ledPins[i], LOW);    // this LED off, then the next one', note: 'This LED off before the loop advances — that is what makes it a chase (one at a time) rather than a build-up.' },
      ],
    },
    {
      id: 'ard-l06-ex2',
      title: 'SOS: a function that blinks',
      code: `// SOS in Morse code on the LED wired to pin 9 (with its 220 ohm resistor).
// Dot = 200 ms, dash = 600 ms, gap between flashes = 200 ms,
// gap between letters = 600 ms. One full SOS takes about 5.4 seconds.

const int ledPin = 9;

void flash(int durationMs) {
  digitalWrite(ledPin, HIGH);
  delay(durationMs);
  digitalWrite(ledPin, LOW);
  delay(200);                 // gap between flashes
}

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  // S: three dots
  flash(200); flash(200); flash(200);
  delay(400);                 // extra 400 ms -> 600 ms letter gap in total
  // O: three dashes
  flash(600); flash(600); flash(600);
  delay(400);
  // S: three dots
  flash(200); flash(200); flash(200);
  delay(1400);                // pause before the whole signal repeats
}`,
      explanation:
        'A helper function, flash(), performs one flash of any duration plus the standard 200 ms gap, so loop() reads exactly like the signal it sends: three short flashes, three long, three short. The SOS signal itself lasts ≈ 5.4 s; with the final rest pause the full repeat cycle is 7.0 s.',
      lineNotes: [
        { line: 'const int ledPin = 9;', note: 'SOS reuses the Lesson 5 build: one LED on pin 9 with its 220 Ω resistor. New behaviour, same wiring.' },
        { line: 'void flash(int durationMs) {', note: 'Your own function: flash takes one input, durationMs — how long this flash stays on. Everything that varies is passed in; everything fixed stays inside.' },
        { line: 'digitalWrite(ledPin, HIGH);', note: 'Flash starts: pin 9 to 5 V, LED on at ≈ 13.6 mA — the same current for a dot or a dash.' },
        { line: 'delay(durationMs);', note: 'Hold for the caller\'s duration: 200 ms makes a dot, 600 ms makes a dash. One function sends both symbols.' },
        { line: 'digitalWrite(ledPin, LOW);', note: 'Flash ends: pin back to 0 V.' },
        { line: 'delay(200);                 // gap between flashes', note: 'Every flash carries the standard 200 ms gap after it — callers never have to remember it.' },
        { line: 'flash(200); flash(200); flash(200);', note: 'Letter S: three dots. Written on one line so the letter reads as one group.' },
        { line: 'delay(400);                 // extra 400 ms -> 600 ms letter gap in total', note: 'flash() already added 200 ms; this extra 400 ms completes the 600 ms gap between letters.' },
        { line: 'flash(600); flash(600); flash(600);', note: 'Letter O: three dashes, same function, longer duration.' },
        { line: 'delay(1400);                // pause before the whole signal repeats', note: 'The rest pause. Signal 5.4 s + trailing gap and this pause = the 7.0 s full repeat cycle.' },
      ],
    },
  ],
};
