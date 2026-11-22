import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-4 — Sensor to Cloud: logging DHT11 data.
// Lesson 3's sensor node stops waiting to be asked and starts
// reporting: every 20 s it sends its last good DHT11 reading to a
// ThingSpeak channel over HTTP, and reads the verdict in the
// response's entry_id (> 0 accepted, 0 rejected — MathWorks
// ThingSpeak documentation). The lesson's rate-limit teaching uses
// ONLY the verified free-tier volume (< 3,000,000 messages/year,
// \u2248 8,200/day, from thingspeak.com/prices as fetched for this
// phase): the often-quoted minimum-interval figure could not be
// re-verified from a primary page and is NOT printed as fact
// anywhere in this lesson — the 20 s cadence is justified by the
// volume arithmetic alone. MQTT is compared honestly and built for
// real in Lesson 5; this sketch contains no MQTT.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. No live cloud request was made or is
// claimed anywhere in this lesson's validation. Sketch
// P3S4_CloudLogger is compile-verified with arduino-cli
// (esp32:esp32:esp32doit-devkit-v1) and embedded byte-identically.

export const P3_LESSON_4: PaidLesson = {
  id: 'p3-sensor-to-cloud',
  productId: 'arduino-circuit-projects',
  title: 'Sensor to Cloud: logging DHT11 data to ThingSpeak',
  description:
    'Lesson 3\u2019s ESP32 sensor node learns to report on its own: every 20 s it sends its last good DHT11 reading to a ThingSpeak channel over HTTP and reads the verdict in the returned entry_id — with the cadence justified by the verified free-tier volume (20 s \u2192 4,320/day \u2248 1.58M/year, about 53 % of the allowance; 5 s \u2192 about 6.3M/year, over it), NaN readings skipped rather than logged, rejections counted with a back-off, and HTTP compared honestly with the MQTT that Lesson 5 builds.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-dht11-temperature-humidity', 'ard-serial-monitor'],
  estimatedMinutes: 75,
  body: {
    objectives: [
      'Compare HTTP and MQTT as protocol properties, without invented benchmarks: request/response against publish/subscribe, a new connection per update against one held open, a logging service that stores values and draws the chart against a broker that stores nothing — and name which shape suits a lone sensor reporting to a chart, and which suits commands and many-device chatter (built for real in Lesson 5).',
      'Form the ThingSpeak update request exactly: the update endpoint with the write key and field1 = temperature, field2 = humidity, and read the response\u2019s entry_id as the verdict — greater than 0 accepted, 0 rejected (documented behaviour).',
      'Do the rate-limit arithmetic from the verified free-tier volume alone — under 3,000,000 messages/year (\u2248 8,200/day): derive the 20 s cadence (4,320/day, 1,576,800/year, \u2248 53 % of the allowance), and show why a 5 s cadence (17,280/day, 6,307,200/year) is both over the allowance and pointless for a sensor that needs \u2265 1 s between its own samples of a slowly changing room.',
      'State the logger\u2019s failure honesty precisely: NaN readings are skipped, never logged; a 0 response is counted and the interval doubles once as a back-off; a WiFi dropout loses the samples in it, because the logger keeps no backlog — and the write key is treated as a credential throughout (placeholder in the listing, never in a screenshot).',
    ],
    sections: [
      {
        heading: 'What you build: the sensor that reports itself',
        paragraphs: [
          'Lesson 3\u2019s node answered questions; this one volunteers. The hardware does not change at all — the same ESP32, the same DHT11 on GPIO27 wired per the module pin map, a circuit re-verified for this lesson rather than merely cited (its record is in the circuit tests below). What changes is the direction of travel: every 20 s, if its last reading is good, the board sends that reading up to a ThingSpeak channel — a free cloud logging service from MathWorks — where it becomes a point on a chart you can open from anywhere, long after the board has taken its next hundred readings. The Serial Monitor keeps its local 2 s display from free Lesson 10\u2019s habit, so the node can be watched with or without the cloud.',
          'What you need beyond Lesson 3: a free ThingSpeak account and one channel on it, with two fields enabled. Creating the account and channel is done in your own browser, on ThingSpeak\u2019s site, under your own name — the lesson needs exactly one thing from that channel: its write API key, which Section 3 treats the way it deserves, as a credential. The free tier is for non-commercial, small projects, and its verified allowance — under 3,000,000 messages a year — is the budget Section 4 does arithmetic against.',
          'What "done" looks like: a chart on your channel page that grows a point every 20 s or so while the board runs; a Serial log that shows each local reading and, at each send, the entry ID the service returned; and — just as important — the discipline visible in the gaps: unplug the sensor and the chart stops growing rather than filling with nonsense, because this logger would rather say nothing than log a lie.',
        ],
      },
      {
        heading: 'HTTP versus MQTT, honestly',
        paragraphs: [
          'Two protocols can carry a sensor reading off a board, and this module teaches both — HTTP here, MQTT for real in Lesson 5 — so the comparison deserves care rather than slogans. Every row of it is a property of how the protocols work, not a measured benchmark; no speed or overhead numbers are claimed, because none were measured and none are needed to choose well. First, the shape of the conversation. HTTP is request/response: the board (client) opens a connection, asks for one thing — here, "record this update" — receives one answer, and the exchange ends. MQTT is publish/subscribe: the board opens one connection to a broker and holds it open; it publishes messages to named topics whenever it likes, and subscribes to topics it wants to hear, and the broker passes messages between the connected parties.',
          'Second, what remembers. ThingSpeak over HTTP is a service with a memory: each accepted update is stored against your channel, timestamped, and drawn as a chart — the storage and the presentation are the product. A bare MQTT broker stores nothing: it delivers each message to whoever is subscribed at that moment, and a subscriber who was offline has simply missed it (unless the publisher marked the message retained, a specific feature Lesson 5 explains). If the job is "keep a history of my room and show it to me", a logging service is the tool; a broker alone cannot do that job at all. Third, the connection\u2019s cost in shape, stated in words: HTTP pays a fresh connection for every update — simple, stateless, and perfectly matched to a node that wakes, reports and rests; MQTT pays one connection, held open with small keep-alive traffic, and in return gets messages pushed to it the instant they are published — the shape you want when the board must react to commands, not just file reports.',
          'So the honest verdict is not "one is better"; it is that they are shaped for different jobs, and this module uses each where its shape fits. A lone sensor filing a reading every 20 s to a service that stores and charts it: HTTP, one request per report, nothing held open, nothing to reconnect — this lesson. A board that must be told "turn on" from a phone on another continent, and answer: MQTT, one held connection, commands pushed down it — Lesson 5. Anyone who tells you one protocol wins outright is selling something; an engineer asks what the conversation looks like, what must remember, and what must react.',
        ],
      },
      {
        heading: 'The cloud log design: fields, entry IDs and the key',
        paragraphs: [
          'The update itself is one HTTP GET to the endpoint the MathWorks documentation specifies: https://api.thingspeak.com/update.json?api_key=<write key>&field1=\u2026&field2=\u2026 — the request carries its whole meaning in that one line, which is HTTP\u2019s statelessness made visible. This lesson fixes the field mapping once and keeps it everywhere: field1 = temperature, field2 = humidity. The channel\u2019s two charts are labelled to match, and the sketch builds the request from its two stored variables and nothing else — for a scripted 31 \u00B0C / 58 % reading, the exact string the sketch forms is https://api.thingspeak.com/update.json?api_key=YOUR_WRITE_API_KEY&field1=31.0&field2=58.0, with the placeholder standing where your key stands in your copy. That exact string is verified, character for character, by the computed trace in this lesson\u2019s circuit-test record — formed locally, no live request made.',
          'The response is the design\u2019s second half, and it is unusually honest for a free service: the reply carries the new entry_id — the row number your update just became in the channel\u2019s log. An entry_id greater than 0 means accepted and stored; that growing number is also a free health check, since a stuck or repeating ID would tell its own story. And a failed or rejected update returns 0 — documented behaviour, and the sketch is built around it: 0 is not an error to crash on but a verdict to count, report on Serial, and back away from (Section 6 gives the logger\u2019s exact response). A logging design that never reads its own verdicts is a design that can fail silently for a week; this one reads every one.',
          'The write key is a credential, and the lesson treats it as one. It identifies your channel for writing: anyone holding it can write to your channel — fill your charts with their numbers, spend your message allowance. So: in the published sketch it is a placeholder (YOUR_WRITE_API_KEY), and your real key lives only in your own copy of the sketch, on your own machine. It never appears in a screenshot, a shared file, a repository or a message — the same discipline as the WiFi password in Lesson 3, for the same reason. The read side is different by design (a channel you mark public can be viewed without the write key), but the power to write is the power to forge your data, and it is guarded accordingly.',
        ],
      },
      {
        heading: 'Rate limits as arithmetic: why 20 seconds',
        paragraphs: [
          'Every free cloud tier is a budget, and budgets are arithmetic, not vibes. The verified figure for ThingSpeak\u2019s free tier (MathWorks\u2019 published pricing, fetched for this module) is a volume: under 3,000,000 messages per year, which is about 8,200 per day. One message is one update. So the whole design question — how often may this node report? — is one division per candidate cadence: messages per day = 86400 / interval in seconds, and per year = per day \u00D7 365. Worked in the open: at 60 s, 1440/day and 525,600/year (17.52 % of the allowance). At 20 s, 4320/day and 1,576,800/year — about 1.58 million, 52.56 % of the allowance. At 15 s, 5760/day and 2,102,400/year (70.08 %). At 5 s, 17,280/day and 6,307,200/year — about 6.3 million, 210 % of the allowance: over, by more than double.',
          'The 20 s cadence is chosen from that table, and the reasoning has two independent halves. The budget half: 20 s spends about half the free allowance, leaving the other half for the household\u2019s future second node, for retries, for life — a design that spends 100 % of a free budget on day one is a design with a built-in expiry date. The physics half: faster reporting buys nothing anyway. The DHT11 itself needs at least 1 s between samples, and a room\u2019s temperature and humidity change over minutes, not seconds — a 5 s log of a room is the same number copied twelve times, at twelve times the cost. A note on a number you will meet elsewhere: a minimum update interval is often quoted for this service, but it could not be re-verified from a fetched primary page for this module, so this lesson does not print it as fact. It does not need to: the volume arithmetic above already forbids fast cadences, and the sketch\u2019s documented response to a 0 — count it and back off — covers the service\u2019s own enforcement, whatever its exact shape.',
          'One more consequence of the arithmetic, worth seeing before it surprises you: the allowance is per account, shared by everything you log. This lesson\u2019s node at 20 s (about 1.58M/year) plus a second node at 20 s would be about 3.15M/year — quietly over a budget neither node breaks alone. Rate limits are a system property, and the table in this section is the tool for keeping the whole household of nodes inside it.',
        ],
      },
      {
        heading: 'The sketch: P3S4_CloudLogger',
        paragraphs: [
          'Two clocks run in loop(), and keeping them separate is the sketch\u2019s whole structure. The fast clock is the sensor\u2019s: every 2 s, readSensor() refreshes the local reading and the Serial display, with the same NaN discipline as Lesson 3 — a failed read marks the sample invalid and says so. The slow clock is the cloud\u2019s: when the send interval expires, the sketch asks one question — was the last read valid? If yes, sendUpdate() builds the request with buildUpdateUrl() (the exact string Section 3 derived), sends it, and reads the verdict with parseEntryId(): an ID above 0 is printed as accepted and restores the 20 s interval; 0 is counted as a rejection and doubles the interval once, to 40 s, until an update is accepted again. If the last read was invalid, the send slot passes with a Serial note and nothing is logged — the skip is the feature.',
          'Read parseEntryId() closely, because it embodies the lesson\u2019s care: the update.json response is a JSON object, and the function finds "entry_id" in it and reads the integer that follows — no library, no assumptions about the rest of the object. A response with no entry_id at all returns \u22121 and is reported as not accepted, distinct from a true rejection. And note what is absent, deliberately: no MQTT, no broker, no subscriptions — Lesson 5 builds those for real, and this sketch\u2019s honesty includes not half-building them here. The placeholders rule holds throughout: YOUR_WIFI_SSID, YOUR_WIFI_PASSWORD, YOUR_WRITE_API_KEY — your real values live only in your own copy.',
        ],
        code: `// P3S4_CloudLogger - DHT11 readings logged to ThingSpeak over HTTP.
// Paid Lesson P3-4: Sensor to Cloud - logging DHT11 data.
//
// Wiring (Module P3 pin map, unchanged from Lesson P3-3):
//   DHT11: VCC -> the board's 5 V pin, GND -> GND,
//   DATA -> GPIO27 with a 10 kohm pull-up from DATA to 3.3 V.
//
// Behaviour: the board joins the home router as a station (STA) and
// reads the DHT11 every 2 s for the local Serial display. Every
// 20 s, IF the last read was valid, it sends one HTTP GET to the
// ThingSpeak update endpoint (MathWorks ThingSpeak documentation):
//   https://api.thingspeak.com/update.json?api_key=<write key>
//     &field1=<temperature>&field2=<humidity>
// The response carries the new entry_id: greater than 0 means the
// update was accepted; 0 means it was REJECTED. On a rejection the
// logger counts it and backs off - the send interval doubles once,
// from 20 s to 40 s, until an update is accepted again.
// A NaN reading is skipped, never logged: bad data in a cloud log
// is worse than a gap, because a gap is honest.
//
// Why 20 s? The verified free allowance is under 3,000,000 messages
// a year (about 8,200 a day). At 20 s: 4,320 a day, about 1.58
// million a year - about 53 percent of the allowance. At 5 s it
// would be about 6.3 million a year: over the allowance, for a
// room sensor that changes slowly anyway.
//
// The WiFi credentials and the ThingSpeak write key below are
// PLACEHOLDERS. The write key is a credential: it lives in your own
// copy of this sketch, never in a screenshot or a shared file.
//
// Requires the DHT sensor library (1.4.7) via the Library Manager;
// WiFi and HTTPClient ship with the ESP32 Arduino core. There is
// no MQTT in this sketch - Lesson P3-5 builds MQTT for real.
// Expected behaviour is COMPUTED from the sketch's own logic; this
// build was compile-verified and simulation-checked, NOT
// bench-tested, and no live cloud request was made while
// validating it.

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

const char *WIFI_SSID = "YOUR_WIFI_SSID";          // placeholder
const char *WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";  // placeholder
const char *WRITE_API_KEY = "YOUR_WRITE_API_KEY";  // placeholder

const int DHT_PIN = 27;
DHT dht(DHT_PIN, DHT11);

float lastTempC = 0.0;
float lastHumidity = 0.0;
bool lastReadValid = false;
unsigned long lastReadMs = 0;
unsigned long lastSendMs = 0;
unsigned long sendIntervalMs = 20000;  // doubles once after a rejection
unsigned long rejectedCount = 0;
const unsigned long READ_INTERVAL_MS = 2000;   // DHT11 cadence: 2 s
const unsigned long BASE_SEND_MS = 20000;      // the designed cadence

// The exact request string for one update, built from the last good
// readings. field1 = temperature, field2 = humidity.
String buildUpdateUrl() {
  String url = "https://api.thingspeak.com/update.json?api_key=";
  url += WRITE_API_KEY;
  url += "&field1=" + String(lastTempC, 1);
  url += "&field2=" + String(lastHumidity, 1);
  return url;
}

// The update.json response is a JSON object carrying "entry_id".
// Extract it: greater than 0 = accepted, 0 = rejected.
long parseEntryId(const String &body) {
  int keyAt = body.indexOf("\\"entry_id\\":");
  if (keyAt < 0) {
    return -1;  // no entry_id in the response at all
  }
  return body.substring(keyAt + 11).toInt();
}

void readSensor() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t) || isnan(h)) {
    lastReadValid = false;
    Serial.println(F("DHT11 read failed (NaN) - this sample will be skipped, never logged"));
    return;
  }
  lastTempC = t;
  lastHumidity = h;
  lastReadValid = true;
  Serial.print(F("Local reading: temperature="));
  Serial.print(lastTempC, 1);
  Serial.print(F(" C, humidity="));
  Serial.print(lastHumidity, 1);
  Serial.println(F(" %"));
}

void sendUpdate() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println(F("WiFi is down - this sample is lost (the logger keeps no backlog)"));
    return;
  }
  HTTPClient http;
  http.begin(buildUpdateUrl());
  int httpCode = http.GET();
  if (httpCode == 200) {
    long entryId = parseEntryId(http.getString());
    if (entryId > 0) {
      Serial.print(F("Update accepted, entry_id "));
      Serial.println(entryId);
      sendIntervalMs = BASE_SEND_MS;  // accepted: back to 20 s
    } else if (entryId == 0) {
      rejectedCount++;
      sendIntervalMs = BASE_SEND_MS * 2;  // rejected: back off once
      Serial.print(F("Update REJECTED (entry_id 0), rejection number "));
      Serial.print(rejectedCount);
      Serial.println(F(" - backing off to a 40 s interval"));
    } else {
      Serial.println(F("Response carried no entry_id - counted as not accepted"));
    }
  } else {
    Serial.print(F("HTTP request failed, code "));
    Serial.println(httpCode);
  }
  http.end();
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
  Serial.print(F("Connected, IP "));
  Serial.println(WiFi.localIP());

  readSensor();  // first reading now; loop() keeps the 2 s cadence
  lastReadMs = millis();
  lastSendMs = millis();
}

void loop() {
  unsigned long now = millis();
  if (now - lastReadMs >= READ_INTERVAL_MS) {
    lastReadMs = now;
    readSensor();
  }
  if (now - lastSendMs >= sendIntervalMs) {
    lastSendMs = now;
    if (lastReadValid) {
      sendUpdate();
    } else {
      Serial.println(F("Send slot reached but the last read was invalid - skipping this update"));
    }
  }
}`,
      },
      {
        heading: 'Failure honesty: what this logger refuses to hide',
        paragraphs: [
          'A logger\u2019s worth is measured on its bad days, so this section enumerates them. Bad reading: the DHT11 fails a read and returns NaN — the sample is marked invalid, the send slot skips it, Serial says why. The chart gains a gap, and a gap is the truth: the alternative — logging the NaN, or repeating the previous value as if fresh — would put false data in a record whose entire purpose is to be believed later. Bad verdict: the service answers 0 — the update was rejected. The logger counts rejections where you can see them, prints the count, and backs off by doubling its interval once (20 s to 40 s) until an update is accepted again: if the service is pushing back, the polite and budget-wise response is to ask less often, not to hammer.',
          'Bad network: WiFi drops — routers reboot, signals fade. During the outage the send attempts find no connection, are reported on Serial, and those samples are simply lost: this logger keeps no backlog, stores nothing up, and sends nothing late with a forged sense of "now". When the connection returns, logging resumes from the current reading. That is a real limitation and the lesson states it rather than papering over it: a design that must not lose samples needs local storage and timestamped catch-up — a fine next project, and a different one. What this design guarantees is narrower and kept completely: everything in the chart was a real, valid reading, accepted by the service, in the order it was taken.',
          'And the quiet failure that is not the board\u2019s at all: the allowance. If the household\u2019s nodes together outspend the free volume of Section 4, updates will be refused at the service\u2019s end and this logger will show it the only way it can — rejections counted, intervals doubled. The fix is arithmetic, not code heroics: lengthen a cadence, using the same table, until the household is back inside its budget.',
        ],
      },
      {
        heading: 'How this lesson was validated',
        paragraphs: [
          'The honesty passage every paid lesson carries. The sketch was compile-verified with arduino-cli for the DOIT ESP32 DevKit V1 (1092729 bytes of flash, 51504 bytes of globals) using the DHT sensor library 1.4.7; WiFi and HTTPClient ship with the ESP32 core (esp32:esp32 4.0.0). The DHT11 circuit was re-simulated for this lesson on the app\u2019s MNA solver in this lesson\u2019s wiring — pull-up current 0.330 mA, idle HIGH 3.300 V against the 2.475 V VIH minimum — re-verified, not merely cited from Lesson 3. The request formation was verified by a computed trace: the exact update string for 31 \u00B0C / 58 % with the placeholder key, its MQTT twin formed from the same readings for Section 2\u2019s comparison, and the response handling traced for entry_id 18 (accepted) and entry_id 0 (rejected, counted, backed off). The cadence table is arithmetic on the verified free-tier volume. No live cloud request was made during validation, and none is claimed — no account was used, no channel was written to; the traces replay the sketch\u2019s own string and parsing logic locally, and the first real update your board sends is yours. All results are simulated/computed — not bench-verified.',
          'Make it yours, briefly, within the design\u2019s honesty: lengthen the cadence to 60 s for a node you will leave running for a year (525,600 messages — 17.52 % of the allowance — and a chart that still tells the room\u2019s whole story); add field3 for a second quantity only when you have a second sensor whose readings deserve the same NaN discipline; or graph your rejection counter for a week and learn your router\u2019s habits from it. What not to do: shorten the cadence below what the arithmetic of Section 4 supports, or "fix" a gap in the chart by filling it — the gaps are data too.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p3-l4-sensor-to-cloud',
        title: 'Sensor to cloud: DHT11 node logging to a ThingSpeak channel over HTTP',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). The circuit is Lesson 3\u2019s, unchanged and re-verified; what is new is the slow clock — every 20 s a valid reading becomes one HTTP GET to the update endpoint, and the response\u2019s entry_id is the verdict the logger acts on. Simulated/computed values, not bench-verified.',
        elements: [
          'ESP32 DevKit board, WiFi station mode (same node as Lesson P3-3)',
          'DHT11: VCC to the 5 V pin, GND to GND, DATA to GPIO27, 10 k\u03A9 pull-up DATA to 3.3 V',
          'Home router and internet path to api.thingspeak.com',
          'ThingSpeak channel: field1 = temperature, field2 = humidity; write key held as a credential',
          'Serial Monitor: local 2 s readings + every send\u2019s entry_id verdict',
        ],
        connections: [
          'DHT11 circuit exactly per the module pin map (re-verified for this lesson: pull-up 0.330 mA, idle HIGH 3.300 V)',
          'Sensor read every 2 s \u2192 stored last-good reading (NaN marks the sample invalid)',
          'Every 20 s, if the last read is valid: HTTP GET update.json?api_key=<write key>&field1=<temp>&field2=<hum>',
          'Response entry_id \u2192 Serial: > 0 accepted (interval stays 20 s); 0 rejected (count it, interval doubles once to 40 s)',
          'Invalid read at a send slot \u2192 update skipped, Serial note, nothing logged',
        ],
        labels: [
          'Exact request (31 \u00B0C / 58 %): update.json?api_key=YOUR_WRITE_API_KEY&field1=31.0&field2=58.0',
          'Cadence table: 60 s \u2192 525,600/yr \u00B7 20 s \u2192 1,576,800/yr (\u2248 53 %) \u00B7 15 s \u2192 2,102,400/yr \u00B7 5 s \u2192 6,307,200/yr (over)',
          'Free allowance: < 3,000,000 messages/year (\u2248 8,200/day)',
          'entry_id > 0 accepted \u00B7 entry_id 0 = rejected (documented)',
          'Write key: placeholder in print, credential in life — never in a screenshot',
          'WiFi dropouts lose samples: the logger keeps no backlog, and says so',
        ],
        formula: 'msgs/day = 86400 / interval \u00B7 20 s: 4320/day \u00D7 365 = 1,576,800/yr \u2248 52.56 % of 3,000,000 \u00B7 5 s: 17,280/day = 6,307,200/yr (over)',
      },
    ],
    workedExamples: [
      {
        title: 'Choose the cadence from the allowance, in the open',
        given: [
          'Verified free-tier volume (MathWorks pricing, fetched for this module): under 3,000,000 messages/year \u2248 8,200/day; one update = one message',
          'Messages/day = 86400 / interval (s); messages/year = messages/day \u00D7 365',
          'The DHT11 needs \u2265 1 s between its own samples (free Lesson 12); a room changes over minutes',
        ],
        steps: [
          'Step 1 — 60 s: 86400/60 = 1440/day; 1440 \u00D7 365 = 525,600/year; 525600/3000000 = 17.52 % of the allowance.',
          'Step 2 — 20 s: 86400/20 = 4320/day; 4320 \u00D7 365 = 1,576,800/year \u2248 1.58M; 1576800/3000000 = 52.56 % — about half the budget, half kept in reserve.',
          'Step 3 — 15 s: 86400/15 = 5760/day; 5760 \u00D7 365 = 2,102,400/year; 70.08 % — legal but greedy for one node.',
          'Step 4 — 5 s: 86400/5 = 17,280/day; 17280 \u00D7 365 = 6,307,200/year \u2248 6.3M — 210 % of the allowance: over, and pointless, since the room has not changed in 5 s and the sensor itself samples no faster than 1 s.',
        ],
        answer: '20 s: 4,320/day, 1,576,800/year (\u2248 53 % of the allowance) — the designed cadence. 5 s (6,307,200/year) exceeds the free volume outright. (Computed — not bench-verified.)',
      },
      {
        title: 'Form one update and read its verdict',
        given: [
          'Last good reading: 31 \u00B0C, 58 % (the scripted readings of the circuit-test trace)',
          'Endpoint (MathWorks documentation): https://api.thingspeak.com/update.json with api_key, field1 = temperature, field2 = humidity, one decimal each',
          'Response semantics: entry_id > 0 accepted; entry_id 0 = rejected',
        ],
        steps: [
          'Step 1 — build the request exactly as buildUpdateUrl() does: base + "?api_key=" + YOUR_WRITE_API_KEY + "&field1=" + 31.0 + "&field2=" + 58.0, giving https://api.thingspeak.com/update.json?api_key=YOUR_WRITE_API_KEY&field1=31.0&field2=58.0 — the computed trace matched this string character for character.',
          'Step 2 — the accepted case: a scripted response carrying "entry_id":18 parses to 18; 18 > 0, so the update is accepted, the ID is printed, and the interval stays at the designed 20 s.',
          'Step 3 — the rejected case: a scripted response carrying "entry_id":0 parses to 0; the logger increments its rejection count and doubles the interval once — 20000 ms becomes 40000 ms — until an update is accepted again.',
          'Step 4 — the case that never reaches the network: had the last read been NaN, no request would be formed at all; the send slot is skipped with a Serial note. The chart gets a gap, not a forgery.',
        ],
        answer: 'Request string formed exactly as specified; entry_id 18 \u2192 accepted at the 20 s cadence; entry_id 0 \u2192 rejected, counted, interval doubled once to 40 s; NaN \u2192 no request. (Computed trace of the sketch\u2019s own logic — no live request made, not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Every send reports entry_id 0 and the rejection count keeps climbing',
        likelyCause: 'The service is refusing the updates: the write key in the sketch is still the placeholder or belongs to a different channel, or the household\u2019s logging has outspent the free volume — the logger\u2019s back-off (interval doubled to 40 s) is the visible symptom of it doing its job',
        fix: 'Confirm the key in your own copy is your channel\u2019s WRITE key (not a read key, not another channel\u2019s), pasted whole with no stray spaces. Then redo Section 4\u2019s arithmetic for every node on the account; if the household is over the volume, lengthen cadences until it is not. Judge the fix over several intervals — the back-off means verdicts arrive at 40 s spacing until one is accepted',
      },
      {
        symptom: 'The chart has gaps, though the board was powered the whole time',
        likelyCause: 'Samples were skipped or lost by design: NaN reads at send slots (a sensor-path problem), or a WiFi dropout during which the logger — which keeps no backlog — lost the samples it could not send',
        fix: 'Read the Serial log across a gap: "read failed" lines point at the sensor wiring (DATA on GPIO27, pull-up to 3.3 V, VCC on the 5 V pin); "WiFi is down" lines point at the router or range. Accept the remaining truth of the design: this logger does not backfill, so a network outage is a chart gap — if that ever becomes unacceptable, the honest upgrade is local storage with timestamps, not a quieter log',
      },
      {
        symptom: 'Serial shows local readings every 2 s but no send is ever attempted',
        likelyCause: 'The send clock never sees a valid sample — every read is failing, so every send slot is skipped — or the sketch running on the board is an older one without the logger (the Lesson 3 server sketch behaves exactly like this)',
        fix: 'Fix the read path first (the skip messages name it: the last read was invalid), and confirm the compiled sketch is P3S4_CloudLogger — its header comment and its "Update accepted" Serial lines are the identifiers. A send is only ever attempted on a valid reading; that gate is deliberate',
      },
      {
        symptom: 'The values on the chart lag the room, or repeat, around a router reboot',
        likelyCause: 'During the outage the board kept reading locally but could not send; on reconnection it resumes with the current reading. Nothing was backfilled, so the chart\u2019s timeline compresses the outage — expected behaviour of a no-backlog design, not lost code',
        fix: 'No fix in the sketch: verify the story on Serial (dropout lines, then accepted entry IDs resuming their climb) and read the chart\u2019s gap as the outage it honestly records. If the board did not reconnect at all, power-cycle it and watch it rejoin and print its address',
      },
      {
        symptom: 'A classmate\u2019s channel shows readings you never took',
        likelyCause: 'Your write key escaped — most often in a screenshot of the sketch, a shared file, or a repository commit — and someone is writing to your channel with it. The key is the only credential the write path has',
        fix: 'Generate a new write key in your ThingSpeak channel settings (which invalidates the old one), put it only in your own copy of the sketch, and re-check anywhere the old key appeared. Then keep the rule that prevents the sequel: placeholders in anything shared, real keys in nothing shared — screenshots included',
      },
    ],
    practiceQuestions: [
      {
        question:
          'You add a second identical logger in another room, also at 20 s, on the same free account. Using the verified allowance, show whether the household fits — and if it does not, find the smallest change to the two cadences (keep them equal) that brings it inside, showing your arithmetic.',
        answer:
          'One node at 20 s: 86400/20 = 4320/day, \u00D7 365 = 1,576,800/year. Two nodes: 2 \u00D7 1,576,800 = 3,153,600/year — over the 3,000,000 allowance by 153,600, though neither node breaks it alone; the allowance is per account. Equal cadences: try 25 s — 86400/25 = 3456/day, \u00D7 365 = 1,261,440/year per node, \u00D7 2 = 2,522,880/year \u2713 inside, with room to spare. (22 s also fits: 86400/22 \u2248 3927/day \u2248 1,433,455/year per node, \u2248 2,866,910 for two — but 25 s is the rounder, safer choice.) The lesson: rate limits are a system property; every new node re-opens the arithmetic. (Computed — not bench-verified.)',
      },
      {
        question:
          'A friend says: "Just log every 2 s — you are already reading the sensor that fast, and more data is always better." Take the claim apart with this lesson\u2019s numbers and the sensor\u2019s own limits.',
        answer:
          'Three failures. Budget: at 2 s, 86400/2 = 43,200/day, \u00D7 365 = 15,768,000/year — over five times the verified 3,000,000 free allowance; the account would be refused long before the year turned. Value: a room\u2019s temperature and humidity change over minutes, so a 2 s log is the same reading copied hundreds of times — volume without information. Sensor: the DHT11 itself needs \u2265 1 s between samples, so a 2 s cadence is already within a factor of two of the sensor\u2019s own floor — the reading clock and the reporting clock are different clocks for a reason, and the design keeps them separate: read at 2 s for the local display, report at 20 s for the record. More data is better only when it is more information inside the budget that carries it.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-4(a) Request formation and response handling: the sketch\u2019s buildUpdateUrl() and parseEntryId() replayed on scripted readings (31 \u00B0C / 58 %) and scripted response bodies (entry_id 18; entry_id 0)',
        method: 'computed trace',
        expected: 'Request string exactly "https://api.thingspeak.com/update.json?api_key=YOUR_WRITE_API_KEY&field1=31.0&field2=58.0"; the MQTT twin formed from the same readings (topic eem/weather, payload temperature=31.0,humidity=58.0) for the HTTP/MQTT comparison; entry_id 18 \u2192 accepted; entry_id 0 \u2192 rejected path: counted, interval doubles once 20 s \u2192 40 s',
        simulated: 'Computed trace matched the request string character for character, formed the MQTT twin from the same readings, and traced both verdicts (18 accepted; 0 rejected, counted, 40 s back-off) — a local replay of the sketch\u2019s own logic; no live network request was made or is claimed (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-4(b) Cadence versus the verified free-tier volume (< 3,000,000 messages/year): 60 s / 20 s / 15 s / 5 s intervals converted to per-day and per-year message counts',
        method: 'arithmetic',
        expected: '60 s \u2192 1440/day, 525,600/year; 20 s \u2192 4320/day, 1,576,800/year (\u2248 53 % of the allowance — the chosen cadence); 15 s \u2192 5760/day, 2,102,400/year; 5 s \u2192 17,280/day, 6,307,200/year — over the allowance',
        simulated: 'Table computed exactly as hand-derived: 525,600 / 1,576,800 / 2,102,400 / 6,307,200 per year; 20 s fits at \u2248 53 %, 5 s is over (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-4(c) DHT11 data-line pull-up branch, re-run in this lesson\u2019s wiring (identical to Lesson 3\u2019s): 10 k\u03A9 from DATA to the 3.3 V rail, sensor pulling low; idle state against the input specification',
        method: 'MNA simulation (app solver)',
        expected: 'Pull-up current 3.3/10000 = 0.330 mA when pulled low; idle HIGH 3.300 V \u2265 VIH 2.475 V (margin 0.825 V) — re-verified for this lesson, not just cited',
        simulated: 'Pull-up current 0.330 mA; idle HIGH 3.300 V, margin 0.825 V over VIH (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-4(d) HTTP-versus-MQTT claims table and credential-handling statements in the lesson text',
        method: 'datasheet scrutiny',
        expected: 'Every comparison row is a protocol property (request/response vs publish/subscribe; a new connection per update vs one held open; the service stores and charts vs a broker stores nothing) with no performance numbers invented; the write key and WiFi credentials appear in the sketch only as placeholders and are stated to be credentials, never to appear in a screenshot',
        simulated: 'Scrutiny confirmed: no throughput, latency or overhead figures are claimed anywhere in the lesson; placeholders YOUR_WIFI_SSID / YOUR_WIFI_PASSWORD / YOUR_WRITE_API_KEY are the only credential values in the sketch, and the credential-handling statements are present in Sections 3 and 5 (scrutiny record, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
