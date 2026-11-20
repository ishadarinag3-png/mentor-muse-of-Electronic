import React from 'react';

/**
 * Arduino diagrams D — Lesson 5 (sketch anatomy + external LED). Bench
 * palette and helpers copied from chapter7DiagramsA.tsx: panels
 * #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB
 * green #4ADE80/#34D399. viewBox 720 wide, fonts >= 16, values ONLY from
 * the lesson text (220 Ω, Vf ≈ 2.0 V, I ≈ 13.6 mA, delay 500 ms), §12
 * honesty note at the bottom.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
  <svg viewBox={`0 0 720 ${h}`} className="w-full h-auto" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
);

const Arrow: React.FC<{ id: string; color?: string }> = ({ id, color = SKY }) => (
  <defs>
    <marker id={id} markerWidth="10" markerHeight="10" refX="7" refY="3" orient="auto">
      <path d="M0,0 L8,3 L0,6 Z" fill={color} />
    </marker>
  </defs>
);

const Title: React.FC<{ children: string }> = ({ children }) => (
  <g>
    <text x="24" y="36" fontSize="21" fontWeight="700" fill={INK}>{children}</text>
    <path d="M24 50 H696" stroke={EDGE} strokeWidth="2.5" />
  </g>
);

const FormulaPanel: React.FC<{ y: number; header: string; lines: { t: string; c?: string; b?: boolean }[] }> = ({ y, header, lines }) => (
  <g>
    <rect x="24" y={y} width="672" height={44 + lines.length * 26} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 28} fontSize="16" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 58 + i * 26} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 15} y1={y + 10} x2={x + 15} y2={y + 10} />
    <line x1={x - 10} y1={y + 17} x2={x + 10} y2={y + 17} />
    <line x1={x - 5} y1={y + 24} x2={x + 5} y2={y + 24} />
  </g>
);

/* ---------------- L5: sketch flow (ard-p-sketch-flow) ---------------- */

export const SketchFlowProcess: React.FC = () => (
  <Svg title="Sketch flow: power or reset, setup runs once claiming pin 9, loop repeats forever with pin 9 HIGH for 500 milliseconds and LOW for 500 milliseconds" h={712}>
    <Arrow id="ardd-flow" color={GREEN} />
    <Arrow id="ardd-loop" color={COPPER} />
    <Title>setup() once — loop() forever (pin-9 LED)</Title>
    {/* start */}
    <rect x="204" y="70" width="312" height="62" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="96" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>POWER ON / RESET / UPLOAD</text>
    <text x="360" y="120" textAnchor="middle" fontSize="16" fill={DIM}>bootloader finishes, then hands over</text>
    <path d="M360 132 V148" stroke={GREEN} strokeWidth="4" markerEnd="url(#ardd-flow)" />
    {/* setup */}
    <rect x="154" y="156" width="412" height="76" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="184" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>setup() — RUNS EXACTLY ONCE</text>
    <text x="360" y="212" textAnchor="middle" fontSize="16" fill={INK}>pinMode(ledPin, OUTPUT) · claims pin 9</text>
    <path d="M360 232 V248" stroke={GREEN} strokeWidth="4" markerEnd="url(#ardd-flow)" />
    {/* loop container */}
    <rect x="84" y="256" width="552" height="216" rx="14" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <text x="360" y="284" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>loop() — REPEATS FOREVER</text>
    {/* on state */}
    <rect x="112" y="300" width="226" height="96" rx="10" fill={PANEL} stroke={EMERALD} strokeWidth="2" />
    <text x="225" y="330" textAnchor="middle" fontSize="16" fontWeight="700" fill={EMERALD}>digitalWrite HIGH</text>
    <text x="225" y="356" textAnchor="middle" fontSize="16" fill={INK}>pin 9 = 5 V · LED ON</text>
    <text x="225" y="380" textAnchor="middle" fontSize="16" fill={DIM}>delay(500) — hold 500 ms</text>
    <path d="M338 348 H366" stroke={COPPER} strokeWidth="4" markerEnd="url(#ardd-loop)" />
    {/* off state */}
    <rect x="382" y="300" width="226" height="96" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="495" y="330" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>digitalWrite LOW</text>
    <text x="495" y="356" textAnchor="middle" fontSize="16" fill={INK}>pin 9 = 0 V · LED OFF</text>
    <text x="495" y="380" textAnchor="middle" fontSize="16" fill={DIM}>delay(500) — hold 500 ms</text>
    {/* loop-back arrow */}
    <path d="M495 396 V436 H225 V404" stroke={COPPER} strokeWidth="3.5" fill="none" markerEnd="url(#ardd-loop)" />
    <text x="360" y="458" textAnchor="middle" fontSize="16" fill={DIM}>…then loop() starts again — one full cycle = 500 + 500 = 1000 ms</text>
    <text x="360" y="508" textAnchor="middle" fontSize="16" fill={INK}>Rule of thumb: "once, or forever?" — the answer chooses the function.</text>
    <FormulaPanel
      y={528}
      header="THE TWO FUNCTIONS, IN ONE LINE EACH"
      lines={[
        { t: 'setup(): pinMode(ledPin, OUTPUT) — configuration, once.', b: true },
        { t: 'loop(): HIGH 500 ms → LOW 500 ms → repeat. delay() blocks all else.' },
      ]}
    />
    <text x="24" y="700" fontSize="16" fill={DIM}>§12 note: flow per the Arduino execution model; LED current is Lesson 5's computed ≈ 13.6 mA.</text>
  </Svg>
);

/* ---------------- L5: LED wiring (ard-d-led-wiring) ---------------- */

export const LedWiringDiagram: React.FC = () => (
  <Svg title="External LED wiring: Uno pin D9 through a 220 ohm resistor to the LED anode long leg, cathode short leg flat side to GND, current 13.6 milliamps" h={790}>
    <Arrow id="ardd-i" color={COPPER} />
    <Title>Wiring the external LED — D9 → 220 Ω → LED → GND</Title>
    {/* Uno block */}
    <rect x="24" y="120" width="150" height="190" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="99" y="150" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>ARDUINO UNO</text>
    <text x="99" y="200" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>D9</text>
    <text x="99" y="226" textAnchor="middle" fontSize="16" fill={INK}>5 V HIGH</text>
    <text x="99" y="250" textAnchor="middle" fontSize="16" fill={DIM}>0 V LOW</text>
    <text x="99" y="288" textAnchor="middle" fontSize="16" fill={DIM}>GND pin ↓ below</text>
    {/* top wire D9 -> resistor */}
    <line x1="174" y1="196" x2="252" y2="196" stroke={WIRE} strokeWidth="3.5" />
    <path d="M188 184 H238" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ardd-i)" />
    <text x="213" y="168" textAnchor="middle" fontSize="16" fill={COPPER}>I ≈ 13.6 mA →</text>
    {/* resistor horizontal IEC */}
    <rect x="252" y="174" width="96" height="44" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="300" y="160" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R = 220 Ω</text>
    <text x="300" y="242" textAnchor="middle" fontSize="16" fill={DIM}>red-red-brown · drops ≈ 3.0 V</text>
    <line x1="348" y1="196" x2="452" y2="196" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={452} cy={196} color={GREEN} />
    {/* LED symbol: vertical branch down from node */}
    <line x1="452" y1="196" x2="452" y2="252" stroke={WIRE} strokeWidth="3.5" />
    {/* diode triangle + bar */}
    <path d="M428 252 L476 252 L452 286 Z" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <line x1="428" y1="292" x2="476" y2="292" stroke={GREEN} strokeWidth="3" />
    <line x1="452" y1="292" x2="452" y2="330" stroke={WIRE} strokeWidth="3.5" />
    {/* light arrows */}
    <path d="M486 258 L506 238" stroke={COPPER} strokeWidth="3" markerEnd="url(#ardd-i)" />
    <path d="M492 282 L512 262" stroke={COPPER} strokeWidth="3" markerEnd="url(#ardd-i)" />
    <text x="522" y="252" fontSize="16" fontWeight="700" fill={COPPER}>LIGHT</text>
    {/* polarity callouts */}
    <text x="360" y="270" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>ANODE (+)</text>
    <text x="360" y="294" textAnchor="end" fontSize="16" fill={DIM}>long leg · toward pin</text>
    <text x="486" y="316" fontSize="16" fontWeight="700" fill={ROSE}>CATHODE (−)</text>
    <text x="486" y="340" fontSize="16" fill={DIM}>short leg · flat side · toward GND</text>
    <text x="452" y="240" textAnchor="middle" fontSize="16" fill={DIM}>LED drops ≈ 2.0 V (Vf, red)</text>
    {/* ground return */}
    <line x1="452" y1="330" x2="452" y2="368" stroke={WIRE} strokeWidth="3.5" />
    <line x1="452" y1="368" x2="99" y2="368" stroke={WIRE} strokeWidth="3.5" />
    <line x1="99" y1="368" x2="99" y2="310" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={276} y={368} />
    <text x="276" y="420" textAnchor="middle" fontSize="16" fill={DIM}>GND return · 0 V · one series loop, one current</text>
    {/* breadboard strip */}
    <rect x="24" y="440" width="672" height="104" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="470" fontSize="16" fontWeight="700" fill={SKY}>ON THE BREADBOARD — SAME CHAIN, ROW BY ROW</text>
    <text x="44" y="500" fontSize="16" fill={INK}>D9 jumper → row A: resistor leg · resistor other leg → row B: anode</text>
    <text x="44" y="526" fontSize="16" fill={INK}>cathode → its own row → GND jumper. Parts in a row connect; rows do not.</text>
    <FormulaPanel
      y={560}
      header="FORMULA — THE RESISTOR SETS THE CURRENT (OHM'S LAW)"
      lines={[
        { t: 'I = (V_pin − V_f) / R = (5 − 2.0) / 220 ≈ 13.6 mA', b: true },
        { t: 'Check: 13.6 mA < 20 mA per-pin guidance ✓ · resistor power ≈ 0.04 W' },
        { t: 'No resistor = nothing sets the current — never wire an LED without one.' },
      ]}
    />
    <text x="24" y="752" fontSize="16" fill={DIM}>Expected readings are COMPUTED (≈ 3.0 V across R, ≈ 2.0 V across LED) — not bench-tested.</text>
    <text x="24" y="778" fontSize="16" fill={DIM}>§12 note: idealised wiring; real LED Vf varies slightly with the individual LED.</text>
  </Svg>
);
