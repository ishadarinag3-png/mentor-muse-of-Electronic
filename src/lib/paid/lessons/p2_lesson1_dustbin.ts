import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-1 — Smart Dustbin (HC-SR04 + SG90 servo lid).
// Extends free Lesson 13 (ard-hcsr04-pir-sensing: HC-SR04 wiring, the
// echo table, µs/58 with its +0.5% bias, the > 60 ms cycle) and free
// Lesson 14 (ard-servo-buzzer-relay: SG90 pulse band, TYPICAL currents
// moving ≈ 250 mA / stall ≈ 650 mA, external supply with common
// ground). Every number here reuses those fixed points. All circuit
// results are SIMULATED (app MNA solver) or COMPUTED — never
// bench-verified. Sketch P2S1_SmartDustbin is compile-verified with
// arduino-cli (arduino:avr:uno) and embedded byte-identically below.

export const P2_LESSON_1: PaidLesson = {
  id: 'p2-smart-dustbin',
  productId: 'arduino-circuit-projects',
  title: 'Smart Dustbin: a touchless lid that thinks before it closes',
  description:
    'Your first full project of Module P2: an HC-SR04 watches for a hand, an SG90 servo lifts the bin lid, and the lid stays open until the way has been clear for a full 2 seconds — no slamming on a single stray reading. The power design is done honestly first: 315 mA moving fits USB, 715 mA stalled does not, so the servo gets its own 5 V supply with a common ground.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-hcsr04-pir-sensing', 'ard-servo-buzzer-relay'],
  estimatedMinutes: 75,
  body: {
    objectives: [
      'Build the complete smart dustbin — HC-SR04 on D7/D8, SG90 servo on D9, servo powered from its own 5 V supply with a common ground — and explain every wire from the two free lessons it extends.',
      'Do the project\u2019s power budget both ways before wiring anything: 315 mA total with the servo moving (fits the 500 mA USB budget) and 715 mA with the servo stalled (does not) — and state why the stall case, not the average case, chooses the supply.',
      'Explain the lid logic as a timing design, not just code: open at or under 30 cm, then close only after "clear" has persisted continuously for 2 s, so one stray far reading can never slam the lid on a hand.',
      'Convert echo times to lid decisions by hand using the free course\u2019s echo table and the µs/58 shortcut — naming its known +0.5% bias — and treat a pulseIn timeout as "nothing within range", never as 0 cm.',
    ],
    sections: [
      {
        heading: 'What you build — and the honest parts list',
        paragraphs: [
          'The project: a dustbin whose lid opens by itself when a hand approaches, stays open while you drop the rubbish in, and closes a polite two seconds after you walk away. It is the natural child of two free lessons: the HC-SR04 distance sensor of free Lesson 13 (Distance & Presence Sensing) does the watching, and the SG90 servo of free Lesson 14 (Actuators: Servo, Buzzer & Relay) does the lifting. Nothing here is a new component — the new skill is putting sensor, actuator, power supply and timing logic together into one product that behaves well.',
          'The parts, with their honest specifications. An Arduino Uno. One HC-SR04 ultrasonic module (5 V, working current 15 mA, range 2 cm–4 m, accuracy 3 mm class, 15° measuring angle — ElecFreaks datasheet figures, as taught in free Lesson 13). One SG90 servo (supply 4.8–6 V; current draw TYPICAL figures that vary between clones: ≈ 250 mA while moving, ≈ 650 mA stalled — free Lesson 14\u2019s numbers, reused unchanged). A separate 5 V supply for the servo — a second USB adapter or a 5 V battery pack able to give at least 1 A — plus a small dustbin or a cardboard lid mock-up, a servo horn and a light linkage (a paperclip or a short stick) to couple horn to lid, and the usual jumper wires and breadboard.',
          'Two design choices are made before any wiring, and both are defended with arithmetic in the next section. First, the servo does NOT eat from the Uno\u2019s USB rail: the moving budget fits USB, but the stall budget does not, and a lid that gets blocked IS a stalled servo. Second, the lid\u2019s closing rule is a 2-second clear-hold, not "close the instant the hand leaves" — because real sensors produce occasional stray readings, and a lid that trusts every single one of them will eventually slam on someone. Products are designed against the awkward case, not the average one; this little bin is where you start practising that.',
        ],
      },
      {
        heading: 'The circuit and the power design, derived step by step',
        paragraphs: [
          'Wiring first, all of it inherited. The HC-SR04 wires exactly as in free Lesson 13: VCC to the 5 V rail, GND to GND, Trig to D7, Echo to D8. The servo wires by colour as in free Lesson 14: brown to GND, orange (signal) to D9 — and red to the SEPARATE 5 V supply\u2019s positive, with that supply\u2019s ground joined to the Uno\u2019s GND. The common ground is not optional decoration: without it, the D9 pulse train has no reference and the servo sees noise instead of orders. D9 carries only the signal — a pulse every 20 ms, 1000 µs wide for 0°, 1500 µs for 90° — and never the servo\u2019s working current. Pins give signals; rails and supplies give power.',
          'Now the budget, the Module P1 Lesson 1 discipline applied to a whole project. On the Uno\u2019s side of the design: the Uno itself ≈ 50 mA, the HC-SR04 15 mA — 65 mA, trivially inside the 500 mA USB budget. The servo is the question. Moving case: 50 + 15 + 250 = 315 mA total if everything shared one rail — inside 500 mA, and our circuit-test record confirms 315.0 mA on the app\u2019s MNA solver with each load modelled at its stated current. Stall case: grip the lid, block the horn, let a bag snag the linkage — the servo now draws its typical ≈ 650 mA, and the shared-rail total becomes 50 + 15 + 650 = 715 mA, which is 215 mA OVER the USB polyfuse budget. The solver agrees: 715.0 mA. A polyfuse does not negotiate: the rail sags, the Uno browns out and resets, the servo drops, the rail recovers, the servo tries again — the classic reset loop of free Lesson 14\u2019s troubleshooting, designed in by a budget done at the average instead of the worst case.',
          'So the taught design splits the power: the servo eats from its own 5 V supply, sized for the stall case (650 mA typical, so a 1 A-class supply has real margin), and the Uno\u2019s USB rail carries only its own 65 mA. The two circuits share exactly two things: the D9 signal wire and the common ground. Notice what did NOT change: the sensor, the pins, the code\u2019s logic. Power architecture is a wiring decision made from two lines of arithmetic — 315 fits, 715 does not — and making it BEFORE the build is the whole of Module P1\u2019s first lesson, earned again here.',
          'The sensing numbers are likewise inherited, not reinvented. The HC-SR04 cycle is the free lesson\u2019s: a 10 µs trigger pulse, 8 × 40 kHz bursts, and an Echo pulse whose width is the measurement, converted with the datasheet shortcut cm = µs / 58. That shortcut carries the known +0.5% bias (the exact divisor at 20 °C is 58.31 µs/cm), so the free lesson\u2019s echo table reads: 10 cm → 583 µs → 10.1 cm displayed; 25 cm → 1458 µs → 25.1 cm; 100 cm → 5831 µs → 100.5 cm. Our open threshold is 30 cm displayed, which in echo time is 30 × 58 = 1740 µs, and in true distance is 1740 / 58.31 ≈ 29.8 cm — the bias moves the real threshold by two millimetres, which a dustbin lid forgives and a professional still names. The measurement cycle must exceed 60 ms by datasheet; the sketch pings every 200 ms, as the free lesson\u2019s sketch did.',
        ],
      },
      {
        heading: 'Build it step by step — and how the lid logic works',
        paragraphs: [
          'Build in this order, power off while wiring. (1) Mount the HC-SR04 at the bin\u2019s rim or on the lid\u2019s front edge, facing outward and slightly down the approach path, its two cans unobstructed — remember the measuring cone is only 15° wide, so aim it where hands actually arrive. (2) Wire the sensor: VCC → 5 V, GND → GND, Trig → D7, Echo → D8, reading the module\u2019s silkscreen rather than trusting pin order from memory. (3) Couple the servo: fix the servo body to the bin, horn to the lid by your linkage, and set the mechanics so horn-at-0° is lid-closed and horn-at-90° is lid-fully-open BEFORE connecting the signal wire — then if the code ever rests at 0°, the bin rests closed. (4) Wire the servo: brown → GND, red → the separate 5 V supply, orange → D9, and join the supply ground to the Uno GND. (5) Power the servo supply first, then the Uno, and upload the sketch.',
          'How it works, as a state machine with two states and honest transitions. Every 200 ms the sketch pings. A reading at or under 30 cm is NEAR: the lid opens (if it was closed) and the sketch stamps the time — lastNear. A reading beyond 30 cm, or no echo at all, is CLEAR — but clear does not close the lid. The lid closes only when the current time minus lastNear reaches 2000 ms: two full seconds in which EVERY ping said clear. The moment any ping says near again, the stamp refreshes and the two seconds start over.',
          'Walk the computed trace from this lesson\u2019s circuit-test record and watch the hold earn its keep. At rest, 100 cm readings (5831 µs → 100.5 cm): lid CLOSED. A hand arrives at 25 cm (1458 µs → 25.1 cm): lid OPENS. The hand moves to 10 cm (583 µs → 10.1 cm): still open. Now one stray far reading — 100 cm for a single ping, the kind a angled hand or a soft sleeve produces: the lid stays OPEN, because only 200 ms of clear have accumulated, not 2000. The hand is still there at 25 cm: open, stamp refreshed. Only when the hand truly leaves and 100 cm readings repeat for the full 2 s does the lid CLOSE — in the trace, at t = 2800 ms, exactly 2000 ms after the last near reading at t = 800 ms. One bad sample can delay a closing; it can never cause one. That asymmetry — fast to open, slow and sure to close — is the correct temperament for anything that moves near people\u2019s fingers.',
        ],
      },
      {
        heading: 'The sketch: P2S1_SmartDustbin',
        paragraphs: [
          'The sketch uses the Servo library (version 1.3.0 — install it via the Library Manager, exactly as in free Lesson 14) and no other library. Read it for three things. First, measureCm() is free Lesson 13\u2019s measurement, unchanged in its physics: the 10 µs trigger, pulseIn with the 30000 µs timeout, the /58 conversion — with the timeout returning −1 as an explicit "no echo" marker instead of a lying 0.0 cm. Second, the loop is timed by millis() against PING_INTERVAL_MS = 200, honouring the datasheet\u2019s > 60 ms cycle with room to spare. Third, the close condition is the single line `now - lastNearMs >= CLEAR_HOLD_MS` — the entire 2-second clear-hold design is that comparison, and lastNearMs is refreshed by every near reading, which is what makes a stray far reading harmless.',
          'One library fact from free Lesson 14 rides along: the Servo library uses Timer1 on the Uno, so analogWrite on D9 and D10 is disabled while the servo is attached. This project needs no analogWrite at all — but if your variation adds, say, a brightness-controlled indicator, put it on D5 or D6, not D10, and you will not spend an evening rediscovering why.',
        ],
        code: `// P2S1_SmartDustbin - touchless dustbin lid: HC-SR04 + SG90 servo.
// Paid Lesson P2-1: Smart Dustbin.
//
// Wiring: HC-SR04 VCC -> 5 V rail, GND -> GND, Trig -> D7, Echo -> D8
// (the free Lesson 13 wiring). Servo signal (orange) -> D9; servo power
// (red) -> a separate 5 V supply sized for the stall case, brown -> GND,
// with the supply ground JOINED to the Uno ground (common ground). The
// budget maths is in the lesson: moving, the whole build draws about
// 315 mA and fits USB; stalled, the servo alone takes about 650 mA
// (typical) and the total passes the 500 mA USB limit - so the servo
// gets its own supply and D9 carries only the signal, never power.
//
// Behaviour: a hand within 30 cm opens the lid. The lid then stays open
// until the sensor has seen "clear" CONTINUOUSLY for 2 s - one stray
// far reading never slams it. Readings use the datasheet shortcut
// cm = echo_us / 58 (a known +0.5% high; exact divisor 58.31 at 20 C).
// A pulseIn timeout (0) means no echo: nothing within range.

#include <Servo.h>

const int trigPin = 7;
const int echoPin = 8;
const int servoPin = 9;

const float OPEN_DISTANCE_CM = 30.0;      // hand at or under this opens the lid
const unsigned long PING_INTERVAL_MS = 200;  // ping cycle: 200 ms (> 60 ms datasheet minimum)
const unsigned long CLEAR_HOLD_MS = 2000;    // clear must persist this long before closing

const int LID_CLOSED = 0;
const int LID_OPEN = 90;

Servo lidServo;
bool lidOpen = false;
unsigned long lastPingMs = 0;
unsigned long lastNearMs = 0;   // last time a hand was seen within range

float measureCm() {
  // The datasheet trigger: 10 us HIGH on Trig starts the measurement.
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long durationUs = pulseIn(echoPin, HIGH, 30000);
  if (durationUs == 0) {
    return -1.0;  // no echo - nothing within range (never a 0 cm lie)
  }
  return durationUs / 58.0;
}

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  lidServo.attach(servoPin);
  lidServo.write(LID_CLOSED);
  Serial.println(F("P2S1 SmartDustbin: hand within 30 cm opens the lid"));
}

void loop() {
  unsigned long now = millis();
  if (now - lastPingMs < PING_INTERVAL_MS) {
    return;
  }
  lastPingMs = now;

  float distanceCm = measureCm();
  bool handNear = (distanceCm > 0.0 && distanceCm <= OPEN_DISTANCE_CM);

  if (handNear) {
    lastNearMs = now;
    if (!lidOpen) {
      lidOpen = true;
      lidServo.write(LID_OPEN);
      Serial.print(F("Hand at "));
      Serial.print(distanceCm, 1);
      Serial.println(F(" cm - lid OPEN"));
    }
  } else if (lidOpen && (now - lastNearMs >= CLEAR_HOLD_MS)) {
    // "Clear" has now persisted for the full hold time: safe to close.
    // A single stray far reading only STARTS this timer; the next near
    // reading resets it, so the lid never slams on one bad sample.
    lidOpen = false;
    lidServo.write(LID_CLOSED);
    Serial.println(F("Clear for 2 s - lid CLOSED"));
  }
}`,
      },
      {
        heading: 'Expected behaviour — and how this project was verified',
        paragraphs: [
          'Expected behaviour, stated as computed expectations: at rest the lid is closed and the bin ignores passers-by beyond 30 cm. A hand entering the cone at 25 cm opens the lid within one ping cycle (200 ms) plus the servo\u2019s travel; the lid stays open through brief stray far readings and while the hand moves inside the zone; two seconds after the last near reading, it closes. Serial prints one line per event — "Hand at 25.1 cm - lid OPEN", then "Clear for 2 s - lid CLOSED" — so the state machine is audible in the Serial Monitor while you test with a book or a ruler at the taped distances of the free lesson (10 cm → 10.1 displayed, 25 cm → 25.1, 100 cm → 100.5, each carrying the /58 shortcut\u2019s +0.5%).',
          'How this lesson was verified (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (5170 bytes of flash, 250 bytes of globals); the two rail budgets were simulated on the app\u2019s own MNA solver and matched the hand arithmetic exactly (315.0 mA moving, 715.0 mA stalled); the lid logic was exercised as a computed trace over the free course\u2019s echo table, including the stray-reading case; and the sketch source was scrutinised for the datasheet points (10 µs trigger, 200 ms cycle against the 60 ms minimum, no-echo reported as a marker, servo fed from its supply and never a pin). All results are simulated/computed — not bench-verified. No bin was built on a bench for this lesson; your build is the first physical one, and the taped-distance checks above are how you confirm it.',
        ],
      },
      {
        heading: 'Make it yours: variations',
        paragraphs: [
          'Fullness warning: add a second HC-SR04 (or reuse the same one on a timer) pointing DOWN into the bin from under the lid; when its reading stays under, say, 15 cm for a minute, the bin is full — light a red LED on D5 (a PWM pin that Timer1 has not taken) and refuse to open, or open only briefly. You will reuse everything: the echo table, the timeout\u2019s meaning, and a hold timer running in the opposite direction.',
          'Kinder mechanics: make the lid open to 110° instead of 90° if your linkage geometry wants it (change LID_OPEN — and re-check that the horn does not strain against the bin at either end, remembering the Servo library\u2019s 544–2400 µs window is wider than the nominal band, as free Lesson 14 warned). Or slow the close: step the servo down 1° every 20 ms for a gentle descent — then re-run the budget thought: a slowly closing lid under load is a long near-stall, which is precisely why the servo has its own supply.',
          'A night mode: add the free Lesson 11 LDR divider on A0 and refuse to open between "dark" readings unless a hand is very close (15 cm) — bins in hallways do not need to greet every shadow at 3 a.m. Each variation keeps the two load-bearing designs untouched: the split power supply, and the clear-hold that never trusts a single reading.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l1-smart-dustbin-wiring',
        title: 'Smart dustbin: HC-SR04 on D7/D8, servo on D9, split power supplies',
        caption:
          'Our own diagram specification for the complete build: the HC-SR04 wired as in free Lesson 13 (Trig D7, Echo D8, 15 mA from the 5 V rail), the SG90\u2019s signal on D9 with its power taken from a SEPARATE 5 V supply (common ground joined), and the two budget verdicts printed beside it — 315 mA moving fits USB, 715 mA stalled does not, and the stall case chooses the supply.',
        elements: [
          'Arduino Uno (USB powered; its rail carries Uno ≈ 50 mA + HC-SR04 15 mA)',
          'HC-SR04 ultrasonic module (5 V, 15 mA, range 2 cm–4 m)',
          'SG90 servo (moving ≈ 250 mA, stall ≈ 650 mA — TYPICAL, clones vary)',
          'Separate 5 V supply for the servo, 1 A class',
          'Dustbin lid coupled to the servo horn (0° = closed, 90° = open)',
        ],
        connections: [
          'HC-SR04 VCC → Uno 5 V rail; HC-SR04 GND → GND',
          'HC-SR04 Trig → D7 (10 µs trigger out); HC-SR04 Echo → D8 (pulse width in)',
          'Servo orange (signal) → D9 (pulse train only, never power)',
          'Servo red → separate 5 V supply +; servo brown → GND',
          'Separate supply ground → Uno GND (COMMON GROUND — the signal\u2019s reference)',
        ],
        labels: [
          'Open threshold: 30 cm displayed = 1740 µs echo ≈ 29.8 cm true',
          'Ping cycle 200 ms (datasheet minimum > 60 ms)',
          'Close rule: clear continuously for 2000 ms',
          'Moving budget 315 mA < 500 mA USB ✓',
          'Stall budget 715 mA > 500 mA USB ✗ → separate servo supply',
          'No echo (pulseIn 0) = nothing within range — never 0 cm',
        ],
        formula: 'cm = µs / 58 (known +0.5% high; exact 58.31 µs/cm at 20 °C) · Budget: 50 + 15 + 250 = 315 mA moving; 50 + 15 + 650 = 715 mA stalled',
      },
    ],
    workedExamples: [
      {
        title: 'The supply decision: budget the bin moving and stalled',
        given: [
          'Uno ≈ 50 mA; HC-SR04 working current 15 mA (datasheet)',
          'SG90 currents TYPICAL (clones vary): moving ≈ 250 mA, stall ≈ 650 mA',
          'USB 5 V budget: 500 mA (polyfuse), Module P1 Lesson 1 discipline',
        ],
        steps: [
          'Step 1 — moving case on one shared rail: 50 + 15 + 250 = 315 mA. Check: 315 mA < 500 mA ✓ — a shared rail survives normal operation.',
          'Step 2 — stall case: the lid is blocked, so the servo stalls: 50 + 15 + 650 = 715 mA. Check: 715 mA > 500 mA ✗ — the polyfuse sags the rail and the Uno resets.',
          'Step 3 — simulate to confirm the models: on the app\u2019s MNA solver, with each load modelled as the resistor drawing its stated current at 5 V, the totals return 315.0 mA and 715.0 mA — the solver and the arithmetic agree.',
          'Step 4 — decide by the worst case: feed the servo from its own 5 V supply (1 A class > 650 mA stall, with margin), join grounds, and leave the Uno rail carrying only 50 + 15 = 65 mA.',
        ],
        answer: 'Moving 315 mA fits USB; stalled 715 mA does not — the servo gets a separate 5 V supply with a common ground (simulated values, not bench-verified)',
      },
      {
        title: 'From echo time to lid decision, by hand',
        given: [
          'Free Lesson 13 echo table at 20 °C: 10 cm → 583 µs, 25 cm → 1458 µs, 100 cm → 5831 µs',
          'Sketch conversion: displayed cm = µs / 58 (known +0.5% bias; exact divisor 58.31)',
          'Open threshold 30 cm displayed; clear-hold 2000 ms; ping cycle 200 ms',
        ],
        steps: [
          'Step 1 — the threshold in echo time: 30 cm × 58 µs/cm = 1740 µs. Any echo at or under 1740 µs is NEAR. In true distance that is 1740 / 58.31 ≈ 29.8 cm — the bias shifts the real threshold by ≈ 2 mm, named and accepted.',
          'Step 2 — hand at 25 cm: echo 1458 µs → 1458 / 58 = 25.1 cm displayed ≤ 30 → NEAR → lid opens, lastNear stamped.',
          'Step 3 — one stray far reading: echo 5831 µs → 100.5 cm → CLEAR, but only 200 ms of clear have accumulated — far short of 2000 ms — so the lid stays open.',
          'Step 4 — hand truly leaves: far readings repeat every 200 ms; the lid closes at the first ping where now − lastNear ≥ 2000 ms — in the verified trace, at t = 2800 ms, exactly 2000 ms after the last near reading at t = 800 ms.',
        ],
        answer: '1740 µs is the open/close echo threshold (≈ 29.8 cm true); 1458 µs opens the lid; a single 5831 µs stray cannot close it — only 2000 ms of continuous clear can',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The Uno resets or the servo jitters every time the lid moves',
        likelyCause: 'The servo is eating from the Uno\u2019s USB rail and its demand (250 mA moving, ≈ 650 mA stalled, typical) plus the Uno and sensor (65 mA) meets or passes the 500 mA polyfuse budget — the stall total is 715 mA',
        fix: 'Move the servo\u2019s red wire to its own 5 V supply (1 A class), join that supply\u2019s ground to the Uno GND, and keep D9 as signal only; this is the design the budget in this lesson chose',
      },
      {
        symptom: 'The lid opens for people walking past a metre away, or never opens at all',
        likelyCause: 'The sensor is aimed wrongly for its 15° measuring cone — pointing along the walkway instead of at the approach zone — or Trig/Echo are swapped, so every ping times out and the code sees permanent "clear"',
        fix: 'Aim the cans at the spot a hand reaches from, square-on; check the silkscreen order (VCC, Trig, Echo, GND) against D7 = Trig and D8 = Echo, and watch the Serial event lines while testing at a taped 25 cm (expect 25.1 cm displayed)',
      },
      {
        symptom: 'The lid closes on the user\u2019s hand mid-use',
        likelyCause: 'The clear-hold was shortened or removed in editing, or the hand leaves the narrow 15° cone while still close (angled surfaces scatter the echo), so far readings accumulate a full hold while the hand is still there',
        fix: 'Restore CLEAR_HOLD_MS = 2000 (or lengthen it), and angle the sensor so the hand stays in the cone through the whole drop; the hold exists precisely because single readings — and single seconds — can lie',
      },
      {
        symptom: 'The servo buzzes or strains at the fully open or closed position',
        likelyCause: 'The mechanics reach their end stop before the servo reaches its commanded angle — the horn keeps pushing against the bin, a continuous near-stall that also heats the servo',
        fix: 'Re-set the linkage with power off so 0° is exactly lid-closed and 90° exactly lid-open with a little slack at both ends; remember the Servo library\u2019s window (544–2400 µs) is wider than the nominal 1000–2000 µs band, so mechanical slack, not code extremes, should absorb the difference',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A builder powers the whole dustbin from the Uno\u2019s USB port "because the moving total is only 315 mA". The lid jams on a bag and the servo stalls (650 mA typical). What is the rail total now, what happens, and what is the fix?',
        answer:
          'Total = 50 (Uno) + 15 (HC-SR04) + 650 (stalled servo) = 715 mA, over the 500 mA USB polyfuse budget — the rail sags and the Uno browns out and resets, repeatedly. Budgets are done at the worst case: feed the servo from its own 5 V supply (1 A class) with its ground joined to the Uno\u2019s ground; D9 carries the signal only. (Simulated/computed values, not bench-verified.)',
      },
      {
        question:
          'pulseIn returns 2320 µs while the lid is closed. What distance does the sketch compute, and does the lid open? What is the true distance at 20 °C?',
        answer:
          '2320 / 58 = 40.0 cm displayed — beyond the 30 cm threshold, so the lid stays closed (the reading counts as CLEAR). True distance: 2320 / 58.31 ≈ 39.8 cm; the displayed 40.0 cm carries the /58 shortcut\u2019s known +0.5% bias, exactly as in free Lesson 13.',
      },
    ],
    circuitTests: [
      {
        circuit: 'Smart dustbin 5 V rail budget, servo MOVING: Uno 50 mA + HC-SR04 15 mA + SG90 moving 250 mA (typical), each load modelled as the resistor drawing its stated current at 5 V',
        method: 'MNA simulation (app solver)',
        expected: 'Total 315 mA — hand: 50 + 15 + 250 = 315 mA < 500 mA USB budget',
        simulated: '315.0 mA (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Smart dustbin 5 V rail budget, servo STALLED: Uno 50 mA + HC-SR04 15 mA + SG90 stall 650 mA (typical)',
        method: 'MNA simulation (app solver)',
        expected: 'Total 715 mA — hand: 50 + 15 + 650 = 715 mA > 500 mA USB budget, so the taught design feeds the servo from an external 5 V supply with a common ground',
        simulated: '715.0 mA (MNA) — over budget as hand-computed; PASS as taught (external servo supply), simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Lid logic over the free Lesson 13 echo table: 100 cm (5831 µs) at rest; hand 25 cm (1458 µs) then 10 cm (583 µs); one stray 100 cm reading; hand back at 25 cm; then 100 cm repeated',
        method: 'Computed trace',
        expected: 'CLOSED at rest; OPEN at 25 cm and 10 cm; the single stray far reading inside the hold does NOT close the lid; lid closes only after clear persists the full 2000 ms — first CLOSED at t = 2800 ms, 2000 ms after the last near reading at t = 800 ms',
        simulated: 'Trace matches at every scripted step: CLOSED, OPEN, OPEN, OPEN (stray), OPEN, OPEN through t = 2600 ms, CLOSED from t = 2800 ms — computed, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Sketch scrutiny — P2S1_SmartDustbin: trigger width, ping cycle, no-echo handling, servo power path',
        method: 'Datasheet scrutiny',
        expected: 'Trigger exactly 10 µs (datasheet); ping interval 200 ms > 60 ms cycle minimum; pulseIn timeout reported as a no-echo marker, never 0 cm; servo signal pin only, power from its own 5 V supply with common ground',
        simulated: 'All four points confirmed in the compiled sketch source — scrutiny record, not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
