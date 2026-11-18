import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 21–24.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines taken ONLY from each lesson's text / worked
 * example / circuit diagram / visual captions, in-diagram titles, the
 * max-power curve and bridge drawn to the §8 graph standard, and the
 * bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 * CORRECTIONS in this file: the delta–wye arms and the fault-finding board
 * now follow the lessons' own worked networks (see the audit report).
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

const StepBoxes: React.FC<{ id: string; title: string; note: string; note2?: string; boxes: { t: string; l1: string; l2: string; c: string }[] }> = ({ id, title, note, note2, boxes }) => (
  <Svg title={title} h={460}>
    <Arrow id={id} color={GREEN} />
    <Title>{title}</Title>
    {boxes.map((b, i) => (
      <g key={i}>
        <rect x={22 + i * 174} y="96" width="156" height="140" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={22 + i * 174 + 78} y="130" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={22 + i * 174 + 78} y="168" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l1}</text>
        <text x={22 + i * 174 + 78} y="192" textAnchor="middle" fontSize="15.5" fill={INK}>{b.l2}</text>
      </g>
    ))}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${182 + i * 174} 166 H${192 + i * 174}`} stroke={GREEN} strokeWidth="4" markerEnd={`url(#${id})`} />
    ))}
    <rect x="24" y="268" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="294" textAnchor="middle" fontSize="16" fill={INK}>{note}</text>
    {note2 ? <text x="360" y="318" textAnchor="middle" fontSize="16" fill={DIM}>{note2}</text> : null}
    <text x="24" y="362" fontSize="15" fill={DIM}>Four moves, always in this order — the routine is the skill.</text>
    <text x="24" y="388" fontSize="15" fill={DIM}>Numbers inside the boxes are this lesson's own worked values.</text>
    <text x="24" y="414" fontSize="15" fill={COPPER}>Prove the fault with a measurement before you replace the part.</text>
  </Svg>
);

/* ---------------- Lesson 21: Maximum power transfer ---------------- */

export const MaxPowerCurveDiagram: React.FC = () => (
  <Svg title="Load power peaks exactly where the load resistance equals the source resistance" h={664}>
    <Title>Maximum power — the curve peaks at the match</Title>
    <line x1="120" y1="90" x2="120" y2="350" stroke={WIRE} strokeWidth="2.5" />
    <line x1="120" y1="350" x2="660" y2="350" stroke={WIRE} strokeWidth="2.5" />
    {[0, 2, 4, 6, 8].map((p) => (
      <g key={p}>
        <line x1="120" y1={350 - p * 30} x2="660" y2={350 - p * 30} stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.55" />
        <text x="106" y={355 - p * 30} textAnchor="end" fontSize="15" fill={DIM}>{p} W</text>
      </g>
    ))}
    <path d="M132 344 C150 300, 160 250, 170 217 C200 165, 220 148, 245 137 C285 118, 310 112, 330 110 C375 114, 415 124, 445 137 C500 160, 525 178, 545 196 C585 228, 620 244, 640 255" fill="none" stroke={COPPER} strokeWidth="3.5" />
    <Dot cx={170} cy={217} />
    <Dot cx={245} cy={137} />
    <Dot cx={330} cy={110} color={GREEN} />
    <Dot cx={445} cy={137} />
    <Dot cx={545} cy={196} />
    <Dot cx={640} cy={255} />
    <line x1="330" y1="110" x2="330" y2="350" stroke={GREEN} strokeWidth="2.5" strokeDasharray="7 5" />
    <text x="330" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>PEAK: 8.00 W at R_L = 50 Ω = R_th</text>
    {[
      { x: 170, t: '10 Ω' },
      { x: 245, t: '25 Ω' },
      { x: 330, t: '50 Ω' },
      { x: 445, t: '100 Ω' },
      { x: 545, t: '200 Ω' },
      { x: 640, t: '400 Ω' },
    ].map((l) => (
      <text key={l.t} x={l.x} y="376" textAnchor="middle" fontSize="15" fill={DIM}>{l.t}</text>
    ))}
    <text x="390" y="404" textAnchor="middle" fontSize="16" fill={DIM}>load resistance R_L (Ω, log-spaced) · source V_th = 40 V, R_th = 50 Ω</text>
    <text x="24" y="76" fontSize="16" fill={DIM}>P_L (W) ↑</text>
    <text x="150" y="180" fontSize="15.5" fill={INK}>4.44 W</text>
    <text x="520" y="108" textAnchor="middle" fontSize="15.5" fill={INK}>7.11 W at 25 Ω — and again at 100 Ω:</text>
    <text x="520" y="132" textAnchor="middle" fontSize="15.5" fill={DIM}>each power below the peak occurs twice</text>
    <text x="560" y="228" fontSize="15.5" fill={INK}>5.12 W at 200 Ω</text>
    <rect x="24" y="424" width="672" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="456" fontSize="16" fill={INK}>How to read: climb from either side — power peaks once, at R_L = R_th, then falls.</text>
    <FormulaPanel
      y={492}
      header="FORMULA — MAXIMUM POWER, WORKED"
      lines={[
        { t: 'P_L = V_th² × R_L ÷ (R_L + R_th)² · peak at R_L = R_th = 50 Ω', b: true },
        { t: 'P_max = V_th² ÷ (4 × R_th) = 40² ÷ 200 = 8.00 W · efficiency at the match: 50%', c: DIM },
        { t: 'Deliberately unmatched: R_L = 200 Ω gives 5.12 W but 80% efficiency.' },
      ]}
    />
  </Svg>
);

export const MaxPowerRecipeDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l21p"
    title="Maximum power transfer — the matching rule"
    note="At the match, efficiency is only 50% — matching is for signals and data, never for power grids"
    note2="Lesson 21's match: R_th = 50 Ω, V_th = 40 V, P_max = 8.00 W."
    boxes={[
      { t: '1 · THÉVENIN first', l1: 'reduce the source', l2: 'to V_th and R_th', c: SKY },
      { t: '2 · SET R_L = R_th', l1: 'choose the load', l2: 'equal to R_th', c: COPPER },
      { t: '3 · PEAK POWER', l1: 'P_max = V_th²', l2: 'divided by 4·R_th', c: VIOLET },
      { t: '4 · CHECK the job', l1: 'signal? match it.', l2: 'power? never match', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 22: Delta–Wye (arms per the lesson's worked bridge) ---------------- */

export const DeltaWyeDiagram: React.FC = () => (
  <Svg title="Delta to Wye: three resistors in a triangle become three in a star, identical at the terminals" h={664}>
    <Arrow id="a3-l22d" color={GREEN} />
    <Title>Delta → Wye — the lesson's bridge delta, converted</Title>
    <text x="215" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>DELTA (Δ)</text>
    <path d="M150 130 L280 130 L215 255 Z" fill="none" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={215} cy={130} />
    <g transform="rotate(62.5 182 192)">
      <rect x={150} y={181} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-62.5 248 192)">
      <rect x={216} y={181} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <Dot cx={150} cy={130} />
    <Dot cx={280} cy={130} />
    <Dot cx={215} cy={255} />
    <text x="132" y="124" textAnchor="end" fontSize="17" fontWeight="700" fill={COPPER}>A</text>
    <text x="298" y="124" fontSize="17" fontWeight="700" fill={COPPER}>B</text>
    <text x="215" y="286" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>C</text>
    <text x="215" y="106" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R_AB = 20 Ω</text>
    <text x="128" y="200" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R_AC = 30 Ω</text>
    <text x="296" y="216" fontSize="15.5" fontWeight="700" fill={INK}>R_BC = 50 Ω</text>
    <text x="215" y="322" textAnchor="middle" fontSize="15.5" fill={DIM}>arm sum: 20 + 30 + 50 = 100 Ω</text>
    <path d="M330 185 H390" stroke={GREEN} strokeWidth="4.5" markerEnd="url(#a3-l22d)" />
    <text x="360" y="160" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>convert</text>
    <text x="570" y="76" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>WYE (Y)</text>
    <path d="M505 130 L570 185 M635 130 L570 185 M570 185 L570 255" fill="none" stroke={WIRE} strokeWidth="3.5" />
    <g transform="rotate(40 537 157)">
      <rect x={505} y={146} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-40 602 157)">
      <rect x={570} y={146} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <ResV cx={570} cy={220} />
    <Dot cx={505} cy={130} />
    <Dot cx={635} cy={130} />
    <Dot cx={570} cy={255} />
    <Dot cx={570} cy={185} color={GREEN} />
    <text x="487" y="124" textAnchor="end" fontSize="17" fontWeight="700" fill={COPPER}>A</text>
    <text x="653" y="124" fontSize="17" fontWeight="700" fill={COPPER}>B</text>
    <text x="570" y="286" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>C</text>
    <text x="588" y="180" fontSize="15" fill={DIM}>N</text>
    <text x="492" y="160" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R_A = 6 Ω</text>
    <text x="648" y="170" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>R_B = 10 Ω</text>
    <text x="592" y="226" fontSize="15.5" fontWeight="700" fill={INK}>R_C = 15 Ω</text>
    <text x="570" y="316" textAnchor="middle" fontSize="15.5" fill={DIM}>each Y arm = product of the two</text>
    <text x="570" y="338" textAnchor="middle" fontSize="15.5" fill={DIM}>Δ arms at its corner ÷ 100</text>
    <FormulaPanel
      y={366}
      header="FORMULA — Δ → Y, WORKED AT EVERY CORNER"
      lines={[
        { t: 'R_A = (20 × 30) ÷ 100 = 6 Ω · R_B = (20 × 50) ÷ 100 = 10 Ω · R_C = (30 × 50) ÷ 100 = 15 Ω', b: true },
        { t: 'In the lesson bridge (120 V in): the converted network gives R_total = 22.67 Ω', c: DIM },
        { t: 'and I_total = 5.29 A — Δ and Y measure identically between any two terminals.' },
      ]}
    />
    <text x="24" y="588" fontSize="15" fill={DIM}>The star hides the triangle's interior — terminal behaviour is all that is promised.</text>
    <text x="24" y="614" fontSize="15" fill={DIM}>Balanced shortcut: three equal Δ arms convert to Y arms of exactly one third each.</text>
  </Svg>
);

export const DeltaWyeStepsDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l22p"
    title="Converting Δ to Y — the recipe"
    note="Balanced case shortcut: if all three Δ arms are equal, each Y arm is exactly one third"
    note2="Lesson 22's corners: 6 Ω at A, 10 Ω at B, 15 Ω at C — products over the 100 Ω sum."
    boxes={[
      { t: '1 · SUM the arms', l1: 'add all three Δ', l2: 'resistances', c: SKY },
      { t: '2 · AT each corner', l1: 'multiply the two Δ', l2: 'arms touching it', c: COPPER },
      { t: '3 · DIVIDE by sum', l1: 'product ÷ sum is', l2: 'that corner\u2019s Y arm', c: VIOLET },
      { t: '4 · REDRAW as star', l1: 'arms meet at the', l2: 'new centre node N', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 23: Bridge circuits (arms per the lesson's strain bridge) ---------------- */

export const WheatstoneBridgeDiagram: React.FC = () => (
  <Svg title="The Wheatstone bridge: a diamond of four arms with a sensitive detector across the middle" h={688}>
    <Title>Wheatstone bridge — two dividers, one difference</Title>
    <path d="M360 105 L215 210 L360 315 L505 210 Z" fill="none" stroke={WIRE} strokeWidth="3.5" />
    <g transform="rotate(-35.9 287 157)">
      <rect x={255} y={146} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(35.9 433 157)">
      <rect x={401} y={146} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(35.9 287 263)">
      <rect x={255} y={252} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <g transform="rotate(-35.9 433 263)">
      <rect x={401} y={252} width="64" height="22" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    </g>
    <line x1="215" y1="210" x2="505" y2="210" stroke={WIRE} strokeWidth="3" />
    <circle cx="360" cy="210" r="26" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="360" y="218" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>G</text>
    <line x1="360" y1="70" x2="360" y2="105" stroke={WIRE} strokeWidth="3.5" />
    <line x1="360" y1="315" x2="360" y2="350" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={360} y={350} />
    <Dot cx={360} cy={105} />
    <Dot cx={360} cy={315} color={GREEN} />
    <Dot cx={215} cy={210} color={SKY} />
    <Dot cx={505} cy={210} color={SKY} />
    <text x="360" y="58" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>+10 V excitation</text>
    <text x="392" y="376" fontSize="16" fill={DIM}>excitation return · GND 0 V</text>
    <text x="196" y="204" textAnchor="end" fontSize="17" fontWeight="700" fill={SKY}>B</text>
    <text x="524" y="204" fontSize="17" fontWeight="700" fill={SKY}>C</text>
    <text x="238" y="132" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R1 = 350.70 Ω (+ΔR)</text>
    <text x="482" y="132" fontSize="15.5" fontWeight="700" fill={INK}>R3 = 349.30 Ω (−ΔR)</text>
    <text x="238" y="300" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>R2 = 349.30 Ω (−ΔR)</text>
    <text x="482" y="300" fontSize="15.5" fontWeight="700" fill={INK}>R4 = 350.70 Ω (+ΔR)</text>
    <text x="360" y="168" textAnchor="middle" fontSize="15.5" fill={DIM}>V_B = 4.99 V</text>
    <text x="360" y="262" textAnchor="middle" fontSize="15.5" fill={DIM}>V_C = 5.01 V</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>Detector reads the difference: 20.0 mV here; balance (zero) when R1/R2 = R3/R4</text>
    <FormulaPanel
      y={424}
      header="FORMULA — THE STRAIN BRIDGE, WORKED (350 Ω GAUGES, ΔR = ±0.70 Ω)"
      lines={[
        { t: 'V_B = 10 × 349.30 ÷ 700 = 4.99 V · V_C = 10 × 350.70 ÷ 700 = 5.01 V', b: true },
        { t: 'V_out = V_C − V_B = 20.00 mV · amplified ×250 → V_amp = 5.000 V', c: DIM },
        { t: 'Bridge output resistance R_th = 350.0 Ω — what the amplifier input sees.' },
      ]}
    />
    <text x="24" y="640" fontSize="15" fill={DIM}>How to read: each side is a divider; the detector compares their midpoints, B and C.</text>
    <text x="24" y="666" fontSize="15" fill={DIM}>All four arms are strain gauges here — tension raises R1/R4, compression lowers R2/R3.</text>
  </Svg>
);

export const BridgeBalanceDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l23p"
    title="Using a bridge — excite, detect, null, compute"
    note="Null method: at balance the detector draws no current and cannot corrupt the reading"
    note2="Lesson 23's bridge never nulls in service — its 20.0 mV off-null signal IS the measurement."
    boxes={[
      { t: '1 · EXCITE', l1: 'apply a known', l2: 'voltage top–bottom', c: SKY },
      { t: '2 · READ detector', l1: 'any reading means', l2: 'the bridge is off-null', c: COPPER },
      { t: '3 · ADJUST to null', l1: 'trim the reference', l2: 'arm until zero', c: VIOLET },
      { t: '4 · COMPUTE', l1: 'unknown = ratio ×', l2: 'the reference value', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 24: Fault-finding workshop (board per the lesson's schematic) ---------------- */

export const FaultyBoardDiagram: React.FC = () => (
  <Svg title="The workshop board: two branches, one blown-open resistor, every clue in the node voltages" h={688}>
    <Title>Faulty board — every clue is in the node voltages</Title>
    <path d="M90 115 H640" stroke={WIRE} strokeWidth="3.5" />
    <path d="M90 340 H640" stroke={WIRE} strokeWidth="3.5" />
    <line x1="90" y1="115" x2="90" y2="209" stroke={WIRE} strokeWidth="3.5" />
    <line x1="90" y1="235" x2="90" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={90} cy={222} />
    <text x="54" y="214" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="56" y="250" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <ResH cx={190} cy={115} />
    <Dot cx={300} cy={115} color={GREEN} />
    <Ground x={90} y={340} />
    {/* Branch 1: R2 + LED */}
    <line x1="390" y1="115" x2="390" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={390} cy={165} />
    <path d="M372 232 H408 L390 258 Z" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="372" y1="266" x2="408" y2="266" stroke={INK} strokeWidth="3" />
    <Dot cx={390} cy={115} />
    {/* Branch 2: R3 blown open, Node B, relay coil R4 */}
    <line x1="540" y1="115" x2="540" y2="148" stroke={WIRE} strokeWidth="3.5" />
    <rect x="529" y="148" width="22" height="30" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <rect x="529" y="202" width="22" height="30" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <path d="M524 184 L556 196 M556 184 L524 196" stroke={ROSE} strokeWidth="3" />
    <line x1="540" y1="232" x2="540" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={540} cy={292} />
    <Dot cx={540} cy={115} />
    <Dot cx={540} cy={248} color={SKY} />
    <text x="44" y="216" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>24 V</text>
    <text x="170" y="136" textAnchor="middle" fontSize="15.5" fill={DIM}>R1 = 100 Ω · ΔV = 0 V → no supply current</text>
    <text x="300" y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>NODE A = 24 V · TP1</text>
    <text x="372" y="158" textAnchor="end" fontSize="15.5" fill={DIM}>R2 200 Ω</text>
    <text x="372" y="252" textAnchor="end" fontSize="15.5" fill={DIM}>LED dark (V_f ≈ 2.0 V typ.):</text>
    <text x="372" y="276" textAnchor="end" fontSize="15.5" fill={DIM}>branch open somewhere</text>
    <text x="508" y="140" textAnchor="end" fontSize="15.5" fontWeight="700" fill={ROSE}>R3 = 300 Ω BLOWN OPEN</text>
    <text x="508" y="164" textAnchor="end" fontSize="15.5" fill={ROSE}>full 24 V across it</text>
    <text x="562" y="242" fontSize="15.5" fontWeight="700" fill={SKY}>NODE B = 0.0 V · TP2</text>
    <text x="562" y="292" fontSize="15.5" fill={DIM}>R4 relay coil 500 Ω</text>
    <text x="700" y="316" textAnchor="end" fontSize="15.5" fill={DIM}>silent — no current reaches it</text>
    <text x="360" y="382" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={INK}>No current flows anywhere (R1 drops nothing), yet the rail is live at 24 V</text>
    <text x="360" y="408" textAnchor="middle" fontSize="16" fill={DIM}>so the faults live inside the branches, not in the supply path</text>
    <FormulaPanel
      y={428}
      header="DIAGNOSIS — READING THE SIGNATURES (LESSON'S MEASUREMENTS)"
      lines={[
        { t: 'Full supply across a part + no current through it = that part is OPEN', b: true },
        { t: 'R3: 24 V across, Node B at 0.0 V → R3 is the primary fault (blown open)', c: DIM },
        { t: 'LED branch also draws nothing → LED or R2 open as well (secondary fault).' },
      ]}
    />
    <text x="24" y="640" fontSize="15" fill={DIM}>Measurement points TP1/TP2: two probe readings (24 V, 0.0 V) convicted R3 without desoldering.</text>
    <text x="24" y="666" fontSize="15" fill={DIM}>Healthy reference: with both branches whole, Node A would sit near 15.4 V, not 24 V.</text>
  </Svg>
);

export const HalfSplitDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l24p"
    title="Half-split: the troubleshooter's search strategy"
    note="Each measurement halves the suspects — a 16-stage chain needs about 4 tests, not 16"
    note2="Lesson 24's board fell to two readings: Node A live, Node B dead — the fault sat between them."
    boxes={[
      { t: '1 · SYMPTOMS first', l1: 'what works, what', l2: 'doesn\u2019t — no tools yet', c: SKY },
      { t: '2 · MEASURE middle', l1: 'one probe at the', l2: 'chain\u2019s midpoint', c: COPPER },
      { t: '3 · HALVE again', l1: 'the fault lives in', l2: 'the guilty half only', c: VIOLET },
      { t: '4 · PROVE & repair', l1: 'confirm the part, fix,', l2: 'then re-test all', c: GREEN },
    ]}
  />
);
