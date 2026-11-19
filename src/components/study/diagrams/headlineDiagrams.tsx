import React from 'react';

/**
 * Headline diagrams for the 11 lessons whose Step-4 headline visual was
 * still the legacy ASCII card (OLD-DIAGRAM-AUDIT §3). Each diagram carries
 * ONLY its own lesson's stated values — worked examples, category tables
 * and guide figures are taken from the lesson files themselves.
 * PROFESSIONAL SCHEMATIC STANDARD: proper symbols, complete labels,
 * formula panels with the lesson's numbers, bench-panel palette
 * (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). viewBox 720 wide;
 * label fonts >= 15 keep text readable on phones.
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
const WIRE = '#B9D6C6';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
  <svg viewBox={`0 0 720 ${h}`} className="w-full h-auto" role="img" aria-label={title}>
    <title>{title}</title>
    {children}
  </svg>
);

const ArrowDef: React.FC<{ id: string; color?: string }> = ({ id, color = SKY }) => (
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

const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);

/** Compact vertical resistor for the multi-panel diagrams (36 tall). */
const ResVs: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 10} y={cy - 18} width="20" height="36" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);

/** Compact horizontal resistor for the multi-panel diagrams (56 wide). */
const ResHs: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 28} y={cy - 10} width="56" height="20" fill={PANEL} stroke={INK} strokeWidth="2.5" />
);

/** Battery in a vertical branch: long plate (+), short thick plate (−). */
const BatVs: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <g>
    <line x1={cx - 22} y1={cy - 5} x2={cx + 22} y2={cy - 5} stroke={INK} strokeWidth="3" />
    <line x1={cx - 11} y1={cy + 6} x2={cx + 11} y2={cy + 6} stroke={INK} strokeWidth="7" />
  </g>
);

/** Current source: circle with an up arrow. */
const CurSrc: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = INK }) => (
  <g>
    <circle cx={cx} cy={cy} r="17" fill={PANEL} stroke={color} strokeWidth="2.5" />
    <path d={`M${cx} ${cy + 9} V${cy - 9} M${cx - 5} ${cy - 4} L${cx} ${cy - 10} L${cx + 5} ${cy - 4}`} stroke={color} strokeWidth="2.5" fill="none" />
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="5.5" fill={color} />
);

/* ---------------- Ch.1 L7 — Electric Potential & Voltage ---------------- */

export const NodePotentialsDiagram: React.FC = () => (
  <Svg title="Node potentials relative to ground: 24 V rail, nodes at +24 V, +8 V and 0 V" h={540}>
    <ArrowDef id="hl-np-i" />
    <Title>Node potentials relative to ground (0 V)</Title>

    {/* series chain */}
    <line x1="60" y1="96" x2="240" y2="96" stroke={WIRE} strokeWidth="3" />
    <text x="150" y="82" textAnchor="middle" fontSize="15" fontWeight="700" fill={DIM}>+24 V SUPPLY RAIL</text>
    <Dot cx={150} cy={96} />
    <text x="266" y="103" fontSize="17" fontWeight="700" fill={SKY}>Node A · V_A = +24.0 V</text>
    <line x1="150" y1="96" x2="150" y2="128" stroke={WIRE} strokeWidth="3" />
    <ResV cx={150} cy={160} />
    <text x="196" y="140" fontSize="16" fill={ROSE}>+</text>
    <text x="196" y="196" fontSize="16" fill={ROSE}>−</text>
    <text x="266" y="152" fontSize="17" fontWeight="700" fill={INK}>R1 · 16 kΩ</text>
    <text x="266" y="178" fontSize="15" fill={DIM}>drop across R1 = 16.0 V</text>
    <line x1="150" y1="192" x2="150" y2="224" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={224} />
    <text x="266" y="231" fontSize="17" fontWeight="700" fill={SKY}>Node B · V_B = +8.0 V</text>
    <line x1="150" y1="224" x2="150" y2="256" stroke={WIRE} strokeWidth="3" />
    <ResV cx={150} cy={288} />
    <text x="196" y="268" fontSize="16" fill={ROSE}>+</text>
    <text x="196" y="324" fontSize="16" fill={ROSE}>−</text>
    <text x="266" y="280" fontSize="17" fontWeight="700" fill={INK}>R2 · 8 kΩ</text>
    <text x="266" y="306" fontSize="15" fill={DIM}>drop across R2 = 8.0 V</text>
    <line x1="150" y1="320" x2="150" y2="352" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={352} />
    <text x="266" y="359" fontSize="17" fontWeight="700" fill={SKY}>Node C · GND = 0.0 V</text>
    <Ground x={150} y={358} />
    {/* loop current */}
    <line x1="104" y1="112" x2="104" y2="330" stroke={SKY} strokeWidth="2.5" markerEnd="url(#hl-np-i)" />
    <text x="88" y="228" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>I</text>

    {/* measurement panel */}
    <rect x="424" y="66" width="272" height="326" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="448" y="96" fontSize="15" fontWeight="700" fill={COPPER}>MEASURE BETWEEN TWO NODES</text>
    <text x="448" y="134" fontSize="18" fontWeight="700" fill={INK}>V_AB = V_A − V_B</text>
    <text x="448" y="164" fontSize="17" fontWeight="700" fill={GREEN}>= 24.0 − 8.0 = +16.0 V</text>
    <text x="448" y="198" fontSize="15" fill={DIM}>red probe → A (higher point)</text>
    <text x="448" y="222" fontSize="15" fill={DIM}>black probe → B (lower point)</text>
    <path d="M448 244 H672" stroke={EDGE} strokeWidth="2" />
    <text x="448" y="276" fontSize="15" fill={DIM}>Swap the probes and the sign flips:</text>
    <text x="448" y="306" fontSize="18" fontWeight="700" fill={INK}>V_BA = −16.0 V</text>
    <text x="448" y="342" fontSize="15" fill={DIM}>A node's voltage is its height</text>
    <text x="448" y="364" fontSize="15" fill={DIM}>above the ground datum.</text>

    <FormulaPanel
      y={416}
      header="REMEMBER — VOLTAGE IS ALWAYS A DIFFERENCE"
      lines={[
        { t: "A single node's voltage means 'above ground': V_B = +8.0 V.", c: DIM },
        { t: 'V_R1 = V_A − V_B = 24.0 − 8.0 = 16.0 V', b: true },
      ]}
    />
  </Svg>
);

/* ---------------- Ch.1 L11 — Materials Comparison (band diagram) ---------------- */

export const BandComparisonDiagram: React.FC = () => {
  const cols = [
    { x: 24, name: 'CONDUCTOR', sub: 'metal', c: SKY, vbY: 152, eg: 'E_g = 0 eV — bands overlap', rho: 'ρ ≈ 10⁻⁸ Ω·m', heat: '+PTC — R rises with heat' },
    { x: 260, name: 'SEMICONDUCTOR', sub: 'silicon', c: GREEN, vbY: 252, eg: 'E_g ≈ 1.1 eV', rho: 'ρ ≈ 10⁻³ … 10⁴ Ω·m', heat: '−NTC — R falls with heat' },
    { x: 496, name: 'INSULATOR', sub: 'glass · diamond', c: COPPER, vbY: 302, eg: 'E_g > 5 eV', rho: 'ρ > 10¹⁴ Ω·m', heat: '−NTC — stays insulating' },
  ];
  return (
    <Svg title="Energy band comparison: conductor, semiconductor, insulator" h={630}>
      <ArrowDef id="hl-band-g" color={COPPER} />
      <Title>Energy bands — the gap decides everything</Title>
      {cols.map((col, i) => (
        <g key={i}>
          <text x={col.x + 100} y="86" textAnchor="middle" fontSize="17" fontWeight="700" fill={col.c}>{col.name}</text>
          <text x={col.x + 100} y="108" textAnchor="middle" fontSize="15" fill={DIM}>{col.sub}</text>
          {/* conduction band */}
          <rect x={col.x} y="122" width="200" height="50" fill={PANEL2} stroke={col.c} strokeWidth="2" />
          <text x={col.x + 100} y="145" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>CONDUCTION</text>
          <text x={col.x + 100} y="165" textAnchor="middle" fontSize="15" fill={DIM}>BAND</text>
          {/* valence band */}
          <rect x={col.x} y={col.vbY} width="200" height="50" fill={PANEL2} stroke={col.c} strokeWidth="2" />
          <text x={col.x + 100} y={col.vbY + 23} textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>VALENCE</text>
          <text x={col.x + 100} y={col.vbY + 43} textAnchor="middle" fontSize="15" fill={DIM}>BAND</text>
          {/* gap arrow / overlap note */}
          {col.vbY > 180 ? (
            <g>
              <line x1={col.x + 100} y1="180" x2={col.x + 100} y2={col.vbY - 8} stroke={COPPER} strokeWidth="2.5" markerEnd="url(#hl-band-g)" />
              <text x={col.x + 100} y={(180 + col.vbY) / 2 + 22} textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>{col.eg}</text>
            </g>
          ) : (
            <text x={col.x + 100} y="238" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>{col.eg}</text>
          )}
          {/* stats */}
          <text x={col.x + 100} y="404" textAnchor="middle" fontSize="15" fill={DIM}>RESISTIVITY ρ</text>
          <text x={col.x + 100} y="430" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{col.rho}</text>
          <text x={col.x + 100} y="462" textAnchor="middle" fontSize="15" fill={DIM}>AS IT HEATS UP</text>
          <text x={col.x + 100} y="488" textAnchor="middle" fontSize="15" fontWeight="700" fill={col.c}>{col.heat}</text>
        </g>
      ))}
      <FormulaPanel
        y={512}
        header="THE LESSON'S MODEL — RESISTANCE vs TEMPERATURE"
        lines={[
          { t: 'R(T) = R₀ × [1 + α × (T − T₀)]', b: true },
          { t: 'α is positive for metals (+PTC), negative for semiconductors (−NTC).', c: DIM },
        ]}
      />
    </Svg>
  );
};

/* ---------------- Ch.1 L13 — Atomic Physics to Circuits (9 tiers) ---------------- */

export const HierarchyTiersDiagram: React.FC = () => {
  const tiers = [
    { n: 'T9', name: 'EMBEDDED SYSTEM / PROCESSOR', rel: 'logic gates · ALU · software', c: GREEN },
    { n: 'T8', name: 'LUMPED CIRCUIT ABSTRACTION', rel: "KCL · KVL · Ohm's law V = IR", c: GREEN },
    { n: 'T7', name: 'MACROSCOPIC CURRENT & VOLTAGE', rel: 'I = dQ/dt · ΔV = W/q', c: GREEN },
    { n: 'T6', name: 'DRUDE SCATTERING & DRIFT', rel: 'v_d = µE · collisions (τ)', c: VIOLET },
    { n: 'T5', name: 'MATERIALS & ENERGY BANDS', rel: 'Cu · SiO₂ · Si', c: VIOLET },
    { n: 'T4', name: 'ELECTRIC POTENTIAL FIELD', rel: 'E = −∇V · conservative loops', c: VIOLET },
    { n: 'T3', name: 'ELECTRIC FIELD & FORCE', rel: "F = qE · Gauss's law", c: SKY },
    { n: 'T2', name: 'ELECTRIC CHARGE QUANTUM', rel: 'Q = n·e · charge is conserved', c: SKY },
    { n: 'T1', name: 'ATOMIC STRUCTURE & NUCLEUS', rel: 'protons (+) · neutrons (0) · electrons (−e)', c: SKY },
  ];
  return (
    <Svg title="The 9-tier physical hierarchy of electronics, atom to system" h={520}>
      <ArrowDef id="hl-tier-a" color={DIM} />
      <Title>The 9-tier hierarchy — atom to system</Title>
      <line x1="42" y1="440" x2="42" y2="86" stroke={DIM} strokeWidth="2.5" markerEnd="url(#hl-tier-a)" />
      <text x="18" y="270" fontSize="14" fontWeight="700" fill={DIM} transform="rotate(-90 18 270)" textAnchor="middle">MORE ABSTRACT</text>
      {tiers.map((t, i) => {
        const y = 72 + i * 40;
        return (
          <g key={t.n}>
            <rect x="70" y={y} width="626" height="34" rx="7" fill={PANEL} stroke={t.c} strokeWidth="2" />
            <text x="86" y={y + 23} fontSize="15" fontWeight="700" fill={t.c}>{t.n}</text>
            <text x="128" y={y + 23} fontSize="16" fontWeight="700" fill={INK}>{t.name}</text>
            <text x="680" y={y + 23} textAnchor="end" fontSize="15" fill={DIM}>{t.rel}</text>
          </g>
        );
      })}
      <text x="70" y="470" fontSize="15" fill={DIM}>Each higher tier is a working simplification of the tiers below it.</text>
      <text x="70" y="494" fontSize="15" fill={DIM}>Push speed, voltage or temperature far enough, and the lower-tier physics shows through.</text>
    </Svg>
  );
};

/* ---------------- Ch.2 L5 — Electric Potential (divider schematic) ---------------- */

export const DividerPotentialsDiagram: React.FC = () => (
  <Svg title="Node potentials in a voltage divider: +12 V, +4 V, ground; current 4 mA" h={540}>
    <ArrowDef id="hl-dp-i" />
    <Title>Node potentials in a divider — with test points</Title>

    <line x1="60" y1="96" x2="240" y2="96" stroke={WIRE} strokeWidth="3" />
    <text x="150" y="82" textAnchor="middle" fontSize="15" fontWeight="700" fill={DIM}>+12.0 V SUPPLY</text>
    <Dot cx={150} cy={96} />
    <text x="266" y="103" fontSize="17" fontWeight="700" fill={SKY}>Node A · V_A = +12.0 V</text>
    <line x1="150" y1="96" x2="150" y2="128" stroke={WIRE} strokeWidth="3" />
    <ResV cx={150} cy={160} />
    <text x="196" y="140" fontSize="16" fill={ROSE}>+</text>
    <text x="196" y="196" fontSize="16" fill={ROSE}>−</text>
    <text x="266" y="152" fontSize="17" fontWeight="700" fill={INK}>R1 · 2.0 kΩ</text>
    <text x="266" y="178" fontSize="15" fill={DIM}>drop across R1 = 8.0 V</text>
    <line x1="150" y1="192" x2="150" y2="224" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={224} />
    <text x="266" y="231" fontSize="17" fontWeight="700" fill={SKY}>Node B · V_B = +4.0 V</text>
    <line x1="150" y1="224" x2="150" y2="256" stroke={WIRE} strokeWidth="3" />
    <ResV cx={150} cy={288} />
    <text x="196" y="268" fontSize="16" fill={ROSE}>+</text>
    <text x="196" y="324" fontSize="16" fill={ROSE}>−</text>
    <text x="266" y="280" fontSize="17" fontWeight="700" fill={INK}>R2 · 1.0 kΩ</text>
    <text x="266" y="306" fontSize="15" fill={DIM}>drop across R2 = 4.0 V</text>
    <line x1="150" y1="320" x2="150" y2="352" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={352} />
    <text x="266" y="359" fontSize="17" fontWeight="700" fill={SKY}>Node GND · 0.0 V</text>
    <Ground x={150} y={358} />
    <line x1="104" y1="112" x2="104" y2="330" stroke={SKY} strokeWidth="2.5" markerEnd="url(#hl-dp-i)" />
    <text x="82" y="216" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>I</text>
    <text x="82" y="240" textAnchor="middle" fontSize="14" fill={SKY}>4.0 mA</text>

    <rect x="424" y="66" width="272" height="326" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="448" y="96" fontSize="15" fontWeight="700" fill={COPPER}>READ LABELS LIKE AN ENGINEER</text>
    <text x="448" y="134" fontSize="16" fontWeight="700" fill={INK}>V_B = +4.0 V</text>
    <text x="448" y="158" fontSize="15" fill={DIM}>one node, measured vs ground</text>
    <text x="448" y="196" fontSize="16" fontWeight="700" fill={INK}>V_AB = +8.0 V</text>
    <text x="448" y="220" fontSize="15" fill={DIM}>across R1 — node A minus node B</text>
    <text x="448" y="258" fontSize="16" fontWeight="700" fill={INK}>V_R2 = V_B − 0 = 4.0 V</text>
    <text x="448" y="282" fontSize="15" fill={DIM}>across R2 — node B minus ground</text>
    <path d="M448 308 H672" stroke={EDGE} strokeWidth="2" />
    <text x="448" y="340" fontSize="15" fill={DIM}>One subscript = a height.</text>
    <text x="448" y="364" fontSize="15" fill={DIM}>Two subscripts = a difference.</text>

    <FormulaPanel
      y={416}
      header="KVL CHECK — THE DROPS ADD UP TO THE SUPPLY"
      lines={[
        { t: '8.0 V (across R1) + 4.0 V (across R2) = 12.0 V = supply', b: true },
        { t: 'Same current all round the loop: I = 8.0 V ÷ 2.0 kΩ = 4.0 mA.', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Ch.2 L18 — SI Prefixes (code reference card) ---------------- */

export const CodeReferenceDiagram: React.FC = () => (
  <Svg title="Component code reference: letter codes, SMD resistor codes, capacitor codes" h={520}>
    <Title>Component codes — the reference card</Title>

    <rect x="24" y="70" width="672" height="92" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="48" y="100" fontSize="16" fontWeight="700" fill={SKY}>LETTERS REPLACE THE DECIMAL POINT — R · K · M</text>
    <text x="48" y="130" fontSize="17" fill={INK}>4R7 = 4.7 Ω · 4k7 = 4.7 kΩ = 4,700 Ω · 4M7 = 4.7 MΩ</text>
    <text x="48" y="154" fontSize="15" fill={DIM}>The letter also names the unit: R = Ω, K = kΩ, M = MΩ.</text>

    <rect x="24" y="178" width="672" height="92" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="48" y="208" fontSize="16" fontWeight="700" fill={COPPER}>SMD 3-DIGIT CODE — RESISTORS, ALWAYS IN OHMS (Ω)</text>
    <text x="48" y="238" fontSize="17" fill={INK}>“103” → 10 × 10³ = 10,000 Ω = 10.0 kΩ</text>
    <text x="48" y="264" fontSize="17" fill={INK}>“473” → 47 × 10³ = 47,000 Ω = 47 kΩ</text>

    <rect x="24" y="286" width="672" height="92" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="48" y="316" fontSize="16" fontWeight="700" fill={GREEN}>3-DIGIT CODE — CAPACITORS, ALWAYS IN PICOFARADS (pF)</text>
    <text x="48" y="346" fontSize="17" fill={INK}>“104” → 100,000 pF = 100 nF = 0.1 µF</text>
    <text x="48" y="372" fontSize="17" fill={INK}>“473” → 47,000 pF = 47 nF = 0.047 µF</text>

    <FormulaPanel
      y={398}
      header="THE GRAMMAR — TWO DIGITS AND A POWER OF TEN"
      lines={[
        { t: 'value = (first two digits) × 10^(third digit)', b: true },
        { t: 'Trap: a capacitor marked “104” is 0.1 µF — NOT 104 µF.', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Ch.2 L23 — Quantitative Estimation (anchor grid) ---------------- */

export const AnchorGridDiagram: React.FC = () => (
  <Svg title="Mental arithmetic anchor grid: volts per kilo-ohm gives milliamps; volts times milliamps gives milliwatts" h={545}>
    <Title>The anchor grid — prefixes cancel in pairs</Title>

    <rect x="24" y="70" width="672" height="118" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="48" y="100" fontSize="16" fontWeight="700" fill={COPPER}>VOLTS ÷ KILO-OHMS → MILLIAMPS</text>
    <text x="48" y="136" fontSize="18" fill={INK}>5.0 V ÷ 1.0 kΩ = <tspan fontWeight="700" fill={GREEN}>5.0 mA</tspan></text>
    <text x="48" y="168" fontSize="18" fill={INK}>3.3 V ÷ 10.0 kΩ = <tspan fontWeight="700" fill={GREEN}>0.33 mA</tspan><tspan fill={DIM}> = 330 µA</tspan></text>

    <rect x="24" y="204" width="672" height="118" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="48" y="234" fontSize="16" fontWeight="700" fill={SKY}>VOLTS × MILLIAMPS → MILLIWATTS</text>
    <text x="48" y="270" fontSize="18" fill={INK}>5.0 V × 20 mA = <tspan fontWeight="700" fill={GREEN}>100 mW</tspan><tspan fill={DIM}> = 0.1 W</tspan></text>
    <text x="48" y="302" fontSize="18" fill={INK}>12.0 V × 50 mA = <tspan fontWeight="700" fill={GREEN}>600 mW</tspan><tspan fill={DIM}> = 0.6 W</tspan></text>

    <rect x="24" y="338" width="672" height="62" rx="12" fill={PANEL} stroke={EMERALD} strokeWidth="2" />
    <text x="48" y="376" fontSize="17" fill={INK}><tspan fontWeight="700" fill={EMERALD}>PCB ANCHOR</tspan> — 1-oz copper: a 1.0 mm trace carries ≈ 1 A DC safely</text>

    <FormulaPanel
      y={424}
      header="THE TWO RULES (THE LESSON'S OWN MODEL)"
      lines={[
        { t: 'I (mA) = V (volts) ÷ R (kΩ)', b: true },
        { t: 'P (mW) = V (volts) × I (mA)', b: true },
      ]}
    />
  </Svg>
);

/* ---------------- Ch.3 L13 — Open Circuits (fault-hunt schematic) ---------------- */

export const OpenCircuitHuntDiagram: React.FC = () => (
  <Svg title="Open circuit hunt: every node at +24 V until the open switch S2, which drops the full 24 V" h={645}>
    <Title>Open-circuit hunt — the break takes the full 24 V</Title>

    <text x="210" y="90" fontSize="16" fontWeight="700" fill={INK}>24 V DC SUPPLY</text>
    <line x1="150" y1="80" x2="150" y2="100" stroke={WIRE} strokeWidth="3" />
    {/* F1 fuse */}
    <rect x="118" y="100" width="64" height="36" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="150" y="124" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>F1</text>
    <text x="210" y="124" fontSize="16" fill={INK}>F1 · fuse intact — ΔV = 0.0 V</text>
    <line x1="150" y1="136" x2="150" y2="158" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={166} />
    <text x="130" y="172" textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>Node 1 · +24.0 V</text>
    {/* S1 closed switch */}
    <line x1="150" y1="166" x2="150" y2="190" stroke={WIRE} strokeWidth="3" />
    <circle cx="150" cy="192" r="4" fill={COPPER} />
    <line x1="150" y1="192" x2="178" y2="212" stroke={INK} strokeWidth="3" />
    <circle cx="150" cy="222" r="4" fill={COPPER} />
    <line x1="150" y1="222" x2="150" y2="238" stroke={WIRE} strokeWidth="3" />
    <text x="210" y="212" fontSize="16" fill={INK}>S1 · E-stop switch CLOSED — ΔV = 0.0 V</text>
    <Dot cx={150} cy={246} />
    <text x="130" y="252" textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>Node 2 · +24.0 V</text>
    {/* K1 relay coil */}
    <line x1="150" y1="246" x2="150" y2="262" stroke={WIRE} strokeWidth="3" />
    <rect x="122" y="262" width="56" height="58" fill={PANEL} stroke={INK} strokeWidth="2.5" />
    <text x="150" y="297" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>K1</text>
    <text x="210" y="286" fontSize="16" fill={INK}>K1 · relay coil 120 Ω</text>
    <text x="210" y="310" fontSize="15" fill={DIM}>I = 0 A → ΔV = I·R = 0.0 V</text>
    <line x1="150" y1="320" x2="150" y2="344" stroke={WIRE} strokeWidth="3" />
    <Dot cx={150} cy={352} />
    <text x="130" y="358" textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>Node 3 · +24.0 V</text>
    {/* S2 open switch — the fault */}
    <rect x="102" y="366" width="96" height="70" fill={ROSE} opacity="0.07" stroke={ROSE} strokeWidth="1.5" strokeDasharray="5 4" rx="8" />
    <line x1="150" y1="352" x2="150" y2="376" stroke={WIRE} strokeWidth="3" />
    <circle cx="150" cy="378" r="4" fill={ROSE} />
    <line x1="150" y1="378" x2="186" y2="352" stroke={ROSE} strokeWidth="3" />
    <circle cx="150" cy="424" r="4" fill={ROSE} />
    <line x1="150" y1="424" x2="150" y2="448" stroke={WIRE} strokeWidth="3" />
    <text x="210" y="394" fontSize="16" fontWeight="700" fill={ROSE}>S2 · limit switch — OPEN FAULT</text>
    <text x="210" y="418" fontSize="15" fill={ROSE}>the full 24.0 V drops across this break</text>
    <Dot cx={150} cy={456} />
    <text x="130" y="462" textAnchor="end" fontSize="15" fontWeight="700" fill={SKY}>Node 4 · 0.0 V</text>
    <Ground x={150} y={462} />
    {/* DMM across S2 */}
    <line x1="154" y1="380" x2="508" y2="390" stroke={SKY} strokeWidth="2" strokeDasharray="6 5" />
    <line x1="154" y1="422" x2="508" y2="412" stroke={SKY} strokeWidth="2" strokeDasharray="6 5" />
    <circle cx="540" cy="400" r="30" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="540" y="408" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>V</text>
    <text x="540" y="456" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK}>DMM across S2</text>
    <text x="540" y="478" textAnchor="middle" fontSize="15" fill={DIM}>reads the full 24.0 V</text>

    <FormulaPanel
      y={520}
      header="THE HUNT RULE — ΔV = I × R"
      lines={[
        { t: 'Loop current I = 0 A → every healthy element drops 0 × R = 0.0 V.', c: DIM },
        { t: 'The whole supply appears across the open element — find the cliff, find the fault.', b: true },
      ]}
    />
  </Svg>
);

/* ---------------- Ch.3 L17 — Source Transformations (3 panels) ---------------- */

const PanelShell: React.FC<{ y: number; h: number; header: string; right?: string; children: React.ReactNode }> = ({ y, h, header, right, children }) => (
  <g>
    <rect x="24" y={y} width="672" height={h} rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y={y + 27} fontSize="15" fontWeight="700" fill={COPPER}>{header}</text>
    {right ? <text x="676" y={y + 27} textAnchor="end" fontSize="15" fontWeight="700" fill={GREEN}>{right}</text> : null}
    {children}
  </g>
);

const StepArrow: React.FC<{ y: number; label: string }> = ({ y, label }) => (
  <g>
    <line x1="360" y1={y} x2="360" y2={y + 18} stroke={COPPER} strokeWidth="3" markerEnd="url(#hl-step-a)" />
    <text x="378" y={y + 15} fontSize="15" fill={DIM}>{label}</text>
  </g>
);

export const SourceTransformPanelsDiagram: React.FC = () => {
  const p1 = 66, p2 = 262, p3 = 458;
  const ty = (p: number) => p + 56;
  const by = (p: number) => p + 140;
  return (
    <Svg title="Source transformations: original circuit, step 1 parallel form, step 2 single loop with 2.40 A" h={680}>
      <ArrowDef id="hl-step-a" color={COPPER} />
      <Title>Two transformations to a single loop</Title>

      {/* ORIGINAL */}
      <PanelShell y={p1} h={168} header="ORIGINAL CIRCUIT — 30 V branch ∥ 3.0 A source, 4 Ω link, 10 Ω load">
        <line x1="130" y1={ty(p1)} x2="600" y2={ty(p1)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={by(p1)} x2="600" y2={by(p1)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={ty(p1)} x2="130" y2={ty(p1) + 6} stroke={WIRE} strokeWidth="3" />
        <ResVs cx={130} cy={ty(p1) + 24} />
        <line x1="130" y1={ty(p1) + 42} x2="130" y2={ty(p1) + 52} stroke={WIRE} strokeWidth="3" />
        <BatVs cx={130} cy={ty(p1) + 64} />
        <line x1="130" y1={ty(p1) + 70} x2="130" y2={by(p1)} stroke={WIRE} strokeWidth="3" />
        <text x="156" y={ty(p1) + 29} fontSize="15" fill={INK}>6 Ω</text>
        <text x="156" y={ty(p1) + 69} fontSize="15" fill={INK}>30 V</text>
        <line x1="340" y1={ty(p1)} x2="340" y2={by(p1)} stroke={WIRE} strokeWidth="3" />
        <CurSrc cx={340} cy={ty(p1) + 42} />
        <text x="366" y={ty(p1) + 47} fontSize="15" fill={INK}>3.0 A ↑</text>
        <ResHs cx={500} cy={ty(p1)} />
        <text x="500" y={ty(p1) - 14} textAnchor="middle" fontSize="15" fill={INK}>4 Ω</text>
        <Dot cx={600} cy={ty(p1)} />
        <line x1="600" y1={ty(p1)} x2="600" y2={by(p1)} stroke={WIRE} strokeWidth="3" />
        <ResVs cx={600} cy={ty(p1) + 42} />
        <text x="588" y={ty(p1) + 47} textAnchor="end" fontSize="15" fill={INK}>R_L · 10 Ω</text>
        <Ground x={340} y={by(p1) + 2} />
      </PanelShell>
      <StepArrow y={240} label="transform the 30 V branch" />

      {/* STEP 1 */}
      <PanelShell y={p2} h={168} header="STEP 1 — 30 V ÷ 6 Ω = 5.00 A, merged with 3.0 A → 8.0 A ∥ 6 Ω">
        <line x1="130" y1={ty(p2)} x2="600" y2={ty(p2)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={by(p2)} x2="600" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={ty(p2)} x2="130" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <CurSrc cx={130} cy={ty(p2) + 42} />
        <text x="156" y={ty(p2) + 47} fontSize="15" fontWeight="700" fill={INK}>8.0 A ↑</text>
        <line x1="340" y1={ty(p2)} x2="340" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <ResVs cx={340} cy={ty(p2) + 42} />
        <text x="366" y={ty(p2) + 47} fontSize="15" fill={INK}>6 Ω</text>
        <ResHs cx={500} cy={ty(p2)} />
        <text x="500" y={ty(p2) - 14} textAnchor="middle" fontSize="15" fill={INK}>4 Ω</text>
        <Dot cx={600} cy={ty(p2)} />
        <line x1="600" y1={ty(p2)} x2="600" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <ResVs cx={600} cy={ty(p2) + 42} />
        <text x="588" y={ty(p2) + 47} textAnchor="end" fontSize="15" fill={INK}>R_L · 10 Ω</text>
        <Ground x={340} y={by(p2) + 2} />
      </PanelShell>
      <StepArrow y={436} label="transform once more" />

      {/* STEP 2 */}
      <PanelShell y={p3} h={188} header="STEP 2 — 8.0 A × 6 Ω = 48 V in series with 6 Ω: ONE LOOP">
        <line x1="130" y1={ty(p3)} x2="620" y2={ty(p3)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={by(p3)} x2="620" y2={by(p3)} stroke={WIRE} strokeWidth="3" />
        <line x1="130" y1={ty(p3)} x2="130" y2={ty(p3) + 39} stroke={WIRE} strokeWidth="3" />
        <BatVs cx={130} cy={ty(p3) + 44} />
        <line x1="130" y1={ty(p3) + 50} x2="130" y2={by(p3)} stroke={WIRE} strokeWidth="3" />
        <text x="156" y={ty(p3) + 49} fontSize="15" fontWeight="700" fill={INK}>48 V</text>
        <ResHs cx={300} cy={ty(p3)} />
        <text x="300" y={ty(p3) - 14} textAnchor="middle" fontSize="15" fill={INK}>6 Ω</text>
        <ResHs cx={470} cy={ty(p3)} />
        <text x="470" y={ty(p3) - 14} textAnchor="middle" fontSize="15" fill={INK}>4 Ω</text>
        <line x1="620" y1={ty(p3)} x2="620" y2={by(p3)} stroke={WIRE} strokeWidth="3" />
        <ResVs cx={620} cy={ty(p3) + 42} />
        <text x="608" y={ty(p3) + 47} textAnchor="end" fontSize="15" fill={INK}>R_L · 10 Ω</text>
        <Ground x={340} y={by(p3) + 2} />
        <text x="360" y={p3 + 168} textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>R_total = 6 + 4 + 10 = 20.0 Ω → I_L = 48 V ÷ 20.0 Ω = 2.40 A</text>
      </PanelShell>
    </Svg>
  );
};

/* ---------------- Ch.3 L18 — Superposition (3 panels) ---------------- */

export const SuperpositionPanelsDiagram: React.FC = () => {
  const p1 = 66, p2 = 252, p3 = 438;
  const ty = (p: number) => p + 52;
  const by = (p: number) => p + 128;
  const rails = (p: number) => (
    <g>
      <line x1="110" y1={ty(p)} x2="600" y2={ty(p)} stroke={WIRE} strokeWidth="3" />
      <line x1="110" y1={by(p)} x2="600" y2={by(p)} stroke={WIRE} strokeWidth="3" />
      <ResHs cx={250} cy={ty(p)} />
      <text x="250" y={ty(p) - 14} textAnchor="middle" fontSize="15" fill={INK}>R1 · 4 Ω</text>
      <Dot cx={360} cy={ty(p)} />
      <line x1="360" y1={ty(p)} x2="360" y2={by(p)} stroke={WIRE} strokeWidth="3" />
      <ResVs cx={360} cy={ty(p) + 38} />
      <text x="348" y={ty(p) + 43} textAnchor="end" fontSize="15" fill={INK}>R_L · 8 Ω</text>
      <line x1="600" y1={ty(p)} x2="600" y2={by(p)} stroke={WIRE} strokeWidth="3" />
      <ResVs cx={600} cy={ty(p) + 38} />
      <text x="588" y={ty(p) + 43} textAnchor="end" fontSize="15" fill={INK}>R2 · 12 Ω</text>
      <Ground x={110} y={by(p) + 2} />
    </g>
  );
  const isBranch = (p: number) => (
    <g>
      <line x1="480" y1={ty(p)} x2="480" y2={by(p)} stroke={WIRE} strokeWidth="3" />
      <CurSrc cx={480} cy={ty(p) + 38} />
      <text x="506" y={ty(p) + 43} fontSize="15" fill={INK}>3.0 A ↑</text>
    </g>
  );
  return (
    <Svg title="Superposition: full circuit, current source opened, voltage source shorted; currents add to 2.455 A" h={730}>
      <ArrowDef id="hl-sp-a" color={COPPER} />
      <Title>Superposition — one source at a time</Title>

      {/* FULL */}
      <PanelShell y={p1} h={160} header="FULL CIRCUIT — BOTH SOURCES ACTIVE" right="V_L = 19.64 V">
        {rails(p1)}
        <line x1="110" y1={ty(p1)} x2="110" y2={ty(p1) + 35} stroke={WIRE} strokeWidth="3" />
        <BatVs cx={110} cy={ty(p1) + 40} />
        <line x1="110" y1={ty(p1) + 46} x2="110" y2={by(p1)} stroke={WIRE} strokeWidth="3" />
        <text x="126" y={ty(p1) + 45} fontSize="15" fill={INK}>24 V</text>
        {isBranch(p1)}
      </PanelShell>
      <StepArrow y={232} label="kill the current source" />

      {/* SUB 1 */}
      <PanelShell y={p2} h={160} header="SUB-CIRCUIT 1 — CURRENT SOURCE OPENED (REMOVED)" right="I_L(1) = 1.636 A">
        {rails(p2)}
        <line x1="110" y1={ty(p2)} x2="110" y2={ty(p2) + 35} stroke={WIRE} strokeWidth="3" />
        <BatVs cx={110} cy={ty(p2) + 40} />
        <line x1="110" y1={ty(p2) + 46} x2="110" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <text x="126" y={ty(p2) + 45} fontSize="15" fill={INK}>24 V</text>
        <line x1="480" y1={ty(p2)} x2="480" y2={ty(p2) + 24} stroke={WIRE} strokeWidth="3" />
        <line x1="480" y1={by(p2) - 24} x2="480" y2={by(p2)} stroke={WIRE} strokeWidth="3" />
        <text x="480" y={ty(p2) + 46} textAnchor="middle" fontSize="15" fontWeight="700" fill={ROSE}>OPEN</text>
      </PanelShell>
      <StepArrow y={418} label="kill the voltage source instead" />

      {/* SUB 2 */}
      <PanelShell y={p3} h={160} header="SUB-CIRCUIT 2 — VOLTAGE SOURCE SHORTED TO GROUND" right="I_L(2) = 0.818 A">
        {rails(p3)}
        <line x1="110" y1={ty(p3)} x2="110" y2={by(p3)} stroke={WIRE} strokeWidth="3" />
        <text x="126" y={ty(p3) + 43} fontSize="15" fontWeight="700" fill={ROSE}>SHORT · 0 Ω</text>
        {isBranch(p3)}
      </PanelShell>

      <FormulaPanel
        y={614}
        header="ADD THE CURRENTS — NEVER THE POWERS"
        lines={[
          { t: 'I_L = 1.636 + 0.818 = 2.455 A · V_L = 2.455 A × 8 Ω = 19.64 V', b: true },
          { t: 'True P_L = 48.20 W — but P(1) + P(2) = 26.77 W ✗ (power does not superpose).', c: DIM },
        ]}
      />
    </Svg>
  );
};

/* ---------------- Ch.4 — Resistor Color Codes (complete reference table) ---------------- */

export const ColorCodeTableDiagram: React.FC = () => {
  const rows: { name: string; sw: string; digit: string; mult: string; tol: string; tcr: string }[] = [
    { name: 'Black', sw: '#151515', digit: '0', mult: '×10⁰', tol: '—', tcr: '250' },
    { name: 'Brown', sw: '#7C3A12', digit: '1', mult: '×10¹', tol: '±1%', tcr: '100' },
    { name: 'Red', sw: '#D42A2A', digit: '2', mult: '×10²', tol: '±2%', tcr: '50' },
    { name: 'Orange', sw: '#EF7D1A', digit: '3', mult: '×10³', tol: '—', tcr: '15' },
    { name: 'Yellow', sw: '#F2C230', digit: '4', mult: '×10⁴', tol: '—', tcr: '25' },
    { name: 'Green', sw: '#1E9E4A', digit: '5', mult: '×10⁵', tol: '±0.5%', tcr: '20' },
    { name: 'Blue', sw: '#2B5BD7', digit: '6', mult: '×10⁶', tol: '±0.25%', tcr: '10' },
    { name: 'Violet', sw: '#7C4DBE', digit: '7', mult: '×10⁷', tol: '±0.1%', tcr: '5' },
    { name: 'Grey', sw: '#8B9096', digit: '8', mult: '×10⁸', tol: '±0.05%', tcr: '1' },
    { name: 'White', sw: '#EDEEF0', digit: '9', mult: '×10⁹', tol: '—', tcr: '—' },
    { name: 'Gold', sw: '#C9A227', digit: '—', mult: '×10⁻¹', tol: '±5%', tcr: '—' },
    { name: 'Silver', sw: '#B9BEC7', digit: '—', mult: '×10⁻²', tol: '±10%', tcr: '—' },
  ];
  return (
    <Svg title="Resistor colour code reference table: digit, multiplier and tolerance for every band colour" h={640}>
      <Title>Resistor colour code — the complete reference</Title>
      {/* header */}
      <text x="88" y="88" fontSize="15" fontWeight="700" fill={DIM}>COLOUR</text>
      <text x="300" y="88" textAnchor="middle" fontSize="15" fontWeight="700" fill={DIM}>DIGIT</text>
      <text x="420" y="88" fontSize="15" fontWeight="700" fill={DIM}>MULTIPLIER</text>
      <text x="512" y="88" fontSize="15" fontWeight="700" fill={DIM}>TOLERANCE</text>
      <text x="618" y="88" fontSize="15" fontWeight="700" fill={DIM}>TCR ppm/K</text>
      <path d="M24 98 H696" stroke={EDGE} strokeWidth="2" />
      {rows.map((r, i) => {
        const y = 102 + i * 34;
        return (
          <g key={r.name}>
            {i % 2 === 0 ? <rect x="24" y={y} width="672" height="34" fill={PANEL} /> : null}
            <rect x="44" y={y + 6} width="34" height="22" rx="4" fill={r.sw} stroke={EDGE} strokeWidth="1.5" />
            <text x="88" y={y + 23} fontSize="16" fill={INK}>{r.name}</text>
            <text x="300" y={y + 23} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{r.digit}</text>
            <text x="420" y={y + 23} fontSize="16" fill={INK}>{r.mult}</text>
            <text x="512" y={y + 23} fontSize="16" fill={r.tol === '—' ? DIM : INK}>{r.tol}</text>
            <text x="618" y={y + 23} fontSize="16" fill={r.tcr === '—' ? DIM : INK}>{r.tcr}</text>
          </g>
        );
      })}
      <path d="M24 510 H696" stroke={EDGE} strokeWidth="2" />
      <FormulaPanel
        y={522}
        header="WORKED DECODE — THE LESSON'S OWN TWO RESISTORS"
        lines={[
          { t: '4-band: Yellow·Violet·Orange·Gold → 47 × 10³ = 47 kΩ ±5% → 44.65–49.35 kΩ', b: true },
          { t: '5-band: Brown·Black·Black·Red·Brown → 100 × 10² = 10.0 kΩ ±1% → 9.90–10.10 kΩ', b: true },
        ]}
      />
    </Svg>
  );
};

/* ---------------- Ch.6 — CAT Ratings (complete reference table) ---------------- */

export const CatRatingsTableDiagram: React.FC = () => {
  const rows: { cat: string; c: string; bg: string; where: string; ex: string; v: string }[] = [
    { cat: 'CAT IV', c: ROSE, bg: '#7A1F1F', where: 'Origin of the installation', ex: 'utility meter · service entrance · overhead lines', v: '8,000 V' },
    { cat: 'CAT III', c: COPPER, bg: '#7A4416', where: 'Building distribution', ex: 'panels · circuit breakers · fixed motors', v: '6,000 V' },
    { cat: 'CAT II', c: SKY, bg: '#14425E', where: 'Receptacle circuits', ex: 'wall outlets · domestic appliances · TV', v: '4,000 V' },
    { cat: 'CAT I', c: GREEN, bg: '#14532D', where: 'Protected electronic circuits', ex: 'secondary DC circuits · battery devices', v: '2,500 V' },
  ];
  return (
    <Svg title="IEC 61010 CAT ratings table: category, location and transient withstand voltage" h={500}>
      <Title>IEC 61010 CAT ratings — the complete table</Title>
      <text x="44" y="88" fontSize="15" fontWeight="700" fill={DIM}>CATEGORY</text>
      <text x="176" y="88" fontSize="15" fontWeight="700" fill={DIM}>WHERE YOU ARE MEASURING</text>
      <text x="560" y="88" fontSize="15" fontWeight="700" fill={DIM}>TRANSIENT @ 600 V</text>
      <path d="M24 98 H696" stroke={EDGE} strokeWidth="2" />
      {rows.map((r, i) => {
        const y = 102 + i * 64;
        return (
          <g key={r.cat}>
            {i % 2 === 0 ? <rect x="24" y={y} width="672" height="64" fill={PANEL} /> : null}
            <rect x="44" y={y + 12} width="104" height="40" rx="8" fill={r.bg} stroke={r.c} strokeWidth="2" />
            <text x="96" y={y + 39} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{r.cat}</text>
            <text x="176" y={y + 28} fontSize="16" fontWeight="700" fill={INK}>{r.where}</text>
            <text x="176" y={y + 52} fontSize="15" fill={DIM}>{r.ex}</text>
            <text x="560" y={y + 40} fontSize="19" fontWeight="700" fill={r.c}>{r.v}</text>
          </g>
        );
      })}
      <path d="M24 358 H696" stroke={EDGE} strokeWidth="2" />
      <text x="24" y="382" fontSize="15" fill={DIM}>Fault energy falls as you move downstream, away from the utility origin.</text>
      <FormulaPanel
        y={396}
        header="AT A 1,000 V RATING — AND THE ONE RULE"
        lines={[
          { t: 'CAT I withstands 4,000 V · CAT II 6,000 V · CAT III 8,000 V · CAT IV 12,000 V', c: DIM },
          { t: 'A higher-CAT meter may always work in a lower category — never the reverse.', b: true },
        ]}
      />
    </Svg>
  );
};
