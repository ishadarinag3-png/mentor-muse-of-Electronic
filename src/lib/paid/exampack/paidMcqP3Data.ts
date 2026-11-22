/**
 * paidMcqP3Data.ts — PAID EXAM PACK, MCQ set: paid module P3 (ESP32 & IoT).
 *
 * SERVER-SIDE PAID DATA ONLY (see examPackTypes.ts): nothing in the client
 * bundle imports this file. Fourteen NEW questions examining the six paid P3
 * lessons (src/lib/paid/lessons/p3_lesson*.ts), at least two per lesson —
 * new angles, values and scenarios, never rewordings of the lessons' own
 * in-body practice questions. Every number comes from the lesson files or
 * follows from them by the lesson's own method; typical/class/allowance
 * values keep their labels in the question text. Every numeric key was
 * recomputed from first principles at authoring time; the recomputations
 * live in the audit working dir (recompute-p3.json) and the per-distractor
 * reasoning in worker-mcq-p3-notes.md. All lesson results behind these
 * questions are simulated/computed — none is claimed as bench-verified.
 */
import type { PaidMcqSet } from './examPackTypes';

export const PAID_MCQ_P3_SET: PaidMcqSet = {
  id: 'paid-mcq-p3-esp32-iot',
  title: 'Arduino & Projects — ESP32 & IoT (Paid P3)',
  questions: [
    {
      id: 'pmcq-p3-01',
      lessonId: 'p3-meet-the-esp32',
      question: 'A different 5 V logic output must feed an ESP32 GPIO, so a divider is built with a 2 kΩ top resistor and a 3 kΩ bottom resistor (the lesson\u2019s divider method, new values). What are the node voltage and the divider current?',
      options: [
        '2.000 V and 1.000 mA',
        '3.000 V and 1.000 mA',
        '3.333 V and 1.667 mA',
        '3.000 V and 1.667 mA',
      ],
      correctIndex: 1,
      explanation: 'Node: V = 5 × 3000/(2000 + 3000) = 5 × 3/5 = 3.000 V. Current: I = 5/(2000 + 3000) = 1.000 mA. The node is in spec — 3.6 − 3.000 = 0.600 V under the absolute maximum — and reads HIGH, 3.000 − 2.475 = 0.525 V over VIH. The 3.333 V / 1.667 mA pair is the lesson\u2019s 1 kΩ / 2 kΩ divider, not this one; 2.000 V divides by the top resistor\u2019s share instead of the bottom\u2019s; 1.667 mA wrongly runs 5 V through the 3 kΩ leg alone.',
      hint: 'The node takes the BOTTOM resistor\u2019s share of 5 V; the current runs through both resistors in series.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p3-02',
      lessonId: 'p3-meet-the-esp32',
      question: 'A DevKit pinout diagram seems to skip from GPIO5 straight to GPIO12. Where are GPIO 6–11?',
      options: [
        'They are the input-only pins, hidden because they cannot be outputs',
        'They are reserved strapping pins, broken out only on larger boards',
        'They are the module\u2019s flash pins, wired inside the module to its flash chip — they never reach the headers and are never used',
        'They were removed from the chip in a later silicon revision',
      ],
      correctIndex: 2,
      explanation: 'GPIO 6–11 are connected inside the ESP32 module to its own flash memory, so no DevKit brings them to a header — the gap in the numbering is the flash, not a printing error. The input-only family is GPIO 34/35/36/39, which ARE on the headers; the strapping five are GPIO 0, 2, 12, 15 and 5, also present; nothing was removed in a revision.',
      hint: 'Ask what is inside the metal-can module that needs six dedicated pins of its own.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p3-03',
      lessonId: 'p3-meet-the-esp32',
      question: 'An ESP32 node runs its sketch happily while idle, but resets at the very moment it starts transmitting on Wi-Fi. Its average current looks modest. What is the first diagnosis?',
      options: [
        'Supply starvation at the burst: transmitting lunges to the 240 mA class on top of the running load, the rail sags, and the chip resets — feed it from a supply able to deliver at least 0.5 A, as the datasheet requires',
        'An ADC2 reading colliding with the Wi-Fi driver, which resets the chip',
        'A strapping pin held at the wrong level, so the board reboots into download mode',
        'The sketch\u2019s average current is too high, so the regulator shuts down thermally',
      ],
      correctIndex: 0,
      explanation: 'The datasheet\u2019s RF table (typical figures) puts a connected board in the 95–100 mA class just receiving, but a transmit burst reaches 240 mA — and a supply, cable or port that cannot hold the 3.3 V rail up through that burst lets the chip\u2019s own supervision reset it. The average is not the test; the peak is, which is why the datasheet\u2019s rule is a supply able to deliver at least 0.5 A. The ADC2/Wi-Fi conflict corrupts analog reads, it does not reset the board; strapping faults stop booting, not transmitting; and a thermal story needs sustained excess current, not a modest average.',
      hint: 'Compare the current at the failing moment with the current on average — which one does the supply actually have to survive?',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p3-04',
      lessonId: 'p3-esp32-arduino-ide',
      question: 'In the strapping table, what does holding GPIO15 (MTDO) LOW at reset do?',
      options: [
        'It selects the 1.8 V internal LDO for the flash rail',
        'It selects Joint Download Boot, so the chip waits for an upload',
        'It makes the pin input-only for the rest of the run',
        'It silences the boot log — the board starts without its usual startup chatter',
      ],
      correctIndex: 3,
      explanation: 'GPIO15/MTDO is the boot-log strapping pin: its reset default is 1 (internal pull-up), and sampling it at 0 at reset disables the ROM boot log — a board that starts silently may simply have this pin pulled down. The 1.8 V flash-rail trap belongs to GPIO12/MTDI; Joint Download Boot is GPIO0 = 0 with GPIO2 = 0; and no strapping pin changes a pin\u2019s input/output nature — the input-only family is GPIO 34–39.',
      hint: 'Each strapping pin has one reset job — MTDO\u2019s job concerns what the chip prints while it boots.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p3-05',
      lessonId: 'p3-esp32-arduino-ide',
      question: 'A sketch compiles cleanly with pinMode(34, OUTPUT) and toggles GPIO34 in its loop, yet the LED wired there never lights — not even faintly. What is happening?',
      options: [
        'The Serial monitor is at the wrong baud rate, so the writes are not reaching the pin',
        'GPIO34 has no output driver and no internal pull-up or pull-down — it is input-only by physics, so there is no hardware for the write to act on; move the LED to a capable output such as GPIO25',
        'GPIO34 is an ADC2 pin, so Wi-Fi is blocking its digital writes',
        'The LED\u2019s resistor is too large for a 3.3 V pin to overcome',
      ],
      correctIndex: 1,
      explanation: 'The compiler has no reason to refuse pinMode(34, OUTPUT): the instruction is legal, the hardware is absent. GPIO34 is one of the input-only pins (GPIO 34/35/36/39 on the headers) — no output driver, no internal pulls — which is exactly why the module parks its analog sensor there and keeps outputs on pins like the GPIO25 workhorse. Baud rate affects only Serial text; GPIO34 belongs to ADC1, not ADC2; and a merely oversized resistor would dim an LED on a real output, not silence a pin that cannot drive at all.',
      hint: 'The pin was chosen for the lesson\u2019s sensor precisely because of what it lacks — what does it lack?',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p3-06',
      lessonId: 'p3-wifi-web-server',
      question: 'The sensor board has joined, printed its address on Serial, and serves its page to a laptop on the home Wi-Fi — but a phone browser on the same router\u2019s guest network cannot open the page at all. What is the most likely explanation?',
      options: [
        'The DHT11 reads are failing, so the server has nothing to serve',
        'The data line\u2019s pull-up is tied to the wrong rail, so the page never builds',
        'The phone is on a different network from the board — a guest network (or mobile data) is not the board\u2019s LAN, so the board\u2019s LAN address is unreachable from it; join the phone to the same home network',
        'The page\u2019s 5 s auto-refresh is too fast for a phone browser',
      ],
      correctIndex: 2,
      explanation: 'A station-mode board is a citizen of the one LAN its router admitted it to, at the address the router assigned. A guest network is deliberately a separate network, and mobile data is another one again — from either, the board\u2019s LAN address simply does not route, which is the LAN doing its job. Failed sensor reads would still serve a page (last good values plus the read-failed flag); a pull-up fault shows up in the readings, not in reachability; and the 5 s refresh is one meta line no phone struggles with.',
      hint: 'The board printed an address on ONE network. Which network is the phone actually on?',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p3-07',
      lessonId: 'p3-wifi-web-server',
      question: 'In this lesson the ESP32 is used in station (STA) mode. What does that mode mean, exactly?',
      options: [
        'The ESP32 joins the existing home router as a client, is authenticated, and receives a LAN address from the router\u2019s pool',
        'The ESP32 becomes the network, broadcasting its own SSID for phones to join directly',
        'The ESP32 connects to the router only while it is serving a page, then disconnects',
        'The ESP32 relays the router\u2019s signal to extend its range',
      ],
      correctIndex: 0,
      explanation: 'Station mode makes the ESP32 a client of a network that already exists — like a phone joining home Wi-Fi — and the router assigns its address, which is why the sketch prints the address it actually received on every boot. Becoming the network itself, with its own SSID and no internet behind it, is access-point (AP) mode, the other role. A station stays joined while powered, serving or not; and nothing in either mode turns the board into a range extender.',
      hint: 'One mode joins a network; the other mode IS a network. This lesson builds the joining one.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p3-08',
      lessonId: 'p3-sensor-to-cloud',
      question: 'The cloud logger runs through a ten-minute router reboot. When Wi-Fi returns, the ThingSpeak chart shows a plain gap for those ten minutes and then resumes with fresh points — no cluster of backdated entries appears. Why?',
      options: [
        'The missing updates were rejected, and entry_id 0 entries are hidden by the chart',
        'The write key expired during the outage and was silently renewed',
        'The NaN rule deleted the samples taken while the router was down',
        'The logger keeps no backlog by design: samples it cannot send are lost and reported on Serial, and logging resumes from the current reading when the connection returns',
      ],
      correctIndex: 3,
      explanation: 'This logger\u2019s honesty is narrower than perfect recall, and the lesson states it: it stores nothing up and sends nothing late, so a Wi-Fi dropout is a chart gap — the truth about those ten minutes. Rejected updates (entry_id 0) are a different event, counted with a back-off while the network is UP; the write key does not expire mid-outage; and the NaN rule governs failed sensor reads, not unsent good ones. A design that must not lose samples needs local storage with timestamps — a different project.',
      hint: 'What does this logger do with a good reading at a moment when there is nowhere to send it?',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p3-09',
      lessonId: 'p3-sensor-to-cloud',
      question: 'A second node is proposed at a 30 s reporting cadence on the same free ThingSpeak account (verified free-tier allowance: under 3,000,000 messages/year). How many messages per day and per year does the 30 s node alone send, and what share of the allowance is that?',
      options: [
        '4,320 per day — 1,576,800 per year, about 53% of the allowance',
        '2,880 per day — 1,051,200 per year, about 35% of the allowance',
        '1,440 per day — 525,600 per year, about 18% of the allowance',
        '2,880 per day — 1,051,200 per month, about 35% of the allowance',
      ],
      correctIndex: 1,
      explanation: 'Messages per day = 86400 / 30 = 2,880. Per year: 2,880 × 365 = 1,051,200. Share of the allowance: 1,051,200 / 3,000,000 = 35.04% — about 35%. The 4,320 / 1,576,800 / 53% figures are the lesson\u2019s 20 s cadence, and 1,440 / 525,600 is its 60 s cadence; the last option keeps the right counts but stretches the period from a year to a month, which would blow the allowance many times over.',
      hint: 'Two divisions and a multiplication: 86400 ÷ interval, × 365, then ÷ 3,000,000 for the share.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p3-10',
      lessonId: 'p3-control-from-anywhere',
      question: 'Why does this lesson\u2019s MQTT design publish its commands with the retained flag NOT set?',
      options: [
        'Because the public test broker cannot store retained messages',
        'Because retained messages are charged against the ThingSpeak allowance',
        'Because a retained message is kept by the broker and handed to every new subscriber — a retained command would be replayed at every reconnect and could switch a load unasked; retained suits state, never commands',
        'Because the PubSubClient library does not support retained publishes',
      ],
      correctIndex: 2,
      explanation: 'A broker stores nothing — with one exception: the single retained message per topic, delivered to each client the moment it subscribes. Retain a state report and a late-joining phone learns the truth at once; retain a command like RELAY ON and every future reconnect replays it, switching the load with nobody asking — the lesson names this the trap and retains nothing, publishing state afresh on every command and reconnect instead. The test broker does support retained messages; the ThingSpeak allowance belongs to a different lesson\u2019s HTTP service; and the library supports the flag — the design declines it.',
      hint: 'A retained message is the one message a broker DOES keep. Who receives it, and when?',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p3-11',
      lessonId: 'p3-control-from-anywhere',
      question: 'The relay driver is rebuilt with a 680 Ω base resistor instead of 470 Ω (same 3.3 V GPIO, Vbe 0.7 V model, same coil needing 68.571 mA). What base current does GPIO26 now supply, and what is the forced β?',
      options: [
        '3.824 mA, forced β ≈ 17.9',
        '5.532 mA, forced β ≈ 12.4',
        '4.853 mA, forced β ≈ 14.1',
        '3.824 mA, forced β ≈ 12.4',
      ],
      correctIndex: 0,
      explanation: 'Base current: I_B = (3.3 − 0.7)/680 = 2.6/680 = 3.824 mA. Forced β = I_coil / I_B = 68.571 / 3.824 ≈ 17.9 — still far below a small transistor\u2019s linear β, so the switch remains saturated, though with less margin than the fitted design. The 5.532 mA / β ≈ 12.4 pair belongs to the lesson\u2019s 470 Ω resistor; 4.853 mA forgets the 0.7 V base-emitter drop (3.3/680); and the last option pairs the new current with the old β, which cannot both be true for the same coil current.',
      hint: 'The base resistor sees 3.3 V minus the junction drop. Then divide the coil current by your new base current.',
      difficulty: 'calculation',
    },
    {
      id: 'pmcq-p3-12',
      lessonId: 'p3-control-from-anywhere',
      question: 'A learner\u2019s relay lamp starts switching at odd hours with no command from them. Their sketch still uses the literal topic namespace from the lesson listing, on the public test broker. What has most likely happened, and what is the real fix?',
      options: [
        'A retained command from their own earlier session is being replayed — they must clear the topic',
        'The flyback diode is fitted backwards, so the coil picks up noise and pulls in by itself',
        'Their router port-forward is leaking commands from the internet — they must close the port',
        'The public test broker is shared and unauthenticated: anyone can publish to a guessable topic, and a personal namespace is hygiene, not security — the fix is their own broker or account with real credentials, not a cleverer topic name',
      ],
      correctIndex: 3,
      explanation: 'On test.mosquitto.org anyone in the world can subscribe to or publish any topic, and a namespace left as the listing\u2019s placeholder (or any guessable tag) collides with other learners and invites strangers — the lesson\u2019s framing is that this can be reduced, never prevented, on a public broker. The loads in this lesson are a bench LED and a low-voltage lamp precisely so this failure is a lesson, not an incident; anything that must not be stranger-switched belongs on a private broker with a username and password. Nothing was retained in this design, a backwards diode would short the coil rather than switch it politely, and this design never opens a router port — control rides the board\u2019s outbound connection.',
      hint: 'Who else is allowed to publish to that topic, on that broker, with that namespace?',
      difficulty: 'application',
    },
    {
      id: 'pmcq-p3-13',
      lessonId: 'p3-iot-capstone-weather-station',
      question: 'The capstone averages 16 LDR samples before reporting the light reading. What does that averaging actually buy?',
      options: [
        'It divides any steady sensor error by 16, so a mis-reading divider becomes accurate',
        'The random noise\u2019s spread falls to σ ÷ 4 (√16) — the reported count steadies, while a systematic error, such as the LDR\u2019s own resistance spread, is averaged in unchanged',
        'It extends the ADC\u2019s calibrated accuracy beyond the ≈2450 mV line',
        'It lets the station sample the DHT11 sixteen times faster than its 1 s minimum',
      ],
      correctIndex: 1,
      explanation: 'Averaging N samples divides the random noise by √N: for N = 16, σ ÷ √16 = σ ÷ 4. That is all it buys — a steadier number. A steady error is the mean of every sample, so averaging preserves it faithfully: a divider that reads high because the sensor\u2019s resistance spread says so reads high sixteen times in a row. Averaging does not move the ADC\u2019s calibrated-accuracy line (≈2450 mV, about 3000 counts), and it has nothing to do with the DHT11, whose own sampling limit belongs to a different sensor entirely.',
      hint: 'Separate noise from error: averaging acts on one of them, by a square-root rule.',
      difficulty: 'recall',
    },
    {
      id: 'pmcq-p3-14',
      lessonId: 'p3-iot-capstone-weather-station',
      question: 'In bright daylight the weather station is receiving (not transmitting), the alert LED is lit and the DHT11 is mid-conversion. Using the datasheet\u2019s worst-case class figures (RX 100 mA, sensor max 2.5 mA, LED 13.0 mA, and the LDR divider\u2019s daylight current of 3.3 V / 13,768 Ω), what is the station\u2019s continuous current draw?',
      options: [
        '≈256 mA',
        '≈102.5 mA',
        '≈115.7 mA',
        '≈13.2 mA',
      ],
      correctIndex: 2,
      explanation: 'Add the rows that are actually active: radio receiving at the worst of its 95–100 mA class = 100 mA; DHT11 at its 2.5 mA maximum; alert LED 13.0 mA; LDR divider in daylight = 3.3/13768 = 0.240 mA. Total: 100 + 2.5 + 13.0 + 0.240 = 115.740 ≈ 115.7 mA. The ≈256 mA figure is the station\u2019s transmit-burst PEAK (240 mA replaces the RX figure at burst moments — a different case from this continuous one); 102.5 mA is Lesson 3\u2019s station without the LED and divider; 13.2 mA forgets the radio entirely, and the radio is the budget.',
      hint: 'Receiving uses the RX class figure, not the TX burst. Add sensor, LED and the daylight divider current to it.',
      difficulty: 'calculation',
    },
  ],
};
