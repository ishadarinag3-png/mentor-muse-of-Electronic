import React from 'react';

/**
 * Arduino diagrams G — Lesson 8 (potentiometer divider + the 10-bit ADC
 * staircase). Bench palette and helpers copied from arduinoDiagramsE.tsx:
 * panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox 720 wide,
 * fonts >= 16, values ONLY from the brief (wiper 0/1.25/2.50/3.75/5.00 V →
 * counts 0/256/512/768/1023, pot current 0.500 mA, LSB 4.88 mV, one
 * conversion ≈ 104 µs), §12 honesty note at the bottom.
 * Registry IDs: ard-d-pot-divider-wiring, ard-p-adc-staircase.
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

/* ---------------- L8: potentiometer divider wiring (ard-d-pot-divider-wiring) ---------------- */

export const PotDividerWiringDiagram: React.FC = () => (
  <Svg title="ard-d-pot-divider-wiring: a potentiometer wired across 5 volts and GND with its wiper to analog pin A0; wiper voltage equals 5 times the rotation fraction, giving counts 0, 256, 512, 768 and 1023 at 0, 25, 50, 75 and 100 percent" h={780}>
    <Title>Potentiometer wiring — a divider you turn by hand</Title>
    <Arrow id="g-arr" />
    {/* +5 V rail */}
    <line x1="180" y1="96" x2="470" y2="96" stroke={ROSE} strokeWidth="3.5" />
    <text x="180" y="82" fontSize="17" fontWeight="700" fill={ROSE}>+5 V (Uno 5V pin)</text>
    <line x1="300" y1="96" x2="300" y2="140" stroke={WIRE} strokeWidth="3.5" />
    <text x="316" y="126" fontSize="16" fill={DIM}>end terminal 1</text>
    {/* pot track: rectangle in house style */}
    <rect x="272" y="140" width="56" height="220" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="300" y="392" textAnchor="middle" fontSize="16" fill={DIM}>potentiometer track</text>
    <text x="246" y="256" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>10 kΩ</text>
    <text x="246" y="280" textAnchor="end" fontSize="16" fill={DIM}>end to end</text>
    {/* wiper at mid-track */}
    <line x1="328" y1="250" x2="420" y2="250" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#g-arr)" />
    <path d="M344 232 L328 250 L344 268" fill="none" stroke={COPPER} strokeWidth="3" />
    <text x="352" y="230" fontSize="16" fontWeight="700" fill={COPPER}>wiper (middle pin)</text>
    <text x="352" y="286" fontSize="16" fill={DIM}>slides along the track</text>
    <text x="352" y="310" fontSize="16" fill={DIM}>as you turn the knob</text>
    {/* wiper to Uno A0 */}
    <rect x="470" y="196" width="150" height="110" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="545" y="228" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="545" y="258" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>A0</text>
    <text x="545" y="284" textAnchor="middle" fontSize="16" fill={DIM}>analogRead(A0)</text>
    <line x1="420" y1="250" x2="470" y2="250" stroke={WIRE} strokeWidth="3.5" />
    {/* GND side */}
    <line x1="300" y1="360" x2="300" y2="420" stroke={WIRE} strokeWidth="3.5" />
    <text x="316" y="404" fontSize="16" fill={DIM}>end terminal 3</text>
    <Gnd x={300} y={420} />
    <text x="330" y="440" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    <text x="470" y="440" fontSize="16" fill={DIM}>Pot current: 0.500 mA at any position</text>
    <FormulaPanel
      y={478}
      header="V_wiper = 5 V × FRACTION TURNED — THEN THE ADC COUNTS IT"
      lines={[
        { t: 'Turn   0 % → 0.00 V → count 0        25 % → 1.25 V → count 256', b: true },
        { t: 'Turn 50 % → 2.50 V → count 512        75 % → 3.75 V → count 768' },
        { t: 'Turn 100 % → 5.00 V → count 1023 (full scale — the top count)' },
        { t: 'ADC count = Vin × 1024 / Vref  (datasheet transfer, Vref = 5 V here)' },
      ]}
    />
    <text x="24" y="656" fontSize="16" fill={INK}>Wiper source resistance peaks at 2.5 kΩ mid-turn — inside the ≤ 10 kΩ source guidance.</text>
    <text x="24" y="682" fontSize="16" fill={DIM}>ADC input loading error at midpoint: 0.06 mV (RAIN = 100 MΩ) — negligible.</text>
    <text x="24" y="724" fontSize="16" fill={DIM}>§12 note: voltages and counts are computed from the divider + ADC formulas — simulated,</text>
    <text x="24" y="750" fontSize="16" fill={DIM}>not bench-measured.</text>
  </Svg>
);

/* ---------------- L8: ADC staircase (ard-p-adc-staircase) ---------------- */

export const AdcStaircaseProcess: React.FC = () => (
  <Svg title="ard-p-adc-staircase: the 10-bit ADC staircase from 0 to 5 volts in 1024 steps of 4.88 millivolts; the band at 2.5 volts maps to count 512 and one conversion takes about 104 microseconds" h={742}>
    <Title>The ADC staircase — 1024 steps from 0 V to 5 V</Title>
    {/* axes */}
    <line x1="110" y1="430" x2="640" y2="430" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="430" x2="110" y2="90" stroke={LINE} strokeWidth="2.5" />
    <text x="640" y="458" textAnchor="end" fontSize="16" fill={DIM}>input voltage Vin →</text>
    <text x="96" y="100" textAnchor="end" fontSize="16" fill={DIM}>count</text>
    <text x="96" y="126" textAnchor="end" fontSize="16" fill={DIM}>1023</text>
    <text x="96" y="436" textAnchor="end" fontSize="16" fill={DIM}>0</text>
    {/* highlighted band at 2.5 V -> 512 */}
    <rect x="330" y="252" width="44" height="20" fill={COPPER} opacity="0.45" />
    {/* staircase: schematic steps rising to full scale */}
    <path
      d="M110 430 H160 V404 H210 V378 H260 V352 H310 V326 H360 V300 H374 V272 H410 V246 H460 V220 H510 V194 H560 V168 H610 V142 H640 V116"
      fill="none"
      stroke={GREEN}
      strokeWidth="3.5"
    />
    <text x="470" y="140" fontSize="16" fill={DIM}>each tread = 1 count,</text>
    <text x="470" y="164" fontSize="16" fill={DIM}>each riser = 1 LSB</text>
    {/* 2.5 V guides */}
    <line x1="352" y1="262" x2="352" y2="430" stroke={COPPER} strokeWidth="2" strokeDasharray="6 4" />
    <line x1="110" y1="262" x2="352" y2="262" stroke={COPPER} strokeWidth="2" strokeDasharray="6 4" />
    <text x="352" y="458" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>2.50 V</text>
    <text x="96" y="268" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>512</text>
    <rect x="386" y="216" width="300" height="72" rx="8" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="402" y="244" fontSize="16" fontWeight="700" fill={COPPER}>THE 512 BAND</text>
    <text x="402" y="270" fontSize="16" fill={INK}>Vin in [2.5000, 2.5049) V → 512</text>
    <text x="130" y="486" fontSize="16" fill={DIM}>0 V</text>
    <text x="596" y="486" fontSize="16" fill={DIM}>5.00 V</text>
    <text x="330" y="486" textAnchor="middle" fontSize="16" fill={DIM}>full scale: count 1023 = Vref − 1 LSB</text>
    <FormulaPanel
      y={512}
      header="STEP SIZE AND SPEED — THE TWO ADC NUMBERS"
      lines={[
        { t: '1 LSB = 5 V ÷ 1024 = 4.88 mV — the smallest change the ADC can report', b: true },
        { t: 'One conversion ≈ 104 µs (13 ADC cycles at 125 kHz, prescaler 128)' },
        { t: 'Reading 512 therefore means “about 2.50 V”, never an exact 2.5000 V.' },
      ]}
    />
    <text x="24" y="668" fontSize="16" fill={INK}>Between steps the ADC cannot see: a 2 mV wiggle inside one band changes nothing.</text>
    <text x="24" y="716" fontSize="16" fill={DIM}>§12 note: computed from the datasheet formulas — simulated, not bench-measured.</text>
  </Svg>
);
