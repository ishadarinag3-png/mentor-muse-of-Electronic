import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 9 — PWM: analogWrite & Fading.
 * Figures ONLY from the build brief: PWM pins 3, 5, 6, 9, 10, 11 at
 * ~490 Hz (5 & 6 ~980 Hz); duty = value/255; period at 490 Hz = 2.04 ms;
 * on-time at 128 = 1.02 ms; red LED (220 Ω) table: 64 → 25.1 %, 1.25 V,
 * 3.42 mA · 128 → 50.2 %, 2.51 V, 6.85 mA · 192 → 75.3 %, 3.76 V,
 * 10.27 mA · 255 → 100 %, 5.00 V, 13.64 mA; green/blue on-current
 * 9.09/8.18/7.27 mA at Vf 3.0/3.2/3.4 V (a typical range, never one
 * figure); fade 52 steps × 30 ms = 1560 ms up, 3120 ms full cycle;
 * RGB white total 30.0 mA across 3 pins (model Vf 3.2 V; range
 * 28.2–31.8 mA across the Vf spread). Expected results are
 * COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_9_PWM_ANALOG_WRITE: ArduinoLesson = {
  id: 'ard-pwm-analog-write',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'PWM: analogWrite & Fading',
  shortDescription:
    'Search \'arduino pwm\' and you will be told analogWrite produces an \'analog voltage\' — it does not. The pin still switches between 0 V and 5 V, about 490 times a second; analogWrite(…, 128) just holds it HIGH for 50.2 % of each 2.04 ms cycle, averaging 2.51 V and 6.85 mA. Fade one LED through 52 steps, then drive an \'arduino rgb led\' — three PWM channels in one package — and audit white at ≈ 30.0 mA spread across three pins.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Explain PWM honestly: on the Uno\'s PWM pins 3, 5, 6, 9, 10, 11 the pin switches between 0 V and 5 V at ≈ 490 Hz (≈ 980 Hz on pins 5 and 6), and analogWrite\'s value 0–255 sets the duty cycle, duty = value/255 — never a steady intermediate voltage.',
    'Compute the PWM table for a red LED on 220 Ω: value 64 → 25.1 % duty, 1.25 V average, 3.42 mA average; 128 → 50.2 %, 2.51 V, 6.85 mA; 192 → 75.3 %, 3.76 V, 10.27 mA; 255 → 100 %, 5.00 V, 13.64 mA — with the period 2.04 ms and on-time 1.02 ms at 128.',
    'Write a fade that steps brightness by 5 every 30 ms — 52 steps up = 1560 ms, full up-and-down cycle 3120 ms — reversing direction at both ends of the 0–255 range.',
    'Wire a common-cathode RGB LED with one 220 Ω resistor per anode (R → D9, G → D10, B → D11), mix colours with a setColour(r, g, b) helper, and audit white: red 13.64 mA + green ≈ 8.2 mA + blue ≈ 8.2 mA ≈ 30.0 mA total across three pins, each below the 20 mA guidance, with green/blue Vf stated as the typical 3.0–3.4 V range.',
  ],
  prerequisites: ['ard-analog-input-adc', 'ard-digital-output-blink'],
  whyItMatters:
    'Brightness, motor speed, servo position, colour mixing, even crude audio — an enormous slice of embedded control is PWM, because it lets a purely digital pin command an analog-feeling quantity while the output transistor is always either fully off or fully on (and therefore efficient). It is also the most mis-explained idea in beginner electronics: learners who believe analogWrite outputs "2.5 volts" design wrong circuits and misread their multimeters. This lesson gives you the real waveform, the real table of averages, and the audit habit — size resistors for the ON current, budget pins by the ON current, and treat every "average voltage" as the time-average it is.',
  intuitionAnalogy:
    'PWM is flicking a light switch faster than the eye can follow. Leave the switch on all the time and the room is fully bright; off all the time, dark. Flick it so it spends half of every instant on — 1.02 ms on, 1.02 ms off, 490 times a second — and nobody sees flicker: the room simply looks half as bright, because your eye averages the light over time exactly the way the LED\'s brightness averages the current. The dimmer knob (the analogWrite value) never touches the switch\'s voltage — the switch is always slammed fully on or fully off — it only changes the fraction of time spent on. That fraction, the duty cycle, is the entire trick.',
  microscopicPhysics:
    'During the HIGH part of each cycle the LED branch is the plain Lesson 5 circuit: pin at 5 V, 220 Ω resistor, red LED dropping ≈ 2.0 V, and the full on-current of ≈ 13.64 mA flowing, electrons crossing the junction and emitting photons at full rate. During the LOW part the pin is at 0 V and the branch current is exactly zero — no photons at all. Nothing in between ever happens: there is no moment when the pin sits at 2.51 V. What the value 128 changes is purely the timing split of the 2.04 ms period — 1.02 ms conducting, 1.02 ms dark — so the time-averaged current is 50.2 % × 13.64 ≈ 6.85 mA, and brightness, which follows average photon flow, halves. A DC multimeter across the pin also averages over many cycles and displays ≈ 2.51 V: that is the meter reporting a mean, not evidence of a steady voltage — an oscilloscope would show the square wave immediately. The green and blue dies inside an RGB LED are InGaN devices with a higher forward voltage — a typical range of 3.0–3.4 V, varying part to part — so across the same 220 Ω resistor their on-currents are lower: 9.09 mA at Vf 3.0 V, 8.18 mA at 3.2 V, 7.27 mA at 3.4 V, against the red die\'s 13.64 mA at Vf ≈ 2.0 V.',
  formalDefinition:
    'Pulse-width modulation (PWM) is a rectangular wave of fixed frequency whose duty cycle — the fraction of each period spent HIGH — carries the control value. On the Uno, analogWrite(pin, value) on pins 3, 5, 6, 9, 10 and 11 produces ≈ 490 Hz (≈ 980 Hz on pins 5 and 6) with duty = value/255. The time-averaged voltage is Vavg = duty × 5 V and the average current in a resistive branch is duty × the on-state current set by the branch resistor. analogWrite is digital in every instant; only its averages are analog.',
  coreTheory:
    'One honest waveform, one fade, one three-channel package. (1) THE WAVEFORM AND THE TABLE (see the PWM waveforms diagram). Pin 9\'s PWM runs at ≈ 490 Hz, so one period is 1/490 s = 2.04 ms. analogWrite value v sets the HIGH fraction v/255: at 128 the pin is HIGH for 1.02 ms of every 2.04 ms — duty 50.2 %. For the red LED branch (on-current 13.64 mA from Lesson 5) the brief\'s table follows by simple multiplication: value 64 → duty 25.1 %, Vavg 1.25 V, Iavg 3.42 mA; 128 → 50.2 %, 2.51 V, 6.85 mA; 192 → 75.3 %, 3.76 V, 10.27 mA; 255 → 100 %, 5.00 V, 13.64 mA. Read the table the right way: the resistor still sees the full on-current whenever the pin is HIGH, which is why branch resistors are always sized from the on-current (13.64 mA), never from the average — a resistor chosen for 6.85 mA would be over-run during every HIGH half-cycle. (2) THE FADE (sketch S9). Fading is just the table walked slowly: brightness starts at 0, analogWrite applies it, then brightness += 5 and delay(30) paces the steps. From 0 to 255 in steps of 5 there are 52 steps, so the fade up takes 52 × 30 ms = 1560 ms; at either end fadeStep reverses sign, the fade walks back down, and a full up-and-down cycle is 3120 ms. Note what the code never does: it never asks for a voltage. It asks for fractions of time, and the LED\'s brightness obeys the average. (3) THE RGB LED (sketch S10) — three PWM channels in one clear package. The part is common-cathode: the longest leg is the shared cathode to GND, and the other three legs are the red, green and blue anodes, each wired through its OWN 220 Ω resistor to a PWM pin — R → D9, G → D10, B → D11. One resistor per anode is the Lesson 6 rule again, and it matters more here, not less: the three dies have different forward voltages (red ≈ 2.0 V; green/blue a typical 3.0–3.4 V), so a single shared resistor on the cathode would let the channels steal current from each other as colours change. On-currents with individual 220 Ω resistors: red 13.64 mA; green and blue 9.09 / 8.18 / 7.27 mA at Vf 3.0 / 3.2 / 3.4 V. The setColour(r, g, b) helper writes all three channels at once, and mixing is just choosing which channels are on: red + green = yellow, green + blue = cyan, red + blue = magenta, all three = white. The white audit, at the model Vf of 3.2 V for green/blue: 13.64 + 8.18 + 8.18 = 30.0 mA total — drawn across three pins, the largest single pin being red at 13.64 mA, comfortably under the 20 mA per-pin guidance. Across the whole Vf spread the white total ranges 28.2–31.8 mA; the conclusion never changes, because the audit is per pin first and total second, exactly as in Lesson 6.',
  mathematicalModel: [
    {
      id: 'eq-ard9-duty-average',
      name: 'Duty Cycle, Average Voltage, Average Current',
      latex: '\\text{duty} = \\frac{v}{255} = \\frac{128}{255} = 50.2\\% \\quad V_{avg} = \\text{duty} \\times 5\\ \\text{V} = 2.51\\ \\text{V} \\quad I_{avg} = \\text{duty} \\times 13.64\\ \\text{mA} = 6.85\\ \\text{mA}',
      plain: 'Value 128: duty 50.2 %, Vavg 2.51 V, Iavg 6.85 mA; period 2.04 ms at 490 Hz, on-time 1.02 ms; the pin itself is only ever 0 V or 5 V',
      variables: [
        { symbol: 'v', meaning: 'The analogWrite value', unit: 'Integer (0–255)' },
        { symbol: '\\text{duty}', meaning: 'Fraction of each PWM period the pin spends HIGH', unit: 'Percent (v/255 × 100 %)' },
        { symbol: 'V_{avg}', meaning: 'Time-averaged pin voltage — an average, never a steady output', unit: 'Volts (0–5 V)' },
        { symbol: 'I_{avg}', meaning: 'Time-averaged LED branch current; brightness follows this, while the resistor must be sized for the on-current', unit: 'Milliamperes' },
      ],
      workedSubstitution:
        'Value 128: duty = 128/255 = 0.502 = 50.2 %. Period at ≈ 490 Hz: T = 1/490 s = 2.04 ms, so the on-time is 0.502 × 2.04 ≈ 1.02 ms per cycle. Vavg = 0.502 × 5 V = 2.51 V. The red branch\'s on-current is the Lesson 5 figure, (5 − 2)/220 ≈ 13.64 mA, so Iavg = 0.502 × 13.64 ≈ 6.85 mA. The same arithmetic generates the whole table: 64 → 25.1 %, 1.25 V, 3.42 mA; 192 → 75.3 %, 3.76 V, 10.27 mA; 255 → 100 %, 5.00 V, 13.64 mA.',
      result: 'analogWrite(…, 128): duty 50.2 %, on-time 1.02 ms of each 2.04 ms period, Vavg 2.51 V, Iavg 6.85 mA',
    },
    {
      id: 'eq-ard9-white-total',
      name: 'RGB White: The Three-Pin Current Audit',
      latex: 'I_{\\text{white}} = I_R + I_G + I_B = 13.64 + 8.18 + 8.18 = 30.0\\ \\text{mA} \\quad (V_f\\ \\text{model } 3.2\\ \\text{V for G/B})',
      plain: 'White total ≈ 30.0 mA across three pins (range 28.2–31.8 mA over the green/blue Vf spread 3.0–3.4 V); largest pin = red at 13.64 mA < 20 mA',
      variables: [
        { symbol: 'I_R', meaning: 'Red channel on-current through its own 220 Ω resistor (Vf ≈ 2.0 V)', unit: 'Milliamperes (13.64 mA)' },
        { symbol: 'I_G, I_B', meaning: 'Green and blue channel on-currents, set by their Vf — a typical range of 3.0–3.4 V, modelled at 3.2 V', unit: 'Milliamperes (9.09 / 8.18 / 7.27 mA at Vf 3.0 / 3.2 / 3.4 V)' },
        { symbol: 'I_{\\text{white}}', meaning: 'Total supply current with all three channels at 255', unit: 'Milliamperes (≈ 30.0 mA, model)' },
      ],
      workedSubstitution:
        'Per channel, on-current = (5 − Vf)/220. Red: (5 − 2.0)/220 = 13.64 mA. Green/blue at the model Vf 3.2 V: (5 − 3.2)/220 = 8.18 mA each. White: 13.64 + 8.18 + 8.18 = 30.0 mA in total — but spread across D9, D10 and D11, so the hardest-worked pin (red) carries 13.64 mA, inside the 20 mA guidance. Sweeping Vf across its typical 3.0–3.4 V range moves each of G/B between 9.09 and 7.27 mA and the total between 31.8 and 28.2 mA; no pin approaches its limit anywhere in the range.',
      result: 'White ≈ 30.0 mA total over 3 pins (28.2–31.8 mA across the Vf spread); every pin < 20 mA ✓',
    },
  ],
  derivationSteps: [
    'Get the period from the frequency: pin 9 PWM ≈ 490 Hz, so T = 1/490 s ≈ 2.04 ms. Every timing statement in the lesson is a fraction of this 2.04 ms.',
    'Get the on-time at value 128: duty = 128/255 = 50.2 %, and 0.502 × 2.04 ms ≈ 1.02 ms HIGH, 1.02 ms LOW, repeating — the waveform the waveforms diagram draws.',
    'Build the averages table by multiplying, never by inventing a voltage: Vavg = duty × 5 V and Iavg = duty × 13.64 mA at duties 25.1 / 50.2 / 75.3 / 100 % gives 1.25 V & 3.42 mA, 2.51 V & 6.85 mA, 3.76 V & 10.27 mA, 5.00 V & 13.64 mA.',
    'Count the fade: values 0, 5, 10, …, 255 are 52 distinct steps; at delay(30) each, the upward fade is 52 × 30 = 1560 ms, and the symmetric downward fade makes the full cycle 3120 ms.',
    'Audit white channel by channel from (5 − Vf)/220 — red 13.64 mA, green/blue 8.18 mA at the 3.2 V model — then add for the total (30.0 mA) and compare per pin against 20 mA, in that order.',
  ],
  assumptions: [
    'Red LED Vf ≈ 2.0 V, as throughout the module; green/blue Vf is a typical range of 3.0–3.4 V for InGaN parts — the 3.2 V midpoint is used as a labelled model for the white total, never presented as a measured property of a specific part.',
    'PWM frequency ≈ 490 Hz on pin 9 (nominal for the Uno\'s timers; pins 5 and 6 run ≈ 980 Hz).',
    'Expected duties, averages, currents and timings are COMPUTED from the brief\'s table and the sketch logic, and behaviour is SIMULATED — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'A learner sets analogWrite(9, 128) on the red LED branch and asks four questions. Answer all of them from the waveform, not from slogans: (a) What voltage is on pin 9 at any given instant? (b) What are the duty cycle, period and on-time? (c) What average voltage will a DC multimeter report, and what average current flows? (d) The learner then shows white on the RGB LED (255, 255, 255) and worries the board is overloaded — audit it.',
    givenValues: {
      'analogWrite value': '128 on pin 9',
      'PWM frequency (pin 9)': '≈ 490 Hz',
      'Red branch': '220 Ω, Vf ≈ 2.0 V, on-current 13.64 mA',
      'Green/blue Vf': 'typical range 3.0–3.4 V (model 3.2 V → 8.18 mA each)',
      'Per-pin guidance': '20 mA',
    },
    stepByStepSolution: [
      'Step 1 (a): At any instant the pin is either 0 V or 5 V — fully LOW or fully HIGH. There is no instant at which it outputs an intermediate voltage; that is the whole content of "PWM is not analog".',
      'Step 2 (b): Duty = 128/255 = 50.2 %. Period = 1/490 Hz ≈ 2.04 ms. On-time = 50.2 % × 2.04 ms ≈ 1.02 ms HIGH followed by ≈ 1.02 ms LOW, 490 times per second.',
      'Step 3 (c): The multimeter averages over many cycles and reports Vavg = 50.2 % × 5 V = 2.51 V — an average it computed, not a voltage the pin produced. Average current = 50.2 % × 13.64 mA ≈ 6.85 mA, which is what the LED\'s brightness follows; during each HIGH half-cycle the branch still carries the full 13.64 mA.',
      'Step 4 (d): White turns all three channels fully on. Per pin: red (5 − 2.0)/220 = 13.64 mA; green and blue at the model Vf 3.2 V: (5 − 3.2)/220 = 8.18 mA each. Every pin is below the 20 mA guidance.',
      'Step 5 (d): The total drawn from the supply is 13.64 + 8.18 + 8.18 = 30.0 mA (28.2–31.8 mA across the Vf spread) — a supply figure, not a pin figure. Verdict: not overloaded; the audit passes per pin first and in total second.',
    ],
    finalAnswer: 'Pin 9 is only ever 0 V or 5 V; at value 128 duty is 50.2 % (1.02 ms on per 2.04 ms period), Vavg 2.51 V, Iavg 6.85 mA. RGB white draws ≈ 30.0 mA spread over three pins, the largest 13.64 mA — within guidance',
  },
  circuitDiagram: {
    title: 'RGB LED Wiring: Common Cathode, Three PWM Pins, Three Resistors',
    circuitId: 'ard-l09-rgb-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  Common-cathode RGB LED (longest leg = cathode -> GND)

  D9  ----[ 220 ohm ]---- RED anode
  D10 ----[ 220 ohm ]---- GREEN anode     one package,
  D11 ----[ 220 ohm ]---- BLUE anode      three dies
  GND ------------------- common cathode

  On-currents (each through its own 220 ohm):
  red 13.64 mA (Vf ~ 2.0 V)
  green/blue 9.09 / 8.18 / 7.27 mA at Vf 3.0 / 3.2 / 3.4 V
  White (255,255,255): ~ 30.0 mA total across 3 pins,
  every pin < 20 mA. One resistor PER ANODE - never one
  shared resistor on the cathode.`,
    schematicNodes: ['Red anode via 220 Ω to D9', 'Green anode via 220 Ω to D10', 'Blue anode via 220 Ω to D11', 'Common cathode (longest leg) to GND'],
    diagramExplanation: {
      whatItRepresents: 'Three independent Lesson 5 branches that happen to share one plastic package and one ground leg: each colour\'s anode gets its own PWM pin and its own 220 Ω resistor; only the cathode return is shared.',
      keyParts: ['RGB LED package with four legs', 'Three 220 Ω resistors, one per anode', 'PWM pins D9/D10/D11', 'Common cathode (longest leg) to GND'],
      signalRelationships: 'Each pin\'s duty cycle sets its own colour\'s average current independently — red up to 13.64 mA average, green/blue up to ≈ 8.2 mA at the model Vf — and the eye adds the three average brightnesses into a mixed colour. Currents add only at the supply (≈ 30.0 mA for white), never through a single pin.',
      whatToNotice: 'The cathode is shared because it is a return, exactly like the GND rail in Lesson 6. The resistors — the current-setting parts — are not shared, because the three dies have different forward voltages and would fight over a shared one.',
      commonMistake: 'Putting one resistor on the common cathode to "save parts": whichever colour has the lowest Vf then hogs the shared current, colours shift as channels are added, and per-channel brightness stops being predictable — the Lesson 6 shared-resistor failure wearing three colours.',
    },
  },
  visuals: [
    {
      id: 'ard-l09-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'One package, three LEDs: the RGB LED',
      caption:
        'Macro view of a clear 5 mm RGB LED: three tiny coloured dies visible inside one package, four legs below — three anodes and the shared (longest) cathode. This single component is why the lesson needs three PWM channels at once.',
      photo: {
        src: '/photos/ard-l09-rgb-led.jpg',
        alt: 'Macro view of a clear 5 mm RGB LED: three tiny coloured dies visible inside one package, four legs below',
        fileName: 'LED 5mm RGB.jpg',
        credit: 'Mister rf',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:LED_5mm_RGB.jpg',
      },
    },
    {
      id: 'ard-l09-v2',
      kind: 'PROCESS',
      placement: 'THEORY',
      title: 'PWM waveforms: same voltage, different fractions',
      caption:
        'Four waveform rows — values 0, 64, 128 and 255 — drawn on the same 2.04 ms period (≈ 490 Hz). The HIGH voltage never changes; only the HIGH fraction does: duty 0 %, 25.1 %, 50.2 %, 100 %, with average voltages 0, 1.25, 2.51 and 5.00 V. This diagram is the lesson: PWM is timing, not voltage.',
      primary: true,
      diagramId: 'ard-p-pwm-waveforms',
    },
    {
      id: 'ard-l09-v3',
      kind: 'DIAGRAM',
      placement: 'MECHANISM',
      title: 'RGB wiring: three anodes, three resistors',
      caption:
        'The common cathode (longest leg) goes to GND; the red, green and blue anodes each get their own 220 Ω resistor to D9, D10 and D11. The panel carries the current audit: on-currents 13.64 mA (red) and ≈ 8.2 mA (green/blue at the 3.2 V model Vf, range 9.09–7.27 mA over Vf 3.0–3.4 V), white totalling ≈ 30.0 mA across three pins.',
      diagramId: 'ard-d-rgb-wiring',
    },
  ],
  practicalInterpretation: [
    'Size every PWM branch for its ON current, budget every pin by its ON current, and use averages only for brightness and heat estimates. The average is what you perceive; the on-state is what the hardware endures — confusing the two is how resistors and pins get over-run by a "half brightness" design.',
    'A DC multimeter on a PWM pin reports the average (2.51 V at value 128) because the meter itself averages. Knowing what your instrument does to the signal is part of reading it: the same pin on an oscilloscope shows a 0/5 V square wave, and both instruments are telling the truth about different questions.',
    'setColour(r, g, b) is flash(durationMs) grown up: one named helper hiding three coordinated writes, so loop() reads as a list of colours. Whenever two or three channels must move together — RGB LEDs, motor pairs, stereo anything — wrap them in one function.',
  ],
  measurementProcedure: {
    tool: 'Digital multimeter (DC volts) + phone stopwatch + observation',
    steps: [
      'Wire the single red LED branch on D9 (220 Ω in place) and upload the S9 fade sketch. Watch one full cycle: COMPUTED expectation 1560 ms fading up and 1560 ms fading down (3120 ms total); time it with the stopwatch.',
      'In the simulator or a test edit, hold analogWrite(9, 128) steady and measure pin 9 with the DMM on DC volts: COMPUTED expectation ≈ 2.51 V — the meter averaging the 0/5 V switching (period 2.04 ms, on-time 1.02 ms). Remember the pin itself never sits at 2.51 V.',
      'Rewire to the RGB LED (common cathode to GND, one 220 Ω per anode to D9/D10/D11) and upload S10: colours step every 1000 ms — red, green, blue, yellow, cyan, magenta, white, off.',
      'During the white step, recall the audit rather than measuring pin currents: COMPUTED on-currents 13.64 mA (red) and ≈ 8.2 mA each (green/blue, model Vf 3.2 V), ≈ 30.0 mA total across three pins.',
      'If white looks tinted rather than neutral, that is the physics of the Vf spread (green/blue on-currents 9.09–7.27 mA across Vf 3.0–3.4 V versus red\'s 13.64 mA) — balance it in code by trimming the stronger channel\'s value in setColour, never by removing a resistor.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): fade up 1560 ms, full cycle 3120 ms; value 128 → duty 50.2 %, Vavg 2.51 V on a DC meter, Iavg 6.85 mA; table 64 → 1.25 V / 3.42 mA, 192 → 3.76 V / 10.27 mA, 255 → 5.00 V / 13.64 mA; RGB white ≈ 30.0 mA total across three pins.',
    safetyPrecautions: [
      'One 220 Ω resistor per anode, always — including during quick colour tests. A channel tested "just for a second" without its resistor is over-current for that whole second.',
      'Unplug USB before moving from the single-LED build to the RGB build; the RGB part\'s legs are close together and easy to bridge on a breadboard.',
      'Identify the longest leg as the cathode before powering: forcing the package in backwards puts reverse voltage across the dies and no colour will light to tell you so.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build the single-LED branch on D9 in Tinkercad and paste the S9 fade sketch exactly; run it and check the fade rhythm against the computed 1560 ms up / 3120 ms full cycle.',
      'Replace the build with the RGB LED: common cathode to GND, anodes via their own 220 Ω resistors to D9, D10 and D11.',
      'Paste the S10 sketch and run: one colour per second — red, green, blue, yellow, cyan, magenta, white, off — verifying each mix against the setColour calls.',
      'In the simulator, set white and then dim only the red channel (for example setColour(180, 255, 255)) to feel how per-channel duty trims colour balance — the fix for a tinted white.',
    ],
    expectedResult:
      'Simulated: the fade breathes at the computed 3120 ms full cycle; the RGB sequence steps through the eight colours at 1 s intervals with white drawing a computed ≈ 30.0 mA across the three pins.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: both sketches compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'analogWrite(9, 128) outputs a steady 2.5 V on pin 9.',
      scientificReality:
        'The pin outputs 0 V or 5 V and nothing else, switching ≈ 490 times per second; at value 128 it spends 1.02 ms HIGH and 1.02 ms LOW in every 2.04 ms period. The 2.51 V figure is the time-average — which is what a DC multimeter displays and what brightness follows — but a circuit that needs a real, steady 2.5 V (as a reference, or to bias a transistor\'s base precisely) will not get it from PWM without filtering. "analogWrite" names the effect, not the mechanism.',
    },
    {
      misconception: 'At value 128 the LED current is 6.85 mA, so a smaller resistor sized for ~7 mA would be fine.',
      scientificReality:
        '6.85 mA is the average. During every HIGH half-cycle the branch carries the full on-current set by the resistor — 13.64 mA with 220 Ω — and a resistor chosen to make the average 6.85 mA (by passing, say, twice the current when on) would over-drive the LED and the pin on every pulse. Resistors and pins are sized by the on-state; averages are for brightness and total-supply estimates.',
    },
    {
      misconception: 'An RGB LED needs only one resistor, on its common cathode, since the current all returns through one leg.',
      scientificReality:
        'That is the shared-resistor error from Lesson 6 with higher stakes: the three dies have different forward voltages (red ≈ 2.0 V; green/blue typically 3.0–3.4 V), so through one shared resistor the lowest-Vf channel hogs current, and lighting a second channel steals from the first — colours become unpredictable and one die can be over-driven. One 220 Ω resistor per anode fixes each channel\'s on-current independently: 13.64 mA red, ≈ 8.2 mA green/blue at the model Vf.',
    },
    {
      misconception: 'analogWrite works on any digital pin — the function name does not mention pins.',
      scientificReality:
        'PWM is hardware: only pins 3, 5, 6, 9, 10 and 11 on the Uno have the timer outputs analogWrite drives (marked with ~ on the board). The fade and RGB sketches deliberately use 9, 10 and 11. Put an LED on a non-PWM pin and no duty cycle exists to fade with.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'The "fade" is just on/off — the LED snaps between dark and full brightness',
      probableCause: 'The LED is wired to a non-PWM pin (for example D8 or D12), where analogWrite has no timer hardware to drive',
      diagnosticCheck: 'Check the pin number in the sketch against the board\'s ~ markings: PWM lives on 3, 5, 6, 9, 10, 11 only. The lesson\'s sketches use pin 9.',
      remedy: 'Move the LED branch to D9 (and keep its 220 Ω resistor with it), or change ledPin to the PWM pin you actually wired.',
    },
    {
      symptom: 'One RGB colour never lights, or the colours come out in the wrong order',
      probableCause: 'The anode legs are not in the order the code assumes (leg order varies between parts), or the long leg was not the one put to GND',
      diagnosticCheck: 'Test channels one at a time with setColour(255, 0, 0), then (0, 255, 0), then (0, 0, 255), noting which die actually lights for each. Confirm the longest leg goes to GND (common cathode).',
      remedy: 'Match reality in one place: either re-map redPin/greenPin/bluePin in the sketch to the legs as wired, or rewire the anodes to D9/D10/D11 in the order the code expects.',
    },
    {
      symptom: 'White looks strongly tinted (pinkish or greenish) instead of neutral',
      probableCause: 'Physics, not a fault: the channels have different on-currents — red 13.64 mA versus green/blue 9.09–7.27 mA across their typical Vf range of 3.0–3.4 V — so equal analogWrite values do not give equal brightness',
      diagnosticCheck: 'Display each pure colour alone and compare; then recall the white audit (≈ 30.0 mA total at the 3.2 V model) — unequal channel currents are predicted by the Vf figures, not a wiring error.',
      remedy: 'Balance in code: reduce the strongest channel\'s value inside setColour (for example red at 180 while green/blue stay at 255). Never "balance" by changing or removing resistors.',
    },
  ],
  hardwareApplication:
    'PWM dimming runs the LED panels, smart bulbs and phone screens around you; PWM speed control runs DC motor drives from toy cars to industrial conveyors; and RGB colour mixing by three duty cycles is exactly how every multi-colour status light and LED display pixel works. The fade sketch\'s breathing rhythm is the standby light on real products, and the setColour helper is the shape of every lighting API: three numbers in, one perceived colour out.',
  practiceQuestions: [
    {
      id: 'q-ard-09-1',
      question: 'analogWrite(9, 64) drives the red LED branch (on-current 13.64 mA). What are the duty cycle, the average voltage, and the average current?',
      options: [
        'Duty 25.1 %, average voltage 1.25 V, average current 3.42 mA.',
        'Duty 25.1 %, average voltage 1.25 V, average current 13.64 mA — the current never changes.',
        'Duty 64 %, average voltage 3.20 V, average current 8.73 mA.',
        'Duty 12.5 %, average voltage 0.63 V, average current 1.71 mA.',
      ],
      correctOptionIndex: 0,
      explanation:
        'Duty = value/255 = 64/255 = 25.1 %. Average voltage = 25.1 % × 5 V = 1.25 V. Average current = 25.1 % × the on-current 13.64 mA = 3.42 mA — from the lesson\'s table. The instantaneous current during each HIGH pulse is still the full 13.64 mA; only the time-average is 3.42 mA.',
      hint: 'All three answers come from one fraction — 64/255 — applied to 5 V and to the on-current.',
    },
    {
      id: 'q-ard-09-2',
      question: 'The RGB LED displays white (255, 255, 255) with green/blue modelled at Vf 3.2 V. What total current is drawn, and is any pin over the 20 mA guidance?',
      options: [
        'About 41 mA total, and the red pin carries all of it — overloaded.',
        'About 30.0 mA total spread across three pins; the largest pin current is red at 13.64 mA, so no pin is over the guidance.',
        'About 90 mA total — three channels at full power must exceed the board\'s ability.',
        'About 13.64 mA total, because the channels share the cathode.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Per channel through its own 220 Ω resistor: red (5 − 2.0)/220 = 13.64 mA; green and blue (5 − 3.2)/220 = 8.18 mA each. Total = 13.64 + 8.18 + 8.18 = 30.0 mA drawn from the supply (28.2–31.8 mA across the green/blue Vf range 3.0–3.4 V) — but the 20 mA guidance applies per pin, and the hardest-worked pin carries only its own 13.64 mA. Total current and per-pin current are different audits, and both pass.',
      hint: 'Add the three channel currents for the total — then ask which single pin carries the most, and compare that number, not the total, with 20 mA.',
    },
  ],
  masteryCheck: {
    prompt:
      'Defend PWM like an engineer who has been caught by it before: state what is physically on pin 9 at value 128 (voltages, period, on-time) and reconcile it with the 2.51 V a multimeter shows; reproduce one full row of the averages table from the duty formula; explain why the branch resistor is sized from the on-current; walk the fade timing from the sketch\'s step size and delay; and present the RGB white audit per pin and in total, with the green/blue Vf stated as the range it honestly is.',
    rubricCriteria: [
      'States that the pin is only ever 0 V or 5 V, with period 2.04 ms at ≈ 490 Hz and on-time 1.02 ms at value 128 (duty 50.2 %), and explains the multimeter\'s 2.51 V as its own averaging.',
      'Derives a table row from duty = value/255 — for example 192 → 75.3 %, Vavg 3.76 V, Iavg 10.27 mA — rather than quoting it as a fact about voltages the pin produces.',
      'Explains that the resistor sees the full on-current (13.64 mA red) during every HIGH interval, so sizing uses the on-state and averages are only for brightness and supply totals.',
      'Walks the fade: steps of 5 with delay(30) give 52 steps, 1560 ms up and a 3120 ms full cycle, reversing at 0 and 255.',
      'Audits white per pin first (red 13.64 mA; green/blue ≈ 8.2 mA at the 3.2 V model, 9.09–7.27 mA across the typical 3.0–3.4 V range — all < 20 mA) and then in total (≈ 30.0 mA, range 28.2–31.8 mA, across three pins).',
    ],
  },
  sources: [
    {
      id: 'src-ard9-language-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — analogWrite (PWM pins 3, 5, 6, 9, 10, 11; ≈ 490 Hz, ≈ 980 Hz on 5 and 6; duty = value/255)',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard9-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (PWM pin markings, 5 V operation, 20 mA per I/O pin guidance)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-analog-input-adc'],
  punjabiSummary:
    'PWM: analogWrite pin ’ਤੇ ਅਸਲ analog voltage ਨਹੀਂ ਦਿੰਦਾ — pin ਲਗਭਗ 490 ਵਾਰ per second 0 V ਅਤੇ 5 V ਵਿਚਕਾਰ switch ਹੁੰਦਾ ਹੈ, period 2.04 ms। Value 0–255 duty cycle ਤੈਅ ਕਰਦਾ ਹੈ: 128 ਮਤਲਬ 50.2 % time HIGH, average voltage 2.51 V ਅਤੇ red LED ਦਾ average current 6.85 mA, ਜਦਕਿ ON current ਹਮੇਸ਼ਾ 13.64 mA ਰਹਿੰਦਾ ਹੈ। Fade sketch ਹਰ 30 ms ’ਤੇ brightness 5 ਵਧਾਉਂਦਾ ਹੈ — 52 steps ਵਿੱਚ 1560 ms ’ਚ ਪੂਰੀ ਚਮਕ, full cycle 3120 ms। RGB LED ਵਿੱਚ ਤਿੰਨ PWM channels ਹਨ; ਹਰ anode ਲਈ ਵੱਖਰਾ 220 Ω resistor ਲਗਾਓ, ਅਤੇ white ’ਤੇ ਕੁੱਲ current ਲਗਭਗ 30.0 mA ਤਿੰਨ pins ’ਤੇ ਵੰਡਿਆ ਹੁੰਦਾ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l09-ex1',
      title: 'Fade: PWM brightness up and down',
      code: `// PWM fade: analogWrite pretends to be analog.
// Pin 9 is switched on and off about 490 times per second;
// analogWrite sets what fraction of each cycle the pin spends HIGH.
// 0 = always off, 255 = always on, 128 = half the time - and the
// LED's brightness follows the fraction, not the voltage.

const int ledPin = 9;
int brightness = 0;
int fadeStep = 5;

void setup() {
  pinMode(ledPin, OUTPUT);
}

void loop() {
  analogWrite(ledPin, brightness);
  brightness = brightness + fadeStep;
  if (brightness <= 0 || brightness >= 255) {
    fadeStep = -fadeStep;            // turn around at both ends
  }
  delay(30);                         // 30 ms per step
}
`,
      explanation:
        'A walking tour of the duty table: brightness climbs from 0 to 255 in steps of 5, one step every 30 ms — 52 steps, 1560 ms to full brightness — then the step reverses and it walks back down. The pin never produces a partial voltage; your eye averages the switching into a smooth fade.',
      lineNotes: [
        { line: 'const int ledPin = 9;', note: 'Pin 9 is a PWM pin (3, 5, 6, 9, 10, 11 are; 9 runs at ≈ 490 Hz). On a non-PWM pin this sketch could only snap on and off.' },
        { line: 'analogWrite(ledPin, brightness);', note: 'Apply the current duty: brightness/255 of each 2.04 ms period spent HIGH. At brightness 128 that is 50.2 % — Vavg 2.51 V, Iavg 6.85 mA for the red branch.' },
        { line: 'brightness = brightness + fadeStep;', note: 'Advance one step of 5. Small steps are what make the fade look continuous rather than stair-stepped.' },
        { line: 'if (brightness <= 0 || brightness >= 255) {', note: 'The ends of the range: touching either limit triggers a reversal on the next line, so brightness never leaves 0–255.' },
        { line: 'fadeStep = -fadeStep;            // turn around at both ends', note: 'Negating the step turns +5 into −5 (start fading down) or −5 into +5 (start fading up) — one line makes the fade breathe forever.' },
        { line: 'delay(30);                         // 30 ms per step', note: 'The fade\'s clock: 52 steps × 30 ms = 1560 ms up, and the same down — a 3120 ms full cycle, computed from this one number.' },
      ],
    },
    {
      id: 'ard-l09-ex2',
      title: 'RGB LED: three PWM channels, one package',
      code: `// RGB LED: three PWM channels, one package.
// A common-cathode RGB LED holds a red, a green and a blue LED in one
// clear case. The long leg is the shared cathode (to GND); the other
// three legs are the anodes, each through its own 220 ohm resistor to
// a PWM pin: red = 9, green = 10, blue = 11.

const int redPin = 9;
const int greenPin = 10;
const int bluePin = 11;

void setColour(int r, int g, int b) {
  analogWrite(redPin, r);
  analogWrite(greenPin, g);
  analogWrite(bluePin, b);
}

void setup() {
  pinMode(redPin, OUTPUT);
  pinMode(greenPin, OUTPUT);
  pinMode(bluePin, OUTPUT);
}

void loop() {
  setColour(255, 0, 0);      // red
  delay(1000);
  setColour(0, 255, 0);      // green
  delay(1000);
  setColour(0, 0, 255);      // blue
  delay(1000);
  setColour(255, 255, 0);    // red + green = yellow
  delay(1000);
  setColour(0, 255, 255);    // green + blue = cyan
  delay(1000);
  setColour(255, 0, 255);    // red + blue = magenta
  delay(1000);
  setColour(255, 255, 255);  // all three = white
  delay(1000);
  setColour(0, 0, 0);        // off
  delay(1000);
}
`,
      explanation:
        'Three analogWrite channels mixed by one helper: setColour(r, g, b) writes all three duty cycles together, so loop() reads as a playlist of colours, one per second. White (255, 255, 255) draws a computed ≈ 30.0 mA in total — spread across D9, D10 and D11, each pin well under the 20 mA guidance.',
      lineNotes: [
        { line: 'const int redPin = 9;', note: 'Red anode → D9 through its own 220 Ω resistor: on-current 13.64 mA (Vf ≈ 2.0 V). Green takes D10 and blue D11 the same way; the common cathode (longest leg) goes to GND.' },
        { line: 'void setColour(int r, int g, int b) {', note: 'The helper pattern again: three coordinated writes hidden behind one meaningful name, with the variable parts (the three intensities) passed in.' },
        { line: 'analogWrite(redPin, r);', note: 'Red channel duty = r/255. The other two lines of the function do the identical job for green and blue — three independent PWM waveforms from three timers.' },
        { line: 'setColour(255, 255, 0);    // red + green = yellow', note: 'Colour mixing is additive: full red plus full green, no blue, is perceived as yellow. Cyan (0, 255, 255) and magenta (255, 0, 255) follow the same rule.' },
        { line: 'setColour(255, 255, 255);  // all three = white', note: 'White is the audit case: 13.64 + 8.18 + 8.18 ≈ 30.0 mA total at the model green/blue Vf of 3.2 V — across three pins, the largest being red\'s 13.64 mA.' },
        { line: 'setColour(0, 0, 0);        // off', note: 'All duties zero: every pin LOW for its whole period, all channels dark. The sequence then repeats from red.' },
      ],
    },
  ],
};
