import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 5–8.
 * Proper schematic symbols, labelled parts, colour coding; dark reader palette.
 * viewBox is 720 wide; font sizes >= 15 keep labels readable at phone width.
 */
const INK = '#e2e8f0';
const DIM = '#94a3b8';
const SKY = '#38bdf8';
const AMBER = '#fbbf24';
const GREEN = '#34d399';
const ROSE = '#fb7185';
const VIOLET = '#a78bfa';
const PANEL = '#1e293b';
const LINE = '#64748b';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 420, children }) => (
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
const Gnd: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={cx} y1={cy} x2={cx} y2={cy + 10} />
    <line x1={cx - 16} y1={cy + 10} x2={cx + 16} y2={cy + 10} />
    <line x1={cx - 10} y1={cy + 17} x2={cx + 10} y2={cy + 17} />
    <line x1={cx - 4} y1={cy + 24} x2={cx + 4} y2={cy + 24} />
  </g>
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = AMBER }) => (
  <circle cx={cx} cy={cy} r="7" fill={color} stroke="#0f172a" strokeWidth="2" />
);

/* ---------------- Lesson 5: Parallel circuits ---------------- */

export const ParallelCircuitDiagram: React.FC = () => (
  <Svg title="Parallel circuit: three branches across the same 12 volts">
    <Arrow id="a3-l5d" />
    {/* rails */}
    <path d="M110 90 H610" stroke={LINE} strokeWidth="3.5" />
    <path d="M110 330 H610" stroke={LINE} strokeWidth="3.5" />
    {/* source branch (split by battery plates) */}
    <line x1="110" y1="90" x2="110" y2="203" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="217" x2="110" y2="330" stroke={LINE} strokeWidth="3.5" />
    <BatV x={110} cy={210} />
    {/* three load branches */}
    {[290, 450, 590].map((x) => (
      <g key={x}>
        <line x1={x} y1="90" x2={x} y2="330" stroke={LINE} strokeWidth="3.5" />
        <ResV cx={x} cy={210} />
        <path d={`M${x} 118 V148`} stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l5d)" />
      </g>
    ))}
    <path d="M150 90 H205" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l5d)" />
    {/* labels */}
    <text x="360" y="58" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>+12 V rail — every branch connects across the FULL 12 V</text>
    <text x="215" y="72" fontSize="16" fill={SKY}>I_total = 1.20 A</text>
    <text x="132" y="200" fontSize="17" fontWeight="700" fill={AMBER}>12 V</text>
    <text x="132" y="224" fontSize="16" fill={DIM}>source</text>
    <text x="312" y="180" fontSize="16" fontWeight="700" fill={INK}>R1 = 30 Ω</text>
    <text x="312" y="204" fontSize="16" fill={SKY}>I1 = 0.40 A</text>
    <text x="472" y="180" fontSize="16" fontWeight="700" fill={INK}>R2 = 20 Ω</text>
    <text x="472" y="204" fontSize="16" fill={SKY}>I2 = 0.60 A</text>
    <text x="612" y="180" fontSize="16" fontWeight="700" fill={INK}>R3 = 60 Ω</text>
    <text x="612" y="204" fontSize="16" fill={SKY}>I3 = 0.20 A</text>
    <text x="360" y="362" textAnchor="middle" fontSize="16" fill={DIM}>0 V return rail — all branch currents rejoin here</text>
    <text x="360" y="394" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>0.40 + 0.60 + 0.20 = 1.20 A — branch currents ADD, voltage does not divide</text>
  </Svg>
);

export const ParallelReductionDiagram: React.FC = () => (
  <Svg title="Reducing parallel branches in four steps" h={360}>
    <Arrow id="a3-l5p" color={GREEN} />
    <text x="360" y="52" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Parallel: work with the currents, they are what add up</text>
    {[
      { x: 22, t: '1 · SAME voltage', l1: '12 V across', l2: 'every branch', c: SKY },
      { x: 196, t: '2 · BRANCH currents', l1: 'I = V ÷ R in each:', l2: '0.40 · 0.60 · 0.20 A', c: AMBER },
      { x: 370, t: '3 · ADD currents', l1: 'I = 0.40 + 0.60', l2: '+ 0.20 → 1.20 A', c: VIOLET },
      { x: 544, t: '4 · EQUIVALENT', l1: 'R_eq = 12 V ÷ 1.20 A', l2: '= 10 Ω', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="120" width="156" height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 78} y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 78} y="186" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={b.x + 78} y="210" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    <path d="M182 180 H192" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <path d="M356 180 H366" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <path d="M530 180 H540" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l5p)" />
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>Every extra branch makes R_eq SMALLER — 10 Ω here is less than the smallest</text>
    <text x="360" y="328" textAnchor="middle" fontSize="17" fill={DIM}>branch (20 Ω), because the source sees more paths for its current.</text>
  </Svg>
);

/* ---------------- Lesson 6: Series-parallel reduction ---------------- */

export const SeriesParallelNetworkDiagram: React.FC = () => (
  <Svg title="A series-parallel network with node voltages marked">
    <Arrow id="a3-l6d" />
    {/* source branch */}
    <line x1="120" y1="90" x2="120" y2="203" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="217" x2="120" y2="330" stroke={LINE} strokeWidth="3.5" />
    <BatV x={120} cy={210} />
    {/* top rail with R1 to node B */}
    <path d="M120 90 H640" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={255} cy={90} />
    {/* bottom rail */}
    <path d="M120 330 H640" stroke={LINE} strokeWidth="3.5" />
    <Gnd cx={120} cy={330} />
    {/* R5 branch at node B */}
    <line x1="400" y1="90" x2="400" y2="330" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={400} cy={205} />
    {/* parallel pair R2 / R3 from top rail down to node C rail */}
    <line x1="520" y1="90" x2="520" y2="200" stroke={LINE} strokeWidth="3.5" />
    <line x1="620" y1="90" x2="620" y2="200" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={520} cy={145} />
    <ResV cx={620} cy={145} />
    <path d="M470 200 H640" stroke={LINE} strokeWidth="3.5" />
    {/* R4 from node C down to bottom rail */}
    <line x1="470" y1="200" x2="470" y2="330" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={470} cy={265} />
    {/* nodes */}
    <Dot cx={400} cy={90} />
    <Dot cx={470} cy={200} />
    <path d="M150 90 H180" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l6d)" />
    {/* labels */}
    <text x="142" y="200" fontSize="17" fontWeight="700" fill={AMBER}>36 V</text>
    <text x="190" y="70" fontSize="16" fill={SKY}>I = 1.42 A</text>
    <text x="255" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 12 Ω</text>
    <text x="400" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE B · 18.95 V</text>
    <text x="378" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R5 = 20 Ω</text>
    <text x="498" y="140" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 40 Ω</text>
    <text x="620" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 60 Ω</text>
    <text x="555" y="230" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE C · 7.58 V</text>
    <text x="488" y="270" fontSize="16" fontWeight="700" fill={INK}>R4 = 16 Ω</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fill={DIM}>Neither purely series nor purely parallel — reduce it in stages, from the far end back</text>
  </Svg>
);

export const ReductionStepsDiagram: React.FC = () => (
  <Svg title="Collapsing a series-parallel network in four moves">
    {/* 2x2 panels */}
    {[
      { x: 25, y: 35, n: '1', t: 'Combine the parallel pair', l1: 'R2 ∥ R3 = 40 ∥ 60', l2: '= 24 Ω', c: SKY },
      { x: 365, y: 35, n: '2', t: 'Series path down from B', l1: '24 Ω + R4 16 Ω', l2: '= 40 Ω', c: AMBER },
      { x: 25, y: 225, n: '3', t: 'Node B’s total load', l1: 'R5 ∥ 40 Ω = 20 ∥ 40', l2: '= 13.3 Ω', c: VIOLET },
      { x: 365, y: 225, n: '4', t: 'Whole network', l1: 'R1 + 13.3 = 25.3 Ω', l2: 'I = 36 ÷ 25.3 = 1.42 A', c: GREEN },
    ].map((p, i) => (
      <g key={i}>
        <rect x={p.x} y={p.y} width="330" height="160" rx="14" fill={PANEL} stroke={p.c} strokeWidth="2.5" />
        <circle cx={p.x + 34} cy={p.y + 36} r="17" fill={p.c} />
        <text x={p.x + 34} y={p.y + 43} textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">{p.n}</text>
        <text x={p.x + 62} y={p.y + 43} fontSize="17.5" fontWeight="700" fill={INK}>{p.t}</text>
        <text x={p.x + 30} y={p.y + 96} fontSize="17" fill={INK}>{p.l1}</text>
        <text x={p.x + 30} y={p.y + 126} fontSize="17" fontWeight="700" fill={p.c}>{p.l2}</text>
      </g>
    ))}
    <text x="360" y="412" textAnchor="middle" fontSize="16" fill={DIM}>Always collapse the group furthest from the source first — then work backwards</text>
  </Svg>
);

/* ---------------- Lesson 7: Voltage divider ---------------- */

export const VoltageDividerDiagram: React.FC = () => (
  <Svg title="The voltage divider: two resistors share the input, the output taps the middle">
    <Arrow id="a3-l7d" />
    {/* source branch */}
    <line x1="140" y1="90" x2="140" y2="203" stroke={LINE} strokeWidth="3.5" />
    <line x1="140" y1="217" x2="140" y2="350" stroke={LINE} strokeWidth="3.5" />
    <BatV x={140} cy={210} />
    {/* divider chain */}
    <path d="M140 90 H300" stroke={LINE} strokeWidth="3.5" />
    <line x1="300" y1="90" x2="300" y2="118" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={300} cy={150} />
    <line x1="300" y1="182" x2="300" y2="248" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={300} cy={280} />
    <path d="M140 350 H430" stroke={LINE} strokeWidth="3.5" />
    <line x1="300" y1="312" x2="300" y2="350" stroke={LINE} strokeWidth="3.5" />
    <Gnd cx={430} cy={350} />
    {/* output tap */}
    <Dot cx={300} cy={215} />
    <path d="M300 215 H470" stroke={AMBER} strokeWidth="3.5" />
    <circle cx="486" cy="215" r="9" fill="none" stroke={AMBER} strokeWidth="3" />
    <path d="M190 90 H232" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l7d)" />
    {/* labels */}
    <text x="162" y="200" fontSize="17" fontWeight="700" fill={AMBER}>V_in = 12 V</text>
    <text x="322" y="156" fontSize="17" fontWeight="700" fill={INK}>R1 = 12 kΩ (top)</text>
    <text x="322" y="286" fontSize="17" fontWeight="700" fill={INK}>R2 = 3.0 kΩ (bottom)</text>
    <text x="505" y="222" fontSize="18" fontWeight="700" fill={AMBER}>V_out = 2.4 V</text>
    <text x="322" y="222" fontSize="16" fill={DIM}>output node</text>
    {/* formula panel */}
    <rect x="478" y="60" width="222" height="118" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="589" y="90" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>V_out = V_in × R2/(R1+R2)</text>
    <text x="589" y="120" textAnchor="middle" fontSize="16" fill={INK}>= 12 × 3/(12+3) = 12 × 0.2</text>
    <text x="589" y="148" textAnchor="middle" fontSize="16" fill={INK}>= 2.4 V</text>
    <text x="360" y="398" textAnchor="middle" fontSize="17" fill={DIM}>The same current flows through R1 and R2, so the voltage splits in proportion to resistance</text>
  </Svg>
);

export const WiperSweepDiagram: React.FC = () => (
  <Svg title="A potentiometer is a divider with a movable tap">
    {/* pot track */}
    <rect x="150" y="95" width="34" height="215" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M167 60 V95" stroke={LINE} strokeWidth="3.5" />
    <path d="M167 310 V345" stroke={LINE} strokeWidth="3.5" />
    <Gnd cx={167} cy={345} />
    <text x="167" y="45" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>V_in = 12 V</text>
    <text x="120" y="200" textAnchor="end" fontSize="16" fill={DIM}>track =</text>
    <text x="120" y="222" textAnchor="end" fontSize="16" fill={DIM}>10 kΩ</text>
    {/* three wiper positions */}
    {[
      { y: 108, label: 'wiper at the TOP', v: 'V_out = 12 V — the full input', c: ROSE },
      { y: 202, label: 'wiper HALFWAY', v: 'V_out = 6 V — half the track below', c: AMBER },
      { y: 297, label: 'wiper at the BOTTOM', v: 'V_out = 0 V — nothing below the tap', c: SKY },
    ].map((w, i) => (
      <g key={i}>
        <path d={`M184 ${w.y} H300`} stroke={w.c} strokeWidth="3.5" />
        <path d={`M262 ${w.y} l18 -8 v16 Z`} fill={w.c} />
        <Dot cx={316} cy={w.y} color={w.c} />
        <text x="340" y={w.y - 4} fontSize="16" fontWeight="700" fill={w.c}>{w.label}</text>
        <text x="340" y={w.y + 20} fontSize="16" fill={INK}>{w.v}</text>
      </g>
    ))}
    <text x="360" y="398" textAnchor="middle" fontSize="17" fill={DIM}>Turn the knob and the tap slides — every voltage between 0 V and V_in is available</text>
  </Svg>
);

/* ---------------- Lesson 8: Current division ---------------- */

export const CurrentShuntDiagram: React.FC = () => (
  <Svg title="Current division in an ammeter shunt: the meter sips, the shunt swallows">
    <Arrow id="a3-l8d" />
    {/* main path in */}
    <path d="M70 110 H250" stroke={LINE} strokeWidth="3.5" />
    <path d="M130 110 H180" stroke={SKY} strokeWidth="4" markerEnd="url(#a3-l8d)" />
    <text x="70" y="82" fontSize="17" fontWeight="700" fill={SKY}>I_total = 10.0 A arrives</text>
    {/* branches */}
    <line x1="250" y1="110" x2="250" y2="250" stroke={LINE} strokeWidth="3.5" />
    <line x1="470" y1="110" x2="470" y2="250" stroke={LINE} strokeWidth="3.5" />
    <path d="M250 110 H470" stroke={LINE} strokeWidth="3.5" />
    <path d="M250 250 H650" stroke={LINE} strokeWidth="3.5" />
    <circle cx="250" cy="180" r="24" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="250" y="187" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>M</text>
    <ResV cx={470} cy={180} />
    <Dot cx={250} cy={110} />
    <Dot cx={470} cy={110} />
    <path d="M560 250 H610" stroke={SKY} strokeWidth="4" markerEnd="url(#a3-l8d)" />
    <text x="650" y="240" textAnchor="end" fontSize="17" fontWeight="700" fill={SKY}>10.0 A leaves</text>
    {/* labels */}
    <text x="228" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>meter coil</text>
    <text x="228" y="172" textAnchor="end" fontSize="16" fill={DIM}>R = 50 Ω</text>
    <text x="228" y="238" textAnchor="end" fontSize="16" fill={SKY}>I_meter = 1.0 mA</text>
    <text x="492" y="150" fontSize="16" fontWeight="700" fill={INK}>precision shunt</text>
    <text x="492" y="172" fontSize="16" fill={DIM}>R = 5 mΩ</text>
    <text x="492" y="238" fontSize="16" fill={ROSE}>I_shunt = 9.999 A</text>
    <text x="360" y="320" textAnchor="middle" fontSize="17" fill={INK}>Both branches sit across the SAME voltage — the current splits in inverse proportion to resistance</text>
    <text x="360" y="352" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>The delicate meter reads its 1 mA sip; the rugged shunt carries the other 99.99%</text>
  </Svg>
);

export const InverseProportionDiagram: React.FC = () => (
  <Svg title="Why current favours the easy path: inverse proportion">
    <Arrow id="a3-l8p" color={ROSE} />
    <text x="360" y="48" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>Same voltage, two paths — the shares are upside-down versus resistance</text>
    {/* mini two-branch schematic */}
    <path d="M180 100 H540" stroke={LINE} strokeWidth="3.5" />
    <path d="M180 250 H540" stroke={LINE} strokeWidth="3.5" />
    <line x1="270" y1="100" x2="270" y2="250" stroke={LINE} strokeWidth="3.5" />
    <line x1="450" y1="100" x2="450" y2="250" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={270} cy={175} />
    <ResV cx={450} cy={175} />
    <Dot cx={270} cy={100} />
    <Dot cx={450} cy={100} />
    <path d="M270 122 V140" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l8p)" />
    <path d="M450 122 V140" stroke={ROSE} strokeWidth="7" markerEnd="url(#a3-l8p)" />
    <text x="248" y="168" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>BIG R · 50 Ω</text>
    <text x="248" y="192" textAnchor="end" fontSize="16" fill={SKY}>thin share of current</text>
    <text x="472" y="168" fontSize="16" fontWeight="700" fill={INK}>tiny R · 5 mΩ</text>
    <text x="472" y="192" fontSize="16" fill={ROSE}>flood of current</text>
    {/* formula panel */}
    <rect x="90" y="292" width="540" height="86" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="360" y="326" textAnchor="middle" fontSize="17.5" fontWeight="700" fill={AMBER}>I_branch = I_total × (the OTHER branch’s R) ÷ (R1 + R2)</text>
    <text x="360" y="356" textAnchor="middle" fontSize="16" fill={INK}>Notice the swap: a branch’s share is set by the resistance it does NOT have</text>
  </Svg>
);
