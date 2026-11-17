import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 13–16.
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

/* ---------------- Lesson 13: Resistivity ---------------- */

export const UnitCubeDiagram: React.FC = () => (
  <Svg title="Resistivity defined with a one-metre cube" h={580}>
    <Arrow id="a2-l13d" color={ROSE} />
    <Title>Resistivity — the one-metre cube definition</Title>
    <rect x="230" y="140" width="180" height="180" fill={PANEL} stroke={SKY} strokeWidth="3" />
    <path d="M410 140 L470 90 L650 90 L590 140" fill={PANEL} stroke={LINE} strokeWidth="2" opacity="0.7" />
    <path d="M590 140 L650 90 L650 270 L590 320" fill={PANEL} stroke={LINE} strokeWidth="2" opacity="0.5" />
    <line x1="410" y1="320" x2="470" y2="270" stroke={LINE} strokeWidth="2" />
    <line x1="470" y1="90" x2="470" y2="270" stroke={LINE} strokeWidth="2" />
    <rect x="205" y="140" width="25" height="180" fill={COPPER} />
    <rect x="410" y="140" width="25" height="180" fill={COPPER} />
    <text x="320" y="238" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>1 m cube</text>
    <text x="320" y="118" textAnchor="middle" fontSize="16" fill={DIM}>face area A = 1 m² · length L = 1 m</text>
    <path d="M110 230 H200" stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l13d)" />
    <text x="100" y="210" fontSize="16" fill={ROSE}>current in</text>
    <path d="M440 230 H540" stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l13d)" />
    <text x="470" y="210" fontSize="16" fill={ROSE}>current out</text>
    <text x="360" y="356" textAnchor="middle" fontSize="17" fill={INK}>Measure R face-to-face: with L = 1 m and A = 1 m², R is numerically ρ.</text>
    <text x="360" y="382" textAnchor="middle" fontSize="16" fill={DIM}>Copper cube reads ≈ 17 nΩ (caption) — real measurements use long, thin samples.</text>
    <FormulaPanel
      y={400}
      header="FORMULA — RESISTIVITY FROM A MEASUREMENT"
      lines={[
        { t: 'ρ = R · A / L   ·   σ = 1 / ρ', b: true },
        { t: 'Model: R = 0.55 Ω, A = 1 mm², L = 0.50 m → ρ = 1.10 × 10⁻⁶ Ω·m (nichrome)', c: DIM },
        { t: 'Model: doped silicon σ = 216.3 S/m → ρ = 0.00462 Ω·m', c: DIM },
      ]}
    />
    <text x="24" y="540" fontSize="15" fill={DIM}>Worked example: a nichrome heater element needs L = 4.27 m of wire (lesson calculation).</text>
  </Svg>
);

export const MaterialRankingDiagram: React.FC = () => (
  <Svg title="Same wire, five materials: only resistivity differs" h={520}>
    <Title>Same wire, five materials — only ρ differs</Title>
    {[
      { y: 84, name: 'Silver', r: '0.016 Ω', w: 30, c: DIM },
      { y: 139, name: 'Copper', r: '0.017 Ω', w: 34, c: COPPER },
      { y: 194, name: 'Aluminium', r: '0.028 Ω', w: 55, c: SKY },
      { y: 249, name: 'Nichrome', r: '1.1 Ω', w: 190, c: ROSE },
      { y: 304, name: 'Carbon', r: '35 Ω', w: 330, c: VIOLET },
    ].map((m, i) => (
      <g key={i}>
        <text x="40" y={m.y + 22} fontSize="18" fill={INK}>{m.name}</text>
        <rect x="190" y={m.y} width={m.w} height="30" fill={m.c} opacity="0.85" />
        <text x={200 + m.w} y={m.y + 22} fontSize="18" fontWeight="700" fill={m.c}>{m.r}</text>
      </g>
    ))}
    <text x="360" y="386" textAnchor="middle" fontSize="17" fill={INK}>Identical wires (1 m long, 1 mm²) — geometry equal, so the spread is pure ρ.</text>
    <text x="360" y="414" textAnchor="middle" fontSize="15" fill={DIM}>How to read: bar lengths are compressed, not to scale; the printed values are exact (caption).</text>
    <text x="360" y="442" textAnchor="middle" fontSize="15" fill={DIM}>Spectrum context (lesson schematic): ρ spans 10⁻⁸ Ω·m (metals) to 10¹⁶–10¹⁸ Ω·m (insulators).</text>
    <text x="24" y="486" fontSize="15" fill={COPPER}>Nichrome’s high ρ is exactly why it makes heating elements.</text>
  </Svg>
);

/* ---------------- Lesson 14: Conductance ---------------- */

export const ParallelConductanceDiagram: React.FC = () => (
  <Svg title="Parallel conductances simply add" h={600}>
    <Arrow id="a2-l14d" color={SKY} />
    <Title>Parallel conductances add — the lesson’s 12 V network</Title>
    <path d="M120 110 H620" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 330 H620" stroke={WIRE} strokeWidth="3.5" />
    <text x="120" y="88" fontSize="16" fontWeight="700" fill={COPPER}>+12.0 V rail · IN terminal</text>
    <text x="120" y="362" fontSize="16" fill={DIM}>ground rail · 0 V · OUT terminal</text>
    <Ground x={370} y={330} />
    {[
      { x: 220, g: 'G1 = 10 mS', r: 'R1 = 100 Ω', i: 'I1 = 120 mA' },
      { x: 370, g: 'G2 = 5 mS', r: 'R2 = 200 Ω', i: 'I2 = 60 mA' },
      { x: 520, g: 'G3 = 2 mS', r: 'R3 = 500 Ω', i: 'I3 = 24 mA' },
    ].map((b, i) => (
      <g key={i}>
        <path d={`M${b.x} 110 V150`} stroke={WIRE} strokeWidth="3" />
        <circle cx={b.x} cy="110" r="5.5" fill={INK} />
        <path d={`M${b.x} 150 l-12 11 l24 13 l-24 13 l24 13 l-12 11 V330`} stroke={COPPER} strokeWidth="3" fill="none" />
        <circle cx={b.x} cy="330" r="5.5" fill={INK} />
        <text x={b.x} y="140" textAnchor="middle" fontSize="15" fill={DIM}>+ −</text>
        <text x={b.x + 18} y="196" fontSize="16" fontWeight="700" fill={GREEN}>{b.g}</text>
        <text x={b.x + 18} y="220" fontSize="15" fill={INK}>{b.r}</text>
        <text x={b.x + 18} y="244" fontSize="15" fill={SKY}>{b.i}</text>
      </g>
    ))}
    <path d="M56 220 H112" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l14d)" />
    <text x="52" y="200" fontSize="15" fill={SKY}>I_total in</text>
    <text x="52" y="262" fontSize="15" fill={INK}>204 mA</text>
    <FormulaPanel
      y={400}
      header="FORMULA — CONDUCTANCE (DERIVATION-PANEL STYLE)"
      lines={[
        { t: 'G = 1 / R   ·   G_total = G1 + G2 + G3 (parallel conductances simply add)', b: true },
        { t: 'Here: G_total = 10 + 5 + 2 = 17.0 mS → R_total = 58.82 Ω (worked example)', c: DIM },
        { t: 'Model: R = 50.0 Ω → G = 0.020 S (20.0 mS) · Key idea: add G, never average R.', c: DIM },
      ]}
    />
    <text x="24" y="556" fontSize="15" fill={DIM}>Caption cross-check: 2 Ω, 4 Ω, 4 Ω → 0.50 + 0.25 + 0.25 = 1.00 S → R_eq = 1 Ω.</text>
  </Svg>
);

export const CurrentDividerFlowDiagram: React.FC = () => (
  <Svg title="Current divides in proportion to conductance" h={540}>
    <Arrow id="a2-l14p" color={SKY} />
    <Title>Current divider — flow follows conductance share</Title>
    <path d="M40 210 H200" stroke={SKY} strokeWidth="8" markerEnd="url(#a2-l14p)" />
    <text x="48" y="180" fontSize="19" fontWeight="700" fill={SKY}>10 A arrives</text>
    <circle cx="222" cy="210" r="10" fill={INK} />
    <text x="222" y="248" textAnchor="middle" fontSize="15" fill={DIM}>junction · node dot</text>
    <path d="M232 196 C 320 196, 330 120, 430 120" stroke={GREEN} strokeWidth="16" fill="none" opacity="0.8" />
    <path d="M430 120 H610" stroke={GREEN} strokeWidth="16" fill="none" markerEnd="url(#a2-l14p)" opacity="0.8" />
    <rect x="420" y="56" width="276" height="44" rx="8" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="558" y="84" textAnchor="middle" fontSize="17" fill={INK}>Branch 1 · G = 3 S → 7.5 A</text>
    <path d="M232 226 C 320 226, 330 300, 430 300" stroke={COPPER} strokeWidth="6" fill="none" opacity="0.9" />
    <path d="M430 300 H610" stroke={COPPER} strokeWidth="6" fill="none" markerEnd="url(#a2-l14p)" opacity="0.9" />
    <rect x="420" y="320" width="276" height="44" rx="8" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="558" y="348" textAnchor="middle" fontSize="17" fill={INK}>Branch 2 · G = 1 S → 2.5 A</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={DIM}>Flow width follows conductance share: 3/(3+1) of 10 A = 7.5 A (caption example).</text>
    <FormulaPanel
      y={424}
      header="FORMULA — CONDUCTANCE CURRENT DIVIDER"
      lines={[
        { t: 'I_k = I_total · G_k / G_total', b: true },
        { t: 'Model: I1 = 6.0 A × 30 mS / 60 mS = 3.0 A', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 15: Temperature and resistance ---------------- */

export const RtCurvesDiagram: React.FC = () => (
  <Svg title="Resistance versus temperature: three families" h={664}>
    <Title>R–T curves — three families, lesson points marked</Title>
    <path d="M110 400 H680" stroke={WIRE} strokeWidth="2.5" />
    <path d="M110 400 V84" stroke={WIRE} strokeWidth="2.5" />
    <text x="680" y="452" textAnchor="end" fontSize="17" fill={INK}>temperature T (°C) →</text>
    <text x="84" y="94" fontSize="17" fill={INK}>R (Ω)</text>
    {[-50, 0, 25, 100, 200].map((t, i) => (
      <g key={t}>
        <path d={`M${150 + i * 125} 400 V408`} stroke={DIM} strokeWidth="2" />
        <text x={150 + i * 125} y="428" textAnchor="middle" fontSize="14" fill={DIM}>{t}</text>
      </g>
    ))}
    <text x="110" y="452" fontSize="14" fill={DIM}>axis range from the lesson schematic (−50 °C to +200 °C)</text>
    {/* metal linear */}
    <path d="M120 350 L650 170" stroke={SKY} strokeWidth="4" fill="none" />
    <circle cx="245" cy="305" r="6" fill={SKY} />
    <text x="255" y="292" fontSize="15" fill={SKY}>Cu coil 100 Ω @ 20 °C</text>
    <circle cx="395" cy="238" r="6" fill={SKY} />
    <text x="405" y="226" fontSize="15" fill={SKY}>→ 123.58 Ω @ 80 °C (model)</text>
    <text x="424" y="150" fontSize="17" fontWeight="700" fill={SKY}>METAL / Pt100: linear rise</text>
    <text x="424" y="174" fontSize="15" fill={DIM}>Pt100: 100 Ω @ 0 °C → 138.5 Ω @ 100 °C</text>
    {/* NTC decay */}
    <path d="M120 110 C 230 115, 310 230, 430 330 C 510 392, 590 388, 650 382" stroke={ROSE} strokeWidth="4" fill="none" />
    <text x="130" y="100" fontSize="17" fontWeight="700" fill={ROSE}>NTC thermistor: falls steeply</text>
    <circle cx="275" cy="205" r="6" fill={ROSE} />
    <text x="285" y="196" fontSize="15" fill={ROSE}>10.0 kΩ @ 25 °C → 3.59 kΩ @ 50 °C (model)</text>
    {/* PTC switch */}
    <path d="M120 378 L440 372 L490 356 L530 190" stroke={COPPER} strokeWidth="4" fill="none" />
    <text x="300" y="360" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>PTC: flat… then trips upward</text>
    <rect x="24" y="470" width="672" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="502" fontSize="16" fill={INK}>How to read: follow a curve rightwards — up means PTC behaviour, down means NTC.</text>
    <FormulaPanel
      y={534}
      header="FORMULA — TEMPERATURE MODELS BEHIND THE CURVES"
      lines={[
        { t: 'Metal: R(T) = R₀ · [1 + α·(T − T₀)] · NTC: R(T) = R₀ · e^{β(1/T − 1/T₀)}', b: true },
        { t: 'Worked example warning: hot winding reaches 120.1 °C; losses rise 1.46 → 2.03 kW', c: DIM },
      ]}
    />
    <text x="24" y="652" fontSize="14" fill={DIM}>Curves are schematic; every marked point is a lesson value. NTC shares this axis illustratively.</text>
  </Svg>
);

export const RtdChainDiagram: React.FC = () => (
  <Svg title="From temperature to readout: the RTD chain" h={540}>
    <Arrow id="a2-l15p" color={SKY} />
    <Title>RTD chain — temperature to readout, link by link</Title>
    {[
      { x: 24, w: 150, t: 'HEAT', d: 'the process', d2: 'reaches 85 °C', c: ROSE },
      { x: 198, w: 158, t: 'Pt100 SENSOR', d: 'resistance is', d2: '132.7 Ω', c: SKY },
      { x: 380, w: 150, t: 'BRIDGE + ADC', d: 'converts Ω to', d2: 'a digital count', c: COPPER },
      { x: 554, w: 142, t: 'DISPLAY', d: 'shows', d2: '85.0 °C', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="110" width={b.w} height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={b.x + b.w / 2} y="148" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="180" textAnchor="middle" fontSize="15" fill={DIM}>{b.d}</text>
        <text x={b.x + b.w / 2} y="204" textAnchor="middle" fontSize="16" fill={INK}>{b.d2}</text>
        {i < 3 && <path d={`M${b.x + b.w + 5} 170 H${b.x + b.w + 22}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l15p)" />}
      </g>
    ))}
    <text x="360" y="272" textAnchor="middle" fontSize="16" fill={DIM}>Platinum link: 100 Ω at 0 °C, +0.385 Ω per °C (caption) — linear and repeatable.</text>
    <text x="360" y="298" textAnchor="middle" fontSize="16" fill={DIM}>The sensor’s third wire cancels lead resistance (caption) — Lesson 16 generalises the trick.</text>
    <text x="360" y="330" textAnchor="middle" fontSize="16" fill={INK}>Break any link (a corroded connector adds Ω) and the temperature reading lies.</text>
    <FormulaPanel
      y={352}
      header="FORMULA — CHECK THE SENSOR LINK YOURSELF"
      lines={[
        { t: 'R(T) = R₀ · [1 + α·ΔT] — copper model: 100 × [1 + 0.00393 × 60] = 123.58 Ω at 80 °C', b: true },
        { t: 'Pt100 at 85 °C: 100 + 85 × 0.385 = 132.7 Ω — the chain value above', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 16: Resistance as a measurable quantity ---------------- */

export const KelvinDiagram: React.FC = () => (
  <Svg title="Two-wire versus four-wire Kelvin measurement" h={600}>
    <Title>Kelvin measurement — leads in, or leads out?</Title>
    <rect x="24" y="76" width="324" height="252" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="186" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>TWO-WIRE — leads included</text>
    <text x="186" y="152" textAnchor="middle" fontSize="16" fill={INK}>DUT 0.050 Ω + leads 2 × 0.15 Ω</text>
    <text x="186" y="178" textAnchor="middle" fontSize="16" fill={INK}>+ contacts 2 × 0.05 Ω, all in series</text>
    <text x="186" y="226" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROSE}>reads 0.450 Ω — 800% error</text>
    <text x="186" y="262" textAnchor="middle" fontSize="15" fill={DIM}>the meter cannot tell lead from part</text>
    <text x="186" y="288" textAnchor="middle" fontSize="15" fill={DIM}>TPs: probes land on the leads, not the part</text>
    <rect x="372" y="76" width="324" height="252" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="534" y="112" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>FOUR-WIRE KELVIN — excluded</text>
    <text x="534" y="152" textAnchor="middle" fontSize="16" fill={INK}>Force pair carries I_force = 10 mA</text>
    <text x="534" y="178" textAnchor="middle" fontSize="16" fill={INK}>Sense pair: ≈ 0 current, no lead drop</text>
    <text x="534" y="226" textAnchor="middle" fontSize="20" fontWeight="700" fill={GREEN}>DUT 10 mΩ → V_sense = 100.0 µV</text>
    <text x="534" y="262" textAnchor="middle" fontSize="15" fill={DIM}>voltage sensed at the part’s own terminals (TPs)</text>
    <text x="534" y="288" textAnchor="middle" fontSize="15" fill={DIM}>voltmeter input R_in &gt; 10 GΩ (lesson schematic)</text>
    <text x="360" y="356" textAnchor="middle" fontSize="16" fill={INK}>Worked example: two-wire display 330 mΩ (+3200% error)</text>
    <text x="360" y="380" textAnchor="middle" fontSize="16" fill={INK}>vs four-wire 10.012 mΩ (+0.12% — PASS).</text>
    <FormulaPanel
      y={404}
      header="FORMULA — WHAT THE METER ACTUALLY COMPUTES"
      lines={[
        { t: 'Two-wire: R_meas = R_DUT + 2·R_lead + 2·R_contact = 0.050 + 0.30 + 0.10 = 0.450 Ω', b: true },
        { t: 'Kelvin: R = V_sense / I_force — sense leads carry ≈ 0 A, so their drops are ≈ 0 V', c: DIM },
        { t: 'Caption check: a 0.1 Ω part + 0.4 Ω of leads reads 0.50 Ω two-wire, 0.100 Ω Kelvin', c: DIM },
      ]}
    />
    <text x="24" y="556" fontSize="15" fill={DIM}>Below about 1 Ω, two-wire readings are mostly lead resistance.</text>
  </Svg>
);

export const SneakPathDiagram: React.FC = () => (
  <Svg title="In-circuit sneak path steals test current" h={560}>
    <Arrow id="a2-l16p" color={SKY} />
    <Title>Sneak path — the board answers instead of the part</Title>
    <rect x="24" y="140" width="140" height="90" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="94" y="178" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>OHMMETER</text>
    <text x="94" y="204" textAnchor="middle" fontSize="15" fill={INK}>test current out</text>
    <path d="M164 165 H244" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l16p)" />
    <circle cx="259" cy="165" r="8" fill={INK} />
    <text x="259" y="140" textAnchor="middle" fontSize="15" fill={DIM}>TP · R1 top pin</text>
    <path d="M267 150 C 340 108, 420 108, 500 140" stroke={GREEN} strokeWidth="4" fill="none" markerEnd="url(#a2-l16p)" />
    <text x="390" y="100" textAnchor="middle" fontSize="16" fill={GREEN}>through R1 = 10.0 kΩ (the part you want)</text>
    <path d="M267 182 C 340 252, 420 252, 500 192" stroke={ROSE} strokeWidth="4" fill="none" markerEnd="url(#a2-l16p)" />
    <text x="390" y="290" textAnchor="middle" fontSize="16" fill={ROSE}>sneaks through the rest of the board: R_sneak = 2.5 kΩ</text>
    <circle cx="515" cy="165" r="8" fill={INK} />
    <text x="515" y="140" textAnchor="middle" fontSize="15" fill={DIM}>TP · R1 bottom pin</text>
    <path d="M523 165 H600" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l16p)" />
    <rect x="605" y="130" width="91" height="70" rx="8" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="650" y="160" textAnchor="middle" fontSize="15" fill={DIM}>back to</text>
    <text x="650" y="182" textAnchor="middle" fontSize="15" fill={DIM}>meter</text>
    <FormulaPanel
      y={330}
      header="FORMULA — IN-CIRCUIT PARALLEL ERROR (LESSON MODEL)"
      lines={[
        { t: 'R_meas = (R1 · R_sneak) / (R1 + R_sneak)', b: true },
        { t: 'Model: (10.0 × 2.5) / (10.0 + 2.5) = 25.0 / 12.5 = 2.00 kΩ — not 10.0 kΩ', c: DIM },
      ]}
    />
    <text x="24" y="470" fontSize="15" fill={DIM}>Fix: lift one pin of R1 before measuring — a sneak path always lowers the reading.</text>
  </Svg>
);
