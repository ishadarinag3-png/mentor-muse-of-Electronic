import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 17–20.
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
/** Battery in a horizontal wire at y: long plate (+) left, short thick plate (-) right. */
const BatH: React.FC<{ cx: number; y: number }> = ({ cx, y }) => (
  <g>
    <line x1={cx - 7} y1={y - 26} x2={cx - 7} y2={y + 26} stroke={INK} strokeWidth="3" />
    <line x1={cx + 7} y1={y - 13} x2={cx + 7} y2={y + 13} stroke={INK} strokeWidth="7" />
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
/** Current source in a vertical wire, arrow pointing up. */
const SrcUp: React.FC<{ cx: number; cy: number; id: string }> = ({ cx, cy, id }) => (
  <g>
    <circle cx={cx} cy={cy} r="20" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <path d={`M${cx} ${cy + 9} V${cy - 9}`} stroke={AMBER} strokeWidth="3.5" markerEnd={`url(#${id})`} />
    <Arrow id={id} color={AMBER} />
  </g>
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

/* ---------------- Lesson 17: Source transformations ---------------- */

export const SourceEquivalenceDiagram: React.FC = () => (
  <Svg title="Two source forms, one terminal behaviour">
    {/* LEFT: voltage form */}
    <text x="185" y="42" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>VOLTAGE FORM</text>
    <path d="M70 100 H300" stroke={LINE} strokeWidth="3.5" />
    <path d="M70 215 H300" stroke={LINE} strokeWidth="3.5" />
    <line x1="300" y1="100" x2="300" y2="215" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={140} cy={100} />
    <BatH cx={245} y={100} />
    <Dot cx={70} cy={100} />
    <Dot cx={70} cy={215} />
    <text x="52" y="106" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>A</text>
    <text x="52" y="221" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>B</text>
    <text x="140" y="76" textAnchor="middle" fontSize="16" fill={DIM}>series R = 6 Ω</text>
    <text x="245" y="150" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>30 V source</text>
    <text x="185" y="248" textAnchor="middle" fontSize="16" fill={DIM}>the battery-like form: V in series with R</text>
    {/* equivalence sign */}
    <text x="360" y="150" textAnchor="middle" fontSize="30" fontWeight="700" fill={GREEN}>≡</text>
    <text x="360" y="182" textAnchor="middle" fontSize="15" fill={DIM}>identical at</text>
    <text x="360" y="202" textAnchor="middle" fontSize="15" fill={DIM}>the terminals</text>
    {/* RIGHT: current form */}
    <text x="545" y="42" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>CURRENT FORM</text>
    <path d="M420 100 H660" stroke={LINE} strokeWidth="3.5" />
    <path d="M420 215 H660" stroke={LINE} strokeWidth="3.5" />
    <line x1="500" y1="100" x2="500" y2="215" stroke={LINE} strokeWidth="3.5" />
    <line x1="600" y1="100" x2="600" y2="215" stroke={LINE} strokeWidth="3.5" />
    <SrcUp cx={500} cy={157} id="a3-l17d" />
    <ResV cx={600} cy={157} />
    <Dot cx={420} cy={100} />
    <Dot cx={420} cy={215} />
    <text x="402" y="106" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>A</text>
    <text x="402" y="221" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>B</text>
    <text x="478" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>5 A</text>
    <text x="622" y="150" fontSize="16" fill={DIM}>R = 6 Ω</text>
    <text x="545" y="248" textAnchor="middle" fontSize="16" fill={DIM}>same source redrawn: I in parallel with R</text>
    {/* terminal V-I line */}
    <line x1="180" y1="300" x2="180" y2="392" stroke={LINE} strokeWidth="2.5" />
    <line x1="180" y1="392" x2="580" y2="392" stroke={LINE} strokeWidth="2.5" />
    <path d="M180 308 L560 392" stroke={AMBER} strokeWidth="3.5" />
    <Dot cx={180} cy={308} color={AMBER} />
    <Dot cx={560} cy={392} color={AMBER} />
    <text x="196" y="300" fontSize="16" fontWeight="700" fill={INK}>short circuit: I = 5 A</text>
    <text x="560" y="378" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>open circuit: V = 30 V</text>
    <text x="492" y="414" textAnchor="middle" fontSize="16" fill={DIM}>terminal V →</text>
    <text x="360" y="282" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={AMBER}>Both forms trace the SAME terminal line: I = 5 − V/6</text>
  </Svg>
);

export const EquivalenceTestDiagram: React.FC = () => (
  <Svg title="The equivalence test: same load, same answer from both forms">
    {/* left panel: voltage form + load */}
    <rect x="30" y="55" width="310" height="215" rx="14" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="185" y="88" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>VOLTAGE FORM + 10 Ω LOAD</text>
    <path d="M70 140 H300" stroke={LINE} strokeWidth="3.5" />
    <path d="M70 225 H300" stroke={LINE} strokeWidth="3.5" />
    <line x1="300" y1="140" x2="300" y2="225" stroke={LINE} strokeWidth="3.5" />
    <ResH cx={130} cy={140} />
    <BatH cx={215} y={140} />
    <ResV cx={300} cy={182} />
    <text x="130" y="118" textAnchor="middle" fontSize="15" fill={DIM}>6 Ω</text>
    <text x="215" y="118" textAnchor="middle" fontSize="15" fill={DIM}>30 V</text>
    <text x="322" y="176" fontSize="15" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="185" y="256" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>I_load = 30 ÷ (6 + 10) = 1.875 A</text>
    {/* right panel: current form + load */}
    <rect x="380" y="55" width="310" height="215" rx="14" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="535" y="88" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>CURRENT FORM + 10 Ω LOAD</text>
    <path d="M415 140 H655" stroke={LINE} strokeWidth="3.5" />
    <path d="M415 225 H655" stroke={LINE} strokeWidth="3.5" />
    <line x1="470" y1="140" x2="470" y2="225" stroke={LINE} strokeWidth="3.5" />
    <line x1="545" y1="140" x2="545" y2="225" stroke={LINE} strokeWidth="3.5" />
    <line x1="625" y1="140" x2="625" y2="225" stroke={LINE} strokeWidth="3.5" />
    <SrcUp cx={470} cy={182} id="a3-l17p" />
    <ResV cx={545} cy={182} />
    <ResV cx={625} cy={182} />
    <text x="448" y="176" textAnchor="end" fontSize="15" fontWeight="700" fill={INK}>5 A</text>
    <text x="545" y="118" textAnchor="middle" fontSize="15" fill={DIM}>6 Ω</text>
    <text x="647" y="176" fontSize="15" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="535" y="256" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>I_load = 5 × 6/(6 + 10) = 1.875 A</text>
    {/* verdict strip */}
    <rect x="110" y="305" width="500" height="56" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="328" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Same load current, same load voltage, same power —</text>
    <text x="360" y="352" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>from outside the terminals, the two forms are one source</text>
    <text x="360" y="398" textAnchor="middle" fontSize="16" fill={DIM}>(Inside, they differ: the equivalence holds only at the terminals, not within)</text>
  </Svg>
);

/* ---------------- Lesson 18: Superposition ---------------- */

export const SuperpositionCircuitDiagram: React.FC = () => (
  <Svg title="The two-source circuit that superposition takes apart">
    <path d="M110 100 H610" stroke={LINE} strokeWidth="3.5" />
    <path d="M110 310 H610" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="100" x2="110" y2="193" stroke={LINE} strokeWidth="3.5" />
    <line x1="110" y1="207" x2="110" y2="310" stroke={LINE} strokeWidth="3.5" />
    <BatV x={110} cy={200} />
    <ResH cx={215} cy={100} />
    <line x1="320" y1="100" x2="320" y2="310" stroke={LINE} strokeWidth="3.5" />
    <line x1="460" y1="100" x2="460" y2="310" stroke={LINE} strokeWidth="3.5" />
    <line x1="590" y1="100" x2="590" y2="310" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={320} cy={205} />
    <SrcUp cx={460} cy={205} id="a3-l18d" />
    <ResV cx={590} cy={205} />
    <Dot cx={320} cy={100} />
    <Dot cx={460} cy={100} />
    <Dot cx={590} cy={100} />
    <Gnd cx={610} cy={310} />
    {/* labels */}
    <text x="88" y="192" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="215" y="76" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>R1 = 4 Ω</text>
    <text x="298" y="176" textAnchor="end" fontSize="16" fontWeight="700" fill={GREEN}>R_L = 8 Ω</text>
    <text x="298" y="200" textAnchor="end" fontSize="16" fill={DIM}>the load</text>
    <text x="482" y="176" fontSize="16" fontWeight="700" fill={INK}>3.0 A source</text>
    <text x="612" y="176" fontSize="16" fontWeight="700" fill={INK}>R2 = 12 Ω</text>
    <text x="360" y="356" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>The prize: I_L = 2.455 A — superposition finds it one source at a time</text>
    <text x="360" y="384" textAnchor="middle" fontSize="16" fill={DIM}>Two sources acting together look complicated; acting alone, each is a simple divider</text>
  </Svg>
);

export const TurnOffRulesDiagram: React.FC = () => (
  <Svg title="Turning sources off: the two rules of superposition">
    {/* panel 1: voltage source shorted */}
    <rect x="30" y="50" width="310" height="225" rx="14" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="185" y="84" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={AMBER}>VOLTAGE SOURCE → SHORT IT</text>
    <path d="M80 170 H290" stroke={LINE} strokeWidth="3.5" />
    <BatH cx={140} y={170} />
    <path d="M110 205 H260" stroke={ROSE} strokeWidth="4" strokeDasharray="9 6" />
    <path d="M110 205 V170 M260 205 V170" stroke={ROSE} strokeWidth="3.5" />
    <text x="185" y="140" textAnchor="middle" fontSize="15" fill={DIM}>the battery…</text>
    <text x="185" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>…is replaced by a plain wire (0 V)</text>
    {/* panel 2: current source opened */}
    <rect x="380" y="50" width="310" height="225" rx="14" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="535" y="84" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>CURRENT SOURCE → OPEN IT</text>
    <path d="M430 170 H505" stroke={LINE} strokeWidth="3.5" />
    <path d="M565 170 H640" stroke={LINE} strokeWidth="3.5" />
    <circle cx="512" cy="170" r="4.5" fill={ROSE} />
    <line x1="512" y1="170" x2="552" y2="140" stroke={ROSE} strokeWidth="4" />
    <circle cx="558" cy="170" r="4.5" fill={ROSE} />
    <text x="535" y="140" textAnchor="middle" fontSize="15" fill={DIM}>the source…</text>
    <text x="535" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>…is removed, leaving a gap (0 A)</text>
    {/* bottom strip */}
    <rect x="60" y="305" width="600" height="76" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="336" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Solve with ONE source alive at a time, then ADD the contributions (with signs)</text>
    <text x="360" y="364" textAnchor="middle" fontSize="16" fill={ROSE}>Dependent sources are never turned off — they stay alive in every sub-circuit</text>
  </Svg>
);

/* ---------------- Lesson 19: Thévenin ---------------- */

export const TheveninEquivalentDiagram: React.FC = () => (
  <Svg title="Thévenin's theorem: a whole network behind two terminals becomes one source and one resistor">
    <Arrow id="a3-l19d" color={GREEN} />
    {/* LEFT panel: the network */}
    <rect x="25" y="60" width="335" height="230" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <text x="192" y="90" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE NETWORK (the lesson’s example)</text>
    <path d="M60 130 H330" stroke={LINE} strokeWidth="3" />
    <path d="M60 250 H330" stroke={LINE} strokeWidth="3" />
    <line x1="60" y1="130" x2="60" y2="183" stroke={LINE} strokeWidth="3" />
    <line x1="60" y1="199" x2="60" y2="250" stroke={LINE} strokeWidth="3" />
    <BatV x={60} cy={191} />
    <ResH cx={125} cy={130} />
    <line x1="185" y1="130" x2="185" y2="250" stroke={LINE} strokeWidth="3" />
    <ResV cx={185} cy={190} />
    <ResH cx={255} cy={130} />
    <line x1="300" y1="130" x2="300" y2="250" stroke={LINE} strokeWidth="3" />
    <line x1="330" y1="130" x2="330" y2="250" stroke={LINE} strokeWidth="3" />
    <SrcUp cx={300} cy={168} id="a3-l19s" />
    <line x1="300" y1="188" x2="300" y2="250" stroke={LINE} strokeWidth="3" />
    <ResV cx={330} cy={190} />
    <Dot cx={185} cy={130} />
    <Dot cx={300} cy={130} />
    <Dot cx={330} cy={130} color={GREEN} />
    <Dot cx={330} cy={250} color={GREEN} />
    <text x="44" y="188" textAnchor="end" fontSize="14.5" fontWeight="700" fill={AMBER}>36 V</text>
    <text x="125" y="112" textAnchor="middle" fontSize="14.5" fill={DIM}>R1 12 Ω</text>
    <text x="203" y="186" fontSize="14.5" fill={DIM}>R2 6 Ω</text>
    <text x="255" y="112" textAnchor="middle" fontSize="14.5" fill={DIM}>R3 4 Ω</text>
    <text x="282" y="222" textAnchor="end" fontSize="14.5" fill={DIM}>2 A</text>
    <text x="330" y="282" textAnchor="middle" fontSize="14.5" fill={DIM}>R4 10 Ω</text>
    <text x="344" y="124" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="344" y="256" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    {/* arrow */}
    <path d="M368 175 H402" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l19d)" />
    <text x="385" y="152" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>replace</text>
    {/* RIGHT panel: the equivalent */}
    <rect x="410" y="60" width="285" height="230" rx="14" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="552" y="90" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>THE THÉVENIN EQUIVALENT</text>
    <path d="M450 130 H640" stroke={LINE} strokeWidth="3" />
    <path d="M450 250 H640" stroke={LINE} strokeWidth="3" />
    <line x1="450" y1="130" x2="450" y2="183" stroke={LINE} strokeWidth="3" />
    <line x1="450" y1="199" x2="450" y2="250" stroke={LINE} strokeWidth="3" />
    <BatV x={450} cy={191} />
    <ResH cx={545} cy={130} />
    <Dot cx={640} cy={130} color={GREEN} />
    <Dot cx={640} cy={250} color={GREEN} />
    <text x="432" y="188" textAnchor="end" fontSize="14.5" fontWeight="700" fill={AMBER}>V_th</text>
    <text x="432" y="208" textAnchor="end" fontSize="14.5" fill={DIM}>15.56 V</text>
    <text x="545" y="112" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={INK}>R_th = 4.44 Ω</text>
    <text x="656" y="124" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="656" y="256" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    <text x="552" y="282" textAnchor="middle" fontSize="14.5" fill={DIM}>connect ANY load between A and B</text>
    {/* bottom strip */}
    <text x="360" y="330" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>From the terminals, network and equivalent are indistinguishable</text>
    <text x="360" y="358" textAnchor="middle" fontSize="16" fill={DIM}>Change the load a hundred times; the equivalent never has to be re-derived</text>
  </Svg>
);

export const TheveninRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l19p"
    title="The Thévenin recipe — four steps"
    note="The same recipe works for any network, however many sources and resistors it hides"
    boxes={[
      { t: '1 · REMOVE load', l1: 'take the load off,', l2: 'mark terminals A–B', c: SKY },
      { t: '2 · FIND V_th', l1: 'open-circuit voltage', l2: 'standing at A–B', c: AMBER },
      { t: '3 · FIND R_th', l1: 'turn sources OFF:', l2: 'V→short, I→open', c: VIOLET },
      { t: '4 · RECONNECT', l1: 'V_th + R_th in series', l2: 'now feeds any load', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 20: Norton ---------------- */

export const NortonEquivalentDiagram: React.FC = () => (
  <Svg title="Norton's theorem: the same network as a current source in parallel with a resistor">
    <Arrow id="a3-l20d" color={GREEN} />
    {/* LEFT: original */}
    <rect x="25" y="60" width="335" height="230" rx="14" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <text x="192" y="90" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>THE NETWORK (the lesson’s example)</text>
    <path d="M60 130 H330" stroke={LINE} strokeWidth="3" />
    <path d="M60 250 H330" stroke={LINE} strokeWidth="3" />
    <line x1="60" y1="130" x2="60" y2="183" stroke={LINE} strokeWidth="3" />
    <line x1="60" y1="199" x2="60" y2="250" stroke={LINE} strokeWidth="3" />
    <BatV x={60} cy={191} />
    <ResH cx={125} cy={130} />
    <line x1="190" y1="130" x2="190" y2="250" stroke={LINE} strokeWidth="3" />
    <ResV cx={190} cy={190} />
    <ResH cx={258} cy={130} />
    <line x1="322" y1="130" x2="322" y2="250" stroke={LINE} strokeWidth="3" />
    <SrcUp cx={322} cy={168} id="a3-l20s" />
    <line x1="322" y1="188" x2="322" y2="250" stroke={LINE} strokeWidth="3" />
    <Dot cx={190} cy={130} />
    <Dot cx={322} cy={130} />
    <Dot cx={330} cy={130} color={GREEN} />
    <Dot cx={330} cy={250} color={GREEN} />
    <text x="44" y="188" textAnchor="end" fontSize="14.5" fontWeight="700" fill={AMBER}>40 V</text>
    <text x="125" y="112" textAnchor="middle" fontSize="14.5" fill={DIM}>R1 8 Ω</text>
    <text x="208" y="186" fontSize="14.5" fill={DIM}>R2 12 Ω</text>
    <text x="258" y="112" textAnchor="middle" fontSize="14.5" fill={DIM}>R3 6 Ω</text>
    <text x="306" y="222" textAnchor="end" fontSize="14.5" fill={DIM}>5 A</text>
    <text x="344" y="124" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="344" y="256" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    {/* arrow */}
    <path d="M368 175 H402" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l20d)" />
    <text x="385" y="152" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>replace</text>
    {/* RIGHT: Norton equivalent with load */}
    <rect x="410" y="60" width="285" height="230" rx="14" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="552" y="90" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>THE NORTON EQUIVALENT</text>
    <path d="M445 130 H665" stroke={LINE} strokeWidth="3" />
    <path d="M445 250 H665" stroke={LINE} strokeWidth="3" />
    <line x1="480" y1="130" x2="480" y2="250" stroke={LINE} strokeWidth="3" />
    <line x1="555" y1="130" x2="555" y2="250" stroke={LINE} strokeWidth="3" />
    <line x1="630" y1="130" x2="630" y2="250" stroke={LINE} strokeWidth="3" />
    <SrcUp cx={480} cy={168} id="a3-l20t" />
    <line x1="480" y1="188" x2="480" y2="250" stroke={LINE} strokeWidth="3" />
    <ResV cx={555} cy={190} />
    <ResV cx={630} cy={190} />
    <Dot cx={665} cy={130} color={GREEN} />
    <text x="462" y="222" textAnchor="end" fontSize="14.5" fontWeight="700" fill={INK}>I_N 4.44 A</text>
    <text x="573" y="186" fontSize="14.5" fill={DIM}>R_N 10.8 Ω</text>
    <text x="648" y="186" fontSize="14.5" fontWeight="700" fill={INK}>LOAD 10 Ω</text>
    <text x="648" y="208" fontSize="14.5" fill={GREEN}>I_L = 2.31 A</text>
    <text x="679" y="124" fontSize="16" fontWeight="700" fill={GREEN}>A</text>
    <text x="679" y="256" fontSize="16" fontWeight="700" fill={GREEN}>B</text>
    {/* bottom strip */}
    <text x="360" y="330" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Norton and Thévenin are one truth in two dialects: R_N = R_th and I_N = V_th ÷ R_th</text>
    <text x="360" y="358" textAnchor="middle" fontSize="16" fill={DIM}>Convert freely between them with a source transformation (Lesson 17)</text>
  </Svg>
);

export const NortonRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l20p"
    title="The Norton recipe — four steps"
    note="I_N is the one current you may find by deliberately shorting the terminals — on paper"
    boxes={[
      { t: '1 · REMOVE load', l1: 'take the load off,', l2: 'mark terminals A–B', c: SKY },
      { t: '2 · SHORT A–B', l1: 'current through the', l2: 'short is exactly I_N', c: AMBER },
      { t: '3 · FIND R_N', l1: 'sources OFF; R_N is', l2: 'R_th looking back', c: VIOLET },
      { t: '4 · DRAW the pair', l1: 'I_N in parallel with', l2: 'R_N feeds the load', c: GREEN },
    ]}
  />
);
