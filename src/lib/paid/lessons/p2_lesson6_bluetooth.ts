// src/lib/paid/lessons/p2_lesson6_bluetooth.ts
//
// Paid Module P2, Lesson 6 — Bluetooth Control with the HC-05.
// SERVER-ONLY paid data (see ../paidLessons.ts header). Authored per
// paid-p2/BUILD-BRIEF.md: every circuit below carries a circuit-test
// record from sim-worker3.ts (app MNA solver + computed traces), all
// PASS, all labelled simulated/computed — nothing was bench-verified.
// HC-05 figures are datasheet facts (module supply 3.6–6 V regulated
// pin, data mode 9600 baud, AT mode 38400 baud, default PIN 1234).
// Loads are low-voltage DC only: an LED lamp and a 5 V fan through
// Module P1 Lesson 3's MOSFET stage. No relay, no mains.
import type { PaidLesson } from '../paidLessons';

export const P2_LESSON_6: PaidLesson = {
  id: 'p2-bluetooth-hc05-control',
  productId: 'arduino-circuit-projects',
  moduleId: 'p2-advanced-projects',
  title: 'Bluetooth Control: commanding your project from a phone with the HC-05',
  description:
    'Give a project a wireless remote: wire an HC-05 safely across the 5 V / 3.3 V logic boundary with a computed 1 kΩ/2 kΩ divider (3.333 V), speak SoftwareSerial at 9600 baud on D10/D11 so hardware Serial stays free for debugging, and run a small exact command protocol — L1/L0 for the lamp, F0–F9 for fan duty, S for status — over low-voltage loads only.',
  isFixture: false,
  extendsFreeLessons: ['ard-serial-monitor', 'ard-pwm-analog-write'],
  estimatedMinutes: 90,
  body: {
    objectives: [
      'Wire an HC-05 across the logic-level boundary correctly: derive the 1 kΩ/2 kΩ divider that puts 3.333 V on its RX pin, and prove with the VIH margin method that its 3.3 V TX needs no divider on the way back.',
      'State the HC-05 datasheet facts that govern the design — module supply 3.6–6 V on the regulated pin, data mode 9600 baud, AT mode 38400 baud, default pairing PIN 1234 — and change the PIN rather than leaving the default.',
      'Explain why SoftwareSerial on D10/D11 at 9600 baud is the right design here: it keeps the hardware Serial on D0/D1 free for debugging, at the one software rate that is reliable.',
      'Implement and trace an exact text command protocol — L1/L0, F0–F9 with duty = round(d × 255/9), and S for status — including the rule that an unknown command gets an error reply and changes nothing.',
    ],
    sections: [
      {
        heading: 'What you build: a phone becomes the remote control',
        paragraphs: [
          'Until now your projects have taken orders from exactly one place: a person standing at the keyboard, typing into the Serial Monitor (free Lesson 10). This project cuts that cord. An HC-05 Bluetooth module gives the Uno a wireless serial link — a phone pairs with it, a Bluetooth terminal app sends the same kind of text commands you typed in Lesson 10, and the sketch obeys them. You will control two loads: an LED lamp (on/off) and a 5 V fan (ten speed steps by PWM, free Lesson 9), both low-voltage DC, the fan driven through the MOSFET switch you designed in Module P1, Lesson 3. No relay appears in this project, and nothing here goes anywhere near mains — wireless control changes how commands arrive, never what may be switched.',
          'The parts, with honest specs. The HC-05 module: a Bluetooth serial bridge on a breakout board. Its VCC pin accepts 3.6–6 V because the board carries its own regulator (the bare HC-05 chip underneath is a 3.3 V part — that distinction matters and the next section uses it). Its UART defaults are datasheet facts: data mode runs at 9600 baud; AT-command mode, used for configuration, runs at 38400 baud; the default pairing PIN is 1234 — a default this lesson will tell you to change. Add two resistors for a divider (1 kΩ and 2 kΩ), the LED lamp circuit from free Lesson 6 (LED + 220 Ω), a small 5 V fan (200 mA class, labelled typical) with the P1 Lesson 3 MOSFET stage (logic-level MOSFET, 100 Ω gate resistor, 10 kΩ pull-down, flyback diode across the fan), and your Uno.',
          'The one-sentence design: the phone talks Bluetooth to the HC-05; the HC-05 talks UART to the Uno through a software serial port on D10/D11; the Uno\'s real Serial port stays connected to your computer the whole time, printing every command it receives — so when something misbehaves at a distance, you can still watch it think.',
        ],
      },
      {
        heading: 'The circuit: crossing the 5 V / 3.3 V boundary honestly, and the power budget',
        paragraphs: [
          'The HC-05 speaks 3.3 V logic; the Uno speaks 5 V logic. One direction is dangerous, the other is merely tight, and the lesson prices both. Dangerous direction first: Uno TX (5 V HIGH) into HC-05 RX. A 5 V HIGH exceeds the module\'s 3.3 V logic class, so the line goes through a divider (circuit test P2-6(a), MNA-simulated): 1 kΩ on top, 2 kΩ to ground, the HC-05 RX pin at the middle node. Node voltage = 5 × 2/(1 + 2) = 5 × 2/3 = 3.333 V — inside the 3.3 V logic class. The divider\'s own cost: current = 5/(1000 + 2000) = 5/3000 = 1.667 mA, drawn only while the line is HIGH. Two resistors, two computed numbers, problem solved properly — never connect 5 V logic straight into this module and hope.',
          'The return direction needs no divider, and the free Lesson 13 margin method proves it: the HC-05\'s TX drives its HIGH at 3.3 V, and the Uno\'s input needs at least VIH = 3.0 V to read a HIGH reliably. 3.3 V clears 3.0 V — by 0.3 V of margin. It is the same style of check you ran on the PIR sensor\'s 3.3 V output in Lesson 13: a 3.3 V HIGH into a 5 V Uno input is legitimate, with a modest margin you state rather than assume. So: divider on the way in, straight wire on the way back.',
          'Why a software serial port at all? The Uno\'s hardware UART lives on D0/D1 and is wired to the USB connection — free Lesson 10\'s warning. Put the HC-05 there and you lose your debugging window and fight the USB chip for the line. SoftwareSerial on D10 (RX) and D11 (TX) gives the module its own port at 9600 baud — the HC-05\'s data-mode default, and the rate at which software serial is reliable — while hardware Serial stays on the computer, free for the debug mirror the sketch prints. That is the design reason, stated plainly: the second port is bought with a library so the first port can keep telling you the truth.',
          'The power budget (circuit test P2-6(c)): Uno ≈ 50 mA allowance; HC-05 40 mA allowance (connected-class typical draw, labelled allowance — a paired, communicating module draws tens of milliamps, and the budget uses a round allowance above its idle draw); the lamp LED is the free-course LED circuit, (5 − 2.0)/220 = 13.636 mA (MNA-simulated); the fan is a 200 mA-class typical load through the MOSFET. Total ≈ 50 + 40 + 13.636 + 200 = 303.6 mA ≈ 304 mA — inside the 500 mA USB budget, PASS. And the loads repeat P1 Lesson 3\'s discipline: the fan\'s 200 mA never touches a pin; D6\'s PWM only holds a MOSFET gate.',
        ],
      },
      {
        heading: 'The protocol: small, exact, and rude to strangers',
        paragraphs: [
          'A remote control needs a language, and a good one fits on an index card. Ours is one command per line, each line ended by the terminal app\'s newline: L1 turns the lamp on, L0 turns it off. F followed by one digit sets the fan: F0 is off, F9 is full speed, and the duty between is duty = round(d × 255/9) — so F1 = 28, F2 = 57, F3 = 85, F4 = 113, F5 = 142 (142/255 ≈ 55.7%), F6 = 170, F7 = 198, F8 = 227, F9 = 255. The full map is computed in circuit test P2-6(b), and the sketch\'s integer form of the same formula — (d × 255 + 4)/9 — was verified to produce the identical ten values. S asks for status and gets exactly one line back: "STATUS lamp=<0/1> fanDuty=<0-255>", for example "STATUS lamp=1 fanDuty=142".',
          'The most important line of the protocol is the one for everything else: any line that is not exactly one of the commands above — a typo like X9, a half-typed F, a stray character from a terminal app — gets the reply "ERR unknown command" and changes NOTHING. No state moves on an unrecognised order. That sounds obvious until you imagine the alternative: a fan that jumps to full speed because a stray byte landed in the wrong variable. Parsers in real products are strict for exactly this reason, and yours is strict from its first day. The computed trace in circuit test P2-6(b) runs a byte stream through the sketch\'s logic — L1, F5, S, then the unknown X9, then S again — and shows the status after X9 identical to the status before it.',
          'One configuration duty before the project is finished: the pairing PIN. The HC-05 ships with the default PIN 1234 (datasheet), which every other HC-05 on Earth also ships with — anyone in Bluetooth range who knows the module\'s name can pair and send your fan commands. The fix is an AT command (AT+PSWD) sent in AT-command mode at 38400 baud. This lesson scopes that honestly as an overview — connect, enter AT mode, change the PIN, note the new one down — not a full AT manual; the module\'s datasheet holds the complete command set when you want more (name, role and baud are all changeable the same way). Do not change the data-mode baud away from 9600 unless you change the sketch to match: the two ends of a UART must always agree on speed, as free Lesson 10 taught.',
        ],
      },
      {
        heading: 'The sketch: P2S6_BluetoothControl',
        paragraphs: [
          'The sketch includes SoftwareSerial (part of the Arduino AVR core — nothing to install), opens the module port on D10/D11 at 9600, and keeps Serial.begin(9600) for the computer. Every line received is mirrored to the computer first ("BT command: …"), then handled: handleLine() trims the line ending, ignores blank lines, matches L1/L0 exactly, accepts F only with exactly one digit after it, answers S with the status string, and lets everything else fall through to the error reply with no state change. applyOutputs() is the single place the lamp pin and fan PWM are written, so the outputs can never disagree with the lampOn/fanDuty state the status reply reports.',
        ],
        code: `// P2S6_BluetoothControl - Paid Module P2, Lesson 6: Bluetooth Control.
//
// Wiring (HC-05 Bluetooth module):
//   HC-05 VCC -> 5 V (module regulated pin accepts 3.6-6 V, datasheet).
//   HC-05 GND -> GND.
//   HC-05 TX  -> D10 (SoftwareSerial RX). No divider needed this way:
//   its 3.3 V HIGH clears the Uno 3.0 V VIH minimum by 0.333 V.
//   D11 (SoftwareSerial TX) -> 1 kohm -> HC-05 RX, with 2 kohm from
//   HC-05 RX to GND: the divider gives 5 x 2/3 = 3.333 V at HC-05 RX.
//   Lamp LED -> D4 through 220 ohm to GND (the free-course LED circuit).
//   Fan -> 5 V fan through the Module P1 Lesson 3 MOSFET stage, gate
//   driven by PWM on D6 (100 ohm series + 10 kohm pull-down at gate).
//   LOW-VOLTAGE loads only: an LED lamp and a 5 V fan. No relay, no mains.
//
// Using SoftwareSerial on D10/D11 at 9600 baud (the HC-05 data-mode
// default, and the reliable software-serial rate) keeps the hardware
// Serial on D0/D1 free for debugging on the computer.
//
// Command protocol (one command per line, line ends with newline):
//   L1  lamp on          L0  lamp off
//   F0..F9  fan speed: duty = round(digit x 255 / 9), F0=0, F5=142, F9=255
//   S   status query -> replies "STATUS lamp=<0/1> fanDuty=<0-255>"
//   Anything else -> replies "ERR unknown command", no state changes.
// Expected behaviour is COMPUTED; this build was compile-verified and
// simulation-checked, NOT bench-tested.

#include <SoftwareSerial.h>

SoftwareSerial bluetooth(10, 11);  // RX = D10, TX = D11

const int lampPin = 4;
const int fanPin = 6;              // PWM pin, drives the MOSFET gate

bool lampOn = false;
int fanDuty = 0;

int fanDutyForDigit(int digit) {
  // duty = round(d x 255 / 9): F0 -> 0, F5 -> 142, F9 -> 255.
  return (digit * 255 + 4) / 9;    // +4 before /9 rounds to nearest
}

void applyOutputs() {
  digitalWrite(lampPin, lampOn ? HIGH : LOW);
  analogWrite(fanPin, fanDuty);
}

void sendStatus() {
  bluetooth.print("STATUS lamp=");
  bluetooth.print(lampOn ? 1 : 0);
  bluetooth.print(" fanDuty=");
  bluetooth.println(fanDuty);
}

void handleLine(String line) {
  line.trim();
  if (line.length() == 0) return;  // ignore blank lines / line endings

  if (line == "L1") {
    lampOn = true;
    applyOutputs();
    bluetooth.println("OK lamp on");
  } else if (line == "L0") {
    lampOn = false;
    applyOutputs();
    bluetooth.println("OK lamp off");
  } else if (line.length() == 2 && line[0] == 'F' &&
             line[1] >= '0' && line[1] <= '9') {
    fanDuty = fanDutyForDigit(line[1] - '0');
    applyOutputs();
    bluetooth.print("OK fan duty=");
    bluetooth.println(fanDuty);
  } else if (line == "S") {
    sendStatus();
  } else {
    bluetooth.println("ERR unknown command");
  }
}

void setup() {
  pinMode(lampPin, OUTPUT);
  pinMode(fanPin, OUTPUT);
  applyOutputs();
  Serial.begin(9600);        // hardware Serial: free for debugging
  bluetooth.begin(9600);     // HC-05 data-mode default baud
  Serial.println("P2S6 BluetoothControl: commands L1/L0, F0-F9, S");
  bluetooth.println("READY");
}

void loop() {
  if (bluetooth.available()) {
    String line = bluetooth.readStringUntil('\\n');
    Serial.print("BT command: ");
    Serial.println(line);    // mirror to the computer for debugging
    handleLine(line);
  }
}`,
      },
      {
        heading: 'Expected behaviour — and how this project was validated',
        paragraphs: [
          'What you should see: on power-up the module\'s LED blinks fast (unpaired), your phone finds the HC-05, you pair with the PIN (1234 until you change it — change it), and the blink slows. In the terminal app, send L1: the lamp lights and the module replies "OK lamp on"; the computer\'s Serial Monitor shows "BT command: L1" at the same moment. F5 replies "OK fan duty=142" and the fan settles near half speed; F9 spins it fully up; S answers "STATUS lamp=1 fanDuty=255" (with whatever your current state is); X9 answers "ERR unknown command" and — check with S — nothing has moved. L0 and F0 park everything. Every one of those replies is a computed trace from the sketch\'s own logic (circuit test P2-6(b)), reproduced exactly.',
          'How the circuits in this lesson were validated: every circuit this lesson asks you to build was tested in a virtual environment before publication, under this course\'s circuit-test rule. The level-shift divider and the lamp LED branch were simulated with the app\'s own MNA circuit solver; the protocol, duty map and rail budget are computed traces of the arithmetic shown in the text; the HC-05 supply, baud and PIN figures were checked against the module\'s datasheet facts. The full records — method, expected value, simulated value, verdict — are in this lesson\'s circuitTests data, and every case passed.',
          'All of these results are simulated/computed — not bench-verified. No phone was paired, no fan was spun on a real bench in the making of this lesson. The sketch was compile-verified with arduino-cli for the Uno. Treat the numbers as design values from stated models (the HC-05\'s 40 mA and the fan\'s 200 mA are labelled allowances/typical class figures, as the budget section states), and expect a real build to land close to them, not on them.',
        ],
      },
      {
        heading: 'Make it yours',
        paragraphs: [
          'Natural next steps, all inside the same rules. Add a command of your own — T could toggle the lamp (read the state, write the opposite) — and notice how the protocol grows by one exact line and one exact reply, nothing fuzzier. Add a second status field (report the last command received) and watch the S reply stay parseable. Or take the capstone direction early: put the lamp and fan under automatic rules as well as remote ones — a light sensor that may veto the lamp in daylight — and decide, in the open, which wins when the phone and the sensor disagree; that arbitration question is the whole of Module P2\'s final project in miniature.',
          'Two boundaries do not move with the variations: the loads stay low-voltage DC through proper switch stages (a bigger fan gets the P1 Lesson 3 treatment and its own supply, grounds common), and the PIN never stays 1234. Wireless control is convenience; it is not a licence to switch anything bigger, and it is not secure by default — you make it so, with the PIN, on purpose.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p2-l6-hc05-control',
        title: 'HC-05 Bluetooth control: module, divider and low-voltage loads',
        caption: 'Our own diagram specification: SoftwareSerial on D10/D11, a 1 kΩ/2 kΩ divider into HC-05 RX, a straight wire back, and only low-voltage loads — LED lamp and a 5 V fan via the P1 Lesson 3 MOSFET stage. No relay, no mains. Simulated/computed values, not bench-verified.',
        elements: [
          'HC-05 module: VCC pin accepts 3.6–6 V (regulated pin, datasheet); UART data mode 9600 baud',
          'Divider: 1 kΩ (top) + 2 kΩ (to GND) into HC-05 RX',
          'Arduino Uno: SoftwareSerial RX D10, TX D11; hardware Serial D0/D1 left free for debugging',
          'Lamp: LED + 220 Ω on D4 (free-course LED circuit, 13.636 mA)',
          'Fan: 5 V, 200 mA class (typical), via logic-level MOSFET stage (P1 L3): gate from D6 PWM, 100 Ω series, 10 kΩ pull-down, flyback diode across the fan',
        ],
        connections: [
          '5 V -> HC-05 VCC; GND -> HC-05 GND',
          'HC-05 TX -> D10 (SoftwareSerial RX) — straight wire, no divider',
          'D11 (SoftwareSerial TX) -> 1 kΩ -> HC-05 RX node; HC-05 RX node -> 2 kΩ -> GND',
          'D4 -> 220 Ω -> LED -> GND (lamp)',
          '5 V rail -> fan -> MOSFET drain; MOSFET source -> GND; D6 -> 100 Ω -> gate; gate -> 10 kΩ -> GND; flyback diode across the fan',
        ],
        labels: ['HC-05 RX node = 3.333 V', 'Divider current = 1.667 mA', 'HC-05 TX 3.3 V vs VIH 3.0 V: 0.3 V margin', 'Lamp LED = 13.636 mA', 'Rail total ≈ 304 mA < 500 mA'],
        formula: 'V_RX = 5 × 2 kΩ/(1 kΩ + 2 kΩ) = 3.333 V;  fan duty = round(d × 255/9): F5 = 142, F9 = 255',
      },
    ],
    workedExamples: [
      {
        title: 'Design the level-shift divider and audit the return line',
        given: [
          'Uno TX HIGH = 5 V; HC-05 logic class 3.3 V (module datasheet facts)',
          'Divider stock: 1 kΩ and 2 kΩ; Uno input VIH minimum 3.0 V (free Lesson 13 margin method)',
        ],
        steps: [
          'Divider node: V = 5 × 2000/(1000 + 2000) = 5 × 2/3 = 3.333 V — inside the HC-05\'s 3.3 V logic class (MNA-simulated, circuit test P2-6(a)).',
          'Divider current: I = 5/3000 = 1.667 mA while the line is HIGH — the price of the level shift, and a small one.',
          'Return line audit: HC-05 TX HIGH = 3.3 V; Uno needs ≥ 3.0 V; margin = 3.3 − 3.0 = 0.3 V — clears, so no divider (and no level shifter) is fitted on the return.',
          'The asymmetry is the lesson: 5 V into a 3.3 V input is over-voltage and must be divided; 3.3 V into a 5 V input is merely a margin to verify.',
        ],
        answer: '1 kΩ/2 kΩ divider gives 3.333 V at 1.667 mA into HC-05 RX; the return line passes the VIH audit with 0.3 V margin and needs nothing. (MNA-simulated + computed — not bench-verified.)',
      },
      {
        title: 'Trace a command stream through the protocol',
        given: [
          'Protocol: L1/L0 lamp; F0–F9 fan with duty = round(d × 255/9); S status → "STATUS lamp=<0/1> fanDuty=<0-255>"; anything else → "ERR unknown command", no state change',
          'Stream to trace: L1, F5, S, X9, S, F9, L0, F0, S (starting state lamp off, fanDuty 0)',
        ],
        steps: [
          'Duty map first: round(d × 255/9) for d = 0…9 gives 0, 28, 57, 85, 113, 142, 170, 198, 227, 255 — so F5 = 142 counts ≈ 55.7% and F9 = 255.',
          'L1 → "OK lamp on" (lamp=1). F5 → "OK fan duty=142" (fanDuty=142). S → "STATUS lamp=1 fanDuty=142".',
          'X9 → "ERR unknown command"; state afterwards is still lamp=1, fanDuty=142 — proven by the next S, which replies "STATUS lamp=1 fanDuty=142" again.',
          'F9 → fanDuty=255. L0 → lamp=0. F0 → fanDuty=0. Final S → "STATUS lamp=0 fanDuty=0".',
        ],
        answer: 'The stream ends parked (lamp off, fan off), the unknown command moved nothing, and every reply matches the sketch\'s strings exactly. (Computed trace, circuit test P2-6(b) — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The phone pairs, but commands do nothing and nothing appears on the computer Serial Monitor',
        likelyCause: 'TX/RX crossed the wrong way, or the divider is on the wrong line: the module must RECEIVE on the divided D11 line and SEND into D10. Swapped, the Uno hears nothing — and the debug mirror proves it, because no "BT command:" line ever prints.',
        fix: 'Check the crossing: HC-05 TX → D10 straight; D11 → 1 kΩ → HC-05 RX with 2 kΩ from RX to GND. Then confirm both ports are at 9600 baud — module data mode and bluetooth.begin(9600) must agree.',
      },
      {
        symptom: 'Commands work from the computer over USB but the module seems dead on its own',
        likelyCause: 'The HC-05 is in AT-command mode (38400 baud) instead of data mode (9600) — usually because its EN/KEY pin is held HIGH at power-up — or it is simply unpaired (fast-blinking LED).',
        fix: 'Power the module with EN/KEY not held HIGH so it boots into data mode, pair from the phone (PIN 1234 until you change it), and look for the slow blink of a connected module before blaming the sketch.',
      },
      {
        symptom: 'The fan runs at the wrong speed — F5 behaves like full speed, or speeds jump in big steps',
        likelyCause: 'The terminal app is sending extra characters (for example "F5" plus an unexpected suffix), so lines fail the exact-match test or a different command is being parsed; or the app sends without a newline, so readStringUntil waits.',
        fix: 'Set the terminal app to send a newline (LF) at the end of each command and no extra suffix, then watch the computer mirror: it prints the exact line received, so you can see precisely what the sketch was given.',
      },
      {
        symptom: 'Everything works until the fan starts, then the Uno resets or the module disconnects',
        likelyCause: 'The fan\'s 200 mA-class draw (and its start-up surge) is sagging the shared USB rail — a budget/supply problem (Module P1 Lessons 1–2), made visible because the budget total of ≈ 304 mA leaves less surge headroom than it appears to.',
        fix: 'Feed the fan stage from a separate 5 V supply sized for the fan, grounds common with the Uno, and keep the MOSFET stage exactly as designed — the pin was never the problem, the rail was.',
      },
    ],
    practiceQuestions: [
      {
        question: 'A teammate suggests saving two resistors by connecting the Uno\'s D11 straight into HC-05 RX, "because it worked on their bench once". Using the numbers in this lesson, explain why the divider stays.',
        answer: 'D11 drives a 5 V HIGH; the HC-05\'s logic is a 3.3 V class input. The 1 kΩ/2 kΩ divider puts 5 × 2/3 = 3.333 V on RX at a cost of 1.667 mA. "Worked once" is over-voltage luck, not a design value — the datasheet logic class is the limit, and the divider is what respects it.',
      },
      {
        question: 'What does the sketch reply to the command F7, what fan duty does it set, and what does S reply immediately afterwards if the lamp is on?',
        answer: 'F7 sets duty = round(7 × 255/9) = round(198.33) = 198 and replies "OK fan duty=198". With the lamp on, S then replies "STATUS lamp=1 fanDuty=198".',
      },
    ],
    circuitTests: [
      {
        circuit: 'P2-6(a) Level-shift divider: Uno TX 5 V → 1 kΩ → HC-05 RX node → 2 kΩ → GND; return-line VIH audit',
        method: 'MNA simulation (app solver) + computed margin check',
        expected: 'Node = 5 × 2/3 = 3.333 V; divider current = 5/3000 = 1.667 mA; HC-05 TX 3.3 V clears Uno VIH 3.0 V by 0.3 V',
        simulated: 'Node 3.333 V; divider current 1.667 mA; return margin computed 0.300 V — no divider needed on return',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-6(b) Protocol trace: duty map round(d × 255/9) and command stream L1, F5, S, X9, S, F9, L0, F0, S through the sketch logic',
        method: 'computed trace',
        expected: 'Duty map 0, 28, 57, 85, 113, 142, 170, 198, 227, 255 (F5 = 142 ≈ 55.7%); X9 → "ERR unknown command" with no state change; S → "STATUS lamp=<0/1> fanDuty=<0-255>"',
        simulated: 'Computed map identical for round() and the sketch integer form (d × 255 + 4)/9; trace: X9 left state at lamp=1 fanDuty=142, confirmed by the following S; stream ends at lamp=0 fanDuty=0',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-6(c) Rail budget: Uno 50 mA + HC-05 allowance 40 mA + lamp LED branch (5 V → 220 Ω → LED 2.0 V model) + fan 200 mA class via P1 L3 MOSFET',
        method: 'MNA simulation (app solver) + computed budget',
        expected: 'Lamp LED = (5 − 2.0)/220 = 13.636 mA; total ≈ 304 mA < 500 mA USB budget',
        simulated: 'Lamp LED 13.636 mA (MNA); computed total 303.6 mA ≈ 304 mA — inside budget',
        verdict: 'PASS',
      },
      {
        circuit: 'P2-6(d) HC-05 datasheet scrutiny: module supply 3.6–6 V regulated pin (bare chip 3.3 V); data mode 9600 baud; AT mode 38400 baud; default PIN 1234; loads LV DC only',
        method: 'datasheet scrutiny',
        expected: 'All figures as stated in the lesson; SoftwareSerial D10/D11 at 9600 keeps hardware Serial free; no relay and no mains circuit presented',
        simulated: 'Scrutiny confirmed: figures match the HC-05 datasheet facts in the brief; loads are an LED lamp and a 5 V fan via a MOSFET — no relay, no mains, by design',
        verdict: 'PASS',
      },
    ],
  },
};
