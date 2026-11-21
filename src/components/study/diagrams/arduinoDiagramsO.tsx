import React from 'react';

/**
 * Arduino diagrams O — Lesson 16 (Project: I2C LCD Digital
 * Voltmeter). Bench palette and helpers copied from
 * arduinoDiagramsK.tsx: panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399.
 * viewBox 720 wide, fonts >= 16, values ONLY from the brief
 * (divider 100 kΩ / 20 kΩ ratio 6, 0–30 V DC range, 100 nF
 * reservoir capacitor, source resistance 16.7 kΩ, divider current
 * 0.250 mA and 6.25 mW at 30 V, computed table 0→0.00 / 5→4.99 /
 * 10→10.00 / 12→11.99 / 24→24.02 / 30→30.00, one count ≈ 29.3 mV,
 * LCD backpack SDA A4 / SCL A5 at 0x27 typical), §12 honesty note
 * at the bottom. Registry IDs: ard-d-voltmeter-lcd-wiring,
 * ard-p-voltmeter-signal-chain.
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

/* ---------------- L16: voltmeter + LCD wiring (ard-d-voltmeter-lcd-wiring) ---------------- */

export const VoltmeterLcdWiringDiagram: React.FC = () => (
  <Svg title="ard-d-voltmeter-lcd-wiring: a 100 kilohm and 20 kilohm divider with ratio 6 feeding A0 from a DC input of at most 30 volts, a 100 nanofarad reservoir capacitor across the 20 kilohm at the node, the measured negative sharing Uno ground, and an I2C LCD backpack on A4 SDA and A5 SCL at address 0x27 typical — DC only, never mains" h={856}>
    <Title>Voltmeter wiring — ÷6 divider into A0, LCD on I2C</Title>
    <Arrow id="o-arr" />
    {/* safety banner */}
    <rect x="24" y="66" width="672" height="46" rx="8" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="360" y="95" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>DC ONLY · NEVER MAINS · NEVER ABOVE 30 V · MIND THE POLARITY</text>
    {/* input + top resistor + node */}
    <text x="24" y="152" fontSize="17" fontWeight="700" fill={ROSE}>MEASURED +</text>
    <text x="24" y="176" fontSize="16" fill={DIM}>(DC source, 0–30 V)</text>
    <line x1="24" y1="204" x2="150" y2="204" stroke={WIRE} strokeWidth="3.5" />
    <rect x="150" y="184" width="120" height="40" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="210" y="209" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>100 kΩ (R1)</text>
    <line x1="270" y1="204" x2="430" y2="204" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="360" cy="204" r="6" fill={SKY} />
    <text x="360" y="160" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>A0 node = Vin / 6</text>
    <text x="360" y="184" textAnchor="middle" fontSize="16" fill={DIM}>12 V in → 2.000 V here</text>
    {/* Uno A0 */}
    <rect x="430" y="162" width="120" height="84" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="490" y="192" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="490" y="220" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>A0</text>
    {/* node down: 20k branch and cap branch to GND rail */}
    <line x1="330" y1="204" x2="330" y2="252" stroke={WIRE} strokeWidth="3.5" />
    <rect x="278" y="252" width="104" height="40" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="330" y="277" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>20 kΩ (R2)</text>
    <line x1="330" y1="292" x2="330" y2="392" stroke={WIRE} strokeWidth="3.5" />
    <line x1="392" y1="204" x2="392" y2="252" stroke={WIRE} strokeWidth="3" />
    <line x1="374" y1="252" x2="410" y2="252" stroke={INK} strokeWidth="3" />
    <line x1="374" y1="260" x2="410" y2="260" stroke={INK} strokeWidth="3" />
    <line x1="392" y1="260" x2="392" y2="392" stroke={WIRE} strokeWidth="3" />
    <text x="420" y="266" fontSize="16" fill={DIM}>100 nF reservoir</text>
    <text x="420" y="290" fontSize="16" fill={DIM}>capacitor — across R2,</text>
    <text x="420" y="314" fontSize="16" fill={DIM}>feeds the ADC’s sampling</text>
    <text x="420" y="338" fontSize="16" fill={DIM}>instant (source R = 16.7 kΩ)</text>
    {/* GND rail */}
    <line x1="120" y1="392" x2="560" y2="392" stroke={INK} strokeWidth="3.5" />
    <Gnd x={500} y={392} />
    <text x="120" y="380" fontSize="16" fontWeight="700" fill={INK}>MEASURED − → GND, shared with the Uno</text>
    <line x1="120" y1="204" x2="120" y2="392" stroke={WIRE} strokeWidth="3" strokeDasharray="7 6" />
    <text x="24" y="330" fontSize="16" fill={DIM}>input − wire</text>
    {/* LCD backpack box */}
    <rect x="24" y="452" width="672" height="118" rx="10" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    <text x="44" y="484" fontSize="17" fontWeight="700" fill={VIOLET}>16×2 LCD + I2C backpack (PCF8574 expander, contrast pot, backlight jumper)</text>
    <text x="44" y="514" fontSize="16" fill={INK}>VCC → 5 V · GND → GND · SDA → A4 · SCL → A5</text>
    <text x="44" y="542" fontSize="16" fill={INK}>Address 0x27 typical — PCF8574 spans 0x20–0x27, A-variant 0x38–0x3F: scan if yours differs.</text>
    <FormulaPanel
      y={594}
      header="DIVIDER NUMBERS — COMPUTED"
      lines={[
        { t: 'Ratio: 20 / (100 + 20) = 1/6 exactly → 0–30 V in becomes 0–5 V at A0.', b: true },
        { t: 'At 30 V: divider current 0.250 mA · R1 drops 25 V, dissipates 6.25 mW.' },
        { t: 'Source resistance at A0: 100 kΩ ‖ 20 kΩ = 16.7 kΩ — above the 10 kΩ' },
        { t: 'ADC guidance, which is why the 100 nF reservoir capacitor is designed in.' },
        { t: 'The voltmeter input stays on A0; the display uses A4/A5 — no clash.' },
      ]}
    />
    <text x="24" y="830" fontSize="16" fill={DIM}>§12 note: voltages and currents computed / MNA-checked — simulated, not bench-measured.</text>
  </Svg>
);

/* ---------------- L16: signal chain (ard-p-voltmeter-signal-chain) ---------------- */

const CHAIN_ROWS: { vin: string; node: string; counts: string; display: string; hot?: boolean }[] = [
  { vin: '0 V', node: '0.000 V', counts: '0', display: '0.00 V' },
  { vin: '5 V', node: '0.833 V', counts: '170', display: '4.99 V' },
  { vin: '10 V', node: '1.667 V', counts: '341', display: '10.00 V' },
  { vin: '12 V', node: '2.000 V', counts: '409', display: '11.99 V', hot: true },
  { vin: '24 V', node: '4.000 V', counts: '819', display: '24.02 V' },
  { vin: '30 V', node: '5.000 V', counts: '1023', display: '30.00 V' },
];

const ChainCell: React.FC<{ x: number; y: number; w: number; text: string; color: string; hot?: boolean; bold?: boolean }> = ({ x, y, w, text, color, hot, bold }) => (
  <g>
    <rect x={x} y={y} width={w} height="52" rx="8" fill={hot ? PANEL2 : PANEL} stroke={hot ? COPPER2 : EDGE} strokeWidth="2" />
    <text x={x + w / 2} y={y + 33} textAnchor="middle" fontSize="17" fontWeight={bold || hot ? 700 : 400} fill={color}>{text}</text>
  </g>
);

export const VoltmeterSignalChainProcess: React.FC = () => (
  <Svg title="ard-p-voltmeter-signal-chain: the computed transfer table as a flow — input volts to node volts (divide by 6) to ADC counts (floor of node times 1024 over 5) to displayed volts (counts times 5 over 1023 times 6): 0 to 0 to 0.00, 5 to 170 to 4.99, 10 to 341 to 10.00, 12 to 409 to 11.99 highlighted, 24 to 819 to 24.02, 30 to 1023 to 30.00; one count is about 29.3 millivolts at the input" h={800}>
    <Title>The signal chain — volts in, counts, volts out</Title>
    <Arrow id="o-arr2" color={EMERALD} />
    {/* column headers */}
    <text x="101" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>INPUT Vin</text>
    <text x="281" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>NODE = Vin / 6</text>
    <text x="461" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>COUNTS</text>
    <text x="619" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>DISPLAYED</text>
    <text x="24" y="112" fontSize="16" fill={DIM}>counts = floor(node × 1024/5), clamp 1023 · display = counts × (5/1023) × 6</text>
    {/* rows */}
    {CHAIN_ROWS.map((r, i) => {
      const y = 128 + i * 66;
      return (
        <g key={i}>
          <ChainCell x={24} y={y} w={154} text={r.vin} color={ROSE} hot={r.hot} bold />
          <path d={`M182 ${y + 26} H200`} stroke={EMERALD} strokeWidth="3" markerEnd="url(#o-arr2)" />
          <ChainCell x={204} y={y} w={154} text={r.node} color={SKY} hot={r.hot} />
          <path d={`M362 ${y + 26} H380`} stroke={EMERALD} strokeWidth="3" markerEnd="url(#o-arr2)" />
          <ChainCell x={384} y={y} w={154} text={r.counts} color={VIOLET} hot={r.hot} bold />
          <path d={`M542 ${y + 26} H560`} stroke={EMERALD} strokeWidth="3" markerEnd="url(#o-arr2)" />
          <ChainCell x={564} y={y} w={132} text={r.display} color={GREEN} hot={r.hot} bold />
        </g>
      );
    })}
    <text x="24" y="556" fontSize="16" fill={COPPER}>Highlighted row: the worked example — a 12 V battery, carried through the whole chain.</text>
    <FormulaPanel
      y={576}
      header="READING THE TABLE HONESTLY"
      lines={[
        { t: 'Every row lands within ±0.02 V of the truth — from quantisation alone.', b: true },
        { t: 'One count (one display step) = 5/1023 × 6 ≈ 29.3 mV at the input.' },
        { t: 'Vref honesty: the sketch assumes Vref = exactly 5.00 V; real USB 5 V' },
        { t: 'varies slightly — verify the finished meter against a multimeter.' },
      ]}
    />
    <text x="24" y="766" fontSize="16" fill={DIM}>§12 note: table computed from the divider + ADC transfer — simulated, not bench-measured.</text>
  </Svg>
);
