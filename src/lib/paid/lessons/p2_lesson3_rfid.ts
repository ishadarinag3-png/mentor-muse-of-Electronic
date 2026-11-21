import type { PaidLesson } from '../paidLessons';

// Paid Lesson P2-3 — RFID Access Control. Extends free Lesson 14
// (ard-servo-buzzer-relay: SG90 servo typicals, moving ≈ 250 mA /
// stall ≈ 650 mA, pulse band 1000 µs = 0°, 1500 = 90°, 2000 = 180°;
// relay stage Ib 4.300 mA, coil 68.571 mA, opto input 3.850 mA) and
// free Lesson 10 (ard-serial-monitor). Reader facts from the NXP
// MFRC522 datasheet: supply 2.5–3.3 V, 13.56 MHz, ISO/IEC 14443A.
// Library: MFRC522 1.4.12 by miguelbalboa. All circuit results are
// SIMULATED (app MNA solver) or COMPUTED — never bench-verified.
// Sketch P2S3_RfidAccess is compile-verified with arduino-cli
// (arduino:avr:uno) and embedded byte-identically below.

export const P2_LESSON_3: PaidLesson = {
  id: 'p2-rfid-access-control',
  productId: 'arduino-circuit-projects',
  title: 'RFID Access Control: an RC522 reader and a servo bolt',
  description:
    'Build a door that thinks: an RC522 RFID reader on the Uno\u2019s hardware SPI bus (powered from the 3.3 V pin ONLY — the MFRC522 chip is a 2.5–3.3 V part), a UID whitelist in code, and a servo bolt that opens only for listed cards. Anticollision BCC worked byte by byte, both rails budgeted, and a relay-latch variation that reuses Module P1 Lesson 5\u2019s verified numbers on low-voltage DC only.',
  isFixture: false,
  moduleId: 'p2-advanced-projects',
  extendsFreeLessons: ['ard-servo-buzzer-relay', 'ard-serial-monitor'],
  estimatedMinutes: 90,
  body: {
    objectives: [
      'Wire an RC522 reader to the Uno\u2019s hardware SPI bus from first principles — MOSI D11, MISO D12, SCK D13 fixed by the ATmega328P hardware, SS on D10 and RST on D9 by the MFRC522 library\u2019s canonical wiring — and power the module from the 3.3 V pin only, justifying that from the MFRC522 datasheet supply range of 2.5–3.3 V.',
      'Budget both rails separately and honestly: the reader\u2019s labelled 30 mA allowance against the Uno 3.3 V rail\u2019s 150 mA board rating (a 5× margin), and Uno 50 mA + servo moving 250 mA = 300 mA against the 500 mA USB budget on the 5 V rail.',
      'Explain how a card answers: the 13.56 MHz ISO/IEC 14443A anticollision exchange returns a 4-byte UID plus its BCC check byte (UID0 ⊕ UID1 ⊕ UID2 ⊕ UID3, computed byte by byte for the lesson\u2019s example card), and turn that UID into a whitelist decision — grant drives the servo bolt to 90° for 3 s; deny lights the red LED and sounds the buzzer with the bolt unmoved.',
      'Adapt the latch to a relay module variation using Module P1 Lesson 5\u2019s verified stage numbers (opto input 3.850 mA, coil 68.571 mA) — switching low-voltage DC only, with the course\u2019s mains line stated for that variation.',
    ],
    sections: [
      {
        heading: 'What you build, and the parts — with their honest specs',
        paragraphs: [
          'You build a small access-control system: tap a card or key fob on an RC522 reader, and a servo-driven bolt opens — but only if that card\u2019s identity is on a list in the sketch. A green LED confirms a grant, a red LED and a buzzer note answer a stranger. It extends free Lesson 14 (the servo and buzzer you already know) and free Lesson 10 (the Serial Monitor, which here becomes your enrolment tool: it prints every card\u2019s UID so you can add your own cards to the list).',
          'The parts: an RC522 reader module with its antenna board (the common blue module built around NXP\u2019s MFRC522 chip), MIFARE-class 13.56 MHz cards or fobs (the module usually ships with one of each), an SG90 servo as the bolt (typical currents from free Lesson 14: ≈ 250 mA moving, ≈ 650 mA stalled — typical values, clones vary), red and green LEDs with 220 Ω resistors, an active buzzer, and jumper wires. The reader talks to the Uno over SPI and is driven by the MFRC522 library, version 1.4.12 by miguelbalboa — install it in the Library Manager under the name "MFRC522", exactly as the free course installs its libraries.',
          'One spec on that parts list decides whether this project works or quietly cooks: the MFRC522 chip\u2019s operating supply range, from its NXP datasheet, is 2.5–3.3 V. The reader module has no regulator of its own on the common boards — its VCC pin feeds the chip directly. That single datasheet line drives the most important wiring decision in the project, and it gets its own section next.',
        ],
      },
      {
        heading: 'The circuit and power design: a 3.3 V reader on a 5 V board',
        paragraphs: [
          'The supply rule, stated once and without exceptions: the RC522 module\u2019s VCC goes to the Uno\u2019s 3.3 V pin — never to 5 V. The datasheet range is 2.5–3.3 V; 5 V is half again above the maximum, applied to a chip with no protection against it. Some modules survive it for a while, which is worse than failing at once, because "it worked on 5 V" is how the habit spreads. In this course we wire to the datasheet: 3.3 V only.',
          'Budget the 3.3 V rail on its own, because it is a separate, smaller rail. The reader\u2019s draw varies with antenna activity, so the design uses a labelled allowance of 30 mA. The Uno board documentation rates its 3.3 V rail at 150 mA. Margin: 150 / 30 = 5×. The app\u2019s MNA solver, modelling the reader as 3.3 V / 0.030 A = 110 Ω, returns exactly 30.000 mA — the allowance is the design value, and the rail carries it with five times the room it needs.',
          'The SPI wiring is not a matter of taste. The ATmega328P\u2019s hardware SPI peripheral lives on fixed pins: MOSI is D11, MISO is D12, SCK is D13 — the silicon decides, and the sketch\u2019s SPI.begin() simply switches that hardware on. Two pins remain yours to choose, and the MFRC522 library\u2019s canonical wiring — the wiring every example for this library uses — is SS (the module labels it SDA) on D10 and RST on D9. Know the direction of each line: MOSI, SCK and SS are Uno outputs; MISO is the one SPI line the Uno never drives — it is the module\u2019s output, carrying card data back. The reader\u2019s IRQ pin is not connected; this design polls for cards in loop(), which is the honest trade: simpler code, a reader checked every pass.',
          'Now the 5 V rail, budgeted with Module P1 Lesson 1\u2019s discipline. On it: the Uno itself ≈ 50 mA (budget allowance) and the servo, moving ≈ 250 mA typical from free Lesson 14, fed from the rail — never from a pin, because pins give signals and rails give power. Total: 50 + 250 = 300 mA, simulated on the MNA solver as two parallel branches (100 Ω and 20 Ω) returning exactly 300.000 mA — inside the 500 mA USB budget. The reader is not on this rail at all (case (a) above is its home). Two honest warnings ride along: a stalled servo (≈ 650 mA typical) would break this budget, so the bolt must swing freely and never be asked to force a jammed door; and the Servo library (1.3.0) uses Timer1, which disables analogWrite on D9 and D10 — this project uses no analogWrite, and D9/D10 belong to the reader anyway, so the conflict never arises. The servo sits on D3, clear of the SPI pins.',
          'The indicators are the free course\u2019s LED circuit twice over: (5 − 2.0) / 220 = 13.6 mA class per LED, green on D4 for grant, red on D5 for deny, and the active buzzer of free Lesson 14 on D7 for the deny note — steady DC makes its one fixed note, sounded for 0.6 s.',
        ],
      },
      {
        heading: 'How it works, step by step: from radio field to bolt',
        paragraphs: [
          'Step 1 — the field. The MFRC522 drives its antenna at 13.56 MHz, the ISO/IEC 14443A carrier. A passive card has no battery: it harvests its power from that field when you hold it a few centimetres from the antenna, wakes up, and waits to be asked. Step 2 — anticollision. The reader asks who is there; the card answers with its UID — here, a 4-byte unique identifier — followed by a check byte called the BCC, which the standard defines as the XOR of the four UID bytes: BCC = UID0 ⊕ UID1 ⊕ UID2 ⊕ UID3. The reader verifies the BCC before it trusts the UID; a garbled radio answer fails the check and is never acted on.',
          'Work the BCC for the lesson\u2019s example card, byte by byte, because XOR is the whole trick and it is three operations: the example UID (labelled EXAMPLE — it is a teaching card, not anyone\u2019s real card) is 04 A3 1F 7C. Start: 04 ⊕ A3 = A7. Continue: A7 ⊕ 1F = B8. Finish: B8 ⊕ 7C = C4. So the card\u2019s BCC is C4, and the computed trace in this lesson\u2019s circuit tests reproduces exactly those three steps. The sketch computes the same XOR live and prints it beside every UID it reads.',
          'Step 3 — the decision. The sketch holds a whitelist: a short table of UIDs allowed in. The example whitelist contains exactly the example card above. A second example card, UID 11 22 33 44 (its BCC: 11 ⊕ 22 = 33; 33 ⊕ 33 = 00; 00 ⊕ 44 = 44), is deliberately NOT on the list. The computed decision trace: example card → GRANT — green LED on, servo bolt from 0° (locked) to 90° (open), hold 3 s, return to 0°. Unlisted card → DENY — red LED and buzzer note, and the bolt never moves. Enrolling your own card is the Serial Monitor\u2019s job (free Lesson 10): present it, read its printed UID, type those four bytes into the whitelist, re-upload. Your real UID list is yours — the lesson\u2019s list stays an example, and you should never publish your real one.',
          'Step 4 — the bolt itself is free Lesson 14\u2019s servo discipline unchanged: the library\u2019s pulse train (1000 µs = 0°, 1500 µs = 90°, 2000 µs = 180° inside the 20 ms frame) holds the bolt at its angle; the sketch commands only the two positions that matter, 0° and 90°, and the servo is powered from the rail per the budget above.',
        ],
      },
      {
        heading: 'The sketch: P2S3_RfidAccess',
        paragraphs: [
          'The sketch polls the reader, prints every card\u2019s UID and computed BCC on Serial (your enrolment tool), compares a 4-byte UID against the whitelist, and drives the bolt and indicators. The whitelist in the code holds the one labelled EXAMPLE card from the BCC working above — replace it with your own card\u2019s UID before you rely on it. Libraries: MFRC522 1.4.12 by miguelbalboa, the core SPI library, and Servo 1.3.0.',
        ],
        code: `// P2S3_RfidAccess - RFID access control with an RC522 reader and a
// servo bolt latch. Paid Lesson P2-3: RFID Access Control.
//
// Reader wiring (MFRC522 module on the Uno's HARDWARE SPI bus):
//   RC522 VCC  -> 3.3 V pin ONLY. The MFRC522 chip's supply range is
//                 2.5-3.3 V (NXP datasheet). NEVER connect it to 5 V.
//   RC522 GND  -> GND
//   RC522 SDA (SS)   -> D10
//   RC522 RST        -> D9
//   RC522 MOSI       -> D11 (hardware SPI MOSI - fixed by the chip)
//   RC522 MISO       -> D12 (hardware SPI MISO - the module drives
//                      this line; the Uno never drives it)
//   RC522 SCK        -> D13 (hardware SPI SCK - fixed by the chip)
//   RC522 IRQ        -> not connected (this sketch polls)
//
// Bolt and indicators:
//   Servo signal -> D3 (servo power from the 5 V RAIL, never a pin:
//                 an SG90 draws about 250 mA moving, 650 mA stalled,
//                 typical values, clones vary)
//   Green LED    -> D4 via 220 ohm (grant)
//   Red LED      -> D5 via 220 ohm (deny)
//   Active buzzer-> D7 (deny note)
//
// Library: MFRC522 1.4.12 by miguelbalboa (Library Manager: "MFRC522"),
// plus the core SPI library and Servo 1.3.0. The Servo library uses
// Timer1, which disables analogWrite on D9/D10 - this project uses no
// analogWrite at all, and D9/D10 belong to the reader in any case.
//
// Cards: the whitelist below holds ONE example card UID, labelled as
// an example. Replace it with your own card's UID (printed on Serial
// for every card presented) - never publish your real UID list.

#include <SPI.h>
#include <MFRC522.h>
#include <Servo.h>

const int SS_PIN = 10;
const int RST_PIN = 9;
const int SERVO_PIN = 3;
const int GREEN_LED = 4;
const int RED_LED = 5;
const int BUZZER_PIN = 7;

const int BOLT_LOCKED = 0;    // degrees: bolt thrown (locked)
const int BOLT_OPEN = 90;     // degrees: bolt withdrawn (open)
const unsigned long OPEN_HOLD_MS = 3000;  // bolt stays open 3 s

// The EXAMPLE whitelist card. Labelled example - replace with your own.
const byte CARD_COUNT = 1;
const byte WHITELIST[1][4] = {
  {0x04, 0xA3, 0x1F, 0x7C}
};

MFRC522 rfid(SS_PIN, RST_PIN);
Servo bolt;

void printHexByte(byte b) {
  if (b < 0x10) Serial.print(F("0"));
  Serial.print(b, HEX);
}

bool uidWhitelisted(byte *uid) {
  for (byte c = 0; c < CARD_COUNT; c++) {
    bool match = true;
    for (byte i = 0; i < 4; i++) {
      if (uid[i] != WHITELIST[c][i]) match = false;
    }
    if (match) return true;
  }
  return false;
}

void grantAccess() {
  digitalWrite(GREEN_LED, HIGH);
  bolt.write(BOLT_OPEN);
  Serial.println(F("GRANT: bolt open for 3 s"));
  delay(OPEN_HOLD_MS);
  bolt.write(BOLT_LOCKED);
  digitalWrite(GREEN_LED, LOW);
  Serial.println(F("Bolt locked again"));
}

void denyAccess() {
  digitalWrite(RED_LED, HIGH);
  digitalWrite(BUZZER_PIN, HIGH);   // active buzzer: steady DC = note
  Serial.println(F("DENY: card not on the whitelist, bolt stays locked"));
  delay(600);
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(RED_LED, LOW);
}

void setup() {
  Serial.begin(9600);
  SPI.begin();
  rfid.PCD_Init();
  bolt.attach(SERVO_PIN);
  bolt.write(BOLT_LOCKED);
  pinMode(GREEN_LED, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println(F("P2S3 RfidAccess: present a card (reader on 3.3 V)"));
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;

  // Print the UID and its anticollision check byte (BCC): for a
  // 4-byte UID the card itself sends BCC = UID0 ^ UID1 ^ UID2 ^ UID3.
  byte bcc = 0;
  Serial.print(F("Card UID:"));
  for (byte i = 0; i < rfid.uid.size; i++) {
    Serial.print(F(" "));
    printHexByte(rfid.uid.uidByte[i]);
    if (i < 4) bcc ^= rfid.uid.uidByte[i];
  }
  Serial.print(F("  computed BCC: "));
  printHexByte(bcc);
  Serial.println();

  if (rfid.uid.size == 4 && uidWhitelisted(rfid.uid.uidByte)) {
    grantAccess();
  } else {
    denyAccess();
  }

  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}`,
      },
      {
        heading: 'Expected behaviour — and how this lesson was verified',
        paragraphs: [
          'With the example card: present it, and Serial prints its UID with computed BCC C4; the green LED lights, the bolt swings to 90°, holds 3 s, and returns to locked. With any unlisted card: Serial prints its UID, the red LED lights, the buzzer sounds its note for 0.6 s, and the bolt stays exactly where it was. With no card: nothing happens — the loop polls quietly, which is the correct behaviour for a lock.',
          'How this lesson was verified (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (6420 bytes of flash, 256 bytes of globals). The reader\u2019s supply case is a datasheet-scrutiny record (MFRC522 range 2.5–3.3 V; module VCC to the 3.3 V pin only) with its 30 mA allowance simulated on the app\u2019s MNA solver; the 5 V rail budget (300.000 mA) was simulated on the same solver; the BCC and whitelist decisions are computed traces matching the byte-by-byte hand working. All results are simulated/computed — not bench-verified. No reader was powered, no card was tapped, and no bolt was swung on a real bench for this lesson.',
        ],
      },
      {
        heading: 'Make it yours: variations',
        paragraphs: [
          'Relay latch instead of a servo bolt. Some doors want an electric strike or a solenoid latch rather than a swinging bolt — that load belongs behind a relay module, driven exactly as Module P1 Lesson 5 designed it: your pin supplies only the optocoupler input, (5 − 1.15) / 1000 = 3.850 mA through the module\u2019s typical 1 kΩ input resistor, and the module\u2019s own transistor stage carries the Songle coil\u2019s 68.571 mA at 4.8 V from the coil-side supply. Those are P1 Lesson 5\u2019s verified numbers, reused unchanged — simulate first, as always. And the course\u2019s line for this variation, briefly and in full: the relay switches low-voltage DC only (a 12 V DC strike from its own supply is the class of load meant); mains is never switched in this course, mains circuits are simulation-only in this app, and no mains wiring instructions exist or are given.',
          'Grow the whitelist and the feedback: enrol several cards (the whitelist is a table — add a row per card), give each card its own Serial greeting so you can log who came in, add a master enrolment card that puts the lock into "learn the next card" mode instead of re-uploading the sketch, or add a keypad PIN as a second factor so a borrowed card alone is not enough. Each variation keeps the two disciplines that made the base build honest: the reader stays on 3.3 V, and every new load gets its rail budget before it gets its wire.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l3-rfid-wiring',
        title: 'RC522 access control: full wiring, two rails',
        caption:
          'Our own diagram specification: the RC522 module on the hardware SPI bus with its VCC on the 3.3 V pin ONLY (MFRC522 datasheet supply 2.5–3.3 V — never 5 V), the servo bolt on D3 fed from the 5 V rail, and the grant/deny indicators. Simulated/computed values, not bench-verified.',
        elements: [
          'Arduino Uno (3.3 V rail rated 150 mA, board documentation; 5 V USB budget 500 mA)',
          'RC522 reader module (MFRC522 chip, supply 2.5–3.3 V, 13.56 MHz ISO/IEC 14443A)',
          'SG90 servo as bolt (moving ≈ 250 mA, stall ≈ 650 mA — typical, clones vary)',
          'Green LED + 220 Ω (grant), red LED + 220 Ω (deny)',
          'Active buzzer (deny note)',
          'MIFARE-class card, example UID 04 A3 1F 7C (labelled EXAMPLE)',
        ],
        connections: [
          'Uno 3.3 V pin → RC522 VCC (the reader\u2019s ONLY supply — never the 5 V pin); RC522 GND → GND',
          'D10 → RC522 SDA (SS); D9 → RC522 RST',
          'D11 → RC522 MOSI; RC522 MISO → D12; D13 → RC522 SCK (hardware SPI pins, fixed by the ATmega328P)',
          'RC522 IRQ → not connected (the sketch polls)',
          '5 V rail → servo red wire; GND → servo brown; D3 → servo orange signal',
          'D4 → 220 Ω → green LED → GND; D5 → 220 Ω → red LED → GND; D7 → buzzer + , buzzer − → GND',
        ],
        labels: [
          'Reader allowance 30 mA on the 3.3 V rail — 5× margin under 150 mA',
          'MISO is the module\u2019s output — the one SPI line the Uno never drives',
          '5 V rail: Uno 50 + servo moving 250 = 300 mA of the 500 mA USB budget',
          'BCC = UID0 ⊕ UID1 ⊕ UID2 ⊕ UID3; example: 04 ⊕ A3 ⊕ 1F ⊕ 7C = C4',
          'Bolt: 0° locked, 90° open, 3 s hold (servo pulses 1000 µs = 0°, 2000 µs = 180°)',
        ],
        formula: 'BCC: 04 ⊕ A3 = A7 · A7 ⊕ 1F = B8 · B8 ⊕ 7C = C4 · rails: 3.3 V reader 30 mA (allowance) · 5 V total 300 mA < 500 mA',
      },
    ],
    workedExamples: [
      {
        title: 'Check a card by hand: BCC and the whitelist decision',
        given: [
          'Example card UID: 04 A3 1F 7C (labelled EXAMPLE card)',
          'A second example card UID: 11 22 33 44, not on the whitelist',
          'Whitelist contains only the first card; BCC = UID0 ⊕ UID1 ⊕ UID2 ⊕ UID3',
        ],
        steps: [
          'Step 1 — BCC of the example card, byte by byte: 04 ⊕ A3 = A7; A7 ⊕ 1F = B8; B8 ⊕ 7C = C4. BCC = C4.',
          'Step 2 — BCC of the second card: 11 ⊕ 22 = 33; 33 ⊕ 33 = 00; 00 ⊕ 44 = 44. BCC = 44.',
          'Step 3 — decisions: the first UID matches the whitelist → GRANT: green LED, bolt to 90°, hold 3 s, return to 0°. The second does not match → DENY: red LED + buzzer note, bolt never moves.',
          'Step 4 — verify: the computed trace in this lesson\u2019s circuit tests reproduces both BCCs and both decisions exactly.',
        ],
        answer: 'BCC 04 A3 1F 7C = C4 → GRANT (bolt 90°, 3 s); BCC 11 22 33 44 = 44 → DENY (bolt unmoved). Computed trace — not bench-verified',
      },
      {
        title: 'Budget both rails of the access-control build',
        given: [
          '3.3 V rail: reader allowance 30 mA (labelled allowance); Uno 3.3 V rail board rating 150 mA',
          '5 V rail: Uno ≈ 50 mA allowance; servo moving ≈ 250 mA (typical, free Lesson 14); USB budget 500 mA',
          'Servo stall ≈ 650 mA (typical) — the case the design must avoid, not budget for',
        ],
        steps: [
          'Step 1 — 3.3 V rail: model the reader as R = 3.3 / 0.030 = 110 Ω. MNA simulation returns 30.000 mA. Margin against the board rating: 150 / 30 = 5× ✓.',
          'Step 2 — 5 V rail: branches in parallel — Uno 50 mA (100 Ω model), servo 250 mA (20 Ω model). Hand total: 50 + 250 = 300 mA. MNA returns 300.000 mA ✓, under the 500 mA USB budget with 200 mA to spare.',
          'Step 3 — the stall warning, in numbers: 50 + 650 = 700 mA > 500 mA — a jammed bolt on USB power breaks the budget, so the bolt swings freely or the servo gets its own 5 V supply with a common ground (Module P1 Lesson 1\u2019s rule).',
        ],
        answer: '3.3 V rail 30.000 mA (5× margin); 5 V rail 300.000 mA < 500 mA USB — PASS, with the stall case (700 mA) designed out, not budgeted in. Simulated — not bench-verified',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The reader never detects any card, and its LED is off or dim',
        likelyCause: 'The module is unpowered or underpowered — most often VCC landed on the wrong pin, or a loose GND; if VCC was put on 5 V the chip may already be damaged (its datasheet maximum is 3.3 V)',
        fix: 'Power down, move VCC to the 3.3 V pin ONLY, confirm GND is common, and check the module\u2019s LED. If the module was run on 5 V and stays dead on 3.3 V, replace it — and keep the replacement on 3.3 V',
      },
      {
        symptom: 'Cards read intermittently, or the printed UID changes between taps of the same card',
        likelyCause: 'The card is being swept through the field too fast, held too far from the antenna (range is a few centimetres), or SPI wiring is marginal — a swapped MOSI/MISO is the classic',
        fix: 'Hold the card flat and still against the antenna for a full second; re-check the bus wire by wire (MOSI D11, MISO D12, SCK D13, SS D10, RST D9) — MISO is the module\u2019s output line, so a MOSI/MISO swap silences the answers while the questions still go out',
      },
      {
        symptom: 'Your own card is denied even though you added its UID to the whitelist',
        likelyCause: 'A transcription slip in the four bytes (hex pairs mistyped), or the card\u2019s UID is not 4 bytes — some cards have 7-byte UIDs, which this sketch\u2019s 4-byte comparison rejects by design',
        fix: 'Copy the UID from the Serial print exactly as printed (the sketch prints every card, listed or not); if the size printed is 7, extend the whitelist entries and comparison to 7 bytes rather than truncating — a truncated UID is a weaker lock',
      },
      {
        symptom: 'The Uno resets or the reader drops out at the moment the bolt moves',
        likelyCause: 'The servo\u2019s moving current (≈ 250 mA typical, far more if the bolt binds) is sagging the shared 5 V rail — the budget assumed a freely swinging bolt',
        fix: 'Free the bolt\u2019s travel mechanically first; if the rail still sags, feed the servo from its own 5 V supply with a common ground (Module P1 Lesson 1) so its current never crosses the Uno\u2019s rail',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A card presents UID 04 A3 1F 7C. Compute its BCC byte by byte, and state the access decision if the whitelist holds exactly this UID.',
        answer:
          '04 ⊕ A3 = A7; A7 ⊕ 1F = B8; B8 ⊕ 7C = C4 — BCC = C4. The UID matches the whitelist, so the decision is GRANT: green LED on, servo bolt to 90°, hold 3 s, return to 0° locked. (Computed trace, not bench-verified.)',
      },
      {
        question:
          'A tutorial wires the RC522 module\u2019s VCC to 5 V "because it works". What does the MFRC522 datasheet say, what does this course wire, and what rail budget goes with it?',
        answer:
          'The NXP MFRC522 datasheet operating supply range is 2.5–3.3 V, so 5 V is outside the chip\u2019s ratings whether or not a given module survives it. This course wires VCC to the Uno\u2019s 3.3 V pin only, budgeted with a labelled 30 mA allowance against the 3.3 V rail\u2019s 150 mA board rating — a 5× margin (MNA-simulated at 30.000 mA; not bench-verified).',
      },
    ],
    circuitTests: [
      {
        circuit: 'RC522 reader supply scrutiny + 3.3 V rail budget: MFRC522 datasheet supply range 2.5–3.3 V; reader modelled as 110 Ω on the 3.3 V rail (30 mA labelled allowance) vs the Uno 3.3 V rail\u2019s 150 mA board rating',
        method: 'Datasheet scrutiny + MNA simulation (app solver)',
        expected: 'Reader current 30.000 mA — hand: R = 3.3 V / 0.030 A = 110 Ω; 150 / 30 = 5× margin; module VCC to the 3.3 V pin ONLY, never 5 V',
        simulated: '30.000 mA (MNA, reader modelled as 110 Ω on the 3.3 V rail) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'SPI pin scrutiny vs ATmega328P/Uno hardware SPI and the MFRC522 library\u2019s canonical wiring',
        method: 'Datasheet scrutiny',
        expected: 'MOSI = D11, MISO = D12, SCK = D13 fixed by the hardware; SS = D10, RST = D9 set in the sketch; MISO is the module\u2019s output — the one SPI line the Uno never drives; 13.56 MHz, ISO/IEC 14443A',
        simulated: 'Scrutiny confirmed against the ATmega328P pinout and the MFRC522 datasheet — computed/scrutinised, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Anticollision BCC + whitelist decision trace: example card UID 04 A3 1F 7C (labelled EXAMPLE) and unlisted example UID 11 22 33 44',
        method: 'Computed trace',
        expected: 'BCC byte by byte: 04 ⊕ A3 = A7; A7 ⊕ 1F = B8; B8 ⊕ 7C = C4 → C4; second card BCC = 44. Whitelisted UID → GRANT (servo bolt to 90°, hold 3 s, return); unlisted → DENY (red LED + buzzer note, bolt never moves)',
        simulated: 'BCC computed C4 and 44, matching the byte-by-byte hand XOR; decision trace GRANT for the whitelisted UID, DENY for the unlisted UID — computed, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: '5 V rail budget: Uno 50 mA (100 Ω model) + servo moving 250 mA typical (20 Ω model) in parallel; reader on the 3.3 V rail, not this rail; relay-latch variation reusing P1 Lesson 5\u2019s verified stage',
        method: 'MNA simulation (app solver) + datasheet scrutiny',
        expected: 'Rail total 300 mA — hand: 50 + 250 = 300 mA < 500 mA USB budget; relay variation: opto input 3.850 mA, coil 68.571 mA (P1 Lesson 5 verified), low-voltage DC only',
        simulated: '300.000 mA (MNA) — simulated, not bench-verified; relay variation numbers carried from P1 Lesson 5\u2019s MNA-verified record',
        verdict: 'PASS',
      },
    ],
  },
};
