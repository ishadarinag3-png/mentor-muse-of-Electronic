import React from 'react';

/**
 * Chapter 3 original SVG diagrams — Lessons 13–16.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper IEC/IEEE
 * symbols, complete labels with the lesson's own numbers only, formula
 * panels with worked lines taken ONLY from each lesson's text / worked
 * example / circuit diagram / visual captions, in-diagram titles, state
 * panels for the open/short lessons, and the bench-panel palette
 * (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper #E8A15C/#CE7F3A,
 * PCB green #4ADE80/#34D399).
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
    <text x="24" y="414" fontSize="15" fill={COPPER}>Measure first, conclude second — the meter reading outranks the guess.</text>
  </Svg>
);

/* ---------------- Lesson 13: Open circuits ---------------- */

export const OpenCircuitDiagram: React.FC = () => (
  <Svg title="An open circuit: full voltage across the break, zero current everywhere" h={716}>
    <Title>Open circuit — full voltage across the break, zero current</Title>
    <path d="M140 110 H580" stroke={WIRE} strokeWidth="3.5" />
    <path d="M140 340 H580" stroke={WIRE} strokeWidth="3.5" />
    <line x1="140" y1="110" x2="140" y2="217" stroke={WIRE} strokeWidth="3.5" />
    <line x1="140" y1="237" x2="140" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={140} cy={227} />
    <text x="178" y="218" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="178" y="254" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <ResH cx={270} cy={110} />
    <circle cx="392" cy="110" r="5" fill={INK} />
    <line x1="392" y1="110" x2="452" y2="110" stroke={INK} strokeWidth="4" />
    <circle cx="452" cy="110" r="5" fill={INK} />
    <line x1="580" y1="110" x2="580" y2="148" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={580} cy={180} />
    <line x1="580" y1="212" x2="580" y2="248" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="580" cy="254" r="5" fill={ROSE} />
    <line x1="580" y1="254" x2="540" y2="282" stroke={ROSE} strokeWidth="4" />
    <circle cx="580" cy="292" r="5" fill={ROSE} />
    <line x1="580" y1="292" x2="580" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <Ground x={300} y={340} />
    <text x="118" y="220" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>24 V</text>
    <text x="118" y="244" textAnchor="end" fontSize="16" fill={DIM}>supply</text>
    <text x="270" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>F1 fuse — intact</text>
    <text x="422" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>S1 — closed</text>
    <text x="556" y="172" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>relay coil K1 · 120 Ω</text>
    <text x="556" y="196" textAnchor="end" fontSize="16" fill={DIM}>drops 0 V — no current!</text>
    <text x="524" y="272" textAnchor="end" fontSize="17" fontWeight="700" fill={ROSE}>S2 — OPEN FAULT</text>
    <text x="524" y="296" textAnchor="end" fontSize="16" fill={ROSE}>the FULL 24 V stands across this gap</text>
    <text x="200" y="150" fontSize="16" fill={COPPER}>above the break: 24 V</text>
    <text x="200" y="316" fontSize="16" fill={DIM}>below the break: 0 V</text>
    <text x="332" y="366" fontSize="15" fill={DIM}>GND · 0 V</text>
    {/* state panels */}
    <rect x="24" y="386" width="328" height="76" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="44" y="414" fontSize="16" fontWeight="700" fill={GREEN}>STATE A · S2 CLOSED (healthy)</text>
    <text x="44" y="440" fontSize="16" fill={INK}>current flows · coil on · drops share 24 V</text>
    <rect x="368" y="386" width="328" height="76" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="388" y="414" fontSize="16" fontWeight="700" fill={ROSE}>STATE B · S2 OPEN (this fault)</text>
    <text x="388" y="440" fontSize="16" fill={INK}>I = 0 A · parts drop 0 V · gap holds 24 V</text>
    <FormulaPanel
      y={478}
      header="FORMULA — WHY THE FULL VOLTAGE FINDS THE GAP"
      lines={[
        { t: 'With the loop open, I = 0 A → every healthy part drops V = I × R = 0 V', b: true },
        { t: 'KVL then leaves nowhere else for the supply: V_gap = 24.0 V − 0 − 0 = 24.0 V', c: DIM },
        { t: 'Measure across S2 (probes either side of the gap) — 24 V there IS the diagnosis.' },
      ]}
    />
    <text x="24" y="700" fontSize="15" fill={DIM}>An open is the safe failure: no current, no heat — just a circuit waiting to be completed.</text>
  </Svg>
);

export const VoltageHuntDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l13p"
    title="Hunting an open with a voltmeter"
    note="An open announces itself: the full supply voltage appears across the break and nowhere else"
    note2="Lesson 13's hunt ends at limit switch S2 — 24.0 V across it, 0.0 V across the coil."
    boxes={[
      { t: '1 · SYMPTOM', l1: 'circuit dead,', l2: 'I = 0 everywhere', c: SKY },
      { t: '2 · MEASURE along', l1: 'healthy parts drop', l2: 'about 0 V each', c: COPPER },
      { t: '3 · FIND 24 V', l1: 'full supply across', l2: 'exactly one gap', c: ROSE },
      { t: '4 · THAT is the open', l1: 'switch, break or', l2: 'blown fuse — fix it', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 14: Short circuits ---------------- */

export const ShortCircuitDiagram: React.FC = () => (
  <Svg title="A dead short across a real battery: 800 amperes through a wrench" h={664}>
    <Arrow id="a3-l14d" color={ROSE} />
    <Title>Short circuit — 800 A through a wrench</Title>
    <path d="M120 110 H560" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 340 H560" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="110" x2="120" y2="207" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="233" x2="120" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={120} cy={220} />
    <text x="158" y="212" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="158" y="292" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <line x1="560" y1="110" x2="560" y2="340" stroke={WIRE} strokeWidth="3.5" />
    <ResH cx={300} cy={110} />
    <path d="M560 160 H596" stroke={WIRE} strokeWidth="3.5" />
    <path d="M560 280 H596" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={600} cy={160} color={ROSE} />
    <Dot cx={600} cy={280} color={ROSE} />
    <line x1="600" y1="160" x2="600" y2="280" stroke={ROSE} strokeWidth="11" />
    <text x="600" y="312" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>WRENCH · 5 mΩ</text>
    <text x="600" y="138" textAnchor="middle" fontSize="16" fill={DIM}>terminals A–B</text>
    <path d="M400 110 H460" stroke={ROSE} strokeWidth="5" markerEnd="url(#a3-l14d)" />
    <path d="M560 196 V232" stroke={ROSE} strokeWidth="5" markerEnd="url(#a3-l14d)" />
    <text x="98" y="212" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>real 12 V</text>
    <text x="98" y="236" textAnchor="end" fontSize="16" fill={DIM}>battery</text>
    <text x="300" y="84" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>internal resistance R_int = 10 mΩ — part of the battery itself</text>
    <text x="330" y="200" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>I_sc = 800 A</text>
    <text x="330" y="230" textAnchor="middle" fontSize="16" fill={INK}>nothing limits the current but 15 mΩ of total resistance</text>
    <text x="330" y="258" textAnchor="middle" fontSize="16" fill={DIM}>heating: 6.4 kW inside the battery · 3.2 kW in the wrench</text>
    <rect x="80" y="364" width="560" height="50" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="395" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>Terminal voltage collapses 12 V → 4.0 V — the rest is lost inside the source</text>
    <FormulaPanel
      y={430}
      header="FORMULA — THE SHORT, BY OHM'S LAW"
      lines={[
        { t: 'I_sc = V ÷ (R_int + R_wrench) = 12 ÷ (0.010 + 0.005) = 12 ÷ 0.015 = 800 A', b: true },
        { t: 'V_terminal = I_sc × R_wrench = 800 × 0.005 = 4.00 V · heat in 3 s ≈ 28.8 kJ', c: DIM },
        { t: 'State contrast: a healthy load limits I by design — a short removes the limit.' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>Protection exists to turn this state back into an open circuit — the safe failure (Lesson 13).</text>
  </Svg>
);

export const ShortEventDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l14p"
    title="Anatomy of a short-circuit event"
    note="Protection exists to turn a short circuit into an open circuit — the safe failure"
    note2="Lesson 14's event: 800 A, kilowatts of heat, 28.8 kJ in about 3 seconds if nothing trips."
    boxes={[
      { t: '1 · THE FAULT', l1: 'a conductor bridges', l2: 'the load — bypassed', c: SKY },
      { t: '2 · THE SURGE', l1: 'current limited only', l2: 'by milliohms: 800 A', c: COPPER },
      { t: '3 · THE HEAT', l1: 'I²R heating explodes', l2: 'kilowatts in ms', c: ROSE },
      { t: '4 · THE RESCUE', l1: 'fuse melts, breaker', l2: 'trips — loop opened', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 15: Real wires & parasitics ---------------- */

export const WireResistanceDiagram: React.FC = () => (
  <Svg title="A long cable run: the wires themselves are resistors in the loop" h={664}>
    <Title>Real wires — the cable itself is two resistors</Title>
    <path d="M120 110 H600" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 320 H600" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="110" x2="120" y2="207" stroke={WIRE} strokeWidth="3.5" />
    <line x1="120" y1="233" x2="120" y2="320" stroke={WIRE} strokeWidth="3.5" />
    <BatV x={120} cy={220} />
    <text x="158" y="212" fontSize="19" fontWeight="700" fill={ROSE}>+</text>
    <text x="158" y="248" fontSize="19" fontWeight="700" fill={SKY}>−</text>
    <rect x="240" y="99" width="220" height="22" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <rect x="240" y="309" width="220" height="22" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <line x1="600" y1="110" x2="600" y2="320" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={600} cy={215} />
    <Ground x={120} y={320} />
    <text x="98" y="212" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>12.0 V</text>
    <text x="98" y="236" textAnchor="end" fontSize="16" fill={DIM}>supply</text>
    <text x="350" y="82" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>forward wire = 0.164 Ω resistor</text>
    <text x="350" y="150" textAnchor="middle" fontSize="16" fill={DIM}>drops 0.246 V at 1.50 A</text>
    <text x="350" y="292" textAnchor="middle" fontSize="16" fill={DIM}>drops another 0.246 V</text>
    <text x="350" y="358" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>return wire = 0.164 Ω resistor</text>
    <text x="578" y="170" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>camera load 7.67 Ω</text>
    <text x="578" y="194" textAnchor="end" fontSize="16" fill={GREEN}>receives only 11.51 V</text>
    <text x="578" y="218" textAnchor="end" fontSize="16" fill={DIM}>P_load = 17.27 W</text>
    <rect x="130" y="392" width="150" height="34" fill="#3A2410" />
    <rect x="280" y="392" width="230" height="34" fill="#0E3A28" />
    <rect x="510" y="392" width="150" height="34" fill="#3A2410" />
    <text x="205" y="414" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>go wire −0.25 V</text>
    <text x="395" y="414" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>load gets 11.51 V</text>
    <text x="585" y="414" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>return −0.25 V</text>
    <FormulaPanel
      y={442}
      header="FORMULA — WIRE RESISTANCE AND THE STOLEN VOLTAGE"
      lines={[
        { t: 'R_wire = ρ × L ÷ A — corrected 10 AWG (Step 8): 50 m × 3.28 mΩ/m = 0.164 Ω/wire', b: true },
        { t: 'Load model: fixed 1.50 A draw — effective load R = 11.51 V ÷ 1.50 A ≈ 7.67 Ω', c: DIM },
        { t: 'Stolen: 2 × (1.50 A × 0.164 Ω) = 0.49 V → camera sees 12.00 − 0.49 = 11.51 V', c: DIM },
        { t: 'The failed first try (worked example): 24 AWG round-trip 8.42 Ω → 12.63 V drop.' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>This drawing shows the FIXED run — the corrected 10 AWG installation of Step 8, not the failed 24 AWG case.</text>
  </Svg>
);

export const WireTheftDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l15p"
    title="How a wire steals voltage, step by step"
    note="The cures: shorten the run, thicken the wire, or raise the supply voltage"
    note2="Same run, thin wire: 8.42 Ω steals 12.63 V and the camera never starts."
    boxes={[
      { t: '1 · WIRE HAS R', l1: 'R = ρL/A — longer and', l2: 'thinner means more Ω', c: SKY },
      { t: '2 · CURRENT FLOWS', l1: 'the same I passes', l2: 'wire and load alike', c: COPPER },
      { t: '3 · WIRE DROPS V', l1: 'V = I × R_wire is', l2: 'stolen from the loop', c: ROSE },
      { t: '4 · LOAD GETS LESS', l1: '12.00 − 0.25 − 0.25', l2: '= 11.51 V at the load', c: GREEN },
    ]}
  />
);

/* ---------------- Lesson 16: Loaded voltage dividers ---------------- */

const MiniDivider: React.FC<{ x: number; loaded: boolean }> = ({ x, loaded }) => (
  <g>
    <path d={`M${x} 100 H${x + 130}`} stroke={WIRE} strokeWidth="3.5" />
    <line x1={x + 65} y1="100" x2={x + 65} y2="128" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={x + 65} cy={160} />
    <line x1={x + 65} y1="192" x2={x + 65} y2="228" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={x + 65} cy={260} />
    <line x1={x + 65} y1="292" x2={x + 65} y2="320" stroke={WIRE} strokeWidth="3.5" />
    <path d={`M${x} 320 H${x + 220}`} stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={x + 65} cy={210} color={loaded ? ROSE : GREEN} />
    <path d={`M${x + 65} 210 H${x + 150}`} stroke={loaded ? ROSE : GREEN} strokeWidth="3" />
    <circle cx={x + 162} cy="210" r="7" fill="none" stroke={loaded ? ROSE : GREEN} strokeWidth="2.5" />
    {loaded ? (
      <g>
        <path d={`M${x + 130} 210 V320`} stroke={WIRE} strokeWidth="3.5" />
        <ResV cx={x + 130} cy={265} />
      </g>
    ) : null}
  </g>
);

export const LoadedDividerDiagram: React.FC = () => (
  <Svg title="The loading effect: the same divider, before and after the load connects" h={664}>
    <Title>Loading effect — the load rewrites the divider</Title>
    <text x="180" y="78" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>UNLOADED</text>
    <text x="565" y="78" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>LOADED — R_L = 10 kΩ attached</text>
    <MiniDivider x={115} loaded={false} />
    <MiniDivider x={440} loaded={true} />
    <text x="98" y="155" textAnchor="end" fontSize="15.5" fill={DIM}>R1 10 kΩ</text>
    <text x="98" y="265" textAnchor="end" fontSize="15.5" fill={DIM}>R2 10 kΩ</text>
    <text x="295" y="216" fontSize="17" fontWeight="700" fill={GREEN}>V_out = 5.00 V</text>
    <text x="180" y="350" textAnchor="middle" fontSize="16" fill={DIM}>10 V in · ratio 10/(10+10)</text>
    <text x="423" y="155" textAnchor="end" fontSize="15.5" fill={DIM}>R1 10 kΩ</text>
    <text x="423" y="265" textAnchor="end" fontSize="15.5" fill={DIM}>R2 10 kΩ</text>
    <text x="582" y="272" fontSize="15.5" fontWeight="700" fill={INK}>R_L = 10 kΩ</text>
    <text x="602" y="170" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>V_out = 3.33 V</text>
    <text x="505" y="350" textAnchor="middle" fontSize="16" fill={DIM}>lower leg is now 10 ∥ 10 = 5 kΩ</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>The load joins the divider and re-ratios it — 5.00 V becomes 3.33 V</text>
    <FormulaPanel
      y={412}
      header="FORMULA — LOADING, WORKED THREE WAYS (LESSON VALUES)"
      lines={[
        { t: 'R_L = 10 kΩ: lower leg 10 ∥ 10 = 5 kΩ → V_out = 10 × 5 ÷ 15 = 3.333 V (−33.3%)', b: true },
        { t: 'R_L = 100 kΩ: V_out = 4.762 V (−4.76%) · with an op-amp buffer: 5.000 V (0.0%)', c: DIM },
        { t: 'Rule: the load parallels the leg it touches — recompute the ratio with the pair.' },
      ]}
    />
    <text x="24" y="648" fontSize="15" fill={DIM}>State contrast: same divider, same input — only the connection at the tap changed.</text>
  </Svg>
);

export const LoadingStepsDiagram: React.FC = () => (
  <StepBoxes
    id="a3-l16p"
    title="The loading effect, step by step"
    note="Rule of thumb: a divider feeds a load cleanly only if the load is at least 10× its lower resistor"
    note2="Ten times the load (100 kΩ) already cuts the error to 4.76% — a buffer erases it."
    boxes={[
      { t: '1 · START unloaded', l1: '10k over 10k gives', l2: 'V_out = 5.00 V', c: SKY },
      { t: '2 · ATTACH the load', l1: 'R_L = 10 kΩ lands', l2: 'directly across R2', c: COPPER },
      { t: '3 · R2 IS REPLACED', l1: '10k ∥ 10k = 5 kΩ', l2: 'in the lower leg', c: ROSE },
      { t: '4 · OUTPUT SAGS', l1: 'ratio 5/(10+5) gives', l2: 'V_out = 3.33 V', c: GREEN },
    ]}
  />
);
