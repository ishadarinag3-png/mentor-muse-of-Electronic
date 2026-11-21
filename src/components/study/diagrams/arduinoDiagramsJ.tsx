import React from 'react';

/**
 * Arduino diagrams J — Lesson 11 (LDR voltage divider + count-vs-light
 * response with hysteresis). Bench palette and helpers copied from
 * arduinoDiagramsE.tsx: panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399. viewBox
 * 720 wide, fonts >= 16, values ONLY from the brief (counts 935 / 743 /
 * 409 / 146 / 10 across the light range, hysteresis band 200–300, single
 * threshold 250 → 6 changes vs hysteresis → 2 changes), §12 honesty note
 * at the bottom. The response curve is a MODEL from the datasheet gamma.
 * Registry IDs: ard-d-ldr-divider-wiring, ard-p-ldr-response.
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

/* ---------------- L11: LDR divider wiring (ard-d-ldr-divider-wiring) ---------------- */

export const LdrDividerWiringDiagram: React.FC = () => (
  <Svg title="ard-d-ldr-divider-wiring: 5 volts through an LDR to the A0 node, then through a fixed 10 kilohm resistor to GND, with an LED on D9; counts run from 935 in bright light through 743 and 409 down to 10 in darkness" h={796}>
    <Title>LDR divider wiring — light becomes a voltage at A0</Title>
    <Arrow id="j-arr" />
    {/* +5 V rail */}
    <line x1="150" y1="92" x2="420" y2="92" stroke={ROSE} strokeWidth="3.5" />
    <text x="150" y="78" fontSize="17" fontWeight="700" fill={ROSE}>+5 V</text>
    <line x1="240" y1="92" x2="240" y2="122" stroke={WIRE} strokeWidth="3.5" />
    {/* LDR symbol: resistor rectangle with two light arrows in */}
    <rect x="212" y="122" width="56" height="86" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <path d="M168 138 L196 158" stroke={COPPER} strokeWidth="2.5" markerEnd="url(#j-arr)" />
    <path d="M168 168 L196 188" stroke={COPPER} strokeWidth="2.5" markerEnd="url(#j-arr)" />
    <text x="284" y="152" fontSize="17" fontWeight="700" fill={COPPER}>LDR (GL5528)</text>
    <text x="284" y="176" fontSize="16" fill={DIM}>resistance falls as</text>
    <text x="284" y="200" fontSize="16" fill={DIM}>light rises</text>
    <line x1="240" y1="208" x2="240" y2="252" stroke={WIRE} strokeWidth="3.5" />
    {/* A0 node */}
    <circle cx="240" cy="252" r="6" fill={SKY} />
    <line x1="240" y1="252" x2="470" y2="252" stroke={WIRE} strokeWidth="3.5" />
    <rect x="470" y="200" width="150" height="110" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="545" y="232" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>UNO</text>
    <text x="545" y="262" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>A0 · D9</text>
    <text x="545" y="288" textAnchor="middle" fontSize="16" fill={DIM}>reads the node</text>
    <text x="330" y="240" fontSize="16" fontWeight="700" fill={SKY}>node → A0</text>
    {/* fixed resistor to GND */}
    <line x1="240" y1="252" x2="240" y2="282" stroke={WIRE} strokeWidth="3.5" />
    <rect x="212" y="282" width="56" height="86" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="284" y="318" fontSize="17" fontWeight="700" fill={INK}>10 kΩ fixed</text>
    <text x="284" y="342" fontSize="16" fill={DIM}>the divider partner</text>
    <line x1="240" y1="368" x2="240" y2="404" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={240} y={404} />
    <text x="264" y="420" fontSize="16" fontWeight="700" fill={INK}>GND</text>
    {/* LED branch from D9 (drawn below the Uno) */}
    <line x1="545" y1="310" x2="545" y2="356" stroke={WIRE} strokeWidth="3.5" />
    <text x="561" y="340" fontSize="16" fontWeight="700" fill={GREEN}>D9 →</text>
    <rect x="503" y="356" width="84" height="40" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="545" y="346" textAnchor="middle" fontSize="16" fill={DIM}>220 Ω</text>
    <line x1="545" y1="396" x2="545" y2="416" stroke={WIRE} strokeWidth="3.5" />
    <path d="M527 416 L563 416 L545 448 Z" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <line x1="527" y1="454" x2="563" y2="454" stroke={GREEN} strokeWidth="3" />
    <path d="M566 424 L582 410" stroke={COPPER} strokeWidth="2.5" />
    <path d="M572 438 L588 424" stroke={COPPER} strokeWidth="2.5" />
    <text x="596" y="440" fontSize="16" fill={DIM}>night-light LED</text>
    <line x1="545" y1="454" x2="545" y2="470" stroke={WIRE} strokeWidth="3.5" />
    <Gnd x={545} y={470} />
    <text x="330" y="440" fontSize="16" fill={DIM}>Dark → LDR resistance huge →</text>
    <text x="330" y="464" fontSize="16" fill={DIM}>node voltage falls → LED on</text>
    <FormulaPanel
      y={518}
      header="SIMULATED READINGS — V_node = 5 × 10 kΩ ÷ (R_LDR + 10 kΩ)"
      lines={[
        { t: 'Bright (~1000 lux): R = 946 Ω → 4.568 V → count 935', b: true },
        { t: 'Room (~100 lux): R = 3768 Ω → 3.632 V → count 743' },
        { t: 'Datasheet point (10 lux): R = 15 kΩ → 2.000 V → count 409' },
        { t: 'Dark (R = 1 MΩ): 0.050 V → count 10 · worst-case LDR dissipation 0.625 mW' },
      ]}
    />
    <text x="24" y="692" fontSize="16" fill={DIM}>Lux figures are gamma-model estimates — every individual LDR differs (10–20 kΩ at 10 lux).</text>
    <text x="24" y="738" fontSize="16" fill={DIM}>§12 note: voltages and counts are computed from the divider formula — simulated,</text>
    <text x="24" y="764" fontSize="16" fill={DIM}>not bench-measured.</text>
  </Svg>
);

/* ---------------- L11: LDR response (ard-p-ldr-response) ---------------- */

export const LdrResponseProcess: React.FC = () => (
  <Svg title="ard-p-ldr-response: ADC count against light level through the five simulated points 10, 146, 409, 743 and 935, with the 200 to 300 hysteresis band shaded; the curve is a model from the datasheet gamma of 0.6 for a midpoint cell" h={760}>
    <Title>Count vs light — and the hysteresis band that stops flicker</Title>
    {/* hysteresis band: counts 200-300 -> y between 352 and 390 (axis: y=440 is 0, 3.8px per 10 counts approx) */}
    <rect x="120" y="326" width="540" height="38" fill={VIOLET} opacity="0.28" />
    <line x1="120" y1="326" x2="660" y2="326" stroke={VIOLET} strokeWidth="2" strokeDasharray="6 4" />
    <line x1="120" y1="364" x2="660" y2="364" stroke={VIOLET} strokeWidth="2" strokeDasharray="6 4" />
    <text x="668" y="332" fontSize="16" fill={VIOLET}>300</text>
    <text x="668" y="370" fontSize="16" fill={VIOLET}>200</text>
    <text x="470" y="350" fontSize="16" fontWeight="700" fill={VIOLET}>HYSTERESIS BAND 200–300</text>
    {/* axes */}
    <line x1="120" y1="440" x2="660" y2="440" stroke={LINE} strokeWidth="2.5" />
    <line x1="120" y1="440" x2="120" y2="90" stroke={LINE} strokeWidth="2.5" />
    <text x="106" y="100" textAnchor="end" fontSize="16" fill={DIM}>1023</text>
    <text x="106" y="446" textAnchor="end" fontSize="16" fill={DIM}>0</text>
    <text x="60" y="270" fontSize="16" fill={DIM}>count</text>
    {/* curve through the 5 simulated points: dark(150,436) 1lux(270,384) 10lux(390,284) 100lux(510,157) 1000lux(630,84->clamp 96) */}
    <path d="M150 436 C 210 420, 240 400, 270 384 C 320 356, 350 320, 390 284 C 440 238, 480 196, 510 157 C 550 118, 590 100, 630 92" fill="none" stroke={GREEN} strokeWidth="3.5" />
    {[
      { x: 150, y: 436, c: '10', l: 'dark' },
      { x: 270, y: 384, c: '146', l: '~1 lux' },
      { x: 390, y: 284, c: '409', l: '10 lux' },
      { x: 510, y: 157, c: '743', l: '~100 lux' },
      { x: 630, y: 92, c: '935', l: '~1000 lux' },
    ].map((p) => (
      <g key={p.c}>
        <circle cx={p.x} cy={p.y} r="7" fill={PANEL} stroke={COPPER} strokeWidth="3" />
        <text x={p.x} y={p.y - 16} textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>{p.c}</text>
        <text x={p.x} y="466" textAnchor="middle" fontSize="16" fill={DIM}>{p.l}</text>
      </g>
    ))}
    <text x="660" y="490" textAnchor="end" fontSize="16" fill={DIM}>light level (log scale, schematic) →</text>
    <text x="130" y="120" fontSize="16" fontWeight="700" fill={COPPER}>MODEL — from the datasheet gamma (0.6), midpoint cell</text>
    <text x="130" y="146" fontSize="16" fill={DIM}>R(L) = 15 kΩ × (L/10)^(−0.6) — a model curve, not a measurement</text>
    <FormulaPanel
      y={512}
      header="WHY TWO THRESHOLDS BEAT ONE (COMPUTED DUSK TRACE)"
      lines={[
        { t: 'Dusk readings wander: 320, 280, 240, 260, 230, 270, 190, 220, 180, 310', b: true },
        { t: 'Single threshold at 250: the LED changes state 6 times — visible flicker.' },
        { t: 'Hysteresis (ON below 200, OFF above 300): only 2 changes — calm.' },
        { t: 'Count 200 ⇔ 0.977 V ⇔ R_LDR = 41.2 kΩ ⇔ ≈ 1.9 lux · count 300 ⇔ ≈ 4.5 lux (model).' },
      ]}
    />
    <text x="24" y="688" fontSize="16" fill={DIM}>Calibrate YOUR sensor: the 10–20 kΩ part-to-part spread moves every lux figure above.</text>
    <text x="24" y="734" fontSize="16" fill={DIM}>§12 note: all five points are computed from the gamma model — simulated, not bench-measured.</text>
  </Svg>
);
