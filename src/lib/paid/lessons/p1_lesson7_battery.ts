import type { PaidLesson } from '../paidLessons';

/**
 * Paid Module P1, Lesson 7 — Battery Power & Runtime Maths.
 * Sketch P1S7_BatterySleep compile-verified with arduino-cli
 * (arduino:avr 1.8.8, Uno): 3950 bytes flash, 202 bytes globals.
 * Circuit tests: sim-worker4.ts (app MNA solver + computed traces) —
 * ALL results simulated/computed, never bench-verified.
 * Cell capacity (2600 mAh), whole-board sleep draw (~30 mA) and bare-chip
 * sleep figures are labelled typical/class values in the text, per the
 * brief's honesty rules.
 */
export const P1_LESSON_7: PaidLesson = {
  id: 'p1-battery-runtime',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'Battery Power & Runtime Maths',
  description:
    'Power a project from a single Li-ion cell without lying to yourself: the safety rules stated plainly, capacity-versus-load runtime maths with honest derating, how to read the cell voltage through a divider, what sleep modes really save on a whole board (and the board-versus-chip trap), and solar charging scoped by energy, not by panel wattage.',
  isFixture: false,
  extendsFreeLessons: ['ard-uno-pinout-specs', 'ard-analog-input-adc'],
  estimatedMinutes: 50,
  body: {
    objectives: [
      'State the Li-ion/LiPo safety rules and apply them: charge only with a proper charger/protection circuit, never short or puncture a cell, and stop using a cell that swells or gets hot.',
      'Predict battery runtime from capacity and load current, then derate the ideal answer (× 0.8) and explain why the derating exists.',
      'Read a cell voltage through a 100 kΩ/100 kΩ divider, convert counts to cell volts and an approximate percentage, and compute what the divider itself drains.',
      'Explain the board-versus-chip sleep trap with numbers, and judge a solar setup by daily energy (Wh/day) on both sides of the ledger.',
    ],
    sections: [
      {
        heading: 'One cell, honestly described — and the safety rules first',
        paragraphs: [
          'A single lithium-ion (Li-ion) or lithium-polymer (LiPo) cell is a 3.7 V nominal source: about 4.2 V fresh off the charger, falling through its working life, and effectively empty around 3.0 V. That sloping voltage is the first difference from the tidy 5 V rail of the earlier lessons — a battery project must be designed for a moving supply, and anything that reads the battery (this lesson\u2019s divider) is really reading where on that slope the cell currently sits.',
          'SAFETY RULES — stated plainly, because they are not optional. (1) Charge a Li-ion/LiPo cell ONLY with a proper charger or a charge/protection board made for it — never from a bare 5 V rail, never from an Arduino pin, never "just for a few minutes". (2) Never short-circuit a cell, and never puncture, crush or bend one; the energy inside is released as fire if it escapes all at once. (3) If a cell swells, hisses, smells sweet/chemical, or gets hot in normal use, stop using it immediately, move it away from anything flammable if that is safe to do, and dispose of it as hazardous/electronic waste — do not charge it again "to check". (4) Use cells with a protection circuit (or a holder/board that provides one) so over-discharge and short circuits are cut off by hardware, not by your attention. Everything else in this lesson is maths; this paragraph is the part that keeps you safe.',
          'Capacity is measured in milliamp-hours (mAh): a 2600 mAh cell can, in the ideal textbook sense, deliver 2600 mA for 1 hour, 260 mA for 10 hours, or 26 mA for 100 hours — the product current × time is the same. The 2600 mAh figure used throughout this lesson is a TYPICAL value for a quality 18650 cell, labelled as such: real cells vary by brand and age, and cheap cells frequently deliver far less than their printed claim. Treat every capacity printed on a wrapper as a claim to be derated, not a promise.',
        ],
      },
      {
        heading: 'Runtime maths: capacity divided by load, then derated',
        paragraphs: [
          'The ideal runtime is one division: runtime (hours) = capacity (mAh) ÷ load (mA). For the typical 2600 mAh cell: at a 120 mA load, 2600 ÷ 120 = 21.7 h ideal. At 40 mA, 2600 ÷ 40 = 65 h ideal. At an 8 mA duty-cycled average, 2600 ÷ 8 = 325 h ideal. Every one of those numbers is optimistic, because the ideal model assumes the cell hands over every milliamp-hour at a voltage your circuit can use, at a comfortable temperature, when new.',
          'So we derate. Multiply the ideal runtime by 0.8 — a working factor that absorbs the unusable tail of the discharge (your circuit stops long before the cell reaches a true, damaging 0%), cell ageing, and temperature effects. The honest table becomes: 120 mA → 21.7 h ideal → ≈ 17.3 h expected; 40 mA → 65 h → ≈ 52 h; 8 mA average → 325 h → ≈ 260 h, which is 260 ÷ 24 ≈ 10.8 days. These are computed figures (circuit test L7a), not measurements — and the × 0.8 is exactly the kind of honesty that separates a runtime estimate from a runtime advertisement.',
          'The load figure must be the AVERAGE current, and averaging is where duty-cycling earns its keep. A node that draws 120 mA while awake but is awake only briefly can average single-digit milliamps — which is why the next sections pair this maths with sleep. But the average must be computed over the whole cycle, awake and asleep currents both included, with the asleep current being the real one for your hardware. That qualification is the subject of the sleep section, and it is where most published "runs for a year!" claims quietly cheat.',
        ],
      },
      {
        heading: 'Reading the battery: a divider, the ADC, and sketch P1S7',
        paragraphs: [
          'The free Analog Input lesson taught the ADC transfer: count = Vin × 1024 / Vref, one step (LSB) = 4.88 mV at a 5 V reference. A cell at 4.2 V cannot be read carelessly on a project whose own rail may sit below the cell voltage, so we halve it first with two equal resistors — 100 kΩ over 100 kΩ — the divider from Circuit Theory Ch. 4 with the split point fixed at exactly one half. The app\u2019s MNA solver confirms the design (circuit test L7b): at 4.2 V the A0 node sits at 2.100 V; at 3.3 V it sits at 1.650 V, whose transfer value is 1.65 × 1024 ÷ 5 = 337.9 — count ≈ 338. The sketch undoes the halving in code: cell volts = count × 5.0 ÷ 1023 × 2.',
          'The divider itself is a load, and an honest design counts it: 4.2 V across 200 kΩ total draws 4.2 ÷ 200,000 = 0.000021 A = 21 µA, continuously, asleep or awake — the solver\u2019s branch current agrees (0.021 mA). Against a 120 mA load that is nothing; against an 8 mA average budget it is 21 µA of your 8000 µA, still small — but it is why we use 100 kΩ resistors and not 1 kΩ (which would drain 2.1 mA forever and swamp a sleep budget). High-value dividers trade a little ADC source resistance for a lot of battery life; the free ADC lesson\u2019s source-resistance discussion tells you why 50 kΩ of Thévenin resistance at the node still reads honestly for a slow battery signal, especially with the sketch\u2019s 8-sample average.',
          'Sketch P1S7_BatterySleep below is the complete instrument: it averages 8 conversions, reports volts and a percentage, warns below 3.3 V, then puts the chip into power-down sleep, waking on the watchdog timer roughly every 8 s and reporting about every 32 s. The percentage is a straight line between 3.0 V (0%) and 4.2 V (100%) — the sketch says so in its comments and the serial text says "linear estimate", because a real Li-ion discharge curve is not a straight line: it sags early, sits on a long plateau, then falls off a cliff. Treat the percentage as a planning gauge, never as a fuel gauge.',
        ],
        code: "// P1S7_BatterySleep \u2014 Paid Module P1, Lesson 7 (Battery Power & Runtime Maths).\n// Reads a single Li-ion cell through a 100k/100k divider on A0, reports\n// volts and an approximate charge %, then sleeps in power-down mode.\n// The watchdog timer wakes the chip roughly every 8 seconds; after a\n// set number of wakes the sketch measures and reports again.\n// Core avr-libc only: avr/sleep.h + avr/wdt.h. No external libraries.\n//\n// WIRING: cell + -> 100k -> A0 node -> 100k -> GND; cell - -> GND.\n// The divider halves the cell voltage: 4.2 V -> 2.1 V at A0, and it\n// drains 4.2 V / 200k = 21 uA continuously (see the lesson maths).\n// HONEST NOTE (taught in the lesson): on a whole Uno BOARD, sleep saves\n// far less than the bare chip's datasheet figure, because the USB-serial\n// chip, regulator and power LED keep drawing current. The deep saving\n// numbers belong to a bare ATmega328P design, not to this board.\n\n#include <avr/sleep.h>\n#include <avr/wdt.h>\n\nconst int batteryPin = A0;\nconst float dividerRatio = 2.0;      // 100k over 100k: cell volts = node volts x 2\nconst float emptyVolts = 3.0;        // taught discharge floor for one Li-ion cell\nconst float fullVolts = 4.2;         // fully charged single Li-ion cell\nconst int wakesPerReport = 4;        // 4 x ~8 s watchdog wakes = ~32 s between reports\n\nvolatile int wakeCount = 0;\n\n// Watchdog interrupt: just count the wake. Keep ISRs tiny.\nISR(WDT_vect) {\n  wakeCount++;\n}\n\n// Arm the watchdog as an INTERRUPT (not a reset) at its longest\n// timeout, about 8 seconds on the ATmega328P.\nvoid armWatchdog() {\n  cli();\n  wdt_reset();\n  // Enter watchdog configuration mode (WDCE + WDE), then set:\n  // WDIE = interrupt enable, prescaler 1001 = ~8 s timeout.\n  WDTCSR |= (1 << WDCE) | (1 << WDE);\n  WDTCSR = (1 << WDIE) | (1 << WDP3) | (1 << WDP0);\n  sei();\n}\n\nvoid sleepOneWatchdogPeriod() {\n  set_sleep_mode(SLEEP_MODE_PWR_DOWN);   // deepest sleep: clocks stopped\n  sleep_enable();\n  sleep_mode();                          // chip sleeps here until the WDT wakes it\n  sleep_disable();                       // first thing after waking\n}\n\nfloat readBatteryVolts() {\n  // Average 8 conversions to quiet the reading (one conversion ~104 us).\n  long total = 0;\n  for (int i = 0; i < 8; i++) {\n    total += analogRead(batteryPin);\n  }\n  float count = total / 8.0;\n  float nodeVolts = count * 5.0 / 1023.0;   // ADC transfer, Vref = 5 V\n  return nodeVolts * dividerRatio;          // undo the divider\n}\n\nint batteryPercent(float volts) {\n  // A straight line between empty and full. The lesson is explicit:\n  // a real Li-ion discharge curve is NOT a straight line, so this is\n  // an estimate for planning, never a fuel gauge.\n  float pct = (volts - emptyVolts) * 100.0 / (fullVolts - emptyVolts);\n  if (pct < 0.0) pct = 0.0;\n  if (pct > 100.0) pct = 100.0;\n  return (int)(pct + 0.5);\n}\n\nvoid reportBattery() {\n  float volts = readBatteryVolts();\n  Serial.print(F(\"Battery: \"));\n  Serial.print(volts, 2);\n  Serial.print(F(\" V, approx \"));\n  Serial.print(batteryPercent(volts));\n  Serial.println(F(\" % (linear estimate)\"));\n  if (volts < 3.3) {\n    Serial.println(F(\"LOW: recharge soon - do not run a Li-ion cell flat.\"));\n  }\n}\n\nvoid setup() {\n  Serial.begin(9600);\n  Serial.println(F(\"P1S7 BatterySleep: report, then power-down between watchdog wakes.\"));\n  reportBattery();\n  armWatchdog();\n}\n\nvoid loop() {\n  sleepOneWatchdogPeriod();\n  if (wakeCount >= wakesPerReport) {\n    wakeCount = 0;\n    reportBattery();\n  }\n}\n",
      },
      {
        heading: 'Sleep modes and the board-versus-chip trap',
        paragraphs: [
          'The ATmega328P\u2019s deepest sleep, power-down, stops nearly everything: the datasheet figure for the BARE CHIP is in the microamp class (µA class — fractions of a microamp to a few microamps depending on whether the watchdog is running). If you run the runtime maths with a bare-chip figure, you get fantasy numbers: 2600 mAh at even 0.1 mA would be 26,000 hours. This is the single most common honesty failure in battery-project write-ups.',
          'Your project, however, is not a bare chip. A whole Uno board asleep still feeds its USB-serial bridge chip, the losses of its voltage regulator, and its power LED — none of which sleep just because the main chip does. The whole-board sleep draw of an Uno-class board is TENS OF MILLIAMPS class; this lesson uses ≈ 30 mA as the labelled board-typical class figure. Run the honest sum (circuit test L7c): 2600 ÷ 30 = 86.7 h ideal, × 0.8 ≈ 69.3 h — about three days, not years. Sleeping an Uno still helps (it removes the awake processing current and lets you duty-cycle sensors and radios), but the floor is set by the board, not the chip.',
          'The way out, when runtime truly matters, is architectural: a bare ATmega328P on a purpose-built board (no USB bridge, no power LED, a regulator chosen for tiny quiescent current) can honestly approach the datasheet sleep figures — that is a later-module build. For this lesson the rule is simpler: do sleep maths with the number that describes the hardware you actually have. If a figure came from a chip datasheet and your project is a board, the figure does not describe your project.',
        ],
      },
      {
        heading: 'Solar charging, honestly scoped',
        paragraphs: [
          'Solar promises collapse the moment you compare energies instead of wattages. Work both sides in watt-hours per day (circuit test L7d). The load side: a 5 V, 120 mA project running 24 h a day uses 5 × 0.120 × 24 = 14.4 Wh/day. The panel side: a panel\u2019s rated watts are its output under ideal test sun, not a daily total. With 4 peak-sun-hours (a labelled typical planning figure for a decent day — your location and season move it a lot) a 5 W panel harvests 5 × 4 = 20 Wh before losses; multiply by a 0.7 system factor for the charge controller, conversion and battery round-trip and you get 14.0 Wh/day delivered.',
          '14.0 Wh/day harvested against 14.4 Wh/day used: the 5 W panel does NOT quite carry this load — the battery makes up a 0.4 Wh/day deficit and slowly empties. The honest conclusions are the ones this lesson teaches: size the panel up (a 10 W class panel doubles the harvest to ≈ 28 Wh/day, a comfortable margin), or cut the load\u2019s energy with duty-cycling (the same 120 mA load at a 40 mA average uses 4.8 Wh/day and the 5 W panel carries it easily), or accept a defined number of sunless days from the battery and say so. What you may not do is divide panel watts by load watts and declare victory — energy per day is the only honest currency.',
          'And the safety rule from section 1 applies unchanged: solar feeds the cell through a proper charge controller/charger made for Li-ion. A panel wired straight to a cell is not a solar charger; it is an uncontrolled current source connected to the one component in your project that can catch fire.',
        ],
      },
      {
        heading: 'How this lesson was validated',
        paragraphs: [
          'Every circuit and number in this lesson was tested in a virtual environment before publication, per this course\u2019s circuit-test rule. The battery-sense divider was simulated on this app\u2019s own MNA solver (node voltages and divider drain agree with the hand calculations to the digit). The runtime table, the sleep comparison and the solar ledger are computed traces of the exact figures taught, with hand-computed expected values written down before the computation ran. The sketch was compile-verified with arduino-cli for the Uno (Arduino AVR core). All results are simulated/computed — nothing in this lesson was bench-verified, and no runtime quoted here is a measurement of a real cell on a real bench.',
          'Values that come from classes of hardware rather than one measured unit are labelled where they are used: the 2600 mAh cell capacity is typical for a quality 18650, the ≈ 30 mA whole-board sleep draw is a board-typical class figure, the bare-chip sleep current is a datasheet µA-class figure, and 4 peak-sun-hours is a planning figure that varies with place and season. If your hardware differs, redo the same divisions with your numbers — the method is the lesson.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p1-l7-battery-sense-divider',
        title: 'Battery sense divider and sleep system (our own diagram spec)',
        caption:
          'A single Li-ion cell feeds the project and is watched through a 100 kΩ/100 kΩ divider on A0; the sketch sleeps in power-down between watchdog wakes. Simulated on the app\u2019s MNA solver: node 2.100 V at a 4.2 V cell, divider drain 21 µA. Simulated/computed — not bench-verified.',
        elements: [
          'Li-ion cell, 3.0–4.2 V (nominal 3.7 V), with protection, labelled with the safety rules',
          'R1 = 100 kΩ (cell + to A0 node)',
          'R2 = 100 kΩ (A0 node to GND)',
          'A0 analog input of the Uno (10-bit ADC, Vref = 5 V)',
          'Uno in power-down sleep, watchdog wake ≈ every 8 s',
        ],
        connections: [
          'Cell + -> R1 (100 kΩ) -> node SENSE',
          'Node SENSE -> R2 (100 kΩ) -> GND',
          'Node SENSE -> A0',
          'Cell − -> GND (common ground with the Uno)',
          'Cell + also feeds the project load (through its own proper power path)',
        ],
        labels: [
          'Cell: 4.2 V full / 3.3 V low-warning / 3.0 V empty',
          'SENSE node: 2.10 V at 4.2 V cell; 1.65 V at 3.3 V cell (≈ 338 counts)',
          'Divider drain: 21 µA at 4.2 V — it never sleeps',
          'Sleep floor is set by the whole board (≈ 30 mA class), not the bare chip (µA class)',
        ],
        formula: 'V_SENSE = V_cell × 100k / (100k + 100k) = V_cell / 2   ·   runtime ≈ (capacity mAh ÷ load mA) × 0.8',
      },
    ],
    workedExamples: [
      {
        title: 'Runtime for a 40 mA data logger, derated honestly',
        given: [
          'Cell: typical quality 18650, 2600 mAh (labelled typical value)',
          'Logger average load: 40 mA (measured-class figure for the design exercise)',
          'Derating factor taught in this lesson: × 0.8',
          'Battery-sense divider drain from circuit test L7b: 21 µA',
        ],
        steps: [
          'Step 1: Ideal runtime = capacity ÷ load = 2600 mAh ÷ 40 mA = 65 h.',
          'Step 2: Derate: 65 h × 0.8 = 52 h expected — about 2.2 days.',
          'Step 3: Add the divider\u2019s own drain to the load: 40 mA + 0.021 mA = 40.021 mA. Recomputed ideal runtime = 2600 ÷ 40.021 = 64.97 h — the divider costs about 2 minutes of runtime here. Negligible at this load, which is exactly why we check rather than assume.',
          'Step 4: Sanity-check the trap: had we used a bare-chip sleep fantasy or forgotten derating, we would have promised 65 h or far more; the honest promise is ≈ 52 h.',
        ],
        answer: '≈ 52 h of honest runtime (65 h ideal × 0.8), with the sense divider\u2019s 21 µA included and shown to cost only ~2 minutes at this load. Computed — not bench-verified.',
      },
      {
        title: 'From an ADC count to cell volts and an approximate percentage',
        given: [
          'analogRead on A0 returns 338 counts (the circuit test L7b operating point)',
          'ADC transfer from the free Analog Input lesson: volts at pin = count × 5.0 ÷ 1023',
          'Divider ratio: cell volts = pin volts × 2 (100 kΩ over 100 kΩ)',
          'Linear percentage model taught in this lesson: 3.0 V = 0%, 4.2 V = 100%',
        ],
        steps: [
          'Step 1: Pin volts = 338 × 5.0 ÷ 1023 = 1690 ÷ 1023 = 1.652 V — matching the solver\u2019s 1.650 V node at a 3.3 V cell (the small difference is the count\u2019s 1-LSB band, 4.88 mV at the pin).',
          'Step 2: Cell volts = 1.652 × 2 = 3.30 V.',
          'Step 3: Percentage = (3.30 − 3.0) ÷ (4.2 − 3.0) × 100 = 0.30 ÷ 1.2 × 100 = 25%.',
          'Step 4: Act on it: 3.30 V is the sketch\u2019s low-warning level — the project should finish its work, save its data, and call for a recharge rather than running the cell flat.',
        ],
        answer: 'Count 338 → 1.65 V at A0 → 3.30 V at the cell → ≈ 25% on the linear estimate, and the low-battery warning applies. Computed from the ADC transfer — not bench-verified.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Runtime is a fraction of the calculated value',
        likelyCause: 'The load figure used in the division was the awake current, a bare-chip sleep figure, or an un-derated ideal — or the cell delivers far less than its printed capacity (common with cheap cells).',
        fix: 'Recompute with the true average current (awake and asleep, whole board), apply the × 0.8 derating, and treat an unverified cell\u2019s printed mAh as a claim: assume less until a timed run proves otherwise.',
      },
      {
        symptom: 'Battery percentage jumps around or reads far from the cell\u2019s real state',
        likelyCause: 'The linear 3.0–4.2 V percentage model meeting the real discharge curve\u2019s long plateau — most of the cell\u2019s life sits between about 3.6 V and 3.9 V, so small voltage noise becomes large percentage swings; a noisy divider node adds to it.',
        fix: 'Average more samples (the sketch already averages 8), keep the divider node short and away from motor/servo wiring, and use the percentage only as a planning gauge with wide low-battery margins.',
      },
      {
        symptom: 'The board resets or the cell protection trips when a load switches on',
        likelyCause: 'A load surge (motor start, servo stall) drags the cell voltage down through the protection or brown-out threshold — the cell and its protection board have current limits just like a regulator does.',
        fix: 'Give surge loads their own suitable supply path or a cell/protection board rated for the surge, add bulk capacitance across the load rail where the earlier decoupling lesson prescribes it, and never "solve" it by bypassing the protection circuit.',
      },
      {
        symptom: 'Cell becomes warm, swollen or smells sweet during charging',
        likelyCause: 'Cell damage, a failed or wrong charger, or an internal short — a cell in this state is a fire risk, not a debugging problem.',
        fix: 'Stop charging immediately, unplug if safe, move the cell away from flammables if safe to do so, and dispose of it as hazardous/electronic waste. Never charge it again to "check".',
      },
    ],
    practiceQuestions: [
      {
        question: 'A project averages 65 mA from the typical 2600 mAh cell used in this lesson. What runtime do you honestly promise, and what two corrections separate that promise from the naive answer?',
        answer: 'Ideal: 2600 ÷ 65 = 40 h. Derated: 40 × 0.8 = 32 h — the honest promise is ≈ 32 h. The two corrections are (1) using the true average current over the whole duty cycle (not just the awake figure) and (2) applying the × 0.8 derating for the unusable discharge tail, ageing and temperature instead of quoting the ideal division.',
      },
      {
        question: 'A write-up claims an Uno-based node "sleeps at 5 µA, so a 2600 mAh cell lasts 59 years". Find the flaw and give the honest order of magnitude.',
        answer: 'The 5 µA figure is a bare-ATmega328P datasheet class number; a whole Uno board asleep still feeds its USB-serial chip, regulator losses and power LED — tens of mA class (≈ 30 mA class figure in this lesson). Honest maths: 2600 ÷ 30 ≈ 86.7 h ideal, ≈ 69 h derated — days, not years. Sleep figures must describe the hardware actually deployed.',
      },
    ],
    circuitTests: [
      {
        circuit: 'Runtime table — typical 2600 mAh 18650 cell at 120 mA, 40 mA and 8 mA duty-cycled average loads',
        method: 'arithmetic (computed trace)',
        expected: '120 mA → 21.7 h ideal, ≈17.3 h derated; 40 mA → 65 h ideal, ≈52 h derated; 8 mA → 325 h ideal, ≈260 h (10.8 days) derated',
        simulated: 'Computed: 120 mA → 21.7 h / 17.3 h; 40 mA → 65.0 h / 52.0 h; 8 mA → 325.0 h / 260.0 h (10.83 days). Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Battery-sense divider 100 kΩ/100 kΩ on A0 (sketch P1S7 wiring)',
        method: 'MNA simulation (app solver)',
        expected: 'At 4.2 V cell: node 2.10 V, divider drain 21 µA. At 3.3 V cell: node 1.65 V, transfer value 337.9 → count ≈338',
        simulated: 'Node 2.100 V with branch current 0.021 mA (21 µA) at 4.2 V; node 1.650 V, transfer value 337.9 counts (≈338) at 3.3 V. Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Sleep-reality scrutiny — whole Uno board asleep vs bare ATmega328P power-down figure',
        method: 'datasheet scrutiny + arithmetic',
        expected: 'Whole-board sleep draw is tens-of-mA class (≈30 mA class figure): 2600 mAh → ≈86.7 h ideal, ≈69.3 h derated — not the years a bare-chip µA-class figure implies',
        simulated: 'Computed: 2600 ÷ 30 mA = 86.7 h ideal, 69.3 h derated; a bare-chip µA figure would over-promise by roughly 1000×. Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Solar ledger — 5 V × 120 mA continuous load vs 5 W panel, 4 peak-sun-hours, 0.7 system factor',
        method: 'arithmetic (computed trace)',
        expected: 'Load 14.4 Wh/day vs panel ≈14.0 Wh/day delivered → marginal: size the panel up or duty-cycle the load',
        simulated: 'Computed: load 14.4 Wh/day, panel 14.0 Wh/day, shortfall 0.4 Wh/day — conclusion confirmed as taught. Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
