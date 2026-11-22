import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-6 — IoT Capstone: WiFi Weather Station with Alerts.
// The module capstone composes the module's own rules: DHT11 on the
// verified 5 V / GPIO27 wiring (Module P3 Lesson 3), the LDR divider
// moved to GPIO34 BECAUSE it is ADC1 and input-only (WiFi on -> ADC1;
// an input-only pin for an input-only job), 16-sample averaging
// (Module P1 Lesson 6), and a hysteresis alert rule (ON >= 35 C,
// OFF <= 33 C) traced against the chattering bare threshold.
// The dashboard is LAN-only by design (Lesson 5's no-port-forwarding
// rule applied to ourselves). Low voltage only throughout.
// Certificate status follows the Module P2 capstone pattern and
// PAID-COURSE-PLAN.md §1.5/§1.6: certificate-eligible, labelled
// not an accredited qualification, issuing machinery (Phase T3)
// does not exist yet.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P3S6_WeatherStation is compile-
// verified with arduino-cli (esp32:esp32:esp32doit-devkit-v1,
// core 4.0.0, DHT 1.4.7) and embedded byte-identically.

export const P3_LESSON_6: PaidLesson = {
  id: 'p3-iot-capstone-weather-station',
  productId: 'arduino-circuit-projects',
  title: 'IoT Capstone: WiFi Weather Station with Alerts',
  description:
    'The Module P3 capstone: a DHT11 + LDR weather station on one ESP32 \u2014 the LDR on GPIO34 precisely because it is ADC1 and input-only \u2014 serving a LAN-only dashboard, with 16-sample light averaging and a temperature alert with hysteresis (ON \u2265 35 \u00B0C, OFF \u2264 33 \u00B0C) traced against the chattering single threshold it replaces. Worst-case station peak \u2248 256 mA against the 500 mA USB budget. This capstone is certificate-eligible; the certificate is not an accredited qualification and its issuing machinery does not exist yet.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-dht11-temperature-humidity', 'ard-ldr-night-light', 'ard-digital-voltmeter-lcd'],
  estimatedMinutes: 120,
  body: {
    objectives: [
      'Compose the module\u2019s two sensor wirings on one board \u2014 DHT11 (5 V pin, DATA to GPIO27, 10 k\u03A9 pull-up to 3.3 V) and the LDR divider on GPIO34 \u2014 and justify the LDR\u2019s pin from the module\u2019s composed rules: WiFi running means ADC1 only, and an input-only pin is the honest home for an input-only job.',
      'Recompute the LDR divider at 3.3 V from the free course\u2019s model resistances (3768 \u03A9 / 15 k\u03A9 / 100 k\u03A9 \u2192 2.397 V / 1.320 V / 0.300 V \u2192 idealised 2974 / 1638 / 372 counts), place the daylight point honestly against the ADC\u2019s \u2248 2450 mV calibrated-accuracy line, and state what 16-sample averaging buys (\u03C3 \u00F7 4).',
      'Implement the alert rule with hysteresis (ON \u2265 35 \u00B0C, OFF \u2264 33 \u00B0C) and trace it over a scripted temperature series against a bare 35 \u00B0C threshold, showing the chatter \u2014 four transitions against two \u2014 that the 2 \u00B0C band exists to prevent.',
      'State this capstone\u2019s place in the paid course honestly: it is certificate-eligible (plan \u00A71.5/\u00A71.6) \u2014 completing it, with all 22 paid lessons and a mock-test pass, is the certificate path \u2014 while the certificate itself is not an accredited qualification and its issuing machinery is a later phase that does not exist yet.',
    ],
    sections: [
      {
        heading: 'What you build \u2014 and its place in the course',
        paragraphs: [
          'The capstone\u2019s job, as in Module P2, is composition. Every element of this weather station appeared earlier on its own: the DHT11 temperature/humidity sensor (free Lesson 12, wired for the ESP32 in Lesson 3), the LDR light divider (free Lesson 11), a dashboard in the spirit of free Lesson 16\u2019s voltmeter display \u2014 showing a measured value honestly, with its units. Composed, they become an instrument: a station that reads temperature, humidity and light every 2 s, serves them on a small LAN web page that refreshes itself, and raises a temperature alert \u2014 an LED on the board and a banner on the page \u2014 when the room crosses a heat line, with the hysteresis that keeps the alert sane. Nothing in it is new; everything in it has to work together, at the same time, on one board, within one power budget. That is what makes it a capstone.',
          'Its place in the course, stated here at the front, in the Module P2 capstone\u2019s manner. This project is the certificate-eligible capstone of Module P3 (PAID-COURSE-PLAN.md \u00A71.5/\u00A71.6): completing this project, together with all 22 paid lessons complete and a pass in the Exam Pack mock test, is the certificate path. Two honest qualifications belong in the same breath, always. The certificate is a certificate of completion \u2014 it is not an accredited qualification, and it will say so on its face. And the issuing machinery \u2014 the server-side completion records, the certificate generation and the public verify page \u2014 is a later phase of the course\u2019s build (Phase T3); it does not exist yet, and this lesson does not claim it does. What exists today is the work itself: a designed, budgeted, simulation-tested station, built by you.',
          'The parts, from the module pin map. An ESP32 DevKit board. The DHT11 exactly as Lesson 3 wired it. The LDR divider, rebuilt at 3.3 V in Section 2 on GPIO34. The alert LED is the workhorse: GPIO25 \u2192 100 \u03A9 \u2192 red LED \u2192 GND, 13.0 mA. No relay, no mains, nothing above the board\u2019s own low-voltage rails anywhere in the project \u2014 a weather station has no business switching anything, and this one doesn\u2019t.',
        ],
      },
      {
        heading: 'The circuit: two sensors, one board, and a pin chosen on principle',
        paragraphs: [
          'The DHT11 wiring is Lesson 3\u2019s, unchanged, and its numbers are re-stated rather than re-derived: VCC to the board\u2019s 5 V pin (the sensor\u2019s in-spec power, per the Aosong guidance the free course follows); DATA to GPIO27 with a 10 k\u03A9 pull-up from DATA to 3.3 V \u2014 so the data line idles at the ESP32\u2019s own logic level, 3.3 V, comfortably above the 2.475 V VIH minimum, and the pull-up passes just 3.3/10000 = 0.330 mA in the moments the sensor pulls the line low; the sensor\u2019s own draw, at most 2.5 mA during conversion, comes from the 5 V pin and is never a GPIO load. Reads run on the 2 s cadence free Lesson 12 established \u2014 the sensor needs at least 1 s between samples \u2014 under the free course\u2019s standing NaN rule: a failed read returns NaN, and NaN is never displayed, logged or fed to the alert rule as if it were data. The station keeps its last good values and says, on the dashboard, that the last read failed.',
          'The LDR divider is free Lesson 11\u2019s circuit on a new rail and a deliberately chosen pin: 3.3 V \u2192 LDR \u2192 node \u2192 GPIO34, with 10 k\u03A9 from the node to GND. GPIO34 was chosen, not merely available, and the reasoning composes two of this module\u2019s rules. First, Lesson 1\u2019s ADC rule: with WiFi running, ADC2 is spoken for by the radio, so analog sensors live on ADC1 pins \u2014 GPIO34 is ADC1 channel 6. Second, GPIO34 is one of the input-only pins: no output driver, no internal pull-up or pull-down. For most jobs that is a limitation; for this job it is a perfect fit stated as a principle \u2014 an input-only pin is the honest home for an input-only job. The divider needs nothing the pin lacks (its own resistors set the node; no pull-up is wanted), and the pin can never be accidentally driven against the sensor by a stray pinMode in some future edit. The alert LED takes GPIO25, the workhorse pin, as everywhere in this module.',
          'Power honesty for the pair, before Section 6 totals the whole station: the LDR divider\u2019s thirst is trivial but counted \u2014 at its dusk point it draws 3.3/(15000 + 10000) = 0.132 mA \u2014 and the DHT11\u2019s 2.5 mA worst case rides the 5 V pin. Neither troubles a budget whose real appetite is the radio\u2019s, which is exactly why Section 6 writes the budget around the radio\u2019s numbers rather than the sensors\u2019.',
        ],
      },
      {
        heading: 'The numbers: light at 3.3 V, averaging, and an alert that does not chatter',
        paragraphs: [
          'The LDR divider, recomputed for 3.3 V from free Lesson 11\u2019s model resistances \u2014 the same LDR, the same 10 k\u03A9 partner, a lower rail. Node voltage is 3.3 \u00D7 10000/(R_LDR + 10000). Daylight, R_LDR \u2248 3768 \u03A9: node = 33000/13768 = 2.397 V. Dusk, the 10 lux anchor at 15 k\u03A9: node = 33000/25000 = 1.320 V. Dark, the 100 k\u03A9 class value: node = 33000/110000 = 0.300 V. All three were re-verified for this lesson on the MNA solver, which returned 2.397 V, 1.320 V and 0.300 V. Converted with the module\u2019s counts model \u2014 idealised linear conversion, counts = V/3.3 \u00D7 4095 at the core\u2019s default 11 dB attenuation \u2014 those are 2974, 1638 and 372 counts. And the model\u2019s honesty clause rides with them, as Lesson 1 established: the datasheet\u2019s calibrated accuracy is specified to \u2248 2450 mV, about 3000 counts, and worsens above it. The daylight point, 2974 counts, sits just inside that line \u2014 say so whenever you quote it, and treat anything above the line as approximate.',
          'Each dashboard cycle, the sketch averages 16 LDR samples before reporting. Module P1 Lesson 6 derived what that buys: averaging N samples divides the random noise\u2019s spread by \u221AN, so 16 samples buy \u03C3 \u00F7 \u221A16 = \u03C3 \u00F7 4 \u2014 the reported count steadies to a quarter of the single-sample jitter, at the cost of sixteen quick reads inside a 2 s cycle that has time to spare. What averaging does not buy is accuracy: a divider that reads high because the LDR\u2019s resistance spread says so (the GL5528 class spreads widely, as free Lesson 11 warned) reads high sixteen times in a row, and the average is a very stable wrong number. Averaging fights noise; calibration fights error; a capstone knows which enemy it is fighting.',
          'The alert rule is the lesson\u2019s control-theory heart, and it is two thresholds, not one: the alert turns ON when a valid temperature reaches 35 \u00B0C or above, and OFF when it falls to 33 \u00B0C or below; between 33 and 35 \u00B0C it simply keeps its previous state. Why the band? Trace the scripted series 32, 34, 35, 34, 35, 34, 33 \u00B0C \u2014 an ordinary hot afternoon hovering at the line \u2014 through both designs, as this lesson\u2019s computed trace does. The hysteresis rule gives OFF, OFF, ON, ON, ON, ON, OFF: two transitions, at 35 rising and 33 falling, and a lamp an occupant can trust. A single 35 \u00B0C threshold gives OFF, OFF, ON, OFF, ON, OFF, OFF: four transitions \u2014 the alert flickers off at every dip to 34 and back on at every return to 35. That flicker has a name, chatter, and it is not a cosmetic flaw: an alert that cries wolf at every wobble teaches its user to ignore it, which is the one thing an alert must never teach. The 2 \u00B0C band is the cheapest possible cure \u2014 one extra named constant and one remembered state \u2014 and the sketch logs every genuine transition on Serial, so the station\u2019s alert history is two lines per hot afternoon, not forty.',
        ],
      },
      {
        heading: 'The dashboard: what it shows, and why it stays on the LAN',
        paragraphs: [
          'The dashboard is a single page at the board\u2019s LAN address, refreshing itself every 5 s, and it shows the station\u2019s whole truth: temperature and humidity from the last good DHT11 read; the light reading in both of its honest forms \u2014 averaged counts and millivolts from analogReadMilliVolts, the core\u2019s calibrated conversion (Lesson 1) \u2014 because counts are a design language and millivolts are a measurement language, and a capstone speaks both; the alert state, with a banner while the alert is active; and, when a read has failed, a plain statement of that, beside the last good values it is standing in for. Nothing is rounded into false precision: the DHT11 reports whole-class figures and the page shows one decimal because that is what the sensor\u2019s own reporting carries, no more.',
          'The dashboard is LAN-only, and that is a design decision this lesson makes out loud rather than a limitation it apologises for. Lesson 5\u2019s rule \u2014 never port-forward your router to reach a board \u2014 is here applied to ourselves: the station opens no route from the internet to itself, because a weather station has no need to be reachable from another continent and every reason not to be attackable from one. If you are on the home network, the station is yours; if you are not, Lesson 5\u2019s broker pattern \u2014 not a router hole \u2014 is the course\u2019s answer for reaching home devices, and a natural extension below suggests publishing the station\u2019s readings that way. Local by default, remote by design, public never by accident: that sentence is the module\u2019s whole network philosophy, and this capstone is where it comes together.',
        ],
      },
      {
        heading: 'The sketch: P3S6_WeatherStation',
        paragraphs: [
          'Read for the three disciplines it carries. The sensor discipline: readSensors() runs on the 2 s cadence, checks isnan() before anything touches the stored values, updates the alert only from valid readings, and averages the LDR over exactly the 16 samples Section 3 priced. The alert discipline: two named constants, ALERT_ON_C and ALERT_OFF_C, one remembered state, transitions only at the band edges, each one logged on Serial with the temperature that caused it \u2014 the code is the trace in Section 3, wearing syntax. And the serving discipline: handleRoot() builds the page from the same stored variables the alert logic uses, so the dashboard can never show a temperature the alert rule didn\u2019t see. One honest wart to notice rather than copy blindly into bigger systems: the page is rebuilt as one long string per request \u2014 perfectly serviceable at this scale, and the kind of thing a busier server would outgrow.',
        ],
        code: `// P3S6_WeatherStation - IoT capstone: WiFi weather station.
// Paid Lesson P3-6: IoT Capstone - WiFi Weather Station with Alerts.
//
// Wiring (Module P3 pin map):
//   DHT11: VCC -> 5 V pin; DATA -> GPIO27 with a 10 kohm pull-up
//   from DATA to 3.3 V (idle HIGH = 3.3 V, the ESP32's logic rail);
//   GND -> GND. Read every 2 s; a failed read returns NaN and is
//   never displayed or used - the last good values are kept.
//   LDR divider: 3.3 V -> LDR -> node -> GPIO34; node -> 10 kohm
//   -> GND. GPIO34 is ADC1 and input-only: with WiFi running,
//   analog sensors belong on ADC1 pins, and an input-only pin is
//   the honest home for an input-only job. Model points at 3.3 V:
//   daylight (LDR 3768 ohm) node 2.397 V, 2974 counts; dusk
//   (15 kohm) 1.320 V, 1638 counts; dark (100 kohm) 0.300 V,
//   372 counts (idealised 12-bit counts, V / 3.3 x 4095).
//   Alert LED: GPIO25 -> 100 ohm -> red LED -> GND (13.0 mA).
//
// Alert rule, with hysteresis: the alert turns ON at 35 C or
// above and OFF at 33 C or below; between 33 and 35 C it keeps
// its previous state. A single 35 C threshold would chatter -
// on, off, on - as the reading wobbles around the line; the
// 2 C band is what prevents that. The alert LED follows the
// alert state, and every transition is logged on Serial.
//
// The dashboard is served on the LAN only, by design: this
// sketch opens no route from the internet to the board, and
// you should not port-forward your router to it (Lesson P3-5's
// rule, applied to ourselves).
//
// Low voltage only: nothing in this project switches or senses
// mains, and no mains circuit appears anywhere in this course.
//
// Requires the DHT sensor library (1.4.7) and Adafruit Unified
// Sensor, installed via the Library Manager. Expected behaviour
// is COMPUTED from the sensor models and the hysteresis rule;
// this build was compile-verified and simulation-checked,
// NOT bench-tested.

#include <WiFi.h>
#include <WebServer.h>
#include <DHT.h>

const char *WIFI_SSID = "YOUR_WIFI_SSID";
const char *WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

const int dhtPin = 27;
const int ldrPin = 34;
const int alertLedPin = 25;

const float ALERT_ON_C = 35.0;   // alert turns ON at or above this
const float ALERT_OFF_C = 33.0;  // alert turns OFF at or below this
const int LDR_SAMPLES = 16;      // averaging depth (P1 Lesson 6)
const unsigned long READ_MS = 2000;  // DHT11 cadence: 2 s

DHT dht(dhtPin, DHT11);
WebServer server(80);

float temperatureC = 0.0;
float humidityPct = 0.0;
bool haveReading = false;
bool readFailed = false;
bool alertActive = false;
int lightCounts = 0;
int lightMv = 0;
unsigned long lastReadMs = 0;

void readSensors() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    readFailed = true;  // NaN is never data: keep the last good values
    Serial.println("DHT11 read failed (NaN) - keeping last good values");
  } else {
    readFailed = false;
    haveReading = true;
    temperatureC = t;
    humidityPct = h;
    // Hysteresis: two thresholds, state kept between them.
    if (!alertActive && temperatureC >= ALERT_ON_C) {
      alertActive = true;
      digitalWrite(alertLedPin, HIGH);
      Serial.print("ALERT ON at ");
      Serial.print(temperatureC, 1);
      Serial.println(" C");
    } else if (alertActive && temperatureC <= ALERT_OFF_C) {
      alertActive = false;
      digitalWrite(alertLedPin, LOW);
      Serial.print("ALERT OFF at ");
      Serial.print(temperatureC, 1);
      Serial.println(" C");
    }
  }
  // LDR: average 16 samples - random noise falls by sqrt(16) = 4.
  long countSum = 0;
  long mvSum = 0;
  for (int i = 0; i < LDR_SAMPLES; i++) {
    countSum += analogRead(ldrPin);
    mvSum += analogReadMilliVolts(ldrPin);
  }
  lightCounts = (int)(countSum / LDR_SAMPLES);
  lightMv = (int)(mvSum / LDR_SAMPLES);
}

void handleRoot() {
  String html = "<html><head><meta http-equiv='refresh' content='5'>";
  html += "<title>ESP32 Weather Station</title></head><body>";
  html += "<h1>ESP32 Weather Station</h1>";
  if (alertActive) {
    html += "<p><strong>ALERT: temperature at or above 35 C band</strong></p>";
  }
  if (!haveReading) {
    html += "<p>No valid DHT11 reading yet.</p>";
  } else {
    html += "<p>Temperature: ";
    html += String(temperatureC, 1);
    html += " C</p><p>Humidity: ";
    html += String(humidityPct, 1);
    html += " %</p>";
  }
  if (readFailed) {
    html += "<p>Last DHT11 read failed - showing last good values.</p>";
  }
  html += "<p>Light: ";
  html += String(lightCounts);
  html += " counts (";
  html += String(lightMv);
  html += " mV)</p>";
  html += "<p>Alert state: ";
  html += alertActive ? "ON" : "OFF";
  html += "</p></body></html>";
  server.send(200, "text/html", html);
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Dashboard (LAN only): http://");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  digitalWrite(alertLedPin, LOW);
  pinMode(alertLedPin, OUTPUT);
  dht.begin();
  connectWifi();
  server.on("/", handleRoot);
  server.begin();
  readSensors();
  lastReadMs = millis();
}

void loop() {
  server.handleClient();
  if (millis() - lastReadMs >= READ_MS) {
    lastReadMs = millis();
    readSensors();
  }
}`,
      },
      {
        heading: 'The station budget \u2014 and the station\u2019s limits',
        paragraphs: [
          'The budget, in Module P1 Lesson 1\u2019s discipline, worst case first. The radio dominates: receiving, it draws the 95\u2013100 mA class continuously (ESP32 datasheet Table 5-4), and its transmit bursts peak at 240 mA \u2014 at a burst moment the radio is the 240 mA figure, not 240 on top of 100. Add the rest at their worst: DHT11 at its 2.5 mA maximum (on the 5 V pin), the alert LED lit at 13.0 mA, the LDR divider at its dusk 0.132 mA. Worst-case board-side peak: 240 + 2.5 + 13.0 + 0.132 = 255.632 mA \u2248 256 mA \u2014 inside the 500 mA USB budget with room to spare. And the datasheet\u2019s own anchor is restated beside the arithmetic, as this module always restates it: the external supply for an ESP32 must be able to deliver at least 0.5 A. A supply that merely satisfies today\u2019s sum has no answer for tomorrow\u2019s peripheral; the 0.5 A recommendation is the design figure, the 256 mA is this station\u2019s audited appetite.',
          'The limits, stated with the same plainness. The DHT11 is a \u00B12 \u00B0C-class sensor (free Lesson 12\u2019s honesty, carried through this module): its readings are whole-degree class, its response is slow, and no averaging or dashboard polish changes its physics. So this station is a learner instrument \u2014 excellent for watching a room breathe, for learning hysteresis on real data, for seeing dusk arrive as a number. It is not a metrology device, its alert is a teaching alert, and nothing in this lesson \u2014 not the certificate path it completes, not the care in its budgeting \u2014 upgrades the sensor\u2019s class. Naming what an instrument is not is part of building it properly, and it is the note this capstone chooses to end its technical story on.',
        ],
      },
      {
        heading: 'Make it yours \u2014 and how this lesson was validated',
        paragraphs: [
          'Publish the station, don\u2019t expose it. Using Lesson 5\u2019s pattern, have the station publish its readings to your own broker or account every cycle \u2014 temperature, humidity, light, alert state \u2014 and let phones subscribe from anywhere. The board still opens nothing inbound; the data travels out on the connection the board itself made. A second extension: log a week of light counts and find your room\u2019s real dusk \u2014 the point where you actually reach for a lamp \u2014 then set an alert band around a quantity you chose from evidence. And a third, small and characteristically honest: widen or narrow the hysteresis band and re-trace Section 3\u2019s series on paper before you flash it, predicting every transition \u2014 the trace is a habit now, not a test.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the DOIT ESP32 DEVKIT V1 (esp32:esp32 4.0.0 core; 1002913 bytes of flash, 50432 bytes of globals) using the DHT sensor library 1.4.7. The LDR divider was simulated on the app\u2019s MNA solver at all three model points and matched the hand calculations (2.397 V / 2974 counts, 1.320 V / 1638, 0.300 V / 372; dusk divider current 0.132 mA); the alert rule was verified by a computed trace over the scripted temperature series against both the hysteresis rule and the bare threshold; the station budget is arithmetic checked against the datasheet\u2019s Table 5-4 currents and its \u2265 0.5 A supply recommendation; and the certificate and honesty statements were checked by scrutiny against the plan\u2019s wording. No live network run was made or is claimed. All results are simulated/computed \u2014 not bench-verified. No circuit was built on a bench for this lesson, and no mains circuit was presented or tested, by design.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p3-l6-weather-station',
        title: 'IoT capstone weather station: DHT11 + LDR on GPIO34 + alert LED + LAN dashboard',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). Two sensors in (DHT11 DATA to GPIO27, LDR divider node to GPIO34), one alert out (GPIO25 LED), one page out (WebServer on the LAN only \u2014 no inbound route from the internet). The alert band and the station budget are printed beside the board. Simulated/computed values, not bench-verified.',
        elements: [
          'ESP32 DevKit (WiFi STA, WebServer port 80, LAN only)',
          'DHT11: VCC \u2192 5 V pin; DATA \u2192 GPIO27, 10 k\u03A9 pull-up DATA \u2192 3.3 V; GND \u2192 GND \u2014 max 2.5 mA, 2 s cadence, NaN guarded',
          'LDR divider: 3.3 V \u2192 LDR \u2192 node \u2192 GPIO34 (ADC1, input-only); node \u2192 10 k\u03A9 \u2192 GND',
          'Alert LED: GPIO25 \u2192 100 \u03A9 \u2192 red LED \u2192 GND \u2014 13.0 mA, state = alert state',
          'Dashboard: temperature, humidity, light counts + mV, alert banner; auto-refresh 5 s',
        ],
        connections: [
          '5 V pin \u2192 DHT11 VCC; DHT11 DATA \u2192 GPIO27 (signal only; pull-up to 3.3 V sets the idle level)',
          '3.3 V rail \u2192 LDR \u2192 GPIO34 node \u2192 10 k\u03A9 \u2192 GND',
          'GPIO25 \u2192 100 \u03A9 \u2192 alert LED \u2192 GND (driven by the hysteresis rule only)',
          'Browser on the same LAN \u2192 board\u2019s IP, port 80 \u2014 no port-forwarding, no inbound internet route',
        ],
        labels: [
          'LDR points: daylight 2.397 V / 2974 \u00B7 dusk 1.320 V / 1638 \u00B7 dark 0.300 V / 372 (idealised counts)',
          'Daylight 2974 counts sits just inside the \u2248 3000-count calibrated-accuracy line',
          'Alert: ON \u2265 35 \u00B0C \u00B7 OFF \u2264 33 \u00B0C \u00B7 state kept between \u2014 no chatter',
          'Averaging: 16 samples \u2192 noise \u03C3 \u00F7 4 (fights noise, not sensor error)',
          'Budget peak: 240 + 2.5 + 13.0 + 0.132 \u2248 256 mA < 500 mA USB \u00B7 supply anchor \u2265 0.5 A',
          'LOW VOLTAGE ONLY \u2014 nothing switched, nothing mains, anywhere in this project',
        ],
        formula: 'V_node = 3.3 \u00D7 10 k\u03A9/(R_LDR + 10 k\u03A9) \u00B7 counts = V/3.3 \u00D7 4095 (idealised, 11 dB) \u00B7 I_peak = 240 + 2.5 + 13.0 + 0.132 \u2248 256 mA',
      },
    ],
    workedExamples: [
      {
        title: 'The LDR divider at 3.3 V: three light points, honestly labelled',
        given: [
          'Divider: 3.3 V \u2192 LDR \u2192 node (GPIO34) \u2192 10 k\u03A9 \u2192 GND (Module P3 pin map)',
          'LDR model resistances (free Lesson 11): daylight \u2248 3768 \u03A9; dusk anchor (10 lux) 15 k\u03A9; dark class 100 k\u03A9',
          'Counts model: idealised counts = V/3.3 \u00D7 4095 at 11 dB attenuation; calibrated accuracy specified to \u2248 2450 mV (\u2248 3000 counts)',
        ],
        steps: [
          'Step 1 \u2014 daylight: node = 3.3 \u00D7 10000/(3768 + 10000) = 33000/13768 = 2.397 V; counts = 2.397/3.3 \u00D7 4095 = 2974. MNA simulation: 2.397 V, 2974 counts \u2713 \u2014 just inside the \u2248 3000-count accuracy line, and labelled as such.',
          'Step 2 \u2014 dusk: node = 33000/25000 = 1.320 V; counts = 1638; divider current = 3.3/25000 = 0.132 mA. MNA: 1.320 V, 1638 counts, 0.132 mA \u2713.',
          'Step 3 \u2014 dark: node = 33000/110000 = 0.300 V; counts = 372. MNA: 0.300 V, 372 counts \u2713.',
          'Step 4 \u2014 the reading discipline: quote counts with the model that made them \u2014 idealised, at 11 dB, with the accuracy line named \u2014 and remember the divider current is at its largest in bright light (3.3/13768 \u2248 0.240 mA) and still negligible in any budget.',
        ],
        answer: 'Daylight 2.397 V / 2974 counts; dusk 1.320 V / 1638 counts (0.132 mA); dark 0.300 V / 372 counts \u2014 all MNA-verified, counts idealised with the \u2248 2450 mV accuracy line stated. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        title: 'Trace the alert: hysteresis against the bare threshold',
        given: [
          'Scripted series (\u00B0C): 32, 34, 35, 34, 35, 34, 33 \u2014 a hot afternoon hovering at the line',
          'Hysteresis rule (the sketch\u2019s): ON at \u2265 35 \u00B0C while off; OFF at \u2264 33 \u00B0C while on; otherwise keep state; alert starts OFF',
          'Bare rule for comparison: alert = (temperature \u2265 35 \u00B0C), no memory',
        ],
        steps: [
          'Step 1 \u2014 hysteresis, step by step: 32 OFF (below band, stays off); 34 OFF (inside band, keeps OFF); 35 ON (top edge); 34 ON (inside band, keeps ON); 35 ON; 34 ON; 33 OFF (bottom edge). Result: OFF, OFF, ON, ON, ON, ON, OFF \u2014 two transitions.',
          'Step 2 \u2014 bare threshold: 32 OFF; 34 OFF; 35 ON; 34 OFF; 35 ON; 34 OFF; 33 OFF. Result: OFF, OFF, ON, OFF, ON, OFF, OFF \u2014 four transitions, the alert flickering at every wobble across 35.',
          'Step 3 \u2014 the computed trace of the sketch\u2019s rule reproduced Step 1 exactly, and the LED follows the alert state line for line \u2014 so the board\u2019s visible behaviour is the traced behaviour.',
          'Step 4 \u2014 the engineering moral, in one line: the band costs one constant and one remembered state, and buys an alert whose transitions all mean something.',
        ],
        answer: 'Hysteresis: OFF, OFF, ON, ON, ON, ON, OFF (2 transitions). Bare 35 \u00B0C threshold: OFF, OFF, ON, OFF, ON, OFF, OFF (4 transitions \u2014 chatter). (Computed \u2014 not bench-verified.)',
      },
      {
        title: 'The station budget: worst-case peak against the USB budget',
        given: [
          'Radio (ESP32 datasheet Table 5-4): RX class 95\u2013100 mA continuous; TX bursts to 240 mA \u2014 the burst figure replaces, not adds to, the RX figure',
          'DHT11 worst case 2.5 mA (5 V pin); alert LED 13.0 mA; LDR divider at dusk 0.132 mA',
          'USB budget 500 mA; datasheet supply recommendation: the supply must deliver at least 0.5 A',
        ],
        steps: [
          'Step 1 \u2014 assemble the worst case: a TX burst while the alert LED is lit and the sensor is converting: 240 + 2.5 + 13.0 + 0.132 = 255.632 mA.',
          'Step 2 \u2014 round honestly: \u2248 256 mA peak, against the 500 mA USB budget \u2014 passes with \u2248 244 mA of headroom.',
          'Step 3 \u2014 state the anchor beside the sum: the datasheet\u2019s \u2265 0.5 A supply recommendation governs the choice of supply regardless of today\u2019s arithmetic, because peripherals and transients do not ask permission.',
        ],
        answer: 'Worst-case peak 255.632 mA \u2248 256 mA < 500 mA USB budget; design supply per the datasheet: \u2265 0.5 A. (Computed \u2014 not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The dashboard shows the same temperature for many minutes, with a "last read failed" note',
        likelyCause: 'The DHT11 is returning NaN persistently \u2014 most often the DATA line\u2019s pull-up missing or taken to 5 V instead of 3.3 V, DATA on the wrong pin, or reads attempted faster than the sensor\u2019s \u2265 1 s sampling period allows after an edit',
        fix: 'Check the wiring against Section 2 exactly: VCC to the 5 V pin, DATA to GPIO27, 10 k\u03A9 from DATA to 3.3 V (not 5 V \u2014 the line must idle at the ESP32\u2019s logic level), GND common. Restore the 2 s cadence. The station is behaving as designed meanwhile: last good values, plainly flagged \u2014 NaN is never served as data',
      },
      {
        symptom: 'The alert LED flickers on and off on a hot afternoon',
        likelyCause: 'The hysteresis was edited away \u2014 the two thresholds set equal, or the rule replaced with a single comparison \u2014 so ordinary \u00B11 \u00B0C wobble around the line chatters the alert exactly as Section 3\u2019s bare-threshold trace predicts',
        fix: 'Restore the two named constants (ALERT_ON_C 35.0, ALERT_OFF_C 33.0) and the state-keeping structure around them, then re-trace the 32, 34, 35, 34, 35, 34, 33 series on paper: the correct code gives exactly two transitions',
      },
      {
        symptom: 'Light counts sit at one extreme (near 0 or near 4095) whatever the room does',
        likelyCause: 'The divider is wired in the wrong order (10 k\u03A9 on top, LDR below inverts the response), the node lands on a different pin than GPIO34, or the sensor was moved to an ADC2 pin in an edit \u2014 where WiFi makes analog reads unreliable by design (Lesson 1\u2019s rule)',
        fix: 'Rebuild the divider in the taught order \u2014 3.3 V \u2192 LDR \u2192 node \u2192 10 k\u03A9 \u2192 GND, node to GPIO34 only \u2014 and check the three model points against a Serial reporter: covering the LDR should walk the count down toward the 372 dark point, uncovering it toward 2974 in daylight',
      },
      {
        symptom: 'The dashboard will not load from a phone on the same WiFi',
        likelyCause: 'The phone is on a different network (mobile data, a guest SSID, or the router\u2019s band the board didn\u2019t join), or the address used is stale \u2014 the board\u2019s DHCP address can change across resets; some routers also isolate clients from each other by an "AP isolation" setting',
        fix: 'Read the board\u2019s current IP from Serial at 115200 (printed at every connect), join the phone to the same SSID, and check the router\u2019s client-isolation setting if the page still refuses. Do not "fix" reachability by port-forwarding: LAN-only is this capstone\u2019s design, not its defect',
      },
    ],
    practiceQuestions: [
      {
        question:
          'Your room\u2019s real dusk \u2014 measured with the finished station \u2014 reads 1900 counts, and bright daylight reads 3050. A teammate proposes setting a "dark enough" dashboard marker halfway, at 2475 counts. Using the counts model, what node voltage and what LDR resistance does 2475 counts correspond to, and what must you say about trusting the daylight figure?',
        answer:
          'Node voltage: 2475/4095 \u00D7 3.3 = 1.995 V \u2248 2.00 V. Resistance: from V = 3.3 \u00D7 10000/(R + 10000), R = 10000 \u00D7 (3.3/1.995 \u2212 1) \u2248 6.5 k\u03A9 \u2014 between the daylight and dusk model resistances, so a halfway marker is a reasonable design choice. The honesty clause: 3050 counts is above the \u2248 3000-count (\u2248 2450 mV) line where the datasheet\u2019s calibrated accuracy holds, so the daylight figure \u2014 and any marker derived partly from it \u2014 is approximate by the module\u2019s own counts model, and the marker should be treated as a starting point to verify against evenings, not a measurement. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        question:
          'A teammate, proud of finishing the capstone, writes in the project README: "This project earned me an accredited IoT qualification, certificates issued automatically by the course platform." Correct the sentence using this lesson\u2019s exact position.',
        answer:
          'Both claims are wrong. The capstone is certificate-eligible: completing it, with all 22 paid lessons complete and a pass in the Exam Pack mock test, is the certificate path \u2014 but the certificate is a certificate of completion and is not an accredited qualification, and it says so on its face. And nothing is issued automatically today: the issuing machinery \u2014 completion records, certificate generation and the public verify page \u2014 is Phase T3 and does not exist yet. The honest sentence is: "I completed the course\u2019s certificate-eligible capstone project (a certificate of completion, not an accredited qualification; the issuing system is a later phase)."',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-6(a) LDR divider on GPIO34 at three light points: 3.3 V \u2192 LDR (3768 \u03A9 daylight / 15 k\u03A9 dusk / 100 k\u03A9 dark) \u2192 node \u2192 10 k\u03A9 \u2192 GND',
        method: 'MNA simulation (app solver)',
        expected: 'Nodes 2.397 V / 1.320 V / 0.300 V; idealised counts (V/3.3 \u00D7 4095) 2974 / 1638 / 372; dusk divider current 3.3/25000 = 0.132 mA; daylight 2974 counts just inside the \u2248 3000-count calibrated-accuracy line',
        simulated: 'Nodes 2.397 V / 1.320 V / 0.300 V; counts 2974 / 1638 / 372; dusk current 0.132 mA (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-6(b) Alert hysteresis over the scripted series 32, 34, 35, 34, 35, 34, 33 \u00B0C, replaying the compiled sketch\u2019s rule (ON \u2265 35 \u00B0C, OFF \u2264 33 \u00B0C, state kept between), against a bare 35 \u00B0C threshold on the same series',
        method: 'computed trace',
        expected: 'Hysteresis: OFF, OFF, ON, ON, ON, ON, OFF (transitions at 35 rising and 33 falling only). Bare threshold: OFF, OFF, ON, OFF, ON, OFF, OFF (the chatter). Alert LED state = alert state throughout. No network run made or claimed',
        simulated: 'Computed trace reproduced both sequences exactly \u2014 2 transitions with the band, 4 without (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-6(c) Station power budget: radio TX peak 240 mA (datasheet Table 5-4; replaces the 95\u2013100 mA RX class at burst moments) + DHT11 max 2.5 mA + alert LED 13.0 mA + LDR divider 0.132 mA; plus the 16-sample averaging gain',
        method: 'arithmetic',
        expected: 'Peak 240 + 2.5 + 13.0 + 0.132 = 255.632 mA \u2248 256 mA < 500 mA USB budget; datasheet \u2265 0.5 A supply recommendation restated as the design anchor; averaging gain \u221A16 = 4 (\u03C3 \u00F7 4)',
        simulated: 'Peak 255.632 mA \u2248 256 mA; averaging gain recomputed as exactly 4 (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-6(d) Scrutiny: certificate + honesty record (Module P2 capstone pattern)',
        method: 'datasheet scrutiny',
        expected: 'Certificate status stated per plan \u00A71.5/\u00A71.6: this capstone (with all 22 paid lessons and a mock-test pass) is the certificate path; the certificate is labelled not an accredited qualification; the issuing machinery is Phase T3 and is not claimed to exist. Dashboard LAN-only (no port-forwarding); no mains anywhere; all loads low-voltage DC; DHT11 labelled a \u00B12 \u00B0C-class learner sensor \u2014 the station is not a metrology device',
        simulated: 'None \u2014 the record is the scrutiny itself: every statement verified present in the lesson text, and the absence of mains and of any certificate-issuing claim is the design decision (scrutiny, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
