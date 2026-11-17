import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 9–12.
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

/* ---------------- Lesson 9: Kirchhoff's Current Law ---------------- */

export const KclNodeDiagram: React.FC = () => (
  <Svg title="KCL at one node: five amperes in, five amperes out">
    <Arrow id="a3-l9d" />
    {/* current source feeding the node from above */}
    <line x1="360" y1="18" x2="360" y2="34" stroke={LINE} strokeWidth="3.5" />
    <circle cx="360" cy="55" r="21" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d="M360 45 V65" stroke={AMBER} strokeWidth="3.5" markerEnd="url(#a3-l9d)" />
    <line x1="360" y1="76" x2="360" y2="118" stroke={LINE} strokeWidth="3.5" />
    <text x="382" y="50" fontSize="16" fontWeight="700" fill={AMBER}>current source</text>
    <text x="382" y="72" fontSize="16" fill={SKY}>5.00 A flows IN</text>
    {/* the node */}
    <circle cx="360" cy="125" r="10" fill={AMBER} stroke="#0f172a" strokeWidth="2" />
    <text x="382" y="118" fontSize="17" fontWeight="700" fill={AMBER}>NODE A</text>
    <text x="382" y="140" fontSize="16" fill={DIM}>V_A = 24 V</text>
    {/* branches */}
    {[160, 360, 560].map((x) => (
      <g key={x}>
        <line x1={x} y1="125" x2={x} y2="320" stroke={LINE} strokeWidth="3.5" />
        <ResV cx={x} cy={215} />
        <path d={`M${x} 140 V162`} stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l9d)" />
      </g>
    ))}
    <path d="M160 125 H560" stroke={LINE} strokeWidth="3.5" />
    <path d="M120 320 H640" stroke={LINE} strokeWidth="3.5" />
    <Gnd cx={640} cy={320} />
    {/* branch labels */}
    <text x="138" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R1 = 10 Ω</text>
    <text x="138" y="224" textAnchor="end" fontSize="16" fill={SKY}>I1 = 2.40 A</text>
    <text x="338" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R2 = 20 Ω</text>
    <text x="338" y="224" textAnchor="end" fontSize="16" fill={SKY}>I2 = 1.20 A</text>
    <text x="582" y="200" fontSize="16" fontWeight="700" fill={INK}>R3 = 17.14 Ω</text>
    <text x="582" y="224" fontSize="16" fill={SKY}>I3 = 1.40 A</text>
    <text x="360" y="368" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>IN = OUT: 5.00 A = 2.40 + 1.20 + 1.40 A — charge never piles up at a node</text>
  </Svg>
);

export const KclMethodDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l9p"
    title="Applying KCL — the four-step routine"
    note="Do this at every essential node and the circuit hands you its node voltages"
    boxes={[
      { t: '1 · PICK a node', l1: 'choose a junction,', l2: 'give it a name: V_A', c: SKY },
      { t: '2 · MARK currents', l1: 'draw arrows OUT of', l2: 'the node — guess!', c: AMBER },
      { t: '3 · WRITE ΣI = 0', l1: 'Σ in = Σ out,', l2: 'signs consistent', c: VIOLET },
      { t: '4 · SOLVE for V_A', l1: 'branch currents', l2: 'follow from V_A', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 10: Kirchhoff's Voltage Law ---------------- */

export const KvlLoopDiagram: React.FC = () => (
  <Svg title="KVL in a two-mesh network: two loops share the middle branch">
    <Arrow id="a3-l10d" color={VIOLET} />
    {/* frame */}
    <path d="M110 90 H610" stroke={LINE} strokeWidth="3.5" />
    <path d="M110 320 H610" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="90" x2="110" y2="197" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="223" x2="110" y2="320" stroke={LINE} strokeWidth="3.5" />
    <BatV x={110} cy={210} />
    <line x1="360" y1="90" x2="360" y2="320" stroke={LINE} strokeWidth="3.5" />
    <line x1="610" y1="90" x2="610" y2="197" stroke={LINE} strokeWidth="3.5" />
    <line x1="610" y1="223" x2="610" y2="320" stroke={LINE} strokeWidth="3.5" />
    <BatV x={610} cy={210} />
    <ResH cx={235} cy={90} />
    <ResH cx={485} cy={90} />
    <ResV cx={360} cy={205} />
    {/* loop outlines */}
    <rect x="148" y="128" width="174" height="154" rx="12" fill="none" stroke={SKY} strokeWidth="2.5" strokeDasharray="8 6" />
    <rect x="398" y="128" width="174" height="154" rx="12" fill="none" stroke={VIOLET} strokeWidth="2.5" strokeDasharray="8 6" />
    <path d="M300 128 H322" stroke={SKY} strokeWidth="2.5" markerEnd="url(#a3-l10d)" />
    {/* labels */}
    <text x="235" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω</text>
    <text x="485" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 8 Ω</text>
    <text x="88" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>28 V</text>
    <text x="88" y="224" textAnchor="end" fontSize="16" fill={DIM}>source</text>
    <text x="632" y="200" fontSize="16" fontWeight="700" fill={AMBER}>7 V</text>
    <text x="632" y="224" fontSize="16" fill={DIM}>source</text>
    <text x="378" y="200" fontSize="16" fontWeight="700" fill={INK}>R2 = 6 Ω</text>
    <text x="378" y="224" fontSize="16" fill={DIM}>shared branch</text>
    <text x="235" y="212" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>LOOP 1 · I1 = 3.37 A</text>
    <text x="485" y="212" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>LOOP 2 · I2 = 0.94 A</text>
    <text x="360" y="368" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>Around either loop, the rises and drops cancel: ΣV = 0</text>
    <text x="360" y="394" textAnchor="middle" fontSize="16" fill={DIM}>The shared R2 carries I1 − I2 — mesh currents are bookkeeping; KVL is the ledger</text>
  </Svg>
);

export const KvlLoopWalkDiagram: React.FC = () => (
  <Svg title="Walking a loop: your voltage returns to exactly zero">
    <Arrow id="a3-l10p" />
    {/* the loop */}
    <path d="M110 80 H430 V290 H110 Z" stroke={LINE} strokeWidth="3.5" fill="none" />
    <line x1="110" y1="80" x2="110" y2="172" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="198" x2="110" y2="290" stroke={LINE} strokeWidth="3.5" />
    <BatV x={110} cy={185} />
    <ResH cx={270} cy={80} />
    <ResV cx={430} cy={185} />
    {/* walk arrows */}
    <path d="M110 250 V228" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M330 80 H368" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M430 120 V150" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    <path d="M330 290 H292" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a3-l10p)" />
    {/* numbered badges */}
    {[
      { x: 110, y: 290, n: '1' },
      { x: 110, y: 80, n: '2' },
      { x: 430, y: 80, n: '3' },
      { x: 430, y: 290, n: '4' },
    ].map((b, i) => (
      <g key={i}>
        <circle cx={b.x} cy={b.y} r="15" fill={AMBER} stroke="#0f172a" strokeWidth="2" />
        <text x={b.x} y={b.y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f172a">{b.n}</text>
      </g>
    ))}
    <text x="270" y="56" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 drops 7.2 V</text>
    <text x="452" y="180" fontSize="16" fontWeight="700" fill={INK}>R2 drops</text>
    <text x="452" y="202" fontSize="16" fontWeight="700" fill={INK}>4.8 V</text>
    <text x="88" y="180" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>12 V</text>
    {/* walk ledger on the right */}
    <rect x="478" y="80" width="222" height="210" rx="12" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <text x="589" y="110" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE WALK, STEP BY STEP</text>
    <text x="496" y="146" fontSize="16" fill={INK}>1 · Start at corner: 0 V</text>
    <text x="496" y="178" fontSize="16" fill={INK}>2 · Climb source: +12 V</text>
    <text x="496" y="210" fontSize="16" fill={INK}>3 · R1: −7.2 → 4.8 V left</text>
    <text x="496" y="242" fontSize="16" fill={INK}>4 · R2: −4.8 → 0 V</text>
    <text x="496" y="274" fontSize="16" fontWeight="700" fill={GREEN}>ΣV = 0 — home again ✓</text>
    <text x="360" y="352" textAnchor="middle" fontSize="17" fill={DIM}>Walk any loop, in either direction, keeping careful signs — you always come home to zero</text>
    <text x="360" y="380" textAnchor="middle" fontSize="17" fill={DIM}>because voltage is stored energy per charge, and a round trip nets no energy</text>
  </Svg>
);

/* ---------------- Lesson 11: Solving unknown circuits ---------------- */

export const TwoNodeNetworkDiagram: React.FC = () => (
  <Svg title="A two-node network: find two voltages, unlock every current">
    {/* frame */}
    <path d="M90 100 H660" stroke={LINE} strokeWidth="3.5" />
    <path d="M90 310 H660" stroke={LINE} strokeWidth="3.5" />
    <line x1="90" y1="100" x2="90" y2="197" stroke={LINE} strokeWidth="3.5" />
    <line x1="90" y1="223" x2="90" y2="310" stroke={LINE} strokeWidth="3.5" />
    <BatV x={90} cy={210} />
    <line x1="660" y1="100" x2="660" y2="197" stroke={LINE} strokeWidth="3.5" />
    <line x1="660" y1="223" x2="660" y2="310" stroke={LINE} strokeWidth="3.5" />
    <BatV x={660} cy={210} />
    <ResH cx={205} cy={100} />
    <ResH cx={435} cy={100} />
    <ResH cx={600} cy={100} />
    <line x1="330" y1="100" x2="330" y2="310" stroke={LINE} strokeWidth="3.5" />
    <line x1="540" y1="100" x2="540" y2="310" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={330} cy={205} />
    <ResV cx={540} cy={205} />
    <Dot cx={330} cy={100} />
    <Dot cx={540} cy={100} />
    <Gnd cx={90} cy={310} />
    {/* labels */}
    <text x="68" y="200" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="682" y="200" fontSize="16" fontWeight="700" fill={AMBER}>18 V</text>
    <text x="205" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω</text>
    <text x="435" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R2 = 2 Ω</text>
    <text x="600" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R3 = 6 Ω</text>
    <text x="330" y="140" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE 1 · 12.68 V</text>
    <text x="540" y="140" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE 2 · 10.19 V</text>
    <text x="352" y="200" fontSize="16" fontWeight="700" fill={INK}>R4 = 8 Ω</text>
    <text x="562" y="200" fontSize="16" fontWeight="700" fill={INK}>R5 = 4 Ω</text>
    <text x="360" y="368" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>Two unknowns, two KCL equations — that is the whole puzzle</text>
    <text x="360" y="394" textAnchor="middle" fontSize="16" fill={DIM}>Once V1 and V2 are known, every branch current is a one-line Ohm’s-law step</text>
  </Svg>
);

export const SystematicMethodDiagram: React.FC = () => (
  <Svg title="The systematic method for unknown circuits">
    <Arrow id="a3-l11p" color={GREEN} />
    {[
      { y: 26, t: '1 · LABEL every node voltage and branch current', c: SKY },
      { y: 96, t: '2 · KCL at each essential node', c: AMBER },
      { y: 166, t: '3 · KVL around each loop', c: VIOLET },
      { y: 236, t: '4 · SOLVE the equations together', c: ROSE },
      { y: 306, t: '5 · VERIFY — the power balance must come to zero', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x="150" y={b.y} width="420" height="50" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x="360" y={b.y + 31} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>{b.t}</text>
        {i < 4 ? <path d={`M360 ${b.y + 54} V${b.y + 66}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#a3-l11p)" /> : null}
      </g>
    ))}
    <text x="360" y="398" textAnchor="middle" fontSize="16" fill={DIM}>A circuit always gives exactly as many independent equations as it has unknowns</text>
  </Svg>
);

/* ---------------- Lesson 12: Power balance & Tellegen ---------------- */

export const TellegenBalanceDiagram: React.FC = () => (
  <Svg title="Power balance in a battery-charging circuit">
    {/* frame */}
    <path d="M110 90 H620" stroke={LINE} strokeWidth="3.5" />
    <path d="M110 300 H620" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="90" x2="110" y2="182" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="210" x2="110" y2="300" stroke={LINE} strokeWidth="3.5" />
    <BatV x={110} cy={196} />
    <ResH cx={250} cy={90} />
    <line x1="430" y1="90" x2="430" y2="182" stroke={LINE} strokeWidth="3.5" />
    <line x1="430" y1="210" x2="430" y2="300" stroke={LINE} strokeWidth="3.5" />
    <BatV x={430} cy={196} />
    <line x1="560" y1="90" x2="560" y2="300" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={560} cy={195} />
    <Dot cx={430} cy={90} />
    {/* labels */}
    <text x="104" y="170" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>48 V charger</text>
    <text x="104" y="192" textAnchor="end" fontSize="16" fill={AMBER}>DELIVERS</text>
    <text x="104" y="214" textAnchor="end" fontSize="16" fill={AMBER}>288 W</text>
    <text x="250" y="62" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 6 Ω · 6.00 A</text>
    <text x="250" y="130" textAnchor="middle" fontSize="16" fill={ROSE}>absorbs 216 W as heat</text>
    <text x="430" y="62" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>NODE A · 12 V rail</text>
    <text x="452" y="170" fontSize="16" fontWeight="700" fill={INK}>12 V battery</text>
    <text x="452" y="192" fontSize="16" fill={GREEN}>ABSORBS 66 W</text>
    <text x="452" y="214" fontSize="16" fill={DIM}>it is charging (5.50 A in)</text>
    <text x="582" y="170" fontSize="16" fontWeight="700" fill={INK}>R2 = 24 Ω</text>
    <text x="582" y="192" fontSize="16" fill={ROSE}>absorbs 6 W</text>
    <text x="582" y="214" fontSize="16" fill={DIM}>0.50 A</text>
    {/* balance strip */}
    <rect x="110" y="330" width="510" height="52" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="365" y="363" textAnchor="middle" fontSize="17.5" fontWeight="700" fill={GREEN}>−288 (delivered) + 216 + 66 + 6 = 0 W ✓</text>
  </Svg>
);

export const PowerAuditDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l12p"
    title="Auditing a circuit’s power — Tellegen’s check"
    note="If the sum is not zero, your arithmetic slipped — the physics never does"
    boxes={[
      { t: '1 · SET sign rule', l1: 'absorbed counts +,', l2: 'delivered counts −', c: SKY },
      { t: '2 · P = V × I', l1: 'every element, with', l2: 'its own V and I', c: AMBER },
      { t: '3 · ADD them all', l1: 'sources, resistors,', l2: 'loads — skip none', c: VIOLET },
      { t: '4 · SUM MUST BE 0', l1: 'energy is conserved', l2: 'at every instant', c: GREEN },
    ]}
  />
);
