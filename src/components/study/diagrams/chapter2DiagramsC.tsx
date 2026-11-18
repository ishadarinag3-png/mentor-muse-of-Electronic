import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 9–12.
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

/* ---------------- Lesson 9: Electrical energy ---------------- */

export const EnergyBarsDiagram: React.FC = () => (
  <Svg title="Energy is power multiplied by time" h={560}>
    <Title>Energy bars — power × time, compared honestly</Title>
    <text x="24" y="86" fontSize="17" fill={DIM}>10 W LED lamp for 1 hour → 36 kJ</text>
    <rect x="24" y="98" width="72" height="34" fill={SKY} />
    <text x="24" y="176" fontSize="17" fill={DIM}>2 kW kettle for 3 minutes → 360 kJ (10× the lamp)</text>
    <rect x="24" y="188" width="360" height="34" fill={COPPER} />
    <text x="24" y="266" fontSize="17" fill={DIM}>One billed unit: 1 kWh → 3,600 kJ (3.6 MJ)</text>
    <rect x="24" y="278" width="600" height="34" fill={GREEN} />
    <text x="24" y="344" fontSize="15" fill={DIM}>How to read: bar length ∝ energy in kJ, all three on the same scale (caption values).</text>
    <FormulaPanel
      y={362}
      header="FORMULA — ENERGY AND STORED ENERGY"
      lines={[
        { t: 'W = V · I · t   ·   W_C = ½ · C · V²', b: true },
        { t: 'Model: W = 230.0 V × 10.0 A × 1800 s = 4.14 MJ (1.15 kWh)', c: DIM },
        { t: 'Model: W_C = ½ × 470 µF × (400 V)² = 37.6 J', c: DIM },
      ]}
    />
    <text x="24" y="510" fontSize="15" fill={DIM}>A big power briefly can use less energy than a small power all day.</text>
  </Svg>
);

export const CapacitorPulseDiagram: React.FC = () => (
  <Svg title="Capacitor: slow charge, violent discharge" h={580}>
    <Title>Capacitor pulse — slow charge, violent discharge</Title>
    <text x="185" y="86" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>CHARGING — seconds</text>
    <path d="M60 220 H330" stroke={WIRE} strokeWidth="2.5" />
    <path d="M60 220 V100" stroke={WIRE} strokeWidth="2.5" />
    <text x="52" y="108" fontSize="15" fill={DIM}>W (J)</text>
    <text x="330" y="248" textAnchor="end" fontSize="15" fill={DIM}>time →</text>
    <path d="M60 215 C 150 210, 220 150, 320 125" stroke={SKY} strokeWidth="4" fill="none" />
    <text x="185" y="268" textAnchor="middle" fontSize="16" fill={DIM}>stored energy climbs to ½CV² = 300 J</text>
    <text x="185" y="292" textAnchor="middle" fontSize="15" fill={DIM}>charger +2000 V · R_charge 100 kΩ</text>
    <text x="535" y="86" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>DISCHARGING — 4.0 ms</text>
    <path d="M410 220 H680" stroke={WIRE} strokeWidth="2.5" />
    <path d="M410 220 V100" stroke={WIRE} strokeWidth="2.5" />
    <text x="402" y="108" fontSize="15" fill={DIM}>P</text>
    <text x="680" y="248" textAnchor="end" fontSize="15" fill={DIM}>time →</text>
    <path d="M425 115 L445 115 L460 220" stroke={ROSE} strokeWidth="4" fill="none" />
    <text x="535" y="268" textAnchor="middle" fontSize="16" fill={DIM}>240 J delivered into the 50 Ω load</text>
    <text x="535" y="292" textAnchor="middle" fontSize="15" fill={DIM}>average-over-pulse 60.0 kW · peak 80 kW</text>
    <rect x="24" y="322" width="672" height="58" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="346" fontSize="16" fill={INK}>Capacitor in the schematic: C = 150 µF — remaining voltage after the pulse: 894.4 V.</text>
    <text x="44" y="370" fontSize="16" fill={DIM}>How to read: left = energy vs time; right = power vs time — same event.</text>
    <FormulaPanel
      y={396}
      header="FORMULA — STORED ENERGY, PULSE POWER"
      lines={[
        { t: 'W = ½ · C · V² = 300 J (stored) · P_pulse = W_delivered / t', b: true },
        { t: 'Worked example: average delivered power = 60.0 kW over a 4.0 ms pulse (240 J / 4.0 ms); instantaneous peak = 80 kW', c: DIM },
      ]}
    />
    <text x="24" y="530" fontSize="15" fill={COPPER}>Energy says HOW MUCH. Power says HOW FAST. Storage decouples the two.</text>
  </Svg>
);

/* ---------------- Lesson 10: Power ---------------- */

export const PassiveSignDiagram: React.FC = () => (
  <Svg title="Passive sign convention: current entering the positive terminal" h={580}>
    <Arrow id="a2-l10d" color={SKY} />
    <Title>Passive sign convention — sign follows the + terminal</Title>
    <rect x="24" y="76" width="324" height="200" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="186" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>LOAD — absorbs power</text>
    <rect x="126" y="146" width="120" height="55" fill="none" stroke={INK} strokeWidth="3" />
    <text x="186" y="136" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>+ terminal</text>
    <path d="M44 173 H121" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l10d)" />
    <text x="186" y="236" textAnchor="middle" fontSize="17" fill={INK}>I enters the + terminal</text>
    <text x="186" y="262" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>P = V × I (positive)</text>
    <rect x="372" y="76" width="324" height="200" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="534" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>SOURCE — delivers power</text>
    <rect x="474" y="146" width="120" height="55" fill="none" stroke={INK} strokeWidth="3" />
    <text x="534" y="136" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>+ terminal</text>
    <path d="M469 173 H392" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l10d)" />
    <text x="534" y="236" textAnchor="middle" fontSize="17" fill={INK}>I leaves the + terminal</text>
    <text x="534" y="262" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>P = −V × I (it supplies)</text>
    <text x="360" y="316" textAnchor="middle" fontSize="16" fill={DIM}>Lesson circuit check (12 V, I = 40 mA): source −480 mW · R_drop +348 mW · LED +132 mW.</text>
    <FormulaPanel
      y={336}
      header="FORMULA — THREE FACES OF POWER (LESSON MODELS)"
      lines={[
        { t: 'P = V · I = I² · R = V² / R', b: true },
        { t: 'P = 12.0 V × 2.50 A = 30.0 W · P = (0.05 A)² × 470 Ω = 1.18 W', c: DIM },
        { t: 'P = (5.0 V)² / 100 Ω = 250 mW · R_drop in the check above: 217.5 Ω, V_R = 8.7 V', c: DIM },
      ]}
    />
    <text x="24" y="530" fontSize="15" fill={DIM}>Pick the convention once, apply it to every element — the signs tell you who feeds whom.</text>
  </Svg>
);

export const PowerBalanceDiagram: React.FC = () => (
  <Svg title="Power balance: delivered equals absorbed" h={540}>
    <Arrow id="a2-l10p" color={SKY} />
    <Title>Power balance — delivered always equals absorbed</Title>
    <rect x="24" y="170" width="160" height="110" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="104" y="215" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>SOURCE</text>
    <text x="104" y="245" textAnchor="middle" fontSize="18" fill={INK}>delivers 24 W</text>
    <path d="M184 190 C 280 190, 300 120, 396 120" stroke={SKY} strokeWidth="10" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    <path d="M184 225 C 280 225, 300 225, 396 225" stroke={SKY} strokeWidth="6" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    <path d="M184 260 C 280 260, 300 330, 396 330" stroke={SKY} strokeWidth="4" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    <rect x="406" y="90" width="290" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="551" y="127" textAnchor="middle" fontSize="18" fill={INK}>Lamp — absorbs 14 W</text>
    <rect x="406" y="195" width="290" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="551" y="232" textAnchor="middle" fontSize="18" fill={INK}>Heater — absorbs 6 W</text>
    <rect x="406" y="300" width="290" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="551" y="337" textAnchor="middle" fontSize="18" fill={INK}>Motor — absorbs 4 W</text>
    <text x="360" y="404" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>14 + 6 + 4 = 24 W — power always balances exactly (caption example)</text>
    <FormulaPanel
      y={424}
      header="FORMULA — TELLEGEN BALANCE, LESSON CIRCUIT"
      lines={[
        { t: 'ΣP = 0:  −480 mW (source) + 348 mW (R_drop) + 132 mW (LED) = 0 mW', b: true },
        { t: 'Worked example rating: resistor dissipates 348 mW → fit a 1.0 W resistor', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 11: Joule heating ---------------- */

export const ThermalOhmsLawDiagram: React.FC = () => (
  <Svg title="Thermal Ohm's law: power in, temperature rise out" h={600}>
    <Arrow id="a2-l11d" color={SKY} />
    <Title>Thermal Ohm’s law — the lesson’s heatsink network</Title>
    <text x="24" y="92" fontSize="16" fill={DIM}>Heat flow P = 5.6 W leaves the junction and crosses three thermal resistances in series:</text>
    {[
      { x: 24, w: 150, t: 'JUNCTION', v: 'T_J = 112.2 °C', c: ROSE },
      { x: 196, w: 150, t: 'CASE', v: 'T_C = 95.4 °C', c: COPPER },
      { x: 368, w: 150, t: 'HEATSINK', v: 'T_HS = 89.8 °C', c: VIOLET },
      { x: 540, w: 156, t: 'AMBIENT AIR', v: 'T_A = 45.0 °C', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="120" width={b.w} height="104" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="160" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="192" textAnchor="middle" fontSize="16" fill={INK}>{b.v}</text>
        {i < 3 && <path d={`M${b.x + b.w + 3} 172 H${b.x + b.w + 20}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l11d)" />}
      </g>
    ))}
    <text x="186" y="252" textAnchor="middle" fontSize="15" fill={DIM}>R_θJC = 3.0 °C/W</text>
    <text x="358" y="252" textAnchor="middle" fontSize="15" fill={DIM}>R_θCS = 1.0 °C/W (grease)</text>
    <text x="530" y="252" textAnchor="middle" fontSize="15" fill={DIM}>R_θSA = 8.0 °C/W</text>
    <text x="360" y="292" textAnchor="middle" fontSize="16" fill={INK}>Total with heatsink: 12.0 °C/W — without it the same part modelled 65 °C/W.</text>
    <text x="360" y="486" textAnchor="middle" fontSize="14" fill={DIM}>Ambient air is the thermal ground of this analogy — heat ultimately leaves to it.</text>
    <FormulaPanel
      y={312}
      header="FORMULA — THERMAL OHM’S LAW (DERIVATION-PANEL STYLE)"
      lines={[
        { t: 'ΔT = P · R_θ   —  watts act like current, °C/W like resistance, °C like voltage', b: true },
        { t: 'Model: ΔT = 1.20 W × 65.0 °C/W = 78.0 °C → T_J = 25 + 78 = 103.0 °C', c: DIM },
        { t: 'Key idea: halve R_θ (bigger heatsink) and you halve the temperature rise.', c: DIM },
        { t: 'Worked example warning: 5.60 W with no heatsink → T_J = 409 °C (meltdown)', c: ROSE },
      ]}
    />
    <text x="24" y="540" fontSize="15" fill={DIM}>Analogy model — real thermal paths spread and store heat; steady-state values shown.</text>
  </Svg>
);

export const FuseOperationDiagram: React.FC = () => (
  <Svg title="How a fuse operates, in four stages" h={540}>
    <Title>A fuse in four stages — Joule heating as a guard</Title>
    {[
      { x: 24, t: '1 · NORMAL', d: 'rated current flows;', d2: 'element stays cool', melt: false, c: GREEN },
      { x: 186, t: '2 · OVERCURRENT', d: 'I²R heating soars;', d2: 'element glows hot', melt: false, c: AMBER },
      { x: 348, t: '3 · ELEMENT MELTS', d: 'the link vaporises;', d2: 'a gap opens', melt: true, c: ROSE },
      { x: 510, t: '4 · CIRCUIT OPEN', d: 'arc is quenched;', d2: 'current = 0, load safe', melt: true, c: SKY },
    ].map((s, i) => (
      <g key={i}>
        <rect x={s.x} y="76" width="186" height="215" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2" />
        <text x={s.x + 93} y="112" textAnchor="middle" fontSize="16" fontWeight="700" fill={s.c}>{s.t}</text>
        <rect x={s.x + 24} y="146" width="138" height="34" rx="15" fill="none" stroke={INK} strokeWidth="2.5" />
        {s.melt ? (
          <>
            <line x1={s.x + 32} y1="163" x2={s.x + 72} y2="163" stroke={COPPER} strokeWidth="4" />
            <line x1={s.x + 114} y1="163" x2={s.x + 154} y2="163" stroke={COPPER} strokeWidth="4" />
            <text x={s.x + 93} y="169" textAnchor="middle" fontSize="15" fill={ROSE}>gap</text>
          </>
        ) : (
          <line x1={s.x + 32} y1="163" x2={s.x + 154} y2="163" stroke={i === 1 ? ROSE : COPPER} strokeWidth="4" />
        )}
        <text x={s.x + 93} y="224" textAnchor="middle" fontSize="15" fill={INK}>{s.d}</text>
        <text x={s.x + 93} y="248" textAnchor="middle" fontSize="15" fill={INK}>{s.d2}</text>
      </g>
    ))}
    <FormulaPanel
      y={322}
      header="FORMULA — MELTING INTEGRAL I²t"
      lines={[
        { t: 't_melt = I²t_rating / I_fault²', b: true },
        { t: 'Model: t = 4.5 A²·s / (30.0 A)² = 4.5 / 900 = 0.005 s (5.0 ms)', c: DIM },
      ]}
    />
    <text x="24" y="470" fontSize="15" fill={DIM}>State panels 1→4: the fuse sacrifices itself at a chosen current so the wiring does not have to.</text>
  </Svg>
);

/* ---------------- Lesson 12: Resistance — physical foundations ---------------- */

export const GeometryLawDiagram: React.FC = () => (
  <Svg title="Geometry law: resistance versus length and area" h={580}>
    <Title>Geometry law — longer is harder, wider is easier</Title>
    <rect x="60" y="96" width="300" height="44" fill={SKY} opacity="0.75" />
    <text x="210" y="82" textAnchor="middle" fontSize="16" fill={INK}>length L · area A → resistance R (symbolic)</text>
    <rect x="60" y="176" width="560" height="44" fill={COPPER} opacity="0.75" />
    <text x="340" y="162" textAnchor="middle" fontSize="16" fill={INK}>length 2L · area A → 2R (doubled)</text>
    <rect x="60" y="256" width="300" height="88" fill={GREEN} opacity="0.75" />
    <text x="210" y="242" textAnchor="middle" fontSize="16" fill={INK}>length L · area 2A → R/2 (halved)</text>
    <text x="480" y="300" fontSize="16" fill={DIM}>same material throughout:</text>
    <text x="480" y="326" fontSize="16" fill={DIM}>only geometry changes</text>
    <FormulaPanel
      y={372}
      header="FORMULA — GEOMETRY LAW (DERIVATION-PANEL STYLE)"
      lines={[
        { t: 'R = ρ · L / A   ·   round wire: R = 4ρL / (πd²)', b: true },
        { t: 'Model: ρ = 1.724 × 10⁻⁸ Ω·m, L = 50.0 m, A = 2.50 mm² → R = 0.345 Ω', c: DIM },
        { t: 'Model: L = 10.0 m, d = 1 mm → R = 0.220 Ω · Key idea: L in the numerator, A below.', c: DIM },
      ]}
    />
    <text x="24" y="530" fontSize="15" fill={DIM}>Lesson warning: two 0.20 Ω wires at 15.0 A drop 6.0 V — motor sees 18.0 V of 24.0 V.</text>
  </Svg>
);

export const CollisionPathDiagram: React.FC = () => (
  <Svg title="Why longer and thinner means more collisions" h={540}>
    <Arrow id="a2-l12p" color={SKY} />
    <Title>Collisions — why longer and thinner means more resistance</Title>
    <text x="24" y="86" fontSize="18" fontWeight="700" fill={GREEN}>SHORT + WIDE — easy path</text>
    <rect x="24" y="100" width="330" height="95" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {[80, 150, 220, 290].map((x, i) => (
      <circle key={i} cx={x} cy={147} r="13" fill={DIM} />
    ))}
    <path d="M34 147 H344" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l12p)" />
    <text x="380" y="155" fontSize="16" fill={GREEN}>few collisions → low R</text>
    <text x="24" y="248" fontSize="18" fontWeight="700" fill={ROSE}>LONG + THIN — obstacle course</text>
    <rect x="24" y="262" width="672" height="48" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {[100, 180, 260, 340, 420, 500, 580].map((x, i) => (
      <circle key={i} cx={x} cy={286} r="11" fill={DIM} />
    ))}
    <path d="M34 286 L120 270 L195 300 L275 270 L355 300 L435 270 L515 300 L640 282" stroke={ROSE} strokeWidth="3.5" fill="none" markerEnd="url(#a2-l12p)" />
    <text x="360" y="352" textAnchor="middle" fontSize="16" fill={INK}>Every collision steals drift energy and turns it into heat.</text>
    <FormulaPanel
      y={372}
      header="FORMULA — THE PHYSICS BEHIND THE PICTURE"
      lines={[
        { t: 'R = ρ · L / A — more collisions per journey = more resistance', b: true },
        { t: 'AWG 16 drops 5.92 V · AWG 12 drops 2.35 V · compliant: AWG 8 (0.98 V)', c: DIM },
      ]}
    />
    <text x="24" y="500" fontSize="15" fill={DIM}>Classical collision picture — a simplified model of conduction (see Chapter 1, Drude model).</text>
  </Svg>
);
