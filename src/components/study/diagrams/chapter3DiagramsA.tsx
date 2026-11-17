import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 1–4.
 * Drawn in code for the Visual-First Teaching Standard: proper schematic
 * symbols (IEC resistor rectangles, battery plate pairs, ground, switch,
 * lamp, meter circles), labelled parts, colour coding.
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

/** Horizontal IEC resistor centred at (cx, cy); body 64 x 22. */
const ResH: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 32} y={cy - 11} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
/** Vertical IEC resistor centred at (cx, cy); body 22 x 64. */
const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);
/** Battery in a vertical wire at x: long plate (+) above, short thick plate (-) below, gap centred at cy. */
const BatV: React.FC<{ x: number; cy: number }> = ({ x, cy }) => (
  <g>
    <line x1={x - 30} y1={cy - 7} x2={x + 30} y2={cy - 7} stroke={INK} strokeWidth="3" />
    <line x1={x - 14} y1={cy + 7} x2={x + 14} y2={cy + 7} stroke={INK} strokeWidth="7" />
  </g>
);
/** Ground symbol hanging below (cx, cy). */
const Gnd: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={cx} y1={cy} x2={cx} y2={cy + 10} />
    <line x1={cx - 16} y1={cy + 10} x2={cx + 16} y2={cy + 10} />
    <line x1={cx - 10} y1={cy + 17} x2={cx + 10} y2={cy + 17} />
    <line x1={cx - 4} y1={cy + 24} x2={cx + 4} y2={cy + 24} />
  </g>
);
/** Lamp (circle with X) centred at (cx, cy). */
const Lamp: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g stroke={INK} strokeWidth="2.5">
    <circle cx={cx} cy={cy} r="24" fill={PANEL} />
    <line x1={cx - 17} y1={cy - 17} x2={cx + 17} y2={cy + 17} />
    <line x1={cx - 17} y1={cy + 17} x2={cx + 17} y2={cy - 17} />
  </g>
);
/** Meter circle with a letter, centred at (cx, cy). */
const Meter: React.FC<{ cx: number; cy: number; letter: string }> = ({ cx, cy, letter }) => (
  <g>
    <circle cx={cx} cy={cy} r="21" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x={cx} y={cy + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{letter}</text>
  </g>
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = AMBER }) => (
  <circle cx={cx} cy={cy} r="7" fill={color} stroke="#0f172a" strokeWidth="2" />
);

/* ---------------- Lesson 1: What is a circuit ---------------- */

export const CircuitAnatomyDiagram: React.FC = () => (
  <Svg title="Anatomy of a circuit: source, switch, lamp and ammeter in one closed loop">
    <Arrow id="a3-l1d" />
    {/* loop wires (left branch split by the battery plates) */}
    <path d="M150 90 H570 V330 H150 V217 M150 203 V90" stroke={LINE} strokeWidth="3.5" fill="none" />
    <BatV x={150} cy={210} />
    {/* switch on top branch (closed blade) */}
    <circle cx="322" cy="90" r="5" fill={INK} />
    <line x1="322" y1="90" x2="398" y2="90" stroke={INK} strokeWidth="4" />
    <circle cx="398" cy="90" r="5" fill={INK} />
    {/* lamp on right branch */}
    <line x1="570" y1="90" x2="570" y2="186" stroke={LINE} strokeWidth="3.5" />
    <line x1="570" y1="234" x2="570" y2="330" stroke={LINE} strokeWidth="3.5" />
    <Lamp cx={570} cy={210} />
    {/* ammeter on bottom branch */}
    <line x1="150" y1="330" x2="339" y2="330" stroke={LINE} strokeWidth="3.5" />
    <line x1="381" y1="330" x2="570" y2="330" stroke={LINE} strokeWidth="3.5" />
    <Meter cx={360} cy={330} letter="A" />
    {/* current arrows */}
    <path d="M215 90 H262" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M570 268 V300" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M262 330 H215" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M150 300 V268" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    {/* labels */}
    <text x="205" y="72" fontSize="16" fill={SKY}>current I</text>
    <text x="360" y="58" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>SWITCH S — closed, so the loop is complete</text>
    <text x="192" y="200" fontSize="17" fontWeight="700" fill={AMBER}>DC SOURCE</text>
    <text x="192" y="224" fontSize="16" fill={DIM}>12 V battery: pushes the charge</text>
    <text x="192" y="130" fontSize="16" fill={DIM}>CONDUCTORS — plain wires, forward and return</text>
    <text x="540" y="160" textAnchor="end" fontSize="17" fontWeight="700" fill={ROSE}>LAMP — the load</text>
    <text x="540" y="182" textAnchor="end" fontSize="16" fill={DIM}>turns electrical energy into light + heat</text>
    <text x="360" y="385" textAnchor="middle" fontSize="16" fill={DIM}>The ammeter reads the SAME current I — charge is never used up</text>
  </Svg>
);

export const EnergyRoundTripDiagram: React.FC = () => (
  <Svg title="The energy round trip around a circuit">
    <Arrow id="a3-l1p" color={GREEN} />
    {/* stage boxes */}
    <rect x="55" y="55" width="255" height="92" rx="14" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <rect x="410" y="55" width="255" height="92" rx="14" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <rect x="410" y="265" width="255" height="92" rx="14" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <rect x="55" y="265" width="255" height="92" rx="14" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    {/* arrows around the cycle */}
    <path d="M318 101 H402" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M537 155 V257" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M402 311 H318" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M182 257 V155" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    {/* box texts */}
    <text x="182" y="88" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>1 · IN THE BATTERY</text>
    <text x="182" y="114" textAnchor="middle" fontSize="16" fill={INK}>chemical energy becomes</text>
    <text x="182" y="136" textAnchor="middle" fontSize="16" fill={INK}>electrical push (EMF)</text>
    <text x="537" y="88" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>2 · IN THE WIRES</text>
    <text x="537" y="114" textAnchor="middle" fontSize="16" fill={INK}>charges drift around</text>
    <text x="537" y="136" textAnchor="middle" fontSize="16" fill={INK}>the closed loop</text>
    <text x="537" y="298" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>3 · IN THE LAMP</text>
    <text x="537" y="324" textAnchor="middle" fontSize="16" fill={INK}>electrical energy becomes</text>
    <text x="537" y="346" textAnchor="middle" fontSize="16" fill={INK}>light + heat</text>
    <text x="182" y="298" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>4 · BACK TO START</text>
    <text x="182" y="324" textAnchor="middle" fontSize="16" fill={INK}>the same charges return —</text>
    <text x="182" y="346" textAnchor="middle" fontSize="16" fill={INK}>ready to carry energy again</text>
    <text x="360" y="200" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>Energy makes the delivery;</text>
    <text x="360" y="226" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>charge just goes around</text>
  </Svg>
);

/* ---------------- Lesson 2: Nodes, branches, loops ---------------- */

export const NodesBranchesDiagram: React.FC = () => (
  <Svg title="Nodes, branches and loops in a two-mesh network">
    <Arrow id="a3-l2d" color={VIOLET} />
    {/* rails and branches */}
    <path d="M120 100 H600" stroke={LINE} strokeWidth="3.5" fill="none" />
    <path d="M120 320 H600" stroke={LINE} strokeWidth="3.5" fill="none" />
    <line x1="120" y1="100" x2="120" y2="203" stroke={LINE} strokeWidth="3.5" />
    <line x1="120" y1="217" x2="120" y2="320" stroke={LINE} strokeWidth="3.5" />
    <line x1="360" y1="100" x2="360" y2="320" stroke={LINE} strokeWidth="3.5" />
    <line x1="600" y1="100" x2="600" y2="320" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={240} cy={100} />
    <ResH cx={480} cy={100} />
    <BatV x={120} cy={210} />
    <ResV cx={360} cy={210} />
    <ResV cx={600} cy={210} />
    {/* loop outlines */}
    <rect x="152" y="132" width="176" height="156" rx="12" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="8 6" />
    <path d="M310 132 H328" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l2d)" />
    <rect x="392" y="132" width="176" height="156" rx="12" fill="none" stroke={VIOLET} strokeWidth="2.5" strokeDasharray="8 6" />
    {/* nodes */}
    <Dot cx={120} cy={100} />
    <Dot cx={360} cy={100} />
    <Dot cx={600} cy={100} />
    <Dot cx={360} cy={320} />
    {/* labels */}
    <text x="120" y="72" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE A</text>
    <text x="360" y="72" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE B</text>
    <text x="600" y="72" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE C</text>
    <text x="240" y="82" textAnchor="middle" fontSize="16" fill={DIM}>R1</text>
    <text x="480" y="82" textAnchor="middle" fontSize="16" fill={DIM}>R3</text>
    <text x="140" y="215" fontSize="16" fill={DIM}>V1</text>
    <text x="378" y="215" fontSize="16" fill={DIM}>R2</text>
    <text x="582" y="215" textAnchor="end" fontSize="16" fill={DIM}>R4</text>
    <text x="240" y="222" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>LOOP 1</text>
    <text x="480" y="222" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>LOOP 2</text>
    <text x="600" y="352" textAnchor="end" fontSize="16" fill={DIM}>the whole bottom rail is ONE node (0 V)</text>
    <text x="360" y="392" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>4 essential nodes · 5 branches · 3 loops (2 windows + the outer loop)</text>
  </Svg>
);

export const CountingMethodDiagram: React.FC = () => (
  <Svg title="Counting nodes, branches and loops in three steps">
    {/* panels */}
    <rect x="25" y="30" width="216" height="360" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <rect x="252" y="30" width="216" height="360" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <rect x="479" y="30" width="216" height="360" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {/* panel 1: nodes */}
    <text x="133" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>STEP 1 · NODES</text>
    <line x1="70" y1="150" x2="196" y2="150" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={133} cy={150} />
    <line x1="70" y1="150" x2="70" y2="230" stroke={LINE} strokeWidth="3.5" />
    <line x1="196" y1="150" x2="196" y2="230" stroke={LINE} strokeWidth="3.5" />
    <line x1="70" y1="230" x2="196" y2="230" stroke={LINE} strokeWidth="3.5" />
    <Dot cx={70} cy={150} />
    <Dot cx={196} cy={150} />
    <Dot cx={70} cy={230} />
    <Dot cx={196} cy={230} />
    <text x="133" y="290" textAnchor="middle" fontSize="16" fill={INK}>A node is a junction</text>
    <text x="133" y="314" textAnchor="middle" fontSize="16" fill={INK}>where parts meet.</text>
    <text x="133" y="346" textAnchor="middle" fontSize="16" fill={DIM}>A plain wire rail counts</text>
    <text x="133" y="370" textAnchor="middle" fontSize="16" fill={DIM}>as ONE node.</text>
    {/* panel 2: branches */}
    <text x="360" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>STEP 2 · BRANCHES</text>
    <line x1="290" y1="130" x2="430" y2="130" stroke={LINE} strokeWidth="3.5" />
    <line x1="290" y1="230" x2="430" y2="230" stroke={LINE} strokeWidth="3.5" />
    <line x1="290" y1="130" x2="290" y2="230" stroke={LINE} strokeWidth="3.5" />
    <line x1="430" y1="130" x2="430" y2="230" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={290} cy={180} />
    <ResV cx={430} cy={180} />
    <Dot cx={360} cy={130} />
    <Dot cx={360} cy={230} />
    <text x="360" y="290" textAnchor="middle" fontSize="16" fill={INK}>A branch is one path</text>
    <text x="360" y="314" textAnchor="middle" fontSize="16" fill={INK}>between two nodes —</text>
    <text x="360" y="346" textAnchor="middle" fontSize="16" fill={DIM}>usually a single</text>
    <text x="360" y="370" textAnchor="middle" fontSize="16" fill={DIM}>component or source.</text>
    {/* panel 3: loops */}
    <text x="587" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>STEP 3 · LOOPS</text>
    <rect x="512" y="115" width="150" height="130" rx="10" fill="none" stroke={LINE} strokeWidth="3.5" />
    <path d="M540 142 H634" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <Arrow id="a3-l2p" color={VIOLET} />
    <path d="M662 172 V218" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <path d="M634 245 H540" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <path d="M512 218 V172" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <text x="587" y="290" textAnchor="middle" fontSize="16" fill={INK}>A loop is any closed</text>
    <text x="587" y="314" textAnchor="middle" fontSize="16" fill={INK}>path that returns to</text>
    <text x="587" y="346" textAnchor="middle" fontSize="16" fill={DIM}>its start: each window,</text>
    <text x="587" y="370" textAnchor="middle" fontSize="16" fill={DIM}>plus the outer loop.</text>
  </Svg>
);

/* ---------------- Lesson 3: Schematics & symbols ---------------- */

const Cell: React.FC<{ x: number; y: number; children: React.ReactNode; name: string; note?: string }> = ({ x, y, children, name, note }) => (
  <g>
    <rect x={x} y={y} width="216" height="112" rx="12" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {children}
    <text x={x + 108} y={y + 84} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{name}</text>
    {note ? <text x={x + 108} y={y + 104} textAnchor="middle" fontSize="15" fill={DIM}>{note}</text> : null}
  </g>
);

export const SymbolGalleryDiagram: React.FC = () => (
  <Svg title="Standard schematic symbols">
    {/* row 1 */}
    <Cell x={25} y={28} name="Battery / cell" note="long plate = +">
      <line x1="83" y1="66" x2="141" y2="66" stroke={INK} strokeWidth="3.5" />
      <line x1="97" y1="80" x2="127" y2="80" stroke={INK} strokeWidth="8" />
      <line x1="112" y1="40" x2="112" y2="66" stroke={LINE} strokeWidth="3" />
      <line x1="112" y1="80" x2="112" y2="92" stroke={LINE} strokeWidth="3" />
      <text x="152" y="62" fontSize="17" fontWeight="700" fill={AMBER}>+</text>
      <text x="152" y="86" fontSize="17" fontWeight="700" fill={DIM}>−</text>
    </Cell>
    <Cell x={252} y={28} name="Resistor" note="IEC rectangle">
      <line x1="290" y1="66" x2="328" y2="66" stroke={LINE} strokeWidth="3" />
      <rect x="328" y="55" width="64" height="22" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
      <line x1="392" y1="66" x2="430" y2="66" stroke={LINE} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={28} name="Capacitor" note="two plates, gap between">
      <line x1="587" y1="38" x2="587" y2="60" stroke={LINE} strokeWidth="3" />
      <line x1="559" y1="60" x2="615" y2="60" stroke={INK} strokeWidth="3.5" />
      <line x1="559" y1="74" x2="615" y2="74" stroke={INK} strokeWidth="3.5" />
      <line x1="587" y1="74" x2="587" y2="94" stroke={LINE} strokeWidth="3" />
    </Cell>
    {/* row 2 */}
    <Cell x={25} y={154} name="Switch (SPST)" note="shown open">
      <line x1="66" y1="222" x2="98" y2="222" stroke={LINE} strokeWidth="3" />
      <circle cx="100" cy="222" r="4.5" fill={INK} />
      <line x1="100" y1="222" x2="146" y2="198" stroke={INK} strokeWidth="3.5" />
      <circle cx="152" cy="222" r="4.5" fill={INK} />
      <line x1="152" y1="222" x2="186" y2="222" stroke={LINE} strokeWidth="3" />
    </Cell>
    <Cell x={252} y={154} name="Ground" note="0 V reference">
      <line x1="360" y1="182" x2="360" y2="204" stroke={LINE} strokeWidth="3" />
      <line x1="336" y1="204" x2="384" y2="204" stroke={INK} strokeWidth="3" />
      <line x1="344" y1="212" x2="376" y2="212" stroke={INK} strokeWidth="3" />
      <line x1="352" y1="220" x2="368" y2="220" stroke={INK} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={154} name="Lamp" note="circle with a cross">
      <circle cx="587" cy="208" r="22" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
      <line x1="572" y1="193" x2="602" y2="223" stroke={INK} strokeWidth="2.5" />
      <line x1="572" y1="223" x2="602" y2="193" stroke={INK} strokeWidth="2.5" />
      <line x1="587" y1="176" x2="587" y2="186" stroke={LINE} strokeWidth="3" />
      <line x1="587" y1="230" x2="587" y2="240" stroke={LINE} strokeWidth="3" />
    </Cell>
    {/* row 3 */}
    <Cell x={25} y={280} name="LED / diode" note="arrow = current direction">
      <line x1="112" y1="306" x2="112" y2="318" stroke={LINE} strokeWidth="3" />
      <path d="M94 318 H130 L112 340 Z" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
      <line x1="92" y1="340" x2="132" y2="340" stroke={INK} strokeWidth="3" />
      <line x1="112" y1="340" x2="112" y2="352" stroke={LINE} strokeWidth="3" />
      <path d="M138 322 L152 308" stroke={AMBER} strokeWidth="2.5" markerEnd="url(#a3-l3d)" />
      <path d="M146 332 L160 318" stroke={AMBER} strokeWidth="2.5" markerEnd="url(#a3-l3d)" />
      <Arrow id="a3-l3d" color={AMBER} />
    </Cell>
    <Cell x={252} y={280} name="Ammeter" note="in series — measures I">
      <circle cx="360" cy="330" r="21" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
      <text x="360" y="337" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A</text>
      <line x1="360" y1="300" x2="360" y2="309" stroke={LINE} strokeWidth="3" />
      <line x1="360" y1="351" x2="360" y2="360" stroke={LINE} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={280} name="Voltmeter" note="in parallel — measures V">
      <circle cx="587" cy="330" r="21" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
      <text x="587" y="337" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>V</text>
      <line x1="587" y1="300" x2="587" y2="309" stroke={LINE} strokeWidth="3" />
      <line x1="587" y1="351" x2="587" y2="360" stroke={LINE} strokeWidth="3" />
    </Cell>
  </Svg>
);

export const BenchToPaperDiagram: React.FC = () => (
  <Svg title="From the bench to the schematic: the same circuit two ways">
    <Arrow id="a3-l3p" color={GREEN} />
    {/* bench panel */}
    <rect x="25" y="45" width="285" height="330" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <text x="167" y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>ON THE BENCH</text>
    {/* battery pack drawing */}
    <rect x="60" y="130" width="110" height="58" rx="8" fill="#0f172a" stroke={AMBER} strokeWidth="2.5" />
    <rect x="170" y="148" width="10" height="22" fill={AMBER} />
    <text x="115" y="166" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>9 V</text>
    <text x="115" y="212" textAnchor="middle" fontSize="15" fill={DIM}>battery pack</text>
    {/* toggle switch drawing */}
    <rect x="205" y="128" width="52" height="62" rx="8" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
    <line x1="231" y1="178" x2="231" y2="146" stroke={INK} strokeWidth="5" />
    <circle cx="231" cy="142" r="7" fill={INK} />
    <text x="231" y="212" textAnchor="middle" fontSize="15" fill={DIM}>toggle switch</text>
    {/* LED drawing */}
    <circle cx="167" cy="285" r="24" fill="#0f172a" stroke={ROSE} strokeWidth="2.5" />
    <path d="M155 273 L179 297 M155 297 L179 273" stroke={ROSE} strokeWidth="2.5" />
    <path d="M130 258 L116 244 M167 250 V232 M204 258 L218 244" stroke={AMBER} strokeWidth="2.5" />
    <text x="167" y="338" textAnchor="middle" fontSize="15" fill={DIM}>LED glowing</text>
    <path d="M180 159 H200 M257 159 H280 V285 H196" stroke={LINE} strokeWidth="3" fill="none" />
    <path d="M138 285 H60 V188" stroke={LINE} strokeWidth="3" fill="none" />
    {/* arrow between panels */}
    <path d="M322 210 H398" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l3p)" />
    <text x="360" y="188" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>redraw each</text>
    <text x="360" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>part as a symbol</text>
    {/* paper panel */}
    <rect x="410" y="45" width="285" height="330" rx="14" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="552" y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>ON PAPER — THE SCHEMATIC</text>
    {/* vertical schematic */}
    <line x1="552" y1="105" x2="552" y2="128" stroke={LINE} strokeWidth="3" />
    <line x1="522" y1="128" x2="582" y2="128" stroke={INK} strokeWidth="3.5" />
    <line x1="538" y1="140" x2="566" y2="140" stroke={INK} strokeWidth="8" />
    <text x="592" y="140" fontSize="16" fill={AMBER}>BT1 · 9 V</text>
    <line x1="552" y1="140" x2="552" y2="168" stroke={LINE} strokeWidth="3" />
    <circle cx="540" cy="176" r="4.5" fill={INK} />
    <line x1="540" y1="176" x2="580" y2="156" stroke={INK} strokeWidth="3.5" />
    <circle cx="586" cy="176" r="4.5" fill={INK} />
    <line x1="586" y1="176" x2="586" y2="196" stroke={LINE} strokeWidth="3" />
    <line x1="552" y1="176" x2="540" y2="176" stroke={LINE} strokeWidth="3" />
    <line x1="552" y1="196" x2="586" y2="196" stroke={LINE} strokeWidth="3" />
    <text x="600" y="180" fontSize="16" fill={DIM}>SW1</text>
    <line x1="552" y1="196" x2="552" y2="212" stroke={LINE} strokeWidth="3" />
    <rect x="541" y="212" width="22" height="52" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
    <text x="576" y="244" fontSize="16" fill={DIM}>R1 · 330 Ω</text>
    <line x1="552" y1="264" x2="552" y2="278" stroke={LINE} strokeWidth="3" />
    <path d="M534 278 H570 L552 300 Z" fill="#0f172a" stroke={INK} strokeWidth="2.5" />
    <line x1="532" y1="300" x2="572" y2="300" stroke={INK} strokeWidth="3" />
    <text x="582" y="296" fontSize="16" fill={ROSE}>D1 · LED</text>
    <line x1="552" y1="300" x2="552" y2="322" stroke={LINE} strokeWidth="3" />
    <line x1="528" y1="322" x2="576" y2="322" stroke={INK} strokeWidth="3" />
    <line x1="536" y1="330" x2="568" y2="330" stroke={INK} strokeWidth="3" />
    <line x1="544" y1="338" x2="560" y2="338" stroke={INK} strokeWidth="3" />
    <text x="582" y="330" fontSize="16" fill={DIM}>GND</text>
  </Svg>
);

/* ---------------- Lesson 4: Series circuits ---------------- */

export const SeriesCircuitDiagram: React.FC = () => (
  <Svg title="Series circuit: one current, voltage shared between three resistors">
    <Arrow id="a3-l4d" />
    {/* loop (left branch split by the battery plates) */}
    <path d="M120 80 H600 V340 H120 V217 M120 203 V80" stroke={LINE} strokeWidth="3.5" fill="none" />
    <ResH cx={360} cy={80} />
    <ResV cx={600} cy={155} />
    <ResV cx={600} cy={265} />
    <BatV x={120} cy={210} />
    {/* current arrows */}
    <path d="M185 80 H232" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M600 205 V222" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M480 340 H433" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M120 300 V283" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    {/* labels */}
    <text x="360" y="52" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R1 = 150 Ω · drops 3.79 V</text>
    <text x="582" y="150" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R2 = 330 Ω · drops 8.34 V</text>
    <text x="582" y="260" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R3 = 470 Ω · drops 11.87 V</text>
    <text x="142" y="200" fontSize="17" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="142" y="224" fontSize="16" fill={DIM}>source</text>
    <text x="360" y="195" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>ONE path — ONE current</text>
    <text x="360" y="224" textAnchor="middle" fontSize="17" fill={INK}>I = 25.3 mA through every single part</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>3.79 + 8.34 + 11.87 = 24.0 V — the drops share the source voltage exactly</text>
  </Svg>
);

export const SeriesReductionDiagram: React.FC = () => (
  <Svg title="Reducing a series chain in four steps" h={360}>
    <Arrow id="a3-l4p" color={GREEN} />
    <text x="360" y="52" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Replace the whole chain with ONE equivalent resistor</text>
    {/* step boxes */}
    {[
      { x: 22, t: '1 · ADD resistances', l1: 'R = 150 + 330 + 470', l2: '= 950 Ω', c: SKY },
      { x: 196, t: '2 · FIND current', l1: 'I = 24 V ÷ 950 Ω', l2: '= 25.3 mA', c: AMBER },
      { x: 370, t: '3 · SHARE voltage', l1: 'V = I × R for each', l2: 'resistor in turn', c: VIOLET },
      { x: 544, t: '4 · CHECK', l1: 'drops add back to', l2: '24.0 V ✓', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="120" width="156" height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 78} y="152" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 78} y="186" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={b.x + 78} y="210" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    <path d="M182 180 H192" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <path d="M356 180 H366" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <path d="M530 180 H540" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>The 950 Ω equivalent draws exactly the same current from the 24 V source</text>
    <text x="360" y="328" textAnchor="middle" fontSize="17" fill={DIM}>as the three separate resistors — the source cannot tell the difference.</text>
  </Svg>
);
