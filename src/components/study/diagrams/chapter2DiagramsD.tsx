import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 13–16.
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

/* ---------------- Lesson 13: Resistivity ---------------- */

export const UnitCubeDiagram: React.FC = () => (
  <Svg title="Resistivity defined with a one-metre cube">
    <Arrow id="a2-l13d" />
    {/* cube: front face + offset back face */}
    <rect x="230" y="130" width="180" height="180" fill={PANEL} stroke={SKY} strokeWidth="3" />
    <path d="M410 130 L470 80 L650 80 L590 130" fill={PANEL} stroke={LINE} strokeWidth="2" opacity="0.7" />
    <path d="M590 130 L650 80 L650 260 L590 310" fill={PANEL} stroke={LINE} strokeWidth="2" opacity="0.5" />
    <line x1="410" y1="310" x2="470" y2="260" stroke={LINE} strokeWidth="2" />
    <line x1="470" y1="80" x2="470" y2="260" stroke={LINE} strokeWidth="2" />
    {/* electrodes */}
    <rect x="205" y="130" width="25" height="180" fill={AMBER} />
    <rect x="410" y="130" width="25" height="180" fill={AMBER} />
    <text x="320" y="228" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>1 m cube</text>
    <text x="320" y="105" textAnchor="middle" fontSize="17" fill={DIM}>face area A = 1 m²</text>
    <path d="M120 220 H200" stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l13d)" />
    <text x="110" y="200" fontSize="17" fill={ROSE}>current in</text>
    <path d="M440 220 H540" stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l13d)" />
    <text x="470" y="200" fontSize="17" fill={ROSE}>current out</text>
    <text x="360" y="338" textAnchor="middle" fontSize="18" fill={INK}>Measure R face-to-face (L = 1 m, A = 1 m²):</text>
    <rect x="140" y="352" width="440" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="378" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>ρ = R × A / L — resistance IS resistivity</text>
    <text x="360" y="400" textAnchor="middle" fontSize="15.5" fill={DIM}>copper: ρ ≈ 1.68 × 10⁻⁸ Ω·m</text>
  </Svg>
);

export const MaterialRankingDiagram: React.FC = () => (
  <Svg title="Same wire, five materials: only resistivity differs">
    {[
      { y: 70, name: 'Silver', r: '0.016 Ω', w: 30, c: DIM },
      { y: 125, name: 'Copper', r: '0.017 Ω', w: 34, c: AMBER },
      { y: 180, name: 'Aluminium', r: '0.028 Ω', w: 55, c: SKY },
      { y: 235, name: 'Nichrome', r: '1.1 Ω', w: 190, c: ROSE },
      { y: 290, name: 'Carbon', r: '35 Ω', w: 330, c: VIOLET },
    ].map((m, i) => (
      <g key={i}>
        <text x="60" y={m.y + 22} fontSize="18" fill={INK}>{m.name}</text>
        <rect x="190" y={m.y} width={m.w} height="30" fill={m.c} opacity="0.85" />
        <text x={200 + m.w} y={m.y + 22} fontSize="18" fontWeight="700" fill={m.c}>{m.r}</text>
      </g>
    ))}
    <text x="360" y="365" textAnchor="middle" fontSize="18" fill={INK}>Identical wires (1 m long, 1 mm²) — geometry is equal, so the spread is pure ρ.</text>
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={DIM}>Bar lengths are compressed, not to scale; the printed values are exact. Nichrome's high ρ is why it makes heating elements.</text>
  </Svg>
);

/* ---------------- Lesson 14: Conductance ---------------- */

export const ParallelConductanceDiagram: React.FC = () => (
  <Svg title="Parallel conductances simply add">
    <Arrow id="a2-l14d" />
    {/* rails */}
    <line x1="120" y1="90" x2="600" y2="90" stroke={LINE} strokeWidth="4" />
    <line x1="120" y1="290" x2="600" y2="290" stroke={LINE} strokeWidth="4" />
    <path d="M60 190 H115" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l14d)" />
    <text x="60" y="170" fontSize="17" fill={SKY}>total current in</text>
    {/* branches */}
    {[
      { x: 220, r: 'R = 2 Ω', g: 'G = 0.50 S' },
      { x: 360, r: 'R = 4 Ω', g: 'G = 0.25 S' },
      { x: 500, r: 'R = 4 Ω', g: 'G = 0.25 S' },
    ].map((b, i) => (
      <g key={i}>
        <line x1={b.x} y1="90" x2={b.x} y2="148" stroke={LINE} strokeWidth="3.5" />
        <path d={`M${b.x} 148 l-12 11 l24 13 l-24 13 l24 13 l-12 11`} stroke={AMBER} strokeWidth="3.5" fill="none" />
        <line x1={b.x} y1="209" x2={b.x} y2="290" stroke={LINE} strokeWidth="3.5" />
        <text x={b.x} y="140" textAnchor="middle" fontSize="16.5" fill={INK}>{b.r}</text>
        <text x={b.x} y="248" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>{b.g}</text>
      </g>
    ))}
    <rect x="130" y="325" width="460" height="60" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="350" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>G_total = 0.50 + 0.25 + 0.25 = 1.00 S</text>
    <text x="360" y="375" textAnchor="middle" fontSize="17" fill={INK}>so R_eq = 1 / G_total = 1 Ω — no fractions-of-fractions</text>
  </Svg>
);

export const CurrentDividerFlowDiagram: React.FC = () => (
  <Svg title="Current divides in proportion to conductance">
    <Arrow id="a2-l14p" />
    <path d="M50 190 H210" stroke={SKY} strokeWidth="8" markerEnd="url(#a2-l14p)" />
    <text x="60" y="160" fontSize="19" fontWeight="700" fill={SKY}>10 A arrives</text>
    <circle cx="230" cy="190" r="10" fill={INK} />
    {/* branch 1 wide */}
    <path d="M240 175 C 330 175, 340 105, 440 105" stroke={GREEN} strokeWidth="16" fill="none" opacity="0.8" />
    <path d="M440 105 H600" stroke={GREEN} strokeWidth="16" fill="none" markerEnd="url(#a2-l14p)" opacity="0.8" />
    <rect x="430" y="45" width="240" height="42" rx="8" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="550" y="72" textAnchor="middle" fontSize="17" fill={INK}>Branch 1 · G = 3 S → 7.5 A</text>
    {/* branch 2 narrow */}
    <path d="M240 208 C 330 208, 340 275, 440 275" stroke={AMBER} strokeWidth="6" fill="none" opacity="0.9" />
    <path d="M440 275 H600" stroke={AMBER} strokeWidth="6" fill="none" markerEnd="url(#a2-l14p)" opacity="0.9" />
    <rect x="430" y="295" width="240" height="42" rx="8" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="550" y="322" textAnchor="middle" fontSize="17" fill={INK}>Branch 2 · G = 1 S → 2.5 A</text>
    <text x="360" y="385" textAnchor="middle" fontSize="18" fill={INK}>Flow width follows conductance share: 3/(3+1) of 10 A = 7.5 A.</text>
  </Svg>
);

/* ---------------- Lesson 15: Temperature and resistance ---------------- */

export const RtCurvesDiagram: React.FC = () => (
  <Svg title="Resistance versus temperature: three families">
    {/* axes */}
    <line x1="100" y1="340" x2="670" y2="340" stroke={LINE} strokeWidth="2.5" />
    <line x1="100" y1="340" x2="100" y2="60" stroke={LINE} strokeWidth="2.5" />
    <text x="385" y="378" textAnchor="middle" fontSize="17" fill={DIM}>temperature →</text>
    <text x="50" y="200" fontSize="17" fill={DIM} transform="rotate(-90 50 200)" textAnchor="middle">resistance R</text>
    {/* metal linear */}
    <path d="M110 300 L640 130" stroke={SKY} strokeWidth="4" fill="none" />
    <text x="455" y="148" fontSize="18" fontWeight="700" fill={SKY}>METAL (Pt100): linear rise</text>
    <text x="455" y="174" fontSize="16" fill={DIM}>100 Ω @ 0 °C → 138.5 Ω @ 100 °C</text>
    {/* NTC decay */}
    <path d="M110 90 C 220 95, 300 200, 420 290 C 500 345, 580 338, 640 332" stroke={ROSE} strokeWidth="4" fill="none" />
    <text x="150" y="80" fontSize="18" fontWeight="700" fill={ROSE}>NTC thermistor: falls steeply</text>
    {/* PTC switch */}
    <path d="M110 320 L430 315 L480 300 L520 130" stroke={AMBER} strokeWidth="4" fill="none" />
    <text x="330" y="305" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>PTC: flat… then trips upward</text>
    <text x="500" y="102" textAnchor="end" fontSize="16" fill={AMBER}>PTC trip point</text>
  </Svg>
);

export const RtdChainDiagram: React.FC = () => (
  <Svg title="From temperature to readout: the RTD chain">
    <Arrow id="a2-l15p" />
    {[
      { x: 30, w: 140, t: 'HEAT', d: 'the process', d2: 'reaches 85 °C', c: ROSE },
      { x: 205, w: 150, t: 'Pt100 SENSOR', d: 'resistance is', d2: '132.7 Ω', c: SKY },
      { x: 390, w: 140, t: 'BRIDGE + ADC', d: 'converts Ω to', d2: 'a digital count', c: AMBER },
      { x: 565, w: 130, t: 'DISPLAY', d: 'shows', d2: '85.0 °C', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="130" width={b.w} height="120" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + b.w / 2} y="168" textAnchor="middle" fontSize="17" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="200" textAnchor="middle" fontSize="15.5" fill={DIM}>{b.d}</text>
        <text x={b.x + b.w / 2} y="224" textAnchor="middle" fontSize="16.5" fill={INK}>{b.d2}</text>
        {i < 3 && <path d={`M${b.x + b.w + 6} 190 H${b.x + b.w + 30}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l15p)" />}
      </g>
    ))}
    <text x="360" y="90" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A resistance thermometer is a chain of conversions</text>
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>Platinum is chosen because its link in the chain — +0.385 Ω per °C —</text>
    <text x="360" y="326" textAnchor="middle" fontSize="17" fill={DIM}>is linear, repeatable and stable for decades.</text>
    <text x="360" y="368" textAnchor="middle" fontSize="17" fill={INK}>Break any link (a corroded connector adds Ω) and the temperature lies.</text>
  </Svg>
);

/* ---------------- Lesson 16: Resistance as a measurable quantity ---------------- */

export const KelvinDiagram: React.FC = () => (
  <Svg title="Two-wire versus four-wire Kelvin measurement">
    {/* 2-wire panel */}
    <rect x="30" y="70" width="330" height="240" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="195" y="102" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>TWO-WIRE — leads included</text>
    <text x="195" y="148" textAnchor="middle" fontSize="16.5" fill={INK}>0.2 Ω lead + 0.1 Ω part</text>
    <text x="195" y="174" textAnchor="middle" fontSize="16.5" fill={INK}>+ 0.2 Ω lead, all in series</text>
    <text x="195" y="222" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>reads 0.50 Ω — 400% high</text>
    <text x="195" y="262" textAnchor="middle" fontSize="15.5" fill={DIM}>the meter cannot tell lead from part</text>
    {/* 4-wire panel */}
    <rect x="390" y="70" width="330" height="240" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="555" y="102" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>FOUR-WIRE KELVIN — excluded</text>
    <text x="555" y="148" textAnchor="middle" fontSize="16.5" fill={INK}>force pair carries the test current</text>
    <text x="555" y="174" textAnchor="middle" fontSize="16.5" fill={INK}>sense pair: ≈ 0 current, no lead drop</text>
    <text x="555" y="222" textAnchor="middle" fontSize="21" fontWeight="700" fill={GREEN}>reads 0.100 Ω — exact</text>
    <text x="555" y="262" textAnchor="middle" fontSize="15.5" fill={DIM}>voltage sensed at the part's own terminals</text>
    <text x="360" y="355" textAnchor="middle" fontSize="18" fill={INK}>Same part, same meter class — the wiring topology decides the truth.</text>
    <text x="360" y="383" textAnchor="middle" fontSize="16" fill={DIM}>Below about 1 Ω, two-wire readings are mostly lead resistance.</text>
  </Svg>
);

export const SneakPathDiagram: React.FC = () => (
  <Svg title="In-circuit sneak path steals test current">
    <Arrow id="a2-l16p" />
    {/* meter */}
    <rect x="40" y="140" width="130" height="90" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="105" y="178" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>OHMMETER</text>
    <text x="105" y="204" textAnchor="middle" fontSize="15.5" fill={INK}>injects 1 mA test</text>
    <path d="M170 165 H250" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l16p)" />
    <circle cx="265" cy="165" r="8" fill={INK} />
    {/* R1 direct */}
    <path d="M273 150 C 350 110, 420 110, 500 140" stroke={GREEN} strokeWidth="4" fill="none" markerEnd="url(#a2-l16p)" />
    <text x="390" y="100" textAnchor="middle" fontSize="17" fill={GREEN}>through R1 = 100 Ω (the part you want)</text>
    {/* sneak path */}
    <path d="M273 182 C 350 250, 420 250, 500 190" stroke={ROSE} strokeWidth="4" fill="none" markerEnd="url(#a2-l16p)" />
    <text x="390" y="285" textAnchor="middle" fontSize="17" fill={ROSE}>sneaks through the rest of the board: 150 Ω</text>
    <circle cx="515" cy="165" r="8" fill={INK} />
    <path d="M523 165 H610" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l16p)" />
    <rect x="615" y="130" width="90" height="70" rx="8" fill={PANEL} stroke={DIM} strokeWidth="2" />
    <text x="660" y="160" textAnchor="middle" fontSize="15" fill={DIM}>back to</text>
    <text x="660" y="182" textAnchor="middle" fontSize="15" fill={DIM}>meter</text>
    <rect x="150" y="330" width="420" height="58" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="355" textAnchor="middle" fontSize="18" fill={AMBER}>Meter sees 100 Ω ∥ 150 Ω = 60 Ω</text>
    <text x="360" y="379" textAnchor="middle" fontSize="16" fill={INK}>and reports it as R1 — wrong, through no fault of its own</text>
  </Svg>
);
