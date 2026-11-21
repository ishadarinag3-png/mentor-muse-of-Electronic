import type { ArduinoLesson } from '../../codeExampleTypes';

/**
 * Arduino Lesson 13 — Distance & Presence Sensing: HC-SR04 + PIR.
 * Numbers ONLY from the build brief (ElecFreaks HC-SR04 datasheet;
 * Adafruit PIR guide; ATmega328P datasheet): HC-SR04 DC 5 V, working
 * current 15 mA, range 2 cm–4 m, accuracy 3 mm, measuring angle 15°,
 * trigger = 10 µs TTL pulse, 8 × 40 kHz bursts, range = high-level
 * time × 340 m/s / 2, µs/58 = cm, cycle > 60 ms; echo table computed
 * at c = 343 m/s (20 °C) ⇒ 58.31 µs per cm, sketch divides by 58 and
 * reads a uniform +0.5% high; pulseIn timeout 30000 µs ⇒ 0 at
 * ≈ 5.2 m. PIR: OUT 3.3 V HIGH vs VIH min 0.6 × Vcc = 3.0 V ⇒ 0.3 V
 * margin; stabilise 30–60 s; LED branch (D9, 220 Ω, red Vf 2.0) MNA
 * 13.636 mA. Sketches S15/S16 compile-verified with arduino-cli for
 * arduino:avr:uno; behaviour simulation/computation-checked, never
 * bench-tested.
 */
export const LESSON_ARD_13_HCSR04_PIR: ArduinoLesson = {
  id: 'ard-hcsr04-pir-sensing',
  stageId: 'STAGE_4_ARDUINO',
  chapterId: 'ch-13-arduino',
  level: 'LEVEL_4_SYSTEMS',
  depthClassification: 'CORE',
  difficulty: 'INTERMEDIATE',
  moduleTitle: 'Module 8: Arduino & Microcontroller Projects',
  title: 'Distance & Presence Sensing: HC-SR04 and PIR',
  shortDescription:
    'An arduino ultrasonic sensor build — the HC-SR04 — measures distance by timing sound: a 10 µs trigger makes it fire 8 × 40 kHz bursts, and the Echo pulse width is the measurement (µs ÷ 58 = cm; a 100 cm wall returns 5831 µs and displays 100.5 cm — a known +0.5% bias from the /58 shortcut). Beside it, a pir motion sensor arduino build watches for warm bodies moving: its OUT pin rises to 3.3 V, which the Uno reads as HIGH with 0.3 V of margin to spare. Two different physics — echoes and infrared change — one lesson in sensing what you cannot touch.',
  estimatedMinutes: 60,
  learningObjectives: [
    'Wire the HC-SR04 (Vcc to 5 V, GND to GND, Trig to D7, Echo to D8) and explain the measurement cycle: a 10 µs trigger pulse, 8 × 40 kHz bursts from the module, then an Echo pulse whose width pulseIn() times — with cycles kept over 60 ms apart.',
    'Convert echo time to distance both ways — d = t × c / 2 from physics and the datasheet shortcut cm = µs / 58 — and state the shortcut\'s known bias: it reads a uniform +0.5% high (5831 µs → 100.5 cm for a true 100 cm).',
    'Wire the PIR sensor (VCC to 5 V, GND to GND, OUT to D2) with its demo LED on D9 through 220 Ω, and explain why its 3.3 V output still reads HIGH reliably: the ATmega328P\'s VIH minimum is 0.6 × Vcc = 3.0 V, leaving 0.3 V of margin.',
    'Run both sketches (S15 ranging, S16 motion) and handle their honest edge cases: a pulseIn timeout of 30000 µs returns 0, meaning "nothing within range" — and a PIR needs 30–60 s to stabilise after power-up before its readings can be trusted.',
  ],
  prerequisites: ['ard-serial-monitor', 'ard-digital-input-buttons'],
  whyItMatters:
    'Distance and presence are the two questions almost every interactive project asks first: how far is the obstacle, and is someone there? Robots brake on the HC-SR04\'s answer; lights, alarms and camera traps wake on the PIR\'s. The pair also teaches the two great families of sensing in one lesson. The HC-SR04 is an active, timed sensor — it shouts (in ultrasound) and times the echo, so its output is a number you compute from physics, complete with a shortcut formula whose small, known error you can name. The PIR is a passive, event sensor — it emits nothing, watches infrared, and answers with a single digital level whose 3.3 V height you must check against the microcontroller\'s input threshold before trusting it. Measuring time, converting units, checking logic margins: that is sensing done professionally.',
  intuitionAnalogy:
    'The HC-SR04 is a bat in a box. It clicks — eight very short, very high-pitched clicks at 40 kHz, far above hearing — and then listens with its second metal can for the echo bouncing back. The longer the echo takes to return, the farther the wall. The module does the shouting and listening; your sketch is the stopwatch: it times how long the Echo pin stays HIGH, and that time IS the distance, once you divide by two (the sound went there AND back) and by the speed of sound. The PIR is the opposite temperament: a silent guard with a faceted plastic eye. It never transmits anything. Its pyroelectric element feels the infrared glow of warm bodies, and its Fresnel lens chops the view into segments — so a person walking across the room makes the infrared pattern CHANGE, segment by segment, and change is exactly what the sensor reports: OUT rises to 3.3 V and stays up for a few seconds. One sensor measures; the other notices.',
  microscopicPhysics:
    'In the HC-SR04, a piezoelectric transducer converts the module\'s electrical drive into 8 bursts of 40 kHz sound (the T can), and a twin transducer (the R can) converts the returning pressure wave back into a signal the module\'s logic turns into the Echo pulse. Sound at 20 °C travels at 343 m/s, so each centimetre of one-way distance costs the round trip 2 × 0.01 m ÷ 343 m/s ≈ 58.31 µs of echo width — the physical origin of the datasheet\'s "µs/58 = cm" shortcut. The module draws its 15 mA working current from the 5 V rail; Trig and Echo carry signals only, never power. In the PIR, the sensing element is pyroelectric: it generates a small charge when the infrared falling on it CHANGES, and produces nothing for a steady scene — a warm person standing perfectly still fades from its view. The white Fresnel dome is a lens array that slices the roughly 110° × 70° field into segments, so movement across the room becomes a sequence of infrared changes the element can feel. The module\'s onboard regulator drops its 5–12 V supply to the 3.3 V its logic runs on, which is why OUT swings 0 V to 3.3 V — and why the margin check against the Uno\'s 3.0 V VIH minimum matters.',
  formalDefinition:
    'The HC-SR04 is an ultrasonic ranging module (DC 5 V; working current 15 mA; range 2 cm–4 m; accuracy 3 mm; measuring angle 15°; 45 × 20 × 15 mm). A 10 µs TTL trigger pulse starts a measurement: the module emits 8 × 40 kHz bursts and raises Echo for a time equal to the sound\'s round trip, so range = high-level time × 340 m/s / 2 per the datasheet (µs/58 = cm; µs/148 = inch); the measurement cycle should exceed 60 ms. A PIR (passive infrared) motion sensor module detects CHANGES in infrared radiation from warm bodies moving across its Fresnel lens segments: OUT is 3.3 V HIGH / 0 V LOW, the module accepts 5–12 V supply (onboard 3.3 V regulator), needs 30–60 s to stabilise after power-up, detects up to ~6 m over roughly 110° × 70° (varies by module), and offers a retrigger jumper (H = retrigger, L = non-retrigger) plus two potentiometers — sensitivity, and ON-time from roughly 2.5 s to roughly 250 s — with about 2.5 s of blocked time between triggers.',
  coreTheory:
    'Two sensors, two contracts with the sketch. (1) THE HC-SR04 CYCLE (see the echo-timing diagram): Trig idles LOW. The sketch pulses it HIGH for exactly 10 µs — the datasheet\'s trigger. The module fires its 8 × 40 kHz bursts and raises Echo; Echo falls when the reply arrives (or the module gives up). pulseIn(echoPin, HIGH, 30000) times that HIGH width in microseconds, with a 30000 µs timeout: at 58.31 µs per cm, 30000 µs corresponds to ≈ 5.2 m — beyond the module\'s 4 m maximum range — so a returned 0 honestly means "nothing in range", never a distance of zero. The datasheet\'s conversion is cm = µs / 58, a rounded form of d = t × c / 2: at 20 °C the exact divisor is 58.31, so every /58 reading sits a uniform +0.5% high — 100 cm displays as 100.5 cm. That bias is tiny next to the module\'s 3 mm accuracy class for most work, but a professional names it instead of hiding it. The cycle discipline matters too: the datasheet wants more than 60 ms between measurements so late echoes from the previous ping cannot impersonate near objects; the sketch waits 200 ms. The full computed echo table is in the wiring diagram\'s companion process visual: 2 cm → 117 µs, 10 → 583, 25 → 1458, 50 → 2915, 100 → 5831, 200 → 11662, 400 → 23324 µs. (2) THE PIR CONTRACT (see the wiring diagram): the module does all the physics internally and presents one digital fact: OUT HIGH (3.3 V) while it sees movement, LOW (0 V) otherwise. The one check you owe the design is the logic threshold: the ATmega328P guarantees to read HIGH at or above VIH = 0.6 × Vcc = 0.6 × 5 V = 3.0 V, and 3.3 V clears that by 0.3 V — a small but real margin, so digitalRead is reliable here. The rest of the PIR contract is patience and pots: 30–60 s of stabilisation after power-up (the sketch prints a warm-up warning), the H/L jumper choosing retrigger or single-shot behaviour, the sensitivity pot setting range, and the ON-time pot setting how long OUT stays HIGH — roughly 2.5 s to roughly 250 s across its travel — followed by ≈ 2.5 s of blocked time in which it will not retrigger. (3) THE SHARED WIRING DISCIPLINE: both sensors are powered from the 5 V RAIL (the HC-SR04 alone draws 15 mA while working), the PIR\'s demo LED on D9 is the Lesson 5 LED circuit — 220 Ω, red LED, (5 − 2.0)/220 = 13.636 mA, confirmed by the app\'s MNA solver — and D0/D1 stay empty because both sketches report over Serial.',
  mathematicalModel: [
    {
      id: 'eq-ard13-distance',
      name: 'Range from Echo Time: d = t × c / 2',
      latex: 'd = \\frac{t \\times c}{2} = \\frac{2915\\ \\mu\\text{s} \\times 343\\ \\text{m/s}}{2} \\approx 0.503\\ \\text{m (displayed, via } \\mu\\text{s}/58)',
      plain: 'Distance = echo time × speed of sound ÷ 2 (the sound makes a round trip); the sketch uses the datasheet shortcut cm = µs / 58',
      variables: [
        { symbol: 'd', meaning: 'One-way distance from the module\'s face to the reflecting surface', unit: 'Centimetres (2 cm–4 m specified range)' },
        { symbol: 't', meaning: 'Echo pulse HIGH time measured by pulseIn() — the sound\'s round-trip time', unit: 'Microseconds (117 µs at 2 cm; 23324 µs at 400 cm)' },
        { symbol: 'c', meaning: 'Speed of sound in air at 20 °C used for the computed echo table (the datasheet formula states 340 m/s)', unit: 'Metres per second (343)' },
      ],
      workedSubstitution:
        'Echo measured at t = 2915 µs. Physics: d = 2915 × 10⁻⁶ s × 343 m/s ÷ 2 = 0.4999 m ≈ 50.0 cm. The sketch\'s datasheet shortcut: 2915 ÷ 58 = 50.258… → displayed 50.3 cm. The two answers differ by the shortcut\'s known +0.5% bias — small, uniform, and named, not hidden.',
      result: 't = 2915 µs → 50.3 cm displayed (true ≈ 50.0 cm; +0.5% shortcut bias)',
    },
    {
      id: 'eq-ard13-echo-per-cm',
      name: 'Echo Width per Centimetre — and the Timeout\'s Meaning',
      latex: 't_{\\text{echo}} = d \\times 58.31\\ \\mu\\text{s/cm};\\quad 100 \\times 58.31 = 5831\\ \\mu\\text{s};\\quad \\frac{30000}{58.31} \\approx 514\\ \\text{cm} \\approx 5.2\\ \\text{m}',
      plain: 'Each centimetre of distance adds 58.31 µs of echo width at 20 °C; the 30000 µs pulseIn timeout sits at ≈ 5.2 m, beyond the 4 m range',
      variables: [
        { symbol: '58.31\\ \\mu\\text{s/cm}', meaning: 'Round-trip time per centimetre: 2 × 0.01 m ÷ 343 m/s — the exact figure behind the datasheet\'s rounded /58', unit: 'Microseconds per centimetre' },
        { symbol: 't_{\\text{timeout}}', meaning: 'The pulseIn() timeout in sketch S15; expiry returns 0', unit: 'Microseconds (30000)' },
        { symbol: 'd_{\\text{timeout}}', meaning: 'Distance the timeout corresponds to — deliberately beyond the module\'s 4 m maximum, so 0 can only mean "no echo"', unit: 'Metres (≈ 5.2)' },
      ],
      workedSubstitution:
        'A wall at exactly 100 cm: t = 100 × 58.31 = 5831 µs of Echo HIGH. The sketch divides by 58: 5831 ÷ 58 = 100.53… → "Distance: 100.5 cm". And the timeout: 30000 ÷ 58.31 ≈ 514 cm ≈ 5.2 m — past the 4 m specification limit, so when pulseIn returns 0 the sketch prints "No echo - nothing within range" rather than a false 0.0 cm.',
      result: '100 cm → 5831 µs → 100.5 cm displayed; timeout 0 = nothing in range (≳ 5.2 m or no reflector)',
    },
  ],
  derivationSteps: [
    'Start from the round trip: the burst travels to the surface and back, covering 2d in time t at speed c, so 2d = c × t and d = c × t / 2 — the ÷ 2 is not a fudge factor, it is the return journey.',
    'Insert the numbers for 20 °C air: per centimetre, t = 2 × 0.01 m ÷ 343 m/s = 58.31 µs. The datasheet rounds this to the memorable /58 — buying mental arithmetic at the price of a uniform +0.5% high reading.',
    'Check the shortcut against the computed table: 2 cm → 117 µs → 2.0 displayed; 50 → 2915 → 50.3; 200 → 11662 → 201.1; 400 → 23324 → 402.1. The bias is proportional, never erratic — the signature of a rounding, not a fault.',
    'Place the timeout by the same arithmetic: 30000 µs ÷ 58.31 µs/cm ≈ 514 cm ≈ 5.2 m > 4 m maximum range, so a timeout can only mean no echo came back — the sketch\'s "nothing within range" message is the honest reading of 0.',
    'Do the PIR\'s one derivation — a threshold check, not a formula: VIH(min) = 0.6 × Vcc = 0.6 × 5 V = 3.0 V; the PIR\'s OUT HIGH is 3.3 V; margin = 3.3 − 3.0 = 0.3 V > 0, so the Uno is guaranteed to read the PIR\'s HIGH as HIGH.',
  ],
  assumptions: [
    'Echo times are COMPUTED at c = 343 m/s (air at 20 °C) with the app\'s MNA solver confirming the LED branch — not bench-tested. Sound speed shifts with temperature, so real echoes shift slightly too; the lesson\'s numbers are the 20 °C reference case.',
    'The PIR figures (up to ~6 m, roughly 110° × 70°, ON-time roughly 2.5 s to roughly 250 s) are module-class values from the Adafruit guide and vary by module — they are stated as approximate wherever they appear.',
    'The PIR demo LED is the standard red LED of Lesson 5 (Vf 2.0 V) on D9 with 220 Ω; its 13.636 mA is solver-computed and equals the hand calculation (5 − 2.0)/220.',
  ],
  workedExample: {
    problemStatement:
      'You run sketch S15 on your own bench build and the Serial Monitor prints "Distance: 100.5 cm" for a wall you have taped at exactly 100 cm from the module. (a) What echo width did pulseIn() measure? (b) Show where the extra 0.5 cm came from — is the sensor faulty? (c) The wall is removed and the sketch prints "No echo - nothing within range". What did pulseIn() return, and why is that message the honest one?',
    givenValues: {
      'Echo rate at 20 °C': '58.31 µs of echo width per centimetre (c = 343 m/s, round trip)',
      'Sketch conversion': 'cm = durationUs / 58.0 (the datasheet shortcut)',
      'pulseIn timeout': '30000 µs, returning 0 on expiry',
      'Module limits': 'Range 2 cm–4 m, accuracy 3 mm, cycle must exceed 60 ms (sketch waits 200 ms)',
    },
    stepByStepSolution: [
      'Step 1 (a): Work the echo rate forwards from the taped truth: 100 cm × 58.31 µs/cm = 5831 µs. pulseIn() measured an Echo HIGH pulse 5831 µs wide — the sound\'s round trip to the wall and back.',
      'Step 2 (b): Apply the sketch\'s conversion: 5831 ÷ 58 = 100.53…, printed to one decimal as 100.5 cm. The exact divisor at 20 °C is 58.31, not 58 — the datasheet\'s rounded shortcut inflates every reading by the same factor, 58.31/58 = 1.0053, i.e. +0.5%.',
      'Step 3 (b, verdict): Not a fault. The error is uniform (+0.5% at 2 cm, 50 cm, 200 cm and 400 cm alike in the computed table) and far below what most projects need; the professional move is to know it exists and quote it, which this lesson does.',
      'Step 4 (c): With no wall, no echo returns inside the window, so pulseIn() times out at 30000 µs and returns 0. 30000 µs corresponds to ≈ 5.2 m — beyond the module\'s 4 m maximum — so 0 cannot be a real distance; the sketch correctly reports "nothing within range" instead of printing a lying 0.0 cm.',
      'Step 5 (discipline check): Each loop then waits 200 ms, comfortably over the datasheet\'s 60 ms minimum cycle, so the next ping cannot be confused by this ping\'s late echoes.',
    ],
    finalAnswer: 'Echo 5831 µs → 5831/58 = 100.5 cm displayed for a true 100 cm: a uniform +0.5% bias from the /58 shortcut, not a fault; no echo → pulseIn returns 0 after 30000 µs (≈ 5.2 m, beyond range) → "nothing within range"',
  },
  circuitDiagram: {
    title: 'HC-SR04 on D7/D8 + PIR on D2 with LED on D9 (220 Ω)',
    circuitId: 'ard-l13-hcsr04-pir-wiring',
    type: 'SCHEMATIC',
    asciiDiagram: `  HC-SR04:  Vcc --- 5 V     (module draws 15 mA from the RAIL)
            GND --- GND
            Trig -- D7      (10 us pulse starts a measurement)
            Echo -- D8      (pulse WIDTH = the distance)
  PIR:      VCC --- 5 V     (module accepts 5-12 V; onboard 3.3 V reg)
            GND --- GND
            OUT --- D2      (3.3 V HIGH vs VIH min 3.0 V: reads HIGH)
  LED demo: D9 ---[ 220 ohm ]--- red LED --- GND
            (5 - 2.0) / 220 = 13.636 mA (MNA = hand calculation)
  Pins carry signals only. D0/D1 stay empty - Serial reports.`,
    schematicNodes: ['HC-SR04 Vcc → 5 V, GND → GND, Trig → D7, Echo → D8', 'PIR VCC → 5 V, GND → GND, OUT → D2', 'D9 → 220 Ω → red LED → GND (13.636 mA)'],
    diagramExplanation: {
      whatItRepresents: 'The full two-sensor build: the HC-SR04 wired for timed ranging, the PIR wired for presence events, and the PIR\'s indicator LED — all powered from the 5 V rail, all reporting over Serial.',
      keyParts: ['HC-SR04 pins in silkscreen order: Vcc, Trig, Echo, GND', 'PIR pins: VCC, OUT, GND (order varies by module — read the silkscreen)', 'D7 = trigger out, D8 = echo in, D2 = PIR in, D9 = LED out', '220 Ω series resistor in the LED branch — always'],
      signalRelationships: 'Power flows from the rail into both modules (the HC-SR04 alone takes 15 mA while measuring). Information flows as a 10 µs pulse out on D7, a distance-wide pulse back on D8, a 3.3 V level in on D2, and a plain on/off drive out on D9.',
      whatToNotice: 'No sensor is powered from a pin, and no pin feeds a load directly: the pins carry timed signals and one LED branch at 13.636 mA, inside the pin guidance. The PIR\'s 3.3 V HIGH looks "low" next to 5 V logic until you check the datasheet threshold — 3.0 V — and find 0.3 V of margin.',
      commonMistake: 'Swapping Trig and Echo (the sketch then triggers the input and listens on the output — every reading times out), or trusting PIR readings in the first minute, before its 30–60 s stabilisation has passed.',
    },
  },
  visuals: [
    {
      id: 'ard-l13-v1',
      kind: 'PHOTO',
      placement: 'INTRO',
      title: 'The HC-SR04 ultrasonic module',
      caption:
        'The front of the HC-SR04 module: the two metal cans are the transmitter (T) and receiver (R) for the 40 kHz bursts, and the pins along the bottom edge are silkscreened Vcc, Trig, Echo, GND — the order this lesson wires them in. Photo: Suyash Dwivedi, Wikimedia Commons, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:HC_SR04_Ultrasonic_Module.jpg',
      photo: {
        src: '/photos/ard-l13-hcsr04.jpg',
        alt: 'Front of an HC-SR04 ultrasonic module showing the T and R transducer cans and pins silkscreened Vcc Trig Echo GND',
        fileName: 'HC_SR04_Ultrasonic_Module.jpg',
        credit: 'Suyash Dwivedi',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:HC_SR04_Ultrasonic_Module.jpg',
      },
    },
    {
      id: 'ard-l13-v2',
      kind: 'DIAGRAM',
      placement: 'THEORY',
      title: 'Wiring: HC-SR04 on D7/D8, PIR on D2, LED on D9',
      caption:
        'Both sensors on the 5 V rail: HC-SR04 Trig to D7 and Echo to D8, PIR OUT to D2 (3.3 V HIGH against the 3.0 V VIH minimum), and the PIR demo LED on D9 through 220 Ω at a computed 13.636 mA. The HC-SR04\'s 15 mA working current comes from the rail — the pins carry signals only.',
      primary: true,
      diagramId: 'ard-d-hcsr04-pir-wiring',
    },
    {
      id: 'ard-l13-v3',
      kind: 'PROCESS',
      placement: 'MECHANISM',
      title: 'Echo timing: the pulse width IS the measurement',
      caption:
        'One measurement drawn in time: the 10 µs trigger, the 8 × 40 kHz burst, and the Echo pulse whose width carries the answer — 5831 µs for the 100 cm wall of the worked example, displayed as 100.5 cm by the /58 shortcut, with the 30000 µs timeout marked at ≈ 5.2 m.',
      diagramId: 'ard-p-hcsr04-echo-timing',
    },
    {
      id: 'ard-l13-v4',
      kind: 'PHOTO',
      placement: 'APPLICATION',
      title: 'The PIR module, from its adjustment side',
      caption:
        'A PIR module photographed from the back — its adjustment side, with the uploader\'s own labels baked into the photo: the two orange potentiometers (sensitivity and ON-time), the retrigger jumper, and the Fresnel dome below. This is the side you actually turn while setting a PIR up. Photo: Lethalattraction, Wikimedia Commons, CC BY-SA 4.0 — https://commons.wikimedia.org/wiki/File:PIR-inexpensive.jpg',
      photo: {
        src: '/photos/ard-l13-pir.jpg',
        alt: 'A PIR motion sensor module shown from the back adjustment side with two orange potentiometers, a retrigger jumper and the Fresnel dome below',
        fileName: 'PIR-inexpensive.jpg',
        credit: 'Lethalattraction',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:PIR-inexpensive.jpg',
      },
    },
  ],
  practicalInterpretation: [
    'A timed sensor hands you physics, not answers: pulseIn returns microseconds, and the distance exists only after you apply d = t × c / 2 (or the /58 shortcut) — including knowing the shortcut\'s +0.5% bias and the timeout\'s meaning. Quoting "100.5 cm" without that understanding is how instruments quietly lie.',
    'A timeout value is data, not an error to suppress: because 30000 µs sits beyond the 4 m range, 0 unambiguously means "no echo", and the sketch turns it into words. Designing the timeout so its meaning is unambiguous is part of designing the measurement.',
    'Logic levels are a contract checked in volts, not vibes: the PIR\'s 3.3 V output works on a 5 V Uno because 3.3 > 3.0 = VIH(min) — with only 0.3 V of margin. That check takes ten seconds on a datasheet and prevents the most confusing class of "sometimes it reads, sometimes not" bugs.',
    'Patience is a sensor specification too: the PIR\'s 30–60 s stabilisation and the HC-SR04\'s > 60 ms cycle are both recovery times written into the briefs of their physics. Code that respects them looks slower and works; code that ignores them looks responsive and flickers.',
  ],
  measurementProcedure: {
    tool: 'Arduino IDE + Serial Monitor at 9600 baud; a tape measure and a flat wall or book as the reflector',
    steps: [
      'Wire per the diagram: HC-SR04 Vcc/GND/Trig D7/Echo D8; PIR VCC/GND/OUT D2; LED on D9 with 220 Ω. Read each module\'s silkscreen before trusting pin order — PIR pin order varies by maker.',
      'Upload sketch S15 and open the Serial Monitor at 9600 baud. Place a flat, hard reflector (a book or wall) squarely in front of the module — the measuring angle is only 15°, and soft or angled surfaces scatter the echo.',
      'Set the reflector at taped distances of 10 cm, 25 cm, 50 cm and 100 cm and compare each printed value with the computed expectations: 10.1, 25.1, 50.3 and 100.5 cm — the /58 shortcut\'s +0.5%, visible on purpose.',
      'Move the reflector beyond 4 m (or turn the module to face open space) and confirm the message changes to "No echo - nothing within range" — the 30000 µs timeout returning 0.',
      'Upload sketch S16 for the PIR. Power up and WAIT: the sketch prints its warm-up warning because the sensor needs roughly 30–60 s to stabilise; early flicker is expected behaviour, not a fault.',
      'After the wait, walk across the sensor\'s view: expect "Motion detected", the D9 LED lit for the ON-time the pot sets (roughly 2.5 s to roughly 250 s across its travel), then "Motion ended" — and no retrigger during the ≈ 2.5 s blocked time.',
    ],
    expectedReading:
      'COMPUTED/SIMULATED expectations (not bench-tested): S15 prints distances matching the computed echo table — 583 µs → 10.1 cm, 1458 → 25.1, 2915 → 50.3, 5831 → 100.5 — each +0.5% from the /58 shortcut; pulseIn returns 0 beyond range; the PIR\'s 3.3 V OUT reads HIGH with 0.3 V margin over the 3.0 V VIH minimum; the D9 LED branch runs at 13.636 mA (MNA-solved, equal to the hand calculation).',
    safetyPrecautions: [
      'Wire with USB unplugged and check the HC-SR04\'s Vcc/GND against its silkscreen before powering: reversed supply is the quickest way to kill a module, and PIR pin order genuinely varies between makers.',
      'Both sensors belong on the 5 V rail: the HC-SR04 draws 15 mA while measuring. Never power a sensor module from a signal pin — pins carry signals, the rail carries power.',
    ],
  },
  simulationProcedure: {
    available: true,
    tool: 'Tinkercad Circuits (free web simulator) or the physical kit',
    steps: [
      'In Tinkercad, the HC-SR04 is a standard part: wire it to an Uno exactly as the diagram shows (5 V, GND, Trig D7, Echo D8), paste sketch S15, and use the simulated distance slider to move the target — compare the printed values against this lesson\'s computed table (10.1 at 10 cm, 100.5 at 100 cm).',
      'Push the simulated target beyond 4 m and watch for the timeout path: pulseIn returns 0 and the sketch prints "No echo - nothing within range".',
      'Tinkercad\'s PIR part can rehearse sketch S16\'s logic — OUT driving the D9 LED and the change-only Serial messages — though its timing pots and stabilisation are the physical module\'s own behaviour.',
      'On the physical kit, rehearse the PIR\'s patience: power it, watch the flicker during the first minute, and only then judge its detection — the stabilisation wait is part of the instrument.',
    ],
    expectedResult:
      'Simulated distances track the computed echo table (with the +0.5% shortcut bias visible at 100 cm), the timeout message appears beyond range, and the PIR logic lights the LED and reports changes only — matching the sketches line for line.',
    executionStatus: 'INSTRUCTIONS_ONLY',
    executionNotes:
      'Authoring-time verification: sketches S15 and S16 compile-verified with arduino-cli 1.6.0 (Arduino AVR core 1.8.8, FQBN arduino:avr:uno) — S15: 3942 B flash (12%), 246 B globals (12%); S16: 2086 B flash (6%), 270 B globals (13%) — and circuit behaviour validated by computational checks (the app\'s MNA solver for the LED branch; the echo table computed from c = 343 m/s). No circuit simulator was executed for the sensor timing, and nothing here is bench-tested.',
  },
  commonMisconceptions: [
    {
      misconception: 'The HC-SR04 measures distance and sends the answer to the Arduino as a number.',
      scientificReality:
        'The module sends a pulse whose WIDTH is proportional to distance; the number exists only after the sketch times the pulse with pulseIn and converts (µs/58). Swap Trig and Echo and there is no measurement at all — the "sensor reading" is half module physics, half your code.',
    },
    {
      misconception: 'A reading of 100.5 cm for a 100 cm wall means the sensor is inaccurate and should be returned.',
      scientificReality:
        'The +0.5 cm is the /58 shortcut\'s uniform bias (exact divisor at 20 °C: 58.31), present at every distance in the computed table. The module\'s own accuracy class is 3 mm; the display offset is arithmetic you chose, and dividing by 58.31 instead removes it when a project truly needs it gone.',
    },
    {
      misconception: 'The PIR detects people — it would spot someone standing still in the room.',
      scientificReality:
        'A pyroelectric element responds to CHANGE in infrared. A person who stops moving stops changing the pattern across the Fresnel segments and fades from the sensor\'s view; OUT falls after the ON-time even though the person is still there. PIRs detect motion events, not presence in the room.',
    },
    {
      misconception: 'The PIR is faulty because it flickers and triggers by itself for the first minute after power-up.',
      scientificReality:
        'That is the specified stabilisation period: the guide states 30–60 s after power-up while the element settles to the room\'s infrared background. Readings in that window are meaningless by design — the sketch warns about it, and the fix is simply to wait.',
    },
  ],
  troubleshootingMatrix: [
    {
      symptom: 'S15 prints "No echo - nothing within range" for every measurement, even with a wall 30 cm away',
      probableCause: 'Trig and Echo swapped, Echo not reaching D8, or the target outside the 15° measuring cone / too soft or angled to return an echo',
      diagnosticCheck: 'Check the wiring against the silkscreen order (Vcc, Trig, Echo, GND) and the sketch (trigPin 7, echoPin 8). Face the module squarely at a flat wall or book at 25 cm — the computed expectation is a 1458 µs echo printing 25.1 cm.',
      remedy: 'Correct the two signal wires, keep the reflector flat, hard and square-on, and re-test at 25 cm before judging longer ranges.',
    },
    {
      symptom: 'Distances print, but jump wildly between plausible values',
      probableCause: 'Measurements cycling too fast (late echoes from the previous ping arriving inside the next window), or a reflector that scatters — soft fabric, sharp angles, or objects nearer than the 2 cm minimum',
      diagnosticCheck: 'Confirm the loop keeps the full cycle over 60 ms: S15 waits delay(200) after each ping. Check the target is at least 2 cm away, flat, and inside the 15° cone.',
      remedy: 'Keep the 200 ms wait (never below the datasheet\'s 60 ms), use a hard flat target, and stay inside the 2 cm–4 m specified range.',
    },
    {
      symptom: 'The PIR triggers with nobody moving, or misses obvious movement, long after warm-up',
      probableCause: 'Sensitivity pot set to an extreme, the sensor aimed at a changing infrared background (sunlit window, radiator), or expectations set for a "person detector" rather than a change detector',
      diagnosticCheck: 'Wait out a full 60 s stabilisation first. Note what the sensor can see: up to ~6 m over roughly 110° × 70° (module-dependent). Test by walking ACROSS the view — movement across Fresnel segments is what generates signal.',
      remedy: 'Re-aim away from heat sources and sun patches, adjust the sensitivity pot mid-range, and test with cross-view walking; remember a motionless person correctly produces no signal.',
    },
    {
      symptom: 'The PIR\'s LED and Serial messages stay on far longer than expected after one walk-past',
      probableCause: 'The ON-time potentiometer is set toward its long end — the guide\'s range runs from roughly 2.5 s to roughly 250 s — possibly with the jumper in H (retrigger), so continued movement keeps restarting the timer',
      diagnosticCheck: 'Identify the two pots from the APPLICATION photo (sensitivity and ON-time) and the jumper position: H = retrigger, L = non-retrigger. Time one clean trigger with the room empty afterwards.',
      remedy: 'Turn the ON-time pot down toward seconds for bench work, and choose the jumper deliberately: H for lights that should stay on while people move, L for one clean pulse per event.',
    },
  ],
  hardwareApplication:
    'This pair is the sensing front end of half the projects in the Arduino world: the HC-SR04 is the obstacle eye of the obstacle-avoiding robot later in this chapter (Lesson 17 mounts it on a servo to look left and right), and PIR modules switch corridor and garden lights, wake battery camera traps, and raise the first alert in simple alarms — always as motion-event detectors, never as proof a room is empty. Parking sensors, tank-level gauges and people-counters all reuse the same echo arithmetic with the same /58-style shortcuts, biases included.',
  practiceQuestions: [
    {
      id: 'q-ard-13-1',
      question: 'pulseIn() returns an echo width of 2915 µs. What does sketch S15 print, and what is the true distance at 20 °C?',
      options: [
        'It prints 50.3 cm; the true distance is ≈ 50.0 cm — the /58 shortcut reads a uniform +0.5% high.',
        'It prints 2915 cm; pulseIn already returns centimetres.',
        'It prints 25.1 cm; the echo time must be halved before dividing by 58.',
        'It prints "No echo" — 2915 µs is below the timeout and therefore invalid.',
      ],
      correctOptionIndex: 0,
      explanation:
        'The sketch computes 2915 ÷ 58 = 50.258… → 50.3 cm. The physics check: 2915 µs × 343 m/s ÷ 2 = 0.4999 m ≈ 50.0 cm. The 0.3 cm gap is the datasheet shortcut\'s known bias (exact divisor 58.31 µs/cm at 20 °C) — uniform at every distance, not a fault. The ÷ 2 for the round trip is already inside the 58.31 µs/cm figure, so halving again would be wrong.',
      hint: 'Divide by 58 for the display value; then check with d = t × c / 2 for the truth.',
    },
    {
      id: 'q-ard-13-2',
      question: 'A PIR module\'s OUT pin swings between 0 V and 3.3 V. Why does a 5 V Uno read its HIGH reliably?',
      options: [
        'It cannot — a 3.3 V signal on a 5 V input is undefined and the lesson\'s wiring is wrong.',
        'Because the ATmega328P\'s VIH minimum is 0.6 × Vcc = 3.0 V, and 3.3 V clears it with 0.3 V of margin.',
        'Because digitalRead amplifies any voltage above 1 V up to a full HIGH.',
        'Because the PIR module actually outputs 5 V and the 3.3 V figure is its supply rail.',
      ],
      correctOptionIndex: 1,
      explanation:
        'Digital inputs are guaranteed by thresholds, not by matching the supply: the ATmega328P datasheet guarantees a HIGH reading at or above VIH = 0.6 × Vcc = 3.0 V on a 5 V system. The PIR\'s 3.3 V HIGH (its onboard regulator runs its logic at 3.3 V) clears that threshold by 0.3 V — a small but guaranteed margin, which is why the pairing is standard practice.',
      hint: 'Find the input HIGH threshold as a fraction of Vcc, and compare 3.3 V with it.',
    },
  ],
  masteryCheck: {
    prompt:
      'Sign off the sensing build like an engineer: wire both modules from memory and defend each pin; narrate one HC-SR04 measurement from the 10 µs trigger to the printed centimetres, computing the 100 cm case both ways; state what a pulseIn result of 0 means and why; and justify — in volts — why the PIR\'s output can drive a 5 V input, plus the two patience rules (stabilisation, cycle time) each sensor imposes.',
    rubricCriteria: [
      'Wires HC-SR04 Vcc/GND/Trig D7/Echo D8 and PIR VCC/GND/OUT D2 with the D9 LED on 220 Ω, all power from the 5 V rail (HC-SR04 15 mA) and D0/D1 left free for Serial.',
      'Computes the 100 cm case both ways: 5831 µs echo; 5831/58 = 100.5 cm displayed; d = t × c/2 gives ≈ 100 cm — and names the +0.5% shortcut bias as uniform and known.',
      'Explains the 30000 µs timeout returning 0 as "nothing within range" (≈ 5.2 m > 4 m maximum) and keeps measurement cycles over 60 ms (sketch: 200 ms).',
      'Justifies the PIR pairing numerically (OUT 3.3 V vs VIH min 3.0 V = 0.6 × Vcc, margin 0.3 V) and states the PIR\'s rules: 30–60 s stabilisation, change-not-presence detection, H/L retrigger jumper, ON-time roughly 2.5 s to roughly 250 s.',
    ],
  },
  sources: [
    {
      id: 'src-ard13-hcsr04-datasheet',
      type: 'DATASHEET',
      title: 'HC-SR04 Ultrasonic Ranging Module datasheet (ElecFreaks) — 5 V, 15 mA, 2 cm–4 m, 3 mm accuracy, 10 µs trigger, 8 × 40 kHz bursts, range = time × 340 m/s / 2, µs/58 = cm, cycle > 60 ms',
      referenceOrUrl: 'https://www.elecfreaks.com/',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard13-pir-guide',
      type: 'WEB',
      title: 'PIR Motion Sensor guide (Adafruit) — 3.3 V output, 30–60 s stabilisation, retrigger jumper, sensitivity and ON-time potentiometers, blocked time',
      referenceOrUrl: 'https://learn.adafruit.com/pir-passive-infrared-proximity-motion-sensor',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
    {
      id: 'src-ard13-atmega328p',
      type: 'DATASHEET',
      title: 'ATmega328P datasheet (Microchip) — digital input HIGH threshold VIH minimum 0.6 × Vcc',
      referenceOrUrl: 'https://www.microchip.com/en-us/product/ATmega328P',
      claimClassification: 'SOURCE',
      isVerified: true,
    },
  ],
  bookReferences: [],
  relatedLessonIds: ['ard-serial-monitor', 'ard-digital-input-buttons'],
  punjabiSummary:
    'HC-SR04 ਅਤੇ PIR Sensors: HC-SR04 ਇੱਕ ultrasonic sensor ਹੈ — 10 µs ਦਾ trigger ਮਿਲਣ ’ਤੇ ਇਹ 8 × 40 kHz bursts ਭੇਜਦਾ ਹੈ ਅਤੇ Echo pulse ਦੀ ਚੌੜਾਈ ਹੀ distance ਹੁੰਦੀ ਹੈ; cm = µs ÷ 58, ਪਰ ਇਹ shortcut ਹਰ reading ਨੂੰ +0.5% ਵੱਧ ਦਿਖਾਉਂਦਾ ਹੈ (100 cm → 5831 µs → 100.5 cm)। pulseIn ਦਾ timeout 30000 µs ਹੈ, ਇਸ ਲਈ 0 ਦਾ ਮਤਲਬ ਹੈ “range ਵਿੱਚ ਕੁਝ ਨਹੀਂ”। PIR sensor infrared ਵਿੱਚ CHANGE ਦੇਖਦਾ ਹੈ — ਗਰਮ ਸਰੀਰ ਦੇ ਹਿੱਲਣ ’ਤੇ OUT 3.3 V HIGH ਹੋ ਜਾਂਦਾ ਹੈ, ਜੋ Uno ਦੇ VIH minimum 3.0 V ਤੋਂ 0.3 V ਉੱਪਰ ਹੈ, ਇਸ ਲਈ digitalRead ਭਰੋਸੇ ਨਾਲ ਕੰਮ ਕਰਦਾ ਹੈ। PIR ਨੂੰ power-up ਤੋਂ ਬਾਅਦ 30–60 seconds stabilise ਹੋਣ ਦਿਓ।',
  codeExamples: [
    {
      id: 'ard-l13-ex1',
      title: 'HC-SR04: ultrasonic distance measurement',
      code: `// HC-SR04 ultrasonic distance measurement.
// Wiring: VCC to 5 V, GND to GND, Trig to D7, Echo to D8.
// The datasheet asks for a 10 us trigger pulse and a measurement
// cycle of over 60 ms; the loop below waits 200 ms between pings.
// Distance uses the datasheet's own formula: cm = echo_us / 58.

const int trigPin = 7;
const int echoPin = 8;

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
}

void loop() {
  // Send the 10 us trigger pulse the datasheet specifies.
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  // Measure the echo pulse; give up after 30 ms (about 5 m of range).
  long durationUs = pulseIn(echoPin, HIGH, 30000);

  if (durationUs == 0) {
    Serial.println("No echo - nothing within range");
  } else {
    float distanceCm = durationUs / 58.0;
    Serial.print("Distance: ");
    Serial.print(distanceCm, 1);
    Serial.println(" cm");
  }

  delay(200);   // datasheet: keep the measurement cycle over 60 ms
}`,
      explanation:
        'The worked-example sketch: a 10 µs trigger, pulseIn timing of the Echo pulse with a 30000 µs timeout, and the datasheet conversion cm = µs/58 printed every 200 ms (datasheet cycle minimum: 60 ms). Compiled with arduino-cli for arduino:avr:uno — 3942 B flash (12%), 246 B globals (12%); behaviour simulation/computation-checked against the echo table in this lesson, NOT bench-tested.',
      lineNotes: [
        { line: 'const int trigPin = 7;', note: 'Trig on D7, Echo on D8 — outputs and inputs declared to match: the sketch pulses Trig and times Echo. Swapping them is the classic dead-sensor wiring fault.' },
        { line: '  delayMicroseconds(10);', note: 'The datasheet\'s trigger width exactly: 10 µs HIGH on Trig starts the module\'s 8 × 40 kHz burst and its Echo timing.' },
        { line: '  long durationUs = pulseIn(echoPin, HIGH, 30000);', note: 'pulseIn waits for Echo to rise, times its HIGH width in µs, and gives up after 30000 µs — returning 0. At 58.31 µs/cm that timeout sits at ≈ 5.2 m, beyond the 4 m range, so 0 can only mean "no echo".' },
        { line: '    float distanceCm = durationUs / 58.0;', note: 'The datasheet shortcut, µs/58 = cm. The exact 20 °C divisor is 58.31, so every result reads a uniform +0.5% high — 5831 µs becomes 100.5 cm for a true 100 cm.' },
        { line: '  delay(200);   // datasheet: keep the measurement cycle over 60 ms', note: 'Cycle discipline: the datasheet asks for more than 60 ms between measurements so late echoes cannot corrupt the next ping; 200 ms complies with a wide margin.' },
      ],
    },
    {
      id: 'ard-l13-ex2',
      title: 'PIR motion sensor: LED + Serial on change',
      code: `// PIR motion sensor: motion turns an LED on and reports to Serial.
// Wiring: PIR VCC to 5 V, GND to GND, OUT to D2. LED on D9 with a
// 220 ohm resistor to GND (the Lesson 5 LED circuit).
// Note: after power-up the PIR needs roughly 30-60 s to stabilise;
// readings before that can flicker. The sensor's own delay pot sets
// how long OUT stays HIGH after each trigger (a few seconds up).

const int pirPin = 2;
const int ledPin = 9;
int lastState = LOW;

void setup() {
  Serial.begin(9600);
  pinMode(pirPin, INPUT);
  pinMode(ledPin, OUTPUT);
  Serial.println("PIR warming up - allow up to a minute to stabilise");
}

void loop() {
  int state = digitalRead(pirPin);
  digitalWrite(ledPin, state);

  if (state != lastState) {          // report changes only
    if (state == HIGH) {
      Serial.println("Motion detected");
    } else {
      Serial.println("Motion ended");
    }
    lastState = state;
  }
}`,
      explanation:
        'The PIR companion sketch: OUT on D2 is mirrored to the D9 LED (the 220 Ω Lesson 5 branch, 13.636 mA computed) and state CHANGES — not every loop pass — are reported to Serial, after the printed warm-up warning honours the 30–60 s stabilisation. Compiled with arduino-cli for arduino:avr:uno — 2086 B flash (6%), 270 B globals (13%); behaviour computation-checked, NOT bench-tested.',
      lineNotes: [
        { line: 'const int pirPin = 2;', note: 'PIR OUT to D2. Its HIGH is 3.3 V — safely over the ATmega328P\'s 3.0 V VIH minimum, with 0.3 V of margin (see the threshold check in this lesson).' },
        { line: '  Serial.println("PIR warming up - allow up to a minute to stabilise");', note: 'The stabilisation rule, in code: the Adafruit guide gives 30–60 s after power-up before readings settle. The sketch says so up front instead of letting the flicker look like a fault.' },
        { line: '  digitalWrite(ledPin, state);', note: 'The LED simply mirrors the sensor: motion → LED on for the module\'s pot-set ON-time. D9 drives only the 220 Ω LED branch — the sensor itself is powered from the 5 V rail.' },
        { line: '  if (state != lastState) {          // report changes only', note: 'Edge reporting: one message per event ("Motion detected" / "Motion ended") instead of a flood of identical lines — the pattern every event sensor in this course uses.' },
        { line: 'const int ledPin = 9;', note: 'The indicator LED sits on D9 — the same 220 Ω branch as Lessons 5 and 11 (13.636 mA, MNA-checked in this lesson). It only ever mirrors the sensor state; the PIR itself is powered from the 5 V rail.' },
        { line: 'int lastState = LOW;', note: 'Remembers the previous reading so loop() can report EDGES — the moment motion starts and the moment it ends — instead of repeating the same state thousands of times a second.' },
      ],
    },
  ],
};
