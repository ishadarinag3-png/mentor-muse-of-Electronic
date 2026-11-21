import React from 'react';

/**
 * Arduino diagrams F — Lesson 7 (button with internal pull-up + contact
 * bounce). Bench palette and helpers copied from arduinoDiagramsE.tsx:
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox 720 wide,
 * fonts >= 16, values ONLY from the brief (internal pull-up 20–50 kΩ,
 * pressed current 0.10–0.25 mA, debounce model burst 7 edges / 16 ms,
 * 50 ms stability, accepted at t = 67 ms), §12 honesty note at the bottom.
 * Registry IDs: ard-d-button-pullup-wiring, ard-p-bounce-timing.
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

/* ---------------- L7: button pull-up wiring (ard-d-button-pullup-wiring) ---------------- */

export const ButtonPullupWiringDiagram: React.FC = () => (
  <Svg title="ard-d-button-pullup-wiring: push-button from pin D2 to GND using the internal pull-up resistor of 20 to 50 kilohms shown dashed inside the chip, plus an LED branch on D9 with a 220 ohm resistor; open reads 5 volts HIGH, pressed reads 0 volts LOW at 0.10 to 0.25 milliamps" h={788}>
    <Title>Button wiring — D2 to GND, pull-up inside the chip</Title>
    <Arrow id="f-arr" />
    {/* Uno / chip outline */}
    <rect x="24" y="86" width="196" height="330" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="122" y="116" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO — ATmega328P</text>
    {/* internal pull-up, dashed, inside the chip */}
    <rect x="44" y="132" width="156" height="104" rx="8" fill={DARK} stroke={SKY} strokeWidth="2" strokeDasharray="7 5" />
    <text x="122" y="158" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>INSIDE THE CHIP</text>
    <line x1="62" y1="176" x2="104" y2="176" stroke={WIRE} strokeWidth="3" />
    <rect x="104" y="162" width="52" height="28" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="156" y1="176" x2="182" y2="176" stroke={WIRE} strokeWidth="3" />
    <text x="122" y="214" textAnchor="middle" fontSize="16" fill={DIM}>pull-up 20–50 kΩ</text>
    <text x="122" y="228" textAnchor="middle" fontSize="16" fill={DIM}>to +5 V (dashed)</text>
    <text x="52" y="282" fontSize="16" fill={DIM}>pinMode(D2,</text>
    <text x="52" y="306" fontSize="16" fill={DIM}>INPUT_PULLUP)</text>
    <text x="52" y="348" fontSize="16" fill={DIM}>Sense is inverted:</text>
    <text x="52" y="372" fontSize="16" fontWeight="700" fill={INK}>open = HIGH</text>
    <text x="52" y="396" fontSize="16" fontWeight="700" fill={INK}>pressed = LOW</text>
    {/* D2 wire to button node */}
    <text x="230" y="146" fontSize="17" fontWeight="700" fill={SKY}>D2</text>
    <line x1="220" y1="176" x2="430" y2="176" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="430" cy="176" r="6" fill={SKY} />
    <text x="430" y="156" textAnchor="middle" fontSize="16" fill={DIM}>input node</text>
    {/* button: fixed contact, moving blade, push cap */}
    <line x1="430" y1="176" x2="430" y2="238" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="430" cy="246" r="5" fill={INK} />
    <line x1="430" y1="246" x2="492" y2="222" stroke={COPPER} strokeWidth="3.5" />
    <circle cx="500" cy="246" r="5" fill={INK} />
    <rect x="438" y="196" width="46" height="18" rx="6" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
    <text x="524" y="240" fontSize="16" fontWeight="700" fill={COPPER}>push-button</text>
    <text x="524" y="264" fontSize="16" fill={DIM}>pressing joins</text>
    <text x="524" y="288" fontSize="16" fill={DIM}>the node to GND</text>
    <line x1="500" y1="246" x2="500" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="430" y1="330" x2="500" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="465" y1="330" x2="465" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={500} y={330} />
    <text x="524" y="342" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    {/* LED branch on D9 */}
    <text x="230" y="410" fontSize="17" fontWeight="700" fill={GREEN}>D9</text>
    <line x1="220" y1="436" x2="272" y2="436" stroke={WIRE} strokeWidth="3.5" />
    <rect x="272" y="416" width="84" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="314" y="406" textAnchor="middle" fontSize="16" fill={DIM}>220 Ω</text>
    <line x1="356" y1="436" x2="430" y2="436" stroke={WIRE} strokeWidth="3.5" />
    <path d="M430 418 L430 454 L462 436 Z" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <line x1="468" y1="418" x2="468" y2="454" stroke={GREEN} strokeWidth="3" />
    <path d="M456 428 L472 414" stroke={COPPER} strokeWidth="2.5" />
    <path d="M468 432 L484 418" stroke={COPPER} strokeWidth="2.5" />
    <line x1="468" y1="436" x2="560" y2="436" stroke={WIRE} strokeWidth="3.5" />
    <line x1="560" y1="436" x2="560" y2="452" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={560} y={452} />
    <text x="486" y="428" fontSize="16" fill={DIM}>LED</text>
    <text x="584" y="442" fontSize="16" fill={DIM}>≈ 13.6 mA</text>
    <text x="584" y="466" fontSize="16" fill={DIM}>when on</text>
    <FormulaPanel
      y={512}
      header="THE TWO STATES — READ THE PIN, NOT THE BUTTON"
      lines={[
        { t: 'Button OPEN: node = 5.0 V → reads HIGH · current ≈ 0 mA', b: true },
        { t: 'Button PRESSED: node = 0 V → reads LOW · current 0.10–0.25 mA', b: true },
        { t: 'Pressed current = 5 V ÷ pull-up: 0.250 mA (20 kΩ) · 0.143 mA (35 kΩ) · 0.100 mA (50 kΩ)' },
        { t: 'An external 10 kΩ pull-down instead would draw 0.500 mA while pressed.' },
      ]}
    />
    <text x="24" y="724" fontSize="16" fill={DIM}>Avoid pin 13 as this input: its onboard LED holds it near 1.7 V with the pull-up on.</text>
    <text x="24" y="756" fontSize="16" fill={DIM}>§12 note: voltages and currents are computed from Ohm's law — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L7: bounce timing (ard-p-bounce-timing) ---------------- */

export const BounceTimingProcess: React.FC = () => (
  <Svg title="ard-p-bounce-timing: a model contact-bounce burst of 7 edges over 16 milliseconds is counted 4 times by naive edge counting, while the 50 millisecond debounce accepts exactly 1 press at t equals 67 milliseconds" h={742}>
    <Title>Bounce timing — one press, many edges (burst is a model)</Title>
    {/* burst shading */}
    <rect x="120" y="76" width="64" height="150" fill={PANEL2} stroke={ROSE} strokeWidth="2" strokeDasharray="6 4" />
    <text x="152" y="70" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>A MODEL</text>
    {/* raw trace axes */}
    <text x="24" y="118" fontSize="17" fontWeight="700" fill={INK}>Pin D2</text>
    <text x="24" y="142" fontSize="16" fill={DIM}>raw signal</text>
    <text x="24" y="196" fontSize="16" fill={DIM}>HIGH</text>
    <text x="24" y="216" fontSize="16" fill={DIM}>LOW</text>
    <path d="M120 118 H150 V196 H158 V118 H166 V196 H174 V118 H182 V196 H600 V118 H672" fill="none" stroke={SKY} strokeWidth="3.5" />
    <text x="300" y="100" fontSize="16" fill={DIM}>burst: 7 edges over 16 ms</text>
    <text x="300" y="252" fontSize="16" fill={DIM}>then the contact settles — pin stays LOW (pressed)</text>
    <line x1="120" y1="226" x2="672" y2="226" stroke={LINE} strokeWidth="2" />
    <text x="120" y="252" fontSize="16" fill={DIM}>t = 0</text>
    <text x="620" y="252" fontSize="16" fill={DIM}>time →</text>
    {/* naive counting */}
    <text x="24" y="306" fontSize="17" fontWeight="700" fill={ROSE}>Naive edge</text>
    <text x="24" y="330" fontSize="17" fontWeight="700" fill={ROSE}>counting</text>
    <text x="150" y="318" fontSize="16" fill={INK}>every falling edge looks like a new press:</text>
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <circle cx={200 + i * 90} cy={356} r="17" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
        <text x={200 + i * 90} y="362" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{i + 1}</text>
      </g>
    ))}
    <text x="580" y="362" fontSize="16" fontWeight="700" fill={ROSE}>= 4 presses ✗</text>
    {/* debounced */}
    <text x="24" y="424" fontSize="17" fontWeight="700" fill={EMERALD}>Debounced</text>
    <text x="24" y="448" fontSize="16" fill={DIM}>(50 ms rule)</text>
    <line x1="150" y1="470" x2="620" y2="470" stroke={LINE} strokeWidth="2" />
    <rect x="184" y="440" width="330" height="26" rx="6" fill={PANEL2} stroke={EMERALD} strokeWidth="2" />
    <text x="349" y="458" textAnchor="middle" fontSize="16" fill={EMERALD}>signal unchanged for 50 ms</text>
    <text x="184" y="424" fontSize="16" fill={DIM}>last edge: 16 ms</text>
    <line x1="514" y1="466" x2="514" y2="500" stroke={EMERALD} strokeWidth="2.5" />
    <circle cx="514" cy="512" r="17" fill={PANEL} stroke={EMERALD} strokeWidth="2.5" />
    <text x="514" y="518" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>1</text>
    <text x="544" y="518" fontSize="16" fontWeight="700" fill={EMERALD}>press accepted at t = 67 ms ✓</text>
    <text x="150" y="556" fontSize="16" fill={DIM}>16 ms (last edge) + 50 ms (stability) + 1 ms (model step) = 67 ms</text>
    <FormulaPanel
      y={576}
      header="THE HONEST COST OF DEBOUNCING"
      lines={[
        { t: 'Naive counting of the model burst: 4 presses counted — wrong.', b: true },
        { t: 'Debounce algorithm on the same burst: exactly 1 press accepted.', b: true },
        { t: 'Even a bounce-free press is accepted 51 ms after it happens — the price of certainty.' },
      ]}
    />
    <text x="24" y="716" fontSize="16" fill={DIM}>§12 note: the bounce burst is a computed model trace — simulated, not bench-measured.</text>
  </Svg>
);
