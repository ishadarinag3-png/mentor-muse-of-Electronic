import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 10 — Serial Monitor: Printing, Debugging & Reading Input.
 * Numbers ONLY from the build brief: 9600 baud bit 104.17 µs, byte
 * (10 bits) 1.042 ms; S11 line at reading 512 = 29 chars = 30.2 ms,
 * wire busy 6.0 % at the 500 ms cadence; receive buffer 64 bytes;
 * D0 (RX) / D1 (TX) are the USB serial pins. Expected results are
 * COMPUTED/SIMULATED, never bench-tested.
 */
export const LESSON_ARD_10_SERIAL_MONITOR: ArduinoLesson = {
  id: 'ard-serial-monitor',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Serial Monitor: Printing, Debugging & Reading Input',
  shortDescription:
    'The arduino serial monitor is the board\'s voice and ears. Print the potentiometer reading from Lesson 8 every 500 ms (at reading 512 the line "Count: 512  Voltage: 2.50 V" is 29 characters and takes 30.2 ms on the wire at 9600 baud), then reverse direction: type 1 or 0 in the Monitor and have the board obey — while never wiring anything to D0/D1, the USB serial pins.',
  estimatedMinutes: 45,
  learningObjectives: [
    'Start serial communication with Serial.begin(9600), print labelled values with Serial.print/Serial.println, and match the Monitor\'s baud selector to the sketch.',
    'Explain UART framing — idle HIGH, start bit LOW, 8 data bits sent LSB-first, stop bit HIGH — and compute the wire time: one bit 104.17 µs and one byte 1.042 ms at 9600 baud.',
    'Read incoming commands with Serial.available() and Serial.read(), act on \'1\' and \'0\', ignore line-ending characters, and refuse anything unexpected politely.',
    'State why D0 (RX) and D1 (TX) must never carry a circuit while USB/Serial is in use, and why the 64-byte receive buffer punishes sketches that stop reading.',
  ],
  prerequisites: ['ard-ide-first-upload', 'ard-analog-input-adc'],
  whyItMatters:
    'Until now every sketch has been mute: you guessed what the board was thinking. Serial changes debugging from guessing to reading — print the raw count, print the computed voltage, and the bug shows itself. It is also the board\'s first two-way conversation: the same wire that reports sensor values accepts commands, which is how real devices are configured, calibrated and controlled from a computer. Every later lesson in this module — the DHT11 in Lesson 12 included — reports through Serial, so this lesson is the window everything else is seen through.',
  intuitionAnalogy:
    'Think of Serial as a telegraph line between the board and your computer, with the Serial Monitor as the operator\'s window at your end. The board taps out messages character by character at an agreed speed — 9600 baud is 9600 bits per second, and both ends must agree on the speed or the tapping decodes as gibberish. Printing is the board tapping to you; typing in the Monitor\'s input box and pressing Send is you tapping back. The wire is shared with the USB connection itself, which is why its two pins, D0 and D1, are reserved: connecting a circuit there is like wiring a second telegraph key onto a live line — every message gets garbled.',
  microscopicPhysics:
    'Serial on the Uno is UART: a single wire per direction carrying a timed voltage code. The line idles HIGH at 5 V. To send one byte the transmitter pulls the line LOW for one start bit, then presents the 8 data bits one at a time, least-significant bit first, then returns HIGH for a stop bit — 10 bit-times per byte. At 9600 baud each bit lasts 1/9600 s = 104.17 µs, so a byte occupies 1.042 ms of wire. The receiver samples the line at the agreed rate and reassembles the bits into a byte; if the two ends disagree about the rate, the sampling lands mid-bit and the bytes come out wrong. On the Uno the USB chip bridges this UART to the computer, and the same physical pins are broken out as D0 (RX, receive) and D1 (TX, transmit) — one electrical net, two jobs, which is the whole reason for the D0/D1 warning. Incoming bytes wait in a 64-byte receive buffer in the AVR core until the sketch reads them; bytes that arrive after the buffer fills are lost.',
  formalDefinition:
    'Serial (UART) communication sends bytes one bit at a time over a single wire per direction at an agreed baud rate (bits per second). Each byte is framed as: idle HIGH, one start bit (LOW), 8 data bits LSB-first, one stop bit (HIGH) — 10 bit-times per byte, so byte time = 10/baud seconds. On the Arduino Uno the hardware UART is pins D0 (RX) and D1 (TX), bridged to USB; Serial.begin(baud) starts it, Serial.print/println transmit, and Serial.available()/Serial.read() receive from a 64-byte buffer.',
  coreTheory:
    'One wire, two directions, three skills. THE WIRING (see the Serial map diagram): this lesson\'s circuit is Lesson 8\'s potentiometer on A0, reused unchanged — wiper to A0, ends to 5 V and GND — plus the USB cable, which is both power and the serial link. Nothing else is wired, and in particular nothing is wired to D0 or D1: those pins ARE the USB serial link, so a circuit on them fights the USB chip and can block uploads and garble every message. (1) PRINTING — the board talks. Serial.begin(9600) in setup() opens the link at 9600 baud; the Serial Monitor\'s baud selector must be set to the same 9600 or the text is gibberish. The reporter sketch (code card 1) reads A0 every 500 ms and builds one line from pieces: Serial.print sends text or a value with no ending, Serial.println adds the line ending (CRLF) that moves the Monitor to a fresh line. At the Lesson 8 midpoint, reading 512, the line is "Count: 512  Voltage: 2.50 V" plus CRLF = 29 characters. Printing is the universal debugger: when a sketch misbehaves, print the variable you suspect, at the place you suspect it. (2) THE WIRE BUDGET (worked example): at 9600 baud a character costs 1.042 ms, so that 29-character line costs 30.2 ms on the wire — against the 500 ms between lines, the wire is busy only 6.0 % of the time. Raise the baud and the same line shrinks (at 115200 baud a byte takes 0.087 ms); print ten times faster and the budget grows tenfold. Serial is fast enough for reporting and far too slow to print inside a tight timing loop — the budget is how you know. (3) READING — the board listens. Serial.available() reports how many bytes are waiting in the 64-byte receive buffer; Serial.read() takes one byte out. The command sketch (code card 2) checks available() > 0, reads one character, and branches: \'1\' turns the pin-9 LED on and answers "LED ON", \'0\' turns it off, anything else gets "Unknown command - send 1 or 0". Two details separate a working command reader from a frustrating one: the Monitor appends line-ending characters (\'\\n\' and/or \'\\r\') to each send depending on its line-ending setting, and the sketch must quietly ignore them rather than calling them unknown; and input you did not plan for still arrives, so plan for it — refuse politely, never crash. If the sketch stops reading altogether, the 64-byte buffer fills and further bytes are silently lost.',
  mathematicalModel: [
    {
      id: 'eq-ard10-byte-time',
      name: 'UART Byte Time at a Given Baud Rate',
      latex: 't_{\\text{byte}} = \\frac{10\\ \\text{bits}}{\\text{baud}} = \\frac{10}{9600} \\approx 1.042\\ \\text{ms}',
      plain: 'One byte = 10 bit-times (1 start + 8 data + 1 stop); at 9600 baud a bit is 104.17 µs and a byte is 1.042 ms',
      variables: [
        { symbol: 't_{\\text{bit}}', meaning: 'Duration of one bit: 1/baud seconds', unit: 'Microseconds (104.17 µs at 9600 baud)' },
        { symbol: 't_{\\text{byte}}', meaning: 'Duration of one framed byte: 10 bit-times', unit: 'Milliseconds (1.042 ms at 9600 baud; 0.087 ms at 115200 baud)' },
        { symbol: 'baud', meaning: 'Agreed signalling speed in bits per second; both ends must match', unit: 'Bits per second (9600 in this lesson)' },
      ],
      workedSubstitution:
        'At 9600 baud: t_bit = 1/9600 s = 104.17 µs. One byte is framed as start + 8 data + stop = 10 bits, so t_byte = 10 × 104.17 µs = 1041.7 µs ≈ 1.042 ms. The S11 line at reading 512 is 29 characters including CRLF, so it occupies 29 × 1.042 ≈ 30.2 ms of wire.',
      result: 'Bit 104.17 µs; byte 1.042 ms at 9600 baud; the 29-char report line takes 30.2 ms',
    },
  ],
  derivationSteps: [
    'Start from the definition: baud is bits per second, so one bit lasts 1/baud seconds. At 9600 baud that is 1/9600 s ≈ 104.17 µs.',
    'Count the bits in one UART frame from the frame diagram: 1 start bit + 8 data bits + 1 stop bit = 10 bits per byte — the framing overhead is part of every byte, always.',
    'Multiply: 10 × 104.17 µs ≈ 1041.7 µs ≈ 1.042 ms per byte at 9600 baud. At 115200 baud the same arithmetic gives 10/115200 ≈ 0.087 ms per byte.',
    'Apply it to the reporter: count the characters in the printed line at reading 512 ("Count: 512  Voltage: 2.50 V" plus CRLF = 29) and multiply by the byte time: 29 × 1.042 ≈ 30.2 ms.',
    'Compare with the cadence: the sketch prints every 500 ms, so the wire is busy 30.2/500 ≈ 6.0 % of the time — comfortable headroom, and a quantitative reason the reporting rate is safe.',
  ],
  assumptions: [
    'The frame is the standard 8N1 UART frame (8 data bits, no parity, 1 stop bit) that the Arduino core uses — 10 bit-times per byte.',
    'The reporter circuit is exactly Lesson 8\'s potentiometer wiring on A0, and the command circuit is the Lesson 5 LED branch on pin 9 (220 Ω series resistor).',
    'Wire times and buffer behaviour are COMPUTED from the baud rate and the AVR core\'s documented 64-byte buffer — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'The reporter sketch prints "Count: 512  Voltage: 2.50 V" followed by CRLF once every 500 ms at 9600 baud. (a) How long does that one line occupy the wire? (b) What percentage of the time is the wire busy? (c) A classmate proposes printing every 10 ms "for smoother data" at the same baud — use the budget to judge the proposal.',
    givenValues: {
      'Baud rate': '9600 bits per second',
      'Frame': '10 bits per byte (start + 8 data + stop)',
      'Line length': '29 characters including CRLF',
      'Print interval': '500 ms',
    },
    stepByStepSolution: [
      'Step 1: Bit time = 1/9600 s = 104.17 µs. Byte time = 10 bits × 104.17 µs ≈ 1.042 ms.',
      'Step 2: Line time = 29 characters × 1.042 ms ≈ 30.2 ms. (Answer a.)',
      'Step 3: Wire busy fraction = 30.2 ms / 500 ms ≈ 0.060 = 6.0 %. The wire idles 94 % of the time. (Answer b.)',
      'Step 4: At a 10 ms interval the same line still needs 30.2 ms of wire — three times longer than the interval allows. Prints would queue, the sketch would block waiting for wire time, and the "smoother data" would arrive in bursts while the loop\'s timing collapses. (Answer c: the proposal fails the budget; either raise the baud rate or shorten/space the prints.)',
    ],
    finalAnswer: 'One line = 30.2 ms on the wire; at a 500 ms cadence the wire is busy 6.0 % of the time; printing every 10 ms at 9600 baud is impossible for this line — the wire budget forbids it',
  },
  circuitDiagram: {
    title: 'Serial Wiring: Lesson 8\'s Potentiometer on A0 + the USB Link (Nothing on D0/D1)',
    circuitId: 'ard-l10-serial-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  5 V ---- pot end        wiper ---- A0        pot end ---- GND
           (Lesson 8 wiring, unchanged - the reporter reads it)

  USB cable ---- Uno USB-serial bridge ---- D1 (TX) / D0 (RX)
           D0 and D1 carry the Serial link itself.
           NEVER wire a circuit to D0 or D1 while using USB/Serial.

  Command sketch output: D9 ----[ 220 ohm ]---- LED ---- GND
  Report line at reading 512: 29 chars x 1.042 ms = 30.2 ms
  of wire every 500 ms -> wire busy 6.0 % of the time.`,
    schematicNodes: ['Potentiometer wiper → A0 (Lesson 8)', 'USB-serial bridge', 'D0 (RX) / D1 (TX) — reserved, unconnected', 'D9 + 220 Ω + LED (command sketch)'],
    diagramExplanation: {
      whatItRepresents: 'Serial adds no new sensor wiring: the Lesson 8 potentiometer stays on A0, and the USB cable itself is the communication circuit. The command sketch reuses the Lesson 5 LED branch on D9.',
      keyParts: ['Potentiometer on A0 (unchanged from Lesson 8)', 'USB cable and the Uno\'s USB-serial bridge', 'D0/D1 broken out but deliberately left empty', 'Pin-9 LED branch for the command sketch'],
      signalRelationships: 'Analog voltage flows one way (pot → A0); serial bytes flow both ways over USB (board prints reports, Monitor sends commands). The two paths meet only inside the sketch.',
      whatToNotice: 'The empty D0/D1 pins are part of the design. They are not spare pins that happen to be free — they are the serial link, broken out in the open.',
      commonMistake: 'Wiring an LED or sensor to D0 or D1 "because they were free": uploads then fail or behave erratically and Serial output garbles, because the circuit is fighting the USB-serial bridge on the same net.',
    },
  },
  visuals: [
    {
      id: 'ard-l10-v1',
      kind: 'PROCESS',
      placement: 'THEORY',
      title: 'One byte on the wire: the UART frame',
      caption:
        'A single byte framed for the wire: idle HIGH, start bit LOW, 8 data bits LSB-first, stop bit HIGH. At 9600 baud each bit lasts 104.17 µs, so the whole byte takes 1.042 ms — and the reporter\'s 29-character line takes 30.2 ms.',
      primary: true,
      diagramId: 'ard-p-uart-frame',
    },
    {
      id: 'ard-l10-v2',
      kind: 'DIAGRAM',
      placement: 'MECHANISM',
      title: 'Map of the Serial Monitor window',
      caption:
        'A labelled map of the Serial Monitor: the output area where printed lines land, the input box and Send button for commands, and the baud selector — which must read 9600 to match Serial.begin(9600). The line-ending setting decides which extra characters (\'\\n\', \'\\r\') ride along with each send.',
      diagramId: 'ard-d-serial-map',
    },
  ],
  practicalInterpretation: [
    'Serial.print is the embedded engineer\'s first diagnostic tool: print the raw count beside the converted value (exactly as the reporter does) and unit errors, wiring errors and logic errors separate themselves — a wrong voltage with a right count is maths; a wrong count is wiring or the sensor.',
    'Label every printed value and keep the format stable ("Count: 512  Voltage: 2.50 V"): a human reads the labels today, and the same stable format is what a plotting or logging tool would parse tomorrow.',
    'Treat incoming bytes as untrusted input even from your own keyboard: the command sketch\'s three-way branch — act, ignore line endings, refuse the rest politely — is the shape of every command interface, scaled up.',
    'Budget the wire before you print: characters × 1.042 ms at 9600 baud, compared against your loop interval. If the budget fails, print less often, print less text, or raise the baud — in that order of preference.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE Serial Monitor + phone stopwatch',
    steps: [
      'Wire Lesson 8\'s potentiometer on A0 (nothing on D0/D1), upload the reporter sketch, open the Serial Monitor and set its baud selector to 9600.',
      'Turn the pot slowly: lines should arrive twice per second (500 ms cadence), each showing the count and the matching voltage — midpoint COMPUTED at count 512, 2.50 V.',
      'Deliberately set the Monitor to a different baud (for example 4800) and observe the gibberish; return to 9600 and watch clean text resume. The baud agreement is the whole trick.',
      'Upload the command sketch with the pin-9 LED branch wired. Type 1 and Send: expect the LED on and the answer "LED ON". Type 0: LED off, "LED OFF". Type any other character: "Unknown command - send 1 or 0" and no LED change.',
      'Time 20 report lines with a stopwatch in the reporter: COMPUTED expectation 20 × 500 ms = 10.0 s between the first and last line starts.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): report lines every 500 ms; midpoint line "Count: 512  Voltage: 2.50 V" (29 chars with CRLF) occupying 30.2 ms of wire at 9600 baud (wire busy 6.0 %); commands 1/0 switch the pin-9 LED with a printed confirmation; mismatched baud produces gibberish.',
    safetyPrecautions: [
      'Never connect a circuit to D0 or D1 while using USB/Serial — it can block uploads and garble communication.',
      'Power down (unplug USB) before changing any wiring between the reporter and command builds.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Build Lesson 8\'s potentiometer circuit on A0 in Tinkercad, paste the reporter sketch exactly, open the simulator\'s Serial Monitor and set it to 9600 baud.',
      'Drag the potentiometer and confirm the printed count and voltage track it, with the midpoint near count 512 / 2.50 V.',
      'Swap in the command sketch and the pin-9 LED branch; use the simulated Serial Monitor\'s input to send 1 and 0 and watch the LED obey, then send an unexpected character and read the refusal.',
      'Change the simulated Monitor\'s baud away from 9600, observe the gibberish, and restore 9600.',
    ],
    expectedResult:
      'Simulated reports print every 500 ms with count and voltage in step; simulated commands 1/0 switch the LED with printed confirmations, other characters are refused, and a baud mismatch garbles the text.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketches compile-verified with arduino-cli (Arduino AVR core 1.8.8) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'Serial printing is free — you can print as much as you like, as often as you like.',
      scientificReality:
        'Every character costs wire time: 1.042 ms at 9600 baud. The reporter\'s 29-character line costs 30.2 ms; that is fine at a 500 ms cadence (6.0 % busy) and impossible at a 10 ms cadence. Printing inside fast loops slows the loop itself — the wire budget is a real budget.',
    },
    {
      misconception: 'D0 and D1 are just two more digital pins that happen to be unused.',
      scientificReality:
        'D0 (RX) and D1 (TX) are the hardware serial link that the USB bridge uses for uploads and for Serial. A circuit wired to them loads and fights that link: uploads fail, output garbles. While USB/Serial is in use they are occupied, not free.',
    },
    {
      misconception: 'If the Monitor shows gibberish, the sketch or the board is broken.',
      scientificReality:
        'Gibberish is almost always a baud mismatch: the receiver samples the line at its own rate, so bits are sliced at the wrong moments and decode as random characters. Match the Monitor\'s baud selector to the Serial.begin() value (9600 in this lesson) and the same bytes read perfectly.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Serial Monitor shows gibberish or random characters',
      probableCause: 'Baud mismatch between Serial.begin(9600) in the sketch and the Monitor\'s baud selector',
      diagnosticCheck: 'Read the number in Serial.begin() and compare it with the selector at the Monitor\'s corner — they must be identical.',
      remedy: 'Set the Monitor\'s baud selector to 9600 (or change both ends to the same new rate together).',
    },
    {
      symptom: 'Nothing prints at all, or uploads start failing after wiring a new circuit',
      probableCause: 'A circuit has been wired to D0 or D1, loading the USB serial link',
      diagnosticCheck: 'Inspect the board: D0 and D1 must have nothing connected while USB/Serial is in use.',
      remedy: 'Move that circuit to another pin (and update the sketch to match), leaving D0/D1 empty.',
    },
    {
      symptom: 'Every command gets "Unknown command" — even 1 and 0 — or commands seem to fire twice',
      probableCause: 'The Monitor\'s line-ending characters are being treated as commands, or the sketch is not ignoring \'\\n\'/\'\\r\'',
      diagnosticCheck: 'Check the command sketch keeps its branch that quietly ignores \'\\n\' and \'\\r\', and check the Monitor\'s line-ending setting.',
      remedy: 'Restore the ignore-branch for line endings exactly as in the code card; optionally set the Monitor to "No line ending" and confirm commands still work.',
    },
    {
      symptom: 'Typed commands are missed when the sketch is busy doing something else',
      probableCause: 'Bytes waited longer than the sketch took to read them and the 64-byte receive buffer overflowed; overflowed bytes are lost silently',
      diagnosticCheck: 'Look for long delays or slow sections between Serial.available() checks; more than 64 unread bytes means loss.',
      remedy: 'Check Serial.available() frequently, keep blocking sections short, and read promptly — the buffer is a waiting room, not a warehouse.',
    },
  ],
  hardwareApplication:
    'Serial reporting and commanding is how real equipment is commissioned and serviced: sensor nodes print readings for calibration, machines accept typed configuration commands, and production test rigs are literally a computer exchanging Serial lines with the board under test. The reporter/command pair in this lesson is that workflow at bench scale — and Lesson 12\'s DHT11 readings will arrive through exactly this window.',
  practiceQuestions: [
    {
      id: 'q-ard-10-1',
      question: 'At 9600 baud, how long does the reporter\'s 29-character line (including CRLF) occupy the wire, and what follows from that at the 500 ms print cadence?',
      options: [
        'About 3.0 ms — characters are sent in parallel, one per bit.',
        'About 30.2 ms — 29 × 1.042 ms per byte — so the wire is busy about 6.0 % of the time.',
        'About 302 ms — the wire is busy most of the time.',
        'Exactly 500 ms — the line fills the whole interval by design.',
      ],
      correctOptionIndex: 1,
      explanation:
        'UART sends one bit at a time: at 9600 baud a bit is 104.17 µs and a framed byte (start + 8 data + stop = 10 bits) is 1.042 ms. The 29-character line costs 29 × 1.042 ≈ 30.2 ms, which against the 500 ms cadence is 30.2/500 ≈ 6.0 % wire occupancy — comfortable headroom.',
      hint: 'Count the bits in one frame first (start, data, stop), then multiply by the number of characters.',
    },
    {
      id: 'q-ard-10-2',
      question: 'A builder wires a buzzer to pin D1 because "it was free", then finds uploads failing and Serial output garbled. What went wrong?',
      options: [
        'Nothing — D1 is a normal pin; the USB cable must be faulty.',
        'D1 is TX, half of the USB serial link itself; the buzzer loads and fights the link used for uploads and Serial.',
        'The buzzer drew too much current and reset the USB chip permanently.',
        'Pin D1 only works on alternate days because it is shared with the reset line.',
      ],
      correctOptionIndex: 1,
      explanation:
        'On the Uno, D0 (RX) and D1 (TX) are the hardware UART pins bridged to USB — the same link that carries uploads and every Serial byte. Any circuit on them interferes with that link. The rule from the brief and the lesson: never wire a circuit to D0/D1 while using USB/Serial; move the buzzer to a genuinely free pin.',
      hint: 'What two jobs share the D0/D1 net on an Uno?',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off this lesson\'s serial link like an engineer: explain the UART frame and where its 10 bits go; present the wire budget for the reporter (line time and busy percentage) and use it to judge a proposed faster print rate; walk through how the command sketch handles \'1\', \'0\', a line ending and an unexpected character; and state the D0/D1 rule and the 64-byte buffer rule with their reasons.',
    rubricCriteria: [
      'Describes the frame — idle HIGH, start bit LOW, 8 data bits LSB-first, stop bit HIGH — and derives bit 104.17 µs and byte 1.042 ms at 9600 baud.',
      'Computes the 29-character line at 30.2 ms and the 6.0 % wire occupancy at the 500 ms cadence, and uses the same budget to reject or fix an over-fast print proposal.',
      'Explains available()/read(), the \'1\'/\'0\' actions with printed confirmations, the quiet ignoring of \'\\n\'/\'\\r\', and the polite refusal of anything else.',
      'States that D0 (RX)/D1 (TX) carry the USB serial link and must never be wired while it is in use, and that the 64-byte receive buffer silently drops bytes a lazy sketch fails to read.',
    ],
  },
  sources: [
    {
      id: 'src-ard10-serial-ref',
      type: 'WEB',
      title: 'Arduino Language Reference — Serial: begin, print, println, available, read (baud rates, D0/D1 on the Uno)',
      referenceOrUrl: 'https://docs.arduino.cc/language-reference',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard10-uno-docs',
      type: 'WEB',
      title: 'Arduino Uno Rev3 — official hardware documentation (USB-serial bridge on D0/D1)',
      referenceOrUrl: 'https://docs.arduino.cc/hardware/uno-rev3',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-analog-input-adc', 'ard-ide-first-upload'],
  punjabiSummary:
    'Serial Monitor: Serial.begin(9600) ਨਾਲ board computer ਨਾਲ ਗੱਲ ਕਰਨ ਲੱਗਦਾ ਹੈ — baud ਦੋਵੇਂ ਪਾਸੇ ਇੱਕੋ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ, ਨਹੀਂ ਤਾਂ text ਗੜਬੜ ਦਿਸੇਗਾ। 9600 baud ’ਤੇ ਇੱਕ byte ਨੂੰ 1.042 ms ਲੱਗਦੇ ਹਨ; 29 characters ਵਾਲੀ report line wire ’ਤੇ 30.2 ms ਰਹਿੰਦੀ ਹੈ, ਯਾਨੀ 500 ms ਦੇ interval ਵਿੱਚ wire ਸਿਰਫ਼ 6.0% busy ਹੈ। Serial.available() ਅਤੇ Serial.read() ਨਾਲ board typed commands ਵੀ ਲੈਂਦਾ ਹੈ — 1 ਭੇਜੋ ਤਾਂ LED on, 0 ਭੇਜੋ ਤਾਂ off। D0 ਅਤੇ D1 pins USB serial link ਦੇ ਹੀ ਹਨ, ਇਸ ਲਈ ਉਨ੍ਹਾਂ ’ਤੇ ਕੋਈ circuit ਕਦੇ ਨਾ ਲਗਾਓ।',
  codeExamples: [
    {
      id: 'ard-l10-ex1',
      title: 'Serial reporter: the potentiometer talks',
      code: `// Serial Monitor: the board talks back.
// Every 500 ms the sketch reads the potentiometer on A0 (Lesson 8's
// wiring) and prints the raw count and the voltage it means.
// Open Tools > Serial Monitor and set it to 9600 baud to read along.

const int potPin = A0;

void setup() {
  Serial.begin(9600);        // 9600 bits per second
}

void loop() {
  int reading = analogRead(potPin);
  float voltage = reading * 5.0 / 1024.0;
  Serial.print("Count: ");
  Serial.print(reading);
  Serial.print("  Voltage: ");
  Serial.print(voltage);
  Serial.println(" V");
  delay(500);
}`,
      explanation:
        'Every 500 ms the sketch reads Lesson 8\'s potentiometer and prints one labelled line built from print() pieces and closed by println(). At the midpoint (reading 512) the line is "Count: 512  Voltage: 2.50 V" — 29 characters with CRLF, 30.2 ms on the wire at 9600 baud.',
      lineNotes: [
        { line: 'const int potPin = A0;', note: 'The reporter reuses Lesson 8\'s wiring exactly: potentiometer wiper on A0. Serial adds reporting, not new sensing.' },
        { line: 'Serial.begin(9600);        // 9600 bits per second', note: 'Opens the link at 9600 baud. The Serial Monitor\'s baud selector must be set to the same 9600 or the text decodes as gibberish.' },
        { line: 'int reading = analogRead(potPin);', note: 'The raw count, 0–1023 — printed beside the voltage so wiring faults and maths faults can be told apart.' },
        { line: 'float voltage = reading * 5.0 / 1024.0;', note: 'The Lesson 8 conversion: count × 5.0/1024. Reading 512 gives exactly 2.50 V.' },
        { line: 'Serial.print("Count: ");', note: 'print() sends without a line ending, so the line is assembled piece by piece on one row.' },
        { line: 'Serial.println(" V");', note: 'println() sends its text and then CRLF, ending the line and starting the next one fresh. This closing call is what makes each report one line.' },
        { line: 'delay(500);', note: 'The 500 ms cadence: the 29-character line needs only 30.2 ms of wire, so the link idles about 94 % of the time.' },
      ],
    },
    {
      id: 'ard-l10-ex2',
      title: 'Serial commands: the board takes orders',
      code: `// Serial commands: the board takes orders.
// Type 1 in the Serial Monitor and press Send: the LED on pin 9
// turns on and the board answers. Type 0: off. Anything else gets
// a polite refusal - input you did not plan for is still input.

const int ledPin = 9;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
  Serial.println("Send 1 for ON, 0 for OFF");
}

void loop() {
  if (Serial.available() > 0) {          // at least one byte waiting
    char command = Serial.read();        // take one character
    if (command == '1') {
      digitalWrite(ledPin, HIGH);
      Serial.println("LED ON");
    } else if (command == '0') {
      digitalWrite(ledPin, LOW);
      Serial.println("LED OFF");
    } else if (command == '\\n' || command == '\\r') {
      // The Monitor adds line-ending characters to every send.
      // They are not commands, so they are quietly ignored.
    } else {
      Serial.println("Unknown command - send 1 or 0");
    }
  }
}`,
      explanation:
        'The sketch polls the 64-byte receive buffer: when a byte waits, it reads one character and branches — \'1\' on, \'0\' off, line endings quietly ignored, everything else politely refused. Every action is confirmed in print, so the Monitor shows both the order and the obedience.',
      lineNotes: [
        { line: 'Serial.println("Send 1 for ON, 0 for OFF");', note: 'A greeting printed once in setup(): the board announces its own command set, so the human does not have to remember it.' },
        { line: 'if (Serial.available() > 0) {          // at least one byte waiting', note: 'available() counts bytes waiting in the 64-byte receive buffer. Checking first means read() is only called when there is something to read.' },
        { line: 'char command = Serial.read();        // take one character', note: 'read() removes and returns one byte, treated here as a character. Commands are handled one character at a time.' },
        { line: "if (command == '1') {", note: 'Character comparison: the quotes make \'1\' the character one, not the number 1 — typed input arrives as characters.' },
        { line: 'Serial.println("LED ON");', note: 'Confirmation printed after acting: the Monitor shows the command was received and obeyed, closing the loop for the human.' },
        { line: "} else if (command == '\\n' || command == '\\r') {", note: 'The Monitor appends line-ending characters to each send. They are expected, are not commands, and are quietly ignored — deleting this branch turns every send into a false "Unknown command".' },
        { line: 'Serial.println("Unknown command - send 1 or 0");', note: 'The refusal branch: unplanned input gets a helpful answer and no action. Input you did not plan for is still input.' },
      ],
    },
  ],
};
