// src/lib/paid/lessons/p1_lesson1_powering.ts
//
// Paid Module P1, Lesson 1 — Powering Projects Properly.
// SERVER-SIDE DATA ONLY (see ../paidLessons.ts): this file must never be
// imported from client code. Sketch P1S1_VccMonitor below is byte-identical
// to the compiled .ino in the authoring audit folder (trimmed-end equality).
// All circuit results in this lesson are simulated/computed — never
// bench-verified — and are labelled as such in the text.

import type { PaidLesson } from '../paidLessons';

export const P1_LESSON_1: PaidLesson = {
  id: 'p1-powering-projects',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'Powering Projects Properly: rails, regulators & current budgets',
  description:
    'Why the Uno onboard regulator overheats, how to choose between USB power, a 7805 and a buck converter, and how to sum a project current budget on paper before wiring anything. Includes the bandgap Vcc-monitor sketch and MNA-verified budget circuits.',
  isFixture: false,
  extendsFreeLessons: ['ard-uno-pinout-specs', 'ard-what-is-arduino'],
  estimatedMinutes: 45,
  body: {
    objectives: [
      'Explain, with the heat equation P = (Vin − Vout) × I, why the Uno onboard regulator overheats, and predict whether a given input voltage and load current are sustainable.',
      'Choose between USB power, a 7805 linear regulator and a buck converter (LM2596 class) for a stated load, defending the choice with heat numbers.',
      'Write a complete current budget for a project on paper — every load with an allowance, the moving total and the worst-case total — before wiring anything.',
      'Measure the board own Vcc from inside a sketch using the internal bandgap reference, and interpret a sagging rail as a power problem rather than a code problem.',
    ],
    sections: [
      {
        heading: 'Power is a design decision, not an afterthought',
        paragraphs: [
          'Free Lesson 2 (The Uno Pinout & Specifications) drew the Uno power tree: USB feeds 5 V directly, while the barrel jack or VIN at 7–12 V passes through the onboard regulator to become the 5 V rail. Free Lesson 1 introduced the board itself. This paid lesson takes the next step the free course deliberately left open: what happens to that power tree when a real project — a servo, a distance sensor, a backlit display — hangs off the rail, and how to know in advance whether the supply will cope.',
          'Almost every mysterious project failure is a power failure wearing a disguise. The board resets when the servo moves. The display flickers when the motor starts. The sketch that ran perfectly on the bench dies in the finished robot. In each case the code is innocent: the rail sagged, the regulator overheated, or the budget was simply never added up. Chapter 2 of the free Circuit Theory course gave you the quantities behind this — voltage, current and power, P = V × I. Here we apply them to the three questions every project must answer before wiring: where does the 5 V come from, how much heat does making it cost, and how much current will the project actually ask for?',
          'The working rule of this lesson, and of the whole module: add it up on paper first. A current budget takes five minutes with a pencil. Debugging a collapsing rail inside a finished build takes a weekend.',
        ],
      },
      {
        heading: 'The onboard regulator: input voltage times load current equals heat',
        paragraphs: [
          'A linear regulator — the type on the Uno, and the classic 7805 — makes a lower voltage by dropping the difference across itself, like a smart, self-adjusting resistor. The current that passes through it is the load current, so the power it must throw away as heat follows directly from P = V × I applied to the regulator itself: P_heat = (Vin − Vout) × I_load. Every symbol is earned: the voltage across the regulator is the input minus the output, and the current through it is the current the project draws. Nothing else about the regulator matters until this number is known.',
          'Work it for the Uno onboard regulator feeding a project that draws 300 mA from the 5 V rail. From a 9 V barrel-jack supply: P_heat = (9 − 5) V × 0.300 A = 4 × 0.300 = 1.20 W. How hot is 1.20 W? Chapter 2 thermal reasoning gives the tool: temperature rise = power × thermal resistance. The Uno regulator is a small SOT-223 surface-mount part with little copper to spread heat into; its junction-to-ambient thermal resistance is of the order of 67 °C/W (a class value for SOT-223 parts on modest board copper — labelled typical/class, because the exact figure depends on the board layout). Rise = 1.20 W × 67 °C/W = 80.4 °C, roughly +80 °C above the air around it. In a 30 °C room the regulator runs near 110 °C — at the edge of thermal shutdown, which is why such a board works for a while, then resets, then works again after cooling.',
          'Now change only the input voltage. From 7 V: P_heat = (7 − 5) × 0.300 = 2 × 0.300 = 0.60 W, and the rise halves with it: 0.60 × 67 = 40.2 °C — warm, workable, sustainable. This single calculation explains the free course recommendation of 7–12 V at the barrel jack and why the low end of that range is the kind end: the regulator heat is set by how much voltage you ask it to throw away. Feeding 12 V to draw the same 300 mA costs (12 − 5) × 0.300 = 2.10 W and a rise near 141 °C — shutdown territory. Higher input voltage is not more power for your project; it is more heat for the regulator.',
          'USB power bypasses this problem entirely: the 5 V arrives already regulated, the onboard regulator idles, and the limit becomes the USB polyfuse at 500 mA (the figure taught in free Lesson 14). That is why the choice of supply is really two different questions — how much current (the budget, later in this lesson) and, for anything through a linear regulator, how much heat.',
        ],
      },
      {
        heading: 'Three ways to make 5 V: USB, the 7805, and the buck converter',
        paragraphs: [
          'Option one, USB: 5 V at up to 500 mA through the Uno polyfuse, zero regulator heat on the board, and the supply disappears the moment the cable is unplugged. Perfect for development and for small budgets that stay under 500 mA in the worst case — the worst case, not the average, as the budget section will show.',
          'Option two, the 7805 and its linear family: simple, cheap, quiet, and governed by the same heat equation. Give a 7805 a 9 V input and a 400 mA load and it dissipates (9 − 5) × 0.400 = 1.60 W. A bare TO-220 package in still air has a thermal resistance of roughly 50 °C/W class, so 1.60 W means a rise of about 80 °C even before the small print — a heatsink is not optional at this level, it is part of the design. Linear regulators earn their place at low currents, at small voltage drops, and where their clean, ripple-free output matters (audio and sensitive analog work). They are the wrong tool for turning 12 V into a hungry 5 V rail.',
          'Option three, the buck converter (LM2596 class modules are the common maker example): instead of dropping the extra voltage as heat, a buck converter switches energy through an inductor in pulses and delivers most of it to the load. The honest comparison is efficiency. Take 12 V in, 5 V out at 1 A. The load receives 5 V × 1 A = 5.00 W. A linear regulator would burn (12 − 5) × 1 = 7.00 W as heat — more heat than the project itself uses. A buck converter at 90% efficiency (a class figure for a decent module at a favourable ratio — labelled typical, since real modules vary) draws 5.00 / 0.90 = 5.56 W from the input and loses only 5.56 − 5.00 = 0.56 W as heat. Seven watts against half a watt is not a refinement; it is the difference between a heatsink the size of the project and no heatsink at all.',
          'The practical architecture this lesson teaches: let a buck module (or a regulated 5 V supply) feed the hungry 5 V loads — servos, motors through their drivers, LED strips — directly, and let the Uno regulator look after only the Uno and small logic. Join the grounds of every supply together: supplies may differ, grounds must not, exactly as free Lesson 14 taught for the servo external supply.',
        ],
      },
      {
        heading: 'The current budget: sum it on paper before you wire',
        paragraphs: [
          'A current budget is a table with one row per load, one column for its current, and a total. Two disciplines make it trustworthy. First, budget with allowances at or above the worst case, not with typicals: free Lesson 14 taught that an SG90 servo draws typically about 250 mA moving and about 650 mA stalled, and that clones vary. A budget that plans for the typical moving figure fails the first time the servo is gripped. So this lesson budgets the servo at a 300 mA moving allowance and a 700 mA stall allowance — deliberately above the taught typicals, because a budget is a promise the supply must keep on the worst day, not a description of an average day.',
          'Second, count everything, including the board itself. Worked budget for a typical project — Uno, one servo, an HC-SR04 distance sensor and a 16×2 LCD with backlight, all on one 5 V rail: the Uno board itself 45 mA (an allowance in the class of the roughly 50 mA board figure used in free Lesson 14); the servo moving 300 mA (allowance, above); the HC-SR04 15 mA (its datasheet working current, taught in free Lesson 13); the LCD plus backlight 25 mA (a typical/class allowance for a 16×2 module). Total = 45 + 300 + 15 + 25 = 385 mA. Against the 500 mA USB budget that passes, with 500 − 385 = 115 mA of headroom. This exact circuit — the four loads as parallel branches on a 5 V rail — was simulated with the app MNA solver for this lesson: the simulated branch currents were 45.0, 300.0, 15.0 and 25.0 mA, total 385.0 mA (simulated/computed, not bench-verified).',
          'Now the same table with the servo stalled — a horn gripped, a linkage jammed, a wheel against a wall. Only one row changes: 700 mA instead of 300 mA. Total = 45 + 700 + 15 + 25 = 785 mA. That is 285 mA over the entire USB budget. The simulated stall case agrees: 785.0 mA total (simulated/computed, not bench-verified). On USB, the polyfuse heats, the rail falls, and the board resets — the exact failure free Lesson 14 warned about, now predicted on paper before a single wire was placed. The verdict the budget forces: this project gets an external 5 V supply for the servo (sized for the stall case, so a 1 A or better supply), with its ground joined to the Uno ground. The logic stays on the Uno rail; the appetite stays off it.',
          'Make the budget a habit with three columns — load, moving/typical allowance, worst case — and two totals. If the worst-case total fits the supply with headroom to spare, wire it. If only the typical total fits, redesign the power, not the hope.',
        ],
      },
      {
        heading: 'Seeing the rail from inside: sketch P1S1_VccMonitor',
        paragraphs: [
          'A budget predicts; a measurement confirms. The ATmega328P can measure its own supply with no extra components, using its internal bandgap reference: a fixed voltage of nominally 1.1 V inside the chip (datasheet typical; the datasheet range is 1.0–1.2 V, so treat readings as good estimates, not lab measurements). The trick is to run the ADC with its reference set to AVcc — the very Vcc you want to know — and measure the known bandgap against it. If Vcc were exactly 5.00 V, the bandgap would read 1023 × 1.1 / 5.00 = 225.06, about 225 counts. Turn the relation around and Vcc falls out: Vcc (mV) = 1125300 / counts, where 1125300 = 1.1 V × 1023 counts × 1000 mV/V. Check it against the prediction: 1125300 / 225 = 5001 mV — the 5.00 V we started with, as it must be.',
          'The sketch below reports Vcc every two seconds and prints a low-voltage warning below 4750 mV. Run it while your servo works: a rail that sits near 5000 mV is healthy; a rail that dips as the servo moves is confessing. Compile-verified for the Uno (arduino-cli, Arduino AVR core): 2330 bytes of flash, 188 bytes of globals. Its behaviour follows the arithmetic above — computed, not bench-verified.',
        ],
        code: `// P1S1_VccMonitor - measure the Uno's own supply voltage (Vcc) from
// inside the chip, with no divider and no free analog pin.
//
// How it works: the ATmega328P contains a fixed internal bandgap
// reference of nominally 1.1 V (datasheet typical; the datasheet range
// is 1.0-1.2 V, so treat the result as a good estimate, not a lab
// measurement). The sketch sets the ADC reference to AVcc (= Vcc
// itself) and measures the bandgap channel. If the ADC reads R counts
// for a 1.1 V input against a Vcc reference, then:
//     R = 1023 * 1.1 / Vcc   =>   Vcc = 1.1 * 1023 / R
// In millivolts with the nominal 1.1 V:  Vcc(mV) = 1125300 / R.
// If you calibrate against a multimeter, adjust the 1125300 constant:
// calibrated = 1125300 * (multimeter Vcc) / (reported Vcc).
//
// Use it while a servo or motor runs: a healthy 5 V rail stays near
// 5000 mV; a rail that dips under load is a power problem, and this
// sketch prints a LOW VOLTAGE warning when Vcc falls below 4750 mV.

const long LOW_VOLTAGE_THRESHOLD_MV = 4750;  // warning threshold
const unsigned long REPORT_INTERVAL_MS = 2000;

long readVccMv() {
  // Reference = AVcc (REFS0), input = bandgap channel
  // (MUX3..MUX0 = 1110 on the ATmega328P).
  ADMUX = _BV(REFS0) | _BV(MUX3) | _BV(MUX2) | _BV(MUX1);
  delay(2);  // let the reference and channel settle
  ADCSRA |= _BV(ADSC);  // start one conversion
  while (bit_is_set(ADCSRA, ADSC)) {
    // wait for the conversion to finish
  }
  long counts = ADC;  // 0..1023 for the bandgap against Vcc
  if (counts == 0) {
    return 0;  // guard against divide-by-zero
  }
  return 1125300L / counts;  // 1.1 V nominal * 1023 counts * 1000 mV
}

void setup() {
  Serial.begin(9600);
  Serial.println(F("P1S1 Vcc Monitor - watching the 5 V rail"));
  Serial.println(F("Nominal bandgap 1.1 V assumed: readings are estimates."));
}

void loop() {
  long vccMv = readVccMv();
  Serial.print(F("Vcc = "));
  Serial.print(vccMv);
  Serial.print(F(" mV"));
  if (vccMv > 0 && vccMv < LOW_VOLTAGE_THRESHOLD_MV) {
    Serial.print(F("  <-- LOW VOLTAGE WARNING: the rail is sagging."));
    Serial.print(F(" Check the current budget and the supply,"));
    Serial.print(F(" not the code."));
  }
  Serial.println();
  delay(REPORT_INTERVAL_MS);
}`,
      },
      {
        heading: 'How this lesson was validated',
        paragraphs: [
          'In line with this course honesty rules, nothing in this lesson was bench-tested, and no result here is a bench measurement. The two budget circuits (servo moving, servo stalled) were simulated with the app own MNA circuit solver, with each load modelled as a resistor sized from its budgeted current at 5 V; the hand-computed totals were written before the simulation ran, and the simulation agreed (385.0 mA and 785.0 mA). The regulator and buck-converter figures are computed traces from P = (Vin − Vout) × I and the stated efficiency, with thermal resistances and efficiency labelled as class/typical values where they appear. The sketch was compile-verified with arduino-cli for arduino:avr:uno. Simulated/computed — not bench-verified.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p1-l1-power-tree-budget',
        title: 'Power tree for a servo project, with the budget on the drawing',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). A buck-fed external 5 V rail carries the servo while the Uno rail carries logic only, grounds joined, and the budget totals printed beside the rails they judge.',
        elements: [
          'USB port with 500 mA polyfuse (development power)',
          'Barrel jack / VIN input, recommended 7–12 V',
          'Onboard linear regulator, SOT-223 class, thetaJA about 67 °C/W (class value)',
          'Buck converter module, LM2596 class, set to 5.0 V output',
          'External 5 V servo rail',
          'Uno 5 V logic rail',
          'SG90-class servo (budget allowance 300 mA moving, 700 mA stalled)',
          'HC-SR04 distance sensor (15 mA, datasheet)',
          '16x2 LCD with backlight (25 mA, typical allowance)',
          'Uno board load (45 mA allowance)',
          'Common ground star point joining all supplies',
        ],
        connections: [
          'USB -> polyfuse -> Uno 5 V logic rail',
          'Barrel jack / VIN -> onboard regulator -> Uno 5 V logic rail',
          'External supply -> buck converter -> external 5 V servo rail',
          'Servo rail -> servo red wire; servo brown wire -> common ground star point',
          'Uno 5 V logic rail -> Uno board load, HC-SR04 VCC, LCD VCC',
          'Servo signal (orange) -> Uno D9 (signal only, never power)',
          'All ground returns -> common ground star point -> Uno GND',
        ],
        labels: [
          'Logic rail budget: 45 + 15 + 25 = 85 mA (fits USB easily)',
          'Servo rail worst case: 700 mA stall allowance',
          'Combined moving total on one rail would be 385 mA',
          'Combined stalled total on one rail would be 785 mA > 500 mA USB budget',
          'Regulator heat at 9 V in, 300 mA: 1.20 W',
        ],
        formula: 'P_heat = (Vin − Vout) × I_load ;  I_budget = sum of all load allowances',
      },
    ],
    workedExamples: [
      {
        title: 'Choose the input voltage for a 400 mA project on a linear regulator',
        given: [
          'Project load: 400 mA from a 5 V rail fed by a linear regulator',
          'Available wall supplies: 9 V and 7 V',
          'Regulator thermal resistance class value: thetaJA about 67 °C/W (SOT-223 class, labelled typical/class)',
          'Comfort target: keep the rise at or below about 55 °C so the part stays well clear of thermal shutdown',
        ],
        steps: [
          'Step 1 — heat at 9 V in: P = (9 − 5) V × 0.400 A = 4 × 0.400 = 1.60 W.',
          'Step 2 — temperature rise at 9 V: 1.60 W × 67 °C/W = 107.2 °C. That alone breaches the comfort target by a wide margin, before ambient temperature is even added.',
          'Step 3 — heat at 7 V in: P = (7 − 5) V × 0.400 A = 2 × 0.400 = 0.80 W.',
          'Step 4 — temperature rise at 7 V: 0.80 W × 67 °C/W = 53.6 °C, inside the comfort target.',
          'Step 5 — decide: feed the regulator 7 V, not 9 V. If only 9 V or 12 V were available, the correct move would be a buck converter for the rail instead of asking the linear part to burn the difference.',
        ],
        answer:
          'Use the 7 V supply: regulator heat falls from 1.60 W (rise about 107 °C) to 0.80 W (rise about 54 °C). With a linear regulator, the lowest input voltage that keeps regulation is the kindest — every extra volt is paid for in heat at the full load current.',
      },
      {
        title: 'Budget a two-servo project and size its supply',
        given: [
          'Uno board allowance: 45 mA',
          'Two servos, allowances from this lesson: 300 mA each moving, 700 mA each stalled (above the SG90 typicals of about 250 mA moving / 650 mA stalled taught in free Lesson 14)',
          'HC-SR04: 15 mA (datasheet working current)',
          'LCD with backlight: 25 mA (typical allowance)',
          'Candidate supplies: USB (500 mA budget) or an external 5 V supply',
        ],
        steps: [
          'Step 1 — moving total: 45 + 300 + 300 + 15 + 25 = 685 mA.',
          'Step 2 — judge the moving total: 685 mA already exceeds the 500 mA USB budget by 185 mA, before any stall. USB alone is rejected on the moving case alone.',
          'Step 3 — worst case, both servos stalled: 45 + 700 + 700 + 15 + 25 = 1485 mA, about 1.49 A.',
          'Step 4 — size the external supply with headroom: a supply should not live at its limit, so choose the next comfortable class above 1.49 A — a 5 V, 2 A supply feeding the servos (and ideally the whole rail), grounds joined to the Uno.',
          'Step 5 — sanity: at 2 A the supply has 2000 − 1485 = 515 mA of worst-case headroom, and the Uno regulator carries none of the servo current.',
        ],
        answer:
          'External 5 V, 2 A class supply required: the moving budget (685 mA) already breaks the 500 mA USB budget, and the double-stall worst case reaches 1485 mA. USB remains fine for uploading and for running the logic alone with the servos disconnected.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The board resets or the USB connection drops exactly when the servo starts to move',
        likelyCause:
          'The servo start/stall current pushes the rail total over the supply budget (the stalled-servo budget in this lesson reaches 785 mA against a 500 mA USB budget), the polyfuse heats or the rail sags, and the board browns out.',
        fix: 'Feed the servo from an external 5 V supply sized for the stall allowance, join its ground to the Uno ground, and keep only the signal wire between servo and board. Confirm with the written budget, not by trial and error.',
      },
      {
        symptom: 'The onboard regulator becomes too hot to touch and the board works for minutes, then stops, then works again after cooling',
        likelyCause:
          'Regulator heat P = (Vin − Vout) × I is beyond what the small SOT-223 part can shed — classically a 12 V input with a few hundred milliamps of load (at 300 mA that is 2.10 W, a rise near 141 °C at 67 °C/W class), so thermal shutdown cycles the rail.',
        fix: 'Lower the input voltage toward 7 V, move hungry loads off the onboard regulator onto a buck-fed rail, or both. Recalculate the heat with the equation before powering up again.',
      },
      {
        symptom: 'The project runs all day on USB but fails within minutes on the barrel jack',
        likelyCause:
          'USB bypasses the onboard regulator; the barrel jack routes everything through it. A budget that fits the 500 mA USB path can still cook the regulator when the same current arrives via 9–12 V of drop.',
        fix: 'Compute the regulator heat for your actual input voltage and load, and treat the barrel-jack path as its own design case — it is not the USB case with a different plug.',
      },
      {
        symptom: 'Everything works until the display backlight and servo run together, then readings and behaviour turn erratic',
        likelyCause:
          'The combined budget was never summed: each load was tested alone and passed, but the total (and especially the servo stall case) exceeds the rail, so the voltage dips under combined load.',
        fix: 'Write the full budget table with moving and worst-case totals, compare both against the supply, and split rails if the worst case does not fit.',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A project draws 300 mA from the 5 V rail through the onboard regulator, fed from a 12 V supply. How much heat does the regulator dissipate, and what temperature rise does that imply at a class thetaJA of 67 °C/W?',
        answer:
          'P = (12 − 5) V × 0.300 A = 7 × 0.300 = 2.10 W. Rise = 2.10 × 67 = 140.7 °C, roughly +141 °C — far beyond sustainable; the regulator will shut down thermally. Lower the input voltage or move the load to a buck-fed rail.',
      },
      {
        question:
          'Your budget table reads: Uno 45 mA, servo 300 mA moving / 700 mA stalled, sensor 15 mA, display 25 mA. A teammate says USB is fine because the moving total is under 500 mA. Are they right?',
        answer:
          'No. The moving total is 45 + 300 + 15 + 25 = 385 mA, which fits — but budgets are judged at the worst case: stalled, the total is 45 + 700 + 15 + 25 = 785 mA, which is 285 mA over the USB budget. The servo needs an external supply with a common ground; the teammate checked the average day, not the worst one.',
      },
    ],
    circuitTests: [
      {
        circuit:
          'L1(a) 5 V rail current budget — Uno (45 mA), servo moving (300 mA allowance), HC-SR04 (15 mA) and LCD + backlight (25 mA) as parallel resistor-modelled branches on a 5 V rail',
        method: 'MNA simulation (app solver)',
        expected:
          'Branch currents 45 + 300 + 15 + 25 = 385 mA total, under the 500 mA USB budget with 115 mA headroom',
        simulated:
          'Branch currents 45.0 / 300.0 / 15.0 / 25.0 mA; source total 385.0 mA (simulated/computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit:
          'L1(b) Same 5 V rail with the servo STALLED (700 mA allowance branch); all other branches unchanged',
        method: 'MNA simulation (app solver)',
        expected:
          'Total 45 + 700 + 15 + 25 = 785 mA — over the 500 mA USB budget by 285 mA, so the taught conclusion is an external servo supply with common ground (PASS as taught)',
        simulated:
          'Branch currents 45.0 / 700.0 / 15.0 / 25.0 mA; source total 785.0 mA (simulated/computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit:
          'L1(c) Regulator and converter heat — 7805 at 9→5 V / 400 mA; onboard-regulator class at 9→5 V and 7→5 V / 300 mA; buck vs linear at 12→5 V / 1 A',
        method: 'computed trace',
        expected:
          '7805 heat 1.60 W; onboard class 1.20 W at 9 V in (rise about 80 °C at thetaJA about 67 °C/W class) and 0.60 W at 7 V in; buck heat about 0.56 W at 90% efficiency vs 7.00 W linear',
        simulated:
          'Computed: 1.60 W; 1.20 W with rise 80.4 °C; 0.60 W with rise 40.2 °C; buck 0.556 W vs linear 7.00 W (computed, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
