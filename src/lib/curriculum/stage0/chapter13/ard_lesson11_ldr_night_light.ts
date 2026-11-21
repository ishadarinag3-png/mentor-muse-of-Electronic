import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 11 — LDR: Light Sensing with a Divider.
 * Numbers ONLY from the build brief (GL5528 datasheet + coordinator
 * circuit tests): divider points 946 Ω→935, 3768 Ω→743, 15 kΩ→409,
 * 59.7 kΩ→146, 1 MΩ→10 counts; thresholds 200 ⇔ 41.2 kΩ ⇔ ≈1.9 lux,
 * 300 ⇔ 24.1 kΩ ⇔ ≈4.5 lux (gamma MODEL, midpoint cell); hysteresis
 * trace 6 changes single-threshold vs 2 with 200/300. Lux figures are
 * ALWAYS labelled gamma-model estimates. Expected results are
 * COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_11_LDR_NIGHT_LIGHT: ArduinoLesson = {
  id: 'ard-ldr-night-light',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'LDR: Light Sensing with a Divider',
  shortDescription:
    'An arduino light sensor from one honest component: a GL5528 LDR (photoresistor) whose resistance falls from ≥ 1 MΩ in darkness to 10–20 kΩ at 10 lux. Wire it as the top of a divider over a fixed 10 kΩ resistor, read the node on A0 — bright ≈ 935 counts, 10 lux = 409 counts, dark ≈ 10 counts (simulated) — and switch a night light with two thresholds, 200 and 300, so dusk cannot make it flicker. Lux figures here are gamma-model estimates, and the thresholds are calibration starting points, not physics constants.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Explain how an LDR (photoresistor) works — light frees charge carriers in its CdS track, so resistance falls as light rises — quoting the GL5528 figures: 10–20 kΩ at 10 lux, ≥ 1 MΩ dark, gamma 0.6.',
    'Wire the divider 5 V → LDR → A0 node → 10 kΩ → GND and predict the count at any light level from the divider equation, checking against the simulated points (935 / 743 / 409 / 146 / 10).',
    'Convert a count threshold back into an LDR resistance (count 200 ⇔ 41.2 kΩ; count 300 ⇔ 24.1 kΩ) and state the matching light levels (≈ 1.9 lux and ≈ 4.5 lux) as gamma-model estimates that move with the part\'s 10–20 kΩ spread.',
    'Implement hysteresis with two thresholds (ON below 200, OFF above 300, hold between) and explain, from the computed dusk trace, why it cuts LED state changes from 6 to 2.',
  ],
  prerequisites: ['ard-analog-input-adc', 'lesson-voltage-dividers'],
  whyItMatters:
    'Automatic lights, solar trackers, plant monitors and camera exposure meters all begin with the same question: how bright is it? The LDR is the simplest honest answer — one component whose resistance IS the measurement — and pairing it with a fixed resistor in a divider is the universal trick for turning any resistance-changing sensor into a voltage an ADC can read. This lesson also teaches the two professional habits that separate a demo from a device: hysteresis, so a hovering input cannot chatter the output, and calibration humility — the datasheet itself gives a range (10–20 kΩ at 10 lux), so thresholds are starting points you tune, never constants you worship.',
  intuitionAnalogy:
    'Think of the LDR as a garden gate whose width is set by the sun: in bright light the gate swings wide (low resistance — water flows easily), at dusk it narrows, and in darkness it is nearly shut (≥ 1 MΩ). The divider is two gates in series across a water main — the LDR gate on top, a fixed 10 kΩ gate below — and the pressure at the tap between them (the A0 node) tells you how the two compare. Wide top gate: the tap sits near full pressure (count high). Shut top gate: the tap drains toward zero through the bottom gate (count low). You never measure the gate directly; you measure the tap and infer the gate. Hysteresis is the caretaker\'s rule for the porch light: turn it on when the street is properly dark, off when it is properly light, and in between, leave it as it was — no flickering at every passing cloud.',
  microscopicPhysics:
    'The GL5528 is a cadmium-sulfide (CdS) photoresistor: the brown serpentine track visible in the photo is a semiconductor whose dark carrier population is tiny, so dark resistance is ≥ 1 MΩ (datasheet value, measured 10 s after light is removed). Photons with energy above the band gap create electron–hole pairs; more light means more free carriers means lower resistance — at 10 lux the datasheet specifies 10–20 kΩ. The relationship is a power law, not a straight line: resistance falls by the gamma factor 0.6 per decade of light, which is why the model in this lesson is R(L) = 15 kΩ × (L/10)^(−0.6), using the range midpoint 15 kΩ at 10 lux. The response is also leisurely by electronic standards — 20 ms rise, 30 ms decay — perfectly matched to daylight changing over minutes, and the spectral peak at 540 nm sits near the human eye\'s own peak, which is why LDRs feel "right" for lighting control. In the divider the LDR passes at most 0.457 mA in bright light (computed), dissipating a worst case of 0.625 mW — far under its 100 mW rating, so the sensor measures the light without being heated by its own circuit.',
  formalDefinition:
    'An LDR (light-dependent resistor, photoresistor) is a two-terminal component whose resistance decreases as incident light increases, following a power law R(L) = R_10 × (L/10)^(−γ) with γ ≈ 0.6 for the GL5528 (R_10 = 10–20 kΩ at 10 lux; dark resistance ≥ 1 MΩ). Read through a voltage divider with the LDR on top and a fixed resistor R_f to GND, the node voltage is V = 5 × R_f/(R_LDR + R_f), converted by the ADC to count = V × 1024/5. Hysteresis is a control rule with two thresholds — switch at the lower one in one direction, at the upper one in the other, and hold state between them — used to prevent output chatter when the input hovers near a single threshold.',
  coreTheory:
    'One sensor, one divider, one control idea. THE WIRING (see the divider wiring diagram): 5 V → LDR → the A0 node → 10 kΩ fixed resistor → GND, with the night light\'s LED branch on D9 (220 Ω series resistor, as always). The LDR sits on top on purpose: bright light makes R_LDR small, so the node rises toward 5 V and the count is high when it is bright — the reading\'s direction matches intuition, and the code reads naturally. (1) THE DIVIDER TABLE (simulated with the app solver, gamma model): bright light, R ≈ 946 Ω (a gamma-model estimate for ≈ 1000 lux) → 4.568 V → count 935, divider current 0.457 mA. Ordinary room light, R ≈ 3768 Ω (≈ 100 lux estimate) → 3.632 V → count 743. The datasheet\'s own anchor, 10 lux with the midpoint cell R = 15 kΩ → 2.000 V → count 409. Dim, R ≈ 59.7 kΩ (≈ 1 lux estimate) → 0.717 V → count 146. Dark, R = 1 MΩ → 0.050 V → count 10. Five points, one curve: count falls smoothly as light falls, across nearly the whole ADC range — the 10 kΩ partner was chosen so the interesting twilight resistances (tens of kΩ) land mid-scale. (2) THRESHOLDS ARE RESISTANCES IN DISGUISE (worked example): a count threshold is a voltage, a voltage is a divider ratio, and a ratio is an LDR resistance. Count 200 ⇔ 0.977 V ⇔ R_LDR = 41.2 kΩ ⇔ ≈ 1.9 lux; count 300 ⇔ 1.465 V ⇔ 24.1 kΩ ⇔ ≈ 4.5 lux — those lux figures are gamma-model estimates for the midpoint cell, and the datasheet\'s real 10–20 kΩ spread at 10 lux moves them from part to part. That is why the lesson calls 200/300 calibration starting points: you place the actual sensor in the actual room, read the actual dusk count (Lesson 10\'s Serial reporter exists for exactly this), and set the band around it. (3) HYSTERESIS — two thresholds, no flicker. At dusk the count hovers and wobbles. The computed dusk trace (320, 280, 240, 260, 230, 270, 190, 220, 180, 310) crosses a single 250 threshold so often that the LED changes state 6 times — visible, annoying flicker. The sketch\'s rule — ON when the count falls below 200, OFF when it climbs above 300, and between them keep the previous state — changes state only 2 times on the same trace. The 100-count gap between thresholds is the hysteresis band: the input must commit, crossing the whole band, before the output may change its mind.',
  mathematicalModel: [
    {
      id: 'eq-ard11-divider-count',
      name: 'LDR Divider: Light → Resistance → Count',
      latex: '\\text{count} = \\frac{10\\ \\text{k}\\Omega}{R_{LDR} + 10\\ \\text{k}\\Omega} \\times 1024, \\qquad R(L) = 15\\ \\text{k}\\Omega \\times \\left(\\frac{L}{10}\\right)^{-0.6}',
      plain: 'Count = 1024 × 10 kΩ/(R_LDR + 10 kΩ); the gamma MODEL estimates R from light: R(L) = 15 kΩ × (L/10)^(−0.6), midpoint cell',
      variables: [
        { symbol: 'R_{LDR}', meaning: 'LDR resistance at the current light level (GL5528: 10–20 kΩ at 10 lux, ≥ 1 MΩ dark)', unit: 'Ohms (Ω / kΩ)' },
        { symbol: 'R(L)', meaning: 'Gamma-MODEL estimate of R at L lux, using the midpoint cell R(10 lux) = 15 kΩ and gamma 0.6 — an estimate, not a measurement', unit: 'Ohms (kΩ)' },
        { symbol: '\\text{count}', meaning: 'ADC count at the divider node on A0 (0–1023)', unit: 'Counts (935 bright … 10 dark, simulated)' },
      ],
      workedSubstitution:
        'Datasheet anchor, 10 lux, midpoint cell R = 15 kΩ: count = 1024 × 10/(15 + 10) = 1024 × 0.400 = 409.6 ≈ 409, node voltage 2.000 V — matching the simulated table. Bright check: R = 946 Ω → count = 1024 × 10/10.946 ≈ 935. Dark check: R = 1 MΩ → count = 1024 × 10/1010 ≈ 10.',
      result: '10 lux (midpoint cell) → count 409; bright → 935; dark → 10 (all simulated)',
    },
    {
      id: 'eq-ard11-threshold-resistance',
      name: 'Threshold Inversion: Count → LDR Resistance',
      latex: 'R_{LDR} = 10\\ \\text{k}\\Omega \\times \\left(\\frac{1024}{\\text{count}} - 1\\right)',
      plain: 'Rearranged divider: the LDR resistance at which the count crosses a chosen threshold',
      variables: [
        { symbol: '\\text{count}', meaning: 'The chosen threshold count (200 for ON, 300 for OFF in the sketch)', unit: 'Counts' },
        { symbol: 'R_{LDR}', meaning: 'LDR resistance that produces exactly that count with the 10 kΩ partner', unit: 'Ohms (41.2 kΩ at 200; 24.1 kΩ at 300)' },
      ],
      workedSubstitution:
        'Count 200: R = 10 kΩ × (1024/200 − 1) = 10 kΩ × 4.12 = 41.2 kΩ. Count 300: R = 10 kΩ × (1024/300 − 1) = 10 kΩ × 2.413 ≈ 24.1 kΩ. Read through the gamma model (midpoint cell) those resistances correspond to ≈ 1.9 lux and ≈ 4.5 lux — estimates that shift with the real part\'s 10–20 kΩ spread, which is why the thresholds are calibrated, not assumed.',
      result: 'ON threshold 200 ⇔ R_LDR = 41.2 kΩ (≈ 1.9 lux est.); OFF threshold 300 ⇔ 24.1 kΩ (≈ 4.5 lux est.)',
    },
  ],
  derivationSteps: [
    'Start from the divider: with the LDR on top and 10 kΩ to GND, V_node = 5 × 10 kΩ/(R_LDR + 10 kΩ). Bright (small R_LDR) pulls the node up; dark (huge R_LDR) lets it fall.',
    'Convert voltage to count with the ADC transfer from Lesson 8 (count = V × 1024/5); the 5 V cancels, leaving count = 1024 × 10 kΩ/(R_LDR + 10 kΩ).',
    'Verify against the simulated table at the datasheet anchor: R = 15 kΩ (10 lux, midpoint of the 10–20 kΩ spec) gives count 409 at 2.000 V — the model, the divider and the solver agree.',
    'Invert the formula to design thresholds: R_LDR = 10 kΩ × (1024/count − 1). The sketch\'s 200 and 300 become resistances 41.2 kΩ and 24.1 kΩ — the physical light levels the code is really switching at.',
    'Translate resistances to light only through the labelled gamma model R(L) = 15 kΩ × (L/10)^(−0.6): 41.2 kΩ ≈ 1.9 lux, 24.1 kΩ ≈ 4.5 lux — twilight levels, as a night light should switch at, and estimates that move with each real part\'s spread.',
    'Justify the band from the computed dusk trace: one threshold at 250 gives 6 LED state changes; the 200/300 band gives 2. Hysteresis is not decoration — it is the difference between a lamp and a strobe.',
  ],
  assumptions: [
    'The gamma relation R(L) = 15 kΩ × (L/10)^(−0.6) is a MODEL built from the datasheet midpoint (15 kΩ at 10 lux) and gamma 0.6; every lux figure derived from it is labelled an estimate, and the real 10–20 kΩ part spread moves the lux at any fixed threshold.',
    'The fixed divider partner is 10 kΩ and the ADC reference is the 5 V rail, exactly as in Lesson 8.',
    'Divider voltages, counts and the dusk-trace behaviour are COMPUTED/SIMULATED (app solver + computed traces) — not bench-tested; the night-light LED branch on D9 is the standard 220 Ω + red LED branch at ≈ 13.6 mA when on.',
  ],
  workedExample: {
    problemStatement:
      'It is dusk in the room where the night light will live. (a) Using the divider equation, predict the A0 count at the datasheet anchor of 10 lux for a midpoint GL5528 (R = 15 kΩ). (b) The sketch switches ON below count 200 and OFF above count 300 — what LDR resistances, and what gamma-model light levels, do those thresholds correspond to? (c) The dusk count sequence 320, 280, 240, 260, 230, 270, 190, 220, 180, 310 arrives over a few minutes. How many times does the LED change state under the sketch\'s hysteresis rule, and how many under a single threshold of 250?',
    givenValues: {
      'Divider': 'LDR top, 10 kΩ bottom, 5 V supply, read on A0',
      'GL5528 at 10 lux': '10–20 kΩ (midpoint cell 15 kΩ used for the model)',
      'Gamma model': 'R(L) = 15 kΩ × (L/10)^(−0.6) — estimates only',
      'Thresholds': 'ON below 200, OFF above 300',
    },
    stepByStepSolution: [
      'Step 1 (a): count = 1024 × 10/(15 + 10) = 1024 × 0.400 ≈ 409, node at 2.000 V — the simulated table\'s anchor row.',
      'Step 2 (b, ON threshold): R = 10 kΩ × (1024/200 − 1) = 41.2 kΩ. Through the gamma model, 41.2 kΩ ≈ 1.9 lux (estimate). The lamp lights when the room falls to roughly deep twilight.',
      'Step 3 (b, OFF threshold): R = 10 kΩ × (1024/300 − 1) ≈ 24.1 kΩ ≈ 4.5 lux (estimate). Between ≈ 1.9 and ≈ 4.5 lux the lamp simply keeps its previous state — that span is the hysteresis band expressed in light.',
      'Step 4 (c, hysteresis): walk the trace with the 200/300 rule, starting OFF: 320 (above 300, stays OFF), 280/240/260/230/270 (inside the band, hold OFF), 190 (below 200 → ON, change 1), 220/180 (hold ON), 310 (above 300 → OFF, change 2). Total: 2 state changes.',
      'Step 5 (c, single threshold 250): the same trace crosses 250 at 280→240 (ON), 240→260 (OFF), 260→230 (ON), 230→270 (OFF), 270→190 (ON), 180→310 (OFF) — 6 state changes, three times the flicker, from the same sensor data.',
    ],
    finalAnswer: '10 lux (midpoint cell) → count 409; thresholds 200/300 ⇔ 41.2 kΩ / 24.1 kΩ ⇔ ≈ 1.9 lux / ≈ 4.5 lux (gamma-model estimates); dusk trace: 2 LED changes with hysteresis vs 6 with a single 250 threshold',
  },
  circuitDiagram: {
    title: 'LDR Divider Wiring: 5 V → LDR → A0 → 10 kΩ → GND, LED on D9',
    circuitId: 'ard-l11-ldr-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  5 V ---- LDR (GL5528) ----+---- 10 kohm ---- GND
                            |
                            +---- A0   (divider node)

  D9 ----[ 220 ohm ]---- LED ---- GND   (the night light)

  Simulated: bright 946 ohm -> count 935 | room 3768 ohm -> 743
  10 lux 15 kohm -> 409 | dim 59.7 kohm -> 146 | dark 1 Mohm -> 10
  ON below 200 (R = 41.2 kohm), OFF above 300 (R = 24.1 kohm).`,
    schematicNodes: ['LDR (GL5528) — top of divider', 'A0 divider node', '10 kΩ fixed resistor — bottom of divider', 'D9 + 220 Ω + LED night light'],
    diagramExplanation: {
      whatItRepresents: 'The Lesson 8 divider pattern with a light-controlled resistor on top: the A0 node voltage is the light measurement, and the D9 LED branch is the controlled output.',
      keyParts: ['GL5528 LDR (no polarity — either way round)', '10 kΩ fixed resistor to GND', 'A0 node between them', 'Pin-9 LED branch with its own 220 Ω resistor'],
      signalRelationships: 'Light sets R_LDR; R_LDR and the 10 kΩ set the node voltage; the ADC turns the voltage into a count; the hysteresis rule turns the count into a steady LED state.',
      whatToNotice: 'The LDR is on TOP, so bright = high count. Swap the two resistors and every number inverts — the code\'s thresholds would then switch the lamp on at noon. Order in a divider is meaning.',
      commonMistake: 'Choosing the fixed resistor carelessly (say 1 kΩ or 1 MΩ): the twilight resistances (24–41 kΩ) then squash the counts into a corner of the range and the thresholds lose all sensitivity. The partner belongs near the resistances you care about — 10 kΩ puts twilight mid-scale.',
    },
  },
  visuals: [
    {
      id: 'ard-l11-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The GL5528 photoresistor itself',
      caption:
        'A row of GL5528 photoresistors standing on a breadboard — the sensor this lesson is built on. The brown serpentine track on each face is the CdS semiconductor: light falling on that track is what lowers the resistance from ≥ 1 MΩ in darkness toward 10–20 kΩ at 10 lux.',
      photo: {
        src: '/photos/ard-l11-gl5528.jpg',
        alt: 'A row of GL5528 photoresistors standing on a breadboard, the brown serpentine CdS track visible on each face',
        fileName: 'GL5528 photoresistors 01.jpg',
        credit: 'Retired electrician',
        license: 'CC0',
        licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:GL5528_photoresistors_01.jpg',
      },
    },
    {
      id: 'ard-l11-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'LDR divider wiring and the five simulated points',
      caption:
        '5 V → LDR → A0 node → 10 kΩ → GND, with the night-light LED on D9. The panel carries the simulated counts: bright 935, room light 743, the 10 lux datasheet anchor 409, dim 146, dark 10 — one smooth fall as the light fades.',
      primary: true,
      diagramId: 'ard-d-ldr-divider-wiring',
    },
    {
      id: 'ard-l11-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'Count versus light, with the hysteresis band',
      caption:
        'The count-versus-light curve through the five simulated points (a MODEL curve from the datasheet gamma), with the 200–300 hysteresis band shaded. Inside the band the lamp holds its state; it may only switch after crossing the whole band — which is why dusk produces 2 state changes instead of 6.',
      diagramId: 'ard-p-ldr-response',
    },
  ],
  practicalInterpretation: [
    'Every resistive sensor you will ever meet — thermistors, force sensors, flex sensors — plugs into this exact divider pattern. Learn to choose the fixed partner near the resistance at the point you care about (here twilight, tens of kΩ, hence 10 kΩ) and the pattern transfers whole.',
    'Hysteresis appears wherever a controller meets a noisy, hovering input: thermostats, battery chargers, water-tank pumps. The implementation here is the minimal honest version — two named constants and a hold-between rule — and it is the version real firmware still uses.',
    'Calibration is a procedure, not an apology: put the sensor where it will live, read the real dusk count with Lesson 10\'s Serial reporter, and set onLevel/offLevel around it. The datasheet\'s 10–20 kΩ spread guarantees two "identical" builds switch at different lux on the same constants — the constants are starting points, the room is the truth.',
    'The LDR\'s slowness (20 ms rise, 30 ms decay) and eye-like 540 nm peak make it ideal for lighting and useless for optical data — matching a sensor\'s physics to the job is the real skill this lesson is smuggling in.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE Serial Monitor (Lesson 10 reporter pattern) + the physical kit',
    steps: [
      'Wire the divider (LDR top, 10 kΩ bottom, node to A0) and the D9 LED branch; upload a reporter that prints the A0 count (adapt Lesson 10\'s sketch) with the Monitor at 9600 baud.',
      'Cover the LDR completely and note the count: SIMULATED expectation near 10 (dark, R ≈ 1 MΩ). Your real part will differ — record the real number; it is your calibration data.',
      'Uncover it under ordinary room light: SIMULATED expectation near 743 (≈ 100 lux gamma-model estimate, R ≈ 3768 Ω). Again, record your real count.',
      'Shine a bright light directly on the LDR: SIMULATED expectation approaching 935 (R ≈ 946 Ω).',
      'Now upload the night-light sketch and dim the room lighting slowly through dusk levels: the LED should switch ON once, decisively, as the count falls through 200, and OFF once as it climbs through 300 — no flicker in between.',
      'If your room\'s real dusk count sits far from the 200/300 band, adjust onLevel and offLevel around your recorded values, keeping a clear gap between them.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): dark ≈ count 10 (0.050 V, 0.005 mA divider current), 10 lux anchor = count 409 (2.000 V, 0.200 mA), room ≈ 743, bright ≈ 935 (4.568 V, 0.457 mA); LDR worst-case dissipation 0.625 mW, far under its 100 mW rating. Real parts vary with the datasheet\'s 10–20 kΩ spread — calibrate.',
    safetyPrecautions: [
      'The LED on D9 keeps its own 220 Ω resistor — the sensor divider never doubles as the LED\'s current limit.',
      'Power down (unplug USB) before moving the divider wiring; an LDR lead shorting 5 V to A0 cannot damage the pin at 5 V logic, but a short to GND through a misplaced jumper can stress the rail.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the divider in Tinkercad: LDR (photoresistor) from 5 V to the A0 node, 10 kΩ from the node to GND, LED branch on D9.',
      'Paste the night-light sketch exactly and run it; drag the simulator\'s light level and watch the LED switch on in darkness and off in brightness.',
      'Sweep the light slowly back and forth through the twilight zone and confirm the LED does NOT flicker while the count hovers between 200 and 300 — the hysteresis band holding state.',
      'Edit the sketch in the simulator to a single threshold (on and off both 250), repeat the slow sweep, and watch the flicker the band was preventing.',
    ],
    expectedResult:
      'Simulated night light switches once per genuine light change with the 200/300 band, and flickers visibly around a single 250 threshold — the computed trace\'s 2-vs-6 difference made visible.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'The LDR produces a voltage or current of its own that the Arduino measures.',
      scientificReality:
        'An LDR is purely a resistor — it generates nothing. The divider circuit supplies the 5 V and converts the LDR\'s light-set resistance into a node voltage; remove the supply and there is nothing to read. Resistance-changing sensors always need a partner circuit (here, the 10 kΩ divider leg) to become a voltage.',
    },
    {
      misconception: 'Count 200 means exactly 1.9 lux, so the thresholds are precise light levels.',
      scientificReality:
        'The 1.9 lux figure comes from a gamma MODEL fed with the datasheet MIDPOINT cell (15 kΩ at 10 lux). The datasheet itself specifies 10–20 kΩ at 10 lux, so a real part can sit anywhere in that range and the same count 200 lands at a different true lux. Counts and resistances are exact; lux conversions are estimates — which is why the lesson teaches calibration against the real room.',
    },
    {
      misconception: 'One threshold is simpler and therefore better; hysteresis is over-engineering.',
      scientificReality:
        'Simplicity that flickers is not simple in use. On the computed dusk trace a single 250 threshold changes the LED state 6 times as the count hovers and wobbles; the 200/300 hysteresis band changes it 2 times on identical data. Two constants buy a steady lamp — that is the engineering trade working as intended.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The LED is on in bright light and off in the dark — exactly backwards',
      probableCause: 'The divider is upside down: the fixed 10 kΩ is on top and the LDR at the bottom, so darkness now raises the node voltage',
      diagnosticCheck: 'Follow the wiring from 5 V: the first component met must be the LDR, then the A0 node, then the 10 kΩ to GND.',
      remedy: 'Swap the two divider components to match the diagram (LDR top, 10 kΩ bottom) — or, if the flipped divider is deliberate, invert the code\'s comparisons and re-derive the thresholds; never leave wiring and code disagreeing silently.',
    },
    {
      symptom: 'The count barely changes between room light and darkness (for example it stays in the 900s)',
      probableCause: 'The fixed resistor is far too small (such as 1 kΩ or a misread 100 Ω), so the node stays near 5 V until the LDR is nearly shut; or the LDR is shorted by a breadboard row',
      diagnosticCheck: 'Check the fixed resistor\'s bands: it must be 10 kΩ. Confirm the LDR\'s two legs are in different breadboard rows and the node jumper truly sits between LDR and resistor.',
      remedy: 'Fit a true 10 kΩ partner — near the twilight resistances (24–41 kΩ) it gives the counts their wide, usable swing (935 down to 10).',
    },
    {
      symptom: 'The LED flickers at dusk despite the hysteresis code',
      probableCause: 'onLevel and offLevel were edited to the same value (or crossed), collapsing the band; or a second light source (the LED itself, a screen) is shining on the LDR and genuinely swinging the count across the whole band',
      diagnosticCheck: 'Read the constants in the sketch: onLevel must be 200 and offLevel 300, a clear gap. Watch the reported count (Lesson 10 reporter) at dusk — swings wider than the band mean real light feedback.',
      remedy: 'Restore the 200/300 gap; if the lamp\'s own light reaches the sensor, reposition the LDR to face the room, not the LED — hysteresis absorbs wobble, not a feedback loop.',
    },
  ],
  hardwareApplication:
    'This exact circuit — LDR divider plus hysteresis — switches street lights, garden lights and shop signage all over the world, and its pattern (resistive sensor, divider, two-threshold control) recurs in thermostats and tank-level controllers. In the course kit it becomes the automatic night light: a sensor that costs almost nothing, a divider you can now design for any resistive sensor, and a control rule that behaves like a product instead of a demo.',
  practiceQuestions: [
    {
      id: 'q-ard-11-1',
      question: 'A midpoint GL5528 sits at the datasheet anchor of 10 lux, so R_LDR = 15 kΩ, in the lesson\'s divider (LDR top, 10 kΩ bottom). What count does A0 read?',
      options: [
        'Count 1023 — 10 lux is bright, so the node is at the rail.',
        'Count 512 — equal light means a mid-scale reading by definition.',
        'Count 409 — 1024 × 10/(15 + 10) = 409.6, node at 2.000 V.',
        'Count 146 — the same as the dim (≈ 1 lux) row of the table.',
      ],
      correctOptionIndex: 2,
      explanation:
        'count = 1024 × R_fixed/(R_LDR + R_fixed) = 1024 × 10/(15 + 10) = 1024 × 0.400 ≈ 409, with the node at 5 × 0.400 = 2.000 V. This is the simulated table\'s anchor row — the one point taken straight from the datasheet (10 lux, midpoint of the 10–20 kΩ range).',
      hint: 'The count is the fixed resistor\'s share of the divider, scaled by 1024.',
    },
    {
      id: 'q-ard-11-2',
      question: 'On the computed dusk trace (320, 280, 240, 260, 230, 270, 190, 220, 180, 310), how many LED state changes does the sketch\'s 200/300 hysteresis produce, versus a single threshold at 250?',
      options: [
        'Hysteresis: 6 changes; single threshold: 2 changes.',
        'Both produce 6 changes — the band only delays them.',
        'Hysteresis: 2 changes; single threshold: 6 changes.',
        'Hysteresis: 0 changes — the lamp never switches at dusk.',
      ],
      correctOptionIndex: 2,
      explanation:
        'With the band, readings inside 200–300 hold the previous state: the lamp turns ON once when 190 crosses below 200 and OFF once when 310 crosses above 300 — 2 changes. A single 250 threshold is crossed six times by the hovering trace (down, up, down, up, down, up), toggling the LED every time — visible flicker from identical sensor data.',
      hint: 'Walk the trace slowly and count crossings — for the band, only crossings of the FAR edge count.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the night light like an engineer: explain the LDR\'s physics with its datasheet figures; derive the count at 10 lux from the divider equation and check it against the simulated table; convert both thresholds into resistances and (model-labelled) lux; and justify hysteresis from the dusk trace — including why the thresholds must be calibrated per part and per room rather than trusted as constants.',
    rubricCriteria: [
      'States the GL5528 figures correctly: 10–20 kΩ at 10 lux, ≥ 1 MΩ dark, gamma 0.6, and identifies the serpentine CdS track as the light-sensitive element.',
      'Computes count = 1024 × 10/(15 + 10) ≈ 409 at 2.000 V for the 10 lux anchor, and places the other simulated points (935 / 743 / 146 / 10) in the right light order.',
      'Inverts the divider to get 41.2 kΩ (count 200) and 24.1 kΩ (count 300) and reports ≈ 1.9 lux / ≈ 4.5 lux explicitly as gamma-model estimates that shift with the 10–20 kΩ part spread.',
      'Explains the hold-between rule and quotes the trace result — 2 state changes with the band vs 6 with a single 250 threshold — and describes calibration (read the real dusk count via Serial, then set the band) as the professional finish.',
    ],
  },
  sources: [
    {
      id: 'src-ard11-gl5528-datasheet',
      type: 'DATASHEET',
      title: 'Senba GL55-series photoresistor datasheet — GL5528: 10–20 kΩ at 10 lux, dark ≥ 1 MΩ, gamma 0.6, 540 nm peak, 100 mW max',
      referenceOrUrl: 'GL5528 (GL55 series) manufacturer datasheet',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard11-analogread-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — analogRead and the voltage divider pattern for resistive sensors',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-analog-input-adc'],
  punjabiSummary:
    'LDR Night Light: LDR ਇੱਕ light sensor ਹੈ ਜਿਸਦਾ resistance ਰੋਸ਼ਨੀ ਵਧਣ ’ਤੇ ਘਟਦਾ ਹੈ — 10 lux ’ਤੇ 10–20 kΩ ਅਤੇ ਹਨੇਰੇ ਵਿੱਚ ≥ 1 MΩ। LDR ਨੂੰ 10 kΩ resistor ਨਾਲ voltage divider ਬਣਾ ਕੇ A0 ’ਤੇ ਪੜ੍ਹੋ: ਤੇਜ਼ ਰੋਸ਼ਨੀ ਵਿੱਚ count ≈ 935, 10 lux ’ਤੇ 409 ਅਤੇ ਹਨੇਰੇ ਵਿੱਚ ≈ 10 ਆਉਂਦਾ ਹੈ (simulated)। LED ਨੂੰ ਇੱਕ threshold ਦੀ ਥਾਂ ਦੋ thresholds (200 ਅਤੇ 300) ਨਾਲ control ਕਰੋ — ਇਸ hysteresis ਨਾਲ ਸ਼ਾਮ ਦੇ ਧੁੰਦਲੇ ਸਮੇਂ LED flicker ਨਹੀਂ ਕਰਦੀ। Lux ਵਾਲੇ ਅੰਕੜੇ gamma model ਦੇ estimates ਹਨ, ਇਸ ਲਈ thresholds ਨੂੰ ਅਸਲੀ ਕਮਰੇ ਵਿੱਚ calibrate ਕਰਨਾ ਸਿੱਖੋ।',
  codeExamples: [
    {
      id: 'ard-l11-ex1',
      title: 'Night light with hysteresis',
      code: `// LDR night light with hysteresis.
// The LDR and a 10k resistor form a voltage divider read on A0:
//   5 V -> LDR -> A0 node -> 10k -> GND
// Bright light makes the LDR small, so the node sits near 5 V and
// the count is high. Darkness makes the LDR huge, the node falls
// towards 0 V and the count drops. The LED on pin 9 turns ON when
// the count falls below 200 and OFF when it climbs above 300.
// Two thresholds, not one: at dusk the count hovers, and a single
// threshold would flicker the LED on every small change.

const int ldrPin = A0;
const int ledPin = 9;
const int onLevel = 200;     // counts: darker than this -> light on
const int offLevel = 300;    // counts: brighter than this -> light off

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  int reading = analogRead(ldrPin);
  if (reading < onLevel) {
    digitalWrite(ledPin, HIGH);      // dark: night light on
  } else if (reading > offLevel) {
    digitalWrite(ledPin, LOW);       // bright: night light off
  }
  // Between 200 and 300: do nothing - keep the previous state.
  // That gap is the hysteresis band.
}`,
      explanation:
        'The divider turns light into a count (bright 935 down to dark 10, simulated), and the two-threshold rule turns the count into a steady lamp: ON below 200 (R_LDR = 41.2 kΩ), OFF above 300 (24.1 kΩ), hold between. On the computed dusk trace that is 2 state changes instead of a single threshold\'s 6.',
      lineNotes: [
        { line: 'const int onLevel = 200;     // counts: darker than this -> light on', note: 'The ON threshold as a count — physically, LDR resistance 41.2 kΩ, a gamma-model estimate of ≈ 1.9 lux for a midpoint part. A calibration starting point: tune it from your room\'s real dusk count.' },
        { line: 'const int offLevel = 300;    // counts: brighter than this -> light off', note: 'The OFF threshold — 24.1 kΩ, ≈ 4.5 lux by the same model. The 100-count gap between the two constants IS the hysteresis band.' },
        { line: 'int reading = analogRead(ldrPin);', note: 'One divider reading per loop pass: no delay is needed, because daylight changes slowly and the LDR itself responds in 20–30 ms.' },
        { line: 'if (reading < onLevel) {', note: 'Properly dark — below the whole band. Only a committed crossing of the far edge can switch the lamp.' },
        { line: 'digitalWrite(ledPin, HIGH);      // dark: night light on', note: 'The pin-9 LED branch lights at its usual ≈ 13.6 mA through its own 220 Ω resistor.' },
        { line: '} else if (reading > offLevel) {', note: 'Properly bright — above the whole band. Between the constants neither branch runs, so the previous digitalWrite simply stands: that inaction is the hysteresis.' },
      ],
    },
  ],
};
