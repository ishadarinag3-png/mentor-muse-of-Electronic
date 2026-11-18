import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 1–4.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines taken ONLY from each lesson's text / worked
 * example / circuit diagram / visual captions, in-diagram titles, and the
 * bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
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
const Lamp: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g stroke={INK} strokeWidth="2.5">
    <circle cx={cx} cy={cy} r="24" fill={PANEL} />
    <line x1={cx - 17} y1={cy - 17} x2={cx + 17} y2={cy + 17} />
    <line x1={cx - 17} y1={cy + 17} x2={cx + 17} y2={cy - 17} />
  </g>
);
const Meter: React.FC<{ cx: number; cy: number; letter: string }> = ({ cx, cy, letter }) => (
  <g>
    <circle cx={cx} cy={cy} r="21" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x={cx} y={cy + 7} textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>{letter}</text>
  </g>
);
const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

/* ---------------- Lesson 1: What is a circuit ---------------- */

export const CircuitAnatomyDiagram: React.FC = () => (
  <Svg title="Anatomy of a circuit: source, switch, lamp and ammeter in one closed loop" h={648}>
    <Arrow id="a3-l1d" />
    <Title>Anatomy of a circuit — one closed loop</Title>
    <path d="M150 110 H570 V330 H150 V227 M150 213 V110" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <BatV x={150} cy={220} />
    <text x="112" y="212" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="114" y="248" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <circle cx="322" cy="110" r="5" fill={INK} />
    <line x1="322" y1="110" x2="398" y2="110" stroke={INK} strokeWidth="4" />
    <circle cx="398" cy="110" r="5" fill={INK} />
    <line x1="570" y1="110" x2="570" y2="196" stroke={WIRE} strokeWidth="3.5" />
    <line x1="570" y1="244" x2="570" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <Lamp cx={570} cy={220} />
    <line x1="150" y1="330" x2="339" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="381" y1="330" x2="570" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <Meter cx={360} cy={330} letter="A" />
    {[[150, 110], [570, 110], [570, 330], [150, 330]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="5" fill={INK} />
    ))}
    <path d="M215 110 H262" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M570 278 V304" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M262 330 H215" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <path d="M150 304 V278" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l1d)" />
    <Ground x={480} y={330} />
    <text x="360" y="80" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>SWITCH S1 — closed, so the loop is complete</text>
    <text x="212" y="98" fontSize="16" fill={SKY}>current I →</text>
    <text x="192" y="250" fontSize="17" fontWeight="700" fill={COPPER}>SOURCE — BT1 · 12.0 V</text>
    <text x="192" y="274" fontSize="16" fill={DIM}>battery: chemical energy becomes the push</text>
    <text x="192" y="140" fontSize="16" fill={DIM}>CONDUCTORS — forward and return wires</text>
    <text x="540" y="176" textAnchor="end" fontSize="17" fontWeight="700" fill={ROSE}>LOAD — headlamp</text>
    <text x="540" y="200" textAnchor="end" fontSize="16" fill={INK}>R_load = 2.40 Ω · takes 11.08 V</text>
    <text x="540" y="224" textAnchor="end" fontSize="16" fill={DIM}>electrical energy → light + heat</text>
    <text x="360" y="300" textAnchor="middle" fontSize="16" fill={DIM}>ammeter in series reads the same I everywhere</text>
    <text x="506" y="356" fontSize="15" fill={DIM}>return · 0 V reference</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>I = 4.62 A through every part — charge is never used up</text>
    <FormulaPanel
      y={412}
      header="FORMULA — THE LOOP, BY OHM'S LAW (WORKED EXAMPLE)"
      lines={[
        { t: 'I = V_s ÷ (R_load + R_wire,total + R_int) = 12.0 ÷ (2.40 + 0.15 + 0.05)', b: true },
        { t: 'I = 12.0 ÷ 2.60 = 4.62 A · V_lamp = 4.62 × 2.40 = 11.08 V', c: DIM },
        { t: 'P_lamp = 51.1 W delivered · 4.26 W wasted in wires + battery' },
      ]}
    />
    <text x="24" y="636" fontSize="15" fill={DIM}>Idealised single-loop model — open S1 anywhere and I falls to 0 A everywhere at once.</text>
  </Svg>
);

export const EnergyRoundTripDiagram: React.FC = () => (
  <Svg title="The energy round trip around a circuit" h={540}>
    <Arrow id="a3-l1p" color={GREEN} />
    <Title>The energy round trip — charge circulates, energy is delivered</Title>
    <rect x="55" y="80" width="255" height="100" rx="12" fill={PANEL} stroke={COPPER2} strokeWidth="2.5" />
    <rect x="410" y="80" width="255" height="100" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2.5" />
    <rect x="410" y="270" width="255" height="100" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2.5" />
    <rect x="55" y="270" width="255" height="100" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2.5" />
    <path d="M318 130 H402" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M537 188 V262" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M402 320 H318" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <path d="M182 262 V188" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l1p)" />
    <text x="182" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>1 · IN THE BATTERY</text>
    <text x="182" y="138" textAnchor="middle" fontSize="16" fill={INK}>chemical energy becomes</text>
    <text x="182" y="162" textAnchor="middle" fontSize="16" fill={INK}>electrical push (EMF)</text>
    <text x="537" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>2 · IN THE WIRES</text>
    <text x="537" y="138" textAnchor="middle" fontSize="16" fill={INK}>charges drift around</text>
    <text x="537" y="162" textAnchor="middle" fontSize="16" fill={INK}>the closed loop</text>
    <text x="537" y="302" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>3 · IN THE LAMP</text>
    <text x="537" y="328" textAnchor="middle" fontSize="16" fill={INK}>electrical energy becomes</text>
    <text x="537" y="352" textAnchor="middle" fontSize="16" fill={INK}>light + heat</text>
    <text x="182" y="302" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>4 · BACK TO START</text>
    <text x="182" y="328" textAnchor="middle" fontSize="16" fill={INK}>the same charges return —</text>
    <text x="182" y="352" textAnchor="middle" fontSize="16" fill={INK}>ready to carry energy again</text>
    <text x="360" y="222" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>Energy makes the delivery;</text>
    <text x="360" y="248" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>charge just goes around</text>
    <rect x="24" y="404" width="672" height="84" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="432" fontSize="16" fontWeight="700" fill={COPPER}>WORKED EXAMPLE, ONE TRIP</text>
    <text x="44" y="458" fontSize="16" fill={INK}>4.62 A circulates · the lamp takes 11.08 V of the 12.0 V · 51.1 W leaves as light + heat</text>
    <text x="44" y="482" fontSize="16" fill={DIM}>and the charges that carried it are already on their way round again.</text>
    <text x="24" y="524" fontSize="15" fill={DIM}>Step order: source → wires → load → return. Nothing is consumed but energy.</text>
  </Svg>
);

/* ---------------- Lesson 2: Nodes, branches, loops ---------------- */

export const NodesBranchesDiagram: React.FC = () => (
  <Svg title="Nodes, branches and loops in a two-mesh network" h={640}>
    <Arrow id="a3-l2d" color={VIOLET} />
    <Title>Nodes, branches and loops — marked on one network</Title>
    <path d="M120 110 H600" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <path d="M120 330 H600" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <line x1="120" y1="110" x2="120" y2="213" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="227" x2="120" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="360" y1="110" x2="360" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <line x1="600" y1="110" x2="600" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={240} cy={110} />
    <ResH cx={480} cy={110} />
    <BatV x={120} cy={220} />
    <ResV cx={360} cy={220} />
    <ResV cx={600} cy={220} />
    <rect x="152" y="142" width="176" height="156" rx="12" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="8 6" />
    <path d="M306 142 H326" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l2d)" />
    <rect x="392" y="142" width="176" height="156" rx="12" fill="none" stroke={VIOLET} strokeWidth="2.5" strokeDasharray="8 6" />
    <Dot cx={120} cy={110} />
    <Dot cx={360} cy={110} />
    <Dot cx={600} cy={110} />
    <Dot cx={120} cy={330} color={GREEN} />
    <Dot cx={360} cy={330} color={GREEN} />
    <Dot cx={600} cy={330} color={GREEN} />
    <text x="120" y="86" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE A</text>
    <text x="360" y="86" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE B</text>
    <text x="600" y="86" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>NODE C</text>
    <text x="240" y="94" textAnchor="middle" fontSize="16" fill={DIM}>R1</text>
    <text x="480" y="94" textAnchor="middle" fontSize="16" fill={DIM}>R3</text>
    <text x="142" y="226" fontSize="16" fill={DIM}>V1 · branch 1</text>
    <text x="378" y="226" fontSize="16" fill={DIM}>R2 · branch 3</text>
    <text x="582" y="226" textAnchor="end" fontSize="16" fill={DIM}>R4 · branch 5</text>
    <text x="240" y="282" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>LOOP 1</text>
    <text x="480" y="282" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>LOOP 2</text>
    <text x="360" y="366" textAnchor="middle" fontSize="16" fill={GREEN}>NODE D — the whole bottom rail is ONE node (0 V), however many parts land on it</text>
    <text x="360" y="404" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>4 essential nodes · 5 branches · 2 meshes + the outer loop</text>
    <FormulaPanel
      y={424}
      header="FORMULA — COUNTING EQUATIONS FROM THE COUNTS"
      lines={[
        { t: 'Independent meshes  M = B − N + 1 = 5 − 4 + 1 = 2  (the two windows)', b: true },
        { t: 'Independent KCL equations = N − 1 = 4 − 1 = 3 — one per node but one', c: DIM },
        { t: 'Count first: the counts tell you exactly how many equations to write.' },
      ]}
    />
    <text x="24" y="624" fontSize="15" fill={DIM}>A plain length of wire is one node — corners of the drawing are not nodes.</text>
  </Svg>
);

export const CountingMethodDiagram: React.FC = () => (
  <Svg title="Counting nodes, branches and loops in three steps" h={520}>
    <Title>Count like an engineer — nodes, branches, loops</Title>
    <rect x="25" y="70" width="216" height="330" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <rect x="252" y="70" width="216" height="330" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <rect x="479" y="70" width="216" height="330" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="133" y="104" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>STEP 1 · NODES</text>
    <line x1="70" y1="170" x2="196" y2="170" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={133} cy={170} />
    <line x1="70" y1="170" x2="70" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <line x1="196" y1="170" x2="196" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <line x1="70" y1="250" x2="196" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={70} cy={170} /><Dot cx={196} cy={170} /><Dot cx={70} cy={250} /><Dot cx={196} cy={250} />
    <text x="133" y="306" textAnchor="middle" fontSize="16" fill={INK}>A node is a junction</text>
    <text x="133" y="330" textAnchor="middle" fontSize="16" fill={INK}>where parts meet.</text>
    <text x="133" y="360" textAnchor="middle" fontSize="16" fill={DIM}>A plain wire rail counts</text>
    <text x="133" y="384" textAnchor="middle" fontSize="16" fill={DIM}>as ONE node.</text>
    <text x="360" y="104" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>STEP 2 · BRANCHES</text>
    <line x1="290" y1="150" x2="430" y2="150" stroke={WIRE} strokeWidth="3.5" />
    <line x1="290" y1="250" x2="430" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <line x1="290" y1="150" x2="290" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <line x1="430" y1="150" x2="430" y2="250" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={290} cy={200} />
    <ResV cx={430} cy={200} />
    <Dot cx={360} cy={150} color={SKY} />
    <Dot cx={360} cy={250} color={SKY} />
    <text x="360" y="306" textAnchor="middle" fontSize="16" fill={INK}>A branch is one path</text>
    <text x="360" y="330" textAnchor="middle" fontSize="16" fill={INK}>between two nodes —</text>
    <text x="360" y="360" textAnchor="middle" fontSize="16" fill={DIM}>usually a single</text>
    <text x="360" y="384" textAnchor="middle" fontSize="16" fill={DIM}>component or source.</text>
    <text x="587" y="104" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>STEP 3 · LOOPS</text>
    <Arrow id="a3-l2p" color={VIOLET} />
    <rect x="512" y="135" width="150" height="130" rx="10" fill="none" stroke={WIRE} strokeWidth="3.5" />
    <path d="M540 152 H630" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <path d="M662 182 V228" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <path d="M634 265 H544" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <path d="M512 228 V182" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#a3-l2p)" />
    <text x="587" y="306" textAnchor="middle" fontSize="16" fill={INK}>A loop is any closed</text>
    <text x="587" y="330" textAnchor="middle" fontSize="16" fill={INK}>path that returns to</text>
    <text x="587" y="360" textAnchor="middle" fontSize="16" fill={DIM}>its start: each window,</text>
    <text x="587" y="384" textAnchor="middle" fontSize="16" fill={DIM}>plus the outer loop.</text>
    <rect x="24" y="424" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="458" textAnchor="middle" fontSize="16" fill={INK}>This lesson's network: 4 essential nodes · 5 branches · 2 meshes + 1 outer loop — count first, equations second.</text>
    <text x="24" y="504" fontSize="15" fill={DIM}>Essential node = a junction of 3 or more branches (plus the reference rail).</text>
  </Svg>
);

/* ---------------- Lesson 3: Schematics & symbols ---------------- */

const Cell: React.FC<{ x: number; y: number; children: React.ReactNode; name: string; note: string }> = ({ x, y, children, name, note }) => (
  <g>
    <rect x={x} y={y} width="216" height="164" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {children}
    <text x={x + 108} y={y + 122} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{name}</text>
    <text x={x + 108} y={y + 146} textAnchor="middle" fontSize="15" fill={DIM}>{note}</text>
  </g>
);

export const SymbolGalleryDiagram: React.FC = () => (
  <Svg title="Standard schematic symbols" h={700}>
    <Title>Symbol gallery — every terminal named</Title>
    <Cell x={25} y={66} name="Battery / cell · BT" note="long plate + · short plate −">
      <line x1="83" y1="112" x2="141" y2="112" stroke={INK} strokeWidth="3.5" />
      <line x1="97" y1="126" x2="127" y2="126" stroke={INK} strokeWidth="8" />
      <line x1="112" y1="86" x2="112" y2="112" stroke={WIRE} strokeWidth="3" />
      <line x1="112" y1="126" x2="112" y2="140" stroke={WIRE} strokeWidth="3" />
      <text x="152" y="108" fontSize="17" fontWeight="700" fill={ROSE}>+</text>
      <text x="152" y="132" fontSize="17" fontWeight="700" fill={SKY}>−</text>
    </Cell>
    <Cell x={252} y={66} name="Resistor · R" note="IEC rectangle — limits current">
      <line x1="290" y1="112" x2="328" y2="112" stroke={WIRE} strokeWidth="3" />
      <rect x="328" y="101" width="64" height="22" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <line x1="392" y1="112" x2="430" y2="112" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={66} name="Capacitor · C" note="two plates — stores charge">
      <line x1="587" y1="84" x2="587" y2="106" stroke={WIRE} strokeWidth="3" />
      <line x1="559" y1="106" x2="615" y2="106" stroke={INK} strokeWidth="3.5" />
      <line x1="559" y1="120" x2="615" y2="120" stroke={INK} strokeWidth="3.5" />
      <line x1="587" y1="120" x2="587" y2="140" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <Cell x={25} y={246} name="Switch · SW (SPST)" note="shown OPEN — breaks the loop">
      <line x1="66" y1="314" x2="98" y2="314" stroke={WIRE} strokeWidth="3" />
      <circle cx="100" cy="314" r="4.5" fill={INK} />
      <line x1="100" y1="314" x2="146" y2="290" stroke={INK} strokeWidth="3.5" />
      <circle cx="152" cy="314" r="4.5" fill={INK} />
      <line x1="152" y1="314" x2="186" y2="314" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <Cell x={252} y={246} name="Ground · GND" note="the 0 V reference point">
      <line x1="360" y1="274" x2="360" y2="296" stroke={WIRE} strokeWidth="3" />
      <line x1="336" y1="296" x2="384" y2="296" stroke={INK} strokeWidth="3" />
      <line x1="344" y1="304" x2="376" y2="304" stroke={INK} strokeWidth="3" />
      <line x1="352" y1="312" x2="368" y2="312" stroke={INK} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={246} name="Lamp" note="circle + cross — filament load">
      <circle cx="587" cy="300" r="22" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <line x1="572" y1="285" x2="602" y2="315" stroke={INK} strokeWidth="2.5" />
      <line x1="572" y1="315" x2="602" y2="285" stroke={INK} strokeWidth="2.5" />
      <line x1="587" y1="268" x2="587" y2="278" stroke={WIRE} strokeWidth="3" />
      <line x1="587" y1="322" x2="587" y2="332" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <Cell x={25} y={426} name="LED / diode · D" note="anode + → cathode − · light out">
      <line x1="112" y1="452" x2="112" y2="464" stroke={WIRE} strokeWidth="3" />
      <path d="M94 464 H130 L112 486 Z" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <line x1="92" y1="486" x2="132" y2="486" stroke={INK} strokeWidth="3" />
      <line x1="112" y1="486" x2="112" y2="498" stroke={WIRE} strokeWidth="3" />
      <Arrow id="a3-l3d" color={COPPER} />
      <path d="M138 468 L152 454" stroke={COPPER} strokeWidth="2.5" markerEnd="url(#a3-l3d)" />
      <path d="M146 478 L160 464" stroke={COPPER} strokeWidth="2.5" markerEnd="url(#a3-l3d)" />
      <text x="66" y="480" fontSize="15" fontWeight="700" fill={ROSE}>+</text>
      <text x="150" y="492" fontSize="15" fontWeight="700" fill={SKY}>−</text>
    </Cell>
    <Cell x={252} y={426} name="Ammeter · A" note="in SERIES — measures current I">
      <circle cx="360" cy="476" r="21" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <text x="360" y="483" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A</text>
      <line x1="360" y1="446" x2="360" y2="455" stroke={WIRE} strokeWidth="3" />
      <line x1="360" y1="497" x2="360" y2="506" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <Cell x={479} y={426} name="Voltmeter · V" note="in PARALLEL — measures voltage">
      <circle cx="587" cy="476" r="21" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
      <text x="587" y="483" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>V</text>
      <line x1="587" y1="446" x2="587" y2="455" stroke={WIRE} strokeWidth="3" />
      <line x1="587" y1="497" x2="587" y2="506" stroke={WIRE} strokeWidth="3" />
    </Cell>
    <rect x="24" y="614" width="672" height="58" rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y="640" fontSize="16" fontWeight="700" fill={COPPER}>THE LESSON CIRCUIT, IN SYMBOLS</text>
    <text x="44" y="664" fontSize="16" fill={INK}>BT1 9 V → SW1 switch → R1 330 Ω → D1 LED (V_f ≈ 2.0 V typ., I_f ≈ 20 mA) → GND 0 V</text>
  </Svg>
);

export const BenchToPaperDiagram: React.FC = () => (
  <Svg title="From the bench to the schematic: the same circuit two ways" h={620}>
    <Arrow id="a3-l3p" color={GREEN} />
    <Title>Bench to paper — the same circuit, drawn two ways</Title>
    <rect x="25" y="70" width="285" height="380" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="167" y="104" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>ON THE BENCH</text>
    <rect x="60" y="150" width="110" height="58" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <rect x="170" y="168" width="10" height="22" fill={COPPER} />
    <text x="115" y="186" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>9 V</text>
    <text x="110" y="232" textAnchor="middle" fontSize="15" fill={DIM}>BT1 · battery</text>
    <rect x="205" y="148" width="52" height="62" rx="8" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <line x1="231" y1="198" x2="231" y2="166" stroke={INK} strokeWidth="5" />
    <circle cx="231" cy="162" r="7" fill={INK} />
    <text x="238" y="232" textAnchor="middle" fontSize="15" fill={DIM}>SW1 · toggle</text>
    <circle cx="167" cy="305" r="24" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <path d="M155 293 L179 317 M155 317 L179 293" stroke={ROSE} strokeWidth="2.5" />
    <path d="M130 278 L116 264 M167 270 V252 M204 278 L218 264" stroke={COPPER} strokeWidth="2.5" />
    <text x="167" y="358" textAnchor="middle" fontSize="15" fill={DIM}>D1 · LED glowing</text>
    <text x="167" y="392" textAnchor="middle" fontSize="15" fill={DIM}>R1 330 Ω hides in the wiring —</text>
    <text x="167" y="414" textAnchor="middle" fontSize="15" fill={DIM}>on paper it gets its own symbol</text>
    <path d="M180 179 H200 M257 179 H280 V305 H196" stroke={LINE} strokeWidth="3" fill="none" />
    <path d="M138 305 H60 V208" stroke={LINE} strokeWidth="3" fill="none" />
    <path d="M322 250 H398" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l3p)" />
    <text x="360" y="226" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>redraw each</text>
    <text x="360" y="282" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>part as a symbol</text>
    <rect x="410" y="70" width="285" height="380" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="552" y="104" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>ON PAPER — THE SCHEMATIC</text>
    <line x1="552" y1="124" x2="552" y2="146" stroke={WIRE} strokeWidth="3" />
    <line x1="522" y1="146" x2="582" y2="146" stroke={INK} strokeWidth="3.5" />
    <line x1="538" y1="158" x2="566" y2="158" stroke={INK} strokeWidth="8" />
    <text x="592" y="158" fontSize="16" fill={COPPER}>BT1 · 9 V</text>
    <text x="512" y="142" textAnchor="end" fontSize="16" fontWeight="700" fill={ROSE}>+</text>
    <text x="512" y="166" textAnchor="end" fontSize="16" fontWeight="700" fill={SKY}>−</text>
    <line x1="552" y1="158" x2="552" y2="184" stroke={WIRE} strokeWidth="3" />
    <circle cx="540" cy="192" r="4.5" fill={INK} />
    <line x1="540" y1="192" x2="580" y2="172" stroke={INK} strokeWidth="3.5" />
    <circle cx="586" cy="192" r="4.5" fill={INK} />
    <text x="600" y="196" fontSize="16" fill={DIM}>SW1 · open</text>
    <line x1="552" y1="192" x2="540" y2="192" stroke={WIRE} strokeWidth="3" />
    <line x1="586" y1="192" x2="586" y2="212" stroke={WIRE} strokeWidth="3" />
    <line x1="552" y1="212" x2="586" y2="212" stroke={WIRE} strokeWidth="3" />
    <line x1="552" y1="212" x2="552" y2="226" stroke={WIRE} strokeWidth="3" />
    <rect x="541" y="226" width="22" height="52" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="576" y="258" fontSize="16" fill={DIM}>R1 · 330 Ω</text>
    <line x1="552" y1="278" x2="552" y2="292" stroke={WIRE} strokeWidth="3" />
    <path d="M534 292 H570 L552 314 Z" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <line x1="532" y1="314" x2="572" y2="314" stroke={INK} strokeWidth="3" />
    <text x="582" y="310" fontSize="16" fill={ROSE}>D1 · LED</text>
    <text x="688" y="332" textAnchor="end" fontSize="15" fill={DIM}>anode up, cathode down</text>
    <line x1="552" y1="314" x2="552" y2="336" stroke={WIRE} strokeWidth="3" />
    <Ground x={552} y={336} />
    <text x="582" y="356" fontSize="16" fill={DIM}>GND · Node 0 · 0 V</text>
    <rect x="24" y="474" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="500" textAnchor="middle" fontSize="16" fill={INK}>Translation never changes a connection — wire on the bench = wire on paper.</text>
    <text x="360" y="524" textAnchor="middle" fontSize="16" fill={DIM}>Only the clutter is removed; designators (BT1, SW1, R1, D1) name every part.</text>
    <text x="24" y="566" fontSize="15" fill={DIM}>Schematic = the circuit with the clutter removed, drawn to be read at a glance.</text>
    <text x="24" y="592" fontSize="15" fill={DIM}>The switch is drawn OPEN here — the standard rest position; the bench photo-state differs.</text>
  </Svg>
);

/* ---------------- Lesson 4: Series circuits ---------------- */

export const SeriesCircuitDiagram: React.FC = () => (
  <Svg title="Series circuit: one current, voltage shared between three resistors" h={648}>
    <Arrow id="a3-l4d" />
    <Title>Series circuit — one current, voltage shared three ways</Title>
    <path d="M120 110 H600 V350 H120 V227 M120 213 V110" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <ResH cx={360} cy={110} />
    <ResV cx={600} cy={180} />
    <ResV cx={600} cy={285} />
    <BatV x={120} cy={220} />
    <text x="84" y="212" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="86" y="248" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <path d="M185 110 H232" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M600 228 V244" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M480 350 H433" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <path d="M120 316 V300" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#a3-l4d)" />
    <Ground x={300} y={350} />
    <text x="360" y="84" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>R1 = 150 Ω · drops 3.79 V</text>
    <text x="312" y="106" fontSize="15" fontWeight="700" fill={ROSE}>+</text>
    <text x="402" y="106" fontSize="15" fontWeight="700" fill={SKY}>−</text>
    <text x="582" y="172" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R2 = 330 Ω · drops 8.34 V</text>
    <text x="582" y="278" textAnchor="end" fontSize="17" fontWeight="700" fill={INK}>R3 = 470 Ω · drops 11.87 V</text>
    <text x="142" y="206" fontSize="17" fontWeight="700" fill={COPPER}>V_s = 24 V</text>
    <text x="142" y="230" fontSize="16" fill={DIM}>source</text>
    <text x="330" y="376" fontSize="15" fill={DIM}>GND · 0 V</text>
    <text x="360" y="212" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>ONE path — ONE current</text>
    <text x="360" y="240" textAnchor="middle" fontSize="17" fill={INK}>I = 25.26 mA through every single part</text>
    <text x="360" y="410" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>3.79 + 8.34 + 11.87 = 24.0 V — the drops share the source exactly</text>
    <FormulaPanel
      y={430}
      header="FORMULA — SERIES: ADD, THEN DIVIDE (DERIVATION)"
      lines={[
        { t: 'R_eq = R1 + R2 + R3 = 150 + 330 + 470 = 950 Ω', b: true },
        { t: 'I = V_s ÷ R_eq = 24 ÷ 950 = 25.26 mA · each drop V = I × R', c: DIM },
        { t: 'Key idea: one current, so voltage splits in proportion to R · P_total = 606.2 mW' },
      ]}
    />
    <text x="24" y="632" fontSize="15" fill={DIM}>Polarity: + where the current enters a resistor, − where it leaves.</text>
  </Svg>
);

export const SeriesReductionDiagram: React.FC = () => (
  <Svg title="Reducing a series chain in four steps" h={440}>
    <Arrow id="a3-l4p" color={GREEN} />
    <Title>Reducing a series chain — four steps</Title>
    {[
      { x: 22, t: '1 · ADD resistances', l1: 'R = 150 + 330 + 470', l2: '= 950 Ω', c: SKY },
      { x: 196, t: '2 · FIND current', l1: 'I = 24 V ÷ 950 Ω', l2: '= 25.26 mA', c: COPPER },
      { x: 370, t: '3 · SHARE voltage', l1: 'V = I × R for each', l2: 'resistor in turn', c: VIOLET },
      { x: 544, t: '4 · CHECK', l1: 'drops add back to', l2: '24.0 V ✓', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width="156" height="130" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 78} y="144" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 78} y="182" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={b.x + 78} y="206" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    <path d="M182 175 H192" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <path d="M356 175 H366" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <path d="M530 175 H540" stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l4p)" />
    <rect x="24" y="272" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="298" textAnchor="middle" fontSize="16" fill={INK}>The 950 Ω equivalent draws exactly the same current from the 24 V source</text>
    <text x="360" y="322" textAnchor="middle" fontSize="16" fill={DIM}>as the three separate resistors — the source cannot tell the difference.</text>
    <text x="24" y="366" fontSize="15" fill={DIM}>Worked values are Lesson 4's own: 150 Ω · 330 Ω · 470 Ω on a 24 V source.</text>
    <text x="24" y="392" fontSize="15" fill={DIM}>Drops from the same example: 3.79 V · 8.34 V · 11.87 V.</text>
    <text x="24" y="418" fontSize="15" fill={COPPER}>One path means one current — that single fact does all the work.</text>
  </Svg>
);
