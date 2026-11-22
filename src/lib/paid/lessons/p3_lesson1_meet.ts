import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-1 — Meet the ESP32: why it is not just a faster Arduino.
// The opening lesson of Module P3 (ESP32 & IoT). Every ESP32 fact in
// it comes from the module's verified fact sheet (ESP32 Series
// Datasheet v5.3; ESP-IDF Programming Guide for the ADC2/Wi-Fi
// limitation; Espressif Arduino-ESP32 docs for the attenuation
// windows). Uno comparison numbers are the free course's own
// (free Lesson 1/3: 16 MHz, 32 KB flash, 2 KB SRAM, 5 V logic).
// Circuit numbers are the module pin map's: Echo divider 3.333 V /
// 1.667 mA, GPIO25 LED 13.0 mA, LDR divider at 3.3 V (2.397 / 1.320 /
// 0.300 V, idealised counts 2974 / 1638 / 372).
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P3S1_MeetESP32 is compile-verified
// with arduino-cli (esp32:esp32:esp32doit-devkit-v1, core 4.0.0)
// and embedded byte-identically.

export const P3_LESSON_1: PaidLesson = {
  id: 'p3-meet-the-esp32',
  productId: 'arduino-circuit-projects',
  title: 'Meet the ESP32: why it is not just a faster Arduino',
  description:
    'The ESP32 on its own terms: a dual-core 240 MHz chip with Wi-Fi and Bluetooth on the die, 3.3 V logic with a hard 3.6 V absolute-maximum input line, input-only pins, two ADCs with a Wi-Fi conflict between them, and a radio that drinks 240 mA in bursts \u2014 with the HC-SR04 Echo divider (3.333 V) as the canonical 5 V fix and a two-core sketch that makes both cores visible.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-choosing-your-board', 'ard-uno-pinout-specs', 'ard-analog-input-adc'],
  estimatedMinutes: 60,
  body: {
    objectives: [
      'State what the ESP32 is from the datasheet \u2014 dual-core Xtensa LX6 at up to 240 MHz, 520 KB SRAM, Wi-Fi 802.11 b/g/n and Bluetooth v4.2 BR/EDR + BLE on the die \u2014 and contrast it honestly with the free course\u2019s Uno (16 MHz, 2 KB SRAM, 5 V logic): faster AND different, not a drop-in upgrade.',
      'Apply the 3.3 V logic rules with numbers: VIH \u2265 2.475 V, VIL \u2264 0.825 V, and the absolute-maximum input line of +3.6 V \u2014 and design the canonical fix for a 5 V signal, the HC-SR04 Echo divider (1 k\u03A9 over 2 k\u03A9: node 3.333 V, 1.667 mA, margins 0.267 V to abs-max and 0.858 V over VIH), simulation-verified.',
      'Choose pins with the caveats in mind: input-only GPIO 34/35/36/39 (no output driver, no internal pull-ups), ADC1 on GPIO 32\u201339 as the Wi-Fi-safe analog home, ADC2\u2019s conflict with the Wi-Fi driver, the five strapping pins (detail in Lesson 2), and flash pins GPIO 6\u201311 that never reach the headers.',
      'Budget ESP32 power from the datasheet\u2019s RF current table (TX bursts to 240 mA, RX 95\u2013100 mA) against the rule that the external supply must be able to deliver at least 0.5 A \u2014 and read the ADC honestly: 12-bit, attenuation windows, and calibrated accuracy specified only to about 2450 mV.',
    ],
    sections: [
      {
        heading: 'What it is: two cores, a radio, and a different bargain',
        paragraphs: [
          'Start with the datasheet\u2019s own summary (ESP32 Series Datasheet v5.3). The ESP32 is a dual-core Xtensa LX6 processor running at up to 240 MHz, with 448 KB of ROM and 520 KB of SRAM (plus 16 KB of RTC SRAM that survives deep sleep), 34 programmable GPIOs on the chip, two 12-bit SAR ADCs with 18 channels between them \u2014 and, built onto the same die, a Wi-Fi radio (802.11 b/g/n, up to 150 Mbps) and Bluetooth v4.2, both classic BR/EDR and BLE. In deep sleep the chip draws 10 \u00B5A. This is the silicon inside the DevKit board this module uses throughout (the DOIT ESP32 DEVKIT V1 class of board): USB 5 V in, an on-board regulator making the 3.3 V the chip runs on, and header pins breaking out the GPIOs the module allows you to reach.',
          'Now the honest comparison with the board you know. The free course\u2019s Uno (free Lessons 1 and 3) is a single-core 16 MHz chip with 32 KB of flash and 2 KB of SRAM, running 5 V logic, with no radio of any kind. The ESP32\u2019s clock is 240 / 16 = 15\u00D7 faster and its SRAM is 520 / 2 = 260\u00D7 larger \u2014 but "faster Arduino" is the wrong headline, and this lesson\u2019s title says so. The differences that will actually bite you are not speed: they are that the logic voltage changed (Section 2), that some pins can only ever be inputs and some pins have a second job at reset (Section 3), that the analog converter has fine print (Section 4), and that the radio turns power into a design problem (Section 5). A sketch ported from the Uno usually compiles; the circuit around it is what needs re-thinking.',
          'What the two cores and the radio buy you, concretely, is the rest of this module: a web server on the board itself (Lesson 3), logging to a cloud service (Lesson 4), control from anywhere over MQTT (Lesson 5) and a small weather station (Lesson 6). None of those projects needs an add-on shield, because the network is already on the die. The price of admission is the discipline of the next four sections.',
        ],
      },
      {
        heading: '3.3 V logic: the numbers, and what 5 V breaks',
        paragraphs: [
          'Every GPIO on the ESP32 speaks 3.3 V logic. The datasheet\u2019s DC characteristics (Table 5-3, at VDD = 3.3 V) give the four thresholds worth memorising: an input reads HIGH when it reaches VIH \u2265 0.75 \u00D7 3.3 = 2.475 V; it reads LOW at or below VIL \u2264 0.25 \u00D7 3.3 = 0.825 V; an output driving HIGH guarantees at least VOH \u2265 0.8 \u00D7 3.3 = 2.64 V; an output driving LOW sits at or below VOL \u2264 0.1 \u00D7 3.3 = 0.33 V. Between 0.825 V and 2.475 V an input is in no-man\u2019s-land \u2014 the datasheet promises nothing there. Outputs are strong enough for real work (the datasheet\u2019s per-pin source capability is in the 40 mA class at maximum drive strength), but the course\u2019s design guidance, here and everywhere in this module, is to keep GPIO loads at or below about 20 mA and prefer the 10 mA class \u2014 the module\u2019s workhorse LED in Section 6 draws a computed 13.0 mA, on purpose.',
          'The hard line is not a threshold, it is a survival limit: the absolute maximum voltage on any input is \u22120.3 V to +3.6 V (Table 5-1). A 5 V signal \u2014 an Uno\u2019s HIGH, a 5 V sensor\u2019s output \u2014 on an ESP32 GPIO is out of spec, full stop. It does not matter that a particular board on a particular day seemed to tolerate it; the datasheet is the contract, and 5 V is outside it by 5 \u2212 3.6 = 1.4 V. Everything you built in the free course that produces a 5 V logic signal needs a translator before it touches this chip.',
          'The canonical translator is the one free Lesson 13\u2019s sensor demands. The HC-SR04 ultrasonic module\u2019s Echo pin is a 5 V logic output. The fix is a two-resistor divider: Echo \u2192 1 k\u03A9 \u2192 GPIO node \u2192 2 k\u03A9 \u2192 GND. The node sits at 5 \u00D7 2/(1 + 2) = 3.333 V and the divider draws 5 / 3000 = 1.667 mA. Check it against both lines, the way this course checks everything: against the absolute maximum, 3.6 \u2212 3.333 = 0.267 V of margin \u2014 in spec; against the HIGH threshold, 3.333 \u2212 2.475 = 0.858 V of margin \u2014 reads HIGH with room to spare. This divider was simulated for this lesson on the app\u2019s MNA solver and returned exactly 3.333 V and 1.667 mA (simulated/computed \u2014 not bench-verified). The same 1 k\u03A9 / 2 k\u03A9 pair, verified in Module P2 for the same job on a different host, is the module\u2019s standard answer whenever a 5 V signal must be heard by a 3.3 V pin.',
          'One more translation runs the other way. A 3.3 V HIGH from the ESP32 (guaranteed \u2265 2.64 V) is enough for 3.3 V-logic inputs by construction, and the module\u2019s own wiring exploits the board\u2019s other rail where a sensor truly needs 5 V: common DevKits expose a 5 V pin (marked 5V/VIN) carrying the USB 5 V, which is how the DHT11 is powered in Lesson 3 \u2014 5 V for the sensor\u2019s supply, 3.3 V for its data line. Power and logic are separate questions; this module answers them separately every time.',
        ],
      },
      {
        heading: 'The pin caveats tour: pins with fine print',
        paragraphs: [
          'Four pins on the DevKit headers are not like the others. GPIO 34, 35, 36 (also named SENSOR_VP) and 39 (SENSOR_VN) are input-only: the datasheet\u2019s Appendix A is explicit that they have no output driver and no internal pull-up or pull-down (elsewhere the chip\u2019s internal pulls are about 45 k\u03A9). Code that sets one of them as an output has not made an output \u2014 it has made a misunderstanding, and Lesson 2 puts this physics to work by parking the course\u2019s analog sensor on GPIO34 precisely because an input-only job belongs on an input-only pin. (On the chip there are also GPIO 37 and 38 in this family, but the ESP32-WROOM-32 module does not bring them out, so they never appear on the board.)',
          'The analog pins divide into two converters, and the division matters the moment Wi-Fi starts. ADC1 owns GPIO 32\u201339 (its channels 0\u20137 run GPIO36, 37, 38, 39, 32, 33, 34, 35). ADC2 owns GPIO 4, 0, 2, 15, 13, 12, 14, 27, 25 and 26. The catch is documented in the ESP-IDF Programming Guide\u2019s ADC pages: ADC2 is also used by the Wi-Fi driver, which must arbitrate for it \u2014 in Arduino practice, analog reads on ADC2 pins are unreliable or unavailable while Wi-Fi is running. So this module teaches one design rule and then obeys it in every project: with Wi-Fi on, analog sensors live on ADC1 pins (GPIO 32\u201339); ADC2 pins are digital-only in Wi-Fi projects. You will see the rule composed deliberately in the capstone, where the LDR sits on GPIO34 \u2014 ADC1, and input-only \u2014 while the DHT11\u2019s digital data line is free to use GPIO27, an ADC2 pin doing a digital job.',
          'Five pins have a second job for a few milliseconds at every reset: the strapping pins GPIO 0, 2, 12, 15 and 5. They are sampled as the chip wakes to decide how it boots and how its flash is powered, and they are free for normal use afterwards \u2014 but a peripheral holding one of them at the wrong level during reset can stop the board booting at all. Lesson 2 teaches that table in full, including the GPIO12 trap; here it is enough to register that these five are "use with awareness", not "avoid". Relatedly, the on-board LED on common DOIT DevKit V1 boards sits on GPIO2 \u2014 a strapping pin \u2014 so a flicker of it during boot is the strapping sample happening, not a fault (board-typical behaviour, labelled as such).',
          'Finally, the pins you will never see: GPIO 6\u201311 are the module\u2019s flash pins, wired inside the module to its flash chip. They do not appear on DevKit headers and are never used \u2014 if a pinout diagram seems to skip from 5 to 12, that gap is the flash. One bonus the datasheet offers, mentioned here and not built on in this module: GPIO25 and GPIO26 also carry true analog outputs, DAC1 and DAC2 \u2014 a capability the Uno simply does not have.',
        ],
      },
      {
        heading: 'The ADC, honestly: windows, wobble and the 2450 mV line',
        paragraphs: [
          'The ESP32\u2019s ADCs are 12-bit converters: an ideal reading spans 0\u20134095 counts, four times the Uno\u2019s 10-bit span. "Ideal" is doing heavy lifting in that sentence, and this course reads converters the way Module P1 taught: by their fine print. The datasheet (Tables 4-3/4-4) specifies differential non-linearity of \u00B17 LSB and integral non-linearity of \u00B112 LSB, and an uncalibrated chip-to-chip spread of \u00B16 %. Help exists: each chip carries eFuse calibration data, and the Arduino core\u2019s analogReadMilliVolts() applies it \u2014 which is why this module\u2019s sketches report millivolts alongside raw counts whenever a voltage actually matters (you will meet the pairing in Lesson 2\u2019s sketch).',
          'The converter\u2019s input window is set by an attenuation choice, and the Arduino core defaults to 11 dB. The measurable ranges by attenuation (Espressif\u2019s Arduino-ESP32 ADC documentation) are approximately: 0 dB, 100\u2013950 mV; 2.5 dB, 100\u20131250 mV; 6 dB, 150\u20131750 mV; 11 dB, 150\u20133100 mV. Notice what the default window implies: the 11 dB setting reaches highest, but its honest floor is about 150 mV, not 0 \u2014 small signals near ground are not this converter\u2019s strength at the default setting.',
          'And there is a ceiling on honesty inside the window. At 11 dB the datasheet\u2019s calibrated total error is \u00B160 mV over 150\u20132450 mV, and accuracy worsens above about 2450 mV input, where the raw result passes about 3000 counts. This module therefore uses one counts model, stated wherever counts appear: an idealised linear conversion, counts = V / 3.3 V \u00D7 4095, at the default 11 dB attenuation \u2014 a model for design thinking, with the datasheet\u2019s warning riding beside it: treat counts above about 3000 as approximate. The model earns its keep in Section 6\u2019s neighbour, the LDR divider of Lesson 2 and the capstone: at 3.3 V the divider\u2019s three light points are daylight (LDR 3768 \u03A9) 2.397 V, dusk (15 k\u03A9) 1.320 V and dark (100 k\u03A9) 0.300 V, giving idealised counts of 2974, 1638 and 372 \u2014 all three computed for this lesson and cross-checked by MNA simulation. The daylight point, 2974 counts, sits just inside the 3000-count accuracy line: close enough to the edge that the lesson says so out loud, which is exactly how a model should be handled.',
        ],
      },
      {
        heading: 'Power: a radio is a load that shouts in bursts',
        paragraphs: [
          'The ESP32\u2019s supply contract is in Table 5-2 of the datasheet: 3.3 V nominal (3.0 V minimum for 3.3 V-flash chips, 3.6 V maximum), and \u2014 the sentence this section exists for \u2014 the external supply must be able to deliver at least 0.5 A. On a DevKit that supply is the on-board regulator fed from USB 5 V, so the rule becomes practical: the USB port or charger feeding the board must be good for at least half an amp, with its dignity intact at the worst moment, not just on average.',
          'Why half an amp for a chip that also sleeps at 10 \u00B5A? Because the radio transmits in bursts. The datasheet\u2019s RF power table (Table 5-4, typical, 50 % duty) reads: transmitting 802.11b at +19.5 dBm, 240 mA; 802.11g at 54 Mbps, 190 mA; 802.11n MCS7, 180 mA; receiving on any Wi-Fi mode, 95\u2013100 mA; Bluetooth transmitting at 0 dBm, 130 mA; Bluetooth/BLE receiving, 95\u2013100 mA. So a connected board idles in the 100 mA class just listening, and repeatedly lunges to 240 mA whenever it sends. The average current looks gentle; the peaks are what the supply must survive.',
          'A supply that cannot meet the peak does not fail politely. When a transmit burst demands current the port, cable or regulator cannot deliver, the 3.3 V rail sags, the chip\u2019s own supervision sees an unhealthy supply, and the board resets \u2014 the classic "it reboots whenever Wi-Fi starts" fault that fills forum threads. It is rarely a code bug; it is arithmetic that was never done. The module\u2019s budgets in Lessons 3 and 6 are written the P1 way \u2014 continuous rows plus the 240 mA burst on top, checked against the 500 mA figure \u2014 precisely so that no project in this module meets that fault. When you do meet it in the wild, the troubleshooting table below starts with the supply, not the sketch.',
        ],
      },
      {
        heading: 'The sketch: P3S1_MeetESP32 \u2014 both cores, made visible',
        paragraphs: [
          'The first sketch asks the chip to introduce itself, and puts each core on a different visible job. setup() prints what only the chip can know: its model and revision, its core count, its CPU frequency, its free SRAM heap, its flash size, and its factory MAC address, read from the eFuse via ESP.getEfuseMac(). Then a FreeRTOS task is created pinned to core 0 (xTaskCreatePinnedToCore) whose whole life is blinking the workhorse LED \u2014 GPIO25, through 100 \u03A9, the 13.0 mA branch whose numbers were derived in Section 2\u2019s guidance and simulated for this lesson \u2014 at 2 Hz: 250 ms on, 250 ms off. Meanwhile loop(), which the Arduino core runs on core 1, prints a heartbeat counter and the free heap every 1 s. Watch the Serial Monitor at 115200 baud (the ESP32 Arduino world\u2019s speed \u2014 Lesson 2 explains the change from the Uno\u2019s 9600) and you are watching two processors share one board without tripping over each other: the LED never stutters when a heartbeat prints, because they are not the same core taking turns \u2014 they are two cores working at once.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the DOIT ESP32 DEVKIT V1 (295261 bytes of program storage, 23248 bytes of global variables) using core esp32:esp32 4.0.0, core APIs only. The Echo divider and the GPIO25 LED branch were simulated on the app\u2019s MNA solver and matched the hand calculations exactly (3.333 V / 1.667 mA; 13.0 mA with a 1.300 V resistor drop); the LDR divider\u2019s three light points were computed and cross-checked by MNA (2.397 / 1.320 / 0.300 V; 2974 / 1638 / 372 idealised counts); and the pin-caveat, ADC and power tables were checked row by row against the ESP32 Series Datasheet v5.3 and the ESP-IDF Programming Guide. All results are simulated/computed \u2014 not bench-verified. No board was powered on a bench for this lesson; the chip facts the sketch prints are the datasheet\u2019s, and your board will report its own when you run it.',
        ],
        code: `// P3S1_MeetESP32 - meet the ESP32: chip facts on Serial, two cores at work.
// Paid Lesson P3-1: Meet the ESP32 - why it is not just a faster Arduino.
//
// Wiring:
//   Workhorse LED: GPIO25 -> 100 ohm -> red LED (Vf 2.0 V model) -> GND.
//   LED current = (3.3 - 2.0) / 100 = 13.0 mA, inside the course's
//   design guidance of keeping GPIO loads at or below about 20 mA.
//   Nothing else is connected for this first sketch.
//
// What it does:
//   setup() runs on core 1 and prints the chip's own facts: model,
//   revision, core count, CPU frequency, free SRAM heap, flash size
//   and the factory MAC address (ESP.getEfuseMac()).
//   A FreeRTOS task pinned to core 0 blinks the GPIO25 LED at 2 Hz
//   (250 ms on, 250 ms off) while loop() on core 1 prints a heartbeat
//   counter every 1 s - the two cores made visible side by side.
//
// Serial speed is 115200 - the ESP32 Arduino world, not the Uno's
// 9600. Expected behaviour is COMPUTED from the ESP32 Series
// Datasheet v5.3 facts taught in the lesson; this sketch was
// compile-verified and its LED circuit simulation-checked, NOT
// bench-tested.

const int ledPin = 25;

unsigned long lastHeartbeatMs = 0;
unsigned long heartbeatCount = 0;

// Runs on core 0: blink the workhorse LED at 2 Hz forever.
void blinkTask(void *parameter) {
  pinMode(ledPin, OUTPUT);
  for (;;) {
    digitalWrite(ledPin, HIGH);
    vTaskDelay(250 / portTICK_PERIOD_MS);
    digitalWrite(ledPin, LOW);
    vTaskDelay(250 / portTICK_PERIOD_MS);
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);  // let the USB-serial link settle before printing

  Serial.println("P3S1 MeetESP32 - the chip introduces itself");
  Serial.print("Chip model: ");
  Serial.println(ESP.getChipModel());
  Serial.print("Chip revision: ");
  Serial.println(ESP.getChipRevision());
  Serial.print("CPU cores: ");
  Serial.println(ESP.getChipCores());
  Serial.print("CPU frequency (MHz): ");
  Serial.println(ESP.getCpuFreqMHz());
  Serial.print("Free SRAM heap (bytes): ");
  Serial.println(ESP.getFreeHeap());
  Serial.print("Flash size (bytes): ");
  Serial.println(ESP.getFlashChipSize());

  uint64_t mac = ESP.getEfuseMac();
  Serial.print("Factory MAC: ");
  for (int shift = 40; shift >= 0; shift -= 8) {
    uint8_t octet = (uint8_t)(mac >> shift);
    if (octet < 16) {
      Serial.print("0");
    }
    Serial.print(octet, HEX);
    if (shift > 0) {
      Serial.print(":");
    }
  }
  Serial.println();
  Serial.println("Core 0 blinks GPIO25 at 2 Hz; core 1 prints a heartbeat every 1 s.");

  // Pin the blink task to core 0; loop() below runs on core 1.
  xTaskCreatePinnedToCore(blinkTask, "blink", 2048, NULL, 1, NULL, 0);
}

void loop() {
  unsigned long now = millis();
  if (now - lastHeartbeatMs >= 1000) {
    lastHeartbeatMs = now;
    heartbeatCount++;
    Serial.print("Heartbeat ");
    Serial.print(heartbeatCount);
    Serial.print(" - free heap (bytes): ");
    Serial.println(ESP.getFreeHeap());
  }
}`,
      },
    ],
    diagrams: [
      {
        id: 'p3-l1-echo-divider',
        title: 'The canonical 5 V fix: HC-SR04 Echo through a 1 k\u03A9 / 2 k\u03A9 divider',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). A 5 V logic output (HC-SR04 Echo, free Lesson 13) divided down to a 3.333 V node for a 3.3 V GPIO: in spec against the 3.6 V absolute maximum (0.267 V margin) and decisively HIGH against the 2.475 V VIH (0.858 V margin). Simulated/computed values, not bench-verified.',
        elements: [
          'HC-SR04 Echo output (5 V logic, free Lesson 13)',
          'Top resistor 1 k\u03A9 (Echo \u2192 GPIO node)',
          'Bottom resistor 2 k\u03A9 (GPIO node \u2192 GND)',
          'ESP32 GPIO input (any digital input pin; 3.3 V logic)',
          'Threshold markers: VIH 2.475 V, absolute maximum 3.6 V',
        ],
        connections: [
          'Echo (5 V) \u2192 1 k\u03A9 \u2192 GPIO node',
          'GPIO node \u2192 2 k\u03A9 \u2192 GND',
          'GPIO node \u2192 ESP32 GPIO input',
        ],
        labels: [
          'Node 3.333 V (simulated)',
          'Divider current 1.667 mA',
          'Margin to abs-max 3.6 V: 0.267 V',
          'Margin over VIH 2.475 V: 0.858 V',
          'A bare 5 V signal exceeds the 3.6 V line by 1.4 V \u2014 never direct',
        ],
        formula: 'V_node = 5 \u00D7 2/(1 + 2) = 3.333 V \u00B7 I = 5/(1 k\u03A9 + 2 k\u03A9) = 1.667 mA',
      },
      {
        id: 'p3-l1-pin-caveats',
        title: 'ESP32 DevKit pin caveats at a glance (module pin map)',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The pin families this module\u2019s projects are designed around: input-only pins, the two ADCs and the Wi-Fi rule, the strapping five, the absent flash pins, and the two workhorse outputs (GPIO25 LED, GPIO26 in later lessons). All facts from ESP32 Series Datasheet v5.3 and the ESP-IDF Programming Guide.',
        elements: [
          'Input-only: GPIO 34, 35, 36 (SENSOR_VP), 39 (SENSOR_VN) \u2014 no output driver, no internal pulls',
          'ADC1: GPIO 32\u201339 \u2014 the Wi-Fi-safe analog home',
          'ADC2: GPIO 4, 0, 2, 15, 13, 12, 14, 27, 25, 26 \u2014 shared with the Wi-Fi driver; digital-only in Wi-Fi projects',
          'Strapping five: GPIO 0, 2, 12, 15, 5 \u2014 sampled at reset (Lesson 2)',
          'Flash pins GPIO 6\u201311 \u2014 inside the module, never on the headers',
          'Workhorse LED: GPIO25 \u2192 100 \u03A9 \u2192 red LED \u2192 GND (13.0 mA)',
          'Board rails: 3.3 V logic rail; 5 V pin (USB rail) for sensors that need 5 V power',
        ],
        connections: [
          'LDR divider node \u2192 GPIO34 (ADC1, input-only \u2014 Lessons 2 and 6)',
          'DHT11 DATA \u2192 GPIO27 (digital job on an ADC2 pin \u2014 Lesson 3)',
          'GPIO25 \u2192 100 \u03A9 \u2192 LED \u2192 GND',
        ],
        labels: [
          'Logic 3.3 V \u00B7 VIH 2.475 V \u00B7 VIL 0.825 V \u00B7 abs-max input 3.6 V',
          'Supply must deliver \u2265 0.5 A (TX bursts 240 mA)',
          'GPIO25/26 also carry DAC1/DAC2 (mentioned, not built on)',
        ],
      },
    ],
    workedExamples: [
      {
        title: 'Prove the Echo divider against both datasheet lines',
        given: [
          'HC-SR04 Echo: a 5 V logic output (free Lesson 13)',
          'Divider: 1 k\u03A9 top, 2 k\u03A9 bottom, node to an ESP32 GPIO',
          'ESP32 limits (datasheet v5.3): VIH \u2265 2.475 V; absolute maximum input +3.6 V',
        ],
        steps: [
          'Step 1 \u2014 node voltage: V = 5 \u00D7 2000/(1000 + 2000) = 5 \u00D7 2/3 = 3.333 V.',
          'Step 2 \u2014 divider current: I = 5/(1000 + 2000) = 5/3000 = 1.667 mA \u2014 a signal-level load, nothing more.',
          'Step 3 \u2014 survival check: 3.6 \u2212 3.333 = 0.267 V of margin under the absolute maximum \u2713.',
          'Step 4 \u2014 logic check: 3.333 \u2212 2.475 = 0.858 V above the HIGH threshold \u2713. The MNA simulation for this lesson returned exactly 3.333 V and 1.667 mA.',
        ],
        answer: 'Node 3.333 V, 1.667 mA: in spec (0.267 V under abs-max) and reliably HIGH (0.858 V over VIH). (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        title: 'The workhorse LED: current, resistor drop, and the guidance check',
        given: [
          'GPIO25 output at 3.3 V; series resistor 100 \u03A9; red LED modelled at Vf 2.0 V (the module pin map\u2019s model)',
          'Course design guidance (brief of the datasheet\u2019s 40 mA class maximum): keep GPIO loads at or below about 20 mA, prefer the 10 mA class',
        ],
        steps: [
          'Step 1 \u2014 the resistor sees what the LED does not drop: 3.3 \u2212 2.0 = 1.3 V.',
          'Step 2 \u2014 current: I = 1.3 / 100 = 0.013 A = 13.0 mA.',
          'Step 3 \u2014 resistor drop re-derived from the current: 0.013 \u00D7 100 = 1.300 V \u2713 (the MNA simulation, with the LED as a 2.0 V fixed-voltage model, returned 13.0 mA and 1.300 V).',
          'Step 4 \u2014 guidance check: 13.0 mA \u2264 20 mA \u2713 \u2014 a visible LED at a polite pin load, which is why 100 \u03A9 is the module\u2019s standard partner for GPIO25.',
        ],
        answer: 'LED current 13.0 mA, resistor drop 1.300 V \u2014 inside the \u2264 20 mA design guidance. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        title: 'LDR counts at 3.3 V, and a brush with the accuracy line',
        given: [
          'Divider: 3.3 V \u2192 LDR \u2192 node (GPIO34) \u2192 10 k\u03A9 \u2192 GND (the module pin map)',
          'LDR model resistances (free Lesson 11\u2019s model): daylight 3768 \u03A9, dusk 15 k\u03A9, dark 100 k\u03A9',
          'Counts model: idealised, counts = V / 3.3 \u00D7 4095 at the default 11 dB attenuation; calibrated accuracy specified to about 2450 mV (about 3000 counts)',
        ],
        steps: [
          'Step 1 \u2014 daylight node: 3.3 \u00D7 10000/(3768 + 10000) = 33000/13768 = 2.397 V. Counts: 2.397/3.3 \u00D7 4095 = 2974.',
          'Step 2 \u2014 dusk node: 3.3 \u00D7 10000/25000 = 1.320 V. Counts: 1.320/3.3 \u00D7 4095 = 1638. (Divider current here: 3.3/25000 = 0.132 mA.)',
          'Step 3 \u2014 dark node: 3.3 \u00D7 10000/110000 = 0.300 V. Counts: 0.300/3.3 \u00D7 4095 = 372.',
          'Step 4 \u2014 the honesty check: daylight\u2019s 2974 counts (2397 mV) sits just inside the about-3000-count / 2450 mV calibrated line \u2014 usable, and labelled approximate near the top exactly as the datasheet instructs. All three nodes were cross-checked by MNA simulation for this lesson.',
        ],
        answer: 'Daylight 2.397 V / 2974 counts; dusk 1.320 V / 1638 counts; dark 0.300 V / 372 counts \u2014 with the daylight point just inside the ADC\u2019s calibrated-accuracy line. (Simulated/computed \u2014 not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The board resets or drops off Serial the moment Wi-Fi connects or transmits',
        likelyCause: 'Supply starvation, not code: a transmit burst demands up to 240 mA (datasheet Table 5-4) on top of everything else, and a tired USB port, thin cable or weak charger cannot hold the 3.3 V rail up \u2014 the datasheet requires a supply able to deliver at least 0.5 A',
        fix: 'Feed the board from a USB source honestly rated at 0.5 A or better, with a short, decent cable, and re-test before touching the sketch. Treat "reboots when the radio works" as a power diagnosis until proven otherwise',
      },
      {
        symptom: 'A sensor that worked on the Uno reads nonsense \u2014 or the pin seems dead \u2014 on the ESP32',
        likelyCause: 'A 5 V logic signal meeting a 3.3 V pin (absolute maximum 3.6 V), or the sensor landed on an input-only pin (GPIO 34\u201339 family) while the code expects to drive something, or an analog sensor sits on an ADC2 pin while Wi-Fi is running',
        fix: 'Divide 5 V signals down (the 1 k\u03A9 / 2 k\u03A9 Echo divider is the pattern), keep outputs off the input-only pins, and move analog sensors to ADC1 (GPIO 32\u201339) in any Wi-Fi project \u2014 the three checks of Sections 2 and 3, in order',
      },
      {
        symptom: 'Analog readings near the top of the range disagree with a multimeter by a visible margin',
        likelyCause: 'The ADC\u2019s documented behaviour, not a wiring fault: at the default 11 dB attenuation, calibrated accuracy (\u00B160 mV) is specified over 150\u20132450 mV and worsens above about 2450 mV (raw above about 3000 counts); uncalibrated parts also carry a \u00B16 % chip-to-chip spread',
        fix: 'Read the pin with analogReadMilliVolts() (which applies the chip\u2019s eFuse calibration) when the voltage matters, design divider ratios to keep important readings under about 2450 mV where you can, and treat raw counts above about 3000 as approximate \u2014 as Section 4 teaches',
      },
      {
        symptom: 'The on-board LED flickers during boot, before the sketch seems to start',
        likelyCause: 'On common DOIT DevKit V1 boards the on-board LED is on GPIO2 \u2014 a strapping pin, sampled at reset (board-typical behaviour). The flicker is the boot process, not your code misbehaving',
        fix: 'No fix needed: expect boot-time flicker on that LED and do not debug it. If you need an LED whose behaviour is entirely your sketch\u2019s, use the workhorse on GPIO25, as this module does',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A teammate wires an HC-SR04\u2019s Echo pin straight into an ESP32 GPIO "because it worked on the Uno, and the ESP32 is tougher". Take the sentence apart with datasheet numbers, then give the fix with its two margins.',
        answer:
          'The Uno\u2019s toughness is irrelevant \u2014 the ESP32\u2019s contract is its own datasheet: the absolute maximum input voltage is +3.6 V (Table 5-1), so a 5 V Echo signal is out of spec by 1.4 V, full stop, whatever a bench anecdote says. The fix is the divider of this lesson: 1 k\u03A9 over 2 k\u03A9 gives a node of 5 \u00D7 2/3 = 3.333 V at 1.667 mA \u2014 0.267 V under the absolute maximum and 0.858 V above the 2.475 V VIH, so the pin both survives and reads HIGH reliably. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        question:
          'Your Wi-Fi project needs one analog light sensor and one digital push-button. A first draft puts the LDR divider on GPIO27 and the button on GPIO34. Both choices are wrong for this module\u2019s rules \u2014 explain each, and place both parts properly.',
        answer:
          'GPIO27 is an ADC2 pin, and ADC2 is shared with the Wi-Fi driver (ESP-IDF): analog reads there are unreliable or unavailable while Wi-Fi runs \u2014 the module rule is analog on ADC1 (GPIO 32\u201339) in Wi-Fi projects. GPIO34 is input-only with no internal pull-up or pull-down, so a button there has no pull to define its idle level \u2014 the pin family is for inputs that bring their own defined level, like a divider node. Place the LDR divider on GPIO34 (ADC1, input-only \u2014 an input-only job on an input-only pin, exactly as Lessons 2 and 6 do) and the button on a general pin with its pull available, keeping GPIO27 free for digital work such as the DHT11\u2019s data line in Lesson 3.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-1(a) HC-SR04 Echo divider on the 3.3 V host: Echo 5 V \u2192 1 k\u03A9 \u2192 GPIO node \u2192 2 k\u03A9 \u2192 GND (the module pin map\u2019s canonical 5 V fix)',
        method: 'MNA simulation (app solver)',
        expected: 'Node 5 \u00D7 2/3 = 3.333 V; current 5/3000 = 1.667 mA; margins: 3.6 \u2212 3.333 = 0.267 V under the absolute maximum, 3.333 \u2212 2.475 = 0.858 V over VIH',
        simulated: 'Node 3.333 V, divider current 1.667 mA; both margins as hand-computed (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-1(b) GPIO25 workhorse LED branch: 3.3 V \u2192 100 \u03A9 \u2192 red LED (Vf 2.0 V fixed-voltage model) \u2192 GND',
        method: 'MNA simulation (app solver)',
        expected: 'I = (3.3 \u2212 2.0)/100 = 13.0 mA; resistor drop 13.0 mA \u00D7 100 \u03A9 = 1.300 V; inside the \u2264 20 mA design guidance',
        simulated: 'LED current 13.0 mA, resistor drop 1.300 V (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-1(c) LDR divider at 3.3 V (LDR top, 10 k\u03A9 below, node to GPIO34) at the three model light points: daylight 3768 \u03A9, dusk 15 k\u03A9, dark 100 k\u03A9',
        method: 'computed trace + MNA simulation (app solver) cross-check',
        expected: 'Nodes 2.397 / 1.320 / 0.300 V; idealised 12-bit counts (V/3.3 \u00D7 4095) 2974 / 1638 / 372; daylight\u2019s 2974 counts just inside the about-3000-count calibrated-accuracy line',
        simulated: 'MNA nodes 2.397 / 1.320 / 0.300 V; counts 2974 / 1638 / 372 (simulated/computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-1(d) Pin-caveat table scrutiny: input-only set, ADC1/ADC2 maps, strapping five, flash pins, headline limits \u2014 every row traced to the verified fact sheet',
        method: 'datasheet scrutiny',
        expected: 'Input-only broken out: GPIO 34/35/36/39, no output driver, no internal pulls (37/38 not on the module); ADC1 = GPIO 32\u201339; ADC2 = GPIO 4/0/2/15/13/12/14/27/25/26 with the ESP-IDF Wi-Fi conflict; strapping = GPIO 0/2/12/15/5; GPIO 6\u201311 flash, absent; abs-max 3.6 V; supply \u2265 0.5 A',
        simulated: 'Every row of the lesson\u2019s table matches ESP32 Series Datasheet v5.3 / the ESP-IDF ADC limitation note as recorded in the module fact sheet (scrutiny, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
