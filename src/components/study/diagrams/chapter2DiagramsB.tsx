import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 5–8.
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

/* ---------------- Lesson 5: Electric potential ---------------- */

export const PotentialProfileDiagram: React.FC = () => (
  <Svg title="Potential profile around a complete loop">
    <Arrow id="a2-l5d" />
    {/* axes */}
    <line x1="90" y1="350" x2="680" y2="350" stroke={LINE} strokeWidth="2.5" />
    <line x1="90" y1="350" x2="90" y2="60" stroke={LINE} strokeWidth="2.5" />
    <text x="45" y="200" fontSize="18" fill={DIM} transform="rotate(-90 45 200)" textAnchor="middle">potential V (volts)</text>
    <text x="385" y="390" textAnchor="middle" fontSize="17" fill={DIM}>position walking around the loop →</text>
    {/* gridlines */}
    <line x1="90" y1="110" x2="680" y2="110" stroke={LINE} strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />
    <line x1="90" y1="230" x2="680" y2="230" stroke={LINE} strokeWidth="1" strokeDasharray="4 6" opacity="0.5" />
    <text x="78" y="116" textAnchor="end" fontSize="16" fill={DIM}>12</text>
    <text x="78" y="236" textAnchor="end" fontSize="16" fill={DIM}>6</text>
    <text x="78" y="356" textAnchor="end" fontSize="16" fill={DIM}>0</text>
    {/* profile */}
    <path d="M110 350 V110 H300 V190 H470 V350 H660" stroke={AMBER} strokeWidth="4.5" fill="none" />
    <text x="130" y="90" fontSize="17" fontWeight="700" fill={AMBER}>BATTERY lifts 0 → 12 V</text>
    <text x="300" y="90" fontSize="17" fill={SKY}>wire: no drop</text>
    <text x="330" y="160" fontSize="17" fontWeight="700" fill={ROSE}>R1 drops 12 → 8 V</text>
    <text x="480" y="270" fontSize="17" fontWeight="700" fill={ROSE}>R2 drops 8 → 0 V</text>
    <text x="620" y="330" fontSize="17" fill={DIM}>back at ground 0 V</text>
    <circle cx="110" cy="350" r="6" fill={GREEN} />
    <text x="110" y="330" textAnchor="middle" fontSize="16" fill={GREEN}>GND = 0 V reference</text>
  </Svg>
);

export const LoopWalkDiagram: React.FC = () => (
  <Svg title="Walking a loop: gains equal losses">
    <Arrow id="a2-l5p" />
    {/* loop */}
    <rect x="170" y="90" width="380" height="200" fill="none" stroke={LINE} strokeWidth="4" />
    <rect x="110" y="150" width="120" height="80" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="170" y="183" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>BATTERY</text>
    <text x="170" y="208" textAnchor="middle" fontSize="16" fill={INK}>+12 V lift</text>
    <rect x="490" y="60" width="120" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="550" y="85" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>R1</text>
    <text x="550" y="108" textAnchor="middle" fontSize="16" fill={INK}>−5 V</text>
    <rect x="490" y="260" width="120" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="550" y="285" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>R2</text>
    <text x="550" y="308" textAnchor="middle" fontSize="16" fill={INK}>−7 V</text>
    <path d="M260 90 H460" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l5p)" />
    <path d="M520 290 H260" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l5p)" />
    {/* running total */}
    <text x="360" y="150" textAnchor="middle" fontSize="18" fill={DIM}>running potential:</text>
    <text x="360" y="180" textAnchor="middle" fontSize="19" fill={INK}>start 0 V → after battery 12 V</text>
    <text x="360" y="208" textAnchor="middle" fontSize="19" fill={INK}>→ after R1: 7 V → after R2: 0 V</text>
    <rect x="160" y="345" width="400" height="55" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="380" textAnchor="middle" fontSize="20" fontWeight="700" fill={GREEN}>+12 − 5 − 7 = 0 — gains always equal losses</text>
  </Svg>
);

/* ---------------- Lesson 6: Voltage = energy per charge ---------------- */

export const EnergyPerChargeDiagram: React.FC = () => (
  <Svg title="Voltage is joules handed to each coulomb">
    {/* cell 1.5 V */}
    <rect x="60" y="80" width="270" height="180" rx="14" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="195" y="118" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>1.5 V CELL</text>
    <rect x="95" y="145" width="90" height="52" fill={AMBER} />
    <rect x="195" y="145" width="45" height="52" fill={AMBER} opacity="0.55" />
    <text x="195" y="228" textAnchor="middle" fontSize="17" fill={INK}>each coulomb leaves with</text>
    <text x="195" y="252" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>1.5 joules of energy</text>
    {/* battery 12 V */}
    <rect x="390" y="80" width="270" height="180" rx="14" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="525" y="118" textAnchor="middle" fontSize="20" fontWeight="700" fill={VIOLET}>12 V BATTERY</text>
    <rect x="420" y="140" width="210" height="26" fill={AMBER} />
    <rect x="420" y="172" width="210" height="26" fill={AMBER} opacity="0.8" />
    <text x="525" y="228" textAnchor="middle" fontSize="17" fill={INK}>each coulomb leaves with</text>
    <text x="525" y="252" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>12 joules — 8× as much</text>
    <rect x="110" y="300" width="500" height="80" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="332" textAnchor="middle" fontSize="20" fontWeight="700" fill={GREEN}>V = W / Q — volts are joules per coulomb</text>
    <text x="360" y="360" textAnchor="middle" fontSize="16" fill={DIM}>Same charge, different energy ticket. That is all voltage means.</text>
  </Svg>
);

export const LoopEnergyLedgerDiagram: React.FC = () => (
  <Svg title="Energy ledger around a loop, per coulomb">
    <Arrow id="a2-l6p" />
    <rect x="200" y="80" width="320" height="190" fill="none" stroke={LINE} strokeWidth="4" />
    <rect x="130" y="135" width="140" height="80" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="200" y="168" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>SOURCE</text>
    <text x="200" y="193" textAnchor="middle" fontSize="17" fill={INK}>+12 J/C</text>
    <rect x="450" y="50" width="150" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="525" y="75" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>LAMP</text>
    <text x="525" y="98" textAnchor="middle" fontSize="16" fill={INK}>−7 J/C → light, heat</text>
    <rect x="450" y="240" width="150" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="525" y="265" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>MOTOR</text>
    <text x="525" y="288" textAnchor="middle" fontSize="16" fill={INK}>−5 J/C → motion</text>
    <path d="M290 80 H430" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l6p)" />
    <path d="M450 270 H290" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l6p)" />
    <text x="360" y="160" textAnchor="middle" fontSize="17" fill={DIM}>follow ONE coulomb:</text>
    <text x="360" y="188" textAnchor="middle" fontSize="18" fill={INK}>gains 12 J, spends 7 + 5 J,</text>
    <text x="360" y="214" textAnchor="middle" fontSize="18" fill={INK}>returns empty, ready to refill</text>
    <rect x="170" y="325" width="380" height="55" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="360" textAnchor="middle" fontSize="20" fontWeight="700" fill={AMBER}>Ledger balances: +12 − 7 − 5 = 0 J/C</text>
  </Svg>
);

/* ---------------- Lesson 7: Voltage between two points ---------------- */

export const DifferentialVoltageDiagram: React.FC = () => (
  <Svg title="Voltage between two points is a difference">
    {/* nodes */}
    <circle cx="200" cy="120" r="16" fill={SKY} />
    <circle cx="520" cy="120" r="16" fill={VIOLET} />
    <text x="200" y="85" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>NODE A</text>
    <text x="520" y="85" textAnchor="middle" fontSize="20" fontWeight="700" fill={VIOLET}>NODE B</text>
    {/* component between */}
    <rect x="290" y="100" width="140" height="40" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="126" textAnchor="middle" fontSize="17" fill={AMBER}>component</text>
    <line x1="216" y1="120" x2="290" y2="120" stroke={LINE} strokeWidth="3.5" />
    <line x1="430" y1="120" x2="504" y2="120" stroke={LINE} strokeWidth="3.5" />
    {/* meter across */}
    <rect x="285" y="185" width="150" height="62" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="212" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>VOLTMETER</text>
    <text x="360" y="236" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>reads 5.0 V</text>
    <path d="M300 185 V140" stroke={GREEN} strokeWidth="3" />
    <path d="M420 185 V140" stroke={GREEN} strokeWidth="3" />
    {/* ground references */}
    <path d="M200 136 V300" stroke={DIM} strokeWidth="2.5" strokeDasharray="7 6" />
    <path d="M520 136 V300" stroke={DIM} strokeWidth="2.5" strokeDasharray="7 6" />
    <text x="200" y="330" textAnchor="middle" fontSize="18" fill={DIM}>V_A = 8 V vs ground</text>
    <text x="520" y="330" textAnchor="middle" fontSize="18" fill={DIM}>V_B = 3 V vs ground</text>
    <rect x="160" y="360" width="400" height="48" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="391" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>V_AB = V_A − V_B = 8 − 3 = 5 V</text>
  </Svg>
);

export const FloatingMeasurementDiagram: React.FC = () => (
  <Svg title="Measuring a floating circuit: difference only">
    <Arrow id="a2-l7p" />
    {/* floating circuit */}
    <rect x="120" y="80" width="300" height="150" fill="none" stroke={LINE} strokeWidth="3.5" />
    <rect x="80" y="130" width="80" height="55" rx="8" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="120" y="155" textAnchor="middle" fontSize="16" fontWeight="700" fill={AMBER}>9 V</text>
    <text x="120" y="175" textAnchor="middle" fontSize="14" fill={DIM}>battery</text>
    <circle cx="270" cy="80" r="10" fill={SKY} />
    <circle cx="270" cy="230" r="10" fill={VIOLET} />
    <text x="270" y="60" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>point B</text>
    <text x="270" y="262" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>point C</text>
    <text x="270" y="160" textAnchor="middle" fontSize="16" fill={DIM}>no earth connection</text>
    <text x="270" y="182" textAnchor="middle" fontSize="16" fill={DIM}>(floating)</text>
    {/* meter */}
    <rect x="500" y="115" width="160" height="80" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="580" y="148" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>METER</text>
    <text x="580" y="176" textAnchor="middle" fontSize="16" fill={INK}>red → B · black → C</text>
    <path d="M500 135 H300" stroke={ROSE} strokeWidth="3" markerEnd="url(#a2-l7p)" />
    <path d="M500 180 H300" stroke={INK} strokeWidth="3" markerEnd="url(#a2-l7p)" />
    {/* steps */}
    <text x="70" y="320" fontSize="18" fill={INK}>1 · Neither point has a defined voltage to earth — and it does not matter</text>
    <text x="70" y="352" fontSize="18" fill={INK}>2 · The meter only ever reports the DIFFERENCE between its two leads</text>
    <text x="70" y="384" fontSize="18" fill={GREEN}>3 · Swap the leads and the same difference appears with a minus sign</text>
  </Svg>
);

/* ---------------- Lesson 8: Electromotive force ---------------- */

export const RealBatteryDiagram: React.FC = () => (
  <Svg title="Inside a real battery: ideal EMF plus internal resistance">
    <Arrow id="a2-l8d" />
    {/* battery box */}
    <rect x="50" y="90" width="330" height="180" rx="14" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="215" y="122" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>INSIDE THE BATTERY</text>
    <text x="105" y="200" textAnchor="middle" fontSize="26" fontWeight="700" fill={GREEN}>ℰ = 12 V</text>
    <text x="105" y="228" textAnchor="middle" fontSize="15" fill={DIM}>ideal source</text>
    <path d="M150 185 H215" stroke={LINE} strokeWidth="3.5" />
    <path d="M215 185 l14 -14 l20 28 l20 -28 l20 28 l14 -14" stroke={ROSE} strokeWidth="3.5" fill="none" />
    <text x="262" y="155" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>r = 0.5 Ω</text>
    <text x="262" y="228" textAnchor="middle" fontSize="15" fill={DIM}>internal resistance</text>
    <path d="M303 185 H430" stroke={LINE} strokeWidth="3.5" markerEnd="url(#a2-l8d)" />
    <circle cx="445" cy="185" r="9" fill={SKY} />
    <text x="445" y="150" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>terminal</text>
    <text x="215" y="298" textAnchor="middle" fontSize="15.5" fill={DIM}>chemistry lifts the charge (ℰ);</text>
    <text x="215" y="320" textAnchor="middle" fontSize="15.5" fill={DIM}>the battery's own material resists (r)</text>
    {/* graph */}
    <line x1="505" y1="330" x2="685" y2="330" stroke={LINE} strokeWidth="2.5" />
    <line x1="505" y1="330" x2="505" y2="120" stroke={LINE} strokeWidth="2.5" />
    <path d="M510 140 L680 300" stroke={VIOLET} strokeWidth="4" />
    <text x="497" y="145" textAnchor="end" fontSize="16" fill={VIOLET}>12 V</text>
    <text x="595" y="355" textAnchor="middle" fontSize="16" fill={DIM}>load current I →</text>
    <text x="595" y="102" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={VIOLET}>V_terminal = ℰ − I·r</text>
    <text x="360" y="395" textAnchor="middle" fontSize="18" fill={INK}>The harder the battery works, the more voltage is lost inside itself.</text>
  </Svg>
);

export const TerminalSagDiagram: React.FC = () => (
  <Svg title="Terminal voltage sag in three stages">
    {/* stage panels */}
    {[
      { x: 35, t: '1 · NO LOAD', i: 'I = 0 A', drop: 'drop in r: 0 V', v: 'V_t = 12.0 V', c: GREEN, note: 'full EMF at terminals' },
      { x: 255, t: '2 · MODERATE LOAD', i: 'I = 4 A', drop: 'drop in r: 2 V', v: 'V_t = 10.0 V', c: AMBER, note: 'lights still bright' },
      { x: 475, t: '3 · HEAVY LOAD', i: 'I = 10 A', drop: 'drop in r: 5 V', v: 'V_t = 7.0 V', c: ROSE, note: 'headlights dim, starter slow' },
    ].map((s, idx) => (
      <g key={idx}>
        <rect x={s.x} y="70" width="210" height="230" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2.5" />
        <text x={s.x + 105} y="105" textAnchor="middle" fontSize="17" fontWeight="700" fill={s.c}>{s.t}</text>
        <text x={s.x + 105} y="150" textAnchor="middle" fontSize="19" fill={INK}>{s.i}</text>
        <text x={s.x + 105} y="185" textAnchor="middle" fontSize="17" fill={DIM}>{s.drop}</text>
        <text x={s.x + 105} y="228" textAnchor="middle" fontSize="21" fontWeight="700" fill={s.c}>{s.v}</text>
        <text x={s.x + 105} y="268" textAnchor="middle" fontSize="14.5" fill={DIM}>{s.note}</text>
      </g>
    ))}
    <text x="360" y="45" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One 12 V battery (r = 0.5 Ω) under three loads</text>
    <rect x="130" y="330" width="460" height="58" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="366" textAnchor="middle" fontSize="18" fill={SKY}>A "dead" battery is often just a big r: EMF is fine, sag is huge.</text>
  </Svg>
);
