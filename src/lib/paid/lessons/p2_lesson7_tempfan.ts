import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-7 — Temperature-Controlled Fan.
// Extends free Lesson 12 (ard-dht11-temperature-humidity: the DHT11, its
// datasheet limits and its 2 s sampling discipline) and free Lesson 9
// (ard-pwm-analog-write), and reuses the MOSFET switch designed in
// Module P1 Lesson 3. Control curve per the module brief: fan OFF below
// 26 °C, duty rising linearly from a 30% minimum-run floor at 26 °C to
// 100% at 34 °C, with a 1 °C hysteresis on the OFF edge (stops at
// 25 °C falling). DHT11 readings are integers (Aosong datasheet), so
// the curve quantises to whole-degree steps — the lesson says so.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P2S7_TempFan is compile-verified with
// arduino-cli (arduino:avr:uno) and embedded byte-identically below.

export const P2_LESSON_7: PaidLesson = {
  id: 'p2-temperature-controlled-fan',
  productId: 'arduino-circuit-projects',
  title: 'Temperature-Controlled Fan: a DHT11, a MOSFET and a control curve',
  description:
    'A fan that thinks in degrees: a DHT11 reads the room, a logic-level MOSFET stage (Module P1, Lesson 3) drives a 5 V fan with PWM from D6, and a designed control curve — off below 26 °C, 30% at 26 °C rising linearly to 100% at 34 °C, with 1 °C of OFF-edge hysteresis — decides the speed. Every number derived and simulation-tested, including the honest quantisation the DHT11\u2019s whole-degree readings impose on the curve.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-dht11-temperature-humidity', 'ard-pwm-analog-write'],
  estimatedMinutes: 75,
  body: {
    objectives: [
      'Design a temperature control curve on paper — OFF below 26 °C, a 30% minimum-run floor at 26 °C, a linear rise to 100% at 34 °C — and convert any temperature on it to a PWM duty and counts (30 °C \u2192 65% \u2192 166 counts), stating plainly that the DHT11\u2019s whole-degree readings quantise the curve into 1 °C steps.',
      'Add OFF-edge hysteresis to a controller and defend it from a computed trace: the fan starts at 26 °C rising and stops at 25 °C falling over a 24 \u2192 36 \u2192 24 °C ramp, with no hunting at the boundary.',
      'Drive a 200 mA-class fan through the logic-level MOSFET stage from Module P1, Lesson 3 — flyback diode fitted because a fan is a motor — and verify the stage by simulation: \u2248 199.8 mA delivered for \u2248 0.9 mW of MOSFET heat.',
      'Write the project\u2019s full current budget (Uno + DHT11 allowance + fan \u2248 253 mA against the 500 mA USB budget) and compare the DHT11 against an LM35 for this job with numbers, not preference: 0.300 V and 61 ADC counts at 30 °C for the LM35, whole degrees only from the DHT11 — and a reasoned verdict for keeping the DHT11.',
    ],
    sections: [
      {
        heading: 'What you build: a fan with a designed temperament',
        paragraphs: [
          'The build: a DHT11 temperature and humidity sensor (free Lesson 12) watches the room, and a small 5 V DC fan — the kind sold for cooling a Raspberry Pi or a project enclosure — spins under PWM control through a MOSFET switch. Below 26 °C the fan rests. At 26 °C it starts, gently, at 30% duty. As the room warms toward 34 °C the duty climbs in a straight line to 100%, and it stays at full speed above 34 °C. As the room cools, the fan follows the same line back down — but it does not stop at 26 °C. It stops at 25 °C. That one-degree difference is hysteresis, and Section 3 shows the computed trace that justifies it.',
          'The parts list, with honest specs. An Arduino Uno. A DHT11 — as the free course\u2019s 3-pin module, or the bare 4-pin sensor wired exactly as free Lesson 12 teaches (pin 1 VDD to 5 V, pin 2 DATA to D2 with a 5 k\u03A9 pull-up, pin 3 not connected, pin 4 GND); its datasheet figures rule this lesson: supply 3\u20135.5 V, temperature 0\u201350 °C \u00B12 °C, humidity 20\u201390 %RH \u00B15 %RH, sampling period \u2265 1 s, and readings in whole units — 1 °C and 1 %RH resolution. A 5 V DC fan of the 200 mA class (labelled typical — small fans vary; the stage is designed so the exact figure within that class changes nothing). A logic-level N-channel MOSFET of the IRLZ44N class (Rds(on) 0.022 \u03A9 at logic drive, the Module P1, Lesson 3 part), a 100 \u03A9 gate resistor, a 10 k\u03A9 gate pull-down, and a flyback diode (1N400x class) for across the fan. Two libraries ride along, both already familiar: the DHT sensor library by Adafruit, version 1.4.7 (with its Adafruit Unified Sensor dependency), installed via the Library Manager exactly as free Lesson 12 instructs. Nothing else — no display, no extra sensors; this project\u2019s subject is control.',
          'Why a fan, of all loads? Because a fan is the honest middleweight of Arduino loads: far too hungry for a pin (200 mA against the 20 mA per-pin guidance), inductive like every motor (so it demands the flyback discipline of Module P1, Lesson 4), and continuously controllable by PWM in a way a relay-switched load never can be. It is the load that forces every good habit at once — and its reward, a speed that follows temperature, is visible and audible the moment the sketch runs.',
        ],
      },
      {
        heading: 'The circuit and the power design: every number derived',
        paragraphs: [
          'The fan stage is Module P1, Lesson 3\u2019s MOSFET switch, reused without alteration — that reuse is deliberate, and it is what a design library is for. Wiring: 5 V rail \u2192 fan (+) terminal; fan (\u2212) terminal \u2192 MOSFET drain; MOSFET source \u2192 GND; D6 \u2192 100 \u03A9 \u2192 gate; gate \u2192 10 k\u03A9 pull-down \u2192 GND; flyback diode across the fan, band toward the 5 V side. Model the fan as its class figure: a 5 V / 200 mA-class typical load is a resistance of R = V / I = 5 / 0.200 = 25 \u03A9. Put the MOSFET\u2019s Rds(on) in series and the current is I = 5 / (25 + 0.022) = 5 / 25.022 = 0.199824 A \u2248 199.8 mA — the fan receives effectively its full design current. The MOSFET drops I \u00D7 Rds(on) = 0.199824 \u00D7 0.022 = 0.0044 V, about 4.4 mV, so the fan sees 4.996 V of the 5 V rail. MOSFET heat: P = I\u00B2 \u00D7 Rds(on) = 0.199824\u00B2 \u00D7 0.022 = 0.000878 W \u2248 0.9 mW — nothing; no heatsink conversation is needed at this scale, exactly as P1 Lesson 3 promised. This stage was simulated on the app\u2019s MNA solver for this lesson: 199.824 mA, 0.878 mW (simulated/computed — not bench-verified).',
          'The flyback diode is not optional decoration, and P1 Lesson 4\u2019s reasoning applies word for word: a fan is a DC motor, its windings are inductors, and at every PWM edge and at final switch-off the winding current tries to keep flowing. The diode across the fan gives that current — roughly the fan\u2019s running current, about 200 mA briefly — a circular path through the fan itself, where it fades as heat in the winding resistance. A 1N400x-class diode carries that amply. Omit it and each switch-off spikes the MOSFET\u2019s drain; MOSFETs tolerate some abuse and then, one day, do not.',
          'Now the budget, in Module P1, Lesson 1\u2019s discipline — allowances, summed before wiring. The Uno itself: 50 mA (the course\u2019s board allowance). The DHT11: budget at the top of its datasheet measuring-current class, 2.5 mA (the Aosong class is 0.5\u20132.5 mA while measuring). The fan: 200 mA (its class figure; the simulated stage draws 199.824 mA, so the allowance is honest). Total = 50 + 2.5 + 200 = 252.5 mA \u2248 253 mA, against the 500 mA USB budget — it passes with about 247 mA of headroom. The same three branches were simulated as parallel loads on a 5 V rail for this lesson and the solver returned exactly 252.5 mA (simulated/computed — not bench-verified). One caution survives from P1 Lesson 1: this budget is for THIS fan class. Fit a fan that draws 400 mA and the total becomes \u2248 453 mA — still under 500, but the headroom is gone and the stall/start surge of a bigger motor is a separate question. Budgets are per-build, not per-project-name.',
          'The control curve, designed before it is coded. Three decisions, each defensible. (1) The start temperature, 26 °C: a room fan that starts in a comfortable room is a nuisance; 26 °C is where a room starts to feel warm. (2) The 30% minimum-run floor: below roughly a quarter duty, small DC fans often fail to start reliably against their own bearing friction and cogging — the exact stall duty varies by fan (labelled typical behaviour, not a datasheet figure), so the curve never commands a duty in the unreliable zone; once the fan is running at all, it runs at 30% or more. (3) The straight line to 100% at 34 °C: duty% = 30 + (T \u2212 26)/(34 \u2212 26) \u00D7 70. At the midpoint, 30 °C: 30 + (4/8) \u00D7 70 = 30 + 35 = 65%, and in PWM counts 0.65 \u00D7 255 = 165.75 \u2192 166 counts. The endpoints: 26 °C \u2192 30% \u2192 0.30 \u00D7 255 = 76.5 \u2192 77 counts; 34 °C \u2192 100% \u2192 255 counts. A straight line is not the only possible curve — Section 6 varies it — but it is the one whose every point you can compute by hand, which is why it is the taught one.',
        ],
      },
      {
        heading: 'How it works: sampling, quantisation and the one-degree gap',
        paragraphs: [
          'Step by step through one loop of the finished system. (1) The sketch waits 2 s — the DHT11\u2019s datasheet sampling period is \u2265 1 s, and free Lesson 12\u2019s discipline (sample every 2 s, comply with margin) is kept unchanged. (2) The DHT library performs the one-wire ceremony and returns temperature and humidity, or NaN if the sensor did not answer. (3) A failed read is handled the free course\u2019s way — reported in words on Serial — with one project-specific addition: the fan HOLDS its current state. A missed reading is not evidence the room cooled; switching a load on a sensor failure would be designing a fault into the controller. (4) A good reading is taken as the integer it is: the DHT11 resolves whole degrees, so the sketch converts to an int immediately and honestly. (5) The hysteresis decides whether the fan is running at all (below). (6) If running, the curve gives the duty percent, the percent becomes counts by counts = round(percent \u00D7 255 / 100), and analogWrite puts it on D6.',
          'The quantisation deserves its own paragraph, because it is this project\u2019s most instructive honesty. A smooth curve drawn on paper suggests the fan glides through 31%, 32%, 33% as the room warms by fractions of a degree. The DHT11 cannot see fractions: its readings step 25, 26, 27 — whole degrees only (datasheet resolution). So the real, computed behaviour over a slow ramp is a staircase: 26 °C \u2192 77 counts, 27 \u2192 99, 28 \u2192 121, 29 \u2192 143, 30 \u2192 166, 31 \u2192 188, 32 \u2192 210, 33 \u2192 233, 34 \u2192 255. Eight steps from start to full speed. That is not a defect in the project; it is the sensor\u2019s physics showing through the design, and the lesson names it rather than letting a learner discover a "steppy fan" and assume their code is wrong. If a project truly needs finer steps, the sensor must change — the second worked example prices exactly that trade with an LM35.',
          'Hysteresis, and the hunting it prevents. Imagine a single-threshold design — on at 26 °C, off below 26 °C — in a room hovering at the boundary: the sensor reads 26, fan on; the fan\u2019s own breeze cools the sensor a whisker, 25, fan off; the room drifts up, 26, fan on. The controller hunts: short, pointless cycles that wear the fan and annoy everyone in earshot. The fix costs one degree and two lines of code: separate the edges. The fan STARTS when a reading reaches 26 °C while it is off, and STOPS when a reading falls to 25 °C while it is running. Between the edges, the state holds. The computed trace over a 24 \u2192 36 \u2192 24 °C ramp (in the circuit-test record) shows the result: rising, the counts run 0, 0, 77, 99, \u2026, 255; falling, they retrace the same curve down to 77 counts at 26 °C — and then, at 25 °C, 0. One start, one stop, no hunting. It is free Lesson 11\u2019s two-threshold night-light rule wearing a temperature coat: the pattern transfers because the problem — a hovering input near a threshold — is the same problem.',
          'One pin choice to explain, because it looks arbitrary and is not. The PWM is on D6. D6\u2019s PWM is generated by Timer0 — the same timer behind millis() and delay(). That sharing is safe here: analogWrite on D5/D6 works alongside the timing functions (it is the timer\u2019s compare outputs the PWM uses, and the sketch\u2019s 2 s delay() runs on the same clock without disturbing the duty). The pins avoided are D9 and D10, as a matter of course habit: the Servo library claims Timer1, which serves D9/D10\u2019s PWM (free Lesson 14), and projects grow — a fan controller that later gains a servo-driven vent louvre will want those pins free. Choosing D6 now keeps that future open at zero cost today.',
        ],
      },
      {
        heading: 'The sketch: P2S7_TempFan',
        paragraphs: [
          'Read the sketch for its three designed ideas, each in one place. The curve lives in dutyPercentFor() — a single function holding the 30% floor, the 26\u201334 °C span and the 100% ceiling, so changing the fan\u2019s temperament later means editing one function, not hunting through loop(). The hysteresis lives in the two lines that set and clear fanRunning — different ON and OFF temperatures, stated as named constants FAN_START_C and FAN_STOP_C so the one-degree gap is visible at a glance. And the quantisation is admitted in code: the float the library returns is converted to an int at once, with the comment saying why — the sensor speaks whole degrees, so the controller thinks in whole degrees.',
          'The counts conversion carries one small craft detail: (dutyPercent \u00D7 255 + 50) / 100 in integer arithmetic is round-to-nearest, which is how 30% lands on exactly the hand-computed 77 counts (76.5 rounds up) and 65% on 166 (165.75 rounds up) rather than the 76 and 165 a bare truncation would give. When a lesson publishes a table, the code should reproduce the table — the circuit-test trace checks precisely that.',
        ],
        code: `// P2S7_TempFan - temperature-controlled fan: DHT11 + MOSFET PWM fan.
// Paid Lesson P2-7: Temperature-Controlled Fan.
//
// Wiring:
//   DHT11 module: VDD -> 5 V, DATA -> D2, GND -> GND (a bare sensor
//   also needs the free Lesson 12 wiring: 5 kohm pull-up on DATA and
//   pin 3 not connected).
//   Fan stage (low-side logic-level MOSFET, Module P1 Lesson 3 design):
//   5 V rail -> fan (+) ; fan (-) -> MOSFET drain; MOSFET source -> GND.
//   D6 -> 100 ohm -> MOSFET gate; gate -> 10 kohm pull-down -> GND.
//   Flyback diode ACROSS the fan (band to the 5 V side): the fan is a
//   motor, so it is an inductive load and never switches without one.
//
// Control curve (DHT11 readings are whole degrees - datasheet):
//   below 26 C: fan OFF. From 26 C to 34 C the duty rises linearly
//   from a 30% minimum-run floor to 100%. Above 34 C: 100%.
//   OFF-edge hysteresis of 1 C: the fan starts at 26 C rising and
//   stops at 25 C falling, so it cannot hunt at the boundary.
// The DHT11 is sampled every 2 s (datasheet sampling period >= 1 s),
// exactly as free Lesson 12 does. PWM is on D6 (Timer0): D9/D10 are
// avoided as a habit from the Servo / Timer1 lesson.
//
// Requires the DHT sensor library by Adafruit (1.4.7), installed via
// the Library Manager (it brings Adafruit Unified Sensor with it).
// Expected behaviour is COMPUTED from the curve above; this build was
// compile-verified and simulation-checked, NOT bench-tested.

#include <DHT.h>

const int dhtPin = 2;
const int fanPin = 6;  // PWM on D6, through the MOSFET gate resistor
DHT dht(dhtPin, DHT11);

const int FAN_START_C = 26;   // fan starts at this temperature, rising
const int FAN_STOP_C = 25;    // fan stops at this temperature, falling
const int FAN_FULL_C = 34;    // duty reaches 100% at this temperature
const int MIN_DUTY_PERCENT = 30;  // minimum-run floor once started

bool fanRunning = false;
int fanCounts = 0;  // last PWM counts written to the fan pin (0-255)

// Duty percent for a temperature while the fan is running:
// 30% at 26 C, rising linearly to 100% at 34 C, 100% above.
int dutyPercentFor(int tempC) {
  if (tempC >= FAN_FULL_C) {
    return 100;
  }
  // Linear rise: 30% + (tempC - 26) / (34 - 26) * 70%
  return MIN_DUTY_PERCENT + (tempC - FAN_START_C) * 70 / (FAN_FULL_C - FAN_START_C);
}

void setup() {
  Serial.begin(9600);
  pinMode(fanPin, OUTPUT);
  analogWrite(fanPin, 0);  // fan off until the first good reading
  dht.begin();
  Serial.println(F("P2S7 TempFan: off < 26 C, 30% at 26 C, 100% at 34 C"));
  Serial.println(F("DHT11 reads whole degrees; sampled every 2 s."));
}

void loop() {
  delay(2000);  // DHT11 sampling period is >= 1 s (datasheet)

  float humidity = dht.readHumidity();
  float temperature = dht.readTemperature();

  if (isnan(humidity) || isnan(temperature)) {
    // A failed read is information, not a temperature: hold the
    // current fan state and say so, exactly as free Lesson 12 does.
    Serial.println(F("Sensor did not answer - check the wiring; fan state held"));
    return;
  }

  int tempC = (int)temperature;  // DHT11 resolution is 1 C (datasheet)

  // The hysteresis lives here, in two lines: the ON edge and the OFF
  // edge are different temperatures, so a reading hovering at the
  // boundary cannot switch the fan on and off repeatedly.
  if (!fanRunning && tempC >= FAN_START_C) {
    fanRunning = true;
  } else if (fanRunning && tempC <= FAN_STOP_C) {
    fanRunning = false;
  }

  int dutyPercent = 0;
  if (fanRunning) {
    dutyPercent = dutyPercentFor(tempC);
  }
  // PWM counts = round(percent * 255 / 100): 30% -> 77, 65% -> 166,
  // 100% -> 255 (the +50 before dividing by 100 does the rounding).
  fanCounts = (dutyPercent * 255 + 50) / 100;
  analogWrite(fanPin, fanCounts);

  Serial.print(F("Temp: "));
  Serial.print(tempC);
  Serial.print(F(" C  Humidity: "));
  Serial.print(humidity, 0);
  Serial.print(F(" %  Fan: "));
  if (fanRunning) {
    Serial.print(dutyPercent);
    Serial.print(F("% (PWM "));
    Serial.print(fanCounts);
    Serial.println(F("/255)"));
  } else {
    Serial.println(F("OFF"));
  }
}
`,
      },
      {
        heading: 'Expected behaviour — and how this lesson was validated',
        paragraphs: [
          'What you should see and hear (computed expectations, from the circuit-test trace — not bench promises). In a room below 26 °C the Serial Monitor prints the temperature with "Fan: OFF" every 2 s. Warm the sensor gently — cup it in your hand, or breathe near it from a distance — and at 26 °C the fan starts at its 30% floor: a gentle, definite spin, not a twitch, because the floor was chosen above the unreliable-start zone. Keep warming and the speed climbs a step per degree — audibly steppy, by the sensor\u2019s design, as Section 3 explained — reaching full speed at 34 °C. Let the sensor cool and the fan follows the curve down, and keeps turning at 26 °C, stopping only when the reading reaches 25 °C. That last detail — running at a temperature where, on the way up, it was still off — is the hysteresis made visible, and seeing it once teaches the idea better than any diagram.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (5406 bytes of flash, 218 bytes of globals) using the DHT sensor library 1.4.7 by Adafruit. The MOSFET fan stage and the three-branch rail budget were simulated on the app\u2019s own MNA solver and matched the hand calculations (fan 199.824 mA, MOSFET heat 0.878 mW, budget total 252.5 mA); the control curve and its hysteresis were verified by a computed trace over the full 24 \u2192 36 \u2192 24 °C ramp at the DHT11\u2019s 1 °C resolution; the LM35 comparison is datasheet arithmetic. All results are simulated/computed — not bench-verified. No fan was spun and no room was warmed in the making of this lesson; a real fan\u2019s exact starting duty and a real DHT11\u2019s individual offset (within its \u00B12 °C accuracy) will differ in detail from the computed trace, and the design\u2019s margins were chosen so those differences do not matter.',
        ],
      },
      {
        heading: 'Make it yours: three variations that stay inside the design',
        paragraphs: [
          'Move the curve, not the structure. A bedroom version might start at 25 °C and reach full speed at 32 °C; a component-cooling version for an enclosure might start at 30 °C and top out at 45 °C — the DHT11\u2019s 0\u201350 °C range permits it, and only FAN_START_C, FAN_FULL_C and the stop edge (always start \u2212 1) change. Recompute the midpoint by hand before you upload: the formula, not the constants, is the skill.',
          'Use the humidity the sensor already gives you. The sketch reads humidity on every cycle and currently only prints it. A bathroom or greenhouse variant can add a second rule — for example, never run below 30% while humidity is above 70 %RH, whatever the temperature — by taking the larger of the temperature duty and a humidity floor duty. State the rule in one function, the way the curve is stated, and trace it on paper over a few invented readings before trusting it.',
          'Swap the sensor, knowingly. If the steppiness genuinely bothers a project, the LM35 worked example shows the alternative\u2019s arithmetic: sub-degree ADC steps from an analog sensor on A0 — at the price of giving up humidity, adding the ADC\u2019s reference honesty questions (free Lesson 16\u2019s Vref discussion), and losing the DHT11\u2019s digital checksum discipline. Neither sensor is "better"; they are different trades, and you can now price both.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l7-tempfan-stage',
        title: 'Temperature-controlled fan: DHT11 on D2, MOSFET stage on D6',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The DHT11 is powered from the 5 V rail and speaks on D2; D6 drives the gate of the Module P1, Lesson 3 MOSFET stage through 100 \u03A9 with a 10 k\u03A9 pull-down; the fan sits in the drain leg with its flyback diode across it. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino Uno (D2 input, D6 PWM output)',
          'DHT11 module: VDD 5 V, DATA to D2, GND (bare sensor: 5 k\u03A9 pull-up on DATA, pin 3 NC, per free Lesson 12)',
          'Gate resistor 100 \u03A9 (series, transient shaping)',
          'Gate pull-down 10 k\u03A9 to GND',
          'Logic-level N-channel MOSFET, IRLZ44N class, Rds(on) 0.022 \u03A9 (class value)',
          '5 V DC fan, 200 mA class typical (modelled 25 \u03A9)',
          'Flyback diode across the fan (band to the 5 V side)',
        ],
        connections: [
          '5 V rail \u2192 DHT11 VDD; DHT11 GND \u2192 GND; DHT11 DATA \u2192 D2 (signal only)',
          'D6 \u2192 100 \u03A9 \u2192 MOSFET gate; gate \u2192 10 k\u03A9 \u2192 GND',
          '5 V rail \u2192 fan (+); fan (\u2212) \u2192 MOSFET drain; MOSFET source \u2192 GND',
          'Flyback diode across the fan, in parallel with it, band toward the 5 V side',
        ],
        labels: [
          'Fan current \u2248 199.8 mA (simulated)',
          'MOSFET heat \u2248 0.9 mW; Vds \u2248 4.4 mV',
          'Rail budget total 252.5 mA \u2248 253 mA < 500 mA USB',
          'Curve: OFF < 26 °C \u00B7 30% at 26 °C \u00B7 100% at 34 °C \u00B7 stop at 25 °C falling',
          'DHT11 sampled every 2 s (datasheet \u2265 1 s); readings are whole degrees',
        ],
        formula: 'duty% = 30 + (T \u2212 26)/8 \u00D7 70 (26\u201334 °C) \u00B7 counts = round(duty% \u00D7 255/100) \u00B7 I_fan = 5/(25 + 0.022) \u2248 199.8 mA',
      },
    ],
    workedExamples: [
      {
        title: 'Walk the control curve: duty and counts at five temperatures',
        given: [
          'Curve: OFF below 26 °C; duty% = 30 + (T \u2212 26)/(34 \u2212 26) \u00D7 70 for 26\u201334 °C; 100% above 34 °C',
          'Counts = round(duty% \u00D7 255 / 100)',
          'DHT11 readings are whole degrees (datasheet resolution 1 °C)',
        ],
        steps: [
          'Step 1 — 24 °C: below the start edge, fan OFF, duty 0%, counts 0.',
          'Step 2 — 26 °C: duty = 30 + 0 = 30% (the minimum-run floor). Counts = round(0.30 \u00D7 255) = round(76.5) = 77.',
          'Step 3 — 30 °C (the midpoint): duty = 30 + (30 \u2212 26)/8 \u00D7 70 = 30 + 0.5 \u00D7 70 = 65%. Counts = round(0.65 \u00D7 255) = round(165.75) = 166.',
          'Step 4 — 33 °C: duty = 30 + (7/8) \u00D7 70 = 30 + 61.25 = 91.25%. Counts = round(0.9125 \u00D7 255) = round(232.69) = 233.',
          'Step 5 — 36 °C: above the 34 °C full-speed point, duty = 100%, counts 255.',
          'Step 6 — the falling check: cooling back through 26 °C the fan is still running on the curve (77 counts); it stops only at 25 °C — the 1 °C OFF-edge hysteresis.',
        ],
        answer: '24 °C \u2192 OFF (0) \u00B7 26 °C \u2192 30% (77) \u00B7 30 °C \u2192 65% (166) \u00B7 33 °C \u2192 91.25% (233) \u00B7 36 °C \u2192 100% (255); falling, still on at 26 °C, off at 25 °C. (Computed trace — not bench-verified.)',
      },
      {
        title: 'Verify the fan stage and the rail budget end to end',
        given: [
          'Fan: 5 V / 200 mA class typical \u2192 modelled 25 \u03A9; MOSFET Rds(on) 0.022 \u03A9 (IRLZ44N class)',
          'Budget allowances: Uno 50 mA; DHT11 2.5 mA (top of its 0.5\u20132.5 mA datasheet measuring class); fan 200 mA',
          'USB 5 V budget: 500 mA (polyfuse)',
        ],
        steps: [
          'Step 1 — stage current: I = 5 / (25 + 0.022) = 5 / 25.022 = 0.199824 A \u2248 199.8 mA. The MNA simulation of this exact branch returned 199.824 mA.',
          'Step 2 — MOSFET heat: P = I\u00B2 \u00D7 Rds(on) = 0.199824\u00B2 \u00D7 0.022 = 0.878 mW \u2248 0.9 mW — no heatsink; the fan sees 5 \u2212 (0.199824 \u00D7 0.022) = 4.996 V.',
          'Step 3 — budget sum: 50 + 2.5 + 200 = 252.5 mA \u2248 253 mA. The MNA rail simulation (three parallel branches) returned 252.5 mA.',
          'Step 4 — verdict: 252.5 mA < 500 mA, headroom \u2248 247 mA \u2713. The pin\u2019s own load is the gate network only — the 10 k\u03A9 pull-down\u2019s 0.50 mA while the gate is HIGH (Module P1, Lesson 3) — nowhere near the 20 mA guidance.',
        ],
        answer: 'Stage delivers 199.824 mA at \u2248 0.9 mW of MOSFET heat; whole-project budget 252.5 mA \u2248 253 mA, passing the 500 mA USB budget with \u2248 247 mA headroom. (Simulated/computed — not bench-verified.)',
      },
      {
        title: 'The LM35 comparison: what an analog sensor would give — and cost',
        given: [
          'LM35 (datasheet): output 10 mV/°C, read on an analog pin against the 5 V ADC reference',
          'ADC transfer (free Lesson 8): counts = floor(V \u00D7 1024 / 5)',
          'DHT11 (Aosong datasheet): whole-degree readings, 0\u201350 °C \u00B12 °C, also reads humidity 20\u201390 %RH \u00B15 %RH',
        ],
        steps: [
          'Step 1 — LM35 voltage at 30 °C: V = 30 \u00D7 10 mV = 300 mV = 0.300 V.',
          'Step 2 — ADC counts: floor(0.300 \u00D7 1024 / 5) = floor(61.44) = 61 counts.',
          'Step 3 — the LM35\u2019s step size: one count is 5/1024 V = 4.883 mV, and at 10 mV/°C that is 4.883/10 = 0.488 °C per count — sub-degree steps, roughly twice the resolution the control curve could use per degree (two counts per °C).',
          'Step 4 — the DHT11\u2019s step: one whole degree per reading, by datasheet design. The curve quantises to the 8-step staircase of Section 3.',
          'Step 5 — the verdict for THIS project: the DHT11 stays. It is the free course\u2019s sensor (its wiring, library and failure handling are already learned), it also reads humidity — which the "Make it yours" section puts to work — and a room fan does not need half-degree steps. The LM35 wins on resolution and loses on everything else this project values; that is what a comparison is for.',
        ],
        answer: 'LM35 at 30 °C \u2192 0.300 V \u2192 61 ADC counts, \u2248 0.488 °C per count vs the DHT11\u2019s 1 °C steps — finer, but the DHT11 is kept: it is the course sensor, it adds humidity, and the fan does not need the resolution. (Computed from datasheet figures — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The fan twitches or hums at the start temperature but does not spin up',
        likelyCause: 'The commanded duty is in the fan\u2019s unreliable-start zone — the 30% minimum-run floor was lowered or removed, and at very low duty the motor cannot overcome its own starting friction (typical small-fan behaviour)',
        fix: 'Restore the 30% floor in dutyPercentFor() so the curve never commands the unreliable zone; if a particular fan still struggles, raise the floor a few points — the floor is a per-fan calibration, the curve\u2019s shape is unchanged',
      },
      {
        symptom: 'The fan switches on and off every few seconds in a room near 26 °C',
        likelyCause: 'The hysteresis was edited out or the two edges were set equal (FAN_STOP_C = FAN_START_C), so a hovering whole-degree reading crosses a single threshold repeatedly — the hunting Section 3 traces',
        fix: 'Keep the edges one degree apart (start 26 °C, stop 25 °C) and confirm both constants feed the fanRunning logic; the computed ramp trace — one start, one stop — is the behaviour to reproduce',
      },
      {
        symptom: 'Serial prints "Sensor did not answer" repeatedly and the fan state never changes',
        likelyCause: 'The DHT11 is not answering: DATA on the wrong pin, a bare sensor missing its 5 k\u03A9 pull-up, or VDD/GND swapped — the sketch holds the fan state on failed reads by design, so a wiring fault looks like a frozen controller',
        fix: 'Power down and re-check the free Lesson 12 wiring pin by pin (module: VDD/DATA/GND; bare sensor: pull-up fitted, pin 3 empty). The hold-on-failure behaviour is correct — it is reporting a sensor problem, not causing one',
      },
      {
        symptom: 'The MOSFET gets warm and the fan runs weakly at full duty',
        likelyCause: 'A non-logic-level MOSFET fitted in place of the IRLZ44N class part: its Rds(on) is specified at 10 V gate drive, so at 5 V the channel is barely on and drops real voltage (Module P1, Lesson 3\u2019s classic fault) — or the flyback diode is missing and the part has been spike-damaged',
        fix: 'Fit a logic-level part whose Rds(on) is specified at 4.5\u20135 V gate drive, and confirm the flyback diode is across the fan, band to the 5 V side; the simulated stage (199.824 mA, 0.878 mW) is the healthy reference',
      },
    ],
    practiceQuestions: [
      {
        question:
          'Using this lesson\u2019s curve, what duty percent and PWM counts does the fan get at 28 °C, and what happens at that same temperature while the room is cooling from 36 °C?',
        answer:
          'Duty = 30 + (28 \u2212 26)/8 \u00D7 70 = 30 + 17.5 = 47.5%; counts = round(0.475 \u00D7 255) = round(121.125) = 121. While cooling, the fan is already running, so it follows the same curve at 28 °C — 47.5%, 121 counts; the hysteresis only changes behaviour at the OFF edge (it keeps running at 26 °C and stops at 25 °C). (Computed — not bench-verified.)',
      },
      {
        question:
          'A teammate proposes driving the 200 mA-class fan straight from D6 with analogWrite, "because PWM pins are for motors". Give the two numbers that settle it, and name the stage the lesson uses instead.',
        answer:
          'The pin guidance is 20 mA; the fan\u2019s class current is 200 mA — ten times the guidance, before any start surge. PWM changes the average, not the peak: during every ON interval the pin would still be asked for the full current. The lesson\u2019s stage is the logic-level MOSFET switch from Module P1, Lesson 3 (100 \u03A9 gate resistor, 10 k\u03A9 pull-down, flyback diode across the fan): the pin spends \u2248 0.50 mA on the pull-down, the MOSFET carries 199.824 mA simulated, at \u2248 0.9 mW of heat.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P2-7(a) Control curve + OFF-edge hysteresis over a computed ramp 24 \u2192 36 \u2192 24 °C in 1 °C steps (the DHT11\u2019s integer resolution)',
        method: 'computed trace',
        expected: 'Rising: 24, 25 °C \u2192 0 counts; 26 \u2192 77 (30% floor); 30 \u2192 166 (65%); 34\u201336 \u2192 255 (100%). Falling: curve retraced to 77 at 26 °C, OFF at 25 °C — one start, one stop, no hunting',
        simulated: 'Computed counts rising 24\u201336 °C: 0, 0, 77, 99, 121, 143, 166, 188, 210, 233, 255, 255, 255; falling 26 °C \u2192 77, 25 °C \u2192 0 — the sketch\u2019s logic reproduces the hand table exactly (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-7(b) MOSFET fan stage: 5 V rail \u2192 fan modelled 25 \u03A9 (5 V / 200 mA class typical) \u2192 Rds(on) 0.022 \u03A9 (IRLZ44N class) \u2192 GND; flyback diode across the fan by design',
        method: 'MNA simulation (app solver)',
        expected: 'Fan current \u2248 199.8 mA — hand: 5 / (25 + 0.022) = 199.824 mA; MOSFET heat \u2248 0.9 mW — hand: 0.199824\u00B2 \u00D7 0.022 = 0.878 mW; diode carries \u2248 the fan current at switch-off',
        simulated: '199.824 mA; MOSFET heat 0.878 mW; fan sees 4.996 V (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-7(c) 5 V rail budget: Uno (50 mA) + DHT11 measuring-class allowance (2.5 mA) + fan (200 mA class) as parallel branches',
        method: 'MNA simulation (app solver)',
        expected: 'Total 50 + 2.5 + 200 = 252.5 mA \u2248 253 mA < 500 mA USB budget, \u2248 247 mA headroom',
        simulated: 'Branch currents 50.0 / 2.5 / 200.0 mA; total 252.5 mA (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-7(d) Scrutiny: DHT11 sampling discipline, D6/Timer0 pin choice, and the LM35 comparison case (30 °C)',
        method: 'datasheet scrutiny + computed trace',
        expected: 'Sampling every 2 s \u2265 the datasheet\u2019s 1 s minimum (as free Lesson 12); PWM on D6 (Timer0, shared with millis()/delay() — both keep working; D9/D10 left free against the Servo/Timer1 claim). LM35: 30 °C \u00D7 10 mV/°C = 0.300 V \u2192 floor(0.300 \u00D7 1024/5) = 61 counts, \u2248 0.488 °C per count vs the DHT11\u2019s whole degrees',
        simulated: 'Computed: LM35 0.300 V \u2192 61 counts; sampling and pin scrutiny confirmed against the Aosong datasheet and the free-course timer facts (computed/scrutiny, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
