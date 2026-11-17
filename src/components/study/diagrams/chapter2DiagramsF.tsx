import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 21–24.
 * Drawn in code for the Visual-First Teaching Standard: standard symbols,
 * labelled parts, colour coding. Dark-theme palette to match the reader.
 * viewBox is 720 wide; font sizes >= 16 keep labels readable at phone width.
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

const Svg: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <svg viewBox="0 0 720 420" className="w-full h-auto" role="img" aria-label={title}>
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

/* ---------------- Lesson 21: The Ohm–power wheel ---------------- */

export const OhmWheelDiagram: React.FC = () => (
  <Svg title="The Ohm's law and power wheel, drawn">
    {/* wheel */}
    <circle cx="360" cy="185" r="95" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <line x1="265" y1="185" x2="455" y2="185" stroke={LINE} strokeWidth="2.5" />
    <line x1="360" y1="90" x2="360" y2="280" stroke={LINE} strokeWidth="2.5" />
    <text x="312" y="145" textAnchor="middle" fontSize="24" fontWeight="700" fill={AMBER}>V</text>
    <text x="408" y="145" textAnchor="middle" fontSize="24" fontWeight="700" fill={ROSE}>P</text>
    <text x="312" y="240" textAnchor="middle" fontSize="24" fontWeight="700" fill={SKY}>I</text>
    <text x="408" y="240" textAnchor="middle" fontSize="24" fontWeight="700" fill={GREEN}>R</text>
    {/* formula boxes */}
    <rect x="25" y="60" width="185" height="100" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="117" y="88" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={AMBER}>FIND V</text>
    <text x="117" y="113" textAnchor="middle" fontSize="16" fill={INK}>V = I × R</text>
    <text x="117" y="136" textAnchor="middle" fontSize="16" fill={INK}>V = P / I · V = √(P×R)</text>
    <rect x="25" y="250" width="185" height="100" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="117" y="278" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={SKY}>FIND I</text>
    <text x="117" y="303" textAnchor="middle" fontSize="16" fill={INK}>I = V / R</text>
    <text x="117" y="326" textAnchor="middle" fontSize="16" fill={INK}>I = P / V · I = √(P/R)</text>
    <rect x="510" y="60" width="185" height="100" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="602" y="88" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>FIND R</text>
    <text x="602" y="113" textAnchor="middle" fontSize="16" fill={INK}>R = V / I</text>
    <text x="602" y="136" textAnchor="middle" fontSize="16" fill={INK}>R = V²/P · R = P/I²</text>
    <rect x="510" y="250" width="185" height="100" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="602" y="278" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={ROSE}>FIND P</text>
    <text x="602" y="303" textAnchor="middle" fontSize="16" fill={INK}>P = V × I</text>
    <text x="602" y="326" textAnchor="middle" fontSize="16" fill={INK}>P = I²R · P = V²/R</text>
    <text x="360" y="395" textAnchor="middle" fontSize="17" fill={DIM}>Twelve formulas, but only two laws underneath: V = IR and P = VI.</text>
  </Svg>
);

export const WheelUsageDiagram: React.FC = () => (
  <Svg title="Using the wheel in three steps">
    <Arrow id="a2-l21p" />
    {[
      { x: 30, w: 200, t: '1 · NAME THE UNKNOWN', d: 'Given V = 12 V, R = 4 Ω.', d2: 'Unknown: I, then P.', c: SKY },
      { x: 260, w: 200, t: '2 · PICK FROM ITS BOX', d: 'Pick the formula that', d2: 'uses V and R: I = V/R', c: AMBER },
      { x: 490, w: 200, t: '3 · COMPUTE, REUSE', d: 'I = 12 / 4 = 3 A.', d2: 'Then P = V×I = 36 W.', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width={b.w} height="150" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + b.w / 2} y="145" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="182" textAnchor="middle" fontSize="15.5" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="206" textAnchor="middle" fontSize="15.5" fill={INK}>{b.d2}</text>
        {i < 2 && <path d={`M${b.x + b.w + 5} 185 H${b.x + b.w + 26}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l21p)" />}
      </g>
    ))}
    <text x="360" y="70" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The wheel is an index, not a memory test</text>
    <text x="360" y="310" textAnchor="middle" fontSize="17" fill={DIM}>Every answer it gives can be re-derived from V = IR and P = VI in seconds —</text>
    <text x="360" y="336" textAnchor="middle" fontSize="17" fill={DIM}>and checked with the unit audit from Lesson 19.</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17" fill={GREEN}>Unknown first, formula second, arithmetic last. Always in that order.</text>
  </Svg>
);

/* ---------------- Lesson 22: Misconceptions ---------------- */

export const MythRealityDiagram: React.FC = () => (
  <Svg title="Myth versus reality: is current used up?">
    {/* myth panel */}
    <rect x="35" y="75" width="320" height="230" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="195" y="110" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>THE MYTH ✗</text>
    <text x="195" y="150" textAnchor="middle" fontSize="17" fill={INK}>"The lamp uses up current"</text>
    <text x="195" y="190" textAnchor="middle" fontSize="17" fill={DIM}>ammeter before lamp: 2.0 A</text>
    <text x="195" y="220" textAnchor="middle" fontSize="17" fill={DIM}>ammeter after lamp: 1.2 A</text>
    <text x="195" y="268" textAnchor="middle" fontSize="17" fill={ROSE}>would mean charge vanishes — impossible</text>
    {/* reality panel */}
    <rect x="385" y="75" width="320" height="230" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="545" y="110" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>THE REALITY ✓</text>
    <text x="545" y="150" textAnchor="middle" fontSize="17" fill={INK}>"The lamp uses up ENERGY"</text>
    <text x="545" y="190" textAnchor="middle" fontSize="17" fill={DIM}>ammeter before lamp: 2.0 A</text>
    <text x="545" y="220" textAnchor="middle" fontSize="17" fill={DIM}>ammeter after lamp: 2.0 A</text>
    <text x="545" y="268" textAnchor="middle" fontSize="17" fill={GREEN}>each coulomb leaves poorer, not fewer</text>
    <text x="360" y="50" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The most common beginner misconception in electronics</text>
    <text x="360" y="350" textAnchor="middle" fontSize="17.5" fill={INK}>Current is the flow of couriers; energy is their cargo.</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17" fill={DIM}>Loads unload cargo. They never eat couriers.</text>
  </Svg>
);

export const ReturnLoopDiagram: React.FC = () => (
  <Svg title="One loop, one current: three ammeters agree">
    <Arrow id="a2-l22p" />
    <rect x="170" y="90" width="380" height="200" fill="none" stroke={LINE} strokeWidth="4" />
    <rect x="110" y="150" width="120" height="80" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="170" y="183" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>BATTERY</text>
    <text x="170" y="208" textAnchor="middle" fontSize="16" fill={DIM}>12 V</text>
    <rect x="490" y="55" width="130" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="555" y="80" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>LAMP</text>
    <text x="555" y="102" textAnchor="middle" fontSize="15" fill={DIM}>spends energy</text>
    <rect x="490" y="265" width="130" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="555" y="290" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>MOTOR</text>
    <text x="555" y="312" textAnchor="middle" fontSize="15" fill={DIM}>spends energy</text>
    {/* ammeters */}
    {[
      { x: 360, y: 78, label: 'A1 = 1.5 A' },
      { x: 638, y: 178, label: 'A2 = 1.5 A' },
      { x: 360, y: 278, label: 'A3 = 1.5 A' },
    ].map((a, i) => (
      <g key={i}>
        <circle cx={a.x} cy={a.y} r="17" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
        <text x={a.x} y={a.y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>A</text>
        <text x={a.x} y={a.y - 26} textAnchor="middle" fontSize="16" fill={SKY}>{a.label}</text>
      </g>
    ))}
    <path d="M250 90 H320" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l22p)" />
    <path d="M470 290 H420" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l22p)" />
    <text x="360" y="180" textAnchor="middle" fontSize="17" fill={DIM}>in a single loop there is only</text>
    <text x="360" y="206" textAnchor="middle" fontSize="18" fill={INK}>one current, everywhere the same</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17.5" fill={GREEN}>If two ammeters in one loop disagree, one of them is broken — not physics.</text>
  </Svg>
);

/* ---------------- Lesson 23: Quantitative estimation ---------------- */

export const RoundingDiagram: React.FC = () => (
  <Svg title="Round first: component values to anchor values">
    <Arrow id="a2-l23d" />
    {[
      { y: 80, exact: '4.7 kΩ resistor', rounded: '≈ 5 kΩ', c: SKY },
      { y: 165, exact: '9 V battery, tired: 8.6 V', rounded: '≈ 9 V', c: AMBER },
      { y: 250, exact: '0.47 µF capacitor', rounded: '≈ 0.5 µF', c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x="70" y={r.y} width="240" height="58" rx="10" fill={PANEL} stroke={DIM} strokeWidth="2" />
        <text x="190" y={r.y + 37} textAnchor="middle" fontSize="17.5" fill={INK}>{r.exact}</text>
        <path d={`M320 ${r.y + 29} H400`} stroke={r.c} strokeWidth="4.5" markerEnd="url(#a2-l23d)" />
        <rect x="410" y={r.y} width="180" height="58" rx="10" fill={PANEL} stroke={r.c} strokeWidth="2.5" />
        <text x="500" y={r.y + 37} textAnchor="middle" fontSize="19" fontWeight="700" fill={r.c}>{r.rounded}</text>
      </g>
    ))}
    <text x="360" y="360" textAnchor="middle" fontSize="17.5" fill={INK}>One significant figure is enough to estimate: the error is ~10%,</text>
    <text x="360" y="386" textAnchor="middle" fontSize="17" fill={DIM}>and a 10%-right answer in five seconds beats an exact answer never computed.</text>
  </Svg>
);

export const EstimationFlowDiagram: React.FC = () => (
  <Svg title="The estimation workflow: round, compute, sanity-check">
    <Arrow id="a2-l23p" />
    {[
      { x: 30, w: 200, t: '1 · ROUND', d: '12 V source, 4.7 kΩ load', d2: '→ 12 V and ≈ 5 kΩ', c: SKY },
      { x: 260, w: 200, t: '2 · COMPUTE', d: 'I ≈ 12 / 5 kΩ', d2: '≈ 2.4 mA', c: AMBER },
      { x: 490, w: 200, t: '3 · SANITY-CHECK', d: 'Between the 1 mA and', d2: '10 mA anchors? Yes ✓ plausible', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width={b.w} height="150" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + b.w / 2} y="145" textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="182" textAnchor="middle" fontSize="15.5" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="207" textAnchor="middle" fontSize="15.5" fill={INK}>{b.d2}</text>
        {i < 2 && <path d={`M${b.x + b.w + 5} 185 H${b.x + b.w + 26}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l23p)" />}
      </g>
    ))}
    <text x="360" y="70" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Estimate before you calculate, not instead of it</text>
    <text x="360" y="310" textAnchor="middle" fontSize="17" fill={DIM}>The exact answer (12 / 4.7 kΩ = 2.55 mA) lands inside the estimate's shadow —</text>
    <text x="360" y="336" textAnchor="middle" fontSize="17" fill={DIM}>if a calculator ever disagrees wildly, the calculator entry is wrong, not the estimate.</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17" fill={GREEN}>Anchors used: 1 V over 1 kΩ gives 1 mA — the grid in the schematic below.</text>
  </Svg>
);

/* ---------------- Lesson 24: Capstone synthesis ---------------- */

export const EvPowertrainDiagram: React.FC = () => (
  <Svg title="EV powertrain: Chapter 2 quantities at full scale">
    <Arrow id="a2-l24d" />
    {[
      { x: 20, w: 150, t: 'BATTERY PACK', d: '400 V DC', d2: 'stores joules (kWh)', c: AMBER },
      { x: 200, w: 140, t: 'INVERTER', d: 'DC → AC', d2: 'loses ≈ 3% as heat', c: VIOLET },
      { x: 370, w: 130, t: 'MOTOR', d: 'electrical → motion', d2: 'loses ≈ 9% as heat', c: SKY },
      { x: 530, w: 160, t: 'WHEELS', d: '50 kW at cruise', d2: 'the useful output', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="130" width={b.w} height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + b.w / 2} y="168" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="198" textAnchor="middle" fontSize="15.5" fill={INK}>{b.d}</text>
        <text x={b.x + b.w / 2} y="222" textAnchor="middle" fontSize="14.5" fill={DIM}>{b.d2}</text>
        {i < 3 && <path d={`M${b.x + b.w + 4} 190 H${b.x + b.w + 26}`} stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l24d)" />}
      </g>
    ))}
    <text x="360" y="85" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One system, every Chapter 2 quantity on duty</text>
    <rect x="130" y="290" width="460" height="60" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="360" y="315" textAnchor="middle" fontSize="17.5" fill={ROSE}>Pack current at cruise: I = P / V = 50,000 / 400 = 125 A</text>
    <text x="360" y="338" textAnchor="middle" fontSize="15.5" fill={DIM}>— which is why EV cables are thick (Lesson 4) and cooled (Lesson 11)</text>
    <text x="360" y="390" textAnchor="middle" fontSize="17" fill={INK}>Charge, current, voltage, power, energy, resistance, heat — one chain.</text>
  </Svg>
);

export const EvEnergyFlowDiagram: React.FC = () => (
  <Svg title="Where 100 units of battery energy go">
    {[
      { y: 70, name: 'Battery output', v: '100 units', w: 480, c: AMBER },
      { y: 130, name: 'After inverter (−3 lost as heat)', v: '97', w: 466, c: VIOLET },
      { y: 190, name: 'After motor (−9 lost as heat)', v: '88', w: 422, c: SKY },
      { y: 250, name: 'After gearbox (−3 lost as heat)', v: '85', w: 408, c: GREEN },
    ].map((r, i) => (
      <g key={i}>
        <rect x="60" y={r.y} width={r.w} height="36" fill={r.c} opacity="0.85" />
        <text x={70 + r.w} y={r.y + 24} fontSize="17.5" fontWeight="700" fill={r.c}>{r.v}</text>
        <text x="60" y={r.y - 8} fontSize="16.5" fill={DIM}>{r.name}</text>
      </g>
    ))}
    <text x="360" y="345" textAnchor="middle" fontSize="18" fill={INK}>85 units reach the wheels; 15 units became heat on the way.</text>
    <text x="360" y="375" textAnchor="middle" fontSize="16.5" fill={DIM}>Every loss is I²R and friction doing Lesson 11's physics at vehicle scale.</text>
  </Svg>
);
