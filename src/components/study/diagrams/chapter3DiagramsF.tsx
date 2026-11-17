import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 21–24.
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

/* ---------------- Lesson 21: Maximum power transfer ---------------- */

export const MaxPowerCurveDiagram: React.FC = () => (
  <Svg title="Load power peaks exactly where the load resistance equals the source resistance">
    {/* axes: x = sqrt-scale positions for RL = 10, 25, 50, 100, 200, 400 */}
    <line x1="110" y1="70" x2="110" y2="330" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="330" x2="660" y2="330" stroke={LINE} strokeWidth="2.5" />
    {[2, 4, 6, 8].map((p) => (
      <g key={p}>
        <line x1="110" y1={330 - p * 30} x2="660" y2={330 - p * 30} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.5" />
        <text x="98" y={330 - p * 30 + 5} textAnchor="end" fontSize="14.5" fill={DIM}>{p} W</text>
      </g>
    ))}
    {/* curve through (170,197) (245,117) (330,90) (445,117) (545,177) (640,236) */}
    <path d="M125 322 C150 260, 158 220, 170 197 C200 145, 220 128, 245 117 C285 100, 310 92, 330 90 C375 95, 415 105, 445 117 C500 140, 525 160, 545 177 C585 205, 620 222, 640 236 C655 245, 662 250, 668 254" fill="none" stroke={AMBER} strokeWidth="3.5" />
    <Dot cx={170} cy={197} />
    <Dot cx={245} cy={117} />
    <Dot cx={330} cy={90} color={GREEN} />
    <Dot cx={445} cy={117} />
    <Dot cx={545} cy={177} />
    <Dot cx={640} cy={236} />
    {/* peak marker */}
    <line x1="330" y1="90" x2="330" y2="330" stroke={GREEN} strokeWidth="2.5" strokeDasharray="7 5" />
    <text x="330" y="58" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>PEAK: 8.00 W at R_L = 50 Ω = R_th</text>
    {/* x labels */}
    {[
      { x: 170, t: '10 Ω' },
      { x: 245, t: '25 Ω' },
      { x: 330, t: '50 Ω' },
      { x: 445, t: '100 Ω' },
      { x: 545, t: '200 Ω' },
      { x: 640, t: '400 Ω' },
    ].map((l) => (
      <text key={l.t} x={l.x} y="356" textAnchor="middle" fontSize="15" fill={DIM}>{l.t}</text>
    ))}
    <text x="385" y="384" textAnchor="middle" fontSize="16" fill={DIM}>load resistance R_L (log-spaced) · source V_th = 40 V, R_th = 50 Ω</text>
    <text x="52" y="200" fontSize="16" fill={DIM} transform="rotate(-90 52 200)" textAnchor="middle">power in the load →</text>
    <text x="150" y="160" fontSize="15.5" fill={INK}>4.44 W</text>
    <text x="520" y="96" textAnchor="middle" fontSize="15.5" fill={INK}>7.11 W at 25 Ω — and again at 100 Ω:</text>
    <text x="520" y="120" textAnchor="middle" fontSize="15.5" fill={DIM}>each power below the peak occurs twice</text>
  </Svg>
);

export const MaxPowerRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l21p"
    title="Maximum power transfer — the matching rule"
    note="At the match, efficiency is only 50% — matching is for signals and data, never for power grids"
    boxes={[
      { t: '1 · THÉVENIN first', l1: 'reduce the source', l2: 'to V_th and R_th', c: SKY },
      { t: '2 · SET R_L = R_th', l1: 'choose the load', l2: 'equal to R_th', c: AMBER },
      { t: '3 · PEAK POWER', l1: 'P_max = V_th²', l2: 'divided by 4·R_th', c: VIOLET },
      { t: '4 · CHECK the job', l1: 'signal? match it.', l2: 'power? never match', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 22: Delta–Wye ---------------- */

export const DeltaWyeDiagram: React.FC = () => (
  <Svg title="Delta to Wye: three resistors in a triangle become three in a star, identical at the terminals">
    <Arrow id="a3-l22d" color={GREEN} />
    {/* DELTA: A(150,110) B(280,110) C(215,235) */}
    <text x="215" y="52" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>DELTA (Δ)</text>
    <path d="M150 110 L280 110 L215 235 Z" fill="none" stroke={LINE} strokeWidth="3.5" />
    {/* resistors on edges: AB horizontal; AC rotated -60.6deg about (182,172); BC rotated +60.6 about (247,172) */}
    <ResH cx={215} cy={110} />
    <g transform="rotate(62.5 182 172)">
      <rect x={150} y={161} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-62.5 248 172)">
      <rect x={216} y={161} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <Dot cx={150} cy={110} />
    <Dot cx={280} cy={110} />
    <Dot cx={215} cy={235} />
    <text x="132" y="104" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>A</text>
    <text x="298" y="104" fontSize="17" fontWeight="700" fill={AMBER}>B</text>
    <text x="215" y="266" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>C</text>
    <text x="215" y="84" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R_AB = 50 Ω</text>
    <text x="128" y="180" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R_AC = 30 Ω</text>
    <text x="296" y="200" fontSize="15.5" fontWeight="700" fill={INK}>R_BC = 20 Ω</text>
    <text x="215" y="300" textAnchor="middle" fontSize="15.5" fill={DIM}>arm sum: 50 + 30 + 20 = 100 Ω</text>
    {/* arrow */}
    <path d="M330 165 H390" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l22d)" />
    <text x="360" y="140" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>convert</text>
    {/* WYE: A(505,110) B(635,110) C(570,235), centre N(570,165) */}
    <text x="570" y="52" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>WYE (Y)</text>
    <path d="M505 110 L570 165 M635 110 L570 165 M570 165 L570 235" fill="none" stroke={LINE} strokeWidth="3.5" />
    <g transform="rotate(40 537 137)">
      <rect x={505} y={126} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-40 602 137)">
      <rect x={570} y={126} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <ResV cx={570} cy={200} />
    <Dot cx={505} cy={110} />
    <Dot cx={635} cy={110} />
    <Dot cx={570} cy={235} />
    <Dot cx={570} cy={165} color={GREEN} />
    <text x="487" y="104" textAnchor="end" fontSize="17" fontWeight="700" fill={AMBER}>A</text>
    <text x="653" y="104" fontSize="17" fontWeight="700" fill={AMBER}>B</text>
    <text x="570" y="266" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>C</text>
    <text x="588" y="160" fontSize="15" fill={DIM}>N</text>
    <text x="492" y="140" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R_A = 15 Ω</text>
    <text x="660" y="150" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R_B = 10 Ω</text>
    <text x="592" y="206" fontSize="15.5" fontWeight="700" fill={INK}>R_C = 6 Ω</text>
    <text x="570" y="294" textAnchor="middle" fontSize="15.5" fill={DIM}>each Y arm = product of the two</text>
    <text x="570" y="316" textAnchor="middle" fontSize="15.5" fill={DIM}>Δ arms at its corner ÷ 100</text>
    {/* bottom strip */}
    <rect x="60" y="330" width="600" height="60" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="356" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>Check at corner A: R_A = (50 × 30) ÷ 100 = 15 Ω — the star hides the triangle’s interior</text>
    <text x="360" y="380" textAnchor="middle" fontSize="16" fill={DIM}>Between any two terminals, Δ and Y measure exactly the same resistance</text>
  </Svg>
);

export const DeltaWyeStepsDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l22p"
    title="Converting Δ to Y — the recipe"
    note="Balanced case shortcut: if all three Δ arms are equal, each Y arm is exactly one third"
    boxes={[
      { t: '1 · SUM the arms', l1: 'add all three Δ', l2: 'resistances', c: SKY },
      { t: '2 · AT each corner', l1: 'multiply the two Δ', l2: 'arms touching it', c: AMBER },
      { t: '3 · DIVIDE by sum', l1: 'product ÷ sum is', l2: 'that corner’s Y arm', c: VIOLET },
      { t: '4 · REDRAW as star', l1: 'arms meet at the', l2: 'new centre node N', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 23: Bridge circuits ---------------- */

export const WheatstoneBridgeDiagram: React.FC = () => (
  <Svg title="The Wheatstone bridge: a diamond of four arms with a sensitive detector across the middle">
    {/* diamond: top T(360,95), left L(215,200), right R(505,200), bottom Bo(360,305) */}
    <path d="M360 95 L215 200 L360 305 L505 200 Z" fill="none" stroke={LINE} strokeWidth="3.5" />
    {/* arm resistors at edge midpoints, rotated to edge angles (±55.7deg) */}
    <g transform="rotate(-35.9 287 147)">
      <rect x={255} y={136} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(35.9 433 147)">
      <rect x={401} y={136} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(35.9 287 253)">
      <rect x={255} y={242} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-35.9 433 253)">
      <rect x={401} y={242} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    {/* detector between midpoints */}
    <line x1="215" y1="200" x2="505" y2="200" stroke={LINE} strokeWidth="3" />
    <circle cx="360" cy="200" r="26" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="208" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>G</text>
    {/* excitation leads */}
    <line x1="360" y1="60" x2="360" y2="95" stroke={LINE} strokeWidth="3.5" />
    <line x1="360" y1="305" x2="360" y2="340" stroke={LINE} strokeWidth="3.5" />
    <Dot cx={360} cy={95} />
    <Dot cx={360} cy={305} />
    <Dot cx={215} cy={200} color={SKY} />
    <Dot cx={505} cy={200} color={SKY} />
    {/* labels */}
    <text x="360" y="46" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>+10 V excitation</text>
    <text x="360" y="368" textAnchor="middle" fontSize="16" fill={DIM}>excitation return (0 V)</text>
    <text x="196" y="194" textAnchor="end" fontSize="17" fontWeight="700" fill={SKY}>B</text>
    <text x="524" y="194" fontSize="17" fontWeight="700" fill={SKY}>C</text>
    <text x="238" y="128" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R1</text>
    <text x="482" y="128" fontSize="15.5" fontWeight="700" fill={INK}>R2</text>
    <text x="238" y="290" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R3</text>
    <text x="482" y="290" fontSize="15.5" fontWeight="700" fill={INK}>R4 = sensor</text>
    <text x="360" y="160" textAnchor="middle" fontSize="15.5" fill={DIM}>V_B = 4.99 V</text>
    <text x="360" y="248" textAnchor="middle" fontSize="15.5" fill={DIM}>V_C = 5.01 V</text>
    <text x="360" y="402" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>Detector reads the difference: 20 mV here; balance (zero) when R1/R2 = R3/R4</text>
  </Svg>
);

export const BridgeBalanceDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l23p"
    title="Using a bridge — excite, detect, null, compute"
    note="Null measurement: at balance the detector draws no current, so its own resistance cannot corrupt the result"
    boxes={[
      { t: '1 · EXCITE', l1: 'apply a known', l2: 'voltage top–bottom', c: SKY },
      { t: '2 · READ detector', l1: 'any reading means', l2: 'the bridge is off-null', c: AMBER },
      { t: '3 · ADJUST to null', l1: 'trim the reference', l2: 'arm until zero', c: VIOLET },
      { t: '4 · COMPUTE', l1: 'unknown = ratio ×', l2: 'the reference value', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 24: Fault-finding workshop ---------------- */

export const FaultyBoardDiagram: React.FC = () => (
  <Svg title="The workshop board: three branches, two faults, every clue in the node voltages">
    <path d="M90 95 H640" stroke={LINE} strokeWidth="3.5" />
    <path d="M90 300 H640" stroke={LINE} strokeWidth="3.5" />
    <line x1="90" y1="95" x2="90" y2="189" stroke={LINE} strokeWidth="3.5" />
    <line x1="90" y1="203" x2="90" y2="300" stroke={LINE} strokeWidth="3.5" />
    <BatV x={90} cy={196} />
    <ResH cx={190} cy={95} />
    <Dot cx={290} cy={95} color={GREEN} />
    {/* branch 1: R2 + LED (dark) */}
    <line x1="370" y1="95" x2="370" y2="300" stroke={LINE} strokeWidth="3.5" />
    <ResV cx={370} cy={140} />
    <path d="M352 190 H388 L370 216 Z" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="352" y1="224" x2="388" y2="224" stroke={INK} strokeWidth="3" />
    {/* branch 2: R3 blown open */}
    <line x1="480" y1="95" x2="480" y2="140" stroke={LINE} strokeWidth="3.5" />
    <line x1="480" y1="240" x2="480" y2="300" stroke={LINE} strokeWidth="3.5" />
    <rect x="469" y="140" width="22" height="34" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <rect x="469" y="206" width="22" height="34" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <path d="M462 182 L498 198 M498 182 L462 198" stroke={ROSE} strokeWidth="3" />
    <Dot cx={370} cy={95} />
    <Dot cx={480} cy={95} />
    <Dot cx={560} cy={95} />
    {/* branch 3: relay coil healthy */}
    <line x1="560" y1="95" x2="560" y2="150" stroke={LINE} strokeWidth="3.5" />
    <path d="M560 150 a14 10 0 0 1 0 20 a14 10 0 0 1 0 20 a14 10 0 0 1 0 20" fill="none" stroke={INK} strokeWidth="2.5" />
    <line x1="560" y1="210" x2="560" y2="300" stroke={LINE} strokeWidth="3.5" />
    {/* labels */}
    <text x="66" y="190" textAnchor="end" fontSize="16" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="190" y="132" textAnchor="middle" fontSize="15.5" fill={DIM}>R1 = 100 Ω · ΔV = 0 V</text>
    <text x="290" y="72" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Node A = 24 V</text>
    <text x="352" y="134" textAnchor="end" fontSize="15.5" fill={DIM}>R2 200 Ω</text>
    <text x="352" y="252" textAnchor="end" fontSize="15.5" fill={DIM}>LED dark:</text>
    <text x="352" y="274" textAnchor="end" fontSize="15.5" fill={DIM}>ΔV = 0 → suspect</text>
    <text x="460" y="180" textAnchor="end" fontSize="15.5" fontWeight="700" fill={ROSE}>R3 OPEN</text>
    <text x="460" y="204" textAnchor="end" fontSize="15.5" fill={ROSE}>24 V across</text>
    <text x="582" y="176" fontSize="15.5" fill={DIM}>R4 relay coil</text>
    <text x="582" y="198" fontSize="15.5" fill={GREEN}>clicks ✓ healthy</text>
    <text x="360" y="338" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>No current flows anywhere (R1 drops nothing), yet the rail is live at 24 V</text>
    <text x="360" y="364" textAnchor="middle" fontSize="16" fill={DIM}>so the faults must live inside the branches, not in the supply path</text>
    <text x="360" y="390" textAnchor="middle" fontSize="16" fill={DIM}>Full supply across a part + no current = OPEN · current + no drop = SHORT</text>
  </Svg>
);

export const HalfSplitDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l24p"
    title="Half-split: the troubleshooter’s search strategy"
    note="Each measurement halves the suspects — a 16-stage chain needs about 4 tests, not 16"
    boxes={[
      { t: '1 · SYMPTOMS first', l1: 'what works, what', l2: 'doesn’t — no tools yet', c: SKY },
      { t: '2 · MEASURE middle', l1: 'one probe at the', l2: 'chain’s midpoint', c: AMBER },
      { t: '3 · HALVE again', l1: 'the fault lives in', l2: 'the guilty half only', c: VIOLET },
      { t: '4 · PROVE & repair', l1: 'confirm the part, fix,', l2: 'then re-test all', c: GREEN },
    ]}
  />
);
