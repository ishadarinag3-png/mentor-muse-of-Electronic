import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Gap-Fill Phase 3 (Arduino), Lesson 1 — What Is Arduino? Meet the Uno.
 * Facts ONLY from the verified fact sheet in the Phase 3 build brief
 * (docs.arduino.cc/hardware/uno-rev3, official datasheet A000066,
 * store.arduino.cc tech specs, Microchip ATmega328P datasheet).
 * Knight has no time/space for bench experiments: every physical
 * expectation here is labelled SIMULATED / COMPUTED, never bench-tested.
 */
export const LESSON_ARD_1_WHAT_IS_ARDUINO: ArduinoLesson = {
  id: 'ard-what-is-arduino',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'FOUNDATION',
  lessonType: 'CONCEPT',
  contentStatus: 'REVIEWED',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'What Is Arduino? Meet the Uno',
  shortDescription: "Meet the board this whole module is built on: the Arduino Uno R3. Arduino is three things at once — a microcontroller chip (ATmega328P), a ready-made board around it (the Uno), and a platform of software and libraries. This lesson tours every part of the board, explains what each part does, and works out what the chip's 16 MHz clock really means in time.",
  estimatedMinutes: 25,
  learningObjectives: [
    'Explain Arduino as three layers — chip, board and platform — and say what each layer adds.',
    'Point to the main parts of an Uno R3 (ATmega328P, USB-B socket, barrel jack, reset button, headers, LEDs, 16 MHz resonator) and state the job of each.',
    'State the headline Uno R3 specifications from the official documentation: 5 V operation, 14 digital I/O pins (6 with PWM), 6 analog inputs, 32 KB flash, 2 KB SRAM, 1 KB EEPROM.',
    'Convert the 16 MHz clock frequency into a clock period of 62.5 ns and explain what that means for how fast the chip works.',
  ],
  prerequisites: ['ohms-law-constitutive-model'],
  relatedLessonIds: ['ard-uno-pinout-specs', 'ard-choosing-your-board'],
  whyItMatters: "Every later lesson in this module plugs wires into this board and writes code for this chip. If you know what each part of the Uno is for — and what its real limits are — the pinout lesson, the wiring lessons and the projects all become simple. Most beginner confusion ('the board is broken') is really a part doing a job the beginner did not know it had.",
  intuitionAnalogy: "Think of Arduino like a ready-to-cook kitchen. The ATmega328P chip is the cook: it follows instructions exactly, very fast, but on its own it cannot do anything — it has no power, no way to receive recipes, no counter to work on. The Uno board is the fitted kitchen around the cook: power supply, work surfaces (the pin headers), a door for delivering recipes (the USB socket) and indicator lights. The Arduino platform is the recipe book collection and the delivery service: the free IDE software on your computer, the ready-made libraries, and a worldwide community sharing recipes (sketches). You need all three layers, and this lesson keeps them separate so you always know which layer a problem belongs to.",
  microscopicPhysics: "Inside the ATmega328P, millions of tiny transistor switches open and close in step with a clock. The Uno's 16 MHz ceramic resonator vibrates 16 million times per second, and on each tick the chip takes one small step through your program: reading a pin, adding two numbers, or switching an output. Nothing on the board 'thinks' continuously like a brain — it is one very fast, very literal instruction-follower, which is exactly why it is so reliable at timing, counting and repeating.",
  formalDefinition: "Arduino is an open-source electronics platform consisting of (1) a microcontroller — on the Uno R3, the Microchip ATmega328P running at 16 MHz — (2) a development board that supplies power regulation, a USB programming interface and labelled pin headers, and (3) a software environment (the Arduino IDE and its libraries) in which programs called sketches are written in C/C++, compiled on a computer, and uploaded to the chip's flash memory.",
  coreTheory: "(1) The chip — ATmega328P: a single-chip microcontroller with its processor, memory and input/output circuits in one 28-pin DIP package, socketed on the genuine Uno R3 so it can be replaced. It runs at 16 MHz, operates at 5 V, and offers 32 KB of flash memory for your program (0.5 KB is used by the bootloader, leaving 32,256 bytes usable), 2 KB of SRAM for variables while the program runs, and 1 KB of EEPROM for values that must survive power-off. (2) The board — Uno R3: 68.6 mm × 53.4 mm, 25 g. It carries a USB-B socket for power and programming (the USB bridge chip is an ATmega16U2), a barrel jack for an external supply (recommended 7–12 V), an on-board 5 V regulator (SPX1117), a reset button, an ICSP programming header, and three rows of labelled headers: POWER, ANALOG IN (A0–A5) and DIGITAL (D0–D13). Four small LEDs report what is happening: ON (power), L (the built-in LED on pin 13 — LED_BUILTIN), TX and RX (USB data moving). (3) The platform: the free Arduino IDE turns your sketch into machine code on your computer and uploads it through USB; libraries give you ready-made commands for sensors and displays; and because Arduino is open, many other boards and clones speak the same language. This course teaches the Uno R3 throughout.",
  mathematicalModel: [
    {
      id: 'eq-ard-clock-period',
      name: 'Clock Period from Clock Frequency',
      latex: 'T = \\frac{1}{f}',
      plain: 'T = 1 / f',
      variables: [
        { symbol: 'T', meaning: 'Clock period — the time for one clock cycle (one step of the chip)', unit: 'Seconds (s)' },
        { symbol: 'f', meaning: 'Clock frequency of the ATmega328P on the Uno', unit: 'Hertz (Hz) — 16 MHz = 16,000,000 Hz' },
      ],
      workedSubstitution: 'T = 1 / 16,000,000 Hz = 0.0000000625 s = 62.5 ns per cycle. In 1 ms (0.001 s) the chip therefore gets 0.001 / 0.0000000625 = 16,000 clock cycles.',
      result: 'T = 62.5 ns per clock cycle; about 16,000 cycles in every millisecond',
    },
  ],
  derivationSteps: [
    'Frequency f counts cycles per second, so the time for one cycle is the reciprocal: T = 1 / f.',
    'Substitute the Uno clock: f = 16 MHz = 16 × 10^6 cycles per second.',
    'T = 1 / (16 × 10^6) s = 6.25 × 10^-8 s.',
    'Convert to nanoseconds: 6.25 × 10^-8 s × 10^9 ns/s = 62.5 ns.',
    'Sanity check the meaning: even a ' + "'slow'" + ' job like blinking an LED once per second gives the chip 16 million cycles to spare — which is why one small chip can watch several sensors and still feel instant.',
  ],
  assumptions: [
    'The board is a genuine Uno R3 (or a faithful equivalent) with the standard 16 MHz resonator.',
    'All specifications are the published Arduino / Microchip figures in the lesson sources — no other board variant is described.',
  ],
  workedExample: {
    problemStatement: 'The Uno clock runs at f = 16 MHz. (a) How long does one clock cycle last? (b) A short beep in a later project lasts 200 ms. How many clock cycles pass during that beep?',
    givenValues: {
      'Clock frequency f': '16 MHz = 16,000,000 Hz',
      'Beep duration': '200 ms = 0.200 s',
    },
    stepByStepSolution: [
      'Step 1: One cycle lasts T = 1 / f = 1 / 16,000,000 s.',
      'Step 2: T = 0.0000000625 s = 62.5 ns. That is the time for one step of the chip.',
      'Step 3: Cycles in the beep = total time / time per cycle = 0.200 s / 0.0000000625 s.',
      'Step 4: 0.200 / 6.25 × 10^-8 = 3,200,000 cycles.',
      'Step 5: Interpretation: during one short 200 ms beep the chip takes 3.2 million steps — it is never ' + "'busy'" + ' in the way a beginner imagines; delays in Arduino programs are the chip deliberately waiting, not struggling to keep up.',
    ],
    finalAnswer: 'One clock cycle = 62.5 ns; a 200 ms beep spans 3,200,000 clock cycles (computed from the published 16 MHz clock).',
  },
  circuitDiagram: {
    title: 'The Uno R3 as a System: Chip, Board, Platform',
    circuitId: 'ard-l01-system-block',
    type: 'BLOCK',
    asciiDiagram: `  PLATFORM (on your computer): Arduino IDE + libraries
        |  sketch compiled, then sent over USB
        v
  BOARD (Uno R3): USB-B -> ATmega16U2 bridge -> ATmega328P
                  barrel jack 7-12 V -> SPX1117 regulator -> 5 V rail
                  headers: POWER / ANALOG IN A0-A5 / DIGITAL D0-D13
        |
  CHIP (ATmega328P): 16 MHz, flash 32 KB, SRAM 2 KB, EEPROM 1 KB`,
    schematicNodes: ['Arduino IDE', 'USB-B socket', 'ATmega16U2 USB bridge', 'ATmega328P', '5 V regulator', 'Pin headers'],
    diagramExplanation: {
      whatItRepresents: 'The three Arduino layers and how a sketch travels from your computer into the chip.',
      keyParts: ['ATmega328P microcontroller (DIP, socketed)', 'ATmega16U2 USB bridge', 'SPX1117 5 V regulator', 'USB-B and barrel-jack power entries', 'POWER / ANALOG IN / DIGITAL headers', 'ON, L, TX, RX LEDs'],
      signalRelationships: 'The IDE compiles on the computer; only finished machine code crosses the USB cable into flash memory. Your circuits connect only to the headers — never to the chip pins directly.',
      whatToNotice: "The board exists to serve the chip: power it safely, program it easily, and bring every pin out to a labelled socket.",
      commonMistake: "Saying 'Arduino' when you mean only the chip, or only the IDE — naming the right layer makes every fault easier to find.",
    },
  },
  visuals: [
    {
      id: 'ard-l01-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The Uno R3, from above',
      caption: "This is the exact board the module teaches: socketed ATmega328P chip in the middle, USB-B socket and barrel jack on the left, and the three labelled header rows around the edges. Learn to recognise this layout and every wiring instruction in later lessons becomes a picture you already know.",
      photo: {
        src: '/photos/ard-l01-uno-top.jpg',
        alt: 'Arduino Uno R3 board from above on a white background, every header and label visible',
        fileName: 'Arduino Uno 006.jpg',
        credit: 'oomlout',
        license: 'CC BY-SA 2.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_006.jpg',
      },
    },
    {
      id: 'ard-l01-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'A labelled tour of the Uno',
      caption: "Every important part of the board, named with its one-line job: power enters by USB-B or barrel jack, the ATmega328P does the thinking at 16 MHz, the ATmega16U2 translates USB, and the headers are where your circuits plug in. The ON, L, TX and RX LEDs are the board's only 'display' — learn to read them.",
      primary: true,
      diagramId: 'ard-d-uno-tour',
    },
    {
      id: 'ard-l01-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'Three layers: chip, board, platform',
      caption: "Arduino is not one thing. The chip follows instructions, the board gives the chip power, programming and labelled pins, and the platform (IDE, libraries, community) gives you the tools to write those instructions. When something fails, ask which layer failed — the answer halves your debugging time.",
      diagramId: 'ard-p-three-layers',
    },
    {
      id: 'ard-l01-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The Uno at work',
      caption: "Powered over USB, green ON LED lit, jumper wires already in the digital header: this is the normal working state of the board for the whole module. Expected behaviour in our builds is labelled simulated/computed — this photo simply shows the real board in its everyday connected state.",
      photo: {
        src: '/photos/ard-l01-uno-connected.jpg',
        alt: 'Arduino Uno R3 powered over USB with jumper wires in its digital header and the green ON LED lit',
        fileName: 'Arduino Uno with USB-B and GPIO connection.jpg',
        credit: 'CarpeCarpe',
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_with_USB-B_and_GPIO_connection.jpg',
      },
    },
  ],
  practicalInterpretation: [
    "Layer thinking: if the IDE cannot find the board, that is a platform/USB-layer problem; if the sketch uploads but the LED does not blink, that is a chip/code or wiring problem. Separate the layers before you change anything.",
    "The headers are the contract: every circuit in this module connects to labelled header pins (5 V, GND, A0–A5, D0–D13). Lesson 2 turns that contract into exact numbers.",
    "Memory sizes are real limits, not trivia: 32 KB flash, 2 KB SRAM and 1 KB EEPROM decide how big a sketch and how much data an Uno project can hold — Lesson 3 uses them to choose between boards.",
  ],
  measurementProcedure: {
    tool: 'Visual inspection (no meter needed yet)',
    steps: [
      'Hold the board (or study the INTRO photo) with the USB-B socket on your left.',
      'Find and name, in order: USB-B socket, barrel jack, reset button, ATmega328P DIP chip, ATmega16U2 chip, ICSP header.',
      'Find the three header rows and read their printed group labels: POWER, ANALOG IN, DIGITAL (PWM~).',
      'Find the four LEDs: ON, L, TX, RX.',
      'Read the resonator marking area near the chip: the board clock is 16 MHz.',
    ],
    expectedReading: 'You can point to every part named in the tour diagram without hesitation. (Identification exercise — computed/expected from the board layout, not a bench measurement.)',
    safetyPrecautions: [
      'The Uno is a 5 V low-voltage board; the only power sources in this module are USB and a 7–12 V DC supply at the barrel jack.',
      'Handle the board by its edges; the socketed DIP chip can be damaged by static and by bent pins if removed carelessly — there is no reason to remove it in this module.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Open Tinkercad Circuits and place an Arduino Uno R3 in a new circuit.',
      'Compare the simulated board part by part with the tour diagram: headers, USB socket, reset button, pin 13 LED.',
      'Note which real-board details the simulator simplifies (for example the USB bridge chip) — the pin labels and header layout match.',
    ],
    expectedResult: 'The simulated Uno shows the same header layout and pin labels as the real R3; the built-in pin-13 LED is present and labelled L.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes: 'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: "'Arduino' is the name of the chip on the board.",
      scientificReality: "Arduino is the whole platform. The chip on an Uno R3 is an ATmega328P made by Microchip; the same chip on a different board (Lesson 3's Nano) is still programmed through the Arduino platform, and the Uno board itself contains a second programmed chip, the ATmega16U2 USB bridge.",
    },
    {
      misconception: 'The Uno is a small computer like a Raspberry Pi, with an operating system.',
      scientificReality: 'The Uno has no operating system and runs exactly one program — your sketch — directly on the chip, starting again from the top every reset. Its memory (32 KB flash / 2 KB SRAM) is thousands of times smaller than a computer\u2019s, which is why Arduino programs are small, fast and predictable.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Board connected by USB but the green ON LED is dark',
      probableCause: 'No power reaching the board: faulty USB cable (charge-only cables carry no data but should still carry power — a fully dead cable carries neither), dead USB port, or a short circuit in something wired to the headers pulling the 5 V rail down',
      diagnosticCheck: 'Unplug everything from the headers, try a different USB port and a known-good cable, and watch the ON LED',
      remedy: 'Replace the cable/port; if the LED lights with headers empty, find and remove the short in your wiring before reconnecting',
    },
    {
      symptom: 'ON LED is lit but the board does not appear on the computer at all',
      probableCause: 'Platform-layer problem: charge-only USB cable (power but no data lines), or the USB bridge not recognised by the computer',
      diagnosticCheck: 'Swap in a known data cable; on a genuine Uno the ATmega16U2 bridge normally needs no extra driver',
      remedy: 'Use a data-capable USB-B cable; Lesson 4 walks through board and port selection in the IDE step by step',
    },
  ],
  safetyNotes: [
    {
      level: 'SAFE_LOW_VOLTAGE',
      severity: 'LOW',
      description: 'All Uno work in this module is at 5 V DC from USB or a regulated 7–12 V DC supply at the barrel jack. Never connect the Uno to mains electricity or to voltages above its published input limits.',
    },
  ],
  hardwareApplication: "The Uno R3 is the teaching and prototyping board for this whole module: the course kit (Uno, sensors, motors, breadboards) builds every project on it, from the first blinking LED to the paid-course projects. The same three-layer idea — chip, board, platform — transfers directly to the Nano, Mega, ESP32 and STM32 boards in the kit.",
  practiceQuestions: [
    {
      id: 'q-ard-01-1',
      question: 'Which part of the Uno R3 actually runs your sketch?',
      options: [
        'The ATmega16U2, because it sits next to the USB socket',
        'The ATmega328P microcontroller, running at 16 MHz',
        'The Arduino IDE, which stays in control over the USB cable',
        'The SPX1117 regulator',
      ],
      correctOptionIndex: 1,
      explanation: "The ATmega328P is the microcontroller: it stores the uploaded sketch in its flash memory and executes it. The ATmega16U2 only translates USB signals, the regulator only makes 5 V, and the IDE's job ends at upload — you can unplug the cable and the sketch keeps running.",
      hint: 'Ask which of the three layers — chip, board, platform — executes instructions.',
    },
    {
      id: 'q-ard-01-2',
      question: 'The Uno clock is 16 MHz. What is the time for one clock cycle?',
      options: [
        '16 ns',
        '62.5 ns',
        '625 ns',
        '1 ms',
      ],
      correctOptionIndex: 1,
      explanation: 'T = 1 / f = 1 / 16,000,000 Hz = 0.0000000625 s = 62.5 ns. Sixteen million of these tiny steps fit into every second.',
      hint: 'Period is the reciprocal of frequency: T = 1 / f. Convert 16 MHz to hertz first.',
    },
  ],
  masteryCheck: {
    prompt: 'Without looking at the lesson, draw the Uno R3 from memory as a labelled block diagram, then explain in your own words what the chip, the board and the platform each contribute, and state the clock period calculation.',
    rubricCriteria: [
      'Names the ATmega328P as the chip that runs the sketch, at 16 MHz / 5 V.',
      'Places USB-B, barrel jack (7–12 V recommended), reset button, ICSP header and the three header groups correctly.',
      'States the memory sizes: 32 KB flash (32,256 bytes usable after the bootloader), 2 KB SRAM, 1 KB EEPROM.',
      'Computes T = 1 / 16 MHz = 62.5 ns and explains it as the time for one step of the chip.',
    ],
  },
  sources: [
    {
      id: 'src-ard-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
      verificationNotes: 'Board identity, ATmega328P, 16 MHz, memory sizes, pin counts and power figures as fetched and verified for the Phase 3 build brief (2026-11-20).',
    },
    {
      id: 'src-ard-uno-datasheet',
      type: 'DATASHEET',
      title: 'Arduino Uno Rev3 official datasheet A000066 (incl. §5 official pinout)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'Official datasheet A000066, via docs.arduino.cc',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard-uno-store',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — store technical specifications (dimensions 68.6 × 53.4 mm, weight 25 g)',
      authorOrMfr: 'Arduino',
      referenceOrUrl: 'store.arduino.cc — Uno Rev3 tech specs',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  punjabiSummary: "Arduino ਇੱਕ ਪੂਰਾ platform ਹੈ, ਸਿਰਫ਼ ਇੱਕ board ਨਹੀਂ। Uno R3 board ਉੱਤੇ ATmega328P microcontroller chip ਲੱਗੀ ਹੈ, ਜੋ 16 MHz clock ਉੱਤੇ ਚੱਲਦੀ ਹੈ — ਇੱਕ clock cycle ਸਿਰਫ਼ 62.5 ns ਦੀ ਹੈ। Board chip ਨੂੰ 5 V power, USB ਰਾਹੀਂ programming ਅਤੇ POWER, ANALOG IN ਤੇ DIGITAL ਨਾਂ ਦੇ labelled headers ਦਿੰਦੀ ਹੈ। IDE software ਤੇ libraries platform ਵਾਲੀ layer ਹਨ, ਜਿਨ੍ਹਾਂ ਨਾਲ ਅਸੀਂ sketch ਲਿਖ ਕੇ chip ਦੀ flash memory ਵਿੱਚ upload ਕਰਦੇ ਹਾਂ।",
};
