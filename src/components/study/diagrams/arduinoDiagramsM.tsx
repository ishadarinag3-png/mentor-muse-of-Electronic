import React from 'react';

/**
 * Arduino diagrams M — Lesson 14 (servo + relay + buzzer wiring, and
 * the servo pulse-frame process). Bench palette and helpers copied
 * from arduinoDiagramsK.tsx: panels #0B2016/#10291C, edge #1E4634,
 * ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399.
 * viewBox 720 wide, fonts >= 16, values ONLY from the brief (servo
 * D9, nominal band 1000/1500/2000 µs in a 20 ms frame = 5.00/7.50/
 * 10.00%; library defaults 544/2400/1500 µs; relay stage D7: base
 * 4.300 mA via 1 kΩ, coil 68.571 mA at 4.8 V, pull-in 3.75 V, forced
 * β ≈ 16; buzzer stage D8: 28.743 mA ≤ 30 mA; servo power typical
 * 300 mA moving / 700 mA stalled vs 500 mA USB polyfuse), §12 honesty
 * note at the bottom. Registry IDs:
 * ard-d-servo-buzzer-relay-wiring, ard-p-servo-pulse-frame.
 * SAFETY: relay contacts drawn for low-voltage DC demo loads only.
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

/* ---------------- L14: servo + relay + buzzer wiring (ard-d-servo-buzzer-relay-wiring) ---------------- */

export const ServoBuzzerRelayWiringDiagram: React.FC = () => (
  <Svg title="ard-d-servo-buzzer-relay-wiring: an SG90 servo with brown to ground, red to the 5 volt rail or an external 5 volt supply with common ground, orange signal to D9; a relay driver stage on D7 with a 1 kilohm base resistor, transistor, flyback diode across the 70 ohm coil and Form C contacts for low-voltage DC demo loads only; and an active buzzer driver stage on D8" h={790}>
    <Title>Servo + relay + buzzer — pins signal, transistors switch</Title>
    <Arrow id="m-arr" />
    {/* +5 V rail */}
    <line x1="60" y1="88" x2="660" y2="88" stroke={ROSE} strokeWidth="3.5" />
    <text x="60" y="74" fontSize="17" fontWeight="700" fill={ROSE}>+5 V rail — the loads are powered from here</text>
    {/* Servo body */}
    <rect x="40" y="120" width="250" height="110" rx="12" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="165" y="148" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>SG90 SERVO</text>
    <circle cx="66" cy="168" r="6" fill="#8D6E63" />
    <text x="80" y="174" fontSize="16" fill={INK}>brown → GND</text>
    <circle cx="66" cy="193" r="6" fill={ROSE} />
    <text x="80" y="199" fontSize="16" fill={INK}>red → +5 V</text>
    <circle cx="66" cy="218" r="6" fill={COPPER} />
    <text x="80" y="224" fontSize="16" fill={INK}>orange → signal D9</text>
    {/* servo signal wire to Uno D9 */}
    <line x1="290" y1="160" x2="520" y2="160" stroke={WIRE} strokeWidth="3.5" />
    <text x="405" y="148" textAnchor="middle" fontSize="16" fill={COPPER}>signal only — never power</text>
    {/* servo power: red up the x=330 bus to the rail; brown down the same bus to ground */}
    <line x1="330" y1="185" x2="330" y2="560" stroke={WIRE} strokeWidth="3" />
    <line x1="290" y1="185" x2="330" y2="185" stroke={WIRE} strokeWidth="3.5" />
    <line x1="330" y1="88" x2="330" y2="185" stroke={WIRE} strokeWidth="3" />
    <circle cx="330" cy="185" r="5" fill={ROSE} />
    <line x1="290" y1="210" x2="330" y2="210" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="330" cy="210" r="5" fill={INK} />
    <text x="342" y="240" fontSize="16" fill={DIM}>or external 5 V supply —</text>
    <text x="342" y="262" fontSize="16" fill={DIM}>its ground MUST join this ground</text>
    {/* Relay coil + flyback diode */}
    <rect x="300" y="120" width="110" height="36" fill={PANEL} stroke={EMERALD} strokeWidth="2.5" />
    <text x="355" y="136" textAnchor="middle" fontSize="16" fontWeight="700" fill={EMERALD}>RELAY COIL</text>
    <text x="355" y="152" textAnchor="middle" fontSize="16" fill={DIM}>70 Ω · 5 V</text>
    <line x1="355" y1="88" x2="355" y2="120" stroke={WIRE} strokeWidth="3.5" />
    <line x1="355" y1="103" x2="430" y2="103" stroke={WIRE} strokeWidth="3" />
    <line x1="355" y1="156" x2="355" y2="173" stroke={WIRE} strokeWidth="3" />
    <line x1="355" y1="173" x2="430" y2="173" stroke={WIRE} strokeWidth="3" />
    <line x1="430" y1="103" x2="430" y2="122" stroke={WIRE} strokeWidth="3" />
    <path d="M430 122 L419 140 L441 140 Z" fill={DARK} stroke={EMERALD} strokeWidth="2.5" />
    <line x1="418" y1="148" x2="442" y2="148" stroke={EMERALD} strokeWidth="3" />
    <line x1="430" y1="148" x2="430" y2="173" stroke={WIRE} strokeWidth="3" />
    <text x="448" y="142" fontSize="16" fill={EMERALD}>flyback diode</text>
    <text x="448" y="164" fontSize="16" fill={DIM}>band to the 5 V side</text>
    {/* relay transistor */}
    <line x1="355" y1="173" x2="355" y2="205" stroke={WIRE} strokeWidth="3.5" />
    <rect x="300" y="205" width="110" height="46" rx="8" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="355" y="226" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>NPN transistor</text>
    <text x="355" y="246" textAnchor="middle" fontSize="16" fill={DIM}>the pin’s strong finger</text>
    <line x1="355" y1="251" x2="355" y2="560" stroke={WIRE} strokeWidth="3" />
    {/* relay base feed from Uno D7 */}
    <rect x="430" y="216" width="48" height="24" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="454" y="208" textAnchor="middle" fontSize="16" fill={DIM}>1 kΩ</text>
    <line x1="410" y1="228" x2="430" y2="228" stroke={WIRE} strokeWidth="3.5" />
    <line x1="478" y1="228" x2="500" y2="228" stroke={WIRE} strokeWidth="3.5" />
    <line x1="500" y1="228" x2="500" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <line x1="500" y1="250" x2="520" y2="250" stroke={WIRE} strokeWidth="3.5" />
    {/* Buzzer + its transistor */}
    <circle cx="165" cy="330" r="28" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    <text x="165" y="326" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>BUZZER</text>
    <text x="165" y="348" textAnchor="middle" fontSize="16" fill={DIM}>active · +</text>
    <line x1="165" y1="302" x2="165" y2="262" stroke={WIRE} strokeWidth="3.5" />
    <line x1="165" y1="262" x2="300" y2="262" stroke={WIRE} strokeWidth="3.5" />
    <line x1="300" y1="88" x2="300" y2="262" stroke={WIRE} strokeWidth="3" />
    <circle cx="300" cy="262" r="5" fill={ROSE} />
    <text x="40" y="290" fontSize="16" fill={DIM}>buzzer top terminal → 5 V rail</text>
    <line x1="165" y1="358" x2="165" y2="390" stroke={WIRE} strokeWidth="3.5" />
    <rect x="110" y="390" width="110" height="46" rx="8" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="165" y="411" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>NPN transistor</text>
    <text x="165" y="431" textAnchor="middle" fontSize="16" fill={DIM}>same stage again</text>
    <line x1="165" y1="436" x2="165" y2="560" stroke={WIRE} strokeWidth="3" />
    {/* buzzer base feed from Uno D8 */}
    <rect x="240" y="401" width="48" height="24" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="264" y="393" textAnchor="middle" fontSize="16" fill={DIM}>1 kΩ</text>
    <line x1="220" y1="413" x2="240" y2="413" stroke={WIRE} strokeWidth="3.5" />
    <line x1="288" y1="413" x2="490" y2="413" stroke={WIRE} strokeWidth="3.5" />
    <line x1="490" y1="300" x2="490" y2="413" stroke={WIRE} strokeWidth="3.5" />
    <line x1="490" y1="300" x2="520" y2="300" stroke={WIRE} strokeWidth="3.5" />
    {/* Uno */}
    <rect x="520" y="130" width="160" height="240" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="600" y="122" textAnchor="middle" fontSize="16" fill={DIM}>the pins give signals only:</text>
    <text x="536" y="165" fontSize="17" fontWeight="700" fill={COPPER}>D9 · servo</text>
    <text x="536" y="255" fontSize="17" fontWeight="700" fill={EMERALD}>D7 · relay</text>
    <text x="536" y="305" fontSize="17" fontWeight="700" fill={VIOLET}>D8 · buzzer</text>
    <text x="600" y="345" textAnchor="middle" fontSize="16" fill={DIM}>each pin: 4.300 mA</text>
    <text x="600" y="367" textAnchor="middle" fontSize="16" fill={DIM}>of base current</text>
    {/* Relay contacts */}
    <rect x="520" y="410" width="160" height="96" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="600" y="434" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>CONTACTS · Form C</text>
    <circle cx="548" cy="464" r="5" fill={INK} />
    <text x="530" y="452" fontSize="16" fill={DIM}>COM</text>
    <line x1="548" y1="464" x2="592" y2="452" stroke={INK} strokeWidth="3" />
    <circle cx="600" cy="450" r="5" fill={GREEN} />
    <text x="610" y="455" fontSize="16" fill={GREEN}>NO</text>
    <circle cx="600" cy="482" r="5" fill={DIM} />
    <text x="610" y="487" fontSize="16" fill={DIM}>NC</text>
    <text x="40" y="530" fontSize="17" fontWeight="700" fill={ROSE}>Relay contacts: low-voltage DC demo loads ONLY — mains is out of scope.</text>
    {/* ground line */}
    <line x1="60" y1="560" x2="620" y2="560" stroke={WIRE} strokeWidth="3" />
    <Gnd x={330} y={560} />
    <text x="358" y="578" fontSize="16" fontWeight="700" fill={INK}>GND — all grounds common</text>
    <Gnd x={165} y={560} />
    <Gnd x={355} y={560} />
    <FormulaPanel
      y={600}
      header="DRIVER NUMBERS (MNA-SOLVED)"
      lines={[
        { t: 'Relay stage: base (5 − 0.7) / 1 kΩ = 4.300 mA · coil (5 − 0.2) / 70 Ω = 68.571 mA', b: true },
        { t: 'Coil sees 4.8 V > 3.75 V pull-in · forced β ≈ 16 ⇒ saturation · diode carries ~69 mA at switch-off' },
        { t: 'Buzzer stage: (5 − 0.2) / 167 Ω = 28.743 mA ≤ 30 mA rating — through the driver, never a bare pin' },
        { t: 'Servo power (typical): moving ≈ 250 + 50 = 300 mA < 500 mA USB · stalled ≈ 700 mA ⇒ external 5 V' },
      ]}
    />
    <text x="24" y="774" fontSize="16" fill={DIM}>§12 note: stage currents are MNA-solved and servo currents are typical figures — simulated/computed, not bench-measured.</text>
  </Svg>
);

/* ---------------- L14: servo pulse frame (ard-p-servo-pulse-frame) ---------------- */

export const ServoPulseFrameProcess: React.FC = () => (
  <Svg title="ard-p-servo-pulse-frame: three 20 millisecond servo frames with pulses of 1.0 milliseconds for 0 degrees at 5 percent, 1.5 milliseconds for 90 degrees at 7.5 percent, and 2.0 milliseconds for 180 degrees at 10 percent of the frame" h={560}>
    <Title>The servo frame — width is the angle</Title>
    {/* Row 1: 0 degrees */}
    <text x="24" y="112" fontSize="19" fontWeight="700" fill={COPPER}>0°</text>
    <path d="M210 118 H240 V84 H270 V118 H630" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <text x="255" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>1000 µs · 5.00%</text>
    <text x="420" y="106" textAnchor="middle" fontSize="16" fill={DIM}>the frame repeats every 20 ms (50 Hz)</text>
    {/* Row 2: 90 degrees */}
    <text x="24" y="212" fontSize="19" fontWeight="700" fill={SKY}>90°</text>
    <path d="M210 218 H240 V184 H285 V218 H630" fill="none" stroke={SKY} strokeWidth="3.5" />
    <text x="262" y="166" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>1500 µs · 7.50%</text>
    <text x="460" y="206" textAnchor="middle" fontSize="16" fill={DIM}>centre — the library’s DEFAULT pulse width too</text>
    {/* Row 3: 180 degrees */}
    <text x="24" y="312" fontSize="19" fontWeight="700" fill={GREEN}>180°</text>
    <path d="M210 318 H240 V284 H300 V318 H630" fill="none" stroke={GREEN} strokeWidth="3.5" />
    <text x="270" y="266" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>2000 µs · 10.00%</text>
    <path d="M210 336 V348 M630 336 V348 M210 344 H630" stroke={LINE} strokeWidth="2.5" />
    <text x="420" y="372" textAnchor="middle" fontSize="16" fill={DIM}>one frame = 20 ms — the information lives in a sliver of it</text>
    <FormulaPanel
      y={392}
      header="ANGLE → PULSE (NOMINAL BAND) vs THE LIBRARY"
      lines={[
        { t: 'pulse(θ) = 1000 + (θ/180) × 1000 µs · 45° → 1250 µs (6.25%) · 135° → 1750 µs (8.75%)', b: true },
        { t: 'Servo library defaults differ: MIN 544 / MAX 2400 / DEFAULT 1500 µs — write() maps 0–180° onto 544–2400 µs' },
        { t: 'On AVR the library uses Timer1 ⇒ analogWrite PWM on D9/D10 stops while a servo is attached' },
        { t: 'Pulse widths in this drawing are enlarged for visibility — the labelled µs values are the truth' },
      ]}
    />
    <text x="24" y="544" fontSize="16" fill={DIM}>§12 note: pulse widths are datasheet / library-source values — computed, not bench-measured.</text>
  </Svg>
);
