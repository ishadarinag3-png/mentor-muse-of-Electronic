import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 12 — DHT11: Temperature & Humidity over One Wire.
 * Numbers ONLY from the build brief (Aosong DHT11 datasheet):
 * 3–5.5 V supply; sampling period ≥ 1 s; humidity 20–90 %RH ±5 %RH;
 * temperature 0–50 °C ±2 °C; pins 1 VDD, 2 DATA, 3 NC, 4 GND; 5 kΩ
 * pull-up, 100 nF cap; start ≥ 18 ms low; response 80/80 µs; bit
 * 50 µs low + 26–28 µs (0) or 70 µs (1); 40-bit frame, checksum =
 * low 8 bits of the sum; example 45 %RH / 25 °C → checksum 70,
 * frame ≈ 3.72 ms; DATA low through 5 kΩ sinks 1.000 mA. Sketch
 * S14 uses the DHT sensor library by Adafruit (with Adafruit
 * Unified Sensor). Expected results are COMPUTED/SIMULATED, never
 * bench-tested. Simulation steps do NOT claim Tinkercad has a
 * DHT11 part.
 */
export const LESSON_ARD_12_DHT11: ArduinoLesson = {
  id: 'ard-dht11-temperature-humidity',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'DHT11: Temperature & Humidity over One Wire',
  shortDescription:
    'An arduino dht11 build — the classic arduino temperature sensor — reads temperature (0–50 °C, ±2 °C) and humidity (20–90 %RH, ±5 %RH) over a single data wire with a timed protocol: an ≥ 18 ms start pulse, an 80 µs + 80 µs reply, then 40 bits whose widths carry the data, protected by a checksum (45 %RH / 25 °C → bytes 45, 0, 25, 0, checksum 70). The sketch needs a library — the DHT sensor library by Adafruit, installed via the Library Manager — and the datasheet\'s discipline: ask at most once per second.',
  estimatedMinutes: 50,
  learningObjectives: [
    'Wire the DHT11 correctly — bare sensor: pin 1 VDD to 5 V, pin 2 DATA to D2 with a 5 kΩ pull-up to 5 V, pin 3 not connected, pin 4 GND, 100 nF across the supply — and explain how a 3-pin module differs (pull-up on the board, only VDD/DATA/GND brought out).',
    'Describe the one-wire protocol in order: host start ≥ 18 ms LOW, sensor response 80 µs LOW + 80 µs HIGH, then 40 bits each sent as 50 µs LOW plus a 26–28 µs HIGH for 0 or a 70 µs HIGH for 1.',
    'Lay out the 40-bit frame (RH integral, RH decimal, T integral, T decimal, checksum) and verify the checksum as the low 8 bits of the sum of the first four bytes — 45 + 0 + 25 + 0 = 70 for the worked frame.',
    'Use the DHT sensor library by Adafruit (installed via the Library Manager) to read humidity and temperature, handle a failed read (NaN) gracefully, and respect the ≥ 1 s sampling period — the sketch waits 2000 ms.',
  ],
  prerequisites: ['ard-serial-monitor', 'ard-digital-input-buttons'],
  whyItMatters:
    'Temperature and humidity are the two most-requested measurements in all of hobby and much of professional electronics — weather stations, greenhouses, server-room monitors, incubators. The DHT11 is the sensor the world learns on, and it teaches a lesson no analog sensor can: digital sensors speak protocols. One wire carries power-hungry timing measured in microseconds, a fixed frame layout, and a checksum that lets the receiver catch corruption. Understanding what the library is doing for you — the start pulse, the bit-width decoding, the checksum — is the difference between using a sensor and being helpless when one misbehaves. Its honesty limits matter too: ±2 °C and ±5 %RH, at most one reading per second — a professional quotes those numbers instead of pretending the sensor is a laboratory instrument.',
  intuitionAnalogy:
    'Think of the DHT11 as a shy expert who answers only when properly summoned, and only in a strict format. You summon by holding the line down for a long, unmistakable moment (≥ 18 ms — a deliberate knock, not a tap). The expert acknowledges twice (80 µs down, 80 µs up: "I am here, I am answering"). Then come 40 answers, each announced the same way — a short 50 µs bow — followed by a pause whose LENGTH is the answer: a short pause (26–28 µs) means 0, a long pause (70 µs) means 1. Finally the expert repeats a checksum — the sum of everything said — so you can catch any mishearing. And the expert tires easily: summon at most once per second, or the answers stop making sense. The library is simply a trained interpreter who performs this ceremony and hands you two numbers.',
  microscopicPhysics:
    'Inside the blue case sit two sensing elements: a humidity-sensitive capacitor whose capacitance shifts with absorbed water vapour, and a temperature-sensing element, both read by a small internal controller that digitises them to whole units — resolution 1 %RH and 1 °C. The DATA line is open-drain style: neither side drives it HIGH; the 5 kΩ pull-up resistor lifts it to 5 V, and the host or the sensor pulls it LOW to signal. That is why the pull-up is not optional decoration — without it the line could never rise and no bit could ever be sent. When the line is held LOW through the 5 kΩ pull-up, the current is 1.000 mA (computed with the app solver) — the only current the host pin ever sinks in this circuit, because the sensor itself is powered from the 5 V rail (drawing 0.5–2.5 mA while measuring, 100–150 µA on standby), never from the data pin. Timing is the encoding: the sensor\'s internal clock stretches each HIGH to 26–28 µs or 70 µs, and the receiver distinguishes 0 from 1 purely by measuring that width — which is why the protocol needs microsecond timing that a library, not hand-written delay() code, should perform. After power-up the sensor needs 1 s before its first instruction, a settling rule the datasheet states plainly.',
  formalDefinition:
    'The DHT11 is a digital temperature and humidity sensor (supply 3–5.5 V DC; humidity 20–90 %RH ±5 %RH; temperature 0–50 °C ±2 °C; resolution 1 %RH / 1 °C; sampling period ≥ 1 s) communicating over a single open-drain data line with a 5 kΩ pull-up. A transaction: the host pulls DATA LOW for ≥ 18 ms and releases; the sensor replies 80 µs LOW + 80 µs HIGH; then 40 bits follow, each framed as 50 µs LOW plus 26–28 µs HIGH (bit 0) or 70 µs HIGH (bit 1). The 40 bits are five bytes — humidity integral, humidity decimal, temperature integral, temperature decimal, checksum — where checksum = (byte1 + byte2 + byte3 + byte4) mod 256. One transaction\'s data phase lasts about 4 ms.',
  coreTheory:
    'A protocol, a frame, and a library — in that order. THE WIRING (see the DHT11 wiring diagram): bare sensor, four pins. Pin 1 (VDD) to 5 V; pin 2 (DATA) to digital pin 2, with a 5 kΩ pull-up from DATA to 5 V and a 100 nF capacitor across VDD–GND, exactly the datasheet\'s typical application (the pull-up value is specified for cables under 20 m); pin 3 is NC — not connected, by design; pin 4 (GND) to GND. The common 3-pin modules (KY-015 style, like the one in the photo) carry the pull-up on the board and bring out only VDD, DATA and GND — same protocol, one less component for you to place, and pin 3 simply does not exist on them. Note what is NOT used: D0/D1 stay empty (Lesson 10\'s rule) because this lesson reports over Serial. (1) THE PROTOCOL (see the protocol strip diagram): idle line HIGH via the pull-up. The host pulls LOW for ≥ 18 ms — the start signal — then releases and waits 20–40 µs. The sensor answers 80 µs LOW + 80 µs HIGH ("present and answering"). Then 40 bits: every bit begins with 50 µs LOW; the following HIGH is 26–28 µs for a 0 or 70 µs for a 1. After the last bit the sensor pulls LOW 50 µs and releases the line. The data phase for the worked frame (45 %RH / 25 °C, with 10 ones and 30 zeros) totals 3510 µs of bits + 160 µs response + 50 µs end = 3720 µs ≈ 3.72 ms — matching the datasheet\'s own "about 4 ms" (extremes: an all-zero frame would take 3.29 ms, an all-one frame 5.01 ms). The ≥ 18 ms start dominates the whole ≈ 22 ms transaction. (2) THE FRAME AND ITS CHECKSUM (worked example): five bytes — RH integral, RH decimal, T integral, T decimal, checksum. For 45 %RH and 25 °C the bytes are 45, 0, 25, 0 and the checksum is the low 8 bits of 45 + 0 + 25 + 0 = 70. The receiver recomputes the sum and compares: a mismatch means the frame was corrupted in transit and must be discarded, not displayed. (3) THE LIBRARY AND THE DISCIPLINE: the sketch does not bit-bang this by hand — it uses the DHT sensor library by Adafruit (which itself needs the Adafruit Unified Sensor library; both install through the IDE\'s Library Manager). dht.readHumidity() and dht.readTemperature() perform the whole ceremony and return floats — or NaN ("not a number") if the sensor did not answer or the checksum failed, which the sketch tests with isnan() and answers with a wiring message instead of printing nonsense. And the datasheet\'s sampling period rules the loop: ask at most once per second. The sketch waits 2000 ms between readings — complying with margin — after honouring the 1 s power-up wait before the first instruction.',
  mathematicalModel: [
    {
      id: 'eq-ard12-checksum',
      name: 'DHT11 Checksum: Low 8 Bits of the Byte Sum',
      latex: '\\text{checksum} = (B_1 + B_2 + B_3 + B_4) \\bmod 256 = (45 + 0 + 25 + 0) \\bmod 256 = 70',
      plain: 'Checksum = (RH int + RH dec + T int + T dec) mod 256; for 45 %RH / 25 °C the frame is 45, 0, 25, 0, 70',
      variables: [
        { symbol: 'B_1, B_2', meaning: 'Humidity bytes: integral then decimal part of the %RH reading (45 and 0 for 45 %RH)', unit: 'Byte (0–255)' },
        { symbol: 'B_3, B_4', meaning: 'Temperature bytes: integral then decimal part of the °C reading (25 and 0 for 25 °C)', unit: 'Byte (0–255)' },
        { symbol: '\\text{checksum}', meaning: 'Fifth byte: the low 8 bits (mod 256) of the sum of the first four bytes; the receiver recomputes and compares', unit: 'Byte (70 for the worked frame)' },
      ],
      workedSubstitution:
        'Worked frame, 45 %RH and 25 °C: bytes are 45, 0, 25, 0. Sum = 45 + 0 + 25 + 0 = 70. 70 mod 256 = 70 (the sum is already one byte). The sensor sends 70 as the fifth byte; the library recomputes 70 from the received four and accepts the frame only because they match.',
      result: 'Frame 45, 0, 25, 0, checksum 70 ✓ — accepted',
    },
    {
      id: 'eq-ard12-frame-time',
      name: 'Frame Duration from Bit Timings',
      latex: 'T_{\\text{data}} = 160 + (30 \\times 126) + (10 \\times 120) + 50\\ \\text{... see worked substitution} \\approx 3720\\ \\mu\\text{s} \\approx 3.72\\ \\text{ms}',
      plain: 'Response 160 µs + 30 zero-bits + 10 one-bits + 50 µs end mark ≈ 3.72 ms for the 45/25 frame — the datasheet\'s "about 4 ms"',
      variables: [
        { symbol: 'T_0', meaning: 'One 0 bit on the wire: 50 µs LOW + ~26 µs HIGH (datasheet range 26–28 µs)', unit: 'Microseconds (≈ 76–78 µs)' },
        { symbol: 'T_1', meaning: 'One 1 bit on the wire: 50 µs LOW + 70 µs HIGH', unit: 'Microseconds (120 µs)' },
        { symbol: 'T_{\\text{data}}', meaning: 'Whole data phase: response (80 + 80 µs) + 40 bits + end mark (50 µs LOW)', unit: 'Milliseconds (≈ 3.72 ms for the worked frame)' },
      ],
      workedSubstitution:
        'The worked frame\'s 40 bits contain 10 ones and 30 zeros. Using the datasheet timings (0-bit HIGH ≈ 26–28 µs, 1-bit HIGH = 70 µs, every bit preceded by 50 µs LOW), the brief\'s computed bit total is 3510 µs. Add the response 80 + 80 = 160 µs and the 50 µs end mark: 3510 + 160 + 50 = 3720 µs ≈ 3.72 ms. Bounds: all-zero data would take 3.29 ms, all-one data 5.01 ms — the datasheet\'s "about 4 ms" sits between them.',
      result: 'Worked frame data phase ≈ 3.72 ms; full transaction ≈ 22 ms, dominated by the ≥ 18 ms start',
    },
  ],
  derivationSteps: [
    'Establish the line discipline first: the DATA line is pulled HIGH by the 5 kΩ resistor and only ever pulled LOW actively, so "sending" means timed pulling-down — and holding it LOW costs (5 V)/(5 kΩ) = 1.000 mA, computed with the solver.',
    'Sequence the transaction from the datasheet: start ≥ 18 ms LOW (host), 20–40 µs release, response 80 µs LOW + 80 µs HIGH (sensor), 40 bits, 50 µs end LOW, release.',
    'Decode one bit: every bit is 50 µs LOW plus a HIGH whose width is the data — 26–28 µs = 0, 70 µs = 1. Width, not presence, carries the information.',
    'Assemble the frame: 8 bits × 5 bytes in the fixed order RH-int, RH-dec, T-int, T-dec, checksum. For the worked values that is 45, 0, 25, 0, and the checksum byte.',
    'Verify the checksum arithmetically: (45 + 0 + 25 + 0) mod 256 = 70, matching the sent fifth byte — the frame is accepted; any single flipped bit would break the equality and the frame would be discarded.',
    'Total the time honestly: bits 3510 µs + response 160 µs + end 50 µs ≈ 3.72 ms of data phase, but the ≥ 18 ms start makes the full transaction ≈ 22 ms — and the ≥ 1 s sampling period, not the wire speed, is what limits the reading rate.',
  ],
  assumptions: [
    'The bare-sensor wiring follows the datasheet\'s typical application: 5 kΩ pull-up on DATA (cable under 20 m) and 100 nF between VDD and GND; 3-pin modules carry the pull-up on the board instead.',
    'The worked frame (45 %RH, 25 °C) is a representative example chosen to exercise the checksum; the sensor\'s accuracy remains ±5 %RH and ±2 °C regardless of how clean the frame is.',
    'Timings, the checksum and the 1.000 mA pull-up current are COMPUTED from the datasheet and the app solver — not bench-tested.',
  ],
  workedExample: {
    problemStatement:
      'A DHT11 answers a reading request and the host captures this frame: 45, 0, 25, 0, 70. (a) What humidity and temperature does the frame claim? (b) Verify the checksum — should the host accept this frame? (c) A second frame arrives as 45, 0, 25, 0, 71. What must the host do, and why? (d) Roughly how long did the data phase of the good frame occupy the wire?',
    givenValues: {
      'Frame layout': 'RH integral, RH decimal, T integral, T decimal, checksum',
      'Checksum rule': 'Low 8 bits (mod 256) of the sum of the first four bytes',
      'Bit timings': '50 µs LOW + 26–28 µs HIGH (0) or 70 µs HIGH (1); response 80 + 80 µs',
    },
    stepByStepSolution: [
      'Step 1 (a): Read the bytes in layout order: humidity = 45 + 0/10 = 45 %RH; temperature = 25 + 0/10 = 25 °C. (The DHT11 reports whole units, so the decimal bytes are 0 here.)',
      'Step 2 (b): Recompute the checksum: 45 + 0 + 25 + 0 = 70; 70 mod 256 = 70. The recomputed value equals the received fifth byte (70) — the frame is internally consistent, accept it.',
      'Step 3 (c): The second frame\'s data bytes still sum to 70 but it claims checksum 71 — mismatch. At least one byte was corrupted or mis-timed in transit. The host must discard the whole frame and wait for the next reading (respecting the ≥ 1 s sampling period); displaying its values would mean displaying data known to be damaged.',
      'Step 4 (d): The good frame\'s 40 bits hold 10 ones and 30 zeros; the brief\'s computed bit total is 3510 µs. Add response 160 µs and end mark 50 µs: ≈ 3720 µs ≈ 3.72 ms — the datasheet\'s "about 4 ms".',
    ],
    finalAnswer: 'Frame claims 45 %RH and 25 °C; checksum verifies (45 + 0 + 25 + 0 = 70) so it is accepted; the frame ending in 71 fails the checksum and must be discarded; data phase ≈ 3.72 ms',
  },
  circuitDiagram: {
    title: 'DHT11 Wiring: VDD 5 V, DATA to D2 with 5 kΩ Pull-Up, NC Open, GND',
    circuitId: 'ard-l12-dht11-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  Bare DHT11 (front view, pins left to right):
  Pin 1 VDD ---- 5 V        [100 nF cap: VDD to GND]
  Pin 2 DATA --- D2, and --- [ 5 kohm pull-up ] --- 5 V
  Pin 3 NC ----- (not connected - by design)
  Pin 4 GND ---- GND

  DATA held LOW through the pull-up: 5 V / 5 kohm = 1.000 mA.
  The sensor is powered from the 5 V rail, never from pin D2.
  3-pin modules carry the pull-up on the board:
  only VDD / DATA / GND come out.`,
    schematicNodes: ['Pin 1 VDD → 5 V (+ 100 nF to GND)', 'Pin 2 DATA → D2 with 5 kΩ pull-up to 5 V', 'Pin 3 NC — unconnected', 'Pin 4 GND → GND'],
    diagramExplanation: {
      whatItRepresents: 'The datasheet\'s typical application circuit for the bare 4-pin sensor: power, one open-drain data line with its pull-up, a supply capacitor, and one deliberately empty pin.',
      keyParts: ['DHT11 pins 1–4 in order (VDD, DATA, NC, GND)', '5 kΩ pull-up from DATA to 5 V', '100 nF capacitor across VDD–GND', 'Host pin D2 (never D0/D1 — Serial stays free)'],
      signalRelationships: 'Power flows from the 5 V rail into pin 1; information flows both ways on the single DATA line as timed LOW pulses against the pull-up\'s HIGH; pin 3 carries nothing, ever.',
      whatToNotice: 'The pull-up is part of the signalling, not an accessory: it is the only thing that ever makes DATA HIGH. And the empty pin 3 is correctness, not an unfinished wiring job.',
      commonMistake: 'Counting the pins from the wrong side (or wiring a 3-pin module as if it were the bare sensor), which puts 5 V on DATA or leaves the sensor unpowered — the sensor then never answers and the sketch reports exactly that.',
    },
  },
  visuals: [
    {
      id: 'ard-l12-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The DHT11 on its 3-pin module',
      caption:
        'The DHT11 sensor in its blue vented case, mounted on a 3-pin module board labelled +, out and -. The module carries the pull-up resistor on the board and brings out only power, data and ground — the bare sensor\'s fourth pin (NC) does not exist here, and pin 3 of the bare part is not connected in any case.',
      photo: {
        src: '/photos/ard-l12-dht11-module.jpg',
        alt: 'The DHT11 sensor in its blue vented case, mounted on a 3-pin module board labelled +, out and -',
        fileName: 'Dht11.jpg',
        credit: 'Edwiyanto',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dht11.jpg',
      },
    },
    {
      id: 'ard-l12-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'DHT11 wiring: four pins, one pull-up, one empty pin',
      caption:
        'The bare sensor wired per the datasheet: VDD to 5 V with a 100 nF capacitor, DATA to D2 with the 5 kΩ pull-up to 5 V, NC unconnected, GND to GND. Holding DATA low through that pull-up costs exactly 1.000 mA (computed) — and the module note explains the 3-pin variant.',
      primary: true,
      diagramId: 'ard-d-dht11-wiring',
    },
    {
      id: 'ard-l12-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'The one-wire protocol, on a timing strip',
      caption:
        'One transaction drawn in time: the host\'s ≥ 18 ms start, the sensor\'s 80 µs + 80 µs response, a 0 bit (50 + 26–28 µs) beside a 1 bit (50 + 70 µs), and the 40-bit frame layout with the worked example — 45, 0, 25, 0, checksum 70 — totalling ≈ 3.7 ms of data phase.',
      diagramId: 'ard-p-dht11-protocol',
    },
    {
      id: 'ard-l12-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The finished build: Uno plus DHT11 module',
      caption:
        'An Arduino Uno wired to a DHT11 module with three jumper wires: power, ground and one data line. This is the whole hardware of the lesson — everything else (the protocol ceremony, the checksum, the 2-second discipline) happens in the library and the sketch, and the readings appear in Lesson 10\'s Serial Monitor.',
      photo: {
        src: '/photos/ard-l12-uno-dht11.jpg',
        alt: 'An Arduino Uno wired to a DHT11 module with three jumper wires: power, ground and one data line',
        fileName: 'Arduino uno dht11.jpg',
        credit: 'Edwiyanto',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arduino_uno_dht11.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'A library is a protocol performed on your behalf: readHumidity() hides the 18 ms start, the microsecond bit decoding and the checksum — but when a read fails, only someone who knows the ceremony can debug it (power? pull-up? pin? timing?). Learn the protocol, then happily use the library.',
    'NaN handling is the professional pattern for sensor code: a failed read is information ("Sensor did not answer - check the wiring"), not a number. Printing a failed read as 0.0 would silently poison logs and control decisions downstream.',
    'Respect for a sensor\'s rate limit is part of reading its datasheet: the ≥ 1 s sampling period is a physical recovery time inside the sensor, and the sketch\'s 2000 ms wait complies with margin. Polling faster does not get fresher data — it gets failures.',
    'Quote accuracy with readings, always: a DHT11 display honestly reads "25 °C ±2 °C, 45 %RH ±5 %RH". Knowing what a sensor cannot do is what separates an instrument from a toy — and tells you when a design needs a better sensor.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE (Library Manager) + Serial Monitor at 9600 baud',
    steps: [
      'Install the library first: in the IDE\'s Library Manager, install "DHT sensor library" by Adafruit (accept its dependency, Adafruit Unified Sensor, if offered). Without it the sketch cannot compile.',
      'Wire the sensor per the diagram (bare part: 5 kΩ pull-up on DATA to D2, 100 nF across the supply, pin 3 empty; module: three wires, pull-up already on board). Keep D0/D1 empty for Serial.',
      'Upload the sketch and open the Serial Monitor at 9600 baud. Allow the sensor its 1 s power-up settle before expecting the first line.',
      'Expect one line every 2 s in the form "Humidity: 45.00 %  Temperature: 25.00 C" (your room\'s values will differ; the format and cadence are the check).',
      'Breathe gently near the sensor from a short distance and watch humidity climb over the next few readings, then settle back — slowly, because readings come at most once per second by design and the sketch samples every 2 s.',
      'If "Sensor did not answer - check the wiring" appears, treat it as the checksum/answer path working correctly and go to the troubleshooting matrix — do not just re-upload and hope.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): one Serial line every 2000 ms with humidity in the 20–90 %RH range and temperature in 0–50 °C, each honest to ±5 %RH / ±2 °C; a valid frame\'s checksum recomputes exactly (45 + 0 + 25 + 0 = 70 for the worked example); DATA held LOW sinks 1.000 mA through the 5 kΩ pull-up.',
    safetyPrecautions: [
      'Count the bare sensor\'s pins from the front (vented side) before wiring: reversing VDD and GND is the classic DHT11 killer mistake — power down while wiring, and double-check pin 1 before plugging USB back in.',
      'Never power the sensor from a digital pin: it draws 0.5–2.5 mA while measuring from the 5 V rail; the data pin\'s only job is the 1.000 mA pull-up signalling.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'Be honest about the tool first: Tinkercad does not offer a DHT11 part, so this simulation rehearses everything around the sensor rather than the sensor itself — wiring discipline, the Serial output format, and the reading cadence.',
      'In Tinkercad, wire an Uno with the DHT11 connections laid out as the diagram shows (5 V, GND, and the DATA line to D2 with a 5 kΩ pull-up resistor placed), as a wiring rehearsal you can check against the diagram pin by pin.',
      'Paste the sketch (with the DHT library lines) into the code editor and study where each library call sits; note that the simulated environment cannot run the DHT11 protocol itself — the real readings come from the physical kit.',
      'On the physical kit (the course kit includes the sensor path for this lesson), run the measurement procedure and rehearse the Serial behaviour: 2-second cadence, the exact line format, and the "Sensor did not answer" message when you (with power off) lift the DATA wire and restore it.',
    ],
    expectedResult:
      'The wiring rehearsal matches the diagram exactly, and on the physical kit the Serial Monitor shows one formatted line every 2 s — or the honest failure message when the sensor cannot answer. No simulated DHT11 reading is claimed, because the simulator has no such part.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketch compile-verified with arduino-cli (Arduino AVR core 1.8.8; DHT sensor library 1.4.7 by Adafruit + Adafruit Unified Sensor 1.1.15) and circuit behaviour validated by computational simulation — see the course build report. Not bench-tested. Tinkercad has no DHT11 part; the simulation steps say so rather than claiming otherwise.',
  },
  commonMisconceptions: [
    {
      misconception: 'The DHT11 is an analog sensor — D2 must be reading a voltage that varies with temperature.',
      scientificReality:
        'D2 carries a digital protocol, not a level: the information is in pulse WIDTHS (26–28 µs vs 70 µs HIGH times) inside a 40-bit frame. analogRead plays no part; the pin is read as a precisely timed digital line, which is why a library doing microsecond timing does the work.',
    },
    {
      misconception: 'Pin 3 must be wired somewhere — an unconnected pin means the wiring is unfinished.',
      scientificReality:
        'Pin 3 is NC: not connected, by the manufacturer\'s design. It has no internal function to wire to. On 3-pin modules it does not even exist as a pin. Leaving it empty is the correct, complete wiring.',
    },
    {
      misconception: 'Reading the sensor every 100 ms gives fresher, better data.',
      scientificReality:
        'The datasheet sets a sampling period of ≥ 1 s: the sensor needs that long between measurements. Asking more often does not speed it up — it produces failed reads (NaN in the sketch). The sketch\'s 2000 ms wait complies with margin; patience is the specified interface.',
    },
    {
      misconception: 'If the library is installed, wiring details like the pull-up no longer matter on the bare sensor.',
      scientificReality:
        'The library performs timing and maths; it cannot lift the DATA line. Without the 5 kΩ pull-up (or a module that carries one) the open-drain line never rises, no bits form, and every read fails. Software and circuit are both halves of the protocol.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'Every read prints "Sensor did not answer - check the wiring"',
      probableCause: 'Sensor not answering: VDD/GND swapped or miscounted, DATA on the wrong pin, missing pull-up on a bare sensor, or the first read attempted before the 1 s power-up settle finished',
      diagnosticCheck: 'Power down. Count pins from the vented front: 1 = VDD to 5 V, 2 = DATA to D2 with 5 kΩ to 5 V, 3 = empty, 4 = GND. Confirm the sketch\'s dhtPin is 2 and matches the wiring. On a module, confirm you are not adding a second, wrong "pull-up" story — the module carries its own.',
      remedy: 'Correct the wiring pin by pin against the diagram, then re-power and wait a full second before judging the first reading.',
    },
    {
      symptom: 'The sketch will not compile: "DHT.h: No such file or directory"',
      probableCause: 'The DHT sensor library is not installed — the sketch depends on it by design',
      diagnosticCheck: 'Open the IDE\'s Library Manager and search "DHT sensor library" — check whether the Adafruit entry shows as installed (with Adafruit Unified Sensor).',
      remedy: 'Install "DHT sensor library" by Adafruit via the Library Manager, accept the Unified Sensor dependency, and recompile.',
    },
    {
      symptom: 'Readings appear, but intermittently fail or freeze when the loop is made faster',
      probableCause: 'The sampling period is being violated: reads requested more often than once per second return NaN or stale behaviour',
      diagnosticCheck: 'Find the delay between read calls in loop(): it must total ≥ 1000 ms; the lesson sketch uses delay(2000).',
      remedy: 'Restore the 2000 ms wait (never below the datasheet\'s 1 s minimum) — the sensor\'s recovery time is physics, not a suggestion.',
    },
  ],
  hardwareApplication:
    'DHT11-class sensors run in weather stations, greenhouse and warehouse monitors, incubators and server-room alarms worldwide — anywhere ±2 °C and ±5 %RH honestly suffice and a reading a second is plenty. The Uno-plus-module build in the APPLICATION photo is the complete instrument; Lesson 10\'s Serial Monitor is its display, and the checksum discipline learned here is the same one guarding data in far larger systems.',
  practiceQuestions: [
    {
      id: 'q-ard-12-1',
      question: 'A frame arrives as bytes 45, 0, 25, 0 with checksum byte 70. What does the host conclude, and what reading does it report?',
      options: [
        'Reject it — the checksum should equal the temperature byte, 25.',
        'Accept it: 45 + 0 + 25 + 0 = 70 (mod 256), matching the checksum; the reading is 45 %RH and 25 °C.',
        'Accept it, but the reading is 70 %RH and 45 °C because the checksum comes first in importance.',
        'Reject it — a valid frame must have non-zero decimal bytes.',
      ],
      correctOptionIndex: 1,
      explanation:
        'The checksum is the low 8 bits of the sum of the first four bytes: 45 + 0 + 25 + 0 = 70, which matches the fifth byte, so the frame is accepted. In layout order (RH integral, RH decimal, T integral, T decimal) it reports humidity 45 %RH and temperature 25 °C. Zero decimal bytes are normal — the DHT11 resolves whole units.',
      hint: 'Add the first four bytes and compare with the fifth before reading any values.',
    },
    {
      id: 'q-ard-12-2',
      question: 'A builder wires a bare DHT11 but leaves out the 5 kΩ pull-up, and every read fails. Why?',
      options: [
        'The pull-up sets the sensor\'s accuracy; without it readings drift but still arrive.',
        'The DATA line is open-drain: only the pull-up can raise it HIGH, so without it no start response, no bits and no frame can ever form.',
        'The Arduino pin D2 is damaged by the missing resistor and must be replaced.',
        'The library refuses to run without detecting exactly 5 kΩ on the line.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Neither the host nor the sensor drives DATA HIGH — both only pull it LOW, and the 5 kΩ pull-up to 5 V is what returns the line HIGH between pulses. Without it the line sits LOW forever: the sensor\'s 80 µs response and every bit (whose HIGH width carries the data) are impossible. (3-pin modules work without an external pull-up because they carry one on the board.)',
      hint: 'Ask who, in this circuit, is responsible for making the line HIGH.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the DHT11 build like an engineer: wire the bare sensor from memory (all four pins, the pull-up, the capacitor) and contrast it with the 3-pin module; narrate one full transaction in timing order from the ≥ 18 ms start to the end mark; verify the worked frame\'s checksum and state what a mismatch commands; and defend the sketch\'s library use, its NaN handling and its 2000 ms wait against the datasheet.',
    rubricCriteria: [
      'Wires pin 1 VDD to 5 V, pin 2 DATA to D2 with a 5 kΩ pull-up (and 100 nF across the supply), pin 3 NC left empty, pin 4 GND — and notes the module carries the pull-up and exposes only three pins.',
      'Orders the protocol correctly: start ≥ 18 ms LOW, response 80 µs LOW + 80 µs HIGH, bits as 50 µs LOW + 26–28 µs (0) or 70 µs (1) HIGH, ≈ 3.72 ms data phase for the worked frame.',
      'Recomputes the checksum (45 + 0 + 25 + 0 = 70, mod 256) and states that a mismatch means discard the frame, never display it.',
      'Names the required library (DHT sensor library by Adafruit, via the Library Manager), explains the isnan() failure path, and justifies the 2000 ms wait against the ≥ 1 s sampling period — plus the sensor\'s honest limits (±2 °C, ±5 %RH).',
    ],
  },
  sources: [
    {
      id: 'src-ard12-dht11-datasheet',
      type: 'DATASHEET',
      title: 'Aosong DHT11 datasheet — supply 3–5.5 V, ≥ 1 s sampling, 20–90 %RH ±5 %RH, 0–50 °C ±2 °C, pinout, 5 kΩ pull-up typical application, single-wire timing and checksum',
      referenceOrUrl: 'DHT11 Humidity & Temperature Sensor datasheet (Aosong)',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard12-dht-library',
      type: 'WEB',
      title: 'Adafruit DHT sensor library — Arduino Library Manager listing (DHT sensor library by Adafruit, with Adafruit Unified Sensor dependency)',
      referenceOrUrl: 'https://docs.arduino.cc/libraries/dht-sensor-library',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-serial-monitor', 'ard-digital-input-buttons'],
  punjabiSummary:
    'DHT11 Sensor: DHT11 ਇੱਕ digital sensor ਹੈ ਜੋ ਇੱਕੋ wire ’ਤੇ temperature (0–50 °C, ±2 °C) ਅਤੇ humidity (20–90 %RH, ±5 %RH) ਦੱਸਦਾ ਹੈ। Host ਪਹਿਲਾਂ ≥ 18 ms ਲਈ line ਨੂੰ LOW ਕਰਦਾ ਹੈ, ਫਿਰ sensor 80 µs + 80 µs ਦਾ ਜਵਾਬ ਦੇ ਕੇ 40 bits ਭੇਜਦਾ ਹੈ — bit ਦੀ HIGH ਚੌੜਾਈ (26–28 µs = 0, 70 µs = 1) ਹੀ data ਹੈ। ਆਖਰੀ byte checksum ਹੁੰਦਾ ਹੈ: 45 %RH ਅਤੇ 25 °C ਲਈ 45 + 0 + 25 + 0 = 70। Sketch ਲਈ Adafruit ਦੀ DHT sensor library Library Manager ਤੋਂ install ਕਰਨੀ ਪੈਂਦੀ ਹੈ, ਅਤੇ sensor ਨੂੰ ਇੱਕ second ਵਿੱਚ ਇੱਕ ਤੋਂ ਵੱਧ ਵਾਰ ਨਹੀਂ ਪੁੱਛਣਾ — sketch 2000 ms ਉਡੀਕਦਾ ਹੈ।',
  codeExamples: [
    {
      id: 'ard-l12-ex1',
      title: 'DHT11: temperature and humidity over one wire',
      code: `// DHT11: temperature and humidity over one wire.
// The DHT11 speaks a timed single-wire protocol; the DHT library
// (by Adafruit) handles the microsecond timing and the checksum.
// Wiring: pin 1 (VDD) to 5 V, pin 2 (DATA) to digital pin 2 with a
// 5k pull-up resistor to 5 V, pin 3 not connected, pin 4 (GND) to
// GND. The datasheet's rule: ask at most once per second - this
// sketch waits two seconds between readings.

#include <DHT.h>

const int dhtPin = 2;
DHT dht(dhtPin, DHT11);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  delay(2000);                       // respect the 1 s sampling period
  float humidity = dht.readHumidity();
  float temperature = dht.readTemperature();

  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("Sensor did not answer - check the wiring");
    return;
  }

  Serial.print("Humidity: ");
  Serial.print(humidity);
  Serial.print(" %  Temperature: ");
  Serial.print(temperature);
  Serial.println(" C");
}`,
      explanation:
        'The DHT sensor library by Adafruit (installed via the Library Manager, with Adafruit Unified Sensor) performs the whole one-wire ceremony — start pulse, bit decoding, checksum — and returns two floats every 2 s, respecting the datasheet\'s ≥ 1 s sampling period. A failed read returns NaN and is reported as a wiring problem, never printed as data.',
      lineNotes: [
        { line: '#include <DHT.h>', note: 'A library is REQUIRED for this lesson: install "DHT sensor library" by Adafruit from the IDE\'s Library Manager (it brings the Adafruit Unified Sensor dependency). Without it, this line cannot compile.' },
        { line: 'const int dhtPin = 2;', note: 'DATA goes to D2 — deliberately not D0/D1, which stay reserved for the USB Serial link this very sketch prints through.' },
        { line: 'DHT dht(dhtPin, DHT11);', note: 'Creates the sensor object, told both where it is wired (pin 2) and what it is (DHT11) — the library supports sibling sensors, so the type is stated, not assumed.' },
        { line: 'dht.begin();', note: 'Initialises the sensor interface in setup(). The datasheet also asks for 1 s of settling after power-up before the first instruction — the loop\'s opening delay covers it.' },
        { line: 'delay(2000);                       // respect the 1 s sampling period', note: 'The datasheet\'s discipline, in code: ask at most once per second. 2000 ms complies with a full second of margin.' },
        { line: 'float humidity = dht.readHumidity();', note: 'One library call performs the entire transaction — ≥ 18 ms start, 80/80 µs response, 40 timed bits, checksum verification — and returns %RH, or NaN if the frame failed.' },
        { line: 'if (isnan(humidity) || isnan(temperature)) {', note: 'The failure check: NaN means the sensor did not answer or the checksum rejected the frame. Testing it is what keeps a wiring fault from being printed as weather.' },
        { line: 'Serial.println("Sensor did not answer - check the wiring");', note: 'Failure reported as information, in words — then return skips the print block, so no invented numbers ever reach the Monitor.' },
      ],
    },
  ],
};
