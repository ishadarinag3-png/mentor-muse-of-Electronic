import React from 'react';

/**
 * Arduino diagrams L — Lesson 13 (HC-SR04 + PIR wiring, and the
 * HC-SR04 echo-timing process). Bench palette and helpers copied from
 * arduinoDiagramsK.tsx: panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox
 * 720 wide, fonts >= 16, values ONLY from the brief (Trig D7, Echo
 * D8, PIR OUT D2, LED D9 with 220 Ω = 13.636 mA; trigger 10 µs,
 * 8 × 40 kHz bursts, 58.31 µs/cm, 100 cm → 5831 µs → 100.5 cm via
 * /58, timeout 30000 µs ≈ 5.2 m; PIR OUT 3.3 V vs VIH min 3.0 V),
 * §12 honesty note at the bottom. Registry IDs:
 * ard-d-hcsr04-pir-wiring, ard-p-hcsr04-echo-timing.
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

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 15} y1={y + 10} x2={x + 15} y2={y + 10} />
    <line x1={x - 10} y1={y + 17} x2={x + 10} y2={y + 17} />
    <line x1={x - 5} y1={y + 24} x2={x + 5} y2={y + 24} />
  </g>
);

/* ---------------- L13: HC-SR04 + PIR wiring (ard-d-hcsr04-pir-wiring) ---------------- */

export const Hcsr04PirWiringDiagram: React.FC = () => (
  <Svg title="ard-d-hcsr04-pir-wiring: an HC-SR04 ultrasonic module with Vcc to 5 volts, Trig to D7, Echo to D8 and GND to ground, a PIR motion sensor with VCC to 5 volts, OUT to D2 and GND to ground, and an LED on D9 through a 220 ohm resistor" h={748}>
    <Title>HC-SR04 + PIR wiring — two sensors, one 5 V rail</Title>
    <Arrow id="l-arr" />
    {/* +5 V rail */}
    <line x1="60" y1="88" x2="660" y2="88" stroke={ROSE} strokeWidth="3.5" />
    <text x="60" y="74" fontSize="17" fontWeight="700" fill={ROSE}>+5 V rail — both modules are powered from here</text>
    {/* HC-SR04 body */}
    <rect x="40" y="120" width="240" height="140" rx="12" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="160" y="146" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>HC-SR04</text>
    <circle cx="110" cy="186" r="26" fill={DARK} stroke={LINE} strokeWidth="2.5" />
    <circle cx="210" cy="186" r="26" fill={DARK} stroke={LINE} strokeWidth="2.5" />
    <text x="110" y="193" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>T</text>
    <text x="210" y="193" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R</text>
    <text x="160" y="240" textAnchor="middle" fontSize="16" fill={DIM}>8 × 40 kHz bursts · range 2 cm–4 m</text>
    {/* HC-SR04 right-edge pin labels */}
    <text x="268" y="160" textAnchor="end" fontSize="16" fontWeight="700" fill={ROSE}>Vcc</text>
    <text x="268" y="190" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>Trig</text>
    <text x="268" y="220" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>Echo</text>
    <text x="268" y="250" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    {/* rail feed bus x=320: Vcc (HC) up, PIR VCC up, GNDs down */}
    <line x1="320" y1="88" x2="320" y2="520" stroke={WIRE} strokeWidth="3" />
    {/* HC Vcc wire */}
    <line x1="280" y1="155" x2="320" y2="155" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="320" cy="155" r="5" fill={ROSE} />
    {/* HC Trig / Echo wires to Uno */}
    <line x1="280" y1="185" x2="520" y2="185" stroke={WIRE} strokeWidth="3.5" />
    <line x1="280" y1="215" x2="520" y2="215" stroke={WIRE} strokeWidth="3.5" />
    <text x="400" y="172" textAnchor="middle" fontSize="16" fill={COPPER}>10 µs trigger pulse out</text>
    <text x="400" y="238" textAnchor="middle" fontSize="16" fill={GREEN}>echo pulse back — width = distance</text>
    {/* HC GND wire to the bus */}
    <line x1="280" y1="245" x2="320" y2="245" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="320" cy="245" r="5" fill={INK} />
    {/* PIR body */}
    <rect x="40" y="300" width="240" height="120" rx="12" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    <text x="160" y="326" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>PIR — motion sensor</text>
    <path d="M75 388 A55 42 0 0 1 185 388 Z" fill={DARK} stroke={LINE} strokeWidth="2.5" />
    <text x="130" y="382" textAnchor="middle" fontSize="16" fill={DIM}>Fresnel</text>
    <text x="130" y="410" textAnchor="middle" fontSize="16" fill={DIM}>dome</text>
    <text x="268" y="335" textAnchor="end" fontSize="16" fontWeight="700" fill={ROSE}>VCC</text>
    <text x="268" y="365" textAnchor="end" fontSize="16" fontWeight="700" fill={VIOLET}>OUT</text>
    <text x="268" y="395" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    {/* PIR VCC wire to the bus */}
    <line x1="280" y1="330" x2="320" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="320" cy="330" r="5" fill={ROSE} />
    <text x="196" y="290" fontSize="16" fill={DIM}>supply 5–12 V · onboard 3.3 V regulator</text>
    {/* PIR GND wire to the bus */}
    <line x1="280" y1="390" x2="320" y2="390" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="320" cy="390" r="5" fill={INK} />
    {/* PIR OUT wire to Uno D2 */}
    <line x1="280" y1="360" x2="460" y2="360" stroke={WIRE} strokeWidth="3.5" />
    <line x1="460" y1="330" x2="460" y2="360" stroke={WIRE} strokeWidth="3.5" />
    <line x1="460" y1="330" x2="520" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <text x="330" y="352" fontSize="16" fill={VIOLET}>OUT: 3.3 V HIGH / 0 V LOW</text>
    {/* Uno */}
    <rect x="520" y="140" width="160" height="260" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="600" y="168" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="536" y="190" fontSize="17" fontWeight="700" fill={COPPER}>D7 · Trig</text>
    <text x="536" y="220" fontSize="17" fontWeight="700" fill={GREEN}>D8 · Echo</text>
    <text x="536" y="335" fontSize="17" fontWeight="700" fill={VIOLET}>D2 · PIR in</text>
    <text x="536" y="390" fontSize="17" fontWeight="700" fill={SKY}>D9 · LED</text>
    <text x="600" y="262" textAnchor="middle" fontSize="16" fill={DIM}>D0/D1 stay empty —</text>
    <text x="600" y="284" textAnchor="middle" fontSize="16" fill={DIM}>Serial reports</text>
    {/* LED branch from D9 */}
    <line x1="460" y1="385" x2="520" y2="385" stroke={WIRE} strokeWidth="3.5" />
    <line x1="460" y1="385" x2="460" y2="428" stroke={WIRE} strokeWidth="3.5" />
    <rect x="442" y="428" width="36" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="486" y="452" fontSize="16" fill={DIM}>220 Ω</text>
    <line x1="460" y1="468" x2="460" y2="478" stroke={WIRE} strokeWidth="3" />
    <path d="M446 478 L474 478 L460 498 Z" fill={DARK} stroke={ROSE} strokeWidth="2.5" />
    <line x1="444" y1="498" x2="476" y2="498" stroke={ROSE} strokeWidth="3" />
    <text x="486" y="494" fontSize="16" fill={ROSE}>red LED</text>
    <line x1="460" y1="498" x2="460" y2="520" stroke={WIRE} strokeWidth="3" />
    {/* ground line */}
    <line x1="90" y1="520" x2="620" y2="520" stroke={WIRE} strokeWidth="3" />
    <Gnd x={320} y={520} />
    <text x="348" y="538" fontSize="16" fontWeight="700" fill={INK}>GND — one common ground</text>
    <Gnd x={460} y={520} />
    <FormulaPanel
      y={560}
      header="NUMBERS THAT RUN THIS BUILD"
      lines={[
        { t: 'Echo: 58.31 µs per cm · 100 cm → 5831 µs → ÷ 58 → 100.5 cm (the +0.5% shortcut bias)', b: true },
        { t: 'Trigger 10 µs · cycle must exceed 60 ms (sketch waits 200 ms) · timeout 30000 µs ⇒ 0 = nothing in range' },
        { t: 'PIR OUT 3.3 V vs VIH min 0.6 × 5 V = 3.0 V → 0.3 V margin ✓ reads HIGH reliably' },
        { t: 'LED branch (5 − 2.0) V / 220 Ω = 13.636 mA · HC-SR04 draws its 15 mA from the rail, never a pin' },
      ]}
    />
    <text x="24" y="732" fontSize="16" fill={DIM}>§12 note: echo times and currents are computed / MNA-solved — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L13: HC-SR04 echo timing (ard-p-hcsr04-echo-timing) ---------------- */

export const Hcsr04EchoTimingProcess: React.FC = () => (
  <Svg title="ard-p-hcsr04-echo-timing: one HC-SR04 measurement in time — a 10 microsecond trigger pulse on D7, eight 40 kilohertz bursts, then an echo pulse on D8 whose width of 5831 microseconds for a 100 centimetre wall is the measurement, converted by dividing by 58 to 100.5 centimetres" h={616}>
    <Title>Echo timing — the pulse width IS the distance</Title>
    {/* Row 1: trigger */}
    <text x="24" y="102" fontSize="17" fontWeight="700" fill={COPPER}>1 · TRIGGER</text>
    <text x="24" y="126" fontSize="16" fill={DIM}>on D7</text>
    <path d="M200 84 H250 V118 H280 V84 H660" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <text x="265" y="142" textAnchor="middle" fontSize="16" fill={COPPER}>10 µs HIGH</text>
    <text x="470" y="106" fontSize="16" fill={DIM}>the sketch’s starting pistol — exactly 10 µs, per the datasheet</text>
    {/* Row 2: burst */}
    <text x="24" y="196" fontSize="17" fontWeight="700" fill={SKY}>2 · BURST</text>
    <text x="24" y="220" fontSize="16" fill={DIM}>from the T can</text>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <path key={i} d={`M${230 + i * 26} 196 V164`} stroke={SKY} strokeWidth="4" />
    ))}
    <text x="470" y="186" fontSize="16" fill={SKY}>8 × 40 kHz bursts</text>
    <text x="470" y="210" fontSize="16" fill={DIM}>ultrasound — far above human hearing</text>
    {/* Row 3: echo */}
    <text x="24" y="290" fontSize="17" fontWeight="700" fill={GREEN}>3 · ECHO</text>
    <text x="24" y="314" fontSize="16" fill={DIM}>on D8</text>
    <path d="M200 272 H300 V306 H620 V272 H680" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <path d="M300 330 V344 M620 330 V344 M300 340 H620" stroke={EMERALD} strokeWidth="2.5" />
    <text x="460" y="368" textAnchor="middle" fontSize="17" fontWeight="700" fill={EMERALD}>Echo HIGH = 5831 µs for a wall at 100 cm</text>
    <text x="460" y="392" textAnchor="middle" fontSize="16" fill={DIM}>pulseIn() times this width — the width is the measurement</text>
    <FormulaPanel
      y={412}
      header="FROM TIME TO CENTIMETRES"
      lines={[
        { t: 'Physics: d = t × c / 2 = 5831 µs × 343 m/s ÷ 2 ≈ 100 cm (sound goes there AND back)', b: true },
        { t: 'Sketch shortcut: 5831 ÷ 58 = 100.5 cm — a uniform +0.5% high, named, not hidden', b: true },
        { t: 'Computed table: 2 cm → 117 µs · 10 → 583 · 25 → 1458 · 50 → 2915 · 200 → 11662 · 400 → 23324 µs' },
        { t: 'Timeout 30000 µs ≈ 5.2 m — beyond the 4 m range, so pulseIn returning 0 honestly = “nothing in range”' },
      ]}
    />
    <text x="24" y="580" fontSize="16" fill={INK}>Then wait: the cycle must exceed 60 ms so late echoes fade — the sketch waits 200 ms before the next ping.</text>
    <text x="24" y="606" fontSize="16" fill={DIM}>§12 note: timings are datasheet values and computed echo widths — simulated, not bench-measured.</text>
  </Svg>
);
