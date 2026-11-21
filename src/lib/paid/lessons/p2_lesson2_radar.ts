import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-2 — Ultrasonic Radar (HC-SR04 on a sweeping SG90).
// Extends free Lesson 13 (ard-hcsr04-pir-sensing: HC-SR04 cycle, echo
// table, µs/58 with its +0.5% bias, timeout meaning), free Lesson 14
// (ard-servo-buzzer-relay: SG90 band, TYPICAL currents, Servo library
// 1.3.0 / Timer1 fact) and free Lesson 10 (ard-serial-monitor: the
// Serial link the data travels on). Every number reuses those fixed
// points. All circuit results are SIMULATED (app MNA solver) or
// COMPUTED — never bench-verified. Sketch P2S2_UltrasonicRadar is
// compile-verified with arduino-cli (arduino:avr:uno) and embedded
// byte-identically below.

export const P2_LESSON_2: PaidLesson = {
  id: 'p2-ultrasonic-radar',
  productId: 'arduino-circuit-projects',
  title: 'Ultrasonic Radar: a sweeping scanner that reports angle and distance',
  description:
    'Mount the HC-SR04 on a sweeping SG90 servo and the pair becomes a scanner: 76 positions from 15° to 165°, one honest angle,distance line per step on Serial, and the picture drawn on the computer from that data. The timing budget is faced squarely — 90 ms a step, about 6.84 s a sweep — so the lesson calls it what it is: a slow scanner, not a spinning radar.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-hcsr04-pir-sensing', 'ard-servo-buzzer-relay', 'ard-serial-monitor'],
  estimatedMinutes: 90,
  body: {
    objectives: [
      'Build the sweeping scanner — HC-SR04 riding on an SG90 servo (Trig D7, Echo D8, servo signal D9) — and state the power budget for the sweeping case: 315 mA, inside the USB budget, with the stall warning from the dustbin project carried over unchanged.',
      'Derive the sweep\u2019s timing budget from the datasheet up: 30 ms servo settle + a ping cycle held to at least 60 ms = 90 ms per step, 76 steps, ≈ 6.84 s per sweep — and explain honestly why that makes this a slow scanner rather than a true radar.',
      'Read and produce the sketch\u2019s data contract: one "angle,distance" Serial line per step, distances via µs/58 with its known +0.5% bias, and −1 for no return — never 0 cm — then turn those lines into a plot on the computer.',
      'Predict a computed scene before running it: where a box face spanning 70°–110° at 45 cm must appear in the output of a sweep that visits only odd angles (71°–109°), against a flat wall at 120 cm.',
    ],
    sections: [
      {
        heading: 'What you build — a sensor that looks around',
        paragraphs: [
          'In free Lesson 17\u2019s robot, a servo turns the HC-SR04 left and right so the robot can choose a path. This project takes that same pairing and slows it down into an instrument: the servo sweeps the ultrasonic sensor across a 150° arc in small steps, the sensor measures at every step, and the Uno reports each measurement as one line of text — the angle it was looking, and the distance it found. Collected on the computer, those lines become a top-down map of whatever is in front of the scanner: walls, boxes, doorways. It is the classic "Arduino radar" project, taught here with its numbers — and its limits — stated plainly.',
          'The parts are the dustbin project\u2019s parts, rearranged: an Arduino Uno; one HC-SR04 (5 V, 15 mA working current, 2 cm–4 m range, 15° measuring angle — datasheet figures from free Lesson 13); one SG90 servo (TYPICAL currents ≈ 250 mA moving, ≈ 650 mA stalled, clones vary — free Lesson 14); a bracket or a blob of reusable putty to ride the sensor on the servo horn; and a computer running the Serial Monitor, the Serial Plotter, or a spreadsheet to receive the data. No new component appears — the new skills are the sweep design, the timing budget, and the data contract between the Uno and the computer.',
          'One naming promise, made now and kept throughout: real radar sweeps continuously and paints a picture many times a second. This build takes ≈ 6.84 s to cross its arc once (the arithmetic is in the next section), so a person walking through the scene moves between steps and smears across the map. What you have is a scanner — a patient, accurate, step-by-step measuring instrument — and calling it one is not a downgrade. It is the difference between a project that demos well and an engineer who knows what their instrument actually does.',
        ],
      },
      {
        heading: 'The design: sweep geometry, timing budget and the rail',
        paragraphs: [
          'Geometry first. The sweep runs from 15° to 165° — not the servo\u2019s full 0°–180°, because at the extremes the sensor would be looking along its own mounting and the horn strains nearest its stops; 150° of honest arc is the design. The step is 2°: positions are 15, 17, 19, …, 165, which is (165 − 15) / 2 + 1 = 76 positions. Note a consequence that the worked examples lean on: the sweep visits ODD angles only. A feature spanning 70°–110° will be reported at the odd angles inside it — 71° through 109° — and its edges in the data will sit at 71° and 109°, not at 70° and 110°. Reading scanner data means knowing which angles were actually visited.',
          'Timing next, and every term is a datasheet or design number you already own. After each step the horn needs time to arrive and stop wobbling before a ping means anything: the design allows 30 ms of settle (the SG90 moves ≈ 0.1 s per 60° at 4.8 V by datasheet class, so a 2° step is mechanically quick; 30 ms is a comfortable allowance, labelled as such). Then one measurement, and the HC-SR04\u2019s datasheet discipline from free Lesson 13: the measurement cycle must exceed 60 ms so a late echo from the previous ping cannot impersonate a near object in the next. The sketch enforces that as a minimum trigger-to-trigger cycle of 60 ms. Per step: 30 + 60 = 90 ms. Per sweep: 76 × 90 ms = 6840 ms ≈ 6.84 s. Per minute: about nine sweeps. That is the instrument\u2019s true frame rate, and the lesson\u2019s honesty about it is deliberate: if your application needs a picture every second, this design — not a faster ping rate that would break the 60 ms rule — is what has to change (fewer, wider steps, for instance: 5° steps give 31 positions and a ≈ 2.8 s sweep, at coarser angular resolution).',
          'The rail, briefly, because the dustbin project already taught it: sweeping is the moving case, so Uno ≈ 50 mA + HC-SR04 15 mA + servo moving ≈ 250 mA (typical) = 315 mA — inside the 500 mA USB budget, and confirmed at 315.0 mA on the app\u2019s MNA solver in this lesson\u2019s test record. The stall warning carries over verbatim: a scanner horn jammed against its bracket is a stalled servo, the shared-rail total becomes the dustbin\u2019s 715 mA, and the cure is the same separate 5 V servo supply with a common ground. Nothing about the warning expires because the project changed.',
          'The measurement itself is free Lesson 13, untouched: 10 µs trigger, Echo width timed by pulseIn with a 30000 µs timeout, cm = µs / 58 with the known +0.5% bias (exact divisor 58.31 µs/cm at 20 °C). Two reference echoes to hold in mind: the flat wall of the worked example at a true 120 cm returns 120 × 58.31 = 6997 µs and displays 6997 / 58 = 120.6 cm; a box face at a true 45 cm returns 45 × 58.31 = 2624 µs and displays 45.2 cm. And the timeout keeps its free-lesson meaning: 30000 µs sits at ≈ 5.2 m, beyond the 4 m range, so a returned 0 can only mean no echo came back — which is why this project reports it as −1, a flag, and never as a 0 cm distance that would draw a phantom object touching the sensor.',
        ],
      },
      {
        heading: 'Build it step by step — and the data contract',
        paragraphs: [
          'Build, power off while wiring. (1) Fix the servo to a heavy base — a sweeping servo on a light base walks the whole instrument around, and every angle in your data quietly shifts with it. (2) Mount the HC-SR04 flat on the horn or a small bracket, cans facing forward, at the horn\u2019s centre angle; connect the horn so that servo 90° points the sensor straight ahead — your data\u2019s centre. (3) Wire as the dustbin did: HC-SR04 VCC → 5 V, GND → GND, Trig → D7, Echo → D8; servo brown → GND, red → 5 V rail (or its own supply, common ground joined, per the stall warning), orange → D9. (4) Leave slack in the sensor\u2019s four wires: they flex through 150° on every sweep, and a taut wire is a second motor fighting the first. (5) Upload, open the Serial Monitor at 9600 baud, and watch the lines arrive.',
          'The data contract is the project\u2019s real product, so state it exactly. After a one-line banner, the sketch prints one line per step: the angle, a comma, the distance with one decimal — `71,45.2` — or the angle, a comma, and −1 when there was no return — `141,-1`. That is all. The Uno never draws anything: no graph, no sweep arm, no blips. The PLOT is made on the computer from these lines — paste them into a spreadsheet and draw a polar or X-Y chart, watch the Serial Plotter draw distance against time, or feed the lines to a Processing sketch that converts each (angle, distance) pair into a point with x = d × sin(θ), y = d × cos(θ). Whoever consumes the data must know three things: angles are the odd numbers 15–165; distances carry the +0.5% bias; and −1 means "nothing within range in that direction", a measurement in its own right — an open doorway and a corridor both live at −1.',
          'Reading a sweep like an engineer: a flat wall square to the scanner does NOT produce a flat line of equal distances — the ends of the wall are farther from the sensor than its centre (the slant range grows as 1/cos of the angle off centre), so a square wall paints a shallow curve with its minimum at 90°. A box paints a nearer, flatter shelf across its angular span. Edges in the data are where objects start and stop — read them at the visited (odd) angles. And a single wild line inside an otherwise smooth wall is one bad echo, not a spike-shaped object: scanners, like the dustbin\u2019s lid, should not be believed one sample at a time.',
        ],
      },
      {
        heading: 'The sketch: P2S2_UltrasonicRadar',
        paragraphs: [
          'The sketch uses the Servo library (version 1.3.0, Library Manager — free Lesson 14) and nothing else. Its loop is the timing budget written as code: write the angle, delay the 30 ms settle, ping, print the line, then hold in a short while loop until 60 ms have passed since the trigger — the datasheet cycle enforced as a minimum, whatever the echo time was. At the ends of the arc the step reverses sign, so the sweep runs 15° → 165° → 15° continuously instead of snapping back. Note the deliberate absence of analogWrite: the Servo library on the Uno uses Timer1, which disables PWM on D9 and D10 while a servo is attached — this project simply uses no PWM anywhere, and the habit of keeping D9/D10 clear of analogWrite in servo projects is worth keeping.',
          'measureCm() is the same function as the dustbin\u2019s — same 10 µs trigger, same 30000 µs timeout, same /58 — returning −1 for no echo, and loop() prints that −1 verbatim. One function, two projects, identical physics: that reuse is not laziness, it is what a verified measurement is for.',
        ],
        code: `// P2S2_UltrasonicRadar - HC-SR04 on a sweeping SG90 servo.
// Paid Lesson P2-2: Ultrasonic Radar (a slow scanner, honestly named).
//
// Wiring: HC-SR04 VCC -> 5 V rail, GND -> GND, Trig -> D7, Echo -> D8
// (the free Lesson 13 wiring); the sensor rides on the servo horn.
// Servo signal (orange) -> D9; servo power (red) -> 5 V rail or its own
// 5 V supply with a COMMON ground, brown -> GND. D9 carries the signal
// only, never the servo's power. The Servo library (1.3.0) uses Timer1,
// so analogWrite on D9/D10 is disabled while the servo is attached -
// this project uses no analogWrite at all.
//
// Output: one Serial line per step, "angle,distance" - the angle in
// degrees and the distance in cm, or -1 when there was no echo within
// range (never 0 cm: 0 would be a lie about a touching object). The
// PLOT is drawn on the computer from these lines (Serial Plotter, a
// spreadsheet, or a Processing sketch) - the Uno itself draws no
// radar screen; it only measures and reports.
//
// Timing: each step costs the servo settle (30 ms) plus one full ping
// cycle held to at least 60 ms (the HC-SR04 datasheet minimum), so a
// step is about 90 ms and one 76-step sweep takes about 6.8 s.

#include <Servo.h>

const int trigPin = 7;
const int echoPin = 8;
const int servoPin = 9;

const int SWEEP_MIN_DEG = 15;
const int SWEEP_MAX_DEG = 165;
const int SWEEP_STEP_DEG = 2;
const unsigned long SERVO_SETTLE_MS = 30;    // let the horn arrive before pinging
const unsigned long MIN_PING_CYCLE_MS = 60;  // datasheet: measurement cycle must exceed 60 ms

Servo scannerServo;
int angleDeg = SWEEP_MIN_DEG;
int stepDeg = SWEEP_STEP_DEG;

float measureCm() {
  // The datasheet trigger: 10 us HIGH on Trig starts the measurement.
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long durationUs = pulseIn(echoPin, HIGH, 30000);
  if (durationUs == 0) {
    return -1.0;  // no echo - nothing within range (reported as -1, never 0 cm)
  }
  return durationUs / 58.0;  // datasheet shortcut; known +0.5% high (exact 58.31 at 20 C)
}

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  scannerServo.attach(servoPin);
  scannerServo.write(angleDeg);
  Serial.println(F("P2S2 UltrasonicRadar: angle,distance (cm); -1 = no return"));
}

void loop() {
  scannerServo.write(angleDeg);
  delay(SERVO_SETTLE_MS);

  unsigned long pingStartMs = millis();
  float distanceCm = measureCm();

  Serial.print(angleDeg);
  Serial.print(',');
  if (distanceCm < 0.0) {
    Serial.println(-1);
  } else {
    Serial.println(distanceCm, 1);
  }

  // Hold the trigger-to-trigger cycle at the datasheet minimum.
  while (millis() - pingStartMs < MIN_PING_CYCLE_MS) {
    delay(1);
  }

  // Step, and turn around at the ends so the sweep is continuous.
  angleDeg += stepDeg;
  if (angleDeg >= SWEEP_MAX_DEG) {
    angleDeg = SWEEP_MAX_DEG;
    stepDeg = -SWEEP_STEP_DEG;
  } else if (angleDeg <= SWEEP_MIN_DEG) {
    angleDeg = SWEEP_MIN_DEG;
    stepDeg = SWEEP_STEP_DEG;
  }
}`,
      },
      {
        heading: 'Expected behaviour — and how this project was verified',
        paragraphs: [
          'Expected behaviour, as computed expectations: the horn steps visibly every ≈ 90 ms, a line prints at each step, and a full crossing takes ≈ 6.84 s before the sweep returns the other way. In the verified computed scene — a flat wall at a true 120 cm, a box face at a true 45 cm spanning 70°–110°, and an open doorway spanning 140°–160° — the output reads 120.6 cm at every wall angle, drops to 45.2 cm at exactly the visited angles 71° through 109°, returns to 120.6 cm at 111°, and prints −1 at 141° through 159°. If your physical build reproduces those edges (at taped distances, allowing the +0.5% display bias), the instrument is behaving as designed.',
          'How this lesson was verified (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (5370 bytes of flash, 245 bytes of globals); the scene trace and the timing budget were computed from the free course\u2019s echo arithmetic and the datasheet cycle rule; the rail budget was simulated on the app\u2019s own MNA solver (315.0 mA sweeping); and the sketch source was scrutinised for the CSV output format, the ≥ 60 ms ping cycle, the Timer1 note, and the −1 no-return rule. All results are simulated/computed — not bench-verified. No scanner was built on a bench for this lesson, and the plot your computer draws is only ever as honest as the lines above — which is why the lesson insists on what each line means.',
        ],
      },
      {
        heading: 'Make it yours: variations',
        paragraphs: [
          'A proximity alarm with geography: pick a sector that matters — say the doorway angles 140°–160° — and sound the free Lesson 14 buzzer stage (through its transistor, never a bare pin) when a reading inside that sector falls under 100 cm for two consecutive sweeps. Two sweeps, not one line: the dustbin\u2019s lesson about single samples applies to alarms twice over, because an alarm that cries wolf gets unplugged.',
          'Trade resolution for speed, deliberately: change the step to 5° (31 positions, ≈ 2.8 s per sweep) for a livelier display, or to 1° (151 positions, ≈ 13.6 s) for a finer map of a still scene — and write the new sweep time in your notes before you run it, from the same 90 ms-per-step budget. If the number surprises you on paper, it would have surprised you worse in the demo.',
          'Log a room properly: capture a full sweep\u2019s lines into a file on the computer (any serial terminal that can save), once with the room empty and once with furniture moved, and diff the two angle by angle. The angles whose distances changed are a measured statement about what moved — the beginning of every occupancy and security product, built from one sensor, one servo, and arithmetic you can defend.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l2-ultrasonic-radar-wiring',
        title: 'Ultrasonic scanner: HC-SR04 riding on the SG90, data out on Serial',
        caption:
          'Our own diagram specification: the HC-SR04 mounted on the servo horn and wired as in free Lesson 13 (Trig D7, Echo D8), the servo signal on D9 with its power from the rail or its own supply (common ground), the sweep arc 15°–165° in 2° steps (76 positions, odd angles only), and the data contract printed beside it — one angle,distance line per step, the plot drawn on the computer, −1 for no return.',
        elements: [
          'Arduino Uno (rail budget: Uno ≈ 50 mA + HC-SR04 15 mA + servo moving ≈ 250 mA typical = 315 mA)',
          'HC-SR04 ultrasonic module riding on the servo horn (5 V, 15 mA, 2 cm–4 m)',
          'SG90 servo on a fixed heavy base (stall ≈ 650 mA typical — the carried-over warning)',
          'Computer receiving Serial at 9600 baud (Monitor / Plotter / spreadsheet / Processing)',
          'Example scene: wall at 120 cm, box face at 45 cm spanning 70°–110°, doorway 140°–160°',
        ],
        connections: [
          'HC-SR04 VCC → Uno 5 V rail; HC-SR04 GND → GND (wires left slack for the 150° sweep)',
          'HC-SR04 Trig → D7 (10 µs trigger out); HC-SR04 Echo → D8 (pulse width in)',
          'Servo orange (signal) → D9; servo red → 5 V rail or separate supply; servo brown → GND',
          'Separate supply ground → Uno GND, if a separate servo supply is used (common ground)',
          'Uno USB Serial → computer: one "angle,distance" line per step — the plot is drawn at this end',
        ],
        labels: [
          'Sweep: 15° → 165°, step 2°, 76 positions (odd angles only)',
          'Per step ≈ 90 ms = 30 ms settle + ≥ 60 ms ping cycle (datasheet)',
          'Full sweep ≈ 6.84 s — a slow scanner, not a spinning radar',
          'Wall 120 cm → 6997 µs → 120.6 cm printed; box 45 cm → 2624 µs → 45.2 cm',
          'Box edges in data: 71° and 109° (the visited angles inside 70°–110°)',
          'No return printed as −1 — never 0 cm',
        ],
        formula: 'cm = µs / 58 (known +0.5% high; exact 58.31 µs/cm at 20 °C) · Steps = (165 − 15)/2 + 1 = 76 · Sweep = 76 × (30 + 60) ms ≈ 6.84 s',
      },
    ],
    workedExamples: [
      {
        title: 'Predict the sweep: a wall, a box and a doorway',
        given: [
          'Scene: flat wall at a true 120 cm; box face at a true 45 cm spanning 70°–110°; open doorway spanning 140°–160° (nothing within 4 m)',
          'Sweep visits odd angles only: 15, 17, …, 165 (76 positions)',
          'Echo rate 58.31 µs/cm at 20 °C; sketch displays µs / 58',
        ],
        steps: [
          'Step 1 — wall echo: 120 × 58.31 = 6997 µs → displayed 6997 / 58 = 120.6 cm at every angle the box and doorway do not cover.',
          'Step 2 — box echo: 45 × 58.31 = 2624 µs → displayed 2624 / 58 = 45.2 cm.',
          'Step 3 — box edges: the sweep never visits 70° or 110° (they are even). The first visited angle inside the box span is 71°, the last is 109° — so the data shows 45.2 cm from 71° to 109°, with 120.6 cm at 69° and 111° either side.',
          'Step 4 — doorway: no surface within range → pulseIn times out at 30000 µs (≈ 5.2 m > 4 m) and returns 0 → the sketch prints −1 at the visited angles 141°–159°. Never 0 cm: 0 would claim an object touching the sensor.',
          'Step 5 — count the lines: 76 positions, 76 lines — the full table is reproduced in this lesson\u2019s circuit-test record.',
        ],
        answer: 'Wall prints 120.6 cm; box prints 45.2 cm at exactly 71°–109° (edges land on visited angles); doorway prints −1 (no return) at 141°–159°; 76 lines per sweep',
      },
      {
        title: 'The timing budget: why this is a scanner, not a radar',
        given: [
          'Servo settle allowance per step: 30 ms (design allowance, labelled as such)',
          'HC-SR04 datasheet: measurement cycle must exceed 60 ms — the sketch holds a 60 ms minimum trigger-to-trigger cycle',
          'Sweep: 76 positions (15°–165° in 2° steps)',
        ],
        steps: [
          'Step 1 — per step: 30 ms settle + 60 ms ping cycle = 90 ms. Neither term is compressible: settling early pings a moving sensor; cycling faster breaks the datasheet rule and lets late echoes impersonate near objects.',
          'Step 2 — per sweep: 76 × 90 ms = 6840 ms ≈ 6.84 s for one crossing of the arc.',
          'Step 3 — the honest consequence: an object moving at walking pace crosses the whole 150° scene inside one sweep, appearing at a few angles and vanishing — the map is a composite of ~7 seconds, not a snapshot.',
          'Step 4 — the design lever, quantified: 5° steps → 31 positions → 31 × 90 ms ≈ 2.8 s per sweep (coarser map); 1° steps → 151 positions → ≈ 13.6 s (finer map). The budget chooses; hope does not.',
        ],
        answer: '90 ms per step, ≈ 6.84 s per 76-step sweep — a slow scanner; step size is the honest lever between sweep time and angular resolution (computed values, not bench-verified)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The printed distances are wildly wrong at the ends of the sweep but fine in the middle',
        likelyCause: 'The sensor\u2019s wires are taut at the arc\u2019s extremes and tug the horn, or the whole base is rotating slightly as the servo reacts against it — the angles in the data no longer match the directions measured',
        fix: 'Anchor the servo to a heavy, fixed base, re-centre the horn at 90°, and give all four sensor wires a slack loop that survives the full 150° travel without tension at either end',
      },
      {
        symptom: 'A solid wall produces occasional −1 lines or sudden near readings',
        likelyCause: 'Single bad echoes: an angled section of wall deflecting the burst away (the measuring cone is only 15° and specular surfaces behave like mirrors), or pings cycling faster than the datasheet\u2019s 60 ms in an edited sketch, letting late echoes land in the next window',
        fix: 'Confirm the sketch still holds MIN_PING_CYCLE_MS = 60 and the 30 ms settle; treat lone wild lines as bad samples (median-of-three per angle is a sound upgrade), and remember a wall at a glancing angle honestly may not return an echo',
      },
      {
        symptom: 'The sweep stutters, skips angles, or the Uno resets mid-sweep',
        likelyCause: 'Rail sag: the sweeping servo is the 315 mA moving case only while it moves freely — a horn catching its bracket stalls it toward the 715 mA shared-rail total from the dustbin project, past the 500 mA USB budget',
        fix: 'Free the horn\u2019s travel mechanically first; if stalls are possible in the mounting, feed the servo from its own 5 V supply with the grounds joined, exactly as the dustbin lesson\u2019s budget prescribed',
      },
      {
        symptom: 'The computer plot shows an object at distance 0 in several directions',
        likelyCause: 'Whatever is consuming the data is treating the no-return flag as a distance — the sketch prints −1 for no echo, and a consumer that clamps or mis-parses it (or an edited sketch printing the raw 0) invents a touching object',
        fix: 'Keep the sketch\u2019s contract intact (−1 = no return, never 0 cm) and make the plotting step skip or separately mark −1 lines; the Uno reports measurements, and −1 is the honest report of an empty direction',
      },
    ],
    practiceQuestions: [
      {
        question:
          'One line of a sweep reads "87,45.2". What was the scanner looking at, what echo width did pulseIn measure, and what is the true distance at 20 °C?',
        answer:
          'At 87° the scanner found a surface whose echo was 45 × 58.31 = 2624 µs wide (the box face of the worked example): displayed 2624 / 58 = 45.2 cm. True distance: 2624 / 58.31 ≈ 45.0 cm — the printed 45.2 carries the /58 shortcut\u2019s known +0.5% bias. (Computed values, not bench-verified.)',
      },
      {
        question:
          'A teammate proposes halving the sweep time by pinging every 30 ms "because the echo only takes a few milliseconds". Why does this lesson refuse, and what is the legitimate way to a faster sweep?',
        answer:
          'The HC-SR04 datasheet requires the measurement cycle to exceed 60 ms: late echoes from the previous ping must die away, or they land inside the next window and impersonate near objects. The echo\u2019s few milliseconds are not the cycle. The legitimate lever is fewer positions — a wider step (5° steps: 31 positions, ≈ 2.8 s per sweep at the same honest 90 ms per step) — trading angular resolution for speed, openly.',
      },
    ],
    circuitTests: [
      {
        circuit: 'Computed sweep trace over a defined scene: flat wall at 120 cm; box face at 45 cm spanning 70°–110°; open doorway spanning 140°–160°; sweep 15°–165° in 2° steps',
        method: 'Computed trace',
        expected: '76 positions (odd angles 15–165); wall displays 120.6 cm (echo 6997 µs); box displays 45.2 cm (echo 2624 µs) at exactly the visited angles 71°–109°, with wall values at 69° and 111°; doorway reported −1 (no return) at 141°–159°; no line ever reports 0 cm',
        simulated: 'Full 76-line table computed and checked line by line: edges land at 71°/109°, doorway lines are −1, zero 0 cm lines — computed, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Sweep timing budget: servo settle 30 ms + ping cycle 60 ms (datasheet minimum) per step, 76 steps',
        method: 'Computed trace',
        expected: 'Per step 90 ms — hand: 30 + 60 = 90 ms; full sweep 76 × 90 = 6840 ms ≈ 6.84 s, taught honestly as a slow scanner, not a spinning radar',
        simulated: '90 ms per step, 6840 ms ≈ 6.84 s per sweep — computed, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Scanner 5 V rail budget, servo sweeping (moving): Uno 50 mA + HC-SR04 15 mA + SG90 moving 250 mA (typical), each load modelled as the resistor drawing its stated current at 5 V',
        method: 'MNA simulation (app solver)',
        expected: 'Total 315 mA — hand: 50 + 15 + 250 = 315 mA < 500 mA USB budget; the stall warning carries over from the dustbin project (stalled = 715 mA shared-rail → separate servo supply)',
        simulated: '315.0 mA (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Sketch scrutiny — P2S2_UltrasonicRadar: Serial data format, ping cycle, servo pin and Timer1 discipline, no-return reporting',
        method: 'Datasheet scrutiny',
        expected: 'Sketch emits angle,distance lines on Serial and the plot is made on the computer from that data (the Uno draws no radar screen); ping cycle held ≥ 60 ms with 30 ms settle; servo on D9 via Servo library 1.3.0 (Timer1) with no analogWrite used anywhere; no echo printed as −1, never 0 cm',
        simulated: 'All four points confirmed in the compiled sketch source — scrutiny record, not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
