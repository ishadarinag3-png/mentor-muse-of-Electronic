import React from 'react';

/**
 * Chapter 1 original SVG diagrams — Lessons 6–9.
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
const ROSE = '#FB7185';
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

/* ---------------- Lesson 6 ---------------- */

export const PotentialHillDiagram: React.FC = () => (
  <Svg title="Electric potential as a hill" h={548}>
    <Arrow id="ah-ph" color={COPPER} />
    <Title>Potential energy is a hill</Title>
    <path d="M40 356 C 200 356, 260 346, 340 216 C 400 121, 470 96, 680 96" stroke={LINE} strokeWidth="4" fill="none" />
    <circle cx="105" cy="344" r="17" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="105" y="351" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+q</text>
    <text x="105" y="376" textAnchor="middle" fontSize="16" fill={DIM}>low potential energy U</text>
    <path d="M140 326 C 220 296, 300 246, 350 196" stroke={COPPER} strokeWidth="4" fill="none" markerEnd="url(#ah-ph)" />
    <text x="196" y="262" fontSize="17" fill={COPPER}>external work pushes</text>
    <text x="196" y="286" fontSize="17" fill={COPPER}>the charge “uphill”</text>
    <circle cx="520" cy="88" r="17" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="520" y="95" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+q</text>
    <text x="596" y="80" textAnchor="middle" fontSize="16" fill={INK}>high U</text>
    <path d="M430 330 V126" stroke={DIM} strokeWidth="2" strokeDasharray="6 5" />
    <text x="442" y="222" fontSize="16" fill={DIM}>height gained ↔ ΔV</text>
    <text x="360" y="402" textAnchor="middle" fontSize="16" fill={INK}>Release the charge and the field does that work back for you.</text>
    <FormulaPanel
      y={420}
      header="FORMULA — POTENTIAL ENERGY"
      lines={[
        { t: 'ΔU = q · ΔV  —  and in a uniform field:  ΔU = q · E · d', b: true },
        { t: 'Lesson model: q = 2.0 µC, E = 5000 V/m, d = 0.04 m', c: DIM },
        { t: 'ΔU = 2.0×10⁻⁶ × 5000 × 0.04 = 4.0 × 10⁻⁴ J  (0.40 mJ)', c: DIM },
      ]}
    />
  </Svg>
);

export const CapacitorChargingDiagram: React.FC = () => (
  <Svg title="Energy stored in a charging capacitor" h={576}>
    <Title>Charging a capacitor banks energy in the field</Title>
    {/* V–Q graph */}
    <path d="M110 348 H470" stroke={WIRE} strokeWidth="2.5" />
    <path d="M110 348 V78" stroke={WIRE} strokeWidth="2.5" />
    <text x="470" y="378" textAnchor="end" fontSize="17" fill={INK}>charge Q (C) →</text>
    <text x="76" y="86" fontSize="17" fill={INK}>V (V)</text>
    <path d="M110 348 L440 98 L440 348 Z" fill={COPPER} opacity="0.28" />
    <path d="M110 348 L440 98" stroke={SKY} strokeWidth="3.5" />
    <circle cx="440" cy="98" r="6" fill={SKY} />
    <text x="440" y="82" textAnchor="middle" fontSize="15" fill={SKY}>final point (Q, V)</text>
    <text x="252" y="272" fontSize="17" fontWeight="700" fill={COPPER}>triangle area</text>
    <text x="252" y="296" fontSize="17" fontWeight="700" fill={COPPER}>= stored energy U</text>
    <text x="124" y="112" fontSize="15" fill={DIM}>voltage rises as</text>
    <text x="124" y="134" fontSize="15" fill={DIM}>charge accumulates</text>
    <rect x="110" y="392" width="360" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="126" y="424" fontSize="15" fill={INK}>How to read: height = V, foot = Q — the triangle is U.</text>
    {/* plate stages */}
    <text x="572" y="92" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>On the plates</text>
    {[0, 1, 2].map((s) => (
      <g key={s}>
        <rect x={512 + s * 8} y={118 + s * 82} width="120" height="10" fill={ROSE} opacity="0.9" />
        <rect x={512 + s * 8} y={148 + s * 82} width="120" height="10" fill={SKY} opacity="0.9" />
        {Array.from({ length: 2 + s * 3 }).map((_, i) => (
          <text key={i} x={525 + i * 16} y={116 + s * 82} fontSize="14" fill={ROSE}>+</text>
        ))}
        {Array.from({ length: 2 + s * 3 }).map((_, i) => (
          <text key={i} x={525 + i * 16} y={174 + s * 82} fontSize="14" fill={SKY}>−</text>
        ))}
      </g>
    ))}
    <text x="572" y="392" textAnchor="middle" fontSize="15" fill={DIM}>more charge → stronger</text>
    <text x="572" y="414" textAnchor="middle" fontSize="15" fill={DIM}>field → more energy</text>
    <FormulaPanel
      y={456}
      header="FORMULA — CAPACITOR ENERGY (THE ½ IS THE TRIANGLE)"
      lines={[
        { t: 'U = ½ · Q · V = ½ · C · V²', b: true },
        { t: 'AED example: U = ½ × 32.0×10⁻⁶ × (2500)² = 100.0 J  (C = 32.0 µF, V = 2500 V)', c: DIM },
        { t: 'Pulse power: P = U / t = 100.0 J / 4.0 ms = 25.0 kW into 50.0 Ω', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 7 ---------------- */

const DividerCircuit: React.FC<{ x: number; meter?: boolean }> = ({ x }) => (
  <g>
    <rect x={x - 58} y="76" width="116" height="34" rx="8" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
    <text x={x} y="99" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>24 V supply</text>
    <path d={`M${x} 110 V132`} stroke={WIRE} strokeWidth="3" />
    <circle cx={x} cy={140} r="6" fill={SKY} />
    <path d={`M${x} 146 V166`} stroke={WIRE} strokeWidth="3" />
    <path d={`M${x} 166 l-14 12 l28 12 l-28 12 l28 12 l-28 12 l14 12`} stroke={WIRE} strokeWidth="3" fill="none" />
    <path d={`M${x} 238 V258`} stroke={WIRE} strokeWidth="3" />
    <circle cx={x} cy={266} r="6" fill={SKY} />
    <path d={`M${x} 272 V292`} stroke={WIRE} strokeWidth="3" />
    <path d={`M${x} 292 l-14 12 l28 12 l-28 12 l28 12 l-28 12 l14 10`} stroke={WIRE} strokeWidth="3" fill="none" />
    <path d={`M${x} 354 V368`} stroke={WIRE} strokeWidth="3" />
    <Ground x={x} y={368} />
  </g>
);

export const VoltageStaircaseDiagram: React.FC = () => (
  <Svg title="Node voltages in a divider, as a staircase" h={592}>
    <Arrow id="ah-vs" color={ROSE} />
    <Title>Node voltages — circuit and staircase</Title>
    <DividerCircuit x={170} />
    <text x="170" y="140" textAnchor="middle" fontSize="16" fill={SKY} dx="-86">Node A · TP1</text>
    <text x="262" y="146" fontSize="17" fontWeight="700" fill={SKY}>+24.0 V</text>
    <text x="196" y="200" fontSize="16" fill={INK}>R1 · 16 kΩ</text>
    <text x="196" y="224" fontSize="15" fill={ROSE}>+ −  drops 16.0 V</text>
    <text x="262" y="272" fontSize="17" fontWeight="700" fill={SKY}>+8.0 V</text>
    <text x="76" y="272" fontSize="16" fill={SKY}>Node B · TP2</text>
    <text x="196" y="326" fontSize="16" fill={INK}>R2 · 8 kΩ</text>
    <text x="196" y="350" fontSize="15" fill={ROSE}>+ −  drops 8.0 V</text>
    <text x="196" y="392" fontSize="16" fill={DIM}>GND · 0.0 V</text>
    <path d="M150 176 V226" stroke={COPPER} strokeWidth="3" markerEnd="url(#ah-vs)" />
    <text x="104" y="206" fontSize="15" fill={COPPER}>I ↓</text>
    {/* staircase right */}
    <text x="530" y="86" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>The same voltages as steps</text>
    <path d="M400 140 H530 V248 H660" stroke={COPPER} strokeWidth="4" fill="none" />
    <text x="465" y="126" textAnchor="middle" fontSize="17" fill={COPPER}>24 V</text>
    <text x="595" y="234" textAnchor="middle" fontSize="17" fill={COPPER}>8 V</text>
    <path d="M660 248 V340" stroke={COPPER} strokeWidth="4" />
    <text x="595" y="368" textAnchor="middle" fontSize="16" fill={DIM}>0 V (ground)</text>
    <path d="M542 150 V238" stroke={ROSE} strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#ah-vs)" />
    <text x="552" y="200" fontSize="15" fill={ROSE}>−16 V across R1</text>
    <path d="M672 258 V330" stroke={ROSE} strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#ah-vs)" />
    <text x="560" y="300" fontSize="15" fill={ROSE}>−8 V across R2</text>
    <text x="530" y="404" textAnchor="middle" fontSize="15" fill={DIM}>A node's voltage = its height above ground.</text>
    <FormulaPanel
      y={440}
      header="FORMULA — VOLTAGE IS WORK PER CHARGE"
      lines={[
        { t: 'V = W / q  —  1 volt = 1 joule per coulomb (1 V = 1 J/C)', b: true },
        { t: 'Lesson model: W = 24.0 J, q = 2.0 C → V = 24.0 / 2.0 = 12.0 V', c: DIM },
        { t: 'Divider check: V_AB = 24.0 − 8.0 = +16.0 V across R1 · 16.0 + 8.0 = 24.0 ✓', c: DIM },
      ]}
    />
    <text x="24" y="580" fontSize="15" fill={DIM}>Voltage is always a DIFFERENCE between two points — never one point alone.</text>
  </Svg>
);

export const VoltmeterDiagram: React.FC = () => (
  <Svg title="Measuring voltage with a voltmeter" h={548}>
    <Title>How a voltmeter takes its reading</Title>
    <DividerCircuit x={150} />
    <text x="242" y="146" fontSize="16" fontWeight="700" fill={SKY}>A · +24.0 V</text>
    <text x="242" y="272" fontSize="16" fontWeight="700" fill={SKY}>B · +8.0 V</text>
    <text x="176" y="200" fontSize="15" fill={DIM}>R1 · 16 kΩ</text>
    <text x="176" y="326" fontSize="15" fill={DIM}>R2 · 8 kΩ</text>
    <text x="176" y="392" fontSize="15" fill={DIM}>GND · 0.0 V</text>
    {/* meter leads */}
    <path d="M156 140 H420 V168" stroke={ROSE} strokeWidth="3.5" fill="none" />
    <path d="M156 266 H420 V262" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <circle cx="520" cy="215" r="52" fill={PANEL2} stroke={SKY} strokeWidth="3" />
    <text x="520" y="208" textAnchor="middle" fontSize="28" fontWeight="700" fill={SKY}>V</text>
    <text x="520" y="238" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>+16.0 V</text>
    <path d="M468 190 H452" stroke={ROSE} strokeWidth="3.5" />
    <path d="M468 244 H452" stroke={WIRE} strokeWidth="3.5" />
    <text x="592" y="180" fontSize="16" fill={ROSE}>red probe → A</text>
    <text x="592" y="204" fontSize="15" fill={DIM}>(higher point)</text>
    <text x="592" y="248" fontSize="16" fill={INK}>black probe → B</text>
    <text x="592" y="272" fontSize="15" fill={DIM}>(lower point)</text>
    <text x="330" y="440" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>A voltmeter connects ACROSS the component — in parallel.</text>
    <FormulaPanel
      y={456}
      header="READING = DIFFERENCE BETWEEN THE PROBES"
      lines={[
        { t: 'V_AB = V_A − V_B = 24.0 − 8.0 = +16.0 V across R1', b: true },
        { t: 'Swap the probes → −16.0 V. Same step — opposite viewpoint.', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 8 ---------------- */

export const DrudeLatticeDiagram: React.FC = () => (
  <Svg title="Inside copper: ion lattice and free electrons" h={576}>
    <Arrow id="ah-dl" color={ROSE} />
    <Title>Inside copper — the Drude picture</Title>
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3, 4, 5].map((c) => (
        <g key={`${r}-${c}`}>
          <circle cx={80 + c * 105} cy={92 + r * 74} r="23" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
          <text x={80 + c * 105} y={99 + r * 74} textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>Cu⁺</text>
        </g>
      ))
    )}
    <path d="M120 330 L200 262 L285 308 L370 246 L455 298 L540 250" stroke={ROSE} strokeWidth="3" fill="none" markerEnd="url(#ah-dl)" />
    {[[200, 262], [370, 246], [540, 250]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="10" fill={ROSE} />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={DARK}>−</text>
      </g>
    ))}
    {[[285, 308], [455, 298]].map(([x, y], i) => (
      <path key={i} d={`M${x - 10} ${y - 10} l20 20 M${x + 10} ${y - 10} l-20 20`} stroke={COPPER} strokeWidth="3" />
    ))}
    <text x="24" y="392" fontSize="16" fill={INK}>Cu⁺ ions form a fixed lattice — they only vibrate in place.</text>
    <text x="24" y="416" fontSize="16" fill={INK}>Free electrons wander at v_th ≈ 10⁵ m/s; each collision ( ✕ ) → heat: P = I²R.</text>
    <FormulaPanel
      y={432}
      header="FORMULA — DRIFT VELOCITY"
      lines={[
        { t: 'v_d = I / (n · q · A)  —  current shared among n free electrons', b: true },
        { t: 'Lesson model: I = 5.0 A, n = 8.5 × 10²⁸ m⁻³, q = e, A = 1.0 mm²', c: DIM },
        { t: 'v_d = 3.67 × 10⁻⁴ m/s (0.367 mm/s) — tiny, yet it IS the current', c: DIM },
      ]}
    />
    <text x="24" y="564" fontSize="15" fill={DIM}>Classical Drude picture — a simplified model of real quantum conduction.</text>
  </Svg>
);

export const DriftCollisionsDiagram: React.FC = () => (
  <Svg title="Random motion versus drift" h={548}>
    <Arrow id="ah-dc" color={ROSE} />
    <Title>From random walk to drift</Title>
    <text x="24" y="92" fontSize="19" fontWeight="700" fill={INK}>No field: random walk</text>
    <rect x="24" y="106" width="300" height="216" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <path d="M56 140 L116 178 L86 226 L156 254 L116 300 L186 296" stroke={DIM} strokeWidth="2.5" fill="none" />
    <circle cx="56" cy="140" r="8" fill={ROSE} />
    <circle cx="186" cy="296" r="8" fill={ROSE} />
    <text x="36" y="352" fontSize="15" fill={DIM}>fast thermal zigzag (v_th ≈ 10⁵ m/s),</text>
    <text x="36" y="374" fontSize="15" fill={DIM}>ends near where it started</text>
    <text x="396" y="92" fontSize="19" fontWeight="700" fill={INK}>Field applied: zigzag + drift</text>
    <rect x="396" y="106" width="300" height="216" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <path d="M412 140 L462 172 L438 214 L500 236 L470 278 L548 296" stroke={ROSE} strokeWidth="2.5" fill="none" />
    <path d="M412 306 H640" stroke={ROSE} strokeWidth="3.5" markerEnd="url(#ah-dc)" />
    <text x="408" y="352" fontSize="15" fill={DIM}>same collisions — but every segment</text>
    <text x="408" y="374" fontSize="15" fill={DIM}>leans one way: net drift v_d ≈ 10⁻⁴ m/s</text>
    <text x="360" y="410" textAnchor="middle" fontSize="16" fill={INK}>Conventional current I is drawn opposite to electron drift.</text>
    <FormulaPanel
      y={424}
      header="FORMULA — WHY A HOT TRACE RESISTS MORE (LESSON EXAMPLE)"
      lines={[
        { t: 'R = ρ · L / A   ·   ρ(Cu) = 1.68 × 10⁻⁸ Ω·m, L = 0.150 m, A = 1.75 × 10⁻⁸ m²', b: true },
        { t: 'R = 144.0 mΩ at 20 °C → 172.3 mΩ at 70 °C — more collisions, more resistance', c: DIM },
        { t: 'At 1.80 A the hot trace drops V = I · R = 0.310 V (310.1 mV)', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 9 ---------------- */

export const PolarizationDiagram: React.FC = () => (
  <Svg title="Polarization of a dielectric" h={576}>
    <Arrow id="ah-pz" color={SKY} />
    <Arrow id="ah-pz2" color={ROSE} />
    <Title>What an insulator does in a field: polarize</Title>
    <text x="24" y="92" fontSize="19" fontWeight="700" fill={INK}>No field: atoms are symmetric</text>
    {[110, 250, 390, 530].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy="142" r="30" fill={PANEL} stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={x} cy="142" r="11" fill={COPPER} />
        <text x={x} y={148} textAnchor="middle" fontSize="15" fontWeight="700" fill={DARK}>+</text>
      </g>
    ))}
    <text x="586" y="136" fontSize="15" fill={DIM}>cloud centred</text>
    <text x="586" y="158" fontSize="15" fill={DIM}>on nucleus</text>
    <text x="24" y="224" fontSize="19" fontWeight="700" fill={INK}>Field applied: clouds shift, dipoles align</text>
    <path d="M24 262 H104" stroke={SKY} strokeWidth="3.5" markerEnd="url(#ah-pz)" />
    <text x="24" y="250" fontSize="16" fill={SKY}>applied E →</text>
    {[180, 320, 460, 600].map((x, i) => (
      <g key={i}>
        <ellipse cx={x - 8} cy="316" rx="38" ry="27" fill={PANEL} stroke={SKY} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={x + 8} cy="316" r="11" fill={COPPER} />
        <text x={x + 8} y={322} textAnchor="middle" fontSize="15" fontWeight="700" fill={DARK}>+</text>
        <text x={x - 28} y={323} fontSize="16" fill={SKY}>−</text>
        <text x={x + 24} y={323} fontSize="16" fill={ROSE}>+</text>
      </g>
    ))}
    <path d="M640 366 H180" stroke={ROSE} strokeWidth="3" markerEnd="url(#ah-pz2)" />
    <text x="640" y="390" textAnchor="end" fontSize="16" fill={ROSE}>aligned dipoles build an internal field opposing E</text>
    <text x="360" y="424" textAnchor="middle" fontSize="16" fill={INK}>Bound electrons never leave their atoms — the cloud only stretches.</text>
    <FormulaPanel
      y={440}
      header="FORMULA — THE DIELECTRIC MULTIPLIES CAPACITANCE"
      lines={[
        { t: 'C = ε_r · ε₀ · A / d  —  vacuum capacitance × the material\u2019s ε_r', b: true },
        { t: 'FR-4 model: ε_r = 4.4, A = 100 cm², d = 0.16 mm → C = 2.44 nF', c: DIM },
        { t: 'That opposing internal field is exactly what a capacitor exploits.', c: DIM },
      ]}
    />
  </Svg>
);

export const BreakdownDiagram: React.FC = () => (
  <Svg title="Dielectric breakdown in three stages" h={576}>
    <Title>When insulation fails: breakdown</Title>
    {[
      { n: '1', t: 'Normal field', c: SKY },
      { n: '2', t: 'Very strong field', c: COPPER },
      { n: '3', t: 'Avalanche', c: ROSE },
    ].map((p, i) => (
      <g key={p.n}>
        <circle cx={70 + i * 245} cy="84" r="17" fill={p.c} />
        <text x={70 + i * 245} y={91} textAnchor="middle" fontSize="19" fontWeight="700" fill={DARK}>{p.n}</text>
        <text x={70 + i * 245} y={128} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>{p.t}</text>
        <rect x={16 + i * 240} y="146" width="208" height="150" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      </g>
    ))}
    {[64, 120, 176].map((x) => (
      <g key={x}>
        <circle cx={x} cy="221" r="16" fill="none" stroke={DIM} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={x} cy="221" r="6" fill={COPPER} />
      </g>
    ))}
    <text x="120" y="326" textAnchor="middle" fontSize="15" fill={DIM}>electrons stay bound;</text>
    <text x="120" y="348" textAnchor="middle" fontSize="15" fill={DIM}>no current flows</text>
    <circle cx="330" cy="196" r="6" fill={COPPER} />
    <circle cx="395" cy="246" r="6" fill={COPPER} />
    <circle cx="360" cy="221" r="8" fill={ROSE} />
    <text x="360" y="226" textAnchor="middle" fontSize="13" fontWeight="700" fill={DARK}>−</text>
    <text x="365" y="326" textAnchor="middle" fontSize="15" fill={DIM}>the field tears an electron</text>
    <text x="365" y="348" textAnchor="middle" fontSize="15" fill={DIM}>free — ionisation begins</text>
    <path d="M548 162 L592 208 L566 232 L612 282" stroke={COPPER} strokeWidth="4" fill="none" />
    <circle cx="522" cy="182" r="6" fill={ROSE} />
    <circle cx="596" cy="258" r="6" fill={ROSE} />
    <circle cx="540" cy="272" r="6" fill={ROSE} />
    <text x="610" y="326" textAnchor="middle" fontSize="15" fill={DIM}>freed electrons knock out</text>
    <text x="610" y="348" textAnchor="middle" fontSize="15" fill={DIM}>more — a spark conducts</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={INK}>Air breaks down at ≈ 3 kV/mm · FR-4 at 20.0 kV/mm (lesson values).</text>
    <text x="360" y="416" textAnchor="middle" fontSize="16" fill={DIM}>Exceed the strength and the insulator becomes a conductor — often destructively.</text>
    <FormulaPanel
      y={432}
      header="FORMULA — BREAKDOWN VOLTAGE"
      lines={[
        { t: 'V_breakdown = E_breakdown · d  —  strength × thickness', b: true },
        { t: 'FR-4 prepreg: 20.0 kV/mm × 0.150 mm = 3.00 kV  (C = 2.03 nF across 80.0 cm²)', c: DIM },
        { t: 'The rail runs at 12.0 V → safety margin = 3000 / 12.0 = 250×', c: DIM },
      ]}
    />
  </Svg>
);
