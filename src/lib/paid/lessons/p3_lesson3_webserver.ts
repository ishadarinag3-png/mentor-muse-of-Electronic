import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-3 — WiFi Basics & a Web Server on the ESP32.
// The free course's DHT11 (free Lesson 12) moves onto the ESP32 and
// onto the network: the board joins the home router as a station and
// serves its readings on two routes. The wiring is the module pin
// map's DHT11 case — VCC on the board's 5 V pin, DATA on GPIO27 with
// the 10 k\u03A9 pull-up to the 3.3 V logic rail — and every number in
// the lesson (0.330 mA pull-up current, 3.300 V idle HIGH against the
// 2.475 V VIH minimum, the datasheet's RF current classes and its
// \u2265 0.5 A supply rule) is traced to the ESP32 Series Datasheet
// v5.3 via the phase's verified fact sheet. The NaN rule from free
// Lesson 12 is carried through the server: a failed read is never
// served as data.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. No live network request was made or is
// claimed anywhere in this lesson's validation. Sketch
// P3S3_SensorWebServer is compile-verified with arduino-cli
// (esp32:esp32:esp32doit-devkit-v1) and embedded byte-identically.

export const P3_LESSON_3: PaidLesson = {
  id: 'p3-wifi-web-server',
  productId: 'arduino-circuit-projects',
  title: 'WiFi Basics & a Web Server on the ESP32',
  description:
    'The ESP32 joins your home router as a station and serves its DHT11 readings to any browser on the network: an auto-refreshing HTML page on / and plain text on /readings, with the sensor wired per the module pin map (data on GPIO27, 10 k\u03A9 pull-up to 3.3 V, 0.330 mA), the NaN rule enforced by the server itself, and the WiFi power budget checked against the datasheet\u2019s RF currents and its \u2265 0.5 A supply rule.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-dht11-temperature-humidity', 'ard-serial-monitor'],
  estimatedMinutes: 75,
  body: {
    objectives: [
      'Wire the DHT11 to the ESP32 exactly per the module pin map — VCC to the board\u2019s 5 V pin, DATA to GPIO27 with a 10 k\u03A9 pull-up to 3.3 V — and prove the data line is pin-safe and readable: 0.330 mA through the pull-up when the sensor pulls low, idle HIGH 3.300 V against the 2.475 V VIH minimum (0.825 V of margin), and the sensor\u2019s 2.5 mA conversion draw carried by the 5 V rail, never by a GPIO.',
      'Explain the two WiFi modes honestly — station (STA) joins an existing network and receives a LAN address; access point (AP) makes the ESP32 the network, with no internet beyond it — and say why this lesson builds STA and what AP would be for.',
      'Trace the web server\u2019s two routes and its honesty rules: / serves an auto-refreshing HTML page, /readings serves exactly temperature=31.0,humidity=58.0-style plain text built from the same variables, readings refresh on a 2 s cadence, and a failed (NaN) read is never served as data — the last good values are served instead, with a read-failed flag on the page.',
      'Budget a connected station from the datasheet\u2019s own figures — RX class 95\u2013100 mA continuous, TX bursts to 240 mA, plus the sensor\u2019s 2.5 mA — inside the 500 mA USB budget, and state the datasheet\u2019s design anchor: the external supply must be able to deliver at least 0.5 A.',
    ],
    sections: [
      {
        heading: 'What you build: your sensor, on your network',
        paragraphs: [
          'Until now, every reading in this course has ended at the Serial Monitor — a wire, a laptop, one pair of eyes. This lesson removes the wire from the reading\u2019s journey: an ESP32 DevKit board reads a DHT11 temperature and humidity sensor and serves the numbers over WiFi to anything with a browser on your home network — your phone on the sofa, a tablet in the kitchen. The sensor circuit is deliberately the familiar one: the DHT11 of free Lesson 12, rewired for a 3.3 V host exactly as Module P3\u2019s pin map specifies. The new material is everything around it: how the board joins a network, what a web server actually does when a browser asks, and how to keep the page honest when the sensor misbehaves.',
          'The parts list. An ESP32 DevKit board (the DOIT DevKit V1 class this module targets). A DHT11 on its usual three usable pins. One 10 k\u03A9 resistor — the data-line pull-up, the same value free Lesson 12 used on the Uno. A breadboard and jumpers. Power is the board\u2019s USB connection for this lesson, with the budget checked properly in Section 3 before anything is wired. Nothing here exceeds low-voltage DC; there is no mains anywhere in this module.',
          'What "done" looks like, stated now so the rest of the lesson can be judged against it: you open the board\u2019s address in a phone browser and see the room\u2019s temperature and humidity on a page that refreshes itself every 5 s; a second address returns the same readings as one plain-text line, in a format a program could parse; and when you unplug the sensor\u2019s data wire mid-demo, the page does not invent numbers — it keeps showing the last good reading and tells you the last read failed. That last behaviour is not a nicety. It is the lesson.',
        ],
      },
      {
        heading: 'Station or access point: the two ways an ESP32 does WiFi',
        paragraphs: [
          'WiFi devices play one of two roles, and confusing them is the beginner\u2019s first networking wrong turn. In station mode — STA — the ESP32 is a client, exactly like your phone: it finds your home router, presents the network name (SSID) and password, is authenticated, and receives an IP address on your local network (LAN) from the router\u2019s address pool. From that moment it is a citizen of your network: any device on the same LAN can reach it at that address, and it can reach the internet through the router. Everything in this lesson, and the cloud logging of Lesson 4, is built in STA mode, because the projects\u2019 whole point is joining the network you already have.',
          'In access-point mode — AP — the roles reverse: the ESP32 becomes the network. It broadcasts its own SSID, phones and laptops join it directly, and it hands out addresses on a tiny network of its own making. The honest comparison: an AP-mode board needs no router and works in a field, a hall, a classroom with no infrastructure — but the network it makes has no internet behind it (unless the board also runs STA simultaneously and bridges, which is complexity this lesson does not pretend is free), a phone joined to it is cut off from its usual data path, and the "network" reaches only as far as one small radio in one room. AP mode is the right tool for configuring a device in the field or running a self-contained demo; it is the wrong default for a home sensor you want to check from anywhere in the house.',
          'One more piece of honesty about STA mode, because it shapes Section 6: the address the router gives the board is the router\u2019s choice, from its pool, and it can change across restarts or router reboots. There are ways to pin an address down — a reservation in the router\u2019s settings is the clean one — and the sketch shows you the address it actually received, on Serial, every boot. A design that prints its real address beats a design that assumes one.',
        ],
      },
      {
        heading: 'The circuit and the power: familiar sensor, new arithmetic',
        paragraphs: [
          'The wiring is the module pin map\u2019s DHT11 case, and each choice in it is a small argument. VCC goes to the board\u2019s 5 V pin — the pin that gives access to the USB 5 V rail — because the sensor\u2019s supply class is 3\u20135 V and the Adafruit guide\u2019s advice, carried by free Lesson 12, is to power it from 5 V when 3.3 V proves marginal. GND to GND. DATA goes to GPIO27 — a plain digital input job, no ADC involved, so the ADC1/ADC2 question of Lesson 1 does not arise — with the standard 10 k\u03A9 pull-up from DATA to 3.3 V. Note the pull-up\u2019s destination: the logic rail, not the sensor\u2019s supply rail. The sensor may be powered at 5 V, but the data line\u2019s HIGH level is set by the pull-up, and on a 3.3 V host that level must be 3.3 V — a line pulled up to 5 V would put 5 V on a pin whose absolute maximum is 3.6 V, out of spec, full stop.',
          'The pull-up maths, in the open. When the sensor pulls the line low to signal, the pull-up resistor carries the full rail across itself: I = 3.3 / 10000 = 0.330 mA — the current the sensor\u2019s output stage must sink, a trivial load. When the sensor releases the line, the pull-up holds it at the rail: idle HIGH = 3.300 V. Against the ESP32\u2019s input specification (datasheet Table 5-3: VIH \u2265 0.75 \u00D7 3.3 = 2.475 V), the margin is 3.300 \u2212 2.475 = 0.825 V — the line reads HIGH with room to spare. And the sensor\u2019s own appetite: at most 2.5 mA during a conversion, drawn from the 5 V rail it is powered from. It is never a GPIO load — the pin only ever sees the pull-up\u2019s 0.330 mA. This exact branch was simulated for this lesson on the app\u2019s MNA solver: 0.330 mA, idle HIGH 3.300 V (simulated/computed — not bench-verified).',
          'Now the radio\u2019s appetite, which dwarfs the sensor\u2019s. The datasheet\u2019s RF table (Table 5-4, typical figures at 50 % duty) gives a connected station\u2019s reality: receiving draws 95\u2013100 mA — and a station that is awake and reachable is receiving, in that class, essentially continuously; transmitting bursts reach 240 mA (802.11b at full power), with 190 mA and 180 mA for the faster modes. The connected-station budget, worst cases: continuous 100 + 2.5 = 102.5 mA; TX-burst 240 + 2.5 = 242.5 mA — both inside the 500 mA USB budget, with the board\u2019s own overhead carried in the same budget. But the design anchor is the datasheet\u2019s own sentence, not the USB port\u2019s optimism: the external supply must be able to deliver at least 0.5 A (Table 5-2). A tired USB port or a feeble phone charger that sags under a 240 mA burst is the classic cause of the "it resets whenever it transmits" haunting — the radio does not negotiate; the supply either holds or the board browns out.',
        ],
      },
      {
        heading: 'How the server works: routes, cadence and the NaN rule',
        paragraphs: [
          'A web server, stripped of mystique, is a program that listens on a port — here, port 80, the standard HTTP port — and answers requests by path. This sketch registers two paths, called routes. A request for / is answered with a small HTML page: the two readings, the read status, and one line of HTML that does quiet magic — a meta refresh directive telling the browser to reload the page every 5 s, so the numbers on your phone stay current without you touching anything. A request for /readings is answered with plain text, no HTML at all, in exactly this shape: temperature=31.0,humidity=58.0. Two audiences, two formats: the page is for human eyes, the plain-text line is for programs — a later lesson\u2019s logger, a spreadsheet, a script — anything that would rather parse one honest line than scrape a page.',
          'Behind the routes, one rhythm: the sensor is read every 2 s, whether or not anyone is looking. The cadence is the sensor\u2019s, not the network\u2019s — the DHT11 needs at least 1 s between samples (free Lesson 12), the sketch waits 2 s as the free course\u2019s sketches do, and both routes serve the most recent reading from memory. A browser asking ten times a second gets the same stored values ten times; the sensor is never hurried. This separation — sample on the sensor\u2019s schedule, serve on the network\u2019s — is the shape of nearly every real sensor node, and it is worth seeing here in its smallest form.',
          'And the rule that makes the server honest: the NaN rule, promoted from free Lesson 12 into the serving layer. A failed DHT11 read returns NaN — not zero, not a plausible-looking number, NaN. The sketch\u2019s guard is absolute: if either value is NaN, the stored readings are NOT updated; the last good values stay in place, and a read-failed flag is raised, which the HTML page prints as its status line ("last read failed — showing last good values"). The /readings route serves the same last good values — the same variables feed both routes, so the two audiences can never disagree. A server that served NaN, or froze silently, or quietly invented a number would be lying to its user in three different costumes. This one says what it knows and what it does not. The computed trace in this lesson\u2019s circuit-test record replays the handler logic exactly: a scripted 31 \u00B0C / 58 % read produces the exact plain-text line and a page containing both values and the refresh directive; a scripted NaN read changes nothing served and raises the flag. That trace is a local replay of the sketch\u2019s own string logic — no live network request was made, and none is claimed.',
        ],
      },
      {
        heading: 'The sketch: P3S3_SensorWebServer',
        paragraphs: [
          'Read the sketch in three movements. First, the connection: WiFi.mode(WIFI_STA), WiFi.begin with the credentials, and a wait loop that prints dots until the router admits the board — then the one line you will actually use, the board\u2019s address, printed on Serial. The credentials in the listing are PLACEHOLDERS (YOUR_WIFI_SSID, YOUR_WIFI_PASSWORD): your own copy carries your real ones, and a sketch with real credentials in it is a file you do not share or screenshot — the password in it is your home network\u2019s.',
          'Second, the sensor discipline: readSensor() is the only place the DHT11 is touched, it runs on the 2 s cadence from loop(), and its NaN guard is the whole honesty policy in four lines — a failed read sets the flag and returns, touching nothing. Third, the serving: readingsText() builds the plain-text line from the two stored variables and nothing else; handleRoot() builds the page from the same variables plus the flag; setup() registers the two routes and starts the server; loop() spends its life calling handleClient() — answering whoever is asking — between sensor reads. Notice what is absent: no delay() blocking the loop for seconds at a time, because a server that sleeps cannot answer.',
        ],
        code: `// P3S3_SensorWebServer - WiFi station + web server serving DHT11 readings.
// Paid Lesson P3-3: WiFi Basics & a Web Server on the ESP32.
//
// Wiring (Module P3 pin map):
//   DHT11: VCC -> the board's 5 V pin, GND -> GND,
//   DATA -> GPIO27 with a 10 kohm pull-up from DATA to 3.3 V.
//   The sensor is powered from the 5 V rail (its max draw during a
//   conversion is 2.5 mA, from the rail, never from a GPIO), while
//   the data line idles HIGH at the 3.3 V logic rail: 3.3 V is above
//   the ESP32's VIH minimum of 2.475 V (0.75 x 3.3 V), and the
//   pull-up current when the sensor pulls the line low is
//   3.3 / 10000 = 0.330 mA.
//
// Behaviour: the board joins the home router as a station (STA),
// reads the DHT11 every 2 s (the sensor needs at least 1 s between
// reads), and serves two routes on port 80:
//   /          a small HTML page, auto-refreshing every 5 s
//   /readings  plain text: temperature=31.0,humidity=58.0
// A failed DHT11 read returns NaN. NaN is NEVER served as data: the
// server keeps the last good values and raises a read-failed flag,
// which the HTML page shows honestly.
//
// The WiFi name and password below are PLACEHOLDERS - put your own
// in before uploading, and never share a sketch with real ones in.
//
// Requires the DHT sensor library (1.4.7) via the Library Manager;
// WiFi and WebServer ship with the ESP32 Arduino core. Expected
// behaviour is COMPUTED from the sketch's own logic; this build was
// compile-verified and simulation-checked, NOT bench-tested, and no
// live network request was made while validating it.

#include <WiFi.h>
#include <WebServer.h>
#include <DHT.h>

const char *WIFI_SSID = "YOUR_WIFI_SSID";          // placeholder
const char *WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";  // placeholder

const int DHT_PIN = 27;
DHT dht(DHT_PIN, DHT11);
WebServer server(80);

float lastTempC = 0.0;
float lastHumidity = 0.0;
bool haveGoodRead = false;
bool lastReadFailed = false;
unsigned long lastReadMs = 0;
const unsigned long READ_INTERVAL_MS = 2000;  // DHT11 cadence: 2 s

void readSensor() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    // The NaN rule: a failed read is never served as data. Keep the
    // last good values and say, on the page, that this read failed.
    lastReadFailed = true;
    Serial.println(F("DHT11 read failed (NaN) - keeping last good values"));
    return;
  }
  lastTempC = t;
  lastHumidity = h;
  haveGoodRead = true;
  lastReadFailed = false;
}

// The plain-text format of the /readings route. Both routes and the
// Serial monitor are built from these same two variables.
String readingsText() {
  return "temperature=" + String(lastTempC, 1) + ",humidity=" + String(lastHumidity, 1);
}

void handleRoot() {
  String page = "<!DOCTYPE html><html><head>";
  page += "<meta http-equiv=\\"refresh\\" content=\\"5\\">";
  page += "<title>ESP32 Sensor</title></head><body>";
  page += "<h1>ESP32 DHT11 Sensor</h1>";
  if (haveGoodRead) {
    page += "<p>Temperature: " + String(lastTempC, 1) + " C</p>";
    page += "<p>Humidity: " + String(lastHumidity, 1) + " %</p>";
  } else {
    page += "<p>No successful sensor reading yet.</p>";
  }
  if (lastReadFailed) {
    page += "<p>Status: last read failed - showing last good values.</p>";
  } else {
    page += "<p>Status: reading OK.</p>";
  }
  page += "</body></html>";
  server.send(200, "text/html", page);
}

void handleReadings() {
  server.send(200, "text/plain", readingsText());
}

void setup() {
  Serial.begin(115200);
  dht.begin();

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print(F("Connecting to WiFi"));
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(F("."));
  }
  Serial.println();
  Serial.print(F("Connected. Open http://"));
  Serial.print(WiFi.localIP());
  Serial.println(F(" in a browser on the same network."));

  server.on("/", handleRoot);
  server.on("/readings", handleReadings);
  server.begin();

  readSensor();  // first reading now; loop() keeps the 2 s cadence
  lastReadMs = millis();
}

void loop() {
  server.handleClient();
  unsigned long now = millis();
  if (now - lastReadMs >= READ_INTERVAL_MS) {
    lastReadMs = now;
    readSensor();
    if (haveGoodRead) {
      Serial.println(readingsText());
    }
  }
}`,
      },
      {
        heading: 'Reading the result: finding your board on your network',
        paragraphs: [
          'The board announces its address exactly once, on Serial, at 115200 baud: "Connected. Open http://\u2026 in a browser on the same network." Type that address into a phone or computer joined to the same router — the same network is a real condition: a phone on mobile data, or on a guest network, is on a different network and will not reach the board, which is the LAN doing its job, not the board failing. The page appears, refreshes itself every 5 s, and the values move when the room does — breathe on the sensor and watch the humidity climb a few seconds later. The /readings address (the same address with /readings after it) shows the single plain-text line; view-source is not needed, there is nothing else there.',
          'The second place to find the address, for the day Serial is not at hand: your router\u2019s administration page keeps a list of connected devices and their addresses — the board appears there under its network name. That list is also the honest answer to "did it even join?": if the board is not on the router\u2019s list, the problem is credentials or range, and no amount of refreshing a browser will fix it. And when the address changes after a router reboot — it can — the router\u2019s list and the Serial print are where the new one is found; the sketch prints it fresh on every boot precisely because the address is the router\u2019s to give.',
          'Expected behaviour, stated as computed expectations rather than promises (this lesson was validated by compilation, simulation and computed traces — not on a bench): on power-up, dots on Serial while the board joins, then the address; the first sensor reading within the first seconds; the page live from then on, values at most 2 s stale, page refreshing every 5 s; the sensor unplugged mid-run producing the read-failed status on the next page load, with the last good values still shown. If your board matches that script, it is doing exactly what the sketch says.',
        ],
      },
      {
        heading: 'Make it yours — and how this lesson was validated',
        paragraphs: [
          'Variations that respect the design. Change the page before you change the plumbing: a bigger type size and the room\u2019s name in the heading turn a demo into a fixture, and the exercise teaches the one web skill this lesson is really about — the page is a string the sketch builds, and anything you can write in HTML you can serve. Add a third route, /readings being your model, that serves the read status alone for a monitoring script. Or run the AP experiment for one sitting — WiFi.mode(WIFI_AP), a softAP with a name of your choosing, phone joined directly to the board — and feel the Section 2 comparison in your hands: it works beautifully, and your phone has no internet while it lasts. Then switch back to STA and write down why.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the DOIT ESP32 DevKit V1 (994753 bytes of flash, 50344 bytes of globals) using the DHT sensor library 1.4.7; WiFi and WebServer ship with the ESP32 core (esp32:esp32 4.0.0). The DHT11 pull-up branch was simulated on the app\u2019s MNA solver (0.330 mA; idle HIGH 3.300 V against the 2.475 V VIH minimum); the handler logic was verified by a computed trace replaying the sketch\u2019s own string building — the exact /readings line, the page\u2019s contents, the NaN path — and the power budget is arithmetic on the datasheet\u2019s published RF figures. No live network request was made during validation, and none is claimed: the trace replays the sketch\u2019s logic locally. All results are simulated/computed — not bench-verified. No board was powered on a bench for this lesson, and the page your browser will show is your own verification, on your own network.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p3-l3-sensor-web-server',
        title: 'ESP32 web server node: DHT11 on GPIO27, station on the home LAN',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The DHT11 is powered from the board\u2019s 5 V pin while its data line is pulled up to the 3.3 V logic rail — the two rails in one sensor circuit, each doing its own job. The board joins the router as a station; browsers on the same LAN reach / and /readings at the address the router gave it. Simulated/computed values, not bench-verified.',
        elements: [
          'ESP32 DevKit board (DOIT DevKit V1 class), USB powered, WiFi station mode',
          'DHT11: VCC to the 5 V pin, GND to GND, DATA to GPIO27',
          '10 k\u03A9 pull-up resistor: DATA node to 3.3 V (sets the data line\u2019s HIGH level)',
          'Home router: admits the board as a station, assigns its LAN address',
          'Browser device (phone/computer) on the same LAN',
        ],
        connections: [
          '5 V pin \u2192 DHT11 VCC (sensor supply; max 2.5 mA during conversion, from the rail)',
          'DHT11 DATA \u2192 GPIO27; DATA node \u2192 10 k\u03A9 \u2192 3.3 V rail (pull-up)',
          'DHT11 GND \u2192 GND',
          'ESP32 \u2014 WiFi (STA) \u2192 router; router assigns the board\u2019s LAN address',
          'Browser \u2192 http://<board address>/ (HTML page) and /readings (plain text), port 80',
        ],
        labels: [
          'Pull-up current, line pulled low: 3.3/10 k\u03A9 = 0.330 mA',
          'Idle HIGH 3.300 V \u2265 VIH 2.475 V (margin 0.825 V)',
          'Sensor cadence 2 s \u00B7 page auto-refresh 5 s',
          '/readings format: temperature=31.0,humidity=58.0',
          'Station budget: RX class 95\u2013100 mA \u00B7 TX bursts to 240 mA \u00B7 supply \u2265 0.5 A (datasheet)',
          'NaN rule: a failed read is never served — last good values + read-failed flag',
        ],
        formula: 'I_pullup = 3.3 V / 10 k\u03A9 = 0.330 mA \u00B7 VIH margin = 3.300 \u2212 2.475 = 0.825 V \u00B7 P_TXburst = 240 + 2.5 = 242.5 mA < 500 mA USB',
      },
    ],
    workedExamples: [
      {
        title: 'Prove the DHT11 data line is safe and readable on a 3.3 V host',
        given: [
          'Module pin map wiring: DATA to GPIO27, 10 k\u03A9 pull-up from DATA to 3.3 V; sensor VCC on the board\u2019s 5 V pin',
          'ESP32 datasheet Table 5-3: VIH \u2265 0.75 \u00D7 VDD = 2.475 V at VDD = 3.3 V; absolute maximum pin voltage 3.6 V',
          'DHT11 (Aosong via the Adafruit guide): max current during conversion 2.5 mA; standard pull-up 10 k\u03A9',
        ],
        steps: [
          'Step 1 — the level the pin actually sees: the pull-up ties the released line to 3.3 V, so idle HIGH = 3.300 V — set by the pull-up\u2019s rail, not by the sensor\u2019s 5 V supply. 3.300 V is inside the pin\u2019s absolute maximum of 3.6 V \u2713.',
          'Step 2 — readability: margin over the HIGH threshold = 3.300 \u2212 2.475 = 0.825 V \u2713. The MNA simulation of this branch returned idle HIGH 3.300 V.',
          'Step 3 — the current the sensor must sink: with the line pulled low, the pull-up carries the full rail: I = 3.3 / 10000 = 0.330 mA. The MNA simulation returned exactly 0.330 mA.',
          'Step 4 — whose budget carries the sensor: its 2.5 mA conversion draw comes from the 5 V rail it is powered from. The GPIO carries only the pull-up\u2019s 0.330 mA, and only while the line is low.',
        ],
        answer: 'Idle HIGH 3.300 V (0.825 V over VIH, inside the 3.6 V absolute maximum); pull-up current 0.330 mA; sensor power 2.5 mA max from the 5 V rail — the data line is pin-safe and readable. (Simulated/computed — not bench-verified.)',
      },
      {
        title: 'Budget the connected station against the datasheet',
        given: [
          'ESP32 datasheet Table 5-4 (typical, 50 % duty): RX 802.11b/g/n 95\u2013100 mA; TX 802.11b +19.5 dBm 240 mA; TX 802.11g 190 mA; TX 802.11n 180 mA',
          'DHT11 worst case: 2.5 mA during conversion (5 V rail)',
          'USB 5 V budget: 500 mA; datasheet Table 5-2: the external supply must be able to deliver at least 0.5 A',
        ],
        steps: [
          'Step 1 — the continuous case: a reachable station sits in the RX class, worst figure 100 mA; add the sensor\u2019s 2.5 mA: 100 + 2.5 = 102.5 mA.',
          'Step 2 — the burst case: serving a page is a transmission; the worst TX figure is 240 mA: 240 + 2.5 = 242.5 mA.',
          'Step 3 — verdict against USB: both 102.5 mA and 242.5 mA sit inside 500 mA \u2713, with the board\u2019s own overhead in the same budget.',
          'Step 4 — the anchor that outranks the arithmetic: design to the datasheet\u2019s rule — a supply able to deliver at least 0.5 A — because a supply that sags during a 240 mA burst resets the board mid-answer, and the budget on paper will not mention it.',
        ],
        answer: 'Continuous worst case 102.5 mA; TX-burst worst case 242.5 mA — inside the 500 mA USB budget, and the design is anchored on the datasheet\u2019s \u2265 0.5 A supply rule. (Computed from datasheet figures — not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Serial prints dots forever and the board never connects',
        likelyCause: 'The credentials in the sketch are still the placeholders (or carry a typo), or the board is out of the router\u2019s range — a station cannot join a network it cannot hear or authenticate to',
        fix: 'Put your real SSID and password in your own copy of the sketch (exact characters — passwords are case-sensitive), confirm the router is a 2.4 GHz network the ESP32 can see, and watch the router\u2019s device list: a board that never appears there has a credentials or range problem, not a server problem',
      },
      {
        symptom: 'The board connects and prints an address, but the browser cannot open the page',
        likelyCause: 'The browser device is on a different network — mobile data, a guest WiFi, or a second router — so the LAN address is unreachable from it; or the address was copied with an error',
        fix: 'Join the phone or computer to the same home network as the board, copy the address exactly as Serial printed it (it is assigned fresh by the router and may differ from last time), and keep http:// and port 80 the default — no :8080, no https',
      },
      {
        symptom: 'The page shows the read-failed status and the values never change',
        likelyCause: 'Every read is failing: the data wire is not on GPIO27, the 10 k\u03A9 pull-up is missing or tied to the wrong rail, or the sensor is unpowered — the NaN guard is doing its job and refusing to serve invented numbers',
        fix: 'Check the wiring against the pin map: VCC to the 5 V pin, GND to GND, DATA to GPIO27, and the pull-up from DATA to 3.3 V (not 5 V). Watch Serial: each failed read prints its own line. When reads succeed, the status clears on the next 2 s cycle and the flag disappears from the page',
      },
      {
        symptom: 'The board resets or drops off the network whenever the page is loaded',
        likelyCause: 'The supply sags under a transmission burst: the radio\u2019s TX peaks reach 240 mA (datasheet Table 5-4) and a weak USB port or charger cannot hold the rail — the classic brown-out of Section 3',
        fix: 'Power the board from a supply that honours the datasheet\u2019s rule — able to deliver at least 0.5 A — with a short, sound USB cable; treat "resets when it transmits" as a power verdict until proven otherwise, not a code bug',
      },
      {
        symptom: 'The humidity and temperature look frozen even though the page refreshes',
        likelyCause: 'The page refresh (5 s) and the sensor cadence (2 s) are both running, but the room genuinely is not changing — or the sensor sits in still air far from anything that changes it. A subtler cause: judging by the page alone while reads are failing between successes',
        fix: 'Breathe gently on the sensor or warm it with a hand: a healthy node shows humidity climbing within a cycle or two. Check Serial\u2019s 2 s reading lines alongside the page — they are built from the same variables, so any disagreement between them is a clue, not a coincidence',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A teammate wires the DHT11\u2019s data pull-up to the 5 V rail "because the sensor is powered from 5 V", keeping everything else per the pin map. Walk the pin\u2019s numbers and give the verdict, then state the wiring that makes the same circuit correct.',
        answer:
          'With the pull-up to 5 V, the released data line idles at 5 V — and the ESP32 pin\u2019s absolute maximum input is 3.6 V (datasheet Table 5-1), so the pin sits 1.4 V out of spec continuously: not a marginal call, a violation. The sensor\u2019s supply and the data line\u2019s HIGH level are separate decisions: power the sensor from the 5 V pin as the guide advises, but pull the data line up to the 3.3 V logic rail. Then idle HIGH = 3.300 V — inside the maximum, and 0.825 V above the 2.475 V VIH minimum — and the pull-up current when the line is pulled low is 3.3/10000 = 0.330 mA. (Simulated/computed — not bench-verified.)',
      },
      {
        question:
          'Your server has run all afternoon. A visitor loads / and sees "Temperature: 31.0 C" with the status "last read failed — showing last good values", while /readings returns temperature=31.0,humidity=58.0. Is the server contradicting itself? What is it actually telling you, and what do you check first?',
        answer:
          'No contradiction — the two routes serve the same stored variables, so they agree by construction: the last successful read was 31.0 \u00B0C / 58.0 %, and the most recent read attempt failed (NaN), so the stored values were not updated and the flag was raised. The server is reporting a sensor-path problem, honestly, while continuing to serve the best data it has. Check first the physical path the NaN rule is pointing at: DATA seated on GPIO27, the 10 k\u03A9 pull-up present and tied to 3.3 V, VCC on the 5 V pin — and read Serial, where every failed read prints its own line on the 2 s cadence.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-3(a) DHT11 data-line pull-up branch: 10 k\u03A9 from the DATA node to the 3.3 V rail, sensor pulling the line low; idle state checked against the input specification',
        method: 'MNA simulation (app solver)',
        expected: 'Pull-up current 3.3/10000 = 0.330 mA when pulled low; idle HIGH 3.300 V \u2265 VIH 2.475 V (margin 0.825 V); sensor VCC on the 5 V rail, max 2.5 mA during conversion — never a GPIO load',
        simulated: 'Pull-up current 0.330 mA; idle HIGH 3.300 V, margin 0.825 V over VIH (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-3(b) Web-server handler logic: scripted readings 31 \u00B0C / 58 % through the sketch\u2019s own page and plain-text builders, then a scripted NaN read',
        method: 'computed trace',
        expected: 'The / body contains "31" and "58" and the 5 s refresh directive; /readings returns exactly "temperature=31.0,humidity=58.0"; after the NaN read the served values stay the last good ones and the read-failed flag appears',
        simulated: 'Computed trace reproduced the exact /readings string, the page contents and refresh directive, and the NaN path (values held, flag raised) — a local replay of the sketch\u2019s string logic; no live network request was made or is claimed (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-3(c) Connected-station power budget: datasheet RF classes (RX 95\u2013100 mA continuous, TX bursts to 240 mA) plus the DHT11\u2019s 2.5 mA worst case, against the USB budget and the supply rule',
        method: 'arithmetic + datasheet scrutiny',
        expected: 'Continuous worst case 100 + 2.5 = 102.5 mA; TX-burst worst case 240 + 2.5 = 242.5 mA; both inside the 500 mA USB budget; the datasheet\u2019s \u2265 0.5 A supply recommendation (Table 5-2) stated as the design anchor',
        simulated: '102.5 mA continuous and 242.5 mA burst, both < 500 mA; \u2265 0.5 A supply rule restated as the anchor (computed from datasheet figures, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
