import type { PaidLesson } from '../paidLessons';

// Paid Lesson P1-6 — Reading Sensors Honestly: dividers, pull-ups,
// thresholds & noise. Extends free Lesson 8 (ard-analog-input-adc: ADC
// transfer, 1 LSB = 4.88 mV, ≤ 10 kΩ source guidance, RAIN = 100 MΩ) and
// free Lesson 11 (ard-ldr-night-light), whose LDR model values are
// REUSED EXACTLY: divider 5 V → LDR → A0 → 10 kΩ → GND; GL5528 points
// 946 Ω→935, 3768 Ω→743, 15 kΩ→409, 59.7 kΩ→146, 1 MΩ→10 counts;
// thresholds 200 ⇔ 41.2 kΩ, 300 ⇔ 24.1 kΩ. Pull-up window 967 Ω–11.8 kΩ
// cited from the app's audited Component Library (I2C worked example).
// All circuit results are SIMULATED (app MNA solver) or COMPUTED —
// never bench-verified. Sketch P1S6_HonestSensor is compile-verified
// with arduino-cli (arduino:avr:uno) and embedded byte-identically.

export const P1_LESSON_6: PaidLesson = {
  id: 'p1-reading-sensors-honestly',
  productId: 'arduino-circuit-projects',
  title: 'Reading Sensors Honestly: dividers, pull-ups, thresholds & noise',
  description:
    'Sensor signal conditioning treated as circuit design, not code luck: how a divider\u2019s own Thévenin resistance and the load you hang on it move the reading (−33% in the worked case), how to size a pull-up inside the audited 967 Ω–11.8 kΩ window, why thresholds need hysteresis, and when averaging (noise ÷ 4 for 16 samples) beats — or loses to — a hardware RC filter at 159 Hz.',
  isFixture: false,
  moduleId: 'p1-circuit-design',
  extendsFreeLessons: ['ard-analog-input-adc', 'ard-ldr-night-light'],
  estimatedMinutes: 55,
  body: {
    objectives: [
      'Predict an LDR divider\u2019s node voltage and ADC count at any light level using free Lesson 11\u2019s exact model values (946 Ω → 4.568 V → 935 counts down to 1 MΩ → 0.050 V → 10 counts), and state the divider\u2019s Thévenin source resistance at each point.',
      'Compute divider loading exactly: a 10 kΩ load across the lower leg of a 10 kΩ/10 kΩ divider drags the node from 2.500 V to 1.667 V (−33.3%) — by the parallel-leg method and again by Thévenin — and judge any divider against the ADC\u2019s ≤ 10 kΩ source guidance.',
      'Size a pull-up resistor inside the audited Component Library window (967 Ω–11.8 kΩ), explaining what each end of the window protects against, and place thresholds with a hysteresis band instead of a single flickering line.',
      'Choose between software averaging and a hardware RC filter with numbers: 16-sample averaging cuts random noise σ by √16 = 4×, while 10 kΩ × 100 nF filters above fc = 159 Hz whether the code is running or not — and state what neither can fix (loading error and a wrong threshold survive both).',
    ],
    sections: [
      {
        heading: 'A sensor reading is a circuit before it is a number',
        paragraphs: [
          'Free Lesson 8 gave you the ADC\u2019s honest contract: count = Vin × 1024 / Vref, one LSB = 4.88 mV, a conversion takes ≈ 104 µs, and the source feeding the pin should present ≤ 10 kΩ of source resistance so the ADC\u2019s sample capacitor can charge truthfully. Free Lesson 11 gave you the working sensor: the GL5528 LDR over a 10 kΩ partner, bright 935 counts down to dark 10. This lesson stands between those two and asks the engineering question both of them set up: what does the circuit between the physical world and the pin do to the truth before the ADC ever sees it? That in-between circuit — divider, pull-up, filter — is called signal conditioning, and designing it is a circuit skill, not a coding trick.',
          'The mindset in one sentence: every node you read has a source resistance, everything you connect to it is a load, and every threshold you choose is a physical quantity in disguise. The rest of the lesson is that sentence, worked four ways — divider loading, pull-up sizing, thresholds with hysteresis, and noise control — each with its numbers derived where they are used. All LDR figures reuse free Lesson 11\u2019s model exactly (GL5528: 10–20 kΩ at 10 lux, midpoint cell 15 kΩ, ≥ 1 MΩ dark, gamma 0.6; lux figures remain gamma-model estimates, exactly as the free lesson labels them).',
        ],
      },
      {
        heading: 'Divider loading: Thévenin explains the missing 33%',
        paragraphs: [
          'Start with the divider you trust. 5 V across two 10 kΩ resistors, node in the middle: V = 5 × 10/(10 + 10) = 2.500 V. The app\u2019s MNA solver agrees: 2.500 V, divider current 0.250 mA. Now connect something to that node — a 10 kΩ load, which might be the next stage\u2019s input, a second divider, or a careless meter. The lower leg is no longer 10 kΩ; it is 10 kΩ ∥ 10 kΩ = (10 × 10)/(10 + 10) = 5 kΩ. The node becomes V = 5 × 5/(10 + 5) = 25/15 = 1.667 V. The solver agrees again: 1.667 V. The reading fell by (1.667 − 2.500)/2.500 = −33.3% — a third of the signal, gone, with every component working perfectly. Nothing failed. The divider was loaded, and loading is arithmetic, not malfunction.',
          'Thévenin\u2019s theorem is the same fact wearing its working clothes. Looking back from the node, the unloaded divider is exactly equivalent to a source of Vth = 2.500 V behind a resistance Rth = 10 kΩ ∥ 10 kΩ = 5 kΩ. Feed a load RL and the node is V = Vth × RL/(Rth + RL) = 2.500 × 10/(5 + 10) = 1.667 V — the same answer, as it must be. The Thévenin view is the one to keep, because it turns every sensor divider into a source you can judge at a glance: the reading is honest only while the load is much bigger than Rth. A 100 kΩ load on this divider would give 2.500 × 100/105 = 2.381 V (−4.8%); the ADC\u2019s own 100 MΩ input resistance from Lesson 8 gives an error too small to name. Loads differ by orders of magnitude, and so do their sins.',
          'Now point the same tool at the LDR divider. Its Thévenin resistance is Rth = R_LDR ∥ 10 kΩ, and it changes with the light: at the 10 lux anchor (R_LDR = 15 kΩ) Rth = (15 × 10)/(15 + 10) = 6.00 kΩ; in darkness (R_LDR = 1 MΩ) Rth = (1000 × 10)/(1000 + 10) ≈ 9.90 kΩ. Both sit inside Lesson 8\u2019s ≤ 10 kΩ source guidance — the dark end only just, 9.90 kΩ against a 10 kΩ line — which is precisely why the free lesson\u2019s 10 kΩ partner works unbuffered, and why a "more sensitive" 100 kΩ partner would not be an honest design without a buffer or a settling capacitor: at dark its Rth would approach 100 kΩ, ten times the guidance, and the ADC would read its own sampling transient instead of the sensor. Sensitivity you cannot sample truthfully is not sensitivity.',
        ],
      },
      {
        heading: 'The LDR divider, re-derived — and what its counts really promise',
        paragraphs: [
          'Rebuild free Lesson 11\u2019s table from the divider equation, because in this lesson nothing is quoted without being derived. Node voltage V = 5 × 10 kΩ/(R_LDR + 10 kΩ); count = floor(V × 1024/5). Bright, R_LDR = 946 Ω: V = 5 × 10/10.946 = 4.568 V, count = floor(4.568 × 204.8) = 935. Room light, 3768 Ω: V = 5 × 10/13.768 = 3.632 V, count 743. The datasheet anchor, 10 lux midpoint cell 15 kΩ: V = 5 × 10/25 = 2.000 V, count 409. Dim, 59.7 kΩ: V = 5 × 10/69.7 = 0.717 V, count 146. Dark, 1 MΩ: V = 5 × 10/1010 = 0.050 V, count 10. The MNA solver reproduces all five points exactly — the same table as the free lesson, because it is the same circuit and the same model.',
          'Hold those counts to Lesson 8\u2019s standard of honesty: a count is a band one LSB (4.88 mV) wide, not a point. Count 409 promises only that the node lay in [409 × 4.88 mV, 410 × 4.88 mV) ≈ [1.996, 2.001) V. And the step from count to light level passes through the gamma model — R(L) = 15 kΩ × (L/10)^(−0.6) — whose inputs are a datasheet range (10–20 kΩ at 10 lux), not a constant. So the honest chain of claims is: counts are exact arithmetic; resistances derived from counts are exact divider algebra; lux figures are model estimates that move from part to part. A reading is honest when each claim in the chain is labelled with the strength it actually has — which is this lesson\u2019s title, operationalised.',
        ],
      },
      {
        heading: 'Pull-ups: a resistor with two enemies',
        paragraphs: [
          'A pull-up resistor holds a line at the rail until something — a button, an open-drain output, a sensor — pulls it down. Sizing it is a fight between two enemies. Too SMALL: when the line is pulled low, the resistor pours current straight into the pulling device, I = V/R, wasting power and eventually exceeding what that device can sink while still holding the line at a valid LOW. Too LARGE: the line\u2019s own capacitance must charge through that big resistance every time the line is released, and the slow RC rise eats the timing budget — the line arrives late, or never quite arrives.',
          'The app\u2019s audited Component Library works this exact problem for an I2C bus, and its window is the one to cite and reuse: Rp(min) = (3.3 − 0.4) V / 3 mA = 967 Ω, set by the sink limit — below 967 Ω a device pulling the line low would have to sink more than 3 mA to hold 0.4 V. Rp(max) = 1000 ns / (0.8473 × 100 pF) ≈ 11.8 kΩ, set by the rise-time budget — above 11.8 kΩ the line (100 pF of bus capacitance) rises too slowly for the 1000 ns standard-mode limit, the 0.8473 factor being the RC rise between the logic thresholds. Inside the window, 4.7 kΩ is the classic choice, and the Library\u2019s figure checks out by hand: rise time ≈ 0.8473 × 4700 × 100 pF = 398 ns, comfortably inside 1000 ns, while its sink current at 3.3 V is 3.3/4700 ≈ 0.70 mA, comfortably under 3 mA. Both enemies, beaten with margin — that is what "inside the window" means.',
          'The same two-enemy logic sizes every pull-up you will ever meet, even where the numbers differ: a button input on a long wire (smaller resistor, more noise immunity, more current when pressed), the Uno\u2019s internal pull-ups (a fixed, weak class value — convenient for a tidy button, useless where rise time or noise matters), a DHT11-style data line (its datasheet\u2019s 5 kΩ-class recommendation from free Lesson 12 lives inside this same window). Learn the window\u2019s shape — a floor set by sink current, a ceiling set by rise time — and each new datasheet is just new numbers for an old argument.',
        ],
      },
      {
        heading: 'Thresholds and hysteresis: deciding without flickering',
        paragraphs: [
          'A threshold converts a count into a decision, so choose it as a physical quantity, not a round number. Free Lesson 11 already did this conversion for its night light, and we reuse it exactly: count 200 ⇔ R_LDR = 10 kΩ × (1024/200 − 1) = 41.2 kΩ (≈ 1.9 lux, gamma-model estimate); count 300 ⇔ R_LDR = 10 kΩ × (1024/300 − 1) = 24.1 kΩ (≈ 4.5 lux estimate). A threshold written in counts is secretly a resistance, and secretly a light level — the honest designer can say all three, with the lux labelled an estimate.',
          'One threshold is a hairline, and a real signal hovers on hairlines. The free lesson\u2019s computed dusk trace (320, 280, 240, 260, 230, 270, 190, 220, 180, 310) crosses a single 250 line six times — six lamp changes, visible flicker, from honest sensor data. Two thresholds with a hold-between rule — ON below 200, OFF above 300, keep the previous state between — change the lamp exactly twice on the same data. The 100-count gap is the hysteresis band, and its width is a design choice with a floor: it must be wider than the noise on the reading (which the next section quantifies), or noise alone will walk the signal across both edges. Hysteresis narrower than your noise is decoration.',
          'Place the band where the physics lives, then calibrate: thresholds are starting points derived from a midpoint datasheet cell, and the real part in the real room will sit somewhere in its 10–20 kΩ spread. The professional finish from the free lesson stands: read the actual dusk counts on Serial (the sketch in this lesson prints them), and centre your band on the room\u2019s truth, keeping the gap. A threshold you calibrated beats a threshold you copied — including ours.',
        ],
      },
      {
        heading: 'Noise: averaging in code vs filtering in copper',
        paragraphs: [
          'Two tools, two different promises. SOFTWARE AVERAGING: take N samples and mean them. For random, independent noise, the mean\u2019s noise falls by √N: the sketch\u2019s 16 samples cut σ by √16 = 4×. The cost is time and blindness: 16 conversions at ≈ 104 µs each (Lesson 8) is ≈ 1.7 ms per reported value — nothing for a light sensor, a real budget for a fast one — and averaging cannot remove anything that is not random. A steady loading error (the −33.3% of the earlier section) averages to itself, perfectly, forever. A slow drift averages into a slower lie. Averaging is a noise tool, not an error tool.',
          'HARDWARE RC FILTERING: a resistor and capacitor at the node low-pass the signal before the ADC sees it. With R = 10 kΩ and C = 100 nF: the time constant is τ = RC = 10000 × 100×10⁻⁹ = 1.00 ms, and the cutoff is fc = 1/(2πRC) = 1/(2π × 1.00×10⁻³) = 159.15 Hz ≈ 159 Hz. Signals well below 159 Hz pass; faster wobble is attenuated in the copper, whether or not the code is running, with no conversion budget spent. On a divider node the filter resistor is often the divider\u2019s own Thévenin resistance working with a capacitor to ground — which is also why a capacitor at a high-Rth node (Lesson 8\u2019s ≤ 10 kΩ discussion) doubles as the ADC\u2019s charge reservoir. The honest costs: the filter also slows genuine signal changes (a step needs ≈ 5τ = 5 ms to settle to under 1%), and it cannot fix a DC error either — loading passes through at full strength, since at DC the capacitor is an open circuit and the divider beneath it is unchanged.',
          'So the decision procedure is: fix DC errors in the circuit (loading, divider choice, pull-up window — no filter or average touches them); kill fast random noise with whichever of RC or averaging fits the signal\u2019s speed and the code\u2019s budget, or both; and set the hysteresis band wider than the noise that remains. The sketch below does its part — 16-sample averaging plus the 200/300 band, printing raw beside averaged so you can watch the noise shrink by about the promised 4× — and the lesson\u2019s verification is stated as plainly as the free course\u2019s: the sketch is compile-verified with arduino-cli for the Uno (2698 bytes of flash, 188 bytes of globals); the divider points and the loading case were simulated on the app\u2019s MNA solver and match free Lesson 11\u2019s table and the hand arithmetic exactly; the filter and averaging figures are computed. All results are simulated/computed — not bench-verified.',
        ],
        code: `// P1S6_HonestSensor - read an LDR honestly: average it, then decide.
// Paid Lesson P1-6: Reading Sensors Honestly.
//
// Wiring (exactly the free Lesson 11 divider):
//   5 V -> LDR (GL5528) -> A0 node -> 10 kohm -> GND
//   D9 -> 220 ohm -> LED -> GND   (the lamp this sketch controls)
// Bright light makes the LDR small, so the node sits near 5 V and the
// count is high; darkness makes the LDR huge and the count falls.
// Simulated reference points for this divider (free Lesson 11 model):
// bright (946 ohm) count 935, room (3768 ohm) 743, 10 lux (15 kohm)
// 409, dim (59.7 kohm) 146, dark (1 Mohm) 10.
//
// Two honesty tools from the lesson:
//  1) AVERAGING: every reported value is the mean of 16 samples.
//     Averaging 16 independent samples cuts random noise by
//     sqrt(16) = 4x - it does NOT fix a wrong divider or a bad
//     threshold, and the raw single sample is printed beside the
//     average so you can see the noise it removed.
//  2) HYSTERESIS: the lamp turns ON below 200 counts and OFF above
//     300 counts, and holds its state between them (the free Lesson 11
//     thresholds: 200 = LDR 41.2 kohm, 300 = LDR 24.1 kohm), so a
//     hovering dusk reading cannot flicker the lamp.

const int ldrPin = A0;
const int ledPin = 9;
const int onLevel = 200;     // counts: darker than this -> lamp on
const int offLevel = 300;    // counts: brighter than this -> lamp off
const int SAMPLES = 16;      // averaging depth: noise / sqrt(16) = /4

int readAveraged() {
  long sum = 0;
  for (int i = 0; i < SAMPLES; i++) {
    sum += analogRead(ldrPin);
  }
  return (int)(sum / SAMPLES);
}

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
  Serial.println(F("P1S6 HonestSensor: raw vs 16-sample average"));
}

void loop() {
  int raw = analogRead(ldrPin);        // one single, noisy sample
  int averaged = readAveraged();       // the value decisions use

  if (averaged < onLevel) {
    digitalWrite(ledPin, HIGH);        // properly dark: lamp on
  } else if (averaged > offLevel) {
    digitalWrite(ledPin, LOW);         // properly bright: lamp off
  }
  // Between 200 and 300: hold the previous state (hysteresis band).

  Serial.print(F("raw="));
  Serial.print(raw);
  Serial.print(F("  averaged="));
  Serial.print(averaged);
  Serial.print(F("  lamp="));
  Serial.println(digitalRead(ledPin) == HIGH ? F("ON") : F("OFF"));
  delay(500);
}`,
      },
    ],
    diagrams: [
      {
        id: 'p1-l6-divider-loading',
        title: 'Divider loading: the same divider, unloaded and loaded',
        caption:
          'Our own diagram specification, drawn as a pair: a 10 kΩ/10 kΩ divider alone (node 2.500 V) and the same divider with a 10 kΩ load across its lower leg (node 1.667 V, −33.3%). The Thévenin equivalent — 2.500 V behind 5 kΩ — is printed between them, because it is the bridge: any load\u2019s effect can be predicted from V = Vth × RL/(Rth + RL) before anything is connected.',
        elements: [
          '5 V rail',
          'Top resistor 10 kΩ',
          'Bottom resistor 10 kΩ',
          'Load resistor 10 kΩ (connected across the lower leg in the loaded drawing)',
          'Node A (the measured node) with a voltmeter symbol',
          'Thévenin equivalent source: 2.500 V in series with 5 kΩ',
        ],
        connections: [
          'Unloaded: 5 V → 10 kΩ → node A → 10 kΩ → GND; node A to the meter only',
          'Loaded: same, plus 10 kΩ from node A → GND (lower leg becomes 10 kΩ ∥ 10 kΩ = 5 kΩ)',
          'Thévenin panel: 2.500 V source → 5 kΩ → load terminal, ground return',
        ],
        labels: [
          'Unloaded node: 2.500 V (divider current 0.250 mA)',
          'Loaded node: 1.667 V (−33.3%)',
          'Vth = 2.500 V, Rth = 5 kΩ',
          'Loaded check: 2.500 × 10/(5 + 10) = 1.667 V — both methods agree',
        ],
        formula: 'V_loaded = Vth × RL / (Rth + RL) · Rth = R1 ∥ R2 · here 2.500 × 10/(5 + 10) = 1.667 V',
      },
      {
        id: 'p1-l6-ldr-divider-thevenin',
        title: 'The LDR divider as a Thévenin source',
        caption:
          'Free Lesson 11\u2019s divider (5 V → LDR → A0 node → 10 kΩ → GND) redrawn as what the ADC actually faces: a light-dependent source whose Thévenin resistance runs from 6.00 kΩ at the 10 lux anchor to ≈ 9.90 kΩ in darkness — inside, but at darkness only just inside, the ≤ 10 kΩ source guidance of free Lesson 8.',
        elements: [
          '5 V rail',
          'GL5528 LDR (946 Ω bright … 1 MΩ dark, free Lesson 11 model)',
          'Fixed partner resistor 10 kΩ',
          'A0 node',
          'Optional filter capacitor 100 nF from node to GND (fc ≈ 159 Hz with Rth 10 kΩ class)',
        ],
        connections: [
          '5 V → LDR → A0 node → 10 kΩ → GND',
          '100 nF from A0 node → GND (optional RC filtering)',
          'A0 node → ADC input (100 MΩ — a negligible load, per Lesson 8)',
        ],
        labels: [
          'Bright 946 Ω → 4.568 V → 935 counts',
          '10 lux 15 kΩ → 2.000 V → 409 counts',
          'Dark 1 MΩ → 0.050 V → 10 counts',
          'Rth: 6.00 kΩ at 10 lux; ≈ 9.90 kΩ dark (guidance ≤ 10 kΩ)',
          'Thresholds: ON below 200 (41.2 kΩ), OFF above 300 (24.1 kΩ)',
        ],
        formula: 'count = floor(1024 × 10 kΩ / (R_LDR + 10 kΩ)) · Rth = R_LDR ∥ 10 kΩ',
      },
    ],
    workedExamples: [
      {
        title: 'Predict, then check: the loaded divider, two ways',
        given: [
          'Divider: 5 V, top 10 kΩ, bottom 10 kΩ',
          'Load: 10 kΩ connected across the lower leg (the next stage\u2019s input)',
          'Unloaded node (hand and MNA agree): 2.500 V, divider current 0.250 mA',
        ],
        steps: [
          'Step 1 — direct method: the load parallels the lower leg: 10 kΩ ∥ 10 kΩ = (10 × 10)/(10 + 10) = 5 kΩ. New node: V = 5 × 5/(10 + 5) = 25/15 = 1.667 V.',
          'Step 2 — Thévenin method: Vth = 2.500 V (the unloaded node), Rth = 10 kΩ ∥ 10 kΩ = 5 kΩ. Loaded: V = 2.500 × 10/(5 + 10) = 25/15 = 1.667 V. Same answer — the methods are the same circuit.',
          'Step 3 — the error, stated as a number: (1.667 − 2.500)/2.500 × 100% = −33.3%. One third of the signal was spent on the load.',
          'Step 4 — verify by simulation: the app\u2019s MNA solver returns node 1.667 V for the loaded circuit (top-resistor current 0.333 mA), matching both hand methods.',
          'Step 5 — the design rule extracted: to keep loading error under about 1%, the load must exceed roughly 100× Rth — here 500 kΩ. The ADC\u2019s 100 MΩ input passes trivially; a second 10 kΩ divider as the "load" never stood a chance.',
        ],
        answer: 'Loaded node 1.667 V by both methods and by MNA simulation — a −33.3% loading error from a 10 kΩ load on a 5 kΩ Thévenin source',
      },
      {
        title: 'Specify the noise treatment for the night-light node',
        given: [
          'Signal: LDR divider, changes over seconds (dusk) — speed is not scarce',
          'Noise on raw counts at a fixed light level: random, a few counts peak-to-peak (class behaviour for an unshielded divider node)',
          'Tools available: 16-sample averaging (sketch), RC 10 kΩ × 100 nF at the node, hysteresis band 200/300',
          'ADC conversion ≈ 104 µs (free Lesson 8)',
        ],
        steps: [
          'Step 1 — averaging\u2019s offer: 16 samples cut random noise σ by √16 = 4×. Cost: 16 × 104 µs ≈ 1.7 ms per reported value — irrelevant at dusk speeds. Verdict: take it.',
          'Step 2 — the RC offer: τ = 10000 × 100×10⁻⁹ = 1.00 ms; fc = 1/(2π × 1.00×10⁻³) = 159.15 Hz ≈ 159 Hz. It would strip fast interference before conversion, but genuine changes settle in ≈ 5τ = 5 ms — also irrelevant here. Verdict: optional; add it if the node wire runs near noisy loads.',
          'Step 3 — what neither fixes: a 10 kΩ load hung on the node would still cost −33.3% (DC passes both tools untouched), and a threshold placed on the wrong resistance stays wrong. Circuit errors are fixed in the circuit.',
          'Step 4 — close the loop with hysteresis: after averaging, residual noise is a count or two; the 100-count band exceeds it by two orders of magnitude, so the lamp cannot be flickered by noise — only by genuine crossings, exactly the free lesson\u2019s 2-changes trace behaviour.',
        ],
        answer: 'Average 16 samples (noise ÷ 4, ≈ 1.7 ms cost), RC optional at fc ≈ 159 Hz, 100-count hysteresis band ≫ residual noise — and loading/threshold errors fixed in the circuit, where they live',
      },
    ],
    troubleshooting: [
      {
        symptom: 'Readings sit consistently well below the divider equation\u2019s prediction (e.g. 1.67 V where 2.50 V was designed)',
        likelyCause: 'Loading: something connected to the node — another stage, a low-value pull-down, a second divider — is comparable to the divider\u2019s Thévenin resistance and is dragging the node down',
        fix: 'Compute Rth (R1 ∥ R2), list every resistance from the node to anywhere, and parallel them honestly; raise the divider\u2019s resistances only if the ADC source guidance (≤ 10 kΩ at the pin) still holds, or buffer the node',
      },
      {
        symptom: 'Counts jitter by several counts at a steady light level, and a single-threshold output flickers',
        likelyCause: 'Random noise on a high-Rth node with no averaging, no filtering, and a hairline threshold — three small omissions stacking',
        fix: 'Average (16 samples → noise ÷ 4), consider 100 nF at the node (fc ≈ 159 Hz with a 10 kΩ-class source), and give the decision a hysteresis band wider than the remaining jitter — all three, in the circuit\u2019s own terms',
      },
      {
        symptom: 'An I2C sensor intermittently fails to acknowledge, worse with longer wires',
        likelyCause: 'The pull-up is too large for the bus capacitance — the rise time has eaten the timing budget (the window\u2019s ceiling, 11.8 kΩ for 100 pF at standard mode, is being exceeded in effect as capacitance grows)',
        fix: 'Move the pull-up down inside the audited window (4.7 kΩ is the classic in-window choice, 398 ns rise at 100 pF) and stay above the 967 Ω sink floor; shorten or re-route the bus if capacitance is the real problem',
      },
      {
        symptom: 'Averaging is enabled and readings are smooth — but steadily wrong by a fixed percentage',
        likelyCause: 'A DC error is being averaged, not noise: divider loading, a wrong partner resistor, or the rail (Vref) itself sitting off 5 V — averaging preserves all of them faithfully',
        fix: 'Stop averaging and debug the DC chain with the divider equation and Thévenin: predict the node, compare, find the load or the wrong value; averaging resumes once the mean is worth taking',
      },
    ],
    practiceQuestions: [
      {
        question:
          'A 10 kΩ/10 kΩ divider on 5 V reads 2.500 V unloaded. A 10 kΩ load is connected across its lower leg. What does the node read, what is the percentage error, and what does Thévenin say — in one breath?',
        answer:
          'The lower leg becomes 10 kΩ ∥ 10 kΩ = 5 kΩ, so the node reads 5 × 5/(10 + 5) = 1.667 V — an error of −33.3%. Thévenin says the same thing faster: the divider is a 2.500 V source behind Rth = 5 kΩ, and 2.500 × 10/(5 + 10) = 1.667 V. (MNA-simulated and hand-computed; not bench-verified.)',
      },
      {
        question:
          'For the LDR node you may pick ONE noise treatment this week: 16-sample averaging or a 10 kΩ × 100 nF RC filter. State each one\u2019s number, and name one fault that neither of them can fix.',
        answer:
          'Averaging 16 independent samples cuts random noise σ by √16 = 4× (cost ≈ 16 × 104 µs ≈ 1.7 ms per value). The RC filter has τ = 1.00 ms and fc = 1/(2πRC) ≈ 159 Hz, attenuating faster wobble in hardware. Neither can fix a DC error — divider loading (e.g. −33.3%) or a misplaced threshold passes through both unchanged; those are fixed in the circuit, not in the filtering.',
      },
    ],
    circuitTests: [
      {
        circuit: 'LDR divider at free Lesson 11\u2019s five model points (5 V → LDR → node → 10 kΩ → GND; R_LDR = 946 Ω, 3768 Ω, 15 kΩ, 59.7 kΩ, 1 MΩ)',
        method: 'MNA simulation (app solver)',
        expected: 'Node/counts 4.568 V/935, 3.632 V/743, 2.000 V/409, 0.717 V/146, 0.050 V/10 — hand: V = 5 × 10 kΩ/(R_LDR + 10 kΩ), count = floor(V × 1024/5); identical to free Lesson 11\u2019s table',
        simulated: '4.568 V/935, 3.632 V/743, 2.000 V/409, 0.717 V/146, 0.050 V/10 (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Divider loading: 10 kΩ/10 kΩ divider on 5 V, unloaded vs a 10 kΩ load across the lower leg',
        method: 'MNA simulation (app solver)',
        expected: 'Unloaded 2.500 V; loaded 1.667 V (−33.3%) — hand both ways: lower leg 10 kΩ ∥ 10 kΩ = 5 kΩ → 5 × 5/15 = 1.667 V; Thévenin 2.500 × 10/(5 + 10) = 1.667 V',
        simulated: 'Unloaded node 2.500 V; loaded node 1.667 V (MNA) — simulated, not bench-verified',
        verdict: 'PASS',
      },
      {
        circuit: 'Noise treatment figures: RC filter 10 kΩ × 100 nF at the node; 16-sample averaging; pull-up window from the audited Component Library',
        method: 'Computed trace + datasheet scrutiny',
        expected: 'τ = RC = 1.00 ms, fc = 1/(2πRC) = 159.15 Hz ≈ 159 Hz; averaging cuts noise σ by √16 = 4×; pull-up window 967 Ω (sink floor) to 11.8 kΩ (rise-time ceiling), 4.7 kΩ inside it at 398 ns rise for 100 pF',
        simulated: 'fc computed 159.15 Hz; σ ÷ 4 for 16 samples; window values as cited from the app\u2019s audited Component Library worked example — computed/cited, not bench-verified',
        verdict: 'PASS',
      },
    ],
  },
};
