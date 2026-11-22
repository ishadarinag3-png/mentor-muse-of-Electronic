/**
 * paidMcqP2Data.ts — PAID EXAM PACK (plan §1.5), Stage 1: standalone data.
 *
 * MCQ set for Paid Module P2 (Advanced Projects): 20 questions covering
 * all eight P2 projects, at least two per project. Every numeric key was
 * recomputed from first principles from the corresponding paid lesson
 * file before inclusion; the recomputation record lives in the audit
 * working dir (recompute-p2.json). Difficulty spread: recall 8,
 * application 7, calculation 5.
 *
 * SERVER-SIDE PAID DATA. Nothing in the client bundle imports this file;
 * it is not registered in paidLessons.ts. Serving it to entitled users
 * only is the integration stage's job.
 */

import type { PaidMcqSet } from './examPackTypes';

export const PAID_MCQ_P2_SET: PaidMcqSet = {
  id: 'paid-mcq-p2-projects',
  title: 'Arduino & Projects — Advanced Projects (Paid P2)',
  questions: [
    {
      id: 'pmcq-p2-01',
      lessonId: 'p2-smart-dustbin',
      question:
        'In the smart dustbin sketch, pulseIn times out and returns 0 while measuring. How does measureCm() interpret that result?',
      options: [
        'A hand is touching the sensor, at 0 cm',
        'Nothing within range — it is never a 0 cm distance',
        'A hand is exactly at the 30 cm open threshold',
        'An object has been measured at the maximum range of 4 m',
      ],
      correctIndex: 1,
      explanation:
        'A pulseIn return of 0 means the 30000 µs timeout expired with no echo — and 30000 µs corresponds to about 5.2 m, beyond the sensor\u2019s 4 m range, so it can only mean no echo came back. The sketch returns −1 as an explicit no-echo marker instead of a lying 0.0 cm, and the reading counts as CLEAR for the lid logic.',
      hint: 'Think about what a timeout means, rather than what 0 would mean if it were a real distance.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-02',
      lessonId: 'p2-smart-dustbin',
      question:
        'The dustbin servo is powered from a separate 5 V supply. Why must that supply\u2019s ground be joined to the Uno\u2019s GND?',
      options: [
        'So the D9 signal pulse has a shared voltage reference',
        'So the servo can draw its working current through pin D9',
        'So the two 5 V supplies add up to power the servo at 10 V',
        'So the HC-SR04 can borrow current from the servo supply',
      ],
      correctIndex: 0,
      explanation:
        'The D9 pulse train is a voltage signal, and a voltage only means something against a shared reference. Without the common ground, the servo sees noise instead of orders. D9 carries only the signal — never the servo\u2019s working current — and each supply still powers only its own side of the design.',
      hint: 'Ask what a signal voltage is measured against when two separate supplies are involved.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-03',
      lessonId: 'p2-smart-dustbin',
      question:
        'The dustbin lid is open. The last near reading was stamped at t = 1400 ms, and every ping since then has reported clear. Pings run every 200 ms and the clear-hold is 2000 ms. At what time does the lid close?',
      options: ['1600 ms', '2000 ms', '3400 ms', '5400 ms'],
      correctIndex: 2,
      explanation:
        'The lid closes at the first ping where now − lastNearMs ≥ 2000 ms. Working: 1400 + 2000 = 3400 ms. The hold is measured from the last near reading, not from when the hand was first seen and not from power-up — which is why a single stray far reading can never close the lid.',
      hint: 'Add the clear-hold time to the timestamp of the last near reading.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-04',
      lessonId: 'p2-ultrasonic-radar',
      question:
        'A scanner variation uses 5° steps over the same 15° to 165° arc, keeping 90 ms per step. How long does one sweep take?',
      options: ['2700 ms', '2790 ms', '5580 ms', '6840 ms'],
      correctIndex: 1,
      explanation:
        'Positions = (165 − 15) / 5 + 1 = 31 (the +1 counts both endpoints). Time = 31 × 90 ms = 2790 ms ≈ 2.79 s per sweep. Wider steps are the honest lever for a faster sweep: fewer positions at the same datasheet-respecting 90 ms per step.',
      hint: 'Count the positions first — endpoints included — then multiply by the per-step time.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p2-05',
      lessonId: 'p2-ultrasonic-radar',
      question: 'In the ultrasonic scanner project, who draws the radar-style plot from the measurements?',
      options: [
        'The Uno itself, on its own pins',
        'The computer, from the angle,distance lines the Uno prints',
        'The SG90 servo, by pausing longer at nearer objects',
        'The HC-SR04 module, on its Echo pin',
      ],
      correctIndex: 1,
      explanation:
        'The Uno never draws anything: it only measures and prints one "angle,distance" Serial line per step (or −1 for no return). The plot is made on the computer from those lines — in the Serial Plotter, a spreadsheet, or a program that converts each pair into a point.',
      hint: 'Recall the project\u2019s data contract: what exactly crosses the Serial link?',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-06',
      lessonId: 'p2-ultrasonic-radar',
      question:
        'A flat object face spans 30° to 50° in front of the scanner, which visits odd angles only, from 15° to 165°. At which visited angles will the object\u2019s nearer distance appear in the data?',
      options: ['30° to 50°', '31° to 49°', '29° to 51°', '32° to 48°'],
      correctIndex: 1,
      explanation:
        'The sweep visits 15, 17, 19, … — odd angles only — so it never visits 30° or 50°. The first visited angle inside the object\u2019s span is 31° and the last is 49°, so the nearer distance appears from 31° to 49°, with the surroundings\u2019 distance at 29° and 51° either side.',
      hint: 'List the angles the sweep actually visits, then find the first and last of them inside the span.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-07',
      lessonId: 'p2-rfid-access-control',
      question:
        'A card presents the 4-byte UID A1 3C 5F 02. Using BCC = UID0 ⊕ UID1 ⊕ UID2 ⊕ UID3, what is its anticollision check byte (in hex)?',
      options: ['9D', 'C2', 'C0', '02'],
      correctIndex: 2,
      explanation:
        'XOR the bytes one at a time: A1 ⊕ 3C = 9D; 9D ⊕ 5F = C2; C2 ⊕ 02 = C0. The BCC is C0. Stopping after the first or second XOR, or simply repeating the last byte, gives a check byte the reader would reject.',
      hint: 'Work through the XOR chain byte by byte — there are three XOR operations for a 4-byte UID.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p2-08',
      lessonId: 'p2-rfid-access-control',
      question:
        'On the RC522\u2019s SPI bus, which line carries data from the reader module back to the Uno — the one SPI line the Uno never drives?',
      options: ['MOSI', 'MISO', 'SCK', 'SS'],
      correctIndex: 1,
      explanation:
        'MISO (D12) is the module\u2019s output line, carrying card data back to the Uno; the Uno never drives it. MOSI (D11), SCK (D13) and SS (D10) are all Uno outputs. This is also why a MOSI/MISO swap is the classic wiring fault: the questions still go out, but the answers are silenced.',
      hint: 'The line\u2019s name expands to "Master In, Slave Out" — follow the direction of the data.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-09',
      lessonId: 'p2-rfid-access-control',
      question:
        'At what carrier frequency, and under which standard, does the RC522 reader communicate with the MIFARE-class cards in this project?',
      options: [
        '125 kHz, ISO/IEC 14443A',
        '13.56 MHz, Bluetooth Low Energy',
        '2.4 GHz, ISO/IEC 14443A',
        '13.56 MHz, ISO/IEC 14443A',
      ],
      correctIndex: 3,
      explanation:
        'The MFRC522 drives its antenna at 13.56 MHz, the ISO/IEC 14443A carrier. A passive card has no battery — it harvests its power from that field, wakes up, and answers the anticollision exchange with its UID and BCC.',
      hint: 'Recall the reader facts stated from the MFRC522 datasheet in the project\u2019s objectives.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-10',
      lessonId: 'p2-soil-moisture-auto-watering',
      question: 'Why does the auto-watering project choose a capacitive soil sensor instead of a resistive fork probe?',
      options: [
        'It needs no two-point calibration before use',
        'Its counts rise as the soil gets wetter',
        'Its electrodes are insulated, so no DC flows through the soil',
        'It can drive the pump directly from pin A0',
      ],
      correctIndex: 2,
      explanation:
        'A capacitive sensor\u2019s electrodes are insulated under the PCB coating; it senses the soil\u2019s dielectric through the insulation, with no DC path into the soil — so nothing corrodes and nothing electrolyses. A resistive probe passes DC through bare electrodes in wet soil and eats itself. The capacitive sensor still needs its own two-point calibration, its counts FALL as moisture rises, and the pump is switched by a MOSFET stage, never by a pin.',
      hint: 'Think about what physically happens to bare electrodes carrying DC in wet soil over time.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-11',
      lessonId: 'p2-soil-moisture-auto-watering',
      question:
        'Your own sensor calibrates at 620 counts in dry air and 410 counts in water (your measured values, not the lesson\u2019s example values). Placing the pump-ON threshold 70 counts below your dry point, as the lesson\u2019s rule prescribes, what is your ON threshold?',
      options: ['480 counts', '520 counts', '550 counts', '590 counts'],
      correctIndex: 2,
      explanation:
        'ON = dry point − 70 = 620 − 70 = 550 counts. (The matching OFF threshold would be 410 + 70 = 480 counts.) The rule transfers from the lesson; the numbers must be your own sensor\u2019s — 520 counts was the ON threshold for the lesson\u2019s EXAMPLE calibration of 590/390 counts, not a constant.',
      hint: 'Apply the lesson\u2019s placement rule to the dry point you were given — do not reuse the lesson\u2019s example thresholds.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p2-12',
      lessonId: 'p2-soil-moisture-auto-watering',
      question:
        'The soil sensor falls out of the pot and now reads dry air forever, so the counts stay above the pump-ON threshold permanently. What does the pump actually do?',
      options: [
        'It runs continuously until the soil reads wet again',
        'It cycles in bounded runs of at most 10 s separated by at least 30 s rests',
        'It stops permanently after its first 10 s run',
        'It runs for 75 s continuously, then stops for the day',
      ],
      correctIndex: 1,
      explanation:
        'The code failsafe bounds the pump regardless of readings: one run may last at most 10 s, and after any stop the pump must rest at least 30 s before running again. A stuck-dry sensor therefore produces a bounded 10 s on / 30 s off rhythm — a thirsty plant and a modest water bill, never a flood and never continuous pumping.',
      hint: 'Recall the two failsafe limits the sketch enforces with millis() timing, whatever the sensor says.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-13',
      lessonId: 'p2-stepper-motor-control',
      question:
        'Using the 28BYJ-48 figures derived in the lesson (4096 half-steps per output revolution), how many half-steps move the output shaft by 180°?',
      options: ['1024 half-steps', '2048 half-steps', '3072 half-steps', '4096 half-steps'],
      correctIndex: 1,
      explanation:
        'Half-steps = angle × 4096 / 360 = 180 × 4096 / 360 = 2048 half-steps. Cross-checks: 90° is 1024, 270° is 3072, and a full 360° revolution is 4096 — 180° must be exactly half the revolution count.',
      hint: 'Scale the per-revolution count by the fraction of a full turn you are moving.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p2-14',
      lessonId: 'p2-stepper-motor-control',
      question:
        'After a move, the stepper sketch calls allOff(). A student then finds the shaft can be turned gently by hand, although it resisted while the position was being held. Why?',
      options: [
        'The gearbox has been mechanically disengaged by the code',
        'The position count has been reset to zero by allOff()',
        'The motor has been switched from half-step to full-step mode',
        'The coils are de-energised, so holding torque is lost but standstill current is zero',
      ],
      correctIndex: 3,
      explanation:
        'A stepper holds its position only while its coils stay energised — an energised phase draws about 82 mA at standstill, forever. allOff() de-energises every coil: standstill current falls to zero, and with it the holding torque, so the shaft can be turned by hand. The position count is bookkeeping and is not reset — which is exactly why a hand-turned shaft makes the count wrong.',
      hint: 'Ask what was paying for the holding torque while the shaft was being held.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-15',
      lessonId: 'p2-bluetooth-hc05-control',
      question:
        'The lamp is on and the fan duty is 142. Over Bluetooth, someone sends the line X9. What does the sketch do?',
      options: [
        'It switches the fan to full speed as a safe default',
        'It toggles the lamp, treating X as an unknown toggle key',
        'It replies ERR unknown command and changes nothing',
        'It replies with the status line and resets both outputs',
      ],
      correctIndex: 2,
      explanation:
        'The protocol is exact: any line that is not precisely L1, L0, F0–F9 or S gets the reply "ERR unknown command" and no state moves — a following S would still report lamp=1, fanDuty=142. Parsers in real products are strict for exactly this reason: a stray byte must never become an order.',
      hint: 'Recall the protocol rule written for lines that match none of the defined commands.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-16',
      lessonId: 'p2-bluetooth-hc05-control',
      question: 'At what baud rate does the HC-05 run in AT-command mode, used for configuration such as changing the pairing PIN?',
      options: ['9600 baud', '38400 baud', '115200 baud', '4800 baud'],
      correctIndex: 1,
      explanation:
        'AT-command mode runs at 38400 baud (a datasheet fact); ordinary data mode runs at 9600 baud, which is the rate the sketch\u2019s SoftwareSerial port uses. The two ends of a UART must always agree on speed, so configuration and data exchange happen at their own stated rates.',
      hint: 'Do not confuse the configuration rate with the 9600 baud data-mode default the sketch uses.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p2-17',
      lessonId: 'p2-temperature-controlled-fan',
      question:
        'On the temperature-controlled fan\u2019s curve (30% at 26 °C rising linearly to 100% at 34 °C), how many PWM counts does the fan receive at 32 °C?',
      options: ['188 counts', '210 counts', '233 counts', '166 counts'],
      correctIndex: 1,
      explanation:
        'Duty = 30 + (32 − 26) / (34 − 26) × 70 = 30 + (6/8) × 70 = 30 + 52.5 = 82.5%. Counts = round(82.5 × 255 / 100) = round(210.375) = 210 counts. Neighbouring whole-degree steps are 188 counts at 31 °C and 233 at 33 °C — the DHT11\u2019s 1 °C resolution quantises the curve into this staircase.',
      hint: 'First find the duty percent from the linear curve, then convert percent to counts out of 255.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p2-18',
      lessonId: 'p2-temperature-controlled-fan',
      question:
        'Mid-afternoon, one DHT11 read fails and the library returns NaN, while the fan is running. What does the temperature-controlled fan sketch do with the fan?',
      options: [
        'It switches the fan off at once, treating NaN as a cold room',
        'It drives the fan to full speed as a precaution',
        'It stops sampling the sensor for the rest of the run',
        'The fan holds its current state',
      ],
      correctIndex: 3,
      explanation:
        'A failed read is information, not a temperature: the sketch reports the failure on Serial and holds the fan\u2019s current state. A missed reading is not evidence the room cooled, and switching a load on a sensor failure would design a fault into the controller. Sampling continues at the usual 2 s interval.',
      hint: 'Recall how the sketch treats a reading that never arrived, as distinct from a low reading.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-19',
      lessonId: 'p2-capstone-room-automation',
      question:
        'In the capstone room controller, the LDR reads 743 counts (the lesson\u2019s daylight model point) and a person walks past the PIR, which reports motion. What does the lamp do?',
      options: [
        'The lamp stays off, because the count is not below 500',
        'The lamp turns on, because motion alone satisfies the rule',
        'The lamp turns on for exactly 30 s, then re-checks the light',
        'The lamp flashes once to acknowledge the motion',
      ],
      correctIndex: 0,
      explanation:
        'The automation rule is an AND: lamp ON only when the LDR count is below 500 (dark enough) AND motion was seen within the last 30 s. At 743 counts the room is at the daylight model point, so the light half of the rule vetoes the lamp however much motion there is — which is the entire point of an automation that saves power instead of performing it.',
      hint: 'State the capstone\u2019s one automation rule in full, then test each half of it against the scenario.',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p2-20',
      lessonId: 'p2-capstone-room-automation',
      question:
        'For how long after power-up does the capstone controller ignore the PIR, and what happens to the lamp during that period?',
      options: [
        '10 s, while the lamp runs a self-test flash',
        '60 s, with the lamp held off and the PIR ignored',
        '30 s, with the lamp on so the room is never dark at start-up',
        '120 s, with the lamp following the LDR only',
      ],
      correctIndex: 1,
      explanation:
        'The PIR needs 30–60 s to stabilise after power-up, and its output in that window is meaningless flicker. The sketch therefore declares a 60 s warm-up: the lamp is held off, the PIR is ignored, and the LCD says "PIR warming up" — the system states its own limitation on its own display.',
      hint: 'Recall the PIR\u2019s stabilisation time from the sensing lesson, and the warm-up state the capstone designs around it.',
      difficulty: 'recall',
    },
  ],
};
