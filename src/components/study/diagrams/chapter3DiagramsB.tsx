import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 5–8.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula /
 * derivation panels with worked lines taken ONLY from each lesson's text /
 * worked example / circuit diagram / visual captions, in-diagram titles,
 * and the bench-panel palette (panels #0B2016/#10291C, edge #1E4634,
 * ink #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 * viewBox is 720 wide; label fonts >= 15 keep text readable on phones.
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
    <rect x="24" y={y} width="672" height={44 + lines.length * 25} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 27} fontSize="15" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 56 + i * 25} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
const BatV: React.FC<{ x: number; cy: number }> = ({ x, cy }) => (
  <g>
    <line x1={x - 30} y1={cy - 7} x2={x + 30} y2={cy - 7} stroke={INK} strokeWidth="3" />
    <line x1={x - 14} y1={cy + 7} x2={x + 14} y2={cy + 7} stroke={INK} strokeWidth="7" />
  </g>
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

/* ---------------- Lesson 5: Parallel circuits ---------------- */

export const ParallelCircuitDiagram: React.FC = () => (
  <Svg title="Parallel circuit: three branches across the same 12 volts" h={648}>
    <Arrow id="a3-l5d" />
    <Title>Parallel circuit — same voltage, currents add</Title>
    <path d="M110 110 H610" stroke={WIRE} strokeWidth="3.5" />
    <path d="M110 350 H610" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="110" x2="110" y2="223" stroke={WIRE} strokeWidth="3.5" />
    <line x1="110" y1="237" x2="110" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={110} cy={230} />
    <text x="74" y="222" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="76" y="258" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    {[290, 450, 590].map((x) => (
      <g key={x}>
        <line x1={x} y1="110" x2={x} y2="350" stroke={WIRE} strokeWidth="3.5" />
        <ResV cx={x} cy={230} />
        <Dot cx={x} cy={110} />
        <Dot cx={x} cy={350} color={GREEN} />
        <path d={`M${x} 132 V158`} stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l5d)" />
      </g>
    ))}
    <Dot cx={110} cy={110} />
    <Ground x={360} y={350} />
    <path d="M150 110 H208" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l5d)" />
    <text x="360" y="82" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>+12 V rail — every branch sits across the FULL 12 V</text>
    <text x="150" y="142" fontSize="16" fill={COPPER}>I_total = 1.20 A</text>
    <text x="132" y="222" fontSize="17" fontWeight="700" fill={COPPER}>12 V</text>
    <text x="132" y="246" fontSize="16" fill={DIM}>source</text>
    <text x="312" y="204" fontSize="16" fontWeight="700" fill={INK}>R1 = 30 Ω</text>
    <text x="312" y="228" fontSize="16" fill={SKY}>I1 = 0.40 A</text>
    <text x="472" y="204" fontSize="16" fontWeight="700" fill={INK}>R2 = 20 Ω</text>
    <text x="472" y="228" fontSize="16" fill={SKY}>I2 = 0.60 A</text>
    <text x="612" y="204" fontSize="16" fontWeight="700" fill={INK}>R3 = 60 Ω</text>
    <text x="612" y="228" fontSize="16" fill={SKY}>I3 = 0.20 A</text>
    <text x="392" y="376" fontSize="15" fill={DIM}>0 V return rail · GND</text>
    <text x="360" y="412" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>0.40 + 0.60 + 0.20 = 1.20 A — branch currents ADD, voltage does not divide</text>
    <FormulaPanel
      y={432}
      header="FORMULA — PARALLEL: CONDUCTANCES ADD (DERIVATION)"
      lines={[
        { t: '1/R_eq = 1/R1 + 1/R2 + 1/R3 = 1/30 + 1/20 + 1/60 = 0.10 → R_eq = 10 Ω', b: true },
        { t: 'Each branch: I = V ÷ R at the same 12 V · I_total = 12 ÷ 10 = 1.20 A', c: DIM },
        { t: 'Key idea: R_eq (10 Ω) is smaller than the smallest branch — more paths, less R · P = 14.4 W' },
      ]}
    />
    <text x="24" y="632" fontSize="15" fill={DIM}>Polarity: every branch is + at the top rail, − at the return rail.</text>
  </Svg>
);

export const ParallelReductionDiagram: React.FC = () => (
  <Svg title="Reducing parallel branches in four steps" h={440}>
    <Arrow id="a3-l5p" color={GREEN} />
    <Title>Reducing parallel branches — work with the currents</Title>
    {[
      { x: 22, t: '1 · SAME voltage', l1: '12 V across', l2: 'every branch', c: SKY },
      { x: 196, t: '2 · BRANCH currents', l1: 'I = V ÷ R in each:', l2: '0.40 · 0.60 · 0.20 A', c: COPPER },
      { x: 370, t: '3 · ADD currents', l1: 'I = 0.40 + 0.60', l2: '+ 0.20 → 1.20 A', c: VIOLET },
      { x: 544, t: '4 · EQUIVALENT', l1: 'R_eq = 12 V ÷ 1.20 A', l2: '= 10 Ω', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 78} y="144" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 78} y="182" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={b.x + 78} y="206" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    <path d="M182 175 H192" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <path d="M356 175 H366" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <path d="M530 175 H540" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <rect x="24" y="272" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="298" textAnchor="middle" fontSize="16" fill={INK}>Every extra branch makes R_eq SMALLER — 10 Ω here is less than the smallest</text>
    <text x="360" y="322" textAnchor="middle" fontSize="16" fill={DIM}>branch (20 Ω), because the source sees more paths for its current.</text>
    <text x="24" y="366" fontSize="15" fill={DIM}>Worked values are Lesson 5's own: 30 Ω · 20 Ω · 60 Ω across 12 V.</text>
    <text x="24" y="392" fontSize="15" fill={DIM}>Total power from the same example: P = 12 V × 1.20 A = 14.4 W.</text>
    <text x="24" y="418" fontSize="15" fill={COPPER}>Parallel rule of thumb: same V everywhere, I splits, R_eq shrinks.</text>
  </Svg>
);

/* ---------------- Lesson 6: Series-parallel reduction ---------------- */

export const SeriesParallelNetworkDiagram: React.FC = () => (
  <Svg title="A series-parallel network with node voltages marked" h={664}>
    <Arrow id="a3-l6d" />
    <Title>Series-parallel network — node voltages marked</Title>
    <line x1="120" y1="110" x2="120" y2="223" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="237" x2="120" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={120} cy={230} />
    <text x="84" y="222" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="86" y="258" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <path d="M120 110 H640" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={255} cy={110} />
    <path d="M120 350 H640" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={120} y={350} />
    <line x1="400" y1="110" x2="400" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={400} cy={225} />
    <line x1="520" y1="110" x2="520" y2="218" stroke={WIRE} strokeWidth="3.5" />
    <line x1="620" y1="110" x2="620" y2="218" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={520} cy={164} />
    <ResV cx={620} cy={164} />
    <path d="M470 218 H640" stroke={WIRE} strokeWidth="3.5" />
    <line x1="470" y1="218" x2="470" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={470} cy={284} />
    <Dot cx={400} cy={110} />
    <Dot cx={470} cy={218} />
    <Dot cx={520} cy={110} color={SKY} />
    <Dot cx={620} cy={110} color={SKY} />
    <path d="M150 110 H180" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l6d)" />
    <text x="142" y="222" fontSize="17" fontWeight="700" fill={COPPER}>36 V</text>
    <text x="146" y="142" fontSize="16" fill={COPPER}>I_total = 1.421 A</text>
    <text x="255" y="88" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 12 Ω · drops 17.05 V</text>
    <text x="440" y="68" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE B · 18.95 V</text>
    <text x="378" y="220" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R5 = 20 Ω</text>
    <text x="378" y="244" textAnchor="end" fontSize="16" fill={DIM}>drops 18.95 V</text>
    <text x="498" y="158" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 40 Ω</text>
    <text x="498" y="182" textAnchor="end" fontSize="16" fill={DIM}>drops 11.37 V</text>
    <text x="620" y="86" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 60 Ω · 11.37 V</text>
    <text x="555" y="248" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE C · 7.58 V</text>
    <text x="488" y="290" fontSize="16" fontWeight="700" fill={INK}>R4 = 16 Ω · drops 7.58 V</text>
    <text x="152" y="376" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="360" y="414" textAnchor="middle" fontSize="17" fill={DIM}>Neither purely series nor purely parallel — reduce it in stages, from the far end back</text>
    <FormulaPanel
      y={434}
      header="FORMULA — STAGED REDUCTION (LESSON'S OWN STEPS)"
      lines={[
        { t: 'R2 ∥ R3 = 24 Ω → + R4 = 40 Ω → ∥ R5 = 13.3 Ω → + R1 = R_eq 25.33 Ω', b: true },
        { t: 'I_total = 36 ÷ 25.33 = 1.421 A · back-substitute for every drop', c: DIM },
        { t: 'Check by power: P_total = 51.16 W — drops and node voltages must agree.' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>Node voltages are measured to ground — exactly how a meter would check this circuit.</text>
  </Svg>
);

export const ReductionStepsDiagram: React.FC = () => (
  <Svg title="Collapsing a series-parallel network in four moves" h={500}>
    <Title>Collapsing the network — four moves, far end first</Title>
    {[
      { x: 25, y: 70, n: '1', t: 'Combine the parallel pair', l1: 'R2 ∥ R3 = 40 ∥ 60', l2: '= 24 Ω', c: SKY },
      { x: 365, y: 70, n: '2', t: 'Series path down from B', l1: '24 Ω + R4 16 Ω', l2: '= 40 Ω', c: COPPER },
      { x: 25, y: 250, n: '3', t: 'Node B\u2019s total load', l1: 'R5 ∥ 40 Ω = 20 ∥ 40', l2: '= 13.3 Ω', c: VIOLET },
      { x: 365, y: 250, n: '4', t: 'Whole network', l1: 'R1 + 13.3 = 25.33 Ω', l2: 'I = 36 ÷ 25.33 = 1.421 A', c: GREEN },
    ].map((p, i) => (
      <g key={i}>
        <rect x={p.x} y={p.y} width="330" height="150" rx="12" fill={PANEL} stroke={p.c} strokeWidth="2.5" />
        <circle cx={p.x + 34} cy={p.y + 36} r="17" fill={p.c} />
        <text x={p.x + 34} y={p.y + 43} textAnchor="middle" fontSize="18" fontWeight="700" fill={DARK}>{p.n}</text>
        <text x={p.x + 62} y={p.y + 43} fontSize="17.5" fontWeight="700" fill={INK}>{p.t}</text>
        <text x={p.x + 30} y={p.y + 92} fontSize="17" fill={INK}>{p.l1}</text>
        <text x={p.x + 30} y={p.y + 120} fontSize="17" fontWeight="700" fill={p.c}>{p.l2}</text>
      </g>
    ))}
    <text x="360" y="446" textAnchor="middle" fontSize="16" fill={DIM}>Always collapse the group furthest from the source first — then work backwards</text>
    <text x="360" y="474" textAnchor="middle" fontSize="16" fill={DIM}>to the source, and forwards again with Ohm's law to find every voltage.</text>
  </Svg>
);

/* ---------------- Lesson 7: Voltage divider — the flagship poster ---------------- */

export const VoltageDividerDiagram: React.FC = () => (
  <Svg title="The voltage divider: two resistors share the input, the output taps the middle" h={716}>
    <Arrow id="a3-l7d" />
    <Title>Voltage divider — tap the middle, take a fraction</Title>
    {/* source */}
    <line x1="140" y1="110" x2="140" y2="223" stroke={WIRE} strokeWidth="3.5" />
    <line x1="140" y1="237" x2="140" y2="370" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={140} cy={230} />
    <text x="104" y="222" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="106" y="258" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <text x="162" y="222" fontSize="17" fontWeight="700" fill={COPPER}>V_in = 12 V</text>
    <text x="162" y="246" fontSize="16" fill={DIM}>input source</text>
    {/* divider chain */}
    <path d="M140 110 H300" stroke={WIRE} strokeWidth="3.5" />
    <line x1="300" y1="110" x2="300" y2="138" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={300} cy={170} />
    <line x1="300" y1="202" x2="300" y2="240" stroke={WIRE} strokeWidth="3.5" />
    <line x1="300" y1="240" x2="300" y2="258" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={300} cy={290} />
    <line x1="300" y1="322" x2="300" y2="370" stroke={WIRE} strokeWidth="3.5" />
    <path d="M140 370 H430" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={430} y={370} />
    <text x="456" y="396" fontSize="15" fill={DIM}>GND · 0 V</text>
    {/* polarity + labels */}
    <text x="322" y="146" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="322" y="200" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <text x="272" y="266" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="272" y="320" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <text x="196" y="164" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R1 = 12 kΩ</text>
    <text x="196" y="188" textAnchor="end" fontSize="16" fill={DIM}>top · drops 9.60 V</text>
    <text x="196" y="284" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R2 = 3.0 kΩ</text>
    <text x="196" y="308" textAnchor="end" fontSize="16" fill={DIM}>bottom · drops 2.40 V</text>
    <path d="M196 110 H238" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l7d)" />
    <text x="217" y="94" textAnchor="middle" fontSize="16" fill={COPPER}>I = 0.80 mA</text>
    {/* output tap + test point */}
    <Dot cx={300} cy={240} />
    <path d="M300 240 H404" stroke={COPPER} strokeWidth="3.5" />
    <circle cx="416" cy="240" r="9" fill="none" stroke={COPPER} strokeWidth="3" />
    <text x="356" y="222" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>TP1 · output node</text>
    <text x="356" y="272" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>V_out = 2.40 V</text>
    <text x="356" y="296" textAnchor="middle" fontSize="15" fill={DIM}>measure here: red probe on TP1,</text>
    <text x="356" y="318" textAnchor="middle" fontSize="15" fill={DIM}>black probe on GND</text>
    {/* derivation poster panel */}
    <rect x="448" y="86" width="248" height="252" rx="12" fill={PANEL2} stroke={COPPER2} strokeWidth="2.5" />
    <text x="468" y="116" fontSize="16" fontWeight="700" fill={COPPER}>DIVIDER RULE — DERIVATION</text>
    <text x="468" y="146" fontSize="16" fill={INK}>Same I through R1 and R2:</text>
    <text x="468" y="172" fontSize="16" fill={INK}>I = V_in ÷ (R1 + R2)</text>
    <text x="468" y="198" fontSize="16" fill={INK}>V_out = I × R2, so</text>
    <text x="468" y="228" fontSize="17" fontWeight="700" fill={INK}>V_out = V_in × R2/(R1+R2)</text>
    <text x="468" y="258" fontSize="16" fill={DIM}>= 12 × 3.0 ÷ (12 + 3.0)</text>
    <text x="468" y="284" fontSize="16" fill={DIM}>= 12 × 0.20 = 2.40 V</text>
    <text x="468" y="314" fontSize="16" fontWeight="700" fill={GREEN}>Key idea: out = in ×</text>
    <text x="468" y="336" fontSize="16" fontWeight="700" fill={GREEN}>(bottom ÷ whole chain)</text>
    <text x="360" y="428" textAnchor="middle" fontSize="17" fill={DIM}>The same current flows through R1 and R2, so voltage splits in proportion to resistance</text>
    <FormulaPanel
      y={448}
      header="FORMULA — THE SAME DIVIDER AT THE LESSON'S OTHER INPUT"
      lines={[
        { t: 'At V_in = 15 V:  V_out = 15 × 3.0 ÷ 15 = 15 × 0.20 = 3.00 V', b: true },
        { t: 'Divider current at 12 V: I = 12 ÷ 15 kΩ = 0.80 mA · static power at 15 V = 15 mW', c: DIM },
        { t: 'Chosen values: R1 = 12.0 kΩ, R2 = 3.0 kΩ — a standard-value pair for a 5:1 tap.' },
      ]}
    />
    <text x="24" y="640" fontSize="15" fill={DIM}>Unloaded divider — connecting a load to TP1 changes the ratio (that is Lesson 16).</text>
    <text x="24" y="666" fontSize="15" fill={DIM}>Terminals: input across the whole chain (+12 V / GND), output at TP1 to GND.</text>
    <text x="24" y="692" fontSize="15" fill={COPPER}>Read it off the drawing: 9.60 V + 2.40 V = 12 V — KVL holds at a glance.</text>
  </Svg>
);

export const WiperSweepDiagram: React.FC = () => (
  <Svg title="A potentiometer is a divider with a movable tap" h={560}>
    <Title>A potentiometer — a divider with a movable tap</Title>
    <rect x="150" y="110" width="34" height="215" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M167 76 V110" stroke={WIRE} strokeWidth="3.5" />
    <path d="M167 325 V360" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={167} y={360} />
    <text x="167" y="62" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>V_in = 12 V</text>
    <text x="128" y="212" textAnchor="end" fontSize="16" fill={DIM}>track =</text>
    <text x="128" y="234" textAnchor="end" fontSize="16" fill={DIM}>10 kΩ</text>
    <text x="196" y="392" fontSize="15" fill={DIM}>GND · 0 V</text>
    {[
      { y: 123, label: 'wiper at the TOP', v: 'V_out = 12 V — the full input', c: ROSE },
      { y: 217, label: 'wiper HALFWAY', v: 'V_out = 6 V — half the track below', c: COPPER },
      { y: 312, label: 'wiper at the BOTTOM', v: 'V_out = 0 V — nothing below the tap', c: SKY },
    ].map((w, i) => (
      <g key={i}>
        <path d={`M184 ${w.y} H300`} stroke={w.c} strokeWidth="3.5" />
        <path d={`M262 ${w.y} l18 -8 v16 Z`} fill={w.c} />
        <Dot cx={316} cy={w.y} color={w.c} />
        <text x="340" y={w.y - 4} fontSize="16" fontWeight="700" fill={w.c}>{w.label}</text>
        <text x="340" y={w.y + 20} fontSize="16" fill={INK}>{w.v}</text>
      </g>
    ))}
    <rect x="24" y="424" width="672" height="58" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y="450" fontSize="16" fontWeight="700" fill={COPPER}>THE SAME DIVIDER RULE, WITH A MOVING R2</text>
    <text x="44" y="474" fontSize="16" fill={INK}>V_out = V_in × (track below the wiper ÷ whole track) — turn the knob, slide the ratio.</text>
    <text x="24" y="518" fontSize="15" fill={DIM}>Three states of one control: full, half, zero — every voltage in between is available.</text>
    <text x="24" y="544" fontSize="15" fill={DIM}>The wiper is a test point that moves: it samples the track's voltage at its position.</text>
  </Svg>
);

/* ---------------- Lesson 8: Current division ---------------- */

export const CurrentShuntDiagram: React.FC = () => (
  <Svg title="Current division in an ammeter shunt: the meter sips, the shunt swallows" h={648}>
    <Arrow id="a3-l8d" />
    <Title>Current division — the ammeter shunt</Title>
    <path d="M70 120 H250" stroke={WIRE} strokeWidth="3.5" />
    <path d="M130 120 H180" stroke={COPPER} strokeWidth="4" markerEnd="url(#a3-l8d)" />
    <text x="70" y="92" fontSize="17" fontWeight="700" fill={SKY}>I_total = 10.0 A arrives</text>
    <line x1="250" y1="120" x2="250" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <line x1="470" y1="120" x2="470" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <path d="M250 120 H470" stroke={WIRE} strokeWidth="3.5" />
    <path d="M250 270 H650" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="250" cy="195" r="24" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="250" y="202" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>M</text>
    <ResV cx={470} cy={195} />
    <Dot cx={250} cy={120} />
    <Dot cx={470} cy={120} />
    <Dot cx={250} cy={270} color={GREEN} />
    <Dot cx={470} cy={270} color={GREEN} />
    <path d="M560 270 H610" stroke={COPPER} strokeWidth="4" markerEnd="url(#a3-l8d)" />
    <text x="650" y="300" textAnchor="end" fontSize="17" fontWeight="700" fill={SKY}>10.0 A leaves</text>
    <text x="228" y="168" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>meter coil</text>
    <text x="228" y="192" textAnchor="end" fontSize="16" fill={DIM}>R = 50 Ω</text>
    <text x="228" y="252" textAnchor="end" fontSize="16" fill={SKY}>I_meter = 1.0 mA</text>
    <text x="492" y="168" fontSize="16" fontWeight="700" fill={INK}>precision shunt</text>
    <text x="492" y="192" fontSize="16" fill={DIM}>R = 5 mΩ</text>
    <text x="492" y="252" fontSize="16" fill={ROSE}>I_shunt = 9.999 A</text>
    <text x="360" y="322" textAnchor="middle" fontSize="17" fill={INK}>Both branches sit across the SAME 50 mV — current splits in inverse proportion to R</text>
    <text x="360" y="350" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>The delicate meter reads its 1 mA sip; the rugged shunt carries the other 99.99%</text>
    <FormulaPanel
      y={372}
      header="FORMULA — CURRENT DIVIDER, WORKED ON THE SHUNT"
      lines={[
        { t: 'I_branch = I_total × (the OTHER R) ÷ (R1 + R2) — note the swap', b: true },
        { t: 'Meter: 10.0 × 0.005 ÷ 50.005 ≈ 1.0 mA · both branches at 50 mV', c: DIM },
        { t: 'Shunt R = 5.00 mΩ · shunt power = 0.50 W · at 5.0 A total, meter reads 0.500 mA' },
      ]}
    />
    <text x="24" y="588" fontSize="15" fill={DIM}>Measurement points: the meter IS the measurement — it samples 1 part in 10,000.</text>
    <text x="24" y="614" fontSize="15" fill={DIM}>Idealised split: lead and contact resistance are ignored in this teaching model.</text>
  </Svg>
);

export const InverseProportionDiagram: React.FC = () => (
  <Svg title="Why current favours the easy path: inverse proportion" h={560}>
    <Arrow id="a3-l8p" color={ROSE} />
    <Title>Inverse proportion — current favours the easy path</Title>
    <text x="360" y="84" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Same voltage, two paths — the shares are upside-down versus resistance</text>
    <path d="M180 120 H540" stroke={WIRE} strokeWidth="3.5" />
    <path d="M180 270 H540" stroke={WIRE} strokeWidth="3.5" />
    <line x1="270" y1="120" x2="270" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <line x1="450" y1="120" x2="450" y2="270" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={270} cy={195} />
    <ResV cx={450} cy={195} />
    <Dot cx={270} cy={120} />
    <Dot cx={450} cy={120} />
    <path d="M270 140 V158" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l8p)" />
    <path d="M450 140 V158" stroke={ROSE} strokeWidth="7" markerEnd="url(#a3-l8p)" />
    <text x="248" y="188" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>BIG R · 50 Ω</text>
    <text x="248" y="212" textAnchor="end" fontSize="16" fill={SKY}>thin share of current</text>
    <text x="472" y="188" fontSize="16" fontWeight="700" fill={INK}>tiny R · 5 mΩ</text>
    <text x="472" y="212" fontSize="16" fill={ROSE}>flood of current</text>
    <rect x="60" y="308" width="600" height="92" rx="12" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="360" y="340" textAnchor="middle" fontSize="17.5" fontWeight="700" fill={COPPER}>I_branch = I_total × (the OTHER branch's R) ÷ (R1 + R2)</text>
    <text x="360" y="368" textAnchor="middle" fontSize="16" fill={INK}>Notice the swap: a branch's share is set by the resistance it does NOT have</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={DIM}>Lesson check: 10.0 A in → 1.0 mA via 50 Ω, 9.999 A via 5 mΩ</text>
    <text x="24" y="446" fontSize="15" fill={DIM}>Arrow thickness is the visual code: thin arrow = small share, thick arrow = flood.</text>
    <text x="24" y="472" fontSize="15" fill={DIM}>Both branches always share one voltage — that is what forces the inverse split.</text>
    <text x="24" y="498" fontSize="15" fill={COPPER}>If one branch's R falls toward zero, its share rises toward ALL of the current.</text>
  </Svg>
);
