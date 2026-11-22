import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-2 — ESP32 in the Arduino IDE: setup, upload & the
// differences that bite. Every ESP32 fact comes from the module's
// verified fact sheet (ESP32 Series Datasheet v5.3, strapping tables
// 3-1/3-3 and §3; ESP-IDF Programming Guide notes). The board-package
// index URL named in Section 1 is the one this project's own
// arduino-cli configuration uses to install the esp32:esp32 core:
// https://espressif.github.io/arduino-esp32/package_esp32_index.json
// The unverified 74880-baud figure is deliberately NOT printed (the
// brief's preferred option): the boot log is described as a burst of
// text at a different baud rate, nothing more precise is claimed.
// Circuit numbers are the module pin map's (GPIO34 LDR divider
// 2.397 / 1.320 / 0.300 V, dusk current 0.132 mA; GPIO25 LED 13.0 mA).
// All results are SIMULATED (app MNA solver) or COMPUTED — never
// bench-verified. Sketch P3S2_FirstUpload is compile-verified with
// arduino-cli (esp32:esp32:esp32doit-devkit-v1, core 4.0.0) and
// embedded byte-identically.

export const P3_LESSON_2: PaidLesson = {
  id: 'p3-esp32-arduino-ide',
  productId: 'arduino-circuit-projects',
  title: 'ESP32 in the Arduino IDE: setup, upload & the differences that bite',
  description:
    'From a bare Arduino IDE to a running ESP32 sketch: installing the esp32:esp32 board package and choosing the DOIT ESP32 DEVKIT V1 target, GPIO-number pin naming, the auto-reset upload dance and when to hold BOOT, and the differences that bite \u2014 the five strapping pins with the GPIO12 dead-board trap in full, Serial at 115200, and an input-only pin (GPIO34) doing the lesson\u2019s analog reading.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-ide-first-upload', 'ard-upload-troubleshooting', 'ard-sketch-anatomy'],
  estimatedMinutes: 60,
  body: {
    objectives: [
      'Install the ESP32 board support into the Arduino IDE \u2014 the esp32:esp32 core by Espressif Systems, via the package-index URL \u2014 and select the DOIT ESP32 DEVKIT V1 / ESP32 Dev Module class of target, the same board this module\u2019s sketches are compile-verified against.',
      'Write ESP32 code in GPIO numbers: read the silkscreen as GPIO numbers, expect no Uno-style D13 aliases, and check each chosen number against its fine print (input-only, strapping, ADC1 vs ADC2) before wiring anything to it.',
      'Explain and perform the upload dance: what the IDE\u2019s "connecting\u2026" phase is waiting for, how the board\u2019s auto-reset circuit normally answers it, and when holding the BOOT button through that phase is the correct manual rescue.',
      'Recite the strapping table from the datasheet \u2014 the five pins, their reset defaults, the two boot modes \u2014 and diagnose the GPIO12 trap (1.8 V flash rail selected at reset, dead board) from its symptom alone; run Serial at 115200 and read the GPIO34 LDR divider with analogRead() and analogReadMilliVolts().',
    ],
    sections: [
      {
        heading: 'Installing the board package and choosing the board',
        paragraphs: [
          'The Arduino IDE knows nothing about the ESP32 until you teach it, and the teaching is one URL and one install. In the IDE\u2019s preferences, the Additional Boards Manager URLs field takes the Espressif package index: https://espressif.github.io/arduino-esp32/package_esp32_index.json (this is the same index this project\u2019s own command-line toolchain is configured with \u2014 the core it installed is the one every sketch in this module is compile-verified against). Then open the Boards Manager, search "esp32", and install the package named "esp32 by Espressif Systems". That package is the esp32:esp32 core: it brings the compiler, the upload tools, and the Arduino libraries for the chip (WiFi, WebServer, HTTPClient and friends ship inside it, as later lessons use). The download is large by Arduino standards \u2014 the ESP32 toolchain is a real cross-compiler \u2014 so let it finish before judging it stuck.',
          'With the package installed, the board menu gains an ESP32 section. This module\u2019s target is the board on the desk: choose DOIT ESP32 DEVKIT V1 if your board is the common DOIT DevKit (the "ESP32 Dev Module" entry is the close generic cousin used for many DevKitC-style boards). The choice matters more than it did on the Uno: it fixes the pin map the IDE assumes, the flash layout the upload uses, and the defaults your sketch inherits \u2014 among them the 12-bit ADC resolution and the 11 dB default attenuation that Lesson 1\u2019s counts model assumes. Then pick the serial port the board enumerated as, exactly as free Lesson 4 taught for the Uno, and the environment is ready. Every sketch in this module states its target the same way, in arduino-cli terms: FQBN esp32:esp32:esp32doit-devkit-v1, core version 4.0.0.',
          'One habit to carry from the free course unchanged: the first upload to any new setup should be a sketch whose whole job is proving the toolchain \u2014 which is precisely Section 5\u2019s P3S2_FirstUpload. Do not debug a new board package, a new board and a new project simultaneously; this lesson isolates the first two so the module\u2019s real projects never have to.',
        ],
      },
      {
        heading: 'Pin numbering: GPIO numbers, no aliases, fine print attached',
        paragraphs: [
          'On the Uno, code speaks in names the board invented: D13 is the pin with the LED, A0 is the first analog input, and the mapping from those names to the chip\u2019s own pins is hidden from you. The ESP32 world does not do this. Your code uses GPIO numbers \u2014 pinMode(25, OUTPUT) drives GPIO25 \u2014 and the numbers printed on the DevKit\u2019s silkscreen are those same GPIO numbers. There are no D13-style aliases to memorise, and the number you type is the number on the chip (of the pins the module brings out). Simpler \u2014 and less forgiving, because the number carries no hint about what the pin is.',
          'And what a pin is varies by number, which Lesson 1 toured and this lesson operationalises: the same innocent-looking integer can be an input-only pin with no pull-up (GPIO34 \u2014 Section 5 builds on exactly that), a strapping pin whose level at reset is a boot instruction (Section 4), an ADC2 pin whose analog reads collide with Wi-Fi, or a pin that does not exist on the headers at all (GPIO 6\u201311, the flash). So the ESP32 pin-choosing ritual is: read the number off the silkscreen, then check the number against the caveat table before you wire it. Two of this module\u2019s standing choices model the ritual\u2019s outcome: the workhorse LED lives on GPIO25 (a plain, capable output) and the analog sensor lives on GPIO34 (ADC1, input-only \u2014 chosen because of its caveats, not despite them).',
          'A second naming difference hides in plain sight: the free course\u2019s analog names (A0\u2013A5) have no ESP32 counterpart either. An analog read is analogRead(34) \u2014 the GPIO number again \u2014 and the converter behind the number is whichever of ADC1 or ADC2 owns it (Lesson 1\u2019s map). When you port an Uno sketch, every pin constant in it needs re-deciding, not just re-typing; the porting bugs that survive compilation are almost all pin decisions the old board made silently and the new board makes differently.',
        ],
      },
      {
        heading: 'The upload dance: auto-reset, "connecting\u2026", and the BOOT button',
        paragraphs: [
          'Uploading to an ESP32 is a conversation the Uno never had. The chip can only receive a new sketch when it wakes up in its download mode (Section 4 gives the boot table), so every upload begins with the uploader asking the board to reset into that mode and waiting to hear the chip answer. That waiting is the IDE\u2019s "connecting\u2026" phase: it is not copying your sketch yet; it is knocking. On DevKit boards an auto-reset (auto-program) circuit does the answering for you \u2014 the USB-serial handshake lines are wired, through a small transistor arrangement, to the board\u2019s reset and GPIO0 lines, so the uploader itself performs the reset-and-hold that puts the chip into download boot. When everything is healthy you never touch the board: click upload, watch "connecting\u2026" resolve, and the write begins.',
          'The manual rescue exists for the days the conversation fails \u2014 the uploader knocks, nothing answers, and "connecting\u2026" runs out into a timeout error (free Lesson 18\u2019s troubleshooting discipline applies unchanged: read the actual error, change one thing). The rescue is to do by hand what the circuit was supposed to do: hold the board\u2019s BOOT button down (it pulls GPIO0 low), start the upload, and keep holding until "connecting\u2026" gives way to the writing phase \u2014 then release. You are not being superstitious; you are holding the chip in Joint Download Boot for exactly the window in which the uploader needs to find it there, as the computed trace in this lesson\u2019s circuit-test record walks through state by state.',
          'After the write completes, the board resets once more \u2014 this time with GPIO0 released, so it boots the way Section 4\u2019s table says a released board boots: SPI Boot, running the sketch in flash. That final reset is why a freshly uploaded board seems to pause before your code starts, and why holding BOOT a moment too long simply lands you back in download mode with the IDE closed \u2014 harmless, and cured by a plain reset with nothing held.',
        ],
      },
      {
        heading: 'The differences that bite: strapping pins, the GPIO12 trap, and Serial at 115200',
        paragraphs: [
          'Now the boot table in full, from the datasheet\u2019s strapping chapter (\u00A73, Tables 3-1/3-3). Five pins are sampled at reset: GPIO0 (internal pull-up, default 1), GPIO2 (pull-down, default 0), GPIO12 \u2014 also named MTDI (pull-down, default 0), GPIO15 \u2014 MTDO (pull-up, default 1), and GPIO5 (pull-up, default 1). "Sampled at reset" means the chip reads them in the first instants of waking, acts on what it finds, and then hands the pins over to your sketch for normal use. Two findings matter most. The boot mode: GPIO0 = 1 selects SPI Boot \u2014 run the sketch stored in flash, the normal start. GPIO0 = 0 together with GPIO2 = 0 selects Joint Download Boot \u2014 wait for an upload over UART, the state Section 3\u2019s dance exists to reach. And on DevKitC-class boards, GPIO0 is wired into the auto-program circuit \u2014 the BOOT button and the uploader\u2019s handshake both speak through it.',
          'The trap with a name of its own is GPIO12. MTDI does double duty: sampled high at reset, it tells the chip to power its flash from the internal LDO at 1.8 V instead of 3.3 V. The flash on these boards is a 3.3 V part. A board whose GPIO12 is held high at reset \u2014 by a peripheral that powers the pin, a sensor module with a pull-up to a rail that rises early, a careless jumper \u2014 therefore tries to boot from a flash running at barely half its proper voltage, and the result is a failed or corrupted boot: the board looks dead, uploads may even seem to land, and nothing runs. No code change fixes it, because the code never gets to run. The diagnosis to memorise is the shape of it: a board that died when a peripheral was attached to GPIO12, and revives when the peripheral is removed or the pin is held low at reset, has told you exactly what happened. This module simply never assigns GPIO12 a job \u2014 the cheapest trap-avoidance is a pin map that walks around it.',
          'The remaining rows are gentler. GPIO15/MTDO held low at reset silences the boot log \u2014 a board that starts without its usual startup chatter may be telling you its GPIO15 is pulled down. GPIO2 and GPIO5 return to ordinary duty after the sample (the on-board LED\u2019s boot flicker on GPIO2, from Lesson 1, is this sampling made visible). And the Serial difference: the ESP32 Arduino world runs its monitor at 115200 baud \u2014 every sketch in this module opens Serial at 115200 \u2014 where the free course\u2019s Uno sketches used 9600. A monitor left at 9600 shows the classic garbage of a baud mismatch. One honest subtlety: at reset you may see a short burst of boot-log text printed at a different baud rate than your sketch\u2019s \u2014 that is the chip\u2019s ROM loader speaking before your code exists, it is expected, and it is not your Serial setting being wrong. (This lesson deliberately prints no specific baud figure for that burst: the number could not be verified from a primary source for this module, so the observation is taught without it.)',
        ],
      },
      {
        heading: 'The sketch: P3S2_FirstUpload \u2014 the "it works" proof',
        paragraphs: [
          'Read the sketch as a checklist executed in code. The banner names the board target out loud, so a Serial window showing it proves the upload reached the right board. Every 2 s the loop reads the lesson\u2019s one circuit \u2014 the LDR divider on GPIO34, the module pin map\u2019s divider: 3.3 V \u2192 LDR \u2192 node \u2192 GPIO34, node \u2192 10 k\u03A9 \u2192 GND \u2014 twice over: analogRead() for the raw counts and analogReadMilliVolts() for the calibrated voltage Lesson 1 promised the eFuse data would give you. Both are printed, so you can watch the counts model and the calibrated reading side by side: in daylight expect counts in the high two-thousands and millivolts near 2397; cover the LDR and both fall toward the dusk and dark points (1.320 V / 1638 counts; 0.300 V / 372 counts \u2014 computed model points, re-verified by MNA simulation for this lesson, including the divider\u2019s 0.132 mA at dusk). Each cycle also toggles the GPIO25 workhorse LED (13.0 mA through its 100 \u03A9 resistor), the plain-output counterpart to GPIO34\u2019s input-only nature.',
          'Why GPIO34 for the first analog read is a design statement, not an accident. The datasheet is unambiguous: GPIO34 has no output driver and no internal pull-up or pull-down. pinMode(34, OUTPUT) can never light an LED \u2014 the hardware for it is not in the pin. It is an input by physics. And that is exactly why the course\u2019s analog sensor lives there: the job is input-only, the pin is input-only, and the match frees a fully-capable pin for work that needs one, while placing the sensor on ADC1 \u2014 where Lesson 3\u2019s Wi-Fi will never disturb its readings. A pin\u2019s limitation, read properly, is a placement instruction.',
        ],
        code: `// P3S2_FirstUpload - the "it works" sketch: prove the ESP32 toolchain.
// Paid Lesson P3-2: ESP32 in the Arduino IDE - setup, upload and the
// differences that bite.
//
// Board target: DOIT ESP32 DEVKIT V1 (FQBN esp32:esp32:
// esp32doit-devkit-v1 in arduino-cli terms).
//
// Wiring:
//   LDR divider: 3.3 V -> LDR -> node -> GPIO34; node -> 10 kohm ->
//   GND. GPIO34 is ADC1 channel 6 and is INPUT-ONLY (no output
//   driver, no internal pull-up/pull-down) - an input-only pin is
//   the honest home for an input-only job. Model points (computed):
//   daylight (LDR 3768 ohm) node 2.397 V, 2974 counts; dusk (15 kohm)
//   1.320 V, 1638 counts; dark (100 kohm) 0.300 V, 372 counts.
//   Counts model: idealised, counts = node volts / 3.3 x 4095 at the
//   core's default 11 dB attenuation. Calibrated accuracy is
//   specified only to about 2450 mV (about 3000 counts); treat
//   counts above that as approximate (ESP32 Series Datasheet v5.3).
//   Workhorse LED: GPIO25 -> 100 ohm -> red LED (Vf 2.0 V model) ->
//   GND. LED current = (3.3 - 2.0) / 100 = 13.0 mA.
//
// What it does: every 2 s it reads GPIO34 with analogRead() and
// analogReadMilliVolts(), prints raw counts and millivolts on Serial
// at 115200, and toggles the GPIO25 LED - proof that the board
// package, the upload and both cores of the toolchain work.
// Expected behaviour is COMPUTED; this sketch was compile-verified
// and its divider circuit simulation-checked, NOT bench-tested.

const int ldrPin = 34;
const int ledPin = 25;

bool ledOn = false;

void setup() {
  Serial.begin(115200);
  pinMode(ledPin, OUTPUT);
  digitalWrite(ledPin, LOW);
  Serial.println("P3S2 FirstUpload - board target: DOIT ESP32 DEVKIT V1");
  Serial.println("Reading the GPIO34 LDR divider every 2 s; GPIO25 LED toggles each cycle.");
}

void loop() {
  int counts = analogRead(ldrPin);
  uint32_t millivolts = analogReadMilliVolts(ldrPin);

  ledOn = !ledOn;
  digitalWrite(ledPin, ledOn ? HIGH : LOW);

  Serial.print("GPIO34 LDR: counts=");
  Serial.print(counts);
  Serial.print(" millivolts=");
  Serial.print(millivolts);
  Serial.print(" LED=");
  Serial.println(ledOn ? "ON" : "OFF");

  delay(2000);
}`,
      },
      {
        heading: 'When it does not work \u2014 and how this lesson was validated',
        paragraphs: [
          'The troubleshooting table below is this lesson\u2019s closing section, and it is ordered the way the faults actually arrive: the upload that never connects, the board that boots to nothing after a peripheral was attached, the monitor full of garbage, the pin that will not behave as an output. Each row names the mechanism this lesson taught \u2014 auto-reset, strapping, baud, pin physics \u2014 because on this platform the mechanism is the fix: there is very little ESP32 misbehaviour left over once those four are checked. Free Lesson 18\u2019s general discipline (one change at a time, read the error text, suspect the cable early) rides along unchanged.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the DOIT ESP32 DEVKIT V1 (300093 bytes of program storage, 23304 bytes of global variables) using core esp32:esp32 4.0.0. The boot and upload behaviour was verified as a computed trace over the datasheet\u2019s strapping table \u2014 BOOT released \u2192 SPI boot \u2192 sketch runs; BOOT held \u2192 Joint Download Boot \u2192 upload \u2192 reset released \u2192 new sketch runs; GPIO12 high at reset \u2192 1.8 V flash rail \u2192 boot fails \u2014 with every state following from Tables 3-1/3-3; the strapping defaults, the GPIO12 VDD_SDIO trap, the GPIO15 boot-log behaviour and the DevKitC GPIO0 auto-program note were each checked against the verified fact sheet. The GPIO34 LDR divider was re-simulated on the app\u2019s MNA solver in this lesson\u2019s own wiring (nodes 2.397 / 1.320 / 0.300 V, dusk current 0.132 mA). All results are simulated/computed \u2014 not bench-verified. No upload was performed and no board was powered for this lesson; the trace replays the documented boot logic, and says so.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p3-l2-boot-table',
        title: 'Strapping pins and boot modes (datasheet Tables 3-1/3-3)',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The five pins sampled at reset, their internal defaults, and the two boot modes \u2014 plus the GPIO12 trap, the one row that kills boards. All values from ESP32 Series Datasheet v5.3 \u00A73.',
        elements: [
          'GPIO0 \u2014 internal pull-up, default 1 \u2014 boot-mode select; wired into the DevKit auto-program (BOOT button) circuit',
          'GPIO2 \u2014 internal pull-down, default 0 \u2014 boot-mode partner pin',
          'GPIO12 / MTDI \u2014 internal pull-down, default 0 \u2014 VDD_SDIO voltage select',
          'GPIO15 / MTDO \u2014 internal pull-up, default 1 \u2014 boot-log enable',
          'GPIO5 \u2014 internal pull-up, default 1 \u2014 strapping pin',
          'Boot mode A: GPIO0 = 1 \u2192 SPI Boot (run the sketch in flash)',
          'Boot mode B: GPIO0 = 0 and GPIO2 = 0 \u2192 Joint Download Boot (UART upload)',
        ],
        connections: [
          'Reset \u2192 the five levels are sampled \u2192 boot mode and flash voltage are decided \u2192 pins released to the sketch',
          'Uploader "connecting\u2026" \u2192 auto-reset circuit \u2192 GPIO0 held low at reset \u2192 Joint Download Boot',
          'GPIO12 held high at reset \u2192 internal LDO 1.8 V selected for VDD_SDIO \u2192 3.3 V flash under-powered \u2192 boot fails',
        ],
        labels: [
          'GPIO15 = 0 at reset silences the boot log',
          'The GPIO12 trap: peripheral holding the pin high at reset = classic dead board',
          'After the sample, all five pins are free for normal use',
        ],
        formula: 'Boot = f(GPIO0, GPIO2) at reset \u00B7 Flash rail = (GPIO12 = 1) ? 1.8 V : 3.3 V',
      },
      {
        id: 'p3-l2-first-upload-circuit',
        title: 'The P3S2 proof circuit: LDR divider on GPIO34, LED on GPIO25',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The only circuit the "it works" sketch needs: an input-only ADC1 pin reading a divider, and a plain output pin blinking the workhorse LED. Simulated/computed values, not bench-verified.',
        elements: [
          'LDR divider: 3.3 V \u2192 LDR \u2192 node \u2192 10 k\u03A9 \u2192 GND',
          'Divider node \u2192 GPIO34 (ADC1 channel 6; input-only, no pull-up/pull-down)',
          'Workhorse LED: GPIO25 \u2192 100 \u03A9 \u2192 red LED (Vf 2.0 V model) \u2192 GND',
          'Serial monitor at 115200 baud',
        ],
        connections: [
          '3.3 V rail \u2192 LDR \u2192 GPIO34 node \u2192 10 k\u03A9 \u2192 GND',
          'GPIO25 \u2192 100 \u03A9 \u2192 LED \u2192 GND',
          'Board USB \u2192 Serial Monitor (banner, counts, millivolts, LED state every 2 s)',
        ],
        labels: [
          'Daylight 2.397 V / 2974 counts \u00B7 dusk 1.320 V / 1638 \u00B7 dark 0.300 V / 372 (idealised counts model)',
          'Dusk divider current 0.132 mA',
          'LED current 13.0 mA',
          'Counts above about 3000 are approximate (ADC accuracy line, Lesson 1)',
        ],
        formula: 'V_node = 3.3 \u00D7 10 k\u03A9/(R_LDR + 10 k\u03A9) \u00B7 counts = V_node/3.3 \u00D7 4095',
      },
    ],
    workedExamples: [
      {
        title: 'Trace an upload through the boot table, state by state',
        given: [
          'Strapping defaults: GPIO0 = 1 (pull-up), GPIO2 = 0 (pull-down), GPIO12 = 0 (pull-down) at a plain reset',
          'Boot rules (datasheet \u00A73): GPIO0 = 1 \u2192 SPI Boot; GPIO0 = 0 and GPIO2 = 0 \u2192 Joint Download Boot; GPIO12 = 1 at reset \u2192 1.8 V VDD_SDIO',
          'The board\u2019s auto-reset circuit can hold GPIO0 low across a reset on the uploader\u2019s behalf',
        ],
        steps: [
          'Step 1 \u2014 power-on, nothing held: GPIO0 samples 1 \u2192 SPI Boot \u2192 the sketch already in flash runs. This is every ordinary start.',
          'Step 2 \u2014 upload clicked: the uploader resets the board with GPIO0 held 0 (GPIO2 is at its 0 default) \u2192 Joint Download Boot \u2192 the chip waits on UART and the new sketch is written. This is what "connecting\u2026" was waiting for.',
          'Step 3 \u2014 write done: the board resets again, GPIO0 released back to its pull-up 1 \u2192 SPI Boot \u2192 the NEW sketch runs. Three resets\u2019 worth of behaviour, all from one table.',
          'Step 4 \u2014 the counter-case: the same upload on a board whose GPIO12 a peripheral holds at 1 \u2192 the flash rail is selected to 1.8 V at the very first sample \u2192 boot fails before any of the above can happen. The computed trace in the circuit-test record reproduces all three sequences.',
        ],
        answer: 'Released \u2192 SPI boot and run; held \u2192 download boot, upload, released \u2192 new sketch runs; GPIO12 high \u2192 boot fails outright. (Computed trace from the datasheet table \u2014 not a performed upload.)',
      },
      {
        title: 'Read the divider like the sketch does: counts and millivolts together',
        given: [
          'The P3S2 circuit at dusk: LDR 15 k\u03A9 over the fixed 10 k\u03A9 across 3.3 V, node on GPIO34',
          'Counts model (Lesson 1): idealised counts = V/3.3 \u00D7 4095; analogReadMilliVolts() applies the chip\u2019s eFuse calibration',
        ],
        steps: [
          'Step 1 \u2014 node voltage: V = 3.3 \u00D7 10000/(15000 + 10000) = 33000/25000 = 1.320 V. The MNA re-simulation for this lesson returned 1.320 V.',
          'Step 2 \u2014 expected counts: 1.320/3.3 \u00D7 4095 = 1638 counts. Expected millivolts print: about 1320 mV (the calibrated path, so small deviations from the idealised counts are the converter\u2019s documented character, not a fault).',
          'Step 3 \u2014 divider current, for the budget habit: I = 3.3/25000 = 0.132 mA \u2014 the sensor costs the rail almost nothing, which is why dividers are welcome always-on sensors.',
          'Step 4 \u2014 place the point on the honesty scale: 1320 mV is comfortably inside the calibrated 150\u20132450 mV window (Lesson 1), unlike the daylight point at 2397 mV near its top \u2014 one more reason the dusk point is this module\u2019s favourite worked example.',
        ],
        answer: 'Dusk: node 1.320 V, about 1638 counts and about 1320 mV printed, divider current 0.132 mA. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        title: 'Diagnose the dead board: a sensor module on GPIO12',
        given: [
          'A working DevKit stops booting entirely after a peripheral is connected so that GPIO12 is pulled high before power-up',
          'Datasheet \u00A73: GPIO12/MTDI sampled high at reset selects the 1.8 V internal LDO for VDD_SDIO; the board\u2019s flash is a 3.3 V part',
        ],
        steps: [
          'Step 1 \u2014 name the state: at the reset sample, GPIO12 = 1 \u2192 flash supply selected as 1.8 V.',
          'Step 2 \u2014 follow the consequence: a 3.3 V flash powered at 1.8 V cannot be read reliably \u2192 the boot ROM cannot load the sketch \u2192 failed/corrupted boot. The sketch is innocent; it never ran.',
          'Step 3 \u2014 the confirming test: remove the peripheral (or hold GPIO12 low through a reset) and the board boots \u2014 the fault follows the pin\u2019s reset level, not the code, which is the trap\u2019s signature.',
          'Step 4 \u2014 the permanent fix: move the peripheral to a pin with no reset job (this module\u2019s map never assigns GPIO12), or ensure whatever shares the pin cannot hold it high during reset.',
        ],
        answer: 'GPIO12 high at reset \u2192 1.8 V flash rail \u2192 dead board; cured by freeing the pin at reset, diagnosed from the strapping table alone. (Datasheet scrutiny \u2014 not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Upload stalls at "connecting\u2026" and fails with a timeout',
        likelyCause: 'The chip never entered Joint Download Boot: the auto-reset circuit did not answer the uploader\u2019s knock (a charge-only USB cable, a wrong port selection, or a board variant whose auto-program path is absent or disturbed)',
        fix: 'Hold the BOOT button, click upload, and release BOOT only when "connecting\u2026" gives way to the writing phase \u2014 you are holding GPIO0 = 0 (with GPIO2 = 0) across the reset by hand, exactly the state the table requires. Then revisit the cable and port with free Lesson 18\u2019s discipline',
      },
      {
        symptom: 'The board is completely dead \u2014 no banner, no boot chatter \u2014 since a peripheral was attached',
        likelyCause: 'The GPIO12 trap: the peripheral holds GPIO12/MTDI high at reset, selecting the 1.8 V internal LDO for VDD_SDIO, and the 3.3 V flash cannot be read \u2014 a failed boot that no sketch change can reach',
        fix: 'Disconnect the peripheral from GPIO12 and reset: if the board revives, the diagnosis is confirmed. Reassign that peripheral to a pin with no strapping job, or guarantee it cannot hold the pin high during reset',
      },
      {
        symptom: 'Serial Monitor shows garbage, though the sketch uploads and the LED toggles',
        likelyCause: 'A baud mismatch: the monitor is still at the free course\u2019s 9600 while every ESP32 sketch in this module opens Serial at 115200 (a brief burst of odd-looking boot text at reset, at a different rate, is the ROM loader and is normal)',
        fix: 'Set the monitor to 115200 baud and reset the board: the banner "P3S2 FirstUpload" should arrive clean. Judge only the text after the boot burst \u2014 the burst is the chip\u2019s ROM, not your sketch',
      },
      {
        symptom: 'Code that sets GPIO34 as an output compiles fine, but nothing is ever driven',
        likelyCause: 'Pin physics, not a compiler bug: GPIO34 has no output driver and no internal pull-up/pull-down (datasheet Appendix A) \u2014 the pin is input-only, so there is no hardware for an output write to act on, and the compiler has no reason to refuse the instruction',
        fix: 'Move the output to a capable pin (the workhorse LED\u2019s GPIO25 is the module\u2019s pattern) and keep GPIO34 for what it is for \u2014 inputs that bring their own defined level, like the LDR divider node it reads in this lesson',
      },
      {
        symptom: 'The board boots into download mode (or appears to run nothing) after an upload',
        likelyCause: 'GPIO0 was still held low at the post-upload reset \u2014 a BOOT button released late, or something on the auto-program line holding it \u2014 so the chip sampled GPIO0 = 0 and waited for another upload instead of running the sketch',
        fix: 'Release BOOT, remove anything holding GPIO0, and press the reset (EN) button once: with GPIO0 back at its pull-up default of 1, the table gives SPI Boot and the sketch in flash runs',
      },
    ],
    practiceQuestions: [
      {
        question:
          'Write the strapping table from memory, then use it: a board has GPIO0 pulled down by an external circuit at every reset, GPIO2 free, GPIO12 free. What does it do at power-on, what will it never do, and what is the one-line fix?',
        answer:
          'The table: GPIO0 pull-up default 1, GPIO2 pull-down 0, GPIO12/MTDI pull-down 0, GPIO15/MTDO pull-up 1, GPIO5 pull-up 1; GPIO0 = 1 \u2192 SPI Boot, GPIO0 = 0 with GPIO2 = 0 \u2192 Joint Download Boot, GPIO12 = 1 \u2192 1.8 V flash rail. This board samples GPIO0 = 0 with GPIO2 = 0 at every reset, so it always wakes in Joint Download Boot, waiting for an upload \u2014 and it will never run the sketch in flash at power-on, however good the sketch is. The fix: remove the external pull-down so GPIO0\u2019s own pull-up gives it 1 at reset (pull-downs belong on pins whose reset level does not choose the boot mode).',
      },
      {
        question:
          'Your P3S2 build prints counts=1638 and millivolts=1318 at dusk, but a classmate insists the "right" answer is exactly 1638 counts and exactly 1320 mV, so your board is faulty. Settle it with Lesson 1\u2019s ADC honesty.',
        answer:
          'The classmate has confused the model with the measurement. 1638 counts and 1320 mV are the computed values of the idealised model (node 3.3 \u00D7 10/25 = 1.320 V exactly, counts = 1.320/3.3 \u00D7 4095 = 1638 exactly) \u2014 verified by simulation for this lesson. A real converter carries the datasheet\u2019s documented character: \u00B17 LSB DNL, \u00B112 LSB INL, and a calibrated total error of \u00B160 mV over 150\u20132450 mV at 11 dB \u2014 a 2 mV deviation is far inside that envelope, and analogReadMilliVolts() is the calibrated path doing its job. The board is behaving as specified; the model is the idealisation, and this course labels it as one wherever counts appear. (Simulated/computed expectations \u2014 not bench-verified.)',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-2(a) Boot-table scrutiny: strapping defaults, boot modes, the GPIO12 VDD_SDIO trap, GPIO15 boot-log behaviour and the DevKitC GPIO0 auto-program note \u2014 the lesson\u2019s failure table against the verified fact sheet',
        method: 'datasheet scrutiny',
        expected: 'Defaults GPIO0 = 1 (pull-up), GPIO2 = 0, GPIO12/MTDI = 0, GPIO15/MTDO = 1, GPIO5 = 1; GPIO0 = 1 \u2192 SPI Boot; GPIO0 = 0 + GPIO2 = 0 \u2192 Joint Download Boot; GPIO12 = 1 at reset \u2192 1.8 V internal LDO for VDD_SDIO \u2192 failed/corrupted boot with 3.3 V flash; GPIO15 = 0 silences the boot log; DevKitC GPIO0 wired into the auto-program circuit',
        simulated: 'Every row matches ESP32 Series Datasheet v5.3 \u00A73 (Tables 3-1/3-3) and the ESP-IDF note as recorded in the module fact sheet (scrutiny, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-2(b) Upload/boot sequence as a state trace over the strapping table: plain reset; BOOT held through an upload then released; GPIO12 held high at reset',
        method: 'computed trace',
        expected: 'BOOT released at reset \u2192 SPI Boot \u2192 sketch runs. BOOT held at reset \u2192 Joint Download Boot \u2192 upload lands \u2192 reset with BOOT released \u2192 the new sketch runs. GPIO12 = 1 at reset \u2192 1.8 V flash rail \u2192 boot fails. Each state follows from Table 3-3/\u00A73.2',
        simulated: 'Computed trace reproduced all three hand-traced sequences state for state (computed \u2014 no upload was performed or claimed)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-2(c) GPIO34 LDR divider in this lesson\u2019s wiring: 3.3 V \u2192 LDR \u2192 node \u2192 GPIO34; node \u2192 10 k\u03A9 \u2192 GND, at daylight 3768 \u03A9, dusk 15 k\u03A9, dark 100 k\u03A9',
        method: 'MNA simulation (app solver)',
        expected: 'Nodes 2.397 / 1.320 / 0.300 V (idealised counts 2974 / 1638 / 372); dusk divider current 3.3/25000 = 0.132 mA; scrutiny: GPIO34 has no output driver and no internal pull-up \u2014 an input by physics',
        simulated: 'Nodes 2.397 / 1.320 / 0.300 V, counts 2974 / 1638 / 372, dusk current 0.132 mA \u2014 re-verified in this lesson\u2019s wiring, not just cited (simulated, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
