import type { PaidLesson } from '../paidLessons';

// Paid Lesson P3-5 — Control from Anywhere: web + MQTT control of an
// LED/relay. The discrete 3.3 V-logic relay driver is built in full
// (Module P1 Lessons 3/5 pattern): GPIO26 drives only a 5.532 mA base
// current; the coil's verified 68.571 mA at 4.8 V comes from the 5 V
// rail. The relay switches a 12 V DC LED lamp ONLY — low voltage
// everywhere, and the course's mains position is restated briefly.
// MQTT runs against the PUBLIC TEST broker test.mosquitto.org,
// labelled shared/unauthenticated/for learning in the sketch and the
// prose; all credentials are placeholders. Command handling was
// verified by a computed trace replaying the sketch's own parser —
// no live broker connection was made or is claimed.
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P3S5_MqttControl is compile-verified
// with arduino-cli (esp32:esp32:esp32doit-devkit-v1, core 4.0.0,
// PubSubClient 2.8.0) and embedded byte-identically.

export const P3_LESSON_5: PaidLesson = {
  id: 'p3-control-from-anywhere',
  productId: 'arduino-circuit-projects',
  title: 'Control from Anywhere: Web + MQTT Control of an LED and a Relay',
  description:
    'Command the module\u2019s workhorse LED and a discrete relay driver (base 5.532 mA, coil 68.571 mA at 4.8 V, forced \u03B2 \u2248 12.4) from anywhere using MQTT on a public test broker \u2014 broker, topics, retained messages and a five-command set, taught with the security stated plainly: the test broker is shared and unauthenticated, a personal topic namespace is hygiene not security, and you never port-forward your router. The relay switches a 12 V DC LED lamp only.',
  isFixture: false,
  moduleId: 'p3-esp32-iot',
  extendsFreeLessons: ['ard-servo-buzzer-relay', 'ard-pwm-analog-write'],
  estimatedMinutes: 90,
  body: {
    objectives: [
      'Design and simulation-verify the discrete 3.3 V-logic relay driver in full: base current (3.3 \u2212 0.7)/470 = 5.532 mA from GPIO26, forced \u03B2 \u2248 12.4 (saturated), coil 68.571 mA at 4.800 V against the 3.75 V pull-in \u2014 and compute why a bare module opto input is the weaker choice at 3.3 V (2.150 mA vs the verified 3.850 mA at 5 V).',
      'Explain MQTT mechanics plainly \u2014 broker, topics, publish/subscribe, retained messages \u2014 and implement the five-command set (LED ON, LED OFF, RELAY ON, RELAY OFF, STATUS) with every command, known or unknown, answered truthfully on the state topic.',
      'State the security of a public test broker without decoration: it is shared and unauthenticated, anyone can publish to your topic, a personal namespace is hygiene not security, real deployments use your own broker/account \u2014 and control from anywhere never requires port-forwarding your router.',
      'Verify the switched load the course way: a 12 V DC LED lamp, 500 mA class, checked against the relay\u2019s DC contact rating with computed margins (20\u00D7 current, 40\u00D7 switching power), with the course\u2019s mains position restated in the same lesson.',
    ],
    sections: [
      {
        heading: 'What you build: two loads, commanded from anywhere',
        paragraphs: [
          'Until now in this module the ESP32 has mostly talked: a web page of sensor readings (Lesson 3), a log line to the cloud (Lesson 4). This lesson it listens. Two loads sit on the board \u2014 the module\u2019s workhorse LED on GPIO25, and a relay driven from GPIO26 whose contacts switch a 12 V DC LED lamp \u2014 and both take orders over MQTT, the publish/subscribe protocol Lesson 4 compared against HTTP and promised to build for real. A command published from a phone app, a laptop tool or another board \u2014 anywhere with an internet connection \u2014 arrives at the board within moments, the load switches, and the board answers on a second topic with the true state of both loads.',
          'Lesson 3\u2019s web server is the honest local twin of this design, and the comparison is worth making once, plainly. The web pattern is a server waiting for visits: it works beautifully on your own LAN, where a browser can reach the board\u2019s address directly. The MQTT pattern inverts it: the board holds one outbound connection to a broker, and commands ride that connection inward \u2014 which is why MQTT control works from outside the home network without the board ever being exposed to the internet directly. Neither pattern is "better"; they answer different reachability questions, and a thoughtful builder can name which question they are answering. This lesson builds the MQTT pattern, on the public test broker, with its security stated in full in Section 4 \u2014 read that section before you publish your first command, not after.',
          'The parts, from the module pin map. An ESP32 DevKit board. The workhorse LED: GPIO25 \u2192 100 \u03A9 \u2192 red LED (Vf 2.0 V model) \u2192 GND, drawing (3.3 \u2212 2.0)/100 = 13.0 mA \u2014 inside the course\u2019s \u2264 20 mA per-pin design guidance. The relay stage, built discretely in Section 2: a 2N2222-class NPN transistor, a 470 \u03A9 base resistor, a Songle-class 5 V coil (70 \u03A9) and a flyback diode. And the load the contacts switch: a 12 V DC LED lamp of the 500 mA class, on its own 12 V low-voltage supply. Nothing else is switched, ever \u2014 Section 6 states the course\u2019s position on that in its short form.',
        ],
      },
      {
        heading: 'The circuit: a relay driver whose numbers we can verify',
        paragraphs: [
          'Free Lesson 14 introduced relay modules, and Module P1 Lesson 5 opened one up: an optocoupler input, a transistor stage, the coil. So why does this lesson build the stage discretely, from a transistor and two resistors, instead of wiring a module\u2019s IN pin to GPIO26? Because of one computed caveat. A typical module\u2019s optocoupler input runs through a 1 k\u03A9 resistor behind an LED of Vf \u2248 1.15 V. Driven from a 5 V Arduino pin it receives (5 \u2212 1.15)/1000 = 3.850 mA \u2014 the verified P1 Lesson 5 figure, enough for its phototransistor. Driven from a 3.3 V ESP32 pin it receives (3.3 \u2212 1.15)/1000 = 2.150 mA \u2014 44% less drive into a stage whose exact sensitivity varies by maker and is rarely specified honestly. Some modules work at 3.3 V; some chatter; some never pull in. This course builds the stage whose numbers it can verify instead: the discrete driver from Module P1 Lessons 3 and 5, recomputed here for a 3.3 V base drive.',
          'The driver, number by number. GPIO26 feeds the base through 470 \u03A9. The base-emitter junction drops \u2248 0.7 V, so the base current is I_B = (3.3 \u2212 0.7)/470 = 2.6/470 = 5.532 mA \u2014 that, and only that, is what the GPIO supplies: comfortably inside the \u2264 20 mA guidance, and the MNA simulation for this lesson returned exactly 5.532 mA. The collector switches the coil\u2019s low side; the coil\u2019s high side sits on the 5 V rail (the DevKit\u2019s 5 V pin). The coil is the verified Songle-class part: 70 \u03A9, and through the transistor\u2019s Vce(sat) 0.2 V model it sees 5 \u2212 0.2 = 4.8 V, drawing 4.8/70 = 68.571 mA \u2014 Module P1 Lesson 5\u2019s figure, unchanged, re-simulated here at exactly 68.571 mA with 4.800 V across the coil. Against the coil\u2019s pull-in requirement \u2014 3.75 V, 75% of its 5 V rating \u2014 4.800 V passes with margin. And the switch is truly switched: the forced \u03B2 is 68.571/5.532 \u2248 12.4, far below any small transistor\u2019s linear \u03B2, which is the arithmetic signature of saturation \u2014 the transistor is fully on, cool and decisive, exactly as Module P1 Lesson 3 taught a switch should be.',
          'Two protective details complete the stage, both inherited. The flyback diode across the coil (Module P1 Lesson 4\u2019s lesson, applied to a coil instead of a motor): at switch-off the coil\u2019s collapsing field would otherwise drive the collector far above the rail; the diode gives that current a circular path and clamps the spike. Fit it the right way round \u2014 cathode to the 5 V side \u2014 or it is a short circuit with good intentions. And the sketch carries P1 Lesson 5\u2019s reset discipline into this new stage: setup() writes the relay pin LOW \u2014 transistor off \u2014 before pinMode makes it an output, so a resetting board never blips the lamp.',
          'The contacts\u2019 load, judged the course way. The lamp: 12 V DC, 500 mA class, R = 12/0.5 = 24 \u03A9, P = 12 \u00D7 0.5 = 6 W. Against the Songle datasheet\u2019s DC contact rating \u2014 10 A at 30 V DC, maximum switching power 240 W \u2014 the margins are 10/0.5 = 20\u00D7 on current and 240/6 = 40\u00D7 on switching power, with 12 V well inside the 30 V rating. A low-voltage DC load, deep inside the contacts\u2019 honest DC envelope \u2014 the same verdict shape as the P1 and P2 relay lessons, because it is the same discipline.',
        ],
      },
      {
        heading: 'MQTT mechanics: broker, topics and the command set',
        paragraphs: [
          'MQTT in one paragraph, in plain words. A broker is a post office that stores nothing: publishers send messages addressed to topics \u2014 named channels like eem/YOURNAME/cmd \u2014 and the broker immediately forwards each message to every client currently subscribed to that topic. The board subscribes to its command topic and publishes to its state topic; your phone or laptop does the reverse. Neither end needs to know the other\u2019s address, or even that the other exists: the broker is the only meeting point, and the board\u2019s one held-open connection to it (Lesson 4\u2019s contrast with HTTP\u2019s connection-per-update) carries traffic in both directions. If either end is offline when a message is published, the message is simply gone \u2014 unless it was published as retained: a retained message is the one message per topic the broker does keep, handed to every new subscriber the moment it subscribes. Retained messages suit state ("the lamp is ON") and are a trap for commands: retain a "RELAY ON" and every future reconnect replays it. This design retains nothing; the board publishes its state afresh on every command and every reconnect.',
          'The command set is deliberately small, plain text, and exact: LED ON, LED OFF, RELAY ON, RELAY OFF, STATUS. Case and wording matter \u2014 the parser compares whole strings, because a control channel that guesses is a control channel that surprises. Every command is answered on the state topic: a known command by the resulting state report, in the fixed format LED=ON RELAY=OFF naming both loads truthfully; STATUS by the same report, changing nothing; and an unknown command \u2014 the computed trace in this lesson\u2019s test record sends FAN ON \u2014 by the error reply ERROR unknown command: FAN ON, also changing nothing. That last case is designed, not incidental: a controller that silently ignores what it did not understand leaves its operator unsure whether the message ever arrived. Answer everything; change only what you understood.',
          'The computed trace verifies the sequence LED ON, RELAY ON, STATUS, FAN ON, LED OFF end to end: the LED and relay states and the published reply after each of the five messages, including the relay surviving the unknown command untouched and the final report LED=OFF RELAY=ON. Be precise about what that proves, because this course is: the trace replays the compiled sketch\u2019s own parser logic, step for step. No live broker was contacted in the testing, and no network run is claimed \u2014 the logic is verified; your first real publish is still, honestly, your first real publish.',
        ],
      },
      {
        heading: 'Security, stated plainly',
        paragraphs: [
          'The sketch connects to test.mosquitto.org, the public MQTT test broker, and its nature must be understood before it is used: it is public, shared and unauthenticated. Anyone in the world can subscribe to any topic on it \u2014 including yours \u2014 and anyone can publish to any topic, including your command topic. That is not a flaw in the broker; it is what a test broker is for. But it fixes what this setup is: a classroom, not a front door. The sketch\u2019s topic namespace, eem/YOURNAME/cmd with YOURNAME replaced by your own tag, is hygiene \u2014 it stops your commands colliding with another learner\u2019s identical lesson project, which is a real and common accident. It is not security: a namespace anyone can guess stops nobody who is looking.',
          'So the rules of the classroom are these. Never switch anything over a public broker that you would not happily switch by a stranger\u2019s hand \u2014 here, an LED and a low-voltage lamp on a bench, which is precisely why this lesson\u2019s loads were chosen as they were. Real deployments leave the test broker behind: your own broker, or a hosted account, with a username and password \u2014 the sketch carries those as placeholders (YOUR_MQTT_USERNAME, YOUR_MQTT_PASSWORD) with the private-broker connect call shown in a comment \u2014 and credentials, like the WiFi password beside them, are never real in code you share and never visible in a screenshot you post. Treat every credential in every sketch in this course the same way: placeholders in print, real values only in the copy on your own machine.',
          'And one rule deserves its own paragraph because the temptation is so common: never port-forward your router to reach the board. Port-forwarding publishes your board \u2014 and, through any bug in it, a foothold \u2014 to the entire internet\u2019s scanners, permanently, to solve a problem MQTT already solved. Control from anywhere works here precisely because the connection direction is outbound: the board dials the broker, your phone dials the broker, and no inbound door into your home network is opened at all. If a tutorial\u2019s design needs you to open your router, the design is the problem. Close the tab, not your firewall.',
        ],
      },
      {
        heading: 'The sketch: P3S5_MqttControl',
        paragraphs: [
          'Read the sketch in the order it runs. setup() applies the relay discipline first \u2014 OFF written before pinMode \u2014 then joins WiFi, points PubSubClient at the test broker and registers the callback. reconnectMqtt() owns the broker connection: subscribe to the command topic, publish the current state (so a watching operator immediately learns the truth after any reconnect), and retry on a delay rather than spinning. The callback assembles the payload bytes into a string and hands it to handleCommand() \u2014 the parser the computed trace replays, five exact cases plus the error path, every branch ending in a publish to the state topic. loop() itself is three lines: reconnect if needed, then mqtt.loop() to keep the connection serviced. Notice what is absent: no retained flags, no port-forwarding assumptions, no real credential anywhere \u2014 the placeholders are the lesson\u2019s security section, enforced in code.',
        ],
        code: `// P3S5_MqttControl - MQTT control of an LED and a relay-driven lamp.
// Paid Lesson P3-5: Control from Anywhere.
//
// IMPORTANT - the broker below is the PUBLIC TEST broker
// test.mosquitto.org. It is shared, unauthenticated and for learning
// only: anyone in the world can read or publish any topic on it.
// The personal topic namespace (eem/YOURNAME/...) is hygiene, not
// security - replace YOURNAME with your own tag so your commands do
// not collide with another learner's, and never treat this channel
// as private. A real deployment uses your own broker or account
// with a username and password (placeholders below). Never
// port-forward your router to reach this board: control from
// anywhere rides the board's OUTBOUND connection to the broker.
//
// Wiring (Module P3 pin map):
//   Workhorse LED: GPIO25 -> 100 ohm -> red LED (Vf 2.0 V model)
//   -> GND. Current (3.3 - 2.0) / 100 = 13.0 mA.
//   Relay driver (discrete, Module P1 pattern): GPIO26 -> 470 ohm
//   -> base of a 2N2222-class NPN; emitter -> GND; collector ->
//   coil low side; coil high side -> 5 V rail; flyback diode
//   across the coil. Base current (3.3 - 0.7) / 470 = 5.532 mA;
//   the coil draws 68.571 mA at 4.8 V from the 5 V rail - the GPIO
//   never carries the coil current.
//   Contacts switch a 12 V DC LED lamp ONLY (500 mA class, its own
//   12 V low-voltage supply). NEVER mains: mains is never switched
//   in this course; mains circuits are simulation-only in this app;
//   no mains wiring instructions exist or are given.
//
// Command set (publish to the command topic, plain text):
//   LED ON, LED OFF, RELAY ON, RELAY OFF, STATUS
// Every command - known or unknown - is answered on the state
// topic. A state report reads like: LED=ON RELAY=OFF
// An unknown command changes nothing and draws an error reply.
//
// Requires the PubSubClient library (2.8.0), installed via the
// Library Manager. Expected behaviour is COMPUTED by replaying
// this sketch's parser; no live broker run is claimed. This build
// was compile-verified and simulation-checked, NOT bench-tested.

#include <WiFi.h>
#include <PubSubClient.h>

const char *WIFI_SSID = "YOUR_WIFI_SSID";
const char *WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Public test broker: shared, unauthenticated, for learning only.
const char *MQTT_BROKER = "test.mosquitto.org";
const int MQTT_PORT = 1883;
const char *MQTT_USERNAME = "YOUR_MQTT_USERNAME";
const char *MQTT_PASSWORD = "YOUR_MQTT_PASSWORD";
const char *MQTT_CLIENT_ID = "eem-esp32-YOURNAME";
const char *CMD_TOPIC = "eem/YOURNAME/cmd";
const char *STATE_TOPIC = "eem/YOURNAME/state";

const int ledPin = 25;
const int relayPin = 26;

bool ledOn = false;
bool relayOn = false;

WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);

String stateReport() {
  String s = "LED=";
  s += ledOn ? "ON" : "OFF";
  s += " RELAY=";
  s += relayOn ? "ON" : "OFF";
  return s;
}

void publishState() {
  mqtt.publish(STATE_TOPIC, stateReport().c_str());
}

// The command parser. The lesson's computed trace replays exactly
// these five cases plus the unknown-command error path.
void handleCommand(String cmd) {
  cmd.trim();
  if (cmd == "LED ON") {
    ledOn = true;
    digitalWrite(ledPin, HIGH);
    publishState();
  } else if (cmd == "LED OFF") {
    ledOn = false;
    digitalWrite(ledPin, LOW);
    publishState();
  } else if (cmd == "RELAY ON") {
    relayOn = true;
    digitalWrite(relayPin, HIGH);
    publishState();
  } else if (cmd == "RELAY OFF") {
    relayOn = false;
    digitalWrite(relayPin, LOW);
    publishState();
  } else if (cmd == "STATUS") {
    publishState();
  } else {
    String reply = "ERROR unknown command: ";
    reply += cmd;
    mqtt.publish(STATE_TOPIC, reply.c_str());
  }
}

void onMessage(char *topic, byte *payload, unsigned int length) {
  String cmd;
  for (unsigned int i = 0; i < length; i++) {
    cmd += (char)payload[i];
  }
  Serial.print("Command received: ");
  Serial.println(cmd);
  handleCommand(cmd);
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
  Serial.print("WiFi connected, IP: ");
  Serial.println(WiFi.localIP());
}

void reconnectMqtt() {
  while (!mqtt.connected()) {
    Serial.print("Connecting to the public test broker... ");
    // The public test broker ignores credentials; a private broker
    // would use: mqtt.connect(MQTT_CLIENT_ID, MQTT_USERNAME,
    // MQTT_PASSWORD)
    if (mqtt.connect(MQTT_CLIENT_ID)) {
      Serial.println("connected");
      mqtt.subscribe(CMD_TOPIC);
      publishState();
    } else {
      Serial.print("failed, rc=");
      Serial.print(mqtt.state());
      Serial.println(" - retrying in 2 s");
      delay(2000);
    }
  }
}

void setup() {
  Serial.begin(115200);
  // Relay OFF before pinMode (Module P1 Lesson 5 discipline): the
  // driver transistor's base must never float high at reset.
  digitalWrite(relayPin, LOW);
  pinMode(relayPin, OUTPUT);
  digitalWrite(ledPin, LOW);
  pinMode(ledPin, OUTPUT);
  connectWifi();
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  mqtt.setCallback(onMessage);
}

void loop() {
  if (!mqtt.connected()) {
    reconnectMqtt();
  }
  mqtt.loop();
}`,
      },
      {
        heading: 'The mains line, briefly',
        paragraphs: [
          'The course\u2019s position, in its short form (stated in full in Module P1 Lesson 5 and the Module P2 capstone): mains is never switched in this course; mains circuits are simulation-only in this app; no mains wiring instructions exist or are given. This lesson\u2019s relay obeys it without exception \u2014 its contacts switch a 12 V DC LED lamp from its own low-voltage supply, a load verified in Section 2 at 20\u00D7 inside the contacts\u2019 DC current rating. Remote control changes nothing about that line: a relay you can reach from another continent is still a relay on your bench, and it switches low-voltage DC or it switches nothing.',
        ],
      },
      {
        heading: 'Make it yours \u2014 and how this lesson was validated',
        paragraphs: [
          'Move to your own broker. Run a local broker on a home computer or use a hosted account with real credentials, point MQTT_BROKER and the connect call at it, and the identical sketch leaves the classroom: same commands, same state topic, but a channel only your accounts can publish to. Re-run the Section 3 trace mentally against the new setup \u2014 nothing in the parser changes, which is the sign the design separated mechanism from venue correctly. A second extension with real teaching value: add a retained state publish alongside the live one \u2014 publish the state report retained, so a phone that connects late immediately sees the current truth \u2014 while keeping commands strictly unretained, and be able to say, in one sentence each, why each choice is right.',
          'How this lesson was validated (the honesty passage every paid lesson carries): the sketch was compile-verified with arduino-cli for the DOIT ESP32 DEVKIT V1 (esp32:esp32 4.0.0 core; 968469 bytes of flash, 50072 bytes of globals) using PubSubClient 2.8.0. The relay driver and LED branch were simulated on the app\u2019s MNA solver and matched the hand calculations exactly (base 5.532 mA; coil 68.571 mA at 4.800 V; LED 13.0 mA); the command set was verified by a computed trace replaying the sketch\u2019s own parser over the five-message scripted sequence, including the unknown-command error path; and the security statements and lamp margins were checked by scrutiny against the brief\u2019s verified figures. No live broker connection was made during testing, and none is claimed. All results are simulated/computed \u2014 not bench-verified. No circuit was built on a bench for this lesson, and no mains circuit was presented or tested, by design.',
        ],
      },
    ],
    diagrams: [
      {
        id: 'p3-l5-mqtt-control',
        title: 'MQTT control: discrete relay driver, workhorse LED and the two topics',
        caption:
          'Our own diagram specification (drawing data for the future paid renderer; no rendered diagram exists yet). Left: the control path \u2014 phone/laptop and ESP32 both dial OUT to the public test broker; commands flow on eem/YOURNAME/cmd, state reports on eem/YOURNAME/state; no router port is opened. Right: the power path \u2014 GPIO26 supplies only the 5.532 mA base current; the 5 V rail supplies the coil\u2019s 68.571 mA; the contacts switch the separate 12 V DC lamp circuit. Simulated/computed values, not bench-verified.',
        elements: [
          'ESP32 DevKit (GPIO25 LED out, GPIO26 relay-driver out, WiFi STA)',
          'Workhorse LED branch: GPIO25 \u2192 100 \u03A9 \u2192 red LED (Vf 2.0 V) \u2192 GND \u2014 13.0 mA',
          'Base branch: GPIO26 \u2192 470 \u03A9 \u2192 base, 2N2222-class NPN (Vbe 0.7 V model) \u2014 5.532 mA',
          'Coil branch: 5 V rail \u2192 Songle-class coil 70 \u03A9 \u2192 collector; emitter \u2192 GND; Vce(sat) 0.2 V model \u2014 68.571 mA at 4.800 V',
          'Flyback diode across the coil, cathode to the 5 V side',
          'Form C contacts switching a 12 V DC LED lamp, 500 mA class, on its own 12 V supply',
          'Public test broker test.mosquitto.org:1883 (shared, unauthenticated, for learning)',
        ],
        connections: [
          'Phone/laptop \u2192 (outbound) \u2192 broker; ESP32 \u2192 (outbound, held open) \u2192 broker \u2014 no inbound router port anywhere',
          'Broker \u2192 ESP32 on topic eem/YOURNAME/cmd (LED ON / LED OFF / RELAY ON / RELAY OFF / STATUS)',
          'ESP32 \u2192 broker on topic eem/YOURNAME/state (state report after every command; error reply for unknown commands)',
          'GPIO26 \u2192 470 \u03A9 \u2192 base; collector \u2192 coil low side; coil high side \u2192 5 V rail; emitter \u2192 GND',
          '12 V supply + \u2192 COM; NO \u2192 lamp; lamp \u2192 12 V supply \u2212 (a separate low-voltage circuit)',
        ],
        labels: [
          'Base: (3.3 \u2212 0.7)/470 = 5.532 mA \u00B7 forced \u03B2 = 68.571/5.532 \u2248 12.4 (saturated)',
          'Coil: 4.800 V \u2265 3.75 V pull-in \u00B7 68.571 mA from the rail, never from the GPIO',
          'Opto caveat: module input at 3.3 V drive = 2.150 mA vs 3.850 mA at 5 V',
          'Lamp: 0.5 A of 10 A @ 30 V DC (20\u00D7) \u00B7 6 W of 240 W (40\u00D7)',
          'Public broker = classroom, not a front door \u00B7 namespace = hygiene, not security',
          'LOW-VOLTAGE DC LOAD ONLY \u2014 no mains, ever, in this course',
        ],
        formula: 'I_B = (3.3 \u2212 0.7)/470 = 5.532 mA \u00B7 I_coil = (5 \u2212 0.2)/70 = 68.571 mA \u00B7 I_LED = (3.3 \u2212 2.0)/100 = 13.0 mA',
      },
    ],
    workedExamples: [
      {
        title: 'Design the discrete relay driver for a 3.3 V GPIO',
        given: [
          'GPIO26 output: 3.3 V logic; transistor Vbe \u2248 0.7 V; base resistor 470 \u03A9 (Module P3 pin map)',
          'Coil (verified, Module P1 Lesson 5): Songle-class, 70 \u03A9, on the 5 V rail through Vce(sat) 0.2 V; pull-in 3.75 V',
          'Design guidance: GPIO loads \u2264 20 mA (ESP32 datasheet brief, Lesson 1)',
        ],
        steps: [
          'Step 1 \u2014 base current: I_B = (3.3 \u2212 0.7)/470 = 2.6/470 = 5.532 mA. The MNA simulation returned 5.532 mA \u2713 \u2014 and 5.532 mA is the GPIO\u2019s entire burden.',
          'Step 2 \u2014 coil current: the coil sees 5 \u2212 0.2 = 4.8 V, so I = 4.8/70 = 68.571 mA, drawn from the 5 V rail through the transistor \u2014 simulated at exactly 68.571 mA, the verified P1 figure.',
          'Step 3 \u2014 pull-in check: 4.800 V across the coil \u2265 3.75 V pull-in \u2713, with 1.05 V of margin.',
          'Step 4 \u2014 saturation check: forced \u03B2 = 68.571/5.532 \u2248 12.4. A small transistor\u2019s linear \u03B2 is far higher, so the device is driven saturated \u2014 fully on, as a switch must be.',
        ],
        answer: 'Base 5.532 mA from the GPIO; coil 68.571 mA at 4.800 V from the rail; pull-in passed; forced \u03B2 \u2248 12.4 (saturated). (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        title: 'Why not a bare relay module input at 3.3 V? The opto caveat, computed',
        given: [
          'Typical module optocoupler input (Module P1 Lesson 5): 1 k\u03A9 series resistor, opto LED Vf 1.15 V',
          'Drive options: 5 V (Uno-class pin) or 3.3 V (ESP32 pin)',
          'Switched load for the second half: 12 V DC LED lamp, 500 mA class; contact DC rating 10 A @ 30 V DC, 240 W max switching power',
        ],
        steps: [
          'Step 1 \u2014 at 5 V: (5 \u2212 1.15)/1000 = 3.850 mA \u2014 the verified P1 Lesson 5 input current, the drive the module was designed around.',
          'Step 2 \u2014 at 3.3 V: (3.3 \u2212 1.15)/1000 = 2.150 mA \u2014 only 56% of the design drive, into a phototransistor stage whose sensitivity is maker-variable and rarely specified. It may work; the course does not publish "may".',
          'Step 3 \u2014 the load, for completeness, whichever stage drives it: lamp P = 12 \u00D7 0.5 = 6 W; margins 10/0.5 = 20\u00D7 (current) and 240/6 = 40\u00D7 (switching power); 12 V < 30 V \u2713.',
          'Step 4 \u2014 verdict: build the discrete stage (Worked Example 1), whose every number is derived and simulated in this lesson, and keep module inputs on the 5 V boards they were designed for.',
        ],
        answer: 'Opto input falls from 3.850 mA (5 V) to 2.150 mA (3.3 V) \u2014 the discrete driver is the verifiable choice. Lamp margins: 20\u00D7 current, 40\u00D7 power, low-voltage DC only. (Simulated/computed \u2014 not bench-verified.)',
      },
    ],
    troubleshooting: [
      {
        symptom: 'The board joins WiFi but no command ever arrives, and the state topic stays silent',
        likelyCause: 'The broker connection or the topics disagree with the publisher: a typo in the namespace (the publisher\u2019s eem/YOURNAME/cmd is not the sketch\u2019s), a client-id collision kicking the board off the shared broker, or the board stuck in its reconnect loop because the broker address was edited',
        fix: 'Watch Serial at 115200: the sketch prints each reconnect attempt and every received command. Confirm the broker is exactly test.mosquitto.org:1883, make your namespace tag identical in the sketch and the publishing tool (and genuinely yours \u2014 YOURNAME left literal guarantees collisions with every other learner), and give the board a unique client id',
      },
      {
        symptom: 'Your loads switch when you sent nothing \u2014 someone else is driving your board',
        likelyCause: 'Not a fault in your board: the public test broker is shared and unauthenticated, and another learner (or a curious stranger) is publishing to your topic \u2014 most often because the namespace tag was left as the placeholder or set to something guessable',
        fix: 'Choose a long, unguessable personal tag for the namespace, and remember the lesson\u2019s framing: on a public broker this can be reduced, never prevented. Anything that must not be stranger-switched belongs on your own broker with real credentials \u2014 and, by this course\u2019s design, the loads here are a bench LED and a low-voltage lamp precisely so this failure is a lesson, not an incident',
      },
      {
        symptom: 'LED commands work perfectly; the relay never pulls in',
        likelyCause: 'The fault is in the discrete stage, not the network: the coil\u2019s high side not on the 5 V pin, the transistor\u2019s collector and emitter swapped, the flyback diode fitted backwards (shorting the coil), or the base resistor far larger than 470 \u03A9 starving the base below saturation',
        fix: 'Prove the logic first: STATUS replies show the software believes the relay is on. Then check the stage against Section 2 with power off \u2014 coil high side to the 5 V pin, collector to the coil\u2019s low side, emitter to GND, diode cathode to the 5 V side, base resistor measured at 470 \u03A9. The stage\u2019s design currents (base 5.532 mA, coil 68.571 mA) are the numbers a multimeter should find, in that order',
      },
      {
        symptom: 'The lamp blips once every time the board resets or reconnects',
        likelyCause: 'The reset discipline was lost in an edit: the relay pin left floating until pinMode (a floating base can pick up enough to blip the transistor), or a retained command message on the topic being replayed by the broker at every subscribe',
        fix: 'Restore setup()\u2019s order \u2014 digitalWrite(relayPin, LOW) before pinMode(relayPin, OUTPUT) \u2014 and confirm nothing publishes commands with the retained flag set: retained state is a feature, retained commands are this exact bug',
      },
    ],
    practiceQuestions: [
      {
        question:
          'You want the driver\u2019s forced \u03B2 no higher than 15 for a firmer saturation margin. The coil needs 68.571 mA, Vbe is 0.7 V and the GPIO is 3.3 V. What base current do you need, what base resistor does that imply, and how does the course\u2019s fitted 470 \u03A9 compare?',
        answer:
          'Required I_B \u2265 68.571/15 = 4.571 mA. Resistor: R = (3.3 \u2212 0.7)/0.004571 = 2.6/0.004571 \u2248 569 \u03A9 \u2014 so any fitted value at or below \u2248 569 \u03A9 meets the target. The course\u2019s 470 \u03A9 gives 5.532 mA and a forced \u03B2 of \u2248 12.4, inside the target with margin \u2014 which is why it was chosen. (Simulated/computed \u2014 not bench-verified.)',
      },
      {
        question:
          'A friend says: "Skip the broker \u2014 just port-forward your router to the ESP32\u2019s web server and control it from anywhere directly." Give this lesson\u2019s answer, in full.',
        answer:
          'No. Port-forwarding opens a permanent inbound door from the whole internet to a small board on your home network; scanners will find it, and any weakness in the board becomes a foothold inside the LAN. It is also unnecessary: MQTT control from anywhere rides connections that are outbound in both directions \u2014 the board dials the broker, the phone dials the broker, and no router port is ever opened. Keep the web server for the LAN (Lesson 3\u2019s pattern), keep remote control on the broker pattern, and never trade your network\u2019s perimeter for a tutorial\u2019s convenience.',
      },
    ],
    circuitTests: [
      {
        circuit: 'P3-5(a) Discrete relay driver: base branch GPIO26 \u2192 470 \u03A9 \u2192 Vbe 0.7 V model; coil branch 5 V rail \u2192 70 \u03A9 coil \u2192 Vce(sat) 0.2 V model',
        method: 'MNA simulation (app solver)',
        expected: 'Base (3.3 \u2212 0.7)/470 = 5.532 mA (the GPIO\u2019s only load); coil (5 \u2212 0.2)/70 = 68.571 mA at 4.800 V \u2265 3.75 V pull-in; forced \u03B2 = 68.571/5.532 \u2248 12.4 (saturated)',
        simulated: 'Base 5.532 mA; coil 68.571 mA at 4.800 V; forced \u03B2 12.40 (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-5(b) Workhorse LED branch in situ: GPIO25 \u2192 100 \u03A9 \u2192 red LED (Vf 2.0 V model) \u2192 GND',
        method: 'MNA simulation (app solver)',
        expected: 'Current (3.3 \u2212 2.0)/100 = 13.0 mA; resistor drop 1.300 V; inside the \u2264 20 mA per-pin design guidance',
        simulated: 'LED current 13.000 mA; resistor drop 1.300 V (simulated, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-5(c) MQTT command handling over the scripted sequence LED ON, RELAY ON, STATUS, FAN ON (unknown), LED OFF, replaying the compiled sketch\u2019s own parser and state-report format',
        method: 'computed trace',
        expected: 'Replies in order: LED=ON RELAY=OFF; LED=ON RELAY=ON; LED=ON RELAY=ON (STATUS changes nothing); ERROR unknown command: FAN ON (unknown changes nothing); LED=OFF RELAY=ON. No live broker contacted or claimed',
        simulated: 'Computed trace reproduced all five replies and states exactly, including the unknown command leaving the relay ON (computed, not bench-verified)',
        verdict: 'PASS',
      },
      {
        circuit: 'P3-5(d) Scrutiny: opto-input caveat arithmetic, lamp contact margins, and the lesson\u2019s security + mains statements',
        method: 'datasheet scrutiny',
        expected: 'Opto input (3.3 \u2212 1.15)/1 k\u03A9 = 2.150 mA at 3.3 V drive vs the verified 3.850 mA at 5 V \u2014 the discrete stage is the verifiable choice. Lamp 12 V \u00D7 0.500 A = 6 W: 20\u00D7 current and 40\u00D7 power margins vs 10 A @ 30 V DC / 240 W. Lesson states: public broker shared/unauthenticated; namespace is hygiene not security; never port-forward; credentials placeholders only; relay switches the 12 V DC lamp only, mains restated briefly',
        simulated: 'Opto 2.150 mA vs 3.850 mA; margins 20\u00D7 / 40\u00D7 recomputed; all statements present in the lesson text (computed/scrutiny, not bench-verified)',
        verdict: 'PASS',
      },
    ],
  },
};
