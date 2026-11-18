import React from 'react';

/**
 * Chapter 1 original SVG diagrams — Lessons 10–13.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): see
 * chapter1DiagramsA.tsx header for the palette and rules. Every number
 * comes from the lesson's own text / worked example / mathematical model.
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

/* ---------------- Lesson 10 ---------------- */

export const SiLatticeDiagram: React.FC = () => {
  const pts: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pts.push([140 + c * 140, 96 + r * 104]);
  return (
    <Svg title="Silicon crystal lattice with a broken bond" h={612}>
      <Title>The silicon lattice — and a broken bond</Title>
      {pts.map(([x, y], i) => (
        <g key={`b${i}`}>
          {i % 3 < 2 && <path d={`M${x} ${y} H${x + 140}`} stroke={LINE} strokeWidth="5" />}
          {i < 6 && <path d={`M${x} ${y} V${y + 104}`} stroke={LINE} strokeWidth="5" />}
        </g>
      ))}
      {pts.map(([x, y], i) => (
        <g key={`e${i}`}>
          {i % 3 < 2 && i !== 4 && (
            <>
              <circle cx={x + 63} cy={y - 7} r="5.5" fill={INK} />
              <circle cx={x + 77} cy={y + 7} r="5.5" fill={INK} />
            </>
          )}
          {i < 6 && i !== 4 && (
            <>
              <circle cx={x - 7} cy={y + 45} r="5.5" fill={INK} />
              <circle cx={x + 7} cy={y + 59} r="5.5" fill={INK} />
            </>
          )}
        </g>
      ))}
      <circle cx="487" cy="200" r="13" fill="none" stroke={ROSE} strokeWidth="2.5" strokeDasharray="4 3" />
      <circle cx="540" cy="148" r="9" fill={ROSE} />
      <text x="540" y="153" textAnchor="middle" fontSize="14" fontWeight="700" fill={DARK}>−</text>
      <path d="M498 190 C 514 176, 524 164, 532 156" stroke={ROSE} strokeWidth="2.5" fill="none" strokeDasharray="4 3" />
      <text x="560" y="140" fontSize="17" fill={ROSE}>free electron</text>
      <text x="560" y="163" fontSize="16" fill={ROSE}>(can conduct)</text>
      <text x="560" y="206" fontSize="17" fill={COPPER}>hole — empty bond</text>
      <text x="560" y="229" fontSize="16" fill={COPPER}>left behind</text>
      {pts.map(([x, y], i) => (
        <g key={`a${i}`}>
          <circle cx={x} cy={y} r="25" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
          <text x={x} y={y + 7} textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>Si</text>
        </g>
      ))}
      <text x="280" y="368" textAnchor="middle" fontSize="16" fill={INK}>Each silicon atom shares electron pairs with 4 neighbours.</text>
      <text x="280" y="392" textAnchor="middle" fontSize="16" fill={DIM}>Heat or light snaps a bond: free electron + hole, born together.</text>
      <FormulaPanel
        y={412}
        header="SILICON AT 300 K — THE LESSON'S NUMBERS"
        lines={[
          { t: 'Bandgap E_g = 1.12 eV  ·  intrinsic carriers n_i = 1.50 × 10¹⁰ cm⁻³', b: true },
          { t: 'σ_i = q · n_i · (µ_n + µ_p) = 1.602×10⁻¹⁹ × 1.50×10¹⁰ × (1350 + 480)', c: DIM },
          { t: 'σ_i = 4.40 × 10⁻⁶ (Ω·cm)⁻¹  →  ρ_i = 227 kΩ·cm', c: DIM },
          { t: 'A 1.0 cm bar (A = 0.050 cm²): R = ρ · L / A = 4.55 MΩ', c: DIM },
        ]}
      />
      <text x="24" y="600" fontSize="15" fill={DIM}>2-D projection — the real silicon lattice is a 3-D diamond cubic.</text>
    </Svg>
  );
};

export const BandGenerationDiagram: React.FC = () => (
  <Svg title="Energy bands and electron-hole pair generation" h={576}>
    <Arrow id="ah-bg" color={COPPER} />
    <Title>The same event, as an energy diagram</Title>
    <rect x="56" y="82" width="470" height="62" rx="8" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="76" y="120" fontSize="17" fontWeight="700" fill={SKY}>CONDUCTION BAND — free electrons</text>
    <circle cx="482" cy="113" r="10" fill={ROSE} />
    <text x="482" y="118" textAnchor="middle" fontSize="14" fontWeight="700" fill={DARK}>−</text>
    <rect x="56" y="282" width="470" height="62" rx="8" fill={PANEL2} stroke={VIOLET} strokeWidth="2.5" />
    <text x="76" y="320" fontSize="17" fontWeight="700" fill={VIOLET}>VALENCE BAND — bound electrons</text>
    <circle cx="482" cy="313" r="10" fill="none" stroke={COPPER} strokeWidth="2.5" />
    <text x="482" y="319" textAnchor="middle" fontSize="13" fontWeight="700" fill={COPPER}>h</text>
    <path d="M290 274 V152" stroke={COPPER} strokeWidth="4" markerEnd="url(#ah-bg)" />
    <text x="312" y="196" fontSize="16" fill={COPPER}>energy input (heat / light)</text>
    <text x="312" y="220" fontSize="16" fill={COPPER}>must be at least E_g = 1.12 eV</text>
    <text x="556" y="196" fontSize="16" fill={DIM}>forbidden gap:</text>
    <text x="556" y="220" fontSize="16" fill={DIM}>no electron can</text>
    <text x="556" y="244" fontSize="16" fill={DIM}>rest here</text>
    <text x="360" y="386" textAnchor="middle" fontSize="16" fill={INK}>One jump creates a pair: a free electron above, a mobile hole below.</text>
    <text x="360" y="410" textAnchor="middle" fontSize="16" fill={DIM}>Room-temperature heat kT ≈ 25.9 meV at 300 K — far below E_g, so pairs are rare.</text>
    <FormulaPanel
      y={428}
      header="FORMULA — LAW OF MASS ACTION"
      lines={[
        { t: 'n · p = n_i²  —  electrons × holes always multiply to n_i squared', b: true },
        { t: 'Pure Si at 300 K: (1.5 × 10¹⁰)² = 2.25 × 10²⁰ cm⁻⁶', c: DIM },
        { t: 'Both carriers carry current — pair creation is the heart of every device.', c: DIM },
      ]}
    />
    <text x="24" y="564" fontSize="15" fill={DIM}>Band widths are schematic — drawn for clarity, not to scale.</text>
  </Svg>
);

/* ---------------- Lesson 11 ---------------- */

export const CarrierAvailabilityDiagram: React.FC = () => {
  const block = (x: number, title: string, color: string, free: number, note: string, note2: string, band: string) => (
    <g>
      <text x={x + 100} y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={color}>{title}</text>
      <rect x={x} y="102" width="200" height="188" rx="10" fill={PANEL} stroke={color} strokeWidth="2" />
      {Array.from({ length: free }).map((_, i) => (
        <circle key={i} cx={x + 25 + (i % 6) * 30} cy={126 + Math.floor(i / 6) * 32} r="6.5" fill={ROSE} />
      ))}
      {free < 30 &&
        Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <circle cx={x + 30 + (i % 4) * 48} cy={136 + Math.floor(i / 4) * 55} r="9" fill="none" stroke={DIM} strokeWidth="1.8" />
            <circle cx={x + 30 + (i % 4) * 48} cy={136 + Math.floor(i / 4) * 55} r="3.5" fill={DIM} />
          </g>
        ))}
      <text x={x + 100} y="320" textAnchor="middle" fontSize="16" fill={INK}>{note}</text>
      <text x={x + 100} y="342" textAnchor="middle" fontSize="15" fill={DIM}>{note2}</text>
      <text x={x + 100} y="366" textAnchor="middle" fontSize="15" fill={color}>{band}</text>
    </g>
  );
  return (
    <Svg title="Free carriers in metal, semiconductor and insulator" h={592}>
      <Title>Conductivity is a head-count</Title>
      {block(30, 'METAL', COPPER, 30, '∼10²⁸ free e⁻ per m³', 'always ready to flow', 'bands overlap · E_g = 0')}
      {block(260, 'SEMICONDUCTOR', SKY, 3, '∼10¹⁶ per m³ (pure Si)', 'few — but controllable', 'gap E_g ≈ 1.1 eV')}
      {block(490, 'INSULATOR', VIOLET, 0, 'almost none', 'all electrons locked in bonds', 'gap E_g > 5 eV')}
      <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>How many electrons are free to move? That is most of conductivity.</text>
      <text x="360" y="428" textAnchor="middle" fontSize="15" fill={DIM}>Dots = free electrons · rings = electrons bound inside atoms (counts illustrative).</text>
      <FormulaPanel
        y={444}
        header="SAME LESSON, OPPOSITE TEMPERATURE SIGNS (WORKED EXAMPLE)"
        lines={[
          { t: 'Metal: R(T) = R₀ · [1 + α(T − T₀)]  —  Pt RTD: 100.0 Ω, α = +0.00385 /°C', b: true },
          { t: '0 → 65 °C: R = 125.0 Ω (+25%) — hotter metal resists more', c: DIM },
          { t: 'NTC thermistor: 10,000 Ω at 25 °C → 1653 Ω at 65 °C (−83.5%)', c: DIM },
        ]}
      />
    </Svg>
  );
};

export const ResistivitySpectrumDiagram: React.FC = () => {
  const X = (logv: number) => 70 + ((logv + 8) / 24) * 580;
  return (
    <Svg title="Resistivity spectrum of materials" h={512}>
      <Title>One scale for every material</Title>
      <defs>
        <linearGradient id="rs-grad" x1="0" x2="1">
          <stop offset="0%" stopColor="#CE7F3A" />
          <stop offset="45%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <rect x="70" y="168" width="580" height="42" rx="10" fill="url(#rs-grad)" opacity="0.8" />
      {[-8, -4, 0, 4, 8, 12, 16].map((v) => (
        <g key={v}>
          <path d={`M${X(v)} 210 V224`} stroke={DIM} strokeWidth="2" />
          <text x={X(v)} y="248" textAnchor="middle" fontSize="15" fill={DIM}>10{v < 0 ? '⁻' : ''}{Math.abs(v) === 8 ? '⁸' : Math.abs(v) === 4 ? '⁴' : Math.abs(v) === 0 ? '⁰' : Math.abs(v) === 12 ? '¹²' : '¹⁶'}</text>
        </g>
      ))}
      <text x="360" y="278" textAnchor="middle" fontSize="16" fill={DIM}>resistivity ρ in Ω·m (log scale)</text>
      {[
        { v: -7.77, l: 'Copper 1.7×10⁻⁸', y: 108, c: COPPER },
        { v: 3.36, l: 'Pure silicon ∼2.3×10³', y: 108, c: SKY },
        { v: 12, l: 'Glass 10¹⁰–10¹⁴', y: 108, c: VIOLET },
      ].map((m, i) => (
        <g key={i}>
          <path d={`M${X(m.v)} 166 V${m.y + 22}`} stroke={m.c} strokeWidth="2.5" />
          <circle cx={X(m.v)} cy={168} r="6" fill={m.c} />
          <text x={X(m.v)} y={m.y} textAnchor="middle" fontSize="16" fill={m.c}>{m.l}</text>
        </g>
      ))}
      <text x={X(-6)} y="322" fontSize="17" fill={COPPER}>CONDUCTORS</text>
      <text x={X(1.2)} y="322" fontSize="17" fill={SKY}>SEMICONDUCTORS</text>
      <text x={X(10.3)} y="322" fontSize="17" fill={VIOLET}>INSULATORS</text>
      <rect x="24" y="352" width="672" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="44" y="384" fontSize="16" fill={INK}>How to read: each tick multiplies ρ by 10,000 — the bar spans 24 powers of ten.</text>
      <text x="360" y="440" textAnchor="middle" fontSize="16" fill={INK}>No other everyday property spans such an enormous range —</text>
      <text x="360" y="464" textAnchor="middle" fontSize="16" fill={INK}>and engineers exploit every part of it.</text>
      <text x="24" y="496" fontSize="15" fill={DIM}>Semiconductors sit in the middle — and doping can move their position.</text>
    </Svg>
  );
};

/* ---------------- Lesson 12 ---------------- */

export const BandgapSpectrumDiagram: React.FC = () => {
  const X = (ev: number) => 70 + (ev / 6) * 580;
  return (
    <Svg title="Bandgap spectrum of electronic materials" h={592}>
      <Title>Materials by bandgap</Title>
      <rect x={X(0)} y="186" width={X(0.5) - X(0)} height="46" fill={COPPER} opacity="0.55" />
      <rect x={X(0.5)} y="186" width={X(2.2) - X(0.5)} height="46" fill={SKY} opacity="0.45" />
      <rect x={X(2.2)} y="186" width={X(4.2) - X(2.2)} height="46" fill={GREEN} opacity="0.4" />
      <rect x={X(4.2)} y="186" width={X(6) - X(4.2)} height="46" fill={VIOLET} opacity="0.45" />
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <path d={`M${X(v)} 232 V246`} stroke={DIM} strokeWidth="2" />
          <text x={X(v)} y="270" textAnchor="middle" fontSize="15" fill={DIM}>{v} eV</text>
        </g>
      ))}
      {[
        { v: 0, l: 'Metals', l2: '0 (overlap)', y: 100 },
        { v: 0.66, l: 'Ge', l2: '0.66', y: 140 },
        { v: 1.12, l: 'Si', l2: '1.12', y: 100 },
        { v: 1.42, l: 'GaAs', l2: '1.42', y: 140 },
        { v: 3.26, l: 'SiC', l2: '3.26', y: 100 },
        { v: 3.4, l: 'GaN', l2: '3.40', y: 140 },
        { v: 5.5, l: 'Diamond', l2: '5.5', y: 100 },
      ].map((m, i) => (
        <g key={i}>
          <path d={`M${X(m.v)} 184 V${m.y + 26}`} stroke={INK} strokeWidth="2" />
          <circle cx={X(m.v)} cy={186} r="6" fill={INK} />
          <text x={X(m.v)} y={m.y} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{m.l}</text>
          <text x={X(m.v)} y={m.y + 20} textAnchor="middle" fontSize="15" fill={DIM}>{m.l2}</text>
        </g>
      ))}
      <text x={X(0.25)} y="306" textAnchor="middle" fontSize="15" fill={COPPER}>metals</text>
      <text x={X(1.35)} y="306" textAnchor="middle" fontSize="15" fill={SKY}>semiconductors</text>
      <text x={X(3.2)} y="306" textAnchor="middle" fontSize="15" fill={GREEN}>wide-bandgap</text>
      <text x={X(5.1)} y="306" textAnchor="middle" fontSize="15" fill={VIOLET}>insulators</text>
      <text x="360" y="348" textAnchor="middle" fontSize="16" fill={INK}>How to read: an electron needs at least E_g of energy to escape</text>
      <text x="360" y="372" textAnchor="middle" fontSize="16" fill={INK}>its bond and conduct. Silicon's 1.12 eV is the industry's sweet spot.</text>
      <FormulaPanel
        y={392}
        header="WHY WIDE GAPS WIN — THE LESSON'S MOSFET EXAMPLE (I = 15.0 A)"
        lines={[
          { t: 'P = I² · R_DS(on)  —  conduction loss in a switch', b: true },
          { t: 'Si MOSFET: 225 × 0.180 Ω = 40.5 W  ·  SiC: 225 × 0.022 Ω = 4.95 W', c: DIM },
          { t: 'SiC critical field 3.0 vs 0.30 MV/cm → drift layer 10× thinner → 87.8% less loss', c: DIM },
        ]}
      />
      <text x="24" y="580" fontSize="15" fill={DIM}>Wider gaps (SiC, GaN) survive voltages and heat that would destroy silicon.</text>
    </Svg>
  );
};

export const OctetBondingDiagram: React.FC = () => (
  <Svg title="Covalent bonding completes the octet" h={492}>
    <Title>Why four valence electrons bond the way they do</Title>
    {[[360, 210], [130, 92], [590, 92], [130, 328], [590, 328]].map(([x, y], i) => (
      <g key={i}>
        {i > 0 && <path d={`M360 210 L${x} ${y}`} stroke={LINE} strokeWidth="6" />}
      </g>
    ))}
    {[[245, 151], [475, 151], [245, 269], [475, 269]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x - 9} cy={y} r="6" fill={INK} />
        <circle cx={x + 9} cy={y} r="6" fill={INK} />
      </g>
    ))}
    {[[360, 210], [130, 92], [590, 92], [130, 328], [590, 328]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="30" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
        <text x={x} y={y + 8} textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>Si</text>
      </g>
    ))}
    <text x="360" y="146" textAnchor="middle" fontSize="16" fill={INK}>each bond = 2 shared electrons</text>
    <text x="360" y="298" textAnchor="middle" fontSize="16" fill={INK}>the centre atom “sees” 8 electrons</text>
    <text x="360" y="322" textAnchor="middle" fontSize="16" fill={DIM}>(4 of its own + 4 shared) → stable octet</text>
    <rect x="24" y="392" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="416" textAnchor="middle" fontSize="16" fill={COPPER}>Sharing — not giving or taking — is how silicon atoms bond.</text>
    <text x="360" y="440" textAnchor="middle" fontSize="16" fill={COPPER}>No free electrons remain at 0 K.</text>
    <text x="24" y="476" fontSize="15" fill={DIM}>Step: 4 valence electrons → 4 neighbours → 4 shared pairs → octet complete.</text>
  </Svg>
);

/* ---------------- Lesson 13 ---------------- */

export const ZoomChainDiagram: React.FC = () => (
  <Svg title="From system to atom: the zoom chain" h={576}>
    <Arrow id="ah-zc" color={INK} />
    <Title>Zooming from system to atom</Title>
    {[
      { t: 'SYSTEM', s: 'smartphone', c: COPPER },
      { t: 'BOARD', s: 'motherboard', c: COPPER },
      { t: 'CHIP', s: 'chip (IC)', c: SKY },
      { t: 'TRANSISTOR', s: 'transistors', c: SKY },
      { t: 'CRYSTAL', s: 'Si lattice', c: VIOLET },
      { t: 'ATOM', s: 'one atom', c: VIOLET },
    ].map((b, i) => (
      <g key={b.t}>
        <rect x={18 + i * 118} y="120" width="106" height="104" rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={71 + i * 118} y="166" textAnchor="middle" fontSize="15" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={71 + i * 118} y="192" textAnchor="middle" fontSize="14" fill={DIM}>{b.s}</text>
        {i < 5 && <path d={`M${128 + i * 118} 172 H${140 + i * 118}`} stroke={INK} strokeWidth="2.5" markerEnd="url(#ah-zc)" />}
      </g>
    ))}
    <text x="360" y="92" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>Every level is built from the one below it</text>
    <text x="360" y="262" textAnchor="middle" fontSize="16" fill={DIM}>Zoom in far enough on any gadget and you always arrive at the same place:</text>
    <text x="360" y="286" textAnchor="middle" fontSize="16" fill={INK}>atoms, charges and fields — the physics of this whole chapter.</text>
    <FormulaPanel
      y={312}
      header="ONE TRACE, EVERY LEVEL — THE MASTER EQUATION (LESSON EXAMPLE)"
      lines={[
        { t: 'I = n · q · A · v_d  =  σ · A · (V / L)  =  V / R', b: true },
        { t: 'Trace: L = 5.0 cm, A = 1.40 × 10⁻⁸ m², σ = 5.80 × 10⁷ S/m (IACS Cu), I = 25.0 mA', c: DIM },
        { t: 'J = 1.79 × 10⁶ A/m²  ·  E = 30.8 mV/m  ·  V_drop = 1.54 mV', c: DIM },
        { t: 'v_d = 0.131 mm/s — one electron needs 6.35 min; the signal needs 0.333 ns', c: DIM },
      ]}
    />
    <text x="24" y="564" fontSize="15" fill={COPPER}>Circuit laws (Chapter 3) are what this physics looks like from the top level.</text>
  </Svg>
);

export const TierFlowDiagram: React.FC = () => (
  <Svg title="One event traced through the tiers: switching on a torch" h={512}>
    <Arrow id="ah-tf" color={INK} />
    <Title>One tap of a torch button, traced through the tiers</Title>
    {[
      { tier: 'SYSTEM', text: 'You tap the torch icon — an output pin goes high', c: COPPER },
      { tier: 'CIRCUIT', text: 'Circuit law sizes the LED current: I = (V − V_LED) / R', c: COPPER },
      { tier: 'MATERIAL', text: "Electrons fall across the LED's bandgap", c: SKY },
      { tier: 'FIELD & DRIFT', text: "The battery's field pushes charges around the loop", c: VIOLET },
      { tier: 'ATOMS', text: 'Each falling electron releases one photon — light!', c: VIOLET },
    ].map((s, i) => (
      <g key={s.tier}>
        <rect x="48" y={66 + i * 72} width="624" height="56" rx="10" fill={PANEL} stroke={s.c} strokeWidth="2" />
        <text x="68" y={100 + i * 72} fontSize="15" fontWeight="700" fill={s.c}>{s.tier}</text>
        <text x="228" y={100 + i * 72} fontSize="15" fill={INK}>{s.text}</text>
        {i < 4 && <path d={`M360 ${124 + i * 72} V${134 + i * 72}`} stroke={INK} strokeWidth="2.5" markerEnd="url(#ah-tf)" />}
      </g>
    ))}
    <rect x="48" y="434" width="624" height="52" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="466" textAnchor="middle" fontSize="15" fill={INK}>The tiers are not separate subjects — one event, described at five depths.</text>
  </Svg>
);
