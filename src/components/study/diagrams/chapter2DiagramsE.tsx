import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 17–20.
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

/* ---------------- Lesson 17: Electrical units ---------------- */

export const UnitsWebDiagram: React.FC = () => (
  <Svg title="The web of SI electrical units" h={560}>
    <Title>The SI units web — no unit stands alone</Title>
    <line x1="150" y1="215" x2="330" y2="120" stroke={LINE} strokeWidth="2.5" />
    <line x1="150" y1="215" x2="330" y2="305" stroke={LINE} strokeWidth="2.5" />
    <line x1="390" y1="120" x2="560" y2="205" stroke={LINE} strokeWidth="2.5" />
    <line x1="390" y1="305" x2="560" y2="235" stroke={LINE} strokeWidth="2.5" />
    <line x1="380" y1="140" x2="380" y2="285" stroke={LINE} strokeWidth="2.5" strokeDasharray="6 5" />
    <text x="240" y="140" fontSize="14" fill={DIM}>Q = I · t</text>
    <text x="240" y="300" fontSize="14" fill={DIM}>W = Q · V</text>
    <text x="478" y="140" fontSize="14" fill={DIM}>V = I · R</text>
    {[
      { x: 70, y: 180, w: 150, t: 'COULOMB C', d: 'charge Q', c: COPPER },
      { x: 300, y: 84, w: 160, t: 'AMPERE A', d: 'A = C / s', c: SKY },
      { x: 300, y: 290, w: 160, t: 'VOLT V', d: 'V = J / C', c: VIOLET },
      { x: 520, y: 170, w: 160, t: 'OHM Ω', d: 'Ω = V / A', c: GREEN },
    ].map((n, i) => (
      <g key={i}>
        <rect x={n.x} y={n.y} width={n.w} height="72" rx="12" fill={PANEL} stroke={n.c} strokeWidth="2" />
        <text x={n.x + n.w / 2} y={n.y + 32} textAnchor="middle" fontSize="18" fontWeight="700" fill={n.c}>{n.t}</text>
        <text x={n.x + n.w / 2} y={n.y + 56} textAnchor="middle" fontSize="16" fill={INK}>{n.d}</text>
      </g>
    ))}
    <rect x="300" y="185" width="160" height="60" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="380" y="210" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>WATT W</text>
    <text x="380" y="233" textAnchor="middle" fontSize="15" fill={INK}>W = V × A = J / s</text>
    <text x="600" y="290" textAnchor="middle" fontSize="14" fill={DIM}>P = V²/R · P = I²R</text>
    <FormulaPanel
      y={392}
      header="FORMULA — DERIVED UNITS IN BASE UNITS (LESSON MODELS)"
      lines={[
        { t: '1 V = 1 kg·m²·s⁻³·A⁻¹', b: true },
        { t: '1 Ω = 1 kg·m²·s⁻³·A⁻² — and [R·C] reduces to seconds (worked example)', c: DIM },
      ]}
    />
    <text x="24" y="530" fontSize="15" fill={DIM}>Energy anchor: one joule (J) — pull any thread and the whole framework moves (caption).</text>
  </Svg>
);

export const UnitDerivationDiagram: React.FC = () => (
  <Svg title="Deriving the ohm from base units, step by step" h={520}>
    <Arrow id="a2-l17p" color={SKY} />
    <Title>Deriving the ohm — step by step to base units</Title>
    {[
      { x: 24, w: 150, t: 'START', d: 'Ω = V / A', c: SKY },
      { x: 198, w: 162, t: 'EXPAND', d: 'V = J/C · A = C/s', c: VIOLET },
      { x: 384, w: 150, t: 'SUBSTITUTE', d: 'Ω = J·s / C²', c: COPPER },
      { x: 558, w: 138, t: 'BASE UNITS', d: 'kg·m²/(A²·s³)', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="120" width={b.w} height="110" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="155" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="190" textAnchor="middle" fontSize="15" fill={INK}>{b.d}</text>
        {i < 3 && <path d={`M${b.x + b.w + 4} 175 H${b.x + b.w + 21}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l17p)" />}
      </g>
    ))}
    <text x="360" y="86" textAnchor="middle" fontSize="17" fill={DIM}>Using J = kg·m²/s² and C = A·s along the way (lesson derivation).</text>
    <text x="360" y="280" textAnchor="middle" fontSize="17" fill={INK}>If a formula cannot survive this unfolding, it was never true.</text>
    <FormulaPanel
      y={310}
      header="FORMULA — THE FULL UNFOLDING (LESSON MODEL)"
      lines={[
        { t: '1 V = (1 kg·m/s²) · m / (A·s) = 1 kg·m²·s⁻³·A⁻¹', b: true },
        { t: '1 Ω = (1 kg·m²·s⁻³·A⁻¹) / A = 1 kg·m²·s⁻³·A⁻²', c: DIM },
      ]}
    />
    <text x="24" y="462" fontSize="15" fill={GREEN}>That unfolding is the working core of dimensional analysis (next lessons).</text>
  </Svg>
);

/* ---------------- Lesson 18: SI prefixes ---------------- */

export const PrefixLadderDiagram: React.FC = () => (
  <Svg title="The SI prefix ladder: thousand-fold steps" h={560}>
    <Title>The SI prefix ladder — thousand-fold steps</Title>
    {[
      { y: 66, p: 'G — giga', v: '× 10⁹', ex: '2.4 GHz Wi-Fi', c: VIOLET },
      { y: 111, p: 'M — mega', v: '× 10⁶', ex: '1 MΩ resistor', c: SKY },
      { y: 156, p: 'k — kilo', v: '× 10³', ex: '47 kHz, 10 kΩ', c: GREEN },
      { y: 201, p: '— plain unit', v: '× 1', ex: '5 V · 2 A · 100 Ω', c: INK },
      { y: 246, p: 'm — milli', v: '× 10⁻³', ex: '250 mA fuse', c: COPPER },
      { y: 291, p: 'µ — micro', v: '× 10⁻⁶', ex: '10 µF capacitor', c: ROSE },
      { y: 336, p: 'n — nano', v: '× 10⁻⁹', ex: '100 nF = 0.1 µF', c: VIOLET },
      { y: 381, p: 'p — pico', v: '× 10⁻¹²', ex: '22 pF capacitor', c: DIM },
    ].map((r, i) => (
      <g key={i}>
        <rect x="90" y={r.y} width="230" height="38" rx="8" fill={PANEL} stroke={r.c} strokeWidth="2" />
        <text x="205" y={r.y + 26} textAnchor="middle" fontSize="17" fontWeight="700" fill={r.c}>{r.p}</text>
        <text x="345" y={r.y + 26} fontSize="17" fill={INK}>{r.v}</text>
        <text x="470" y={r.y + 26} fontSize="17" fill={DIM}>{r.ex}</text>
      </g>
    ))}
    <text x="90" y="436" fontSize="15" fill={DIM}>Going down the ladder: each step ÷ 1000.</text>
    <FormulaPanel
      y={448}
      header="FORMULA — ENGINEERING NOTATION (LESSON MODEL + WORKED EXAMPLE)"
      lines={[
        { t: '0.000047 A → 47.0 × 10⁻⁶ A = 47.0 µA', b: true },
        { t: 'Worked example: 47.0 nF · 4.70 MΩ (4M7) · 47,000 pF = 47 nF · I = 702.1 µA', c: DIM },
      ]}
    />
  </Svg>
);

export const CodeDecodingDiagram: React.FC = () => (
  <Svg title="Decoding component codes step by step" h={520}>
    <Title>Decoding component codes — one grammar, three codes</Title>
    <rect x="24" y="70" width="672" height="85" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="48" y="105" fontSize="19" fontWeight="700" fill={SKY}>SMD resistor “473”</text>
    <text x="48" y="137" fontSize="17" fill={INK}>keep 47, add 3 zeros → 47,000 Ω → write it as 47 kΩ</text>
    <rect x="24" y="180" width="672" height="85" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="48" y="215" fontSize="19" fontWeight="700" fill={COPPER}>Axial resistor “4R7”</text>
    <text x="48" y="247" fontSize="17" fill={INK}>R marks the decimal point → 4.7 Ω (K = kΩ, M = MΩ)</text>
    <rect x="24" y="290" width="672" height="85" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="48" y="325" fontSize="19" fontWeight="700" fill={GREEN}>Ceramic capacitor “104”</text>
    <text x="48" y="357" fontSize="17" fill={INK}>10 + 4 zeros, in pF → 100,000 pF = 100 nF = 0.1 µF</text>
    <text x="360" y="412" textAnchor="middle" fontSize="16" fill={DIM}>Lesson guide cross-checks: “4k7” = 4,700 Ω · SMD “103” = 10,000 Ω = 10.0 kΩ.</text>
    <text x="360" y="440" textAnchor="middle" fontSize="16" fill={DIM}>Same three-digit grammar everywhere: two digits + a power of ten.</text>
    <text x="24" y="486" fontSize="15" fill={COPPER}>Common trap (lesson guide): “104” on a capacitor is NOT 104 µF.</text>
  </Svg>
);

/* ---------------- Lesson 19: Dimensional analysis ---------------- */

export const UnitCancellationDiagram: React.FC = () => (
  <Svg title="Unit cancellation checks Ohm's law" h={560}>
    <Title>Unit cancellation — auditing Ohm’s law and R·C</Title>
    <text x="360" y="86" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Claim: V = I × R. Do the units agree?</text>
    <rect x="60" y="116" width="130" height="80" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="125" y="149" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>I</text>
    <text x="125" y="176" textAnchor="middle" fontSize="16" fill={INK}>amperes (A)</text>
    <text x="215" y="166" textAnchor="middle" fontSize="24" fill={DIM}>×</text>
    <rect x="240" y="116" width="170" height="80" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="325" y="149" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>R</text>
    <text x="325" y="176" textAnchor="middle" fontSize="16" fill={INK}>ohms = V / A</text>
    <text x="435" y="166" textAnchor="middle" fontSize="24" fill={DIM}>=</text>
    <rect x="465" y="116" width="190" height="80" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="560" y="149" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>A × (V / A)</text>
    <text x="560" y="176" textAnchor="middle" fontSize="16" fill={INK}>the A’s cancel → V ✓</text>
    <rect x="110" y="232" width="500" height="90" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="360" y="267" textAnchor="middle" fontSize="17" fill={VIOLET}>Treat units like algebra: they multiply, divide and cancel.</text>
    <text x="360" y="295" textAnchor="middle" fontSize="16" fill={INK}>If the surviving unit is the one you wanted, the formula may be right.</text>
    <FormulaPanel
      y={348}
      header="FORMULA — THE R·C PROOF FROM THE LESSON SCHEMATIC"
      lines={[
        { t: '[R] × [C] = (kg·m²·s⁻³·A⁻²) × (kg⁻¹·m⁻²·s⁴·A²) = s¹ — seconds', b: true },
        { t: 'kg, m and A exponents each sum to zero; only s survives: τ = R·C is a time', c: DIM },
      ]}
    />
    <text x="24" y="500" fontSize="15" fill={DIM}>If the surviving unit is not the one you wanted, the formula is certainly wrong — no exceptions.</text>
  </Svg>
);

export const ErrorHuntDiagram: React.FC = () => (
  <Svg title="Dimensional analysis hunts formula errors" h={540}>
    <Arrow id="a2-l19p" color={SKY} />
    <Title>Error hunt — units execute wrong formulas on sight</Title>
    <rect x="24" y="76" width="324" height="120" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="186" y="111" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>Candidate: P = V / R</text>
    <text x="186" y="144" textAnchor="middle" fontSize="17" fill={INK}>units: V / Ω = A</text>
    <text x="186" y="174" textAnchor="middle" fontSize="16" fill={INK}>amperes are not watts → REJECT</text>
    <path d="M186 196 V241" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l19p)" />
    <text x="186" y="281" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>✗ wrong, whatever the numbers say</text>
    <rect x="372" y="76" width="324" height="120" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="534" y="111" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>Candidate: P = V² / R</text>
    <text x="534" y="144" textAnchor="middle" fontSize="17" fill={INK}>units: V² / Ω = V × A</text>
    <text x="534" y="174" textAnchor="middle" fontSize="16" fill={INK}>volts × amperes = watts → PLAUSIBLE</text>
    <path d="M534 196 V241" stroke={GREEN} strokeWidth="4" markerEnd="url(#a2-l19p)" />
    <text x="534" y="281" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>✓ survives the unit audit</text>
    <FormulaPanel
      y={312}
      header="FORMULA — TWO MORE AUDITS FROM THIS LESSON"
      lines={[
        { t: '√(L/C) → kg·m²·s⁻³·A⁻² = Ω ✓ (characteristic impedance model)', b: true },
        { t: 'Worked example: W = ½·L·I² → kg·m²·s⁻² = joules ✓ VALID; the student formula fails', c: DIM },
      ]}
    />
    <text x="24" y="470" fontSize="15" fill={DIM}>Bonus check (caption): τ = R × C → (V/A) × (C/V) = C/A = seconds ✓.</text>
  </Svg>
);

/* ---------------- Lesson 20: All quantities together ---------------- */

export const EnergyChainMapDiagram: React.FC = () => (
  <Svg title="The complete quantity chain: charge to heat" h={580}>
    <Arrow id="a2-l20d" color={SKY} />
    <Title>The quantity chain — charge to heat in four boxes</Title>
    {[
      { x: 24, t: 'CHARGE Q', u: 'coulombs (C)', c: COPPER },
      { x: 198, t: 'CURRENT I', u: 'amperes (A)', c: SKY },
      { x: 372, t: 'POWER P', u: 'watts (W)', c: ROSE },
      { x: 546, t: 'ENERGY W', u: 'joules (J)', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="150" width="150" height="95" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + 75} y="190" textAnchor="middle" fontSize="18" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 75} y="218" textAnchor="middle" fontSize="15" fill={DIM}>{b.u}</text>
        {i < 3 && <path d={`M${b.x + 154} 197 H${b.x + 170}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l20d)" />}
      </g>
    ))}
    <text x="186" y="140" textAnchor="middle" fontSize="15" fill={DIM}>÷ time</text>
    <text x="360" y="140" textAnchor="middle" fontSize="15" fill={DIM}>× voltage</text>
    <text x="534" y="140" textAnchor="middle" fontSize="15" fill={DIM}>× time</text>
    <rect x="372" y="56" width="150" height="60" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="447" y="82" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>VOLTAGE V</text>
    <text x="447" y="104" textAnchor="middle" fontSize="14" fill={DIM}>joules per coulomb</text>
    <path d="M447 116 V145" stroke={VIOLET} strokeWidth="4" markerEnd="url(#a2-l20d)" />
    <path d="M621 245 V296" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l20d)" />
    <text x="621" y="326" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>in a resistor: HEAT</text>
    <text x="360" y="362" textAnchor="middle" fontSize="15" fill={DIM}>Lesson system (schematic): battery 12.80 V · I = 4.92 A · lamp 58.17 W · losses 0.97 + 1.94 + 1.94 W</text>
    <FormulaPanel
      y={380}
      header="FORMULA — THE CHAIN, COMPUTED (LESSON MODELS)"
      lines={[
        { t: 'I = ℰ / (R_int + 2·R_wire + R_load) = 12.6 / (0.05 + 0.15 + 4.00) = 3.00 A', b: true },
        { t: 'Efficiency η = P_load / P_source = 36.0 / 37.8 = 95.2%', c: DIM },
      ]}
    />
    <text x="24" y="530" fontSize="15" fill={DIM}>Every quantity in Chapter 2 is one arrow in this single chain.</text>
  </Svg>
);

export const CoulombJourneyDiagram: React.FC = () => (
  <Svg title="One coulomb's journey: the energy balance at each stop" h={540}>
    <Arrow id="a2-l20p" color={SKY} />
    <Title>One coulomb’s journey — cargo delivered, courier returns</Title>
    {[
      { x: 24, w: 130, t: 'BATTERY', e: '+12 J', bal: 'balance 12 J', c: GREEN },
      { x: 178, w: 110, t: 'WIRE', e: '−0 J', bal: 'balance 12 J', c: SKY },
      { x: 312, w: 120, t: 'LAMP', e: '−9 J', bal: 'balance 3 J', c: COPPER },
      { x: 456, w: 120, t: 'MOTOR', e: '−3 J', bal: 'balance 0 J', c: ROSE },
      { x: 600, w: 96, t: 'RETURN', e: 'refill', bal: 'back to start', c: VIOLET },
    ].map((s, i) => (
      <g key={i}>
        <rect x={s.x} y="110" width={s.w} height="130" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2" />
        <text x={s.x + s.w / 2} y="145" textAnchor="middle" fontSize="16" fontWeight="700" fill={s.c}>{s.t}</text>
        <text x={s.x + s.w / 2} y="180" textAnchor="middle" fontSize="18" fill={INK}>{s.e}</text>
        <text x={s.x + s.w / 2} y="212" textAnchor="middle" fontSize="14" fill={DIM}>{s.bal}</text>
        {i < 4 && <path d={`M${s.x + s.w + 3} 175 H${s.x + s.w + 21}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l20p)" />}
      </g>
    ))}
    <text x="360" y="86" textAnchor="middle" fontSize="17" fill={DIM}>Ride along with a single coulomb (lesson caption journey)</text>
    <text x="360" y="286" textAnchor="middle" fontSize="16" fill={DIM}>The coulomb itself is never spent — it completes the trip thousands of times.</text>
    <text x="360" y="312" textAnchor="middle" fontSize="16" fill={INK}>Only its energy cargo is delivered, exactly 12 J per trip here.</text>
    <FormulaPanel
      y={336}
      header="FORMULA — THE SAME JOURNEY AT SYSTEM SCALE (WORKED EXAMPLE)"
      lines={[
        { t: 'I = 4.92 A · charge transported Q = 35,446 C (9.85 Ah)', b: true },
        { t: 'Total energy = 453.7 kJ (126 Wh) · load voltage 11.82 V · housing 153.0 °C', c: DIM },
      ]}
    />
    <text x="24" y="486" fontSize="15" fill={GREEN}>Charge circulates; energy flows one way. That sentence is Chapter 2.</text>
  </Svg>
);
