import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 13–16.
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
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = AMBER }) => (
  <circle cx={cx} cy={cy} r="7" fill={color} stroke="#0f172a" strokeWidth="2" />
);

const StepBoxes: React.FC<{ id: string; title: string; note: string; boxes: { t: string; l1: string; l2: string; c: string }[] }> = ({ id, title, note, boxes }) => (
  <Svg title={title} h={360}>
    <Arrow id={id} color={GREEN} />
    <text x="360" y="52" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{title}</text>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="120" width="156" height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="186" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="210" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 180 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>{note}</text>
  </Svg>
);

/* ---------------- Lesson 13: Open circuits ---------------- */

export const OpenCircuitDiagram: React.FC = () => (
  <Svg title="An open circuit: full voltage across the break, zero current everywhere">
    {/* loop frame */}
    <path d="M140 90 H580" stroke={LINE} strokeWidth="3.5" />
    <path d="M140 320 H580" stroke={LINE} strokeWidth="3.5" />
    <line x1="140" y1="90" x2="140" y2="197" stroke={LINE} strokeWidth="3.5" />
    <line x1="140" y1="217" x2="140" y2="320" stroke={LINE} strokeWidth="3.5" />
    <BatV x={140} cy={207} />
    <ResH cx={270} cy={90} />
    {/* closed switch on top */}
    <circle cx="392" cy="90" r="5" fill={INK} />
    <line x1="392" y1="90" x2="452" y2="90" stroke={INK} strokeWidth="4" />
    <circle cx="452" cy="90" r="5" fill={INK} />
    {/* relay coil on right branch, upper part */}
    <line x1="580" y1="90" x2="580" y2="128" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={580} cy={160} />
    {/* open switch below the coil */}
    <line x1="580" y1="192" x2="580" y2="228" stroke={LINE} strokeWidth="3.5" />
    <circle cx="580" cy="234" r="5" fill={ROSE} />
    <line x1="580" y1="234" x2="540" y2="262" stroke={ROSE} strokeWidth="4" />
    <circle cx="580" cy="272" r="5" fill={ROSE} />
    <line x1="580" y1="272" x2="580" y2="320" stroke={LINE} strokeWidth="3.5" />
    {/* labels */}
    <text x="118" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="118" y="224" textAnchor="end" fontSize="16" fill={DIM}>supply</text>
    <text x="270" y="62" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>F1 fuse — intact</text>
    <text x="422" y="62" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>S1 — closed</text>
    <text x="556" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>relay coil 120 Ω</text>
    <text x="556" y="174" textAnchor="end" fontSize="16" fill={DIM}>drops 0 V — no current!</text>
    <text x="530" y="252" textAnchor="end" fontSize="17" fontWeight="700" fill={ROSE}>S2 — OPEN FAULT</text>
    <text x="530" y="276" textAnchor="end" fontSize="16" fill={ROSE}>the FULL 24 V stands across this gap</text>
    <text x="200" y="130" fontSize="16" fill={AMBER}>node: 24 V</text>
    <text x="200" y="296" fontSize="16" fill={DIM}>below the break: 0 V</text>
    <rect x="90" y="348" width="540" height="50" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="379" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>I = 0 A everywhere — so every healthy part drops I × R = 0 V</text>
  </Svg>
);

export const VoltageHuntDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l13p"
    title="Hunting an open with a voltmeter"
    note="An open circuit announces itself: the full supply voltage appears across the break and nowhere else"
    boxes={[
      { t: '1 · SYMPTOM', l1: 'circuit dead,', l2: 'I = 0 everywhere', c: SKY },
      { t: '2 · MEASURE along', l1: 'healthy parts drop', l2: 'about 0 V each', c: AMBER },
      { t: '3 · FIND 24 V', l1: 'full supply across', l2: 'exactly one gap', c: ROSE },
      { t: '4 · THAT is the open', l1: 'switch, break or', l2: 'blown fuse — fix it', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 14: Short circuits ---------------- */

export const ShortCircuitDiagram: React.FC = () => (
  <Svg title="A dead short across a real battery: 800 amperes through a wrench">
    <Arrow id="a3-l14d" color={ROSE} />
    {/* loop */}
    <path d="M120 80 H560" stroke={LINE} strokeWidth="3.5" />
    <path d="M120 320 H560" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="80" x2="120" y2="187" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="213" x2="120" y2="320" stroke={LINE} strokeWidth="3.5" />
    <BatV x={120} cy={200} />
    <line x1="560" y1="80" x2="560" y2="320" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={300} cy={80} />
    {/* terminals and the wrench */}
    <path d="M560 140 H596" stroke={LINE} strokeWidth="3.5" />
    <path d="M560 260 H596" stroke={LINE} strokeWidth="3.5" />
    <Dot cx={600} cy={140} color={ROSE} />
    <Dot cx={600} cy={260} color={ROSE} />
    <line x1="600" y1="140" x2="600" y2="260" stroke={ROSE} strokeWidth="11" />
    <text x="600" y="292" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>WRENCH · 5 mΩ</text>
    <text x="600" y="118" textAnchor="middle" fontSize="16" fill={DIM}>terminals</text>
    {/* surge arrows */}
    <path d="M400 80 H460" stroke={ROSE} strokeWidth="5" markerEnd="url(#a3-l14d)" />
    <path d="M560 180 V220" stroke={ROSE} strokeWidth="5" markerEnd="url(#a3-l14d)" />
    {/* labels */}
    <text x="98" y="192" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>real 12 V</text>
    <text x="98" y="216" textAnchor="end" fontSize="16" fill={DIM}>battery</text>
    <text x="300" y="52" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>internal resistance R_int = 10 mΩ — part of the battery itself</text>
    <text x="330" y="180" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>I_sc = 800 A</text>
    <text x="330" y="210" textAnchor="middle" fontSize="16" fill={INK}>nothing limits the current but 15 mΩ of total resistance</text>
    <text x="330" y="238" textAnchor="middle" fontSize="16" fill={DIM}>heating: 6.4 kW inside the battery · 3.2 kW in the wrench</text>
    <rect x="80" y="344" width="560" height="50" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="375" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Terminal voltage collapses 12 V → 4.0 V — the rest is lost inside the source</text>
  </Svg>
);

export const ShortEventDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l14p"
    title="Anatomy of a short-circuit event"
    note="Protection exists to turn a short circuit into an open circuit — the safe failure"
    boxes={[
      { t: '1 · THE FAULT', l1: 'a conductor bridges', l2: 'the load — bypassed', c: SKY },
      { t: '2 · THE SURGE', l1: 'current limited only', l2: 'by milliohms: 800 A', c: AMBER },
      { t: '3 · THE HEAT', l1: 'I²R heating explodes', l2: 'kilowatts in ms', c: ROSE },
      { t: '4 · THE RESCUE', l1: 'fuse melts, breaker', l2: 'trips — loop opened', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 15: Real wires & parasitics ---------------- */

export const WireResistanceDiagram: React.FC = () => (
  <Svg title="A long cable run: the wires themselves are resistors in the loop">
    {/* loop */}
    <path d="M120 90 H600" stroke={LINE} strokeWidth="3.5" />
    <path d="M120 300 H600" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="90" x2="120" y2="187" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="213" x2="120" y2="300" stroke={LINE} strokeWidth="3.5" />
    <BatV x={120} cy={200} />
    <rect x="240" y="79" width="220" height="22" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <rect x="240" y="289" width="220" height="22" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <line x1="600" y1="90" x2="600" y2="300" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={600} cy={195} />
    {/* labels */}
    <text x="98" y="192" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>12.0 V</text>
    <text x="98" y="216" textAnchor="end" fontSize="16" fill={DIM}>supply</text>
    <text x="350" y="62" textAnchor="middle" fontSize="16" fontWeight="700" fill={AMBER}>forward wire = 0.164 Ω resistor</text>
    <text x="350" y="130" textAnchor="middle" fontSize="16" fill={DIM}>drops 0.246 V at 1.50 A</text>
    <text x="350" y="272" textAnchor="middle" fontSize="16" fill={DIM}>drops another 0.246 V</text>
    <text x="350" y="338" textAnchor="middle" fontSize="16" fontWeight="700" fill={AMBER}>return wire = 0.164 Ω resistor</text>
    <text x="578" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>camera load 7.67 Ω</text>
    <text x="578" y="174" textAnchor="end" fontSize="16" fill={GREEN}>receives only 11.51 V</text>
    {/* voltage journey bar */}
    <rect x="130" y="362" width="150" height="34" fill="#78350f" />
    <rect x="280" y="362" width="230" height="34" fill="#065f46" />
    <rect x="510" y="362" width="150" height="34" fill="#78350f" />
    <text x="205" y="384" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>go wire −0.25 V</text>
    <text x="395" y="384" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>load gets 11.51 V</text>
    <text x="585" y="384" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>return −0.25 V</text>
  </Svg>
);

export const WireTheftDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l15p"
    title="How a wire steals voltage, step by step"
    note="The cures: shorten the run, thicken the wire, or raise the supply voltage"
    boxes={[
      { t: '1 · WIRE HAS R', l1: 'R = ρL/A — longer and', l2: 'thinner means more Ω', c: SKY },
      { t: '2 · CURRENT FLOWS', l1: 'the same I passes', l2: 'wire and load alike', c: AMBER },
      { t: '3 · WIRE DROPS V', l1: 'V = I × R_wire is', l2: 'stolen from the loop', c: ROSE },
      { t: '4 · LOAD GETS LESS', l1: '12.00 − 0.25 − 0.25', l2: '= 11.51 V at the load', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 16: Loaded voltage dividers ---------------- */

const MiniDivider: React.FC<{ x: number; loaded: boolean }> = ({ x, loaded }) => (
  <g>
    <path d={`M${x} 80 H${x + 130}`} stroke={LINE} strokeWidth="3.5" />
    <line x1={x + 65} y1="80" x2={x + 65} y2="108" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={x + 65} cy={140} />
    <line x1={x + 65} y1="172" x2={x + 65} y2="208" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={x + 65} cy={240} />
    <line x1={x + 65} y1="272" x2={x + 65} y2="300" stroke={LINE} strokeWidth="3.5" />
    <path d={`M${x} 300 H${x + 220}`} stroke={LINE} strokeWidth="3.5" />
    <Dot cx={x + 65} cy={190} color={loaded ? ROSE : GREEN} />
    <path d={`M${x + 65} 190 H${x + 150}`} stroke={loaded ? ROSE : GREEN} strokeWidth="3" />
    <circle cx={x + 162} cy="190" r="7" fill="none" stroke={loaded ? ROSE : GREEN} strokeWidth="2.5" />
    {loaded ? (
      <g>
        <path d={`M${x + 130} 190 V300`} stroke={LINE} strokeWidth="3.5" />
        <ResV cx={x + 130} cy={245} />
      </g>
    ) : null}
  </g>
);

export const LoadedDividerDiagram: React.FC = () => (
  <Svg title="The loading effect: the same divider, before and after the load connects">
    <text x="180" y="48" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>UNLOADED</text>
    <text x="565" y="48" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>LOADED — RL = 10 kΩ attached</text>
    <MiniDivider x={115} loaded={false} />
    <MiniDivider x={440} loaded={true} />
    {/* labels left */}
    <text x="98" y="135" textAnchor="end" fontSize="15.5" fill={DIM}>R1 10 kΩ</text>
    <text x="98" y="245" textAnchor="end" fontSize="15.5" fill={DIM}>R2 10 kΩ</text>
    <text x="295" y="196" fontSize="17" fontWeight="700" fill={GREEN}>V_out = 5.00 V</text>
    <text x="180" y="330" textAnchor="middle" fontSize="16" fill={DIM}>10 V in · ratio 10/(10+10)</text>
    {/* labels right */}
    <text x="423" y="135" textAnchor="end" fontSize="15.5" fill={DIM}>R1 10 kΩ</text>
    <text x="423" y="245" textAnchor="end" fontSize="15.5" fill={DIM}>R2 10 kΩ</text>
    <text x="582" y="252" fontSize="15.5" fontWeight="700" fill={INK}>RL = 10 kΩ</text>
    <text x="602" y="150" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>V_out = 3.33 V</text>
    <text x="505" y="330" textAnchor="middle" fontSize="16" fill={DIM}>lower leg is now 10 ∥ 10 = 5 kΩ</text>
    <text x="360" y="382" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>The load is not a passive observer — it joins the divider and re-ratios it: 5.00 V → 3.33 V</text>
  </Svg>
);

export const LoadingStepsDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l16p"
    title="The loading effect, step by step"
    note="Rule of thumb: a divider feeds a load cleanly only if the load is at least 10× its lower resistor"
    boxes={[
      { t: '1 · START unloaded', l1: '10k over 10k gives', l2: 'V_out = 5.00 V', c: SKY },
      { t: '2 · ATTACH the load', l1: 'RL = 10 kΩ lands', l2: 'directly across R2', c: AMBER },
      { t: '3 · R2 IS REPLACED', l1: '10k ∥ 10k = 5 kΩ', l2: 'in the lower leg', c: ROSE },
      { t: '4 · OUTPUT SAGS', l1: 'ratio 5/(10+5) gives', l2: 'V_out = 3.33 V', c: GREEN },
    ]}
  />
);
