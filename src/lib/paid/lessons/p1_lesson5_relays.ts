import type { PaidLesson } from '../paidLessons';

// Paid Lesson P1-5 — Relays & Isolation — and the mains line we do not cross.
// Extends free Lesson 14 (ard-servo-buzzer-relay): the free lesson designed
// the bare relay's transistor driver stage by hand; this lesson opens the
// relay MODULE that packages that stage, adds the optocoupler and JD-VCC
// isolation, and reads the contact ratings honestly.
// Numbers agree with the free lesson and the Songle SRD-05VDC-SL-C
// datasheet: coil 70 Ω, 71.4 mA nominal class, pull-in ≤ 75% of 5 V =
// 3.75 V; driver Ib = 4.300 mA, coil 68.571 mA at 4.8 V, forced β ≈ 16.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P1S5_RelayTimer is compile-verified with
// arduino-cli (arduino:avr:uno) and embedded byte-identically below.

export const P1_LESSON_5: PaidLesson = {
  id: 'p1-relays-isolation',
  productId: 'arduino-circuit-projects',
  title: 'Relays & Isolation — and the mains line we do not cross',
  description:
    'Inside the one-channel relay module: the optocoupler, the driver transistor you designed in the free course, the flyback diode, and the JD-VCC jumper that decides whether the isolation is real. Contact ratings read honestly from the Songle datasheet, timed switching of low-voltage DC loads only — and the course\u2019s mains position stated in full: mains is never switched here.',
  isFixture: false,
  moduleId: 'p1-circuit-design',
  extendsFreeLessons: ['ard-servo-buzzer-relay'],
  estimatedMinutes: 50,
  body: {
    objectives: [
      'Open a one-channel relay module on paper and name every part of the chain — optocoupler LED and its 1 kΩ input resistor, driver transistor, flyback diode, Songle coil — computing the current at each stage (3.85 mA opto input, 68.571 mA coil) so no stage\u2019s number is taken on faith.',
      'Explain JD-VCC isolation truthfully: with the jumper removed and the coil side on its own supply, the optocoupler is the only bridge between logic and load; with the jumper fitted, both sides share one rail and there is no isolation, only convenience.',
      'Read the SRD-05VDC-SL-C contact ratings the way a datasheet means them — approval maximums (10 A @ 30 V DC / 10 A @ 250 V AC) sitting above the real design limits (240 W max switching power) — and verify a 12 V DC 2 A lamp against the DC rating with a 5× current margin.',
      'State the app\u2019s mains position in full and without exception: mains is never switched in this course, mains circuits are simulation-only in this app, and no mains wiring instructions exist or are given — and control a relay module in code with its active-LOW behaviour hidden behind named constants.',
    ],
    sections: [
      {
        heading: 'From the bare relay to the module: what is actually on that little board',
        paragraphs: [
          'In free Lesson 14 (Actuators: Servo, Buzzer & Relay) you designed the relay driver stage by hand for a bare Songle SRD-05VDC-SL-C: a 1 kΩ base resistor feeding a transistor 4.300 mA so the transistor could carry the coil\u2019s 68.571 mA from the rail, with a flyback diode across the coil. A relay MODULE is that same stage, bought ready-built — plus one more part the bare stage did not have: an optocoupler at the input. When you connect D7 to a module\u2019s IN pin, you are not driving the transistor\u2019s base any more. You are lighting an LED inside the optocoupler, and light — nothing else — carries your signal across to the transistor side.',
          'Walk the module\u2019s chain in order, because every later number in this lesson hangs on it. (1) Your pin drives the optocoupler\u2019s internal LED through a series resistor, typically 1 kΩ on these modules (module-typical value, labelled as such). (2) The LED\u2019s light falls on a phototransistor inside the same sealed package; the two sides share no wire. (3) The phototransistor switches the driver transistor\u2019s base current. (4) The driver transistor — the stage you already designed — carries the coil current from the module\u2019s supply pins. (5) The coil pulls the Form C contacts (COM, NO, NC) across. (6) Across the coil sits the flyback diode, waiting for switch-off. Six parts, three current levels, and exactly one place — the optocoupler — where a signal crosses without electricity.',
          'Why add the optocoupler at all, when the free lesson\u2019s direct base drive works? Two honest reasons. First, protection with distance: the coil side\u2019s switch-off kick and supply noise have to cross an air-and-plastic gap measured in kilovolts of rated isolation (the PC817-class optocoupler family is rated in the kilovolt class — check your exact part\u2019s datasheet) instead of a copper trace back to your pin. Second, supply freedom: the coil side can be powered from a supply the Uno never touches, which is what the JD-VCC pins in the next section are for. What the optocoupler does NOT do is make the contacts safer or the load side touchable — isolation here protects the logic side from the coil side, nothing more.',
        ],
      },
      {
        heading: 'The three currents of a relay module, each derived',
        paragraphs: [
          'Stage 1 — the optocoupler input, the only current your pin supplies. A PC817-class optocoupler LED drops about 1.15 V when lit (a typical class value, labelled typical — real parts spread roughly 1.1–1.3 V). Through the module\u2019s typical 1 kΩ input resistor from a 5 V pin: I = (5 − 1.15) / 1000 = 3.85 / 1000 = 3.850 mA. That is the whole load on your pin — comfortably under the 20 mA per-pin guidance from the free course. Notice the shape of the arithmetic: it is the free lesson\u2019s base-current formula (supply − junction drop) / resistor with a different junction. An LED inside an optocoupler obeys the same Ohm\u2019s law as a base-emitter junction.',
          'Stage 2 — the driver and coil, unchanged from the free lesson, because it is literally the same stage. The driver transistor, saturated, drops Vce(sat) ≈ 0.2 V, so the 70 Ω Songle coil sees 5 − 0.2 = 4.8 V and draws I = 4.8 / 70 = 68.571 mA. Check that against the datasheet pull-in before anything else: the relay is guaranteed to pull in at or below 75% of its nominal 5 V coil voltage, and 0.75 × 5 = 3.75 V. The coil\u2019s 4.8 V clears 3.75 V by over a volt — the relay switches decisively, not marginally. The stage\u2019s forced β is 68.571 / 4.300 ≈ 16 if you drive the base directly as in the free lesson; on the module, the optocoupler\u2019s phototransistor supplies the base current instead of your pin, but the coil-side numbers are identical.',
          'Stage 3 — the flyback diode\u2019s brief moment. While the relay is on, the diode across the coil is reverse-biased and carries nothing. At switch-off, the coil\u2019s inductance tries to keep its 68.571 mA flowing; the diode gives that current a circular path around the coil loop, where it fades as heat in the coil\u2019s own resistance. So the diode must be rated to carry roughly the coil current — about 69 mA briefly — which any 1N4148-class or 1N400x diode on these modules does amply. Three currents, three jobs: 3.850 mA of light-making at the input, 68.571 mA of magnet-making at the coil, ~69 mA of kick-absorbing at switch-off. If you can derive all three, you understand the module; the rest is wiring.',
        ],
      },
      {
        heading: 'JD-VCC: the jumper that decides whether "isolated" is true',
        paragraphs: [
          'Most one-channel modules give the coil side its own power pins, labelled JD-VCC and GND, plus a removable jumper linking JD-VCC to the module\u2019s VCC. That jumper is the whole isolation story, so read it carefully. Jumper FITTED (the way modules usually arrive): VCC and JD-VCC are one node. The optocoupler\u2019s LED side and the coil side both live on the Uno\u2019s 5 V rail, the grounds are common, and the optocoupler is decorative — the signal crosses by light, but power and ground cross by copper, so a coil-side fault still has a path home to your board. This mode is convenient for a quick demo and it is NOT isolation.',
          'Jumper REMOVED: now the wiring splits into two genuinely separate circuits. The LED side takes VCC and GND from the Uno, and IN from your pin. The coil side takes JD-VCC and its GND from a separate low-voltage supply — a bench supply, a second USB adapter, a battery pack — whose ground is NOT joined to the Uno\u2019s ground. The only thing crossing between the two circuits is light inside the optocoupler. Coil kicks, coil supply noise, and a coil-side short now stay on the coil side. That is the isolation the module advertises, and it exists only in this wiring.',
          'One budget consequence follows, and it is pure arithmetic from Lesson P1-1\u2019s discipline: with the jumper removed, the coil\u2019s 68.571 mA is drawn from the separate supply, not from the Uno\u2019s 5 V rail — the Uno\u2019s budget only carries the 3.850 mA opto input. With the jumper fitted, the Uno rail carries 3.850 + 68.571 ≈ 72.4 mA for the relay alone. Neither is wrong; they are different designs. Choose deliberately, and never describe the jumper-fitted wiring as isolated — in this course we say what is true.',
        ],
      },
      {
        heading: 'Contact ratings, read honestly — and the load we actually switch',
        paragraphs: [
          'Turn the relay over and the case prints its famous line: 10 A 250 VAC / 10 A 30 VDC. Read it the way the Songle datasheet means it. Those are approval ratings — the maximums the component was certified to inside a properly designed, enclosed, qualified product. The same datasheet quietly lists the working design limits below them: maximum switching power 240 W on the DC side (800 VA on AC), and lower currents for inductive loads. A rating printed on a case is a ceiling for a product designer working with enclosures, creepage distances and approvals — it is not a target, and it is never an invitation.',
          'Now the load this lesson actually switches, checked properly. A 12 V DC lamp drawing 2 A: its resistance is R = V / I = 12 / 2 = 6 Ω, and it dissipates P = V × I = 12 × 2 = 24 W. Test it against the DC contact rating — the DC rating, because the load is DC, and DC is the harsher case for contacts since the current never crosses zero to help extinguish the switching arc. Current: 2 A against a 10 A rating is a 5× margin. Voltage: 12 V against 30 V, inside. Power: 24 W against the 240 W maximum switching power, a 10× margin. Verdict: this low-voltage DC load sits honestly inside the datasheet\u2019s DC limits with real margin — that is what "reading a rating" means: compare like with like, on the DC line, and keep margin.',
          'Two more honest habits. First, margins shrink for awkward loads: a motor or a cold lamp filament draws a multiple of its running current at switch-on (inrush), so a load that "only" runs at 2 A may present far more at the instant the contacts close — another reason the 5× margin is the design, not luck. Second, contacts wear: every switch under load erodes them a little, faster with bigger currents and DC arcs, which is why a relay that clicks forever on a bench demo may still be the wrong part for a load switched every second for a year. Ratings, margins, duty — that is the complete reading.',
        ],
      },
      {
        heading: 'The mains line we do not cross — stated in full',
        paragraphs: [
          'This course\u2019s position on mains, stated in full, with nothing left implied: mains is never switched in this course. No lesson in this course — free or paid — presents a mains circuit, wires a mains load to relay contacts, or treats the relay\u2019s 250 VAC case printing as permission. Mains circuits in this app are simulation-only: they may appear inside the workbench simulator, where electrons are arithmetic and nobody can be hurt, and nowhere else. No mains wiring instructions exist in this course, and none are given — not in lessons, not in troubleshooting, not in answers to practice questions. If a project needs mains switching, it needs a qualified electrician and a certified, enclosed product designed for it; it does not need a hobby relay module and a tutorial.',
          'Why so absolute? Because the gap the printing hides is real. The 10 A 250 VAC figure certifies the relay component inside someone else\u2019s qualified design — with a proper enclosure, rated terminal blocks, creepage and clearance distances worked out against standards, strain relief, fusing, and an approvals process. A bare module on a breadboard has none of those things: its contact-to-pin spacing, its screw terminals and your jumper wires were never assessed as a mains assembly. The component can be honestly rated while the assembly you would build from it is honestly not. Both halves of that sentence matter.',
          'So the relay\u2019s career in this course is a good one, and entirely low-voltage: switching 12 V lamps, 5 V fans, pumps and locks from battery or adapter supplies, timed cycles, and automation where a mistake costs a blown fuse on a 12 V rail and a lesson learned — not more. Everything this lesson teaches — the module\u2019s internals, isolation, ratings, margins — transfers directly to reading any relay datasheet you will ever meet. The line is not a gap in the course. The line is part of the engineering.',
        ],
      },
      {
        heading: 'The sketch: P1S5_RelayTimer — active-LOW without the confusion',
        paragraphs: [
          'Most one-channel modules are active-LOW: pull IN down to GND and the optocoupler LED lights, the relay energises. That single fact causes more inverted-logic bugs than every other relay mistake combined — code that writes HIGH expecting "on" and gets a relay that is on at rest and off when commanded. The sketch below handles it the professional way: the active-LOW fact is stated exactly once, in the named constants RELAY_ON = LOW and RELAY_OFF = HIGH, and the rest of the code speaks only in RELAY_ON and RELAY_OFF. If you ever meet an active-HIGH module, you change two lines and no logic.',
          'Two more details earn their place. In setup(), the sketch writes RELAY_OFF before calling pinMode: a pin that comes up as an output at the wrong level would flash the relay at every reset, so the OFF level is loaded first. And the cycle is a plain timed one — 4 s on, 4 s off, with a Serial report each half-cycle — because this lesson\u2019s subject is the relay, not timing cleverness. The load on the contacts, per the sketch\u2019s own header and this whole lesson: a low-voltage DC load only.',
          'How this lesson was verified (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the Uno (2500 bytes of flash, 192 bytes of globals); the driver and coil currents were simulated on the app\u2019s own MNA solver and matched the hand calculations exactly (4.300 mA base-stage reference, 68.571 mA coil, 3.850 mA opto input with the typical 1.15 V LED drop); the 12 V lamp case was simulated and checked against the datasheet\u2019s DC rating. All results are simulated/computed — not bench-verified. No circuit was built on a bench for this lesson, and no mains circuit was presented or tested, by design.',
        ],
        code: `// P1S5_RelayTimer - timed switching of a relay MODULE, low-voltage DC only.
// Paid Lesson P1-5: Relays & Isolation.
//
// Wiring (control side): D7 -> module IN, module VCC -> 5 V, module GND -> GND.
// Most one-channel relay modules are ACTIVE-LOW: the relay energises when
// IN is pulled LOW. That fact is handled ONCE, here, through the named
// constants RELAY_ON / RELAY_OFF - the rest of the sketch never writes a
// raw HIGH or LOW to the relay pin, so the logic reads in plain words.
//
// Load side (contacts): COM and NO switch a LOW-VOLTAGE DC load only -
// in this course that means a 12 V DC lamp or a small 5 V DC fan, from
// its own low-voltage supply. NEVER mains: mains is never switched in
// this course, and no mains wiring is shown or described anywhere in it.
//
// The pin never carries the coil current. Inside the module, the IN
// signal drives an optocoupler LED (about 3.85 mA through its 1 kohm
// resistor on typical modules); the module's own transistor stage then
// carries the Songle coil's 68.571 mA from the module's supply pins.

const int relayPin = 7;
const int RELAY_ON = LOW;    // active-LOW module: LOW energises the relay
const int RELAY_OFF = HIGH;  // HIGH releases it

const unsigned long ON_TIME_MS = 4000;   // load on for 4 s
const unsigned long OFF_TIME_MS = 4000;  // load off for 4 s

unsigned long cycleCount = 0;

void setup() {
  Serial.begin(9600);
  // Set the OFF level BEFORE pinMode: on an active-LOW module, a pin
  // that wakes up LOW would flash the relay on at reset.
  digitalWrite(relayPin, RELAY_OFF);
  pinMode(relayPin, OUTPUT);
  Serial.println(F("P1S5 RelayTimer: LV DC load only, 4 s on / 4 s off"));
}

void loop() {
  cycleCount++;
  digitalWrite(relayPin, RELAY_ON);
  Serial.print(F("Cycle "));
  Serial.print(cycleCount);
  Serial.println(F(": relay ON (contacts COM-NO closed, LV DC load on)"));
  delay(ON_TIME_MS);

  digitalWrite(relayPin, RELAY_OFF);
  Serial.print(F("Cycle "));
  Serial.print(cycleCount);
  Serial.println(F(": relay OFF (load off)"));
  delay(OFF_TIME_MS);
}`,
      },
    ],
    diagrams: [
      {
        id: 'p1-l5-relay-module-chain',
        title: 'Inside the one-channel relay module: pin to contacts',
        caption:
          'Our own diagram specification for the module\u2019s signal chain: D7 lights the optocoupler LED (3.850 mA through 1 kΩ, typical module values), light alone crosses the isolation gap, the phototransistor drives the transistor stage from the free course (coil 68.571 mA at 4.8 V, pull-in 3.75 V), the flyback diode waits across the coil, and the Form C contacts switch a low-voltage DC load only. The JD-VCC jumper is drawn removed — the only wiring in which the isolation is real.',
        elements: [
          'Arduino pin D7 (signal only)',
          'Optocoupler input resistor 1 kΩ (module-typical)',
          'Optocoupler: LED + phototransistor, PC817-class (LED Vf ≈ 1.15 V typical)',
          'Driver transistor (Vce(sat) ≈ 0.2 V when saturated)',
          'Songle SRD-05VDC-SL-C coil: 70 Ω, 5 V nominal',
          'Flyback diode across the coil (band to the coil supply side)',
          'Form C contacts: COM / NO / NC',
          'Low-voltage DC load: 12 V DC lamp, 2 A (24 W)',
          'JD-VCC coil-side supply pins with jumper REMOVED',
        ],
        connections: [
          'D7 → 1 kΩ input resistor → optocoupler LED anode; LED cathode → Uno GND',
          'Optocoupler phototransistor → driver transistor base (no copper path back to D7)',
          'JD-VCC (separate LV supply) → coil top; coil bottom → driver transistor collector; transistor emitter → coil-side GND (NOT joined to Uno GND)',
          'Flyback diode across the coil, band toward JD-VCC',
          'Module VCC → Uno 5 V (LED side only, with jumper removed)',
          '12 V DC lamp supply + → COM; NO → lamp; lamp → supply − (contacts switch the load circuit, which shares nothing with the logic side)',
        ],
        labels: [
          'IN current 3.850 mA (pin\u2019s whole load)',
          'Isolation gap: signal crosses as light only',
          'Coil: 4.8 V, 68.571 mA',
          'Pull-in 3.75 V (75% of 5 V) — cleared by 1.05 V',
          'Flyback diode carries ≈ 69 mA briefly at switch-off',
          'Contacts: 2 A used of 10 A @ 30 V DC rating (5× margin)',
          'LOW-VOLTAGE DC LOAD ONLY — no mains, ever, in this course',
        ],
        formula: 'I_opto = (5 − 1.15) / 1 kΩ = 3.850 mA · I_coil = (5 − 0.2) / 70 Ω = 68.571 mA · coil 4.8 V ≥ pull-in 3.75 V',
      },
    ],
    workedExamples: [
      {
        title: 'Verify a module end to end: pin current, coil voltage, pull-in',
        given: [
          'Module input resistor 1 kΩ (module-typical), optocoupler LED Vf ≈ 1.15 V (typical class value)',
          'Songle coil 70 Ω, nominal 5 V; driver Vce(sat) ≈ 0.2 V (the free lesson\u2019s stage)',
          'Datasheet pull-in: ≤ 75% of nominal coil voltage',
          'Pin guidance from the free course: 20 mA per pin',
        ],
        steps: [
          'Step 1 — pin current: the pin feeds only the optocoupler LED. I = (5 − 1.15) V / 1000 Ω = 3.85 / 1000 = 3.850 mA. Check: 3.850 mA ≪ 20 mA guidance ✓.',
          'Step 2 — coil voltage: the saturated driver drops ≈ 0.2 V, so the coil sees 5 − 0.2 = 4.8 V.',
          'Step 3 — coil current: I = 4.8 V / 70 Ω = 68.571 mA, drawn from the module supply pins (JD-VCC side), never from the pin.',
          'Step 4 — pull-in check: 75% of 5 V = 3.75 V. The coil\u2019s 4.8 V exceeds it by 4.8 − 3.75 = 1.05 V ✓ — decisive switching, matching the datasheet\u2019s ≤ 10 ms operate class.',
          'Step 5 — sanity: the numbers are the free lesson\u2019s stage numbers (68.571 mA, 4.8 V) with a lighter pin load (3.850 mA instead of 4.300 mA), because the optocoupler replaced the direct base drive. Same coil side, kinder logic side.',
        ],
        answer: 'Pin supplies 3.850 mA (opto LED); coil sees 4.8 V and draws 68.571 mA from the coil-side supply; 4.8 V > 3.75 V pull-in by 1.05 V ✓',
      },
      {
        title: 'Judge a proposed load against the contact ratings',
        given: [
          'Proposed load: a 12 V DC lamp drawing 2 A (low-voltage DC, from its own 12 V supply)',
          'Songle datasheet DC contact rating: 10 A @ 30 V DC; maximum switching power 240 W (DC)',
          'The case also prints 10 A @ 250 V AC — an approval rating, not this course\u2019s business',
        ],
        steps: [
          'Step 1 — model the load: R = V / I = 12 / 2 = 6 Ω. Power: P = V × I = 12 × 2 = 24 W.',
          'Step 2 — simulate to confirm the model: the app\u2019s MNA solver on 12 V across 6 Ω returns 2000.000 mA = 2.000 A and 24 W — the model and the arithmetic agree.',
          'Step 3 — compare on the DC line (the load is DC, so the DC rating governs): current margin 10 A / 2 A = 5×; voltage 12 V < 30 V ✓; switching power 24 W < 240 W, a 10× margin ✓.',
          'Step 4 — state the scope in the same breath: this verdict covers a 12 V DC lamp only. It says nothing about AC loads and nothing about mains, which this course never switches.',
        ],
        answer: '12 V DC 2 A lamp (6 Ω, 24 W): PASS against the DC contact rating with 5× current margin and 10× switching-power margin — low-voltage DC only',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The relay is ON at rest and turns OFF when the code says "on"',
        likelyCause: 'The module is active-LOW and the sketch writes raw HIGH for on — the logic is inverted, the module is fine',
        fix: 'Route every write through named constants (RELAY_ON = LOW, RELAY_OFF = HIGH, as in P1S5_RelayTimer) and write the OFF level before pinMode in setup() so resets do not flash the relay',
      },
      {
        symptom: 'The relay clicks weakly, chatters, or the Uno resets when it switches',
        likelyCause: 'The coil\u2019s 68.571 mA plus everything else on the rail exceeds what the supply can hold, so the rail sags at switch-on — usually the jumper is fitted and a weak USB port is feeding the coil too',
        fix: 'Power the coil side properly: remove the JD-VCC jumper and feed JD-VCC from a separate low-voltage supply sized for the coil current, or use a supply with real margin; re-check the rail budget with the coil\u2019s 68.571 mA included',
      },
      {
        symptom: 'The module is claimed to be "isolated" but coil faults still reset the Uno',
        likelyCause: 'The JD-VCC jumper is fitted (or the two grounds are joined somewhere), so both sides share power and ground — the optocoupler is present but the isolation is not',
        fix: 'Remove the jumper, power JD-VCC from its own supply, and do NOT join the coil-side ground to the Uno ground; the only bridge left should be light inside the optocoupler',
      },
      {
        symptom: 'Contacts weld shut or pit quickly on a load "well under 10 A"',
        likelyCause: 'The running current was compared, but not the switch-on inrush or the load type: motors and cold filaments surge at closing, and DC arcs erode contacts faster than AC',
        fix: 'Rate the load by its surge and its DC behaviour, keep generous margin (this lesson\u2019s example keeps 5×), and choose a relay whose DC rating — not the case\u2019s biggest number — covers the real load',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A relay module\u2019s optocoupler LED (Vf ≈ 1.15 V typical) is fed from a 5 V pin through 1 kΩ, and its Songle coil (70 Ω) is driven by a saturated transistor dropping 0.2 V. What current does the pin supply, what current does the coil draw, and does the coil clear its 3.75 V pull-in?',
        answer:
          'Pin: (5 − 1.15) / 1000 = 3.850 mA — the pin only lights the optocoupler. Coil: it sees 5 − 0.2 = 4.8 V, so (5 − 0.2) / 70 = 68.571 mA from the coil-side supply. Pull-in: 4.8 V > 3.75 V (75% of 5 V) by 1.05 V — yes, decisively. (Simulated/computed values, not bench-verified.)',
      },
      {
        question:
          'The relay case prints "10 A 250 VAC". A friend proposes switching a mains lamp with the module, "well under the rating". What does this course say, in full?',
        answer:
          'No. Mains is never switched in this course; mains circuits are simulation-only in this app; and no mains wiring instructions exist or are given. The 250 VAC print is a component approval rating for a qualified, enclosed product design — not permission for a bare module. In this course the contacts switch low-voltage DC loads only (for example the 12 V DC 2 A lamp verified in this lesson, 5× inside the 10 A @ 30 V DC rating).',
      },
    ],
    circuitTests: [
      {
        circuit: 'Relay module driver reference stage — base branch (pin 5 V → 1 kΩ → Vbe 0.7 V model): the free lesson\u2019s stage the module\u2019s output side reproduces',
        method: 'MNA simulation (app solver)',
        expected: 'Base current 4.300 mA — hand: (5 − 0.7) / 1000 = 4.300 mA; the pin-class input never sees the coil current',
        simulated: '4.300 mA (MNA, node B at 0.7 V) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Songle SRD-05VDC-SL-C coil branch (5 V rail → 70 Ω coil → Vce(sat) 0.2 V model)',
        method: 'MNA simulation (app solver)',
        expected: 'Coil current 68.571 mA at 4.8 V — hand: (5 − 0.2) / 70 = 68.571 mA; 4.8 V ≥ 3.75 V pull-in (75% of 5 V, datasheet)',
        simulated: '68.571 mA (MNA, coil at 4.800 V) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Optocoupler input branch (5 V → 1 kΩ module-typical resistor → PC817-class LED, Vf 1.15 V typical model)',
        method: 'MNA simulation (app solver) + computed trace',
        expected: 'Input current 3.850 mA — hand: (5 − 1.15) / 1000 = 3.850 mA; JD-VCC scrutiny: jumper removed + separate coil supply = real isolation; jumper fitted = none',
        simulated: '3.850 mA (MNA, LED node at 1.15 V) — simulated with a typical Vf, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Contact load case: 12 V DC lamp modelled as 6 Ω (2 A, 24 W) switched by the contacts',
        method: 'MNA simulation (app solver) + datasheet scrutiny',
        expected: 'Load current 2.000 A, 24 W — hand: 12 / 6 = 2 A; vs DC contact rating 10 A @ 30 V DC: 5× current margin; 24 W < 240 W max switching power',
        simulated: '2000.000 mA = 2.000 A, 24 W (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Mains switching — scrutiny record',
        method: 'Datasheet scrutiny',
        expected: 'No mains circuit presented or tested, by design: mains is never switched in this course, mains is simulation-only in this app, no mains wiring instructions exist or are given',
        simulated: 'None — no mains circuit was simulated or built; the absence is the design decision, recorded here as the circuit-test record for this case',
        verdict: 'PASS',
      },
    ],
  },
};
