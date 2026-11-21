import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-8 — Capstone: Room Automation Controller.
// The module capstone: four free-course subsystems in one designed
// system — PIR (free Lesson 13), LDR divider (free Lesson 11), relay
// module (free Lesson 14 + Module P1 Lesson 5), I2C LCD (free Lesson
// 16) — with a full current budget in both relay states in Module P1
// Lesson 1's discipline. The relay switches a 12 V DC LED lamp ONLY;
// the course's mains position is restated IN FULL in its own section,
// using Module P1 Lesson 5's wording as the model. The capstone's
// certificate-eligible status is stated per PAID-COURSE-PLAN.md
// §1.5/§1.6, honestly: the certificate is not an accredited
// qualification, and the issuing machinery is a later phase.
// Relay numbers are the verified ones: opto input 3.850 mA, coil
// 68.571 mA at 4.8 V, pull-in 3.75 V. LDR counts are free Lesson 11's
// model points: 935 / 743 / 409 / 146 / 10.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P2S8_RoomAutomation is compile-verified
// with arduino-cli (arduino:avr:uno) and embedded byte-identically.

export const P2_LESSON_8: PaidLesson = {
  id: 'p2-capstone-room-automation',
  productId: 'arduino-circuit-projects',
  title: 'Capstone: Room Automation Controller',
  description:
    'The Module P2 capstone and the paid course\u2019s certificate project: a PIR, an LDR divider, a relay module and an I2C LCD composed into one room automation controller — lamp on when it is dark and someone is there, held 30 s after the last motion — with a full current budget in both relay states (76.200 mA off, 144.771 mA on), the relay switching a 12 V DC LED lamp only, and the course\u2019s mains position restated in full.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-hcsr04-pir-sensing', 'ard-ldr-night-light', 'ard-servo-buzzer-relay', 'ard-digital-voltmeter-lcd'],
  estimatedMinutes: 120,
  body: {
    objectives: [
      'Compose four free-course subsystems — PIR motion sensing, an LDR light divider, an opto-isolated relay module and an I2C LCD — into one system with a single stated automation rule (lamp ON when dark enough AND motion within the last 30 s), and trace that rule over a scripted evening using free Lesson 11\u2019s LDR counts (935 / 409 / 146), including the lamp switching off exactly 30 s after the last motion.',
      'Write and simulation-verify a full-system current budget in both relay states — 76.200 mA with the relay off, 144.771 mA with it on, against the 500 mA USB budget — deriving every row, including the LDR divider\u2019s exact 0.200 mA at its 2.000 V model point.',
      'Verify the switched load against the relay\u2019s DC contact rating with computed margins (a 12 V DC LED lamp, 500 mA class: 20\u00D7 current margin, 40\u00D7 switching-power margin) and state the course\u2019s mains position in full, without exception.',
      'State this project\u2019s place in the paid course honestly: it is the certificate-eligible capstone (plan \u00A71.5/\u00A71.6) — completing it, with all 22 paid lessons and a mock-test pass, is the certificate path — while the certificate itself is not an accredited qualification and its issuing machinery is a later phase that does not exist yet.',
    ],
    sections: [
      {
        heading: 'What you build: four lessons walk into one room',
        paragraphs: [
          'Every earlier project in this module exercised one or two ideas. The capstone\u2019s job is composition: a room automation controller that turns a lamp on when the room is dark and someone is in it, keeps it on while they move about, and turns it off 30 s after the last motion — the behaviour of every corridor and porch light you have ever walked under, built from parts you already understand individually. A PIR motion sensor (free Lesson 13) answers "is someone moving?". An LDR divider (free Lesson 11) answers "is it dark?". A relay module (free Lesson 14\u2019s stage, packaged — and opened up in Module P1, Lesson 5) does the switching. An I2C LCD (free Lesson 16) answers the third question every real system owes its user: "what are you doing, and why?" — its status line names the lamp state and the reason, at every moment.',
          'The parts list, with honest specs. An Arduino Uno. A PIR module: supply 5\u201312 V (onboard 3.3 V regulator), OUT swinging 0 V to 3.3 V — which reads HIGH on the Uno with 0.3 V of margin over the 3.0 V VIH minimum, the check free Lesson 13 derived — needing 30\u201360 s to stabilise after power-up. A GL5528-class LDR in free Lesson 11\u2019s divider (LDR on top, 10 k\u03A9 below, node to A0), whose model points this lesson reuses exactly: bright 935 counts, room light 743, the 10 lux anchor 409 at 2.000 V, dim 146, dark 10. A one-channel relay module (Songle SRD-05VDC-SL-C coil, 70 \u03A9; the verified stage numbers from P1 Lesson 5: optocoupler input 3.850 mA through its typical 1 k\u03A9 resistor, coil 68.571 mA at 4.8 V against a 3.75 V pull-in), wired active-LOW as most such modules are. A 16\u00D72 LCD with a PCF8574 I2C backpack, driven by the LiquidCrystal I2C library version 1.1.2 with LiquidCrystal_I2C lcd(0x27, 16, 2) — the address 0x27 labelled typical, as free Lesson 16 insists (PCF8574 parts span 0x20\u20130x27, the A-variant 0x38\u20130x3F; SDA to A4, SCL to A5). And the load: a 12 V DC LED lamp of the 500 mA class (labelled typical load), powered from its own 12 V low-voltage supply — the only thing the relay contacts ever switch in this project. The budget allowance for the LCD with backlight is 25 mA (Module P1, Lesson 1\u2019s allowance), and for the PIR 1 mA (a labelled allowance for a module whose draw is small and varies by maker).',
          'One design rule governs the whole build, and it is stated before any wiring: the lamp is ON when (the LDR count is below 500 — dark enough) AND (motion was seen within the last 30 s). Every section that follows either derives a number that rule depends on, or handles an edge case it creates — the PIR\u2019s warm-up, the threshold\u2019s placement, the hold timing, the budget with the coil\u2019s appetite included. That is what makes this a capstone rather than a collage: the parts are old friends, but the system has to be designed.',
        ],
      },
      {
        heading: 'The circuit and the power design: a whole system, budgeted',
        paragraphs: [
          'Begin where Module P1, Lesson 1 taught you to begin: the budget, on paper, before wiring — except that this budget has a wrinkle no earlier project had. The load list changes with the relay\u2019s state, so the budget is written twice. First, the rows that never change. The Uno itself: 50 mA (the course\u2019s board allowance). The PIR: 1 mA allowance (labelled allowance — the module\u2019s draw is small; the budget carries a round, safe figure rather than a pretend-precise one). The LCD with backlight: 25 mA allowance (P1 Lesson 1). The LDR divider: this one is derived, not allowed. At its dusk model point the LDR is 15 k\u03A9 in series with the fixed 10 k\u03A9 across 5 V, so the divider draws I = 5 / (15000 + 10000) = 5 / 25000 = 0.200 mA — small enough to ignore in a rough budget, and included anyway, because a capstone budget is where the habit of counting everything is proved. The pin that drives the relay module adds its optocoupler input, 3.850 mA, whenever the relay is commanded on — drawn from the pin\u2019s budget (well inside the 20 mA guidance), while the coil\u2019s current comes from the rail through the module\u2019s own stage, as P1 Lesson 5 established.',
          'Now the two totals. Relay OFF (lamp off, coil idle): 50 + 1 + 25 + 0.200 = 76.200 mA \u2248 76 mA. Relay ON: add the coil\u2019s 68.571 mA — 76.200 + 68.571 = 144.771 mA \u2248 145 mA. Both states sit far below the 500 mA USB budget: the ON state, the worst case, leaves 500 \u2212 144.771 \u2248 355 mA of headroom. Both states were simulated for this lesson on the app\u2019s MNA solver, every load as its own branch on the 5 V rail, and the solver returned exactly 76.200 mA and 144.771 mA, with the coil branch at exactly the verified 68.571 mA (simulated/computed — not bench-verified). Notice what the budget also proves: because the lamp itself is a 12 V load on its own supply, its 500 mA never touches the Uno\u2019s rail at all — the relay\u2019s galvanic separation is doing power-architecture work, not just switching work. The Uno budget only ever carries the coil.',
          'The light threshold, justified rather than guessed. The code allows the lamp below 500 counts. Why 500? Look at free Lesson 11\u2019s model points either side of it: room daylight reads 743 counts (LDR \u2248 3768 \u03A9) and the 10 lux dusk anchor reads 409 counts (LDR 15 k\u03A9, node at exactly 2.000 V — re-verified by MNA simulation for this lesson, node 2.000 V, 409 counts, divider current 0.200 mA). A threshold of 500 counts sits between them: brighter than the dusk anchor keeps the lamp off, darker than it allows the lamp. In resistance terms, 500 counts is the divider node at 500 \u00D7 5/1024 = 2.441 V, an LDR of 10 k\u03A9 \u00D7 (1024/500 \u2212 1) \u2248 10.5 k\u03A9 — between the daylight and dusk resistances, as it should be. And the honest caveat from Lesson 11 rides along: real LDRs spread (the GL5528\u2019s 10\u201320 k\u03A9 range at 10 lux), so 500 is a designed starting point for the model room, to be calibrated against your room\u2019s real dusk count with a Serial reporter, exactly as the free lesson taught. One threshold suffices here — no hysteresis band — because the 30 s motion hold already absorbs the dusk-hover problem: a count wobbling across 500 cannot flicker the lamp while the hold and the PIR\u2019s own ON-time govern the timing. Knowing when a technique is NOT needed is part of knowing the technique.',
          'The switched load, checked the P1 Lesson 5 way — against the DC rating, with margins computed. The lamp: 12 V DC, 500 mA class (labelled typical load). Its resistance is R = 12 / 0.5 = 24 \u03A9 and its power P = 12 \u00D7 0.5 = 6 W; simulated on the MNA solver, a 12 V source across 24 \u03A9 returns exactly 0.500 A. Against the Songle datasheet\u2019s DC contact rating — 10 A at 30 V DC, maximum switching power 240 W — the margins are: current 10 / 0.5 = 20\u00D7; power 240 / 6 = 40\u00D7; voltage 12 V, inside the 30 V rating. This is a low-voltage DC load sitting deep inside the contacts\u2019 honest DC envelope — the same reading-a-rating discipline as P1 Lesson 5\u2019s 12 V lamp case, with even wider margins because the load is smaller.',
        ],
      },
      {
        heading: 'How it works: warm-up, the rule, the hold and the status line',
        paragraphs: [
          'Walk one evening with the finished controller, as the computed behaviour trace in the circuit-test record does — the trace starts after warm-up, for a reason that comes first. On power-up, the PIR is not yet a sensor: its element needs 30\u201360 s to stabilise against the room\u2019s infrared background (free Lesson 13), and its output in that window is meaningless flicker. A controller that trusted it would flash the lamp at ghosts. So the sketch\u2019s first 60 s are a declared warm-up: the lamp is held off, the PIR is ignored, and the LCD says "PIR warming up" — the system states its own limitation on its own display. Patience, here, is a designed state, not dead time.',
          'After warm-up, the rule runs every 200 ms. The sketch reads the LDR count and the PIR. Any PIR HIGH refreshes a last-motion timestamp — the PIR\u2019s own ON-time pot (free Lesson 13: roughly 2.5 s upward) means a moving person refreshes it continuously. The lamp is wanted when the count is below 500 AND the timestamp is less than 30 s old. The 30 s hold is the system\u2019s manners: without it, the lamp would drop the instant the PIR\u2019s output fell — while a person sits still reading, say, since a PIR sees change, not presence (free Lesson 13\u2019s central honesty). With it, brief stillness is forgiven; genuine departure is answered half a minute later. In the trace: at dusk (409 counts) motion switches the lamp on; motion ends; at +29 s the lamp is still on; at exactly +30 s it switches off. "Exactly" is a computed property of the rule — the hold comparison is now \u2212 lastMotion < 30000 ms — not a bench measurement, and the trace records it as such.',
          'The trace\u2019s other rows matter as much. In daylight (935 counts) motion changes nothing: the lamp never comes on, because the rule is an AND — light alone vetoes it, which is the entire point of an automation that saves power instead of performing it. In full dark (146 counts) the lamp behaves as at dusk: on with motion, off at +30 s. And the LCD earns its place at every step, because its status line says why, not just what: "OFF Daylight" in the day row, "ON Dusk Motion" while the lamp burns at dusk, "OFF Dusk Quiet" after the hold expires, "ON Dark Motion" and "OFF Dark Quiet" in the dark rows. Those five strings are the sketch\u2019s exact texts, and the computed trace verifies the lamp state and the displayed string together at every scripted step — a user standing in the room can always read what the system believes about the room. When the lamp changes state, the sketch also reports it on Serial with the LDR count that allowed it, so the builder can watch the same story in the Monitor while calibrating the threshold.',
          'Two relay-craft details from P1 Lesson 5 are carried into the sketch verbatim, because capstones reuse discipline as well as parts. The module is active-LOW, so the sketch routes every write through the named constants RELAY_ON = LOW and RELAY_OFF = HIGH — the inversion exists in exactly two lines. And setup() writes RELAY_OFF before pinMode, so a resetting board never flashes the lamp. Small things; the difference between a demo and a device is mostly small things, done on purpose.',
        ],
      },
      {
        heading: 'The sketch: P2S8_RoomAutomation',
        paragraphs: [
          'Read the sketch as the system\u2019s design document. The rule is three lines: darkEnough from the 500-count threshold, holdActive from the 30 s timestamp comparison, wantLamp as their AND. The warm-up is a guard at the top of loop() that owns the first 60 s completely — lamp off, status displayed, nothing else consulted. The status line is written by one function, showStatus(), which rewrites the LCD only when the text changes (no flicker, no needless I2C traffic) and whose five possible strings are exactly the ones the computed trace verifies. And the relay handling is P1 Lesson 5\u2019s pattern unchanged: named active-LOW constants, OFF written before pinMode.',
          'One honest limitation to see in the code rather than discover in the room: the controller is only as truthful as its sensors. The PIR cannot see a perfectly still person (its physics, free Lesson 13), so a reader who sits motionless for over 30 s will be politely darkened — real corridor lights share this flaw, and the honest mitigations are a longer hold or accepting the wave-of-the-hand ritual, both of which Section 6 discusses. The LDR threshold is a model-room number awaiting your calibration. A capstone that names its limits is worth more than one that hides them.',
        ],
        code: `// P2S8_RoomAutomation - capstone: PIR + LDR + relay + I2C LCD status.
// Paid Lesson P2-8: Capstone - Room Automation Controller.
//
// Wiring:
//   PIR module: VCC -> 5 V, GND -> GND, OUT -> D2 (3.3 V HIGH reads
//   HIGH on the Uno: VIH minimum is 3.0 V - free Lesson 13).
//   LDR divider: 5 V -> LDR -> A0 node -> 10 kohm -> GND (free
//   Lesson 11: bright 935 counts, dusk 409, dark 146, dark room 10).
//   Relay MODULE (active-LOW, as in Module P1 Lesson 5): IN -> D7,
//   VCC -> 5 V, GND -> GND. The pin supplies only the module's
//   optocoupler input (about 3.85 mA); the module's own stage carries
//   the coil's 68.571 mA from the rail.
//   Contacts: COM and NO switch a 12 V DC LED lamp ONLY (500 mA
//   class, from its own 12 V low-voltage supply). NEVER mains: mains
//   is never switched in this course, mains circuits are
//   simulation-only in this app, and no mains wiring instructions
//   exist or are given.
//   LCD backpack: VCC -> 5 V, GND -> GND, SDA -> A4, SCL -> A5.
//   Address 0x27 is TYPICAL (PCF8574 parts span 0x20-0x27, the
//   A-variant 0x38-0x3F) - scan for yours if the display stays dark.
//
// Rule: the lamp is ON when it is dark enough (LDR count below 500 -
// between free Lesson 11's 743 daylight and 409 dusk points) AND
// motion was seen within the last 30 s. The PIR needs 30-60 s to
// stabilise after power-up (free Lesson 13), so the first 60 s are
// a warm-up: the lamp stays off and the LCD says so.
//
// Requires the LiquidCrystal I2C library (1.1.2), installed via the
// Library Manager. Expected behaviour is COMPUTED from the free
// course's sensor models; this build was compile-verified and
// simulation-checked, NOT bench-tested.

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);  // backpack address 0x27 (typical)

const int pirPin = 2;
const int ldrPin = A0;
const int relayPin = 7;
const int RELAY_ON = LOW;    // active-LOW module: LOW energises it
const int RELAY_OFF = HIGH;  // HIGH releases it

const int DARK_ENOUGH_COUNTS = 500;  // lamp allowed below this count
const unsigned long HOLD_MS = 30000;         // lamp hold after motion
const unsigned long WARMUP_MS = 60000;       // PIR stabilisation time

bool lampOn = false;
bool motionSeen = false;
unsigned long lastMotionMs = 0;
char lastStatus[17] = "";

void setLamp(bool on) {
  lampOn = on;
  digitalWrite(relayPin, on ? RELAY_ON : RELAY_OFF);
}

// The LCD status line (row 1, at most 16 characters). The exact texts
// are part of this lesson's computed behaviour trace.
void showStatus(const char *text) {
  if (strcmp(text, lastStatus) == 0) {
    return;  // rewrite only on change - no flicker, no I2C chatter
  }
  strncpy(lastStatus, text, sizeof(lastStatus) - 1);
  lastStatus[sizeof(lastStatus) - 1] = '\\0';
  lcd.setCursor(0, 1);
  lcd.print("                ");
  lcd.setCursor(0, 1);
  lcd.print(text);
}

void setup() {
  Serial.begin(9600);
  // Set the OFF level BEFORE pinMode: on an active-LOW module, a pin
  // that wakes up LOW would flash the lamp on at every reset.
  digitalWrite(relayPin, RELAY_OFF);
  pinMode(relayPin, OUTPUT);
  pinMode(pirPin, INPUT);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Room Automation");
  showStatus("PIR warming up");
  Serial.println(F("P2S8 RoomAutomation: PIR warm-up 60 s; lamp = dark + motion, 30 s hold"));
  Serial.println(F("Relay contacts switch a 12 V DC LED lamp ONLY - never mains."));
}

void loop() {
  unsigned long now = millis();

  // Warm-up: the PIR's readings cannot be trusted yet (free L13).
  if (now < WARMUP_MS) {
    setLamp(false);
    showStatus("PIR warming up");
    delay(200);
    return;
  }

  int lightCounts = analogRead(ldrPin);
  bool darkEnough = lightCounts < DARK_ENOUGH_COUNTS;

  if (digitalRead(pirPin) == HIGH) {
    motionSeen = true;
    lastMotionMs = now;
  }

  bool holdActive = motionSeen && (now - lastMotionMs < HOLD_MS);
  bool wantLamp = darkEnough && holdActive;
  if (wantLamp != lampOn) {
    setLamp(wantLamp);
    Serial.print(F("Lamp "));
    Serial.print(wantLamp ? F("ON") : F("OFF"));
    Serial.print(F(" - LDR counts "));
    Serial.println(lightCounts);
  }

  // Status line: say WHY, not just what.
  if (lampOn && lightCounts > 300) {
    showStatus("ON Dusk Motion");
  } else if (lampOn) {
    showStatus("ON Dark Motion");
  } else if (!darkEnough) {
    showStatus("OFF Daylight");
  } else if (lightCounts > 300) {
    showStatus("OFF Dusk Quiet");
  } else {
    showStatus("OFF Dark Quiet");
  }

  delay(200);
}
`,
      },
      {
        heading: 'The mains line we do not cross — stated in full',
        paragraphs: [
          'This course\u2019s position on mains, stated in full, with nothing left implied: mains is never switched in this course. No lesson in this course — free or paid — presents a mains circuit, wires a mains load to relay contacts, or treats the relay\u2019s 250 VAC case printing as permission. Mains circuits in this app are simulation-only: they may appear inside the workbench simulator, where electrons are arithmetic and nobody can be hurt, and nowhere else. No mains wiring instructions exist in this course, and none are given — not in lessons, not in troubleshooting, not in answers to practice questions. If a project needs mains switching, it needs a qualified electrician and a certified, enclosed product designed for it; it does not need a hobby relay module and a tutorial.',
          'Why so absolute? Because the gap the printing hides is real. The 10 A 250 VAC figure certifies the relay component inside someone else\u2019s qualified design — with a proper enclosure, rated terminal blocks, creepage and clearance distances worked out against standards, strain relief, fusing, and an approvals process. A bare module on a breadboard has none of those things: its contact-to-pin spacing, its screw terminals and your jumper wires were never assessed as a mains assembly. The component can be honestly rated while the assembly you would build from it is honestly not. Both halves of that sentence matter.',
          'So the relay\u2019s career in this capstone is a good one, and entirely low-voltage: it switches a 12 V DC LED lamp from its own adapter supply — a load verified in Section 2 at 20\u00D7 inside the contacts\u2019 DC current rating — in a system where a wiring mistake costs a dark room and a lesson learned, not more. Everything this project teaches — composing sensors, budgeting a whole system, reading ratings with margins, stating a rule and tracing it — transfers directly to any automation you will ever build. The line is not a gap in the course. The line is part of the engineering.',
        ],
      },
      {
        heading: 'Expected behaviour, the certificate — and how this lesson was validated',
        paragraphs: [
          'What you should see (computed expectations from the circuit-test trace — not bench promises). For the first minute the LCD reads "PIR warming up" and the lamp stays off whatever you do in front of the sensor. Then, in a lit room, waving at the PIR changes nothing — "OFF Daylight". Cover the LDR (or wait for evening) until the count falls below 500, wave again, and the relay clicks, the lamp lights, and the LCD reads "ON Dusk Motion" or "ON Dark Motion". Leave the room: the lamp outlasts you by 30 s from your last detected movement, then clicks off and the LCD explains itself — "OFF Dusk Quiet", "OFF Dark Quiet". If your room\u2019s real dusk count sits far from the model\u2019s 409, calibrate the 500 threshold around your measured values before judging the system, exactly as free Lesson 11 taught.',
          'This project\u2019s place in the course, stated plainly. This capstone is the certificate-eligible project of the paid course (PAID-COURSE-PLAN.md \u00A71.5/\u00A71.6): completing this project, together with all 22 paid lessons complete and a pass in the Exam Pack mock test, is the certificate path. Two honest qualifications belong in the same breath, always. The certificate is a certificate of completion — it is not an accredited qualification, and it will say so on its face. And the issuing machinery — the server-side completion records, the certificate generation and the public verify page — is a later phase of the course\u2019s build (Phase T3); it does not exist yet, and this lesson does not claim it does. What exists today, and what this lesson certifies in the older sense of the word, is the work itself: a designed, budgeted, simulation-tested system, built by you.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (5386 bytes of flash, 579 bytes of globals) using the LiquidCrystal I2C library 1.1.2. The full-system budget was simulated on the app\u2019s own MNA solver in both relay states and matched the hand calculations exactly (76.200 mA off, 144.771 mA on, coil branch 68.571 mA); the LDR dusk point was re-verified by MNA (node 2.000 V, 409 counts); the automation rule and the LCD status texts were verified by a computed trace over a scripted evening; and the lamp load case was simulated and checked against the Songle datasheet\u2019s DC rating. All results are simulated/computed — not bench-verified. No circuit was built on a bench for this lesson, and no mains circuit was presented or tested, by design.',
        ],
      },
      {
        heading: 'Make it yours: variations that respect the design',
        paragraphs: [
          'Tune the hold, honestly. A reading room wants a longer hold — 120 s forgives a still reader better — while a corridor is well served by 15 s. HOLD_MS is one named constant; change it, and re-trace the +hold boundary on paper the way the circuit-test trace does, so the new timing is a decision rather than a surprise. What you may not fix with the hold is the PIR\u2019s physics: it detects change, not presence, and no hold length turns it into an occupancy sensor — if a project truly needs presence, it needs a different sensor, and naming that limit is the engineering.',
          'Add a manual override — the mark of a real automation. A button (free Lesson 7\u2019s input, with its pull-up discipline) cycling AUTO \u2192 FORCED ON \u2192 FORCED OFF gives the room\u2019s occupant the final word, and the LCD\u2019s status line gains honest new strings ("ON Manual", "OFF Manual") so the display never lies about why the lamp is lit. The budget does not change; the rule gains a mode, stated in one place in the code.',
          'Log the evening. The sketch already reports every lamp change on Serial with its LDR count. Timestamping those reports for a week (the Uno\u2019s millis() count is enough) produces your room\u2019s real light story — the data that turns the 500-count starting threshold into your room\u2019s calibrated one, and turns a finished capstone into the first instrument of the next project.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l8-capstone-system',
        title: 'Capstone room automation: PIR + LDR + relay module + I2C LCD',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). Two sensors in (PIR OUT to D2, LDR divider node to A0), one display out (LCD backpack on A4/A5), one switched output (relay module IN on D7, contacts switching a 12 V DC LED lamp from its own supply). The full budget for both relay states is printed beside the rail. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino Uno (D2 in, A0 in, D7 out, A4/A5 I2C)',
          'PIR module: VCC 5 V, GND, OUT to D2 (3.3 V HIGH vs 3.0 V VIH minimum)',
          'LDR divider: 5 V \u2192 GL5528 LDR \u2192 A0 node \u2192 10 k\u03A9 \u2192 GND',
          'Relay module (active-LOW): IN to D7, VCC 5 V, GND; optocoupler input 3.850 mA; coil 68.571 mA at 4.8 V',
          'Form C contacts: COM / NO switching the lamp circuit',
          '12 V DC LED lamp, 500 mA class typical, on its own 12 V supply',
          '16\u00D72 LCD with PCF8574 backpack: VCC 5 V, GND, SDA to A4, SCL to A5, address 0x27 (typical)',
        ],
        connections: [
          '5 V rail \u2192 PIR VCC; PIR GND \u2192 GND; PIR OUT \u2192 D2 (signal only)',
          '5 V rail \u2192 LDR \u2192 A0 node \u2192 10 k\u03A9 \u2192 GND',
          'D7 \u2192 relay module IN; module VCC \u2192 5 V; module GND \u2192 GND (pin supplies the 3.850 mA opto input only)',
          '12 V supply + \u2192 COM; NO \u2192 lamp; lamp \u2192 12 V supply \u2212 (a separate low-voltage circuit, sharing nothing with the logic side)',
          'LCD backpack VCC \u2192 5 V, GND \u2192 GND, SDA \u2192 A4, SCL \u2192 A5',
        ],
        labels: [
          'Lamp rule: counts < 500 AND motion within 30 s',
          'LDR points: daylight 935/743 \u00B7 dusk 409 (2.000 V) \u00B7 dark 146/10',
          'Budget OFF 76.200 mA \u00B7 ON 144.771 mA \u00B7 both \u226A 500 mA USB',
          'Lamp: 0.5 A of 10 A @ 30 V DC rating (20\u00D7) \u00B7 6 W of 240 W (40\u00D7)',
          'PIR warm-up 60 s at power-up (datasheet class 30\u201360 s)',
          'LOW-VOLTAGE DC LOAD ONLY — no mains, ever, in this course',
        ],
        formula: 'I_OFF = 50 + 1 + 25 + 0.200 = 76.200 mA \u00B7 I_ON = I_OFF + 68.571 = 144.771 mA \u00B7 I_divider = 5/(15 k\u03A9 + 10 k\u03A9) = 0.200 mA',
      },
    ],
    workedExamples: [
      {
        title: 'The full-system budget, in both relay states',
        given: [
          'Uno board allowance: 50 mA; PIR allowance: 1 mA (labelled allowance); LCD + backlight allowance: 25 mA (Module P1, Lesson 1)',
          'LDR divider at its dusk model point: LDR 15 k\u03A9 + fixed 10 k\u03A9 across 5 V (free Lesson 11)',
          'Relay coil (verified, P1 Lesson 5): 68.571 mA at 4.8 V, drawn only in the ON state; opto input 3.850 mA is a pin load, inside the 20 mA guidance',
          'USB 5 V budget: 500 mA',
        ],
        steps: [
          'Step 1 — the divider row, derived: I = 5 / (15000 + 10000) = 5 / 25000 = 0.200 mA.',
          'Step 2 — OFF total: 50 + 1 + 25 + 0.200 = 76.200 mA \u2248 76 mA. The MNA simulation of these branches returned 76.200 mA.',
          'Step 3 — ON total: 76.200 + 68.571 = 144.771 mA \u2248 145 mA. The MNA simulation with the coil branch added returned 144.771 mA, the coil branch itself at exactly 68.571 mA.',
          'Step 4 — verdict: the worst case (ON) leaves 500 \u2212 144.771 \u2248 355 mA of headroom \u2713. The lamp\u2019s own 500 mA is not in this table at all — it flows in the separate 12 V circuit, which is the relay\u2019s separation doing its job.',
        ],
        answer: 'OFF 76.200 mA \u2248 76 mA; ON 144.771 mA \u2248 145 mA — both far inside the 500 mA USB budget. (Simulated/computed — not bench-verified.)',
      },
      {
        title: 'Place the light threshold and prove the dusk point',
        given: [
          'Free Lesson 11 model points: daylight 743 counts (LDR \u2248 3768 \u03A9); dusk anchor 409 counts (LDR 15 k\u03A9, node 2.000 V); dark 146 counts',
          'Divider: LDR top, 10 k\u03A9 bottom; counts = floor(node \u00D7 1024 / 5); threshold inversion R_LDR = 10 k\u03A9 \u00D7 (1024/count \u2212 1)',
          'The code\u2019s rule: lamp allowed when counts < 500',
        ],
        steps: [
          'Step 1 — re-verify the anchor: node = 5 \u00D7 10/(15 + 10) = 2.000 V; counts = floor(2.000 \u00D7 1024/5) = floor(409.6) = 409. The MNA simulation for this lesson returned node 2.000 V and 409 counts — free Lesson 11\u2019s point, unchanged.',
          'Step 2 — locate 500 between the neighbours: 409 (dusk) < 500 < 743 (daylight) \u2713 — the lamp is allowed once the room is darker than the point between full daylight and the 10 lux anchor.',
          'Step 3 — the threshold as a resistance: node at 500 counts = 500 \u00D7 5/1024 = 2.441 V; R_LDR = 10 k\u03A9 \u00D7 (1024/500 \u2212 1) = 10 k\u03A9 \u00D7 1.048 \u2248 10.5 k\u03A9 — between the daylight 3768 \u03A9 and the dusk 15 k\u03A9, as designed.',
          'Step 4 — the calibration caveat: the GL5528\u2019s 10\u201320 k\u03A9 spread at 10 lux moves any real room\u2019s counts, so 500 is the model room\u2019s designed starting point; measure your room\u2019s dusk count and re-place the threshold between YOUR daylight and dusk readings.',
        ],
        answer: 'Dusk point re-verified at 2.000 V / 409 counts; threshold 500 counts (\u2248 2.441 V, LDR \u2248 10.5 k\u03A9) sits between the 743 daylight and 409 dusk points — justified, and to be calibrated per room. (Simulated/computed — not bench-verified.)',
      },
      {
        title: 'Judge the switched lamp against the contact ratings',
        given: [
          'Load: a 12 V DC LED lamp, 500 mA class (labelled typical load), on its own 12 V supply',
          'Songle datasheet DC contact rating: 10 A @ 30 V DC; maximum switching power 240 W (DC)',
          'The case also prints 10 A @ 250 V AC — an approval rating, not this course\u2019s business',
        ],
        steps: [
          'Step 1 — model the load: R = V / I = 12 / 0.5 = 24 \u03A9; P = V \u00D7 I = 12 \u00D7 0.5 = 6 W. The MNA simulation of 12 V across 24 \u03A9 returned exactly 0.500 A.',
          'Step 2 — current margin: 10 A / 0.5 A = 20\u00D7. Voltage: 12 V < 30 V \u2713. Switching power: 240 W / 6 W = 40\u00D7.',
          'Step 3 — state the scope in the same breath: this verdict covers a 12 V DC lamp only. It says nothing about AC loads and nothing about mains, which this course never switches — the mains position is stated in full in its own section of this lesson.',
        ],
        answer: '12 V DC 0.5 A lamp (24 \u03A9, 6 W): PASS against the DC contact rating with 20\u00D7 current margin and 40\u00D7 switching-power margin — low-voltage DC only.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The lamp flashes or triggers by itself during the first minute after power-up',
        likelyCause: 'The PIR is still stabilising (30\u201360 s, free Lesson 13) — or the warm-up guard was shortened or removed, so the controller is trusting readings the datasheet class says are meaningless',
        fix: 'Restore the full 60 s warm-up in the sketch: lamp held off, "PIR warming up" on the LCD, PIR ignored until it expires. Judge all PIR behaviour only after the warm-up ends',
      },
      {
        symptom: 'The lamp never comes on, even in a dark room with clear movement',
        likelyCause: 'One half of the AND is failing: the LDR count never falls below 500 (room not dark enough for the model threshold, the divider wired upside-down so darkness raises the count, or the LDR sits in the lamp\u2019s own light), or the PIR\u2019s OUT never reaches D2',
        fix: 'Read the Serial reports and a Lesson 10-style reporter: confirm the dark count truly falls below 500 (recalibrate the threshold around your room\u2019s readings if it does not), confirm the divider order (LDR top, 10 k\u03A9 bottom — free Lesson 11), and shield the LDR from the lamp\u2019s own light so the system is not chasing its own tail',
      },
      {
        symptom: 'The lamp turns off while someone is still in the room, sitting still',
        likelyCause: 'Not a fault: the PIR detects infrared CHANGE, not presence (free Lesson 13). A motionless occupant produces no new triggers, the 30 s hold expires, and the rule — working exactly as stated — switches off',
        fix: 'Lengthen HOLD_MS for occupied-room use (the "Make it yours" section discusses the trade), and accept the limit honestly: presence detection needs a different sensor class, not a longer argument with this one',
      },
      {
        symptom: 'The LCD is dark or shows blocks, though the automation itself works',
        likelyCause: 'The backpack\u2019s I2C address is not 0x27 (A-variant boards are commonly 0x3F), the contrast pot needs adjusting, or SDA/SCL are swapped — the display path is independent of the control path (free Lesson 16)',
        fix: 'Run an I2C scanner sketch, put the address it reports into the lcd(0x27, 16, 2) constructor, confirm SDA \u2192 A4 and SCL \u2192 A5, and set the backpack\u2019s contrast pot while watching for the "Room Automation" banner',
      },
      {
        symptom: 'The relay is ON at rest and turns OFF when the rule says the lamp should light',
        likelyCause: 'The module is active-LOW and somewhere a raw HIGH/LOW replaced the named constants — the classic inverted-logic fault from P1 Lesson 5',
        fix: 'Route every relay write through RELAY_ON = LOW / RELAY_OFF = HIGH (including the setLamp() helper), and keep the setup() order: write RELAY_OFF before pinMode, so resets never flash the lamp',
      },
    ],
    practiceQuestions: [
      {
        question:
          'Your capstone\u2019s budget rows are: Uno 50 mA, PIR 1 mA allowance, LCD 25 mA allowance, LDR divider 0.200 mA, relay coil 68.571 mA in the ON state. A teammate argues the project needs an external supply "because the lamp alone is 500 mA". Untangle the two mistakes in that sentence with the budget\u2019s real numbers.',
        answer:
          'Mistake one: the lamp\u2019s 500 mA never flows in the Uno\u2019s circuit — it flows in the separate 12 V lamp circuit, through the relay contacts; the relay\u2019s separation is exactly what keeps load current out of the logic budget. Mistake two: the Uno rail\u2019s real worst case is the ON-state total, 50 + 1 + 25 + 0.200 + 68.571 = 144.771 mA \u2248 145 mA, which passes the 500 mA USB budget with \u2248 355 mA of headroom (OFF state: 76.200 mA). No external supply is needed for the logic side; the lamp\u2019s own 12 V supply is a separate, already-designed thing. (Simulated/computed — not bench-verified.)',
      },
      {
        question:
          'The relay case prints "10 A 250 VAC", and this capstone\u2019s lamp is "only" a lamp. A friend proposes wiring the room\u2019s mains ceiling light to the capstone instead of the 12 V lamp, keeping every other part of the design. What does this course say, in full?',
        answer:
          'No. Mains is never switched in this course; mains circuits are simulation-only in this app; and no mains wiring instructions exist or are given. The 250 VAC print is a component approval rating for a qualified, enclosed product design — with enclosure, creepage and clearance, strain relief, fusing and approvals — none of which a breadboard module assembly has. In this course, and in this capstone, the contacts switch low-voltage DC loads only: here, the 12 V DC LED lamp verified at 20\u00D7 inside the 10 A @ 30 V DC rating. A project that needs mains switching needs a qualified electrician and a certified product, not this controller.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P2-8(a) Full-system 5 V rail budget, both relay states: Uno (50 mA) + PIR allowance (1 mA) + LCD allowance (25 mA) + LDR divider (25 k\u03A9 series model) as parallel branches; ON state adds the coil branch (70 \u03A9 through a Vce(sat) 0.2 V model)',
        method: 'MNA simulation (app solver)',
        expected: 'OFF: 50 + 1 + 25 + 0.200 = 76.200 mA \u2248 76 mA. ON: 76.200 + 68.571 = 144.771 mA \u2248 145 mA. Both \u226A 500 mA USB; coil branch exactly the verified 68.571 mA',
        simulated: 'OFF total 76.200 mA; ON total 144.771 mA; coil branch 68.571 mA (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-8(b) Automation rule over a scripted evening (computed trace, after the 60 s PIR warm-up): day 935 counts with motion; dusk 409 with motion, then still; dark 146 with motion, then still; LCD status text checked at every step',
        method: 'computed trace',
        expected: 'Day 935: lamp OFF even with motion ("OFF Daylight"). Dusk 409: ON with motion ("ON Dusk Motion"), still ON at +29 s, OFF exactly at +30 s after the last motion ("OFF Dusk Quiet"). Dark 146: ON with motion ("ON Dark Motion"), OFF at +30 s ("OFF Dark Quiet")',
        simulated: 'Computed trace reproduced every hand-traced state and LCD string at all seven scripted steps (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-8(c) LDR divider node at the dusk threshold model point: 5 V \u2192 LDR 15 k\u03A9 \u2192 node \u2192 10 k\u03A9 \u2192 GND (free Lesson 11\u2019s anchor)',
        method: 'MNA simulation (app solver)',
        expected: 'Node 2.000 V \u2192 floor(2.000 \u00D7 1024/5) = 409 counts; divider current 5/25000 = 0.200 mA. Code threshold 500 counts sits between this 409 dusk point and the 743 daylight point',
        simulated: 'Node 2.000 V, 409 counts, divider current 0.200 mA (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-8(d) Contact load case: 12 V DC LED lamp modelled as 24 \u03A9 (500 mA class typical load) switched by the contacts',
        method: 'MNA simulation (app solver) + datasheet scrutiny',
        expected: 'Load current 0.500 A, power 6 W — hand: 12 / 24 = 0.5 A; vs DC contact rating 10 A @ 30 V DC: 20\u00D7 current margin; 6 W vs 240 W max switching power: 40\u00D7 margin; 12 V < 30 V',
        simulated: '500.0 mA = 0.500 A, 6.0 W (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-8(d) Mains and certificate scrutiny record',
        method: 'Datasheet scrutiny',
        expected: 'No mains load anywhere in the capstone, by design: mains is never switched in this course, mains is simulation-only in this app, no mains wiring instructions exist or are given; the relay switches the 12 V DC lamp only. Certificate status stated per plan \u00A71.5/\u00A71.6: this capstone (with all 22 paid lessons and a mock-test pass) is the certificate path; the certificate is labelled not an accredited qualification; the issuing machinery is a later phase and is not claimed to exist',
        simulated: 'None — no mains circuit was simulated or built; the absence is the design decision, and the certificate\u2019s honest status is stated in the lesson text, recorded here as the scrutiny record for this case',
        verdict: 'PASS',
      },
    ],
  },
};
