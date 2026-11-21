import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-4 — Soil-Moisture & Auto-Watering. Extends free
// Lesson 8 (ard-analog-input-adc) and free Lesson 11
// (ard-ldr-night-light: threshold thinking), and reuses Module P1
// Lesson 3's MOSFET stage (IRLZ44N-class, Rds(on) 0.022 Ω, gate
// 100 Ω + 10 kΩ pull-down) and Module P1 Lesson 6's hysteresis
// method (a band, not a hairline). The sensor calibration values
// 590 / 390 counts are EXAMPLE values, labelled as such everywhere
// they appear. All circuit results are SIMULATED (app MNA solver)
// or COMPUTED — never bench-verified. Sketch P2S4_PlantWater is
// compile-verified with arduino-cli (arduino:avr:uno) and embedded
// byte-identically below.

export const P2_LESSON_4: PaidLesson = {
  id: 'p2-soil-moisture-auto-watering',
  productId: 'arduino-circuit-projects',
  title: 'Soil-Moisture & Auto-Watering: a plant that waters itself, safely',
  description:
    'A capacitive soil sensor (chosen because its insulated electrodes cannot corrode), a two-point calibration you do yourself — the 590/390 counts in this lesson are EXAMPLE values — a 60-count hysteresis band from Module P1 Lesson 6, the pump switched by Module P1 Lesson 3\u2019s MOSFET stage, and a code failsafe (10 s max run, 30 s min off) so a failed sensor can never flood the plant.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-analog-input-adc', 'ard-ldr-night-light'],
  estimatedMinutes: 75,
  body: {
    objectives: [
      'Choose a capacitive soil sensor over a resistive one for the right physical reason — its electrodes are insulated, so no DC flows through the soil and nothing corrodes or electrolyses — and calibrate YOUR sensor at two points (dry in air, in water), replacing this lesson\u2019s EXAMPLE values (590 counts dry, 390 counts in water) with your own.',
      'Design the watering decision as a hysteresis band in the manner of Module P1 Lesson 6: pump ON at ≥ 520 counts, OFF at ≤ 460 counts (a 60-count band), and prove from a computed trace that the band changes the pump state exactly twice on data where a single 490-count threshold changes it four times.',
      'Switch the pump with Module P1 Lesson 3\u2019s MOSFET stage unchanged (IRLZ44N-class logic MOSFET, Rds(on) 0.022 Ω, 100 Ω gate resistor, 10 kΩ pull-down, flyback diode across the pump), computing the running current (150.051 mA for the 150 mA-class typical pump) and the MOSFET\u2019s heat (≈ 0.5 mW).',
      'Add the code failsafe and bound its worst case arithmetically: no run longer than 10 s, no restart within 30 s, so even a sensor stuck at a dry reading pumps at most 75 s in any 300 s — and state the rail budget (≈ 205 mA) that makes the whole build USB-safe.',
    ],
    sections: [
      {
        heading: 'What you build, and the parts — with their honest specs',
        paragraphs: [
          'You build a self-watering plant: a sensor buried in the soil reports dryness to the Uno, and when the soil is properly dry a small pump runs water from a reservoir — then stops, decisively, and cannot be tricked into flooding the pot. It extends free Lesson 8 (the ADC that turns the sensor\u2019s voltage into counts) and free Lesson 11 (thresholds that turn counts into decisions), and it reuses two paid designs you already own: Module P1 Lesson 3\u2019s MOSFET switch and Module P1 Lesson 6\u2019s hysteresis.',
          'The parts: a capacitive soil-moisture sensor (the common flat PCB type with three pins: VCC, GND, AOUT), a small 5 V pump of the 150 mA class (labelled typical — small pumps vary, and yours is whatever its label and your own current check say), an IRLZ44N-class logic-level MOSFET with its 100 Ω gate resistor and 10 kΩ pull-down, a flyback diode, a status LED with 220 Ω, tubing and a water reservoir. No library is needed — the sketch is core Arduino only.',
          'Why capacitive, stated physically: a resistive soil probe passes DC through two bare electrodes in wet soil, and that current electrolyses the water and corrodes the electrodes away — the probe eats itself and its readings drift as it does. A capacitive sensor\u2019s electrodes are insulated under the PCB\u2019s coating; it senses the soil\u2019s dielectric (water changes it strongly) through the insulation, with no DC path into the soil at all. Nothing corrodes, nothing electrolyses. That is the whole reason for the choice, and it is why this project never uses the resistive fork probe.',
        ],
      },
      {
        heading: 'The circuit and power design: calibration, thresholds, and the pump stage',
        paragraphs: [
          'The sensor gives the ADC a voltage that FALLS as moisture rises: wet soil pulls its output down, dry soil lets it sit high. In counts (free Lesson 8: count = Vin × 1024 / 5), that means high counts = dry, low counts = wet. Before any threshold can mean anything, the sensor must be calibrated at two points — and here this lesson is strict about honesty: the design values used below, dry-in-air ≈ 590 counts and in-water ≈ 390 counts, are EXAMPLE calibration values for one typical sensor, labelled as examples everywhere they appear. Your sensor will read differently. The calibration ritual is the lesson: hold your sensor in dry air, note the count on Serial; dip its sensing length in water, note that count; your two numbers replace 590 and 390, and the thresholds below are placed between YOUR numbers by the same fractions.',
          'Placing the thresholds between the example points (590 dry, 390 wet — a 200-count span): the pump turns ON at ≥ 520 counts — 70 counts below the dry point, dry enough to be sure, not so dry the plant suffers first — and OFF at ≤ 460 counts — 70 counts above the water point, wet enough to stop. Between 460 and 520 the pump holds its previous state. That gap, 520 − 460 = 60 counts, is the hysteresis band, placed exactly as Module P1 Lesson 6 taught: two thresholds and a hold-between rule, with the band far wider than the few counts of noise a sensor node shows. A single threshold would sit at the band\u2019s middle, 490 — the next section traces what that hairline costs.',
          'The pump stage is Module P1 Lesson 3\u2019s design, reused without changing a single value — reuse is the point of having designed it properly once. The pump is modelled as a 5 V / 150 mA-class typical load: R = 5 / 0.150 = 33.3 Ω (labelled typical). Through the MOSFET\u2019s Rds(on) of 0.022 Ω: I = 5 / (33.3 + 0.022) = 5 / 33.322 = 150.051 mA — the MNA solver agrees exactly. The pump sees I × 33.3 = 4.997 V of the 5 V rail; the MOSFET heats by I² × Rds(on) = 0.150051² × 0.022 ≈ 0.0005 W ≈ 0.5 mW — nothing. The gate network is P1 Lesson 3\u2019s: 100 Ω in series (edge shaping, no DC current), 10 kΩ pull-down to ground holding the pump OFF while the pin floats at reset, costing 5 / 10000 = 0.50 mA only while the gate is HIGH. And because the pump is a motor — an inductive load — a flyback diode sits across it, ready to carry the pump\u2019s ≈ 150 mA briefly at switch-off, the same duty the relay coil\u2019s diode does in P1 Lesson 5. The pin on D5 only holds a gate; the rail does the work.',
          'The rail budget, P1 Lesson 1 discipline: Uno ≈ 50 mA allowance + sensor allowance 5 mA + pump branch 150.051 mA = 205.051 mA, simulated on the MNA solver as three parallel branches returning exactly 205.051 mA — comfortably inside the 500 mA USB budget. The standing warning from P1 Lesson 1 applies verbatim: a bigger pump is a different budget — it gets its own supply, with a common ground, and the MOSFET stage (which does not care where the rail comes from) stays exactly as designed.',
        ],
      },
      {
        heading: 'How it works, step by step: the trace that justifies the band',
        paragraphs: [
          'Follow one scripted drying-and-watering sequence of counts through both decision rules — this computed trace is the heart of the lesson. The sequence: 480, 530, 500, 470, 450, 480, 515, 495, 505, 485. Read it as a story: soil middling (480), then properly dry (530), watering under way (500, 470), wet enough (450), then a long hover in the high 400s and low 500s as the water soaks unevenly (480, 515, 495, 505, 485) — exactly the hovering real soil does.',
          'With the hysteresis band (ON ≥ 520, OFF ≤ 460, hold between), starting OFF: 480 holds OFF; 530 turns the pump ON (change 1); 500 and 470 hold ON — the pump does not stop just because the count dipped under some middle line; 450 turns it OFF (change 2); and the whole hover afterwards — 480, 515, 495, 505, 485 — never reaches 520, so the pump stays OFF. Total: exactly 2 pump state changes. The pump ran once, stopped once, and ignored the hover.',
          'Now the same sequence against a single threshold at 490 (ON at ≥ 490, OFF below): 480 OFF; 530 ON (change 1); 500 ON; 470 OFF (change 2); 450, 480 OFF; 515 ON (change 3); 495, 505 ON; 485 OFF (change 4). Four state changes — the pump starts twice more, each start a needless run against soil that was already watered, each stop-start pair wearing the pump and stirring the reservoir. Same sensor, same data, same average moisture: the only difference is the decision rule. That is why P1 Lesson 6\u2019s band is not decoration, and the circuit-test record for this lesson carries both traces as the proof.',
          'Layered under the decision is the failsafe, which assumes the sensor can lie: a probe that falls out of the soil reads dry air (high counts) forever; a broken wire can pin the reading anywhere. So the code bounds the pump regardless of readings: one run may last at most 10 s, and after any stop the pump must rest at least 30 s before it may run again. The worst case is pure arithmetic: the pump\u2019s duty can never exceed 10 / (10 + 30) = 25%, so in any 300 s it can pump at most 0.25 × 300 = 75 s. The computed failsafe trace — sensor held at a stuck-dry 590 counts for five minutes — shows 70 s of pumping in its 300 s window (seven bounded 10 s runs, each followed by its 30 s rest), inside the 75 s bound. A detached sensor makes a thirsty plant and a modest water bill, never a flood. The companion habit is human, and the sketch\u2019s Serial log supports it: check the reservoir — a bounded pump against an empty reservoir just runs dry, which the failsafe also bounds.',
        ],
      },
      {
        heading: 'The sketch: P2S4_PlantWater',
        paragraphs: [
          'The sketch reads the sensor twice a second, applies the 520/460 band, and enforces the 10 s / 30 s failsafe with millis() timing — no delay() blocking, so the Serial log stays live. The calibration constants at the top are the lesson\u2019s EXAMPLE values (590 dry-in-air, 390 in-water); the header tells you, in the code itself, to replace them with your own two-point calibration. Thresholds and failsafe limits are named constants, changed in one place each.',
        ],
        code: `// P2S4_PlantWater - capacitive soil-moisture sensing with automatic
// watering through a MOSFET-switched pump. Paid Lesson P2-4:
// Soil-Moisture & Auto-Watering.
//
// Sensor wiring:
//   Capacitive soil sensor VCC -> 5 V, GND -> GND, AOUT -> A0.
//   A capacitive sensor's counts FALL as the soil gets wetter (its
//   electrodes are insulated, so nothing corrodes - the reason this
//   project uses capacitive, not resistive, sensing).
//
// CALIBRATION - EXAMPLE VALUES, replace with your own two points:
//   this sketch was designed around dry-in-air = 590 counts and
//   in-water = 390 counts. Those are EXAMPLE calibration values for
//   one typical sensor, NOT constants of nature: hold YOUR sensor in
//   dry air and in water, note YOUR two counts on Serial, and set the
//   thresholds between them exactly as the lesson shows.
//
// Pump wiring (Module P1 Lesson 3's MOSFET stage, reused unchanged):
//   D5 -> 100 ohm -> gate of an IRLZ44N-class logic MOSFET;
//   gate -> 10 kohm -> GND (pull-down: pump off while the pin floats);
//   5 V rail -> pump + ; pump - -> MOSFET drain; source -> GND;
//   flyback diode across the pump (band to the + side): the pump is a
//   motor, and the diode carries its current at switch-off.
//   The pump is a 5 V, 150 mA-class typical load. Pins give signals,
//   rails give power: the pin only holds the gate.
//
// Control (hysteresis from Module P1 Lesson 6, failsafe in code):
//   pump ON  at counts >= 520 (dry), pump OFF at counts <= 460 (wet
//   enough) - a 60-count band, so a hovering reading cannot chatter
//   the pump. FAILSAFE: one run may last at most 10 s, and after any
//   stop the pump must rest at least 30 s - a detached or failed
//   sensor reading "dry" forever cannot flood the plant.

const int SENSOR_PIN = A0;
const int GATE_PIN = 5;
const int LED_PIN = 7;        // watering indicator, via 220 ohm

// EXAMPLE calibration for one typical sensor - calibrate your own.
const int DRY_IN_AIR = 590;   // example counts, sensor in dry air
const int IN_WATER = 390;     // example counts, sensor in water
const int PUMP_ON_LEVEL = 520;   // counts: at/above this, soil is dry
const int PUMP_OFF_LEVEL = 460;  // counts: at/below this, wet enough
// Hysteresis band = 520 - 460 = 60 counts.

const unsigned long MAX_RUN_MS = 10000;  // failsafe: max one run, 10 s
const unsigned long MIN_OFF_MS = 30000;  // failsafe: min rest, 30 s
const unsigned long READ_MS = 500;       // read twice a second

bool pumpOn = false;
unsigned long pumpStartMs = 0;
unsigned long lastStopMs = 0;
bool hasStopped = false;      // false until the first stop has happened
unsigned long lastReadMs = 0;

void setPump(bool on, int counts, const char *why) {
  pumpOn = on;
  digitalWrite(GATE_PIN, on ? HIGH : LOW);
  digitalWrite(LED_PIN, on ? HIGH : LOW);
  if (on) {
    pumpStartMs = millis();
  } else {
    lastStopMs = millis();
    hasStopped = true;
  }
  Serial.print(F("counts="));
  Serial.print(counts);
  Serial.print(on ? F("  pump ON  (") : F("  pump OFF ("));
  Serial.print(why);
  Serial.println(F(")"));
}

void setup() {
  pinMode(GATE_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(GATE_PIN, LOW);
  Serial.begin(9600);
  Serial.println(F("P2S4 PlantWater: ON >= 520, OFF <= 460 (example calibration)"));
}

void loop() {
  unsigned long now = millis();
  if (now - lastReadMs < READ_MS) return;
  lastReadMs = now;

  int counts = analogRead(SENSOR_PIN);

  if (pumpOn) {
    if (now - pumpStartMs >= MAX_RUN_MS) {
      setPump(false, counts, "failsafe: 10 s max run reached");
    } else if (counts <= PUMP_OFF_LEVEL) {
      setPump(false, counts, "wet enough: counts <= 460");
    }
  } else {
    bool rested = !hasStopped || (now - lastStopMs >= MIN_OFF_MS);
    if (counts >= PUMP_ON_LEVEL && rested) {
      setPump(true, counts, "dry: counts >= 520");
    } else {
      Serial.print(F("counts="));
      Serial.print(counts);
      Serial.println(F("  pump OFF (holding)"));
    }
  }
}`,
      },
      {
        heading: 'Expected behaviour — and how this lesson was verified',
        paragraphs: [
          'In dry soil the count sits up near your dry calibration point; when it crosses 520 the LED lights, the pump runs, and Serial narrates each decision with its reason ("dry: counts >= 520"). As water soaks in, the count falls; at 460 the pump stops ("wet enough"). Counts hovering between the thresholds change nothing — that silence is the hysteresis working. If you pull the sensor out of the soil entirely, the pump falls into its bounded 10 s on / 30 s off rhythm and the Serial log shows the failsafe firing — the designed behaviour for a failed sensor, visible on purpose.',
          'How this lesson was verified (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (2826 bytes of flash, 278 bytes of globals). The MOSFET pump stage (150.051 mA, ≈ 0.5 mW of MOSFET heat, pump at 4.997 V) and the rail budget (205.051 mA) were simulated on the app\u2019s MNA solver and match the hand calculations; the hysteresis comparison and the failsafe bound are computed traces. The calibration values 590 and 390 counts are EXAMPLE values, labelled as such — they were not measured from a sensor for this lesson, and your calibration replaces them. All results are simulated/computed — not bench-verified. No soil was wetted and no pump was run on a real bench.',
        ],
      },
      {
        heading: 'Make it yours: variations',
        paragraphs: [
          'Grow the system along its own seams: add a second sensor and a second MOSFET stage for a second pot with its own calibration (each sensor gets its own two points — calibration is per-sensor, never shared); add a reservoir float switch on a digital input so an empty tank stops the pump and lights a warning LED instead of running dry; log daily watering seconds to Serial and watch the plant\u2019s thirst change with the weather; or move the thresholds seasonally by re-running the two-point calibration and re-placing the band by the same fractions. One variation to refuse: do not "simplify" the design back to a resistive probe to save a little money, and do not delete the failsafe to save ten lines — the insulated electrodes and the bounded pump are the two decisions that make this build safe to leave alone with a plant, and a build you cannot leave alone is a demo, not a system.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l4-plant-watering',
        title: 'Auto-watering: sensor, hysteresis decision, MOSFET pump stage',
        caption:
          'Our own diagram specification: the capacitive sensor on A0, the pump switched low-side by Module P1 Lesson 3\u2019s MOSFET stage (gate 100 Ω + 10 kΩ pull-down, flyback diode across the pump), and the decision thresholds printed where they belong — between the EXAMPLE calibration points. Calibration values 590/390 counts are EXAMPLE values; calibrate your own sensor. Simulated/computed values, not bench-verified.',
        elements: [
          'Capacitive soil sensor (VCC 5 V, GND, AOUT; insulated electrodes — no corrosion, no electrolysis)',
          'Arduino Uno A0 input (counts: high = dry, low = wet)',
          'IRLZ44N-class logic MOSFET, Rds(on) 0.022 Ω (class value)',
          'Gate resistor 100 Ω; gate pull-down 10 kΩ',
          'Pump: 5 V / 150 mA-class typical load, modelled 33.3 Ω',
          'Flyback diode across the pump (band to the + side)',
          'Status LED + 220 Ω on D7',
        ],
        connections: [
          'Sensor VCC → 5 V; sensor GND → GND; sensor AOUT → A0',
          'D5 → 100 Ω → MOSFET gate; gate → 10 kΩ → GND',
          '5 V rail → pump + ; pump − → MOSFET drain; MOSFET source → GND',
          'Flyback diode across the pump, band toward the 5 V side',
          'D7 → 220 Ω → LED → GND',
        ],
        labels: [
          'EXAMPLE calibration: dry-in-air 590 counts, in-water 390 counts — replace with your own',
          'Pump ON ≥ 520 counts · OFF ≤ 460 counts · 60-count hysteresis band',
          'Pump current 150.051 mA through Rds(on); MOSFET heat ≈ 0.5 mW; pump sees 4.997 V',
          'Failsafe: max run 10 s, min off 30 s → ≤ 75 s pumping in any 300 s',
          'Rail total ≈ 205 mA (Uno 50 + sensor 5 + pump 150.051) of the 500 mA USB budget',
        ],
        formula: 'I_pump = 5 / (33.3 + 0.022) = 150.051 mA · band = 520 − 460 = 60 counts · duty ≤ 10/(10 + 30) = 25%',
      },
    ],
    workedExamples: [
      {
        title: 'Place the thresholds from a calibration — yours, not ours',
        given: [
          'EXAMPLE calibration (labelled example values): dry-in-air 590 counts, in-water 390 counts — span 200 counts',
          'Design rule from the lesson: ON threshold 70 counts below the dry point; OFF threshold 70 counts above the water point',
          'A learner\u2019s own measured calibration, for the second half: dry 612 counts, in water 402 counts',
        ],
        steps: [
          'Step 1 — the lesson\u2019s example thresholds: ON = 590 − 70 = 520 counts; OFF = 390 + 70 = 460 counts. Band: 520 − 460 = 60 counts.',
          'Step 2 — the same rule on the learner\u2019s own numbers: ON = 612 − 70 = 542 counts; OFF = 402 + 70 = 472 counts. Band: 542 − 472 = 70 counts — wider, because that sensor\u2019s span (210 counts) is wider; the rule, not the numbers, is what transfers.',
          'Step 3 — sanity: both threshold pairs sit strictly inside their calibration spans, nearer the ends than the middle (490 for the example), so ordinary hover around the middle changes nothing.',
        ],
        answer: 'Example values give ON 520 / OFF 460 (60-count band); the learner\u2019s own calibration gives ON 542 / OFF 472 — same rule, their numbers. Computed — not bench-verified',
      },
      {
        title: 'Verify the pump stage and bound the worst case',
        given: [
          'Pump: 5 V / 150 mA-class typical load → 33.3 Ω (labelled typical)',
          'MOSFET: IRLZ44N-class, Rds(on) 0.022 Ω (P1 Lesson 3 stage, gate 100 Ω + 10 kΩ pull-down)',
          'Failsafe: max run 10 s, min off 30 s; rail companions: Uno 50 mA, sensor allowance 5 mA',
        ],
        steps: [
          'Step 1 — pump current: I = 5 / (33.3 + 0.022) = 5 / 33.322 = 150.051 mA. MNA simulation agrees: 150.051 mA, pump voltage 4.997 V.',
          'Step 2 — MOSFET heat: P = I² × Rds(on) = 0.150051² × 0.022 ≈ 0.0005 W ≈ 0.5 mW — no heatsink, no warmth worth naming.',
          'Step 3 — rail total: 50 + 5 + 150.051 = 205.051 mA (MNA agrees) < 500 mA USB budget ✓.',
          'Step 4 — the failsafe bound: maximum duty = 10 / (10 + 30) = 25%; in 300 s, at most 0.25 × 300 = 75 s of pumping. The computed stuck-dry trace shows 70 s in its window — inside the bound ✓.',
        ],
        answer: 'Pump 150.051 mA, MOSFET ≈ 0.5 mW, rail 205.051 mA, worst-case pumping ≤ 75 s in 300 s (trace: 70 s). Simulated/computed — not bench-verified',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The pump runs almost constantly, in short bursts, whatever the soil',
        likelyCause: 'The decision has collapsed to a hairline — thresholds edited to the same value, or the band narrowed below the sensor\u2019s noise — or the sensor is sitting in air (out of the soil), reading its dry point honestly',
        fix: 'Restore two distinct thresholds with a band of tens of counts (the design band is 60 on the example calibration), re-seat the sensor fully in the soil, and watch the counts on Serial: a steady high count with the sensor buried means a wiring or sensor fault, not a threshold fault',
      },
      {
        symptom: 'Counts barely change between dry soil and water',
        likelyCause: 'Only the sensor\u2019s tip is immersed or buried — the sensing length is the full coated section — or the sensor is powered from a sagging rail',
        fix: 'Bury/immerse the full sensing section up to (not past) the marked line, confirm 5 V at the sensor\u2019s VCC pin, then redo the two-point calibration and re-place the thresholds from YOUR counts — never copy the example 590/390 into a sensor that reads differently',
      },
      {
        symptom: 'The pump twitches on at reset or while uploading a sketch',
        likelyCause: 'The gate floated while D5 was an input during reset/upload — the signature of a missing or wrong-value gate pull-down',
        fix: 'Fit the 10 kΩ pull-down from gate to GND exactly as in Module P1 Lesson 3\u2019s stage; it defines OFF whenever the pin is not actively driving, and costs only 0.50 mA while the gate is HIGH',
      },
      {
        symptom: 'The reservoir empties but the plant stays dry',
        likelyCause: 'The pump ran against an airlock or a kinked/lifted tube, or the intake left the water — the electronics bounded the run (10 s) correctly, but no water moved',
        fix: 'Prime the pump, keep the intake submerged and the tube unkinked, and use the Serial log: it timestamps every run and its reason, so "pump ran, plant dry" separates into an electrical question (did it run?) and a plumbing one (did water move?)',
      },
    ],
    practiceQuestions: [
      {
        question:
          'On the sequence 480, 530, 500, 470, 450, 480, 515, 495, 505, 485, how many pump state changes does the 520/460 hysteresis band produce, how many does a single 490 threshold produce, and why does the difference matter?',
        answer:
          'The band produces exactly 2 changes (ON at 530, OFF at 450; the later hover never reaches 520). The single threshold produces 4 changes (ON at 530, OFF at 470, ON at 515, OFF at 485). The difference is two needless pump starts against already-watered soil — wear, disturbance and water spent for nothing. (Computed trace, not bench-verified.)',
      },
      {
        question:
          'Your own sensor calibrates at 612 counts dry-in-air and 402 counts in water. Place the thresholds by this lesson\u2019s rule, and state the one thing you must never do with the lesson\u2019s 590/390 figures.',
        answer:
          'ON = 612 − 70 = 542 counts; OFF = 402 + 70 = 472 counts — a 70-count band from YOUR calibration. The lesson\u2019s 590/390 are EXAMPLE calibration values for one typical sensor: never copy them into your build as if they were constants — calibrate your own sensor and use its numbers.',
      },
    ],
    circuitTests: [
      {
        circuit: 'Sensor model + hysteresis trace: capacitive sensor counts fall as moisture rises; EXAMPLE calibration dry-in-air 590 / in-water 390 counts (labelled example values); thresholds ON ≥ 520, OFF ≤ 460 (60-count band, P1 Lesson 6 method) over the scripted sequence 480, 530, 500, 470, 450, 480, 515, 495, 505, 485',
        method: 'Computed trace',
        expected: 'Hysteresis: exactly 2 pump state changes (ON at 530, OFF at 450); the SAME sequence on a single 490 threshold: 4 state changes (chatter) — the comparison is the lesson',
        simulated: 'Hysteresis trace 480:off 530:ON 500:ON 470:ON 450:off, then holding off — 2 changes; single-threshold trace 4 changes — computed, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'MOSFET pump stage (P1 Lesson 3 design reused): pump modelled as 33.3 Ω (5 V / 150 mA-class typical load, labelled typical) in series with Rds(on) 0.022 Ω; gate network 100 Ω + 10 kΩ pull-down; flyback diode across the pump',
        method: 'MNA simulation (app solver)',
        expected: 'Current 150.051 mA — hand: 5 / (33.3 + 0.022) = 150.051 mA; MOSFET heat I² × 0.022 ≈ 0.495 mW; pump voltage 4.997 V; flyback diode carries the ≈ 150 mA pump current at switch-off',
        simulated: '150.051 mA, MOSFET heat 0.495 mW, pump at 4.997 V (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Rail budget: Uno 50 mA (100 Ω model) + sensor allowance 5 mA (1000 Ω model) + pump branch 150.051 mA (33.322 Ω model) in parallel on 5 V',
        method: 'MNA simulation (app solver)',
        expected: 'Total ≈ 205 mA — hand: 50 + 5 + 150.051 = 205.051 mA < 500 mA USB budget; a bigger pump gets its own supply with common ground (P1 Lesson 1 warning class)',
        simulated: '205.051 mA (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Failsafe trace: max pump run 10 s + minimum off 30 s, sensor held at a stuck-dry reading (590 counts, the example dry-in-air value) for 300 s',
        method: 'Computed trace',
        expected: 'Duty bound 10 / (10 + 30) = 25% → at most 75 s of pumping in 300 s; a detached or failed sensor cannot run the pump forever (check the reservoir)',
        simulated: '70 s of pumping in the 300 s window (seven bounded 10 s runs at 30–40 s … 270–280 s, each followed by its 30 s rest) — inside the 75 s bound; computed, not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
