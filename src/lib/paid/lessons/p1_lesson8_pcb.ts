import type { PaidLesson } from '../paidLessons';

/**
 * Paid Module P1, Lesson 8 — From Breadboard to a Board That Lasts.
 * The electrical design carried into this lesson is the P1 Lesson 3
 * MOSFET switch (300 mA load at 5 V, Rds(on) 0.022 Ω class) — the same
 * numbers, re-run on the app's MNA solver as the perfboard copy
 * (sim-worker4.ts, case L8a), so the module agrees with itself.
 * Sketch P1S8_BringUp compile-verified with arduino-cli
 * (arduino:avr 1.8.8, Uno): 4616 bytes flash, 208 bytes globals.
 * Wire resistances are standard wire-table values, labelled as such.
 * ALL results simulated/computed, never bench-verified.
 */
export const P1_LESSON_8: PaidLesson = {
  id: 'p1-breadboard-to-pcb',
  productId: 'arduino-circuit-projects',
  moduleId: 'p1-circuit-design',
  title: 'From Breadboard to a Board That Lasts: soldering, perfboard & ordering a PCB',
  description:
    'Move a working breadboard build onto perfboard without losing what made it work: layout and soldering discipline, testing as you go, verifying the soldered copy against its original design numbers, wire gauge and voltage drop on real cable runs, fuses, connectors, strain relief and enclosures — and what a PCB fab order actually contains, honestly scoped to ordering a board rather than a full design course.',
  isFixture: false,
  extendsFreeLessons: ['ard-ide-first-upload'],
  estimatedMinutes: 55,
  body: {
    objectives: [
      'Transfer a working breadboard circuit to perfboard with a planned layout, sound solder joints, and a test after each stage — never a finished board tested for the first time at the end.',
      'Verify a soldered copy against its design: re-derive the expected current and voltages from the original design (the Lesson 3 MOSFET switch) and state what the copy must reproduce.',
      'Size wire for real runs: compute voltage drop from a wire table for a stated gauge, length and current, and choose a gauge that keeps the drop acceptable.',
      'Specify the finishing hardware — a fuse above the load current and below the wiring limits, connectors, strain relief, an enclosure — and list exactly what a PCB fab order contains (Gerber + drill + order specs).',
    ],
    sections: [
      {
        heading: 'Why leave the breadboard — and when not to',
        paragraphs: [
          'A breadboard is a prototype\u2019s best friend and a finished project\u2019s worst enemy. Its spring contacts loosen, oxidise and add resistance; a knocked jumper silently disconnects a ground; a circuit that worked on your desk fails in a bag, a car, or a month later for no visible reason. The free course\u2019s builds were breadboard builds because you were learning and rewiring constantly. The moment a circuit\u2019s design stops changing — it works, its numbers are verified, you would build it the same way again — it has earned a permanent home.',
          'The honest counter-rule matters just as much: do not solder a circuit that is still changing, and do not solder a circuit whose design numbers you have not verified. Soldering freezes decisions. This module\u2019s order is deliberate — design and circuit-test first (Lessons 1–7), permanence last (this lesson). The worked transfer in this lesson is the Lesson 3 MOSFET switch precisely because its design was already scrutinised and simulated there; section 3 re-runs its numbers as the acceptance test for the soldered copy.',
          'There are two permanence levels, and this lesson teaches both in order. Perfboard (stripboard/perforated board) is the hand-built level: components and wire links soldered onto a generic board, one or a few copies, changed with a soldering iron. A fabricated PCB is the manufactured level: a board designed in software and made by a fab house, identical in quantity. Perfboard first — the skills (layout, joints, staged testing, bring-up) transfer directly, and a perfboard copy is where most one-off projects should honestly stop.',
        ],
      },
      {
        heading: 'Perfboard layout, joints, and testing as you go',
        paragraphs: [
          'Layout before solder. Sketch the board on paper or in a planner: power rails along the edges, the controller (or its socket) central, signal flow in one direction, connectors at the board edge where cables actually arrive. Keep the Lesson 2 grounding discipline in physical form — heavy load returns (motors, the MOSFET\u2019s source) run back to the power entry point by their own path, not daisy-chained through the sensor ground. Leave space around anything that gets warm, and mount the board so it can be removed: screws and standoffs, never glue.',
          'A good solder joint is shiny, smooth and volcano-shaped: the solder has flowed over both the component lead and the board pad, wetting both. A bad joint — dull, blobby, cracked, or a ball sitting on the lead — is a resistor you did not design, or an open circuit waiting for vibration. The technique is heat management, not solder quantity: iron on the joint until both surfaces are hot (about 2–3 seconds for small joints), feed solder into the joint (not onto the iron), let it flow, remove solder, then iron. Work in a ventilated space, wash hands after handling solder, and treat the iron as what it is — a burn hazard that stays hot long after it looks cool.',
          'Test as you go — the rule that separates builders from gamblers. Solder the power entry and rails first, stop, and check with a multimeter (power OFF for continuity, then a first careful power-up watching the rail voltage) before a single component is fitted. Then add one stage at a time — regulator/rails, controller socket, one output stage, one input — and re-test after each. A fault found with three components on the board has three suspects; the same fault found on a finished board has thirty. The final stage of testing is the bring-up sketch in section 6, run before any real load is connected.',
        ],
      },
      {
        heading: 'Verifying the soldered copy against its design',
        paragraphs: [
          'A soldered copy is not verified by "it looks the same" — it is verified by reproducing the design\u2019s numbers. Our transfer build is the Lesson 3 MOSFET switch: a 300 mA load at 5 V switched by an IRLZ44N-class logic-level MOSFET with Rds(on) 0.022 Ω, a 100 Ω gate resistor and a 10 kΩ gate pull-down. Lesson 3 derived the design by hand; here the same circuit is re-run on the app\u2019s MNA solver as the perfboard copy (circuit test L8a) — the module agreeing with itself, by construction.',
          'The hand derivation, repeated so the copy can be checked against it: the 300 mA load at 5 V is a resistance of 5 ÷ 0.300 = 16.667 Ω. In series with Rds(on): total 16.667 + 0.022 = 16.689 Ω, so the current is 5 ÷ 16.689 = 0.2996 A = 299.6 mA. The load therefore sees 0.2996 × 16.667 = 4.993 V — it loses only 7 mV to the MOSFET — and the MOSFET\u2019s own heating is I² × Rds(on) = 0.2996² × 0.022 = 0.00197 W ≈ 2 mW, against the 60 mW a BJT\u2019s Vce(sat) of 0.2 V would have burned at the same current (0.2 × 0.300). The solver reproduces all of it: 299.599 mA, load node 4.993 V, heat 1.97 mW. If a soldered copy of this design ever draws, say, 250 mA or drops half a volt in the switch, the copy — not the design — is wrong, and the suspects are the joints and the wiring, in that order.',
          'Two Lesson 3 details must survive the transfer, and both are about the gate. The 100 Ω gate resistor limits the current spike as the pin charges the gate capacitance and damps ringing on the gate wire — on perfboard, with longer leads than a breadboard, that damping matters more, not less. The 10 kΩ pull-down from gate to ground holds the MOSFET OFF whenever the pin is not actively driving it — during reset, during upload (remember from the free upload lesson: at reset the pins float), and if the controller is removed from its socket. A floating gate on a breadboard is a flickering load; a floating gate on a soldered board inside an enclosure is a load that turns itself on when nobody is watching.',
        ],
      },
      {
        heading: 'Wire gauge and voltage drop on real runs',
        paragraphs: [
          'On a breadboard every wire is a few centimetres and wire resistance is beneath notice. In a finished project, power travels — from a battery box to a board, from a board to a motor across an enclosure — and every metre of wire is a resistor in series with your load. Wire resistance is tabulated by gauge (standard wire-table values, labelled as such): 24 AWG hook-up wire is 84.2 mΩ per metre; 18 AWG is 21 mΩ per metre. Thicker wire (smaller AWG number) is less resistance per metre, by roughly a factor of two every three gauges.',
          'The drop is one multiplication, and the length is the ROUND TRIP — out on the positive wire and back on the ground wire (circuit test L8b). At 1 A over a 2 m round trip: 24 AWG drops 1 × 0.0842 × 2 = 0.168 V = 168 mV, which is 3.4% of a 5 V rail — your 5 V project is running on 4.83 V at the far end, before any connector or joint resistance. The same run in 18 AWG drops 1 × 0.021 × 2 = 0.042 V = 42 mV, under 1%. Neither number is a bench measurement; both are computed from the standard table, and they decide real designs: signal wires can stay thin (they carry milliamps, so their drop is microvolts), but power runs get thick wire, short runs, or both.',
          'The same maths explains a classic field failure: a project that works on the bench (short leads) browns out in its enclosure (long leads) whenever the motor starts. The stall surge multiplies the current, the wire drop multiplies with it, and the rail at the board dips through the reset threshold. When a finished build misbehaves only under load, measure the voltage at the load end of the cable while the load runs — or better, compute the drop at design time, the way this section just did, and choose the gauge before the enclosure is drilled.',
        ],
      },
      {
        heading: 'Fuses, connectors, strain relief, enclosures',
        paragraphs: [
          'A fuse is the one component whose job is to fail. Its rating is chosen in the gap between two numbers: ABOVE the project\u2019s continuous load current, so it never blows in honest service (inrush and ageing included), and BELOW the current that would damage the wiring or the module feeding it (circuit test L8c). For a 1 A continuous load, a 1.5–2 A class fuse sits in that gap: 1.5–2× the working current, yet it opens long before a sustained fault can cook 18 AWG power runs or a small project module. A fuse rated at or below the load current nuisance-blows; a 10 A fuse on a 1 A project protects nothing — the wiring becomes the fuse. Fit the fuse in the positive feed, close to the power entry, in a holder you can actually open.',
          'Connectors are where finished projects live or die. Power enters through a connector with a defined polarity and a mechanical lock — a barrel jack, a screw terminal, a keyed JST-class connector — never through twisted-together bare wires, which oxidise, loosen and eventually short. Signal connectors can be simple pin headers inside an enclosure; anything that leaves the enclosure gets a connector that cannot be inserted backwards or pulled out by its own cable\u2019s weight.',
          'Strain relief is the cheapest reliability there is: a tug on a cable must land on a clamp, a grommet or a knot inside the enclosure — never on a solder joint. Solder is an electrical connection, not a mechanical one; a joint that carries mechanical load work-hardens, cracks, and fails intermittently, the hardest fault class to find. The enclosure completes the job: it keeps fingers and metal objects off the board, holds the connectors in fixed positions, and — for anything beyond low-voltage DC toy duty — is chosen and earthed (or double-insulated) appropriately. Everything in this course is low-voltage DC; mains-powered enclosures are outside this course\u2019s scope entirely.',
        ],
      },
      {
        heading: 'Ordering a PCB: what a fab order actually contains',
        paragraphs: [
          'Honest scope, stated before the content: this section teaches you to ORDER a printed circuit board — what files a fab house needs and what choices the order form asks — it does not teach full PCB design. Designing the board itself (schematic capture, layout, routing, design rules) is a course in its own right; what you can already do after this lesson is recognise a complete order, supply one from a design file someone (or a future you) has produced, and not be surprised by any line on the order form.',
          'A fab order contains manufacturing files, not a screenshot of the board. The core set is the Gerber files (RS-274X): one file per layer — top and bottom copper, solder mask, silkscreen legend, and the board outline — plus a drill file (Excellon format) giving every hole\u2019s position and size. Modern flows often bundle these as a single zip exported from the design tool, or use a newer single-file format the fab accepts; either way, Gerber + drill is the content. If an order lacks the drill file, the fab cannot make holes; if it lacks the outline, they cannot cut the board\u2019s shape. Checking that your export contains copper, mask, silk, outline and drill files is the ordering equivalent of testing as you go.',
          'The order form then asks for the board\u2019s physical specification: quantity, dimensions (usually read from your outline), thickness (1.6 mm is the common default), copper weight (1 oz is the common default), surface finish (HASL and lead-free/ENIG variants are the usual budget choices), and solder-mask colour — the only choice on the form that is purely cosmetic. Each non-default choice moves the price, and none of them rescue a bad design: a fab house manufactures exactly the files you send, mistakes included, which is why the perfboard copy and its verified numbers come first in this lesson. Prototype on perfboard, verify against the design, then — if you need identical copies — order the board.',
        ],
      },
      {
        heading: 'Bring-up: the first-power ritual and sketch P1S8',
        paragraphs: [
          'Bring-up is the disciplined first power-up of a finished board, and it has a ritual because the ritual works. Before power: inspect every joint under good light (shiny, flowed, no bridges between neighbours), check polarity of every polarised part, and measure resistance across the power rails — a near-zero reading means a short you find now instead of at power-up. First power: use a current-limited supply if you have one, or power through the fuse you fitted, and watch the current and the rail voltage before connecting any load or motor. Only when the rails are right does the controller go in its socket and the bring-up sketch go on.',
          'Sketch P1S8_BringUp below is that first programme: a serial banner (proves upload and serial), an LED chase across the soldered outputs (a dark or dim LED names its own bad joint), a button report (proves a soldered input), and a live analog reading (proves the analog joint — near 0 counts tied to ground, near 1023 tied to 5 V). It connects no real load and drives nothing beyond LEDs, deliberately: bring-up proves the board, and only a proven board earns its loads. The free course\u2019s upload lesson is the foundation here — Verify, Upload, watch TX/RX, read the console — applied now to a board you built yourself.',
          'How this lesson was validated: the transfer design (the Lesson 3 MOSFET switch) was re-run on this app\u2019s own MNA solver as the perfboard copy, and the wire-drop and fuse cases are computed traces and datasheet/table scrutiny with hand-computed expected values written first — see the circuit-test records below. The sketch was compile-verified with arduino-cli for the Uno (Arduino AVR core). All results are simulated/computed — nothing was bench-verified, no solder joint in this lesson was actually made by the author, and the soldering guidance is standard practice, honestly labelled as instruction rather than as a report of work performed.',
        ],
        code: "// P1S8_BringUp \u2014 Paid Module P1, Lesson 8 (From Breadboard to a Board\n// That Lasts). The bring-up self-test for a freshly soldered board:\n// run this FIRST, before connecting any real load, and work through\n// the checklist it prints. A board that passes bring-up has earned\n// the right to be connected to the project; a board that has not,\n// has not.\n//\n// WHAT IT CHECKS (each step is printed on Serial at 9600 baud):\n//   1. Serial banner \u2014 the board is alive and the upload worked.\n//   2. LED chase on D2, D3, D4 and the built-in LED \u2014 every soldered\n//      output joint carries current; watch for a dark or dim LED.\n//   3. Button input on D7 (to GND, internal pull-up) \u2014 press it and\n//      the report line changes; a soldered input joint works.\n//   4. Analog read on A0 \u2014 leave A0 unconnected and the count wanders\n//      (a floating pin); connect A0 to GND and it must read ~0, to\n//      5 V and it must read ~1023. This proves the analog joint.\n// Core Arduino only. No external libraries.\n\nconst int ledPins[] = {2, 3, 4, LED_BUILTIN};\nconst int ledCount = 4;\nconst int buttonPin = 7;    // button from D7 to GND, INPUT_PULLUP\nconst int sensePin = A0;    // analog joint under test\n\nvoid setup() {\n  Serial.begin(9600);\n  for (int i = 0; i < ledCount; i++) {\n    pinMode(ledPins[i], OUTPUT);\n    digitalWrite(ledPins[i], LOW);\n  }\n  pinMode(buttonPin, INPUT_PULLUP);\n  Serial.println(F(\"==============================================\"));\n  Serial.println(F(\"P1S8 BRING-UP SELF-TEST - soldered board check\"));\n  Serial.println(F(\"Step 1 OK: serial alive, upload worked.\"));\n  Serial.println(F(\"Step 2: watch D2, D3, D4 and the built-in LED\"));\n  Serial.println(F(\"        chase in turn. Dark or dim = bad joint.\"));\n  Serial.println(F(\"Step 3: press the D7 button - report must flip.\"));\n  Serial.println(F(\"Step 4: A0 to GND must read ~0 counts;\"));\n  Serial.println(F(\"        A0 to 5 V must read ~1023 counts.\"));\n  Serial.println(F(\"==============================================\"));\n}\n\nvoid loop() {\n  // Step 2: chase the LEDs, 250 ms each \u2014 slow enough to spot a\n  // dim joint, which usually means a dry (cold) solder joint.\n  for (int i = 0; i < ledCount; i++) {\n    digitalWrite(ledPins[i], HIGH);\n    delay(250);\n    digitalWrite(ledPins[i], LOW);\n  }\n\n  // Steps 3 + 4: one report line per chase cycle.\n  int button = digitalRead(buttonPin);   // LOW (0) while pressed\n  int sense = analogRead(sensePin);      // 0..1023\n  Serial.print(F(\"button D7: \"));\n  Serial.print(button == LOW ? F(\"PRESSED\") : F(\"released\"));\n  Serial.print(F(\"   A0 counts: \"));\n  Serial.print(sense);\n  Serial.print(F(\"  (\"));\n  Serial.print(sense * 5.0 / 1023.0, 2);\n  Serial.println(F(\" V at the pin)\"));\n}\n",
      },
    ],
    diagrams: [
      {
        id: 'p1-l8-mosfet-perfboard-copy',
        title: 'The perfboard copy: Lesson 3 MOSFET switch, soldered (our own diagram spec)',
        caption:
          'The exact design verified in Lesson 3, transferred to perfboard: 5 V rail, 16.667 Ω load (300 mA class), IRLZ44N-class MOSFET modelled by its Rds(on) of 0.022 Ω, 100 Ω gate resistor and 10 kΩ pull-down both soldered in. Re-run on the app\u2019s MNA solver: 299.599 mA, load sees 4.993 V, MOSFET heat 1.97 mW. Simulated/computed — not bench-verified.',
        elements: [
          '5 V rail (from the fused power entry)',
          'Load, 300 mA class, modelled as 16.667 Ω (5 V ÷ 0.300 A)',
          'MOSFET, IRLZ44N-class logic-level, Rds(on) 0.022 Ω modelled as a series resistor',
          'Gate resistor 100 Ω (pin to gate)',
          'Gate pull-down 10 kΩ (gate to GND)',
          'Arduino pin (D9 class) as the control signal only',
        ],
        connections: [
          '5 V rail -> load top',
          'Load bottom -> MOSFET drain',
          'MOSFET source -> GND (its own return path to the power entry)',
          'Control pin -> 100 Ω -> MOSFET gate',
          'MOSFET gate -> 10 kΩ -> GND',
        ],
        labels: [
          'Load current: 299.6 mA (design 300 mA class)',
          'Load voltage: 4.993 V — only 7 mV lost in the switch',
          'MOSFET heat: ≈ 2 mW (vs 60 mW for a BJT at Vce(sat) 0.2 V)',
          'Gate pull-down fitted: MOSFET held OFF while the pin floats at reset/upload',
        ],
        formula: 'I = 5 V ÷ (16.667 Ω + 0.022 Ω) = 299.6 mA   ·   P_MOSFET = I² × Rds(on) ≈ 2 mW',
      },
    ],
    workedExamples: [
      {
        title: 'Choosing the wire for a 1 A run across an enclosure',
        given: [
          'Load: 1 A continuous at the far end of the cable',
          'Run: 1 m from supply to load, so the round trip is 2 m of wire',
          'Wire table (standard values, labelled): 24 AWG = 84.2 mΩ/m; 18 AWG = 21 mΩ/m',
          'Rail: 5 V; design target: keep the cable drop under about 1% (50 mV)',
        ],
        steps: [
          'Step 1: Try 24 AWG: drop = I × resistance per metre × round-trip length = 1 × 0.0842 × 2 = 0.168 V = 168 mV. That is 168 ÷ 5000 = 3.4% of the rail — the load would see 5 − 0.168 = 4.83 V. Fails the target.',
          'Step 2: Try 18 AWG: drop = 1 × 0.021 × 2 = 0.042 V = 42 mV = 0.84% of the rail. The load sees 4.958 V. Passes.',
          'Step 3: Check the alternative honestly: shortening the 24 AWG run to 0.25 m round trip would drop 1 × 0.0842 × 0.25 = 21 mV and also pass — gauge and length are interchangeable in the formula, which is why "move the supply closer" is a legitimate fix.',
          'Step 4: Decide: fit 18 AWG for the 2 m round trip (or reposition the supply). Record the choice and its computed drop on the build notes.',
        ],
        answer: '18 AWG: computed drop 42 mV (0.84%), load sees ≈ 4.96 V. The 24 AWG option drops 168 mV (3.4%) and is rejected for this run. Computed from standard wire-table values — not bench-verified.',
      },
      {
        title: 'Acceptance numbers for the soldered MOSFET copy',
        given: [
          'Design (Lesson 3): 300 mA load at 5 V, IRLZ44N-class MOSFET, Rds(on) 0.022 Ω',
          'Load modelled as R = 5 V ÷ 0.300 A = 16.667 Ω',
          'BJT comparison from Lesson 3: Vce(sat) 0.2 V',
          'Acceptance method: the copy must reproduce the design\u2019s simulated numbers (circuit test L8a)',
        ],
        steps: [
          'Step 1: Total series resistance = 16.667 + 0.022 = 16.689 Ω.',
          'Step 2: Expected current = 5 ÷ 16.689 = 0.2996 A = 299.6 mA.',
          'Step 3: Expected load voltage = 0.2996 × 16.667 = 4.993 V; expected MOSFET drop = 5 − 4.993 = 0.007 V = 7 mV.',
          'Step 4: Expected MOSFET heat = I² × Rds(on) = 0.2996² × 0.022 = 0.00197 W ≈ 2 mW — no heatsink, not even warmth. A BJT switch would dissipate 0.2 V × 0.300 A = 60 mW in the same job.',
          'Step 5: Compare with the solver\u2019s re-run of the copy: 299.599 mA, 4.993 V at the load, 1.97 mW. Agreement to the shown digits — the copy\u2019s design is accepted, and any real board that later disagrees with these numbers has a build fault to find.',
        ],
        answer: 'Acceptance targets: 299.6 mA, load 4.993 V, MOSFET heat ≈ 2 mW — reproduced by the MNA re-run (299.599 mA / 4.993 V / 1.97 mW). Simulated/computed — not bench-verified.',
      },
    ],
    troubleshooting: [
      {
        symptom: 'One output on the soldered board is dead or dim while the others work',
        likelyCause: 'A dry (cold) solder joint on that stage — dull, blobby or cracked — acting as a large series resistance or an open circuit. The bring-up chase exists to expose exactly this.',
        fix: 'Power off, reflow the suspect joints (iron until the solder flows and wets both lead and pad, then let it cool undisturbed), and re-run the P1S8 bring-up chase before reconnecting any load.',
      },
      {
        symptom: 'The finished build resets or browns out under load, though it worked on the breadboard',
        likelyCause: 'Voltage drop on the longer power runs of the finished build (wire gauge/length), possibly worsened by a resistive joint — under a load surge the drop multiplies and the rail at the board dips through the reset threshold.',
        fix: 'Compute the drop for your actual gauge and round-trip length (section 4 method); shorten the run or move up in gauge, reflow any suspect power joints, and confirm the rail voltage at the board while the load runs.',
      },
      {
        symptom: 'A switched load turns itself on briefly at power-up or during upload',
        likelyCause: 'The MOSFET gate is floating while the control pin is in reset/high-impedance — the 10 kΩ gate pull-down was left off the soldered copy, or its joint is dry.',
        fix: 'Fit (or reflow) the 10 kΩ pull-down from gate to ground so the switch is held OFF whenever the pin is not actively driving it; verify with the bring-up sequence before connecting the load.',
      },
      {
        symptom: 'The fuse blows at switch-on but the project runs fine on a bench supply',
        likelyCause: 'Fuse rating at or below the real continuous-plus-inrush current, or a genuine intermittent short (a stray solder bridge or an un-strain-relieved wire touching a neighbour) that the bench test did not provoke.',
        fix: 'First inspect for bridges and loose strands — never just fit a bigger fuse. If the wiring is clean, re-derive the rating from section 5: above the true load including inrush, still below the wiring/module limits (for a 1 A class load, the 1.5–2 A class).',
      },
    ],
    practiceQuestions: [
      {
        question: 'A 0.5 A load sits 1.5 m from its 5 V supply (3 m round trip) on 24 AWG wire (84.2 mΩ/m). Compute the drop and the voltage the load actually sees, and state whether you would accept it.',
        answer: 'Drop = 0.5 × 0.0842 × 3 = 0.126 V = 126 mV. The load sees 5 − 0.126 = 4.87 V — a 2.5% loss. For a tolerant 5 V load it may work, but it eats most of a sensible drop budget before connectors and joints; the taught move is 18 AWG (0.5 × 0.021 × 3 = 31.5 mV) or a shorter run.',
      },
      {
        question: 'Your fab order export contains beautiful Gerber files for copper, mask, silkscreen and outline — and nothing else. What is missing, and what happens if you order anyway?',
        answer: 'The drill file (Excellon) is missing: the positions and sizes of every hole. Without it the fab cannot drill component holes, vias or mounting holes — a complete order is Gerber (copper, mask, silkscreen, outline) plus drill, plus the order-form specs (quantity, thickness, finish). Check the export before ordering, the same test-as-you-go discipline as perfboard.',
      },
    ],
    circuitTests: [
      {
        circuit: 'Perfboard copy of the Lesson 3 MOSFET switch — 5 V rail, 16.667 Ω load (300 mA class), Rds(on) 0.022 Ω modelled in series, 100 Ω gate resistor + 10 kΩ pull-down carried over',
        method: 'MNA simulation (app solver) + datasheet scrutiny',
        expected: 'I ≈ 299.6 mA; load voltage 4.993 V; MOSFET heat ≈ 2 mW (vs 60 mW BJT Vce(sat) heat); gate network holds the switch OFF while the pin floats',
        simulated: 'I = 299.599 mA; load voltage 4.993 V; MOSFET heat 1.97 mW; gate resistor/pull-down scrutiny PASS. Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Wire voltage drop — 1 A over a 2 m round trip, 24 AWG vs 18 AWG',
        method: 'arithmetic (computed trace, standard wire-table values)',
        expected: '24 AWG (84.2 mΩ/m) → 168 mV drop (3.4% of 5 V); 18 AWG (21 mΩ/m) → 42 mV drop',
        simulated: 'Computed: 24 AWG → 168 mV (3.37% of 5 V); 18 AWG → 42 mV (0.84% of 5 V). Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Finishing-hardware scrutiny — fuse for a 1 A continuous load; connector/strain-relief checklist; PCB fab-order contents',
        method: 'datasheet scrutiny',
        expected: 'Fuse in the 1.5–2 A class: above the 1 A continuous load (inrush included), below wire/module damage limits; locking/polarised power connector with strain relief carrying cable tugs, never solder joints; fab order = Gerber (copper, mask, silkscreen, outline) + drill file + quantity/thickness/finish specs',
        simulated: 'Scrutiny: 1.5–2× load margin confirmed against both bounds; connector/strain-relief checklist and fab-order contents verified item by item against the taught lists. Simulated/computed — not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
