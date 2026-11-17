import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 21–24.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper symbols,
 * complete labels with each lesson's own numbers only, formula panels
 * with worked lines from the lesson's model / worked example / circuit
 * diagram / captions, in-diagram titles, bench-panel palette
 * (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
const AMBER = '#E8A15C';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 540, children }) => (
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

/* ---------------- Lesson 21: The Ohm–power wheel ---------------- */

export const OhmWheelDiagram: React.FC = () => (
  <Svg title="The Ohm's law and power wheel, drawn" h={600}>
    <Title>The Ohm–power wheel — twelve formulas, two laws</Title>
    <circle cx="360" cy="200" r="95" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="265" y1="200" x2="455" y2="200" stroke={LINE} strokeWidth="2.5" />
    <line x1="360" y1="105" x2="360" y2="295" stroke={LINE} strokeWidth="2.5" />
    <text x="312" y="160" textAnchor="middle" fontSize="24" fontWeight="700" fill={COPPER}>V</text>
    <text x="408" y="160" textAnchor="middle" fontSize="24" fontWeight="700" fill={ROSE}>P</text>
    <text x="312" y="255" textAnchor="middle" fontSize="24" fontWeight="700" fill={SKY}>I</text>
    <text x="408" y="255" textAnchor="middle" fontSize="24" fontWeight="700" fill={GREEN}>R</text>
    <rect x="24" y="76" width="186" height="100" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="117" y="104" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>FIND V</text>
    <text x="117" y="129" textAnchor="middle" fontSize="16" fill={INK}>V = I × R</text>
    <text x="117" y="152" textAnchor="middle" fontSize="15" fill={INK}>V = P / I · V = √(P×R)</text>
    <rect x="24" y="266" width="186" height="100" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="117" y="294" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>FIND I</text>
    <text x="117" y="319" textAnchor="middle" fontSize="16" fill={INK}>I = V / R</text>
    <text x="117" y="342" textAnchor="middle" fontSize="15" fill={INK}>I = P / V · I = √(P/R)</text>
    <rect x="510" y="76" width="186" height="100" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="603" y="104" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>FIND R</text>
    <text x="603" y="129" textAnchor="middle" fontSize="16" fill={INK}>R = V / I</text>
    <text x="603" y="152" textAnchor="middle" fontSize="15" fill={INK}>R = V²/P · R = P/I²</text>
    <rect x="510" y="266" width="186" height="100" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="603" y="294" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>FIND P</text>
    <text x="603" y="319" textAnchor="middle" fontSize="16" fill={INK}>P = V × I</text>
    <text x="603" y="342" textAnchor="middle" fontSize="15" fill={INK}>P = I²R · P = V²/R</text>
    <FormulaPanel
      y={392}
      header="FORMULA — WHEEL WORKED LINES (LESSON MODELS)"
      lines={[
        { t: 'V_max = √(P·R) = √(0.25 × 100,000) = 158.1 V (¼ W, 100 kΩ resistor)', b: true },
        { t: 'I_max = √(P/R) = √(5.0 / 0.20) = 5.00 A · R = V²/P = 230² / 2000 = 26.45 Ω (kettle)', c: DIM },
        { t: 'Worked example check: 40.0 V, 5.00 A — a 4 Ω load would draw 10.0 A at 400 W (overload)', c: DIM },
      ]}
    />
    <text x="24" y="556" fontSize="15" fill={DIM}>Twelve formulas, but only two laws underneath: V = IR and P = VI.</text>
  </Svg>
);

export const WheelUsageDiagram: React.FC = () => (
  <Svg title="Using the wheel in three steps" h={520}>
    <Arrow id="a2-l21p" color={SKY} />
    <Title>Using the wheel — unknown, formula, arithmetic</Title>
    {[
      { x: 24, w: 200, t: '1 · NAME THE UNKNOWN', d: 'Given V = 12 V, R = 4 Ω.', d2: 'Unknown: I, then P.', c: SKY },
      { x: 260, w: 200, t: '2 · PICK FROM ITS BOX', d: 'Pick the formula that', d2: 'uses V and R: I = V/R', c: COPPER },
      { x: 496, w: 200, t: '3 · COMPUTE, REUSE', d: 'I = 12 / 4 = 3 A.', d2: 'Then P = V×I = 36 W.', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width={b.w} height="150" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="145" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="182" textAnchor="middle" fontSize="15" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="206" textAnchor="middle" fontSize="15" fill={INK}>{b.d2}</text>
        {i < 2 && <path d={`M${b.x + b.w + 5} 185 H${b.x + b.w + 26}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l21p)" />}
      </g>
    ))}
    <text x="360" y="86" textAnchor="middle" fontSize="17" fill={DIM}>The wheel is an index, not a memory test (lesson caption example)</text>
    <text x="360" y="310" textAnchor="middle" fontSize="16" fill={DIM}>Every answer can be re-derived from V = IR and P = VI in seconds —</text>
    <text x="360" y="336" textAnchor="middle" fontSize="16" fill={DIM}>and checked with the unit audit from Lesson 19.</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17" fill={GREEN}>Unknown first, formula second, arithmetic last. Always in that order.</text>
    <text x="24" y="440" fontSize="15" fill={DIM}>How to read the wheel: find the unknown’s quadrant, then the formula using your two knowns.</text>
  </Svg>
);

/* ---------------- Lesson 22: Misconceptions ---------------- */

export const MythRealityDiagram: React.FC = () => (
  <Svg title="Myth versus reality: is current used up?" h={580}>
    <Title>Myth vs reality — is current used up?</Title>
    <rect x="24" y="76" width="324" height="230" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="186" y="111" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>THE MYTH ✗</text>
    <text x="186" y="151" textAnchor="middle" fontSize="17" fill={INK}>“The lamp uses up current”</text>
    <text x="186" y="191" textAnchor="middle" fontSize="16" fill={DIM}>ammeter before lamp: 2.0 A</text>
    <text x="186" y="221" textAnchor="middle" fontSize="16" fill={DIM}>ammeter after lamp: 1.2 A (claimed)</text>
    <text x="186" y="268" textAnchor="middle" fontSize="16" fill={ROSE}>would mean charge vanishes — impossible</text>
    <rect x="372" y="76" width="324" height="230" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="534" y="111" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>THE REALITY ✓</text>
    <text x="534" y="151" textAnchor="middle" fontSize="17" fill={INK}>“The lamp uses up ENERGY”</text>
    <text x="534" y="191" textAnchor="middle" fontSize="16" fill={DIM}>ammeter before lamp: 2.0 A</text>
    <text x="534" y="221" textAnchor="middle" fontSize="16" fill={DIM}>ammeter after lamp: 2.0 A</text>
    <text x="534" y="268" textAnchor="middle" fontSize="16" fill={GREEN}>each coulomb leaves poorer, not fewer</text>
    <text x="360" y="340" textAnchor="middle" fontSize="16" fill={DIM}>Lesson loop: 12.0 V battery · I_out = I_return = 2.000 A · lamp uses 24 W</text>
    <FormulaPanel
      y={362}
      header="FORMULA — CONSERVATION, AND WHO DECIDES THE CURRENT"
      lines={[
        { t: 'I_in = I_out — model check: 1.450 A in → 1.450 A out (zero charge destroyed)', b: true },
        { t: 'I_drawn = V_source / R_load = 5.0 / 50.0 = 0.10 A — even from a 10 A-rated supply', c: DIM },
        { t: 'Worked example: both adapters give the load 80 mA — rating is a ceiling', c: DIM },
      ]}
    />
    <text x="24" y="536" fontSize="15" fill={DIM}>Current is the flow of couriers; energy is their cargo. Loads unload cargo — they never eat couriers.</text>
  </Svg>
);

export const ReturnLoopDiagram: React.FC = () => (
  <Svg title="One loop, one current: three ammeters agree" h={540}>
    <Arrow id="a2-l22p" color={SKY} />
    <Title>One loop, one current — three ammeters agree</Title>
    <path d="M170 110 H550 V300 H170 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <rect x="110" y="165" width="120" height="80" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="170" y="198" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>BATTERY</text>
    <text x="170" y="223" textAnchor="middle" fontSize="16" fill={DIM}>12 V</text>
    <rect x="490" y="76" width="130" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="555" y="101" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>LAMP</text>
    <text x="555" y="123" textAnchor="middle" fontSize="15" fill={DIM}>spends energy</text>
    <rect x="490" y="274" width="130" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="555" y="299" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>MOTOR</text>
    <text x="555" y="321" textAnchor="middle" fontSize="15" fill={DIM}>spends energy</text>
    {[
      { x: 360, y: 98, label: 'A1 = 1.5 A' },
      { x: 638, y: 200, label: 'A2 = 1.5 A' },
      { x: 360, y: 288, label: 'A3 = 1.5 A' },
    ].map((a, i) => (
      <g key={i}>
        <circle cx={a.x} cy={a.y} r="17" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
        <text x={a.x} y={a.y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>A</text>
        <text x={a.x} y={a.y - 26} textAnchor="middle" fontSize="16" fill={SKY}>{a.label}</text>
      </g>
    ))}
    <path d="M250 110 H320" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l22p)" />
    <path d="M460 300 H420" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l22p)" />
    <Ground x={260} y={300} />
    <text x="286" y="326" fontSize="14" fill={DIM}>return wire</text>
    <text x="360" y="186" textAnchor="middle" fontSize="16" fill={DIM}>in a single loop there is only</text>
    <text x="360" y="212" textAnchor="middle" fontSize="18" fill={INK}>one current, everywhere the same</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={DIM}>Ammeters in series are measurement points — all read 1.5 A (caption).</text>
    <text x="24" y="440" fontSize="15" fill={GREEN}>If two ammeters in one loop disagree, one of them is broken — not physics.</text>
  </Svg>
);

/* ---------------- Lesson 23: Quantitative estimation ---------------- */

export const RoundingDiagram: React.FC = () => (
  <Svg title="Round first: component values to anchor values" h={560}>
    <Arrow id="a2-l23d" color={SKY} />
    <Title>Round first — values to 1-2-5 anchors</Title>
    {[
      { y: 76, exact: '4.7 kΩ resistor', rounded: '≈ 5 kΩ', c: SKY },
      { y: 161, exact: '9 V battery, tired: 8.6 V', rounded: '≈ 9 V', c: COPPER },
      { y: 246, exact: '0.47 µF capacitor', rounded: '≈ 0.5 µF', c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x="60" y={r.y} width="250" height="58" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
        <text x="185" y={r.y + 37} textAnchor="middle" fontSize="17" fill={INK}>{r.exact}</text>
        <path d={`M320 ${r.y + 29} H400`} stroke={r.c} strokeWidth="4.5" markerEnd="url(#a2-l23d)" />
        <rect x="410" y={r.y} width="180" height="58" rx="10" fill={PANEL} stroke={r.c} strokeWidth="2" />
        <text x="500" y={r.y + 37} textAnchor="middle" fontSize="19" fontWeight="700" fill={r.c}>{r.rounded}</text>
      </g>
    ))}
    <FormulaPanel
      y={330}
      header="ANCHOR GRID — MENTAL UNIT-CANCELLATION PAIRS (LESSON SCHEMATIC)"
      lines={[
        { t: 'V / kΩ = mA:  5.0 V / 1.0 kΩ = 5.0 mA · 3.3 V / 10.0 kΩ = 0.33 mA (330 µA)', b: true },
        { t: 'V × mA = mW:  5.0 V × 20.0 mA = 100 mW · 12.0 V × 50.0 mA = 600 mW', c: DIM },
        { t: 'Bench rule in the schematic: 1.0 mm of 1-oz copper trace ≈ 1.0 A safe DC', c: DIM },
      ]}
    />
    <text x="24" y="500" fontSize="15" fill={DIM}>One significant figure is enough to estimate: the error is ~10%.</text>
    <text x="24" y="524" fontSize="15" fill={DIM}>A 10%-right answer in five seconds beats an exact answer never computed.</text>
  </Svg>
);

export const EstimationFlowDiagram: React.FC = () => (
  <Svg title="The estimation workflow: round, compute, sanity-check" h={560}>
    <Arrow id="a2-l23p" color={SKY} />
    <Title>Estimation workflow — round, compute, sanity-check</Title>
    {[
      { x: 24, w: 200, t: '1 · ROUND', d: '12 V source, 4.7 kΩ load', d2: '→ 12 V and ≈ 5 kΩ', c: SKY },
      { x: 260, w: 200, t: '2 · COMPUTE', d: 'I ≈ 12 / 5 kΩ', d2: '≈ 2.4 mA', c: COPPER },
      { x: 496, w: 200, t: '3 · SANITY-CHECK', d: 'Between the 1 mA and', d2: '10 mA anchors? Yes ✓', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width={b.w} height="150" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="145" textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="182" textAnchor="middle" fontSize="15" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="207" textAnchor="middle" fontSize="15" fill={INK}>{b.d2}</text>
        {i < 2 && <path d={`M${b.x + b.w + 5} 185 H${b.x + b.w + 26}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l23p)" />}
      </g>
    ))}
    <text x="360" y="86" textAnchor="middle" fontSize="17" fill={DIM}>Estimate before you calculate, not instead of it</text>
    <text x="360" y="310" textAnchor="middle" fontSize="16" fill={DIM}>The exact answer (12 / 4.7 kΩ = 2.55 mA) lands inside the estimate’s shadow.</text>
    <FormulaPanel
      y={336}
      header="FORMULA — MENTAL RULES FROM THIS LESSON’S MODELS"
      lines={[
        { t: 'I (mA) = V / R (kΩ) — model: 3.3 V / 2.2 kΩ = 1.50 mA', b: true },
        { t: 'P (mW) = V × I (mA) — model: 12.0 V × 40.0 mA = 480 mW (0.48 W)', c: DIM },
        { t: 'Worked example: pull-up current 330 µA · relay ≈ 25.5 mA (≈ 306 mW) · runtime ≈ 7.1 days', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 24: Capstone synthesis ---------------- */

export const EvPowertrainDiagram: React.FC = () => (
  <Svg title="EV powertrain: Chapter 2 quantities at full scale" h={600}>
    <Arrow id="a2-l24d" color={SKY} />
    <Title>EV powertrain — the lesson schematic’s numbers</Title>
    {[
      { x: 24, w: 158, t: '400 V PACK', d: 'ℰ = 400.0 V', d2: 'P_chem = 79.58 kW', c: COPPER },
      { x: 206, w: 150, t: 'CABLES ×2', d: '5.33 mΩ each', d2: '211 W lost each', c: ROSE },
      { x: 380, w: 158, t: 'INVERTER', d: 'V_in = 381.96 V', d2: 'R_load = 1.920 Ω', c: VIOLET },
      { x: 562, w: 134, t: 'MOTOR', d: '75.99 kW', d2: 'to the wheels', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="120" width={b.w} height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="158" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="188" textAnchor="middle" fontSize="15" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="212" textAnchor="middle" fontSize="14" fill={DIM}>{b.d2}</text>
        {i < 3 && <path d={`M${b.x + b.w + 4} 180 H${b.x + b.w + 22}`} stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l24d)" />}
      </g>
    ))}
    <text x="360" y="92" textAnchor="middle" fontSize="16" fill={DIM}>Loop current I = 198.94 A · pack terminals at 384.08 V · return terminal 0.0 V (schematic)</text>
    <text x="360" y="272" textAnchor="middle" fontSize="16" fill={DIM}>Inside the pack: R_int = 0.080 Ω dissipates 3.17 kW as battery heat.</text>
    <rect x="110" y="296" width="500" height="60" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="360" y="321" textAnchor="middle" fontSize="17" fill={ROSE}>Cruise check (caption): I = P / V = 50,000 / 400 = 125 A</text>
    <text x="360" y="343" textAnchor="middle" fontSize="15" fill={DIM}>— which is why EV cables are thick (Lesson 4) and cooled (Lesson 11)</text>
    <FormulaPanel
      y={380}
      header="FORMULA — CAPSTONE RESULTS (WORKED EXAMPLE)"
      lines={[
        { t: 'Loop current I = 199.0 A · motor power = 76.0 kW · efficiency η = 95.5%', b: true },
        { t: 'Runtime = 56.5 minutes (187.5 Ah) · cable temperature = 68.0 °C', c: DIM },
        { t: 'Voltage efficiency model: η = V_load / ℰ = 368.0 / 400.0 = 92.0%', c: DIM },
      ]}
    />
    <text x="24" y="556" fontSize="15" fill={DIM}>Idealised system model — stage powers are the lesson schematic’s steady-state values.</text>
  </Svg>
);

export const EvEnergyFlowDiagram: React.FC = () => (
  <Svg title="Where 100 units of battery energy go" h={540}>
    <Title>Where 100 units of battery energy go</Title>
    {[
      { y: 84, name: 'Battery output', v: '100 units', w: 480, c: COPPER },
      { y: 144, name: 'After inverter (−3 lost as heat)', v: '97', w: 466, c: VIOLET },
      { y: 204, name: 'After motor (−9 lost as heat)', v: '88', w: 422, c: SKY },
      { y: 264, name: 'After gearbox (−3 lost as heat)', v: '85', w: 408, c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x="40" y={r.y} width={r.w} height="36" fill={r.c} opacity="0.85" />
        <text x={50 + r.w} y={r.y + 24} fontSize="17" fontWeight="700" fill={r.c}>{r.v}</text>
        <text x="40" y={r.y - 8} fontSize="16" fill={DIM}>{r.name}</text>
      </g>
    ))}
    <text x="360" y="344" textAnchor="middle" fontSize="17" fill={INK}>85 units reach the wheels; 15 units became heat on the way (caption chain).</text>
    <text x="360" y="372" textAnchor="middle" fontSize="15" fill={DIM}>How to read: each bar is what remains AFTER that stage — losses are the missing lengths.</text>
    <FormulaPanel
      y={392}
      header="FORMULA — EFFICIENCY IS BOOKKEEPING"
      lines={[
        { t: 'η = useful out / total in — capstone worked example: η = 95.5% for its drive cycle', b: true },
        { t: 'Every loss here is I²R and friction doing Lesson 11’s physics at vehicle scale', c: DIM },
      ]}
    />
  </Svg>
);
