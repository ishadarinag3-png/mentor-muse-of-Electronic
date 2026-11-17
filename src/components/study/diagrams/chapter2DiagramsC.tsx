import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 9–12.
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

/* ---------------- Lesson 9: Electrical energy ---------------- */

export const EnergyBarsDiagram: React.FC = () => (
  <Svg title="Energy is power multiplied by time">
    <text x="60" y="60" fontSize="18" fill={DIM}>10 W LED lamp for 1 hour → 36 kJ</text>
    <rect x="60" y="72" width="72" height="34" fill={SKY} />
    <text x="60" y="155" fontSize="18" fill={DIM}>2 kW kettle for 3 minutes → 360 kJ</text>
    <rect x="60" y="167" width="360" height="34" fill={AMBER} />
    <text x="60" y="250" fontSize="18" fill={DIM}>One unit of electricity: 1 kWh → 3,600 kJ (3.6 MJ)</text>
    <rect x="60" y="262" width="600" height="34" fill={GREEN} />
    <rect x="90" y="325" width="540" height="66" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="360" y="352" textAnchor="middle" fontSize="20" fontWeight="700" fill={VIOLET}>W = P × t — energy = power × time</text>
    <text x="360" y="378" textAnchor="middle" fontSize="16" fill={DIM}>A big power briefly can use less energy than a small power all day.</text>
  </Svg>
);

export const CapacitorPulseDiagram: React.FC = () => (
  <Svg title="Capacitor: slow charge, violent discharge">
    {/* charge graph */}
    <text x="185" y="55" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>CHARGING — seconds</text>
    <line x1="60" y1="200" x2="330" y2="200" stroke={LINE} strokeWidth="2.5" />
    <line x1="60" y1="200" x2="60" y2="80" stroke={LINE} strokeWidth="2.5" />
    <path d="M60 195 C 150 190, 220 130, 320 105" stroke={SKY} strokeWidth="4" fill="none" />
    <text x="185" y="230" textAnchor="middle" fontSize="16" fill={DIM}>stored energy climbs to ½CV²</text>
    <text x="185" y="256" textAnchor="middle" fontSize="16" fill={DIM}>gentle current, low power</text>
    {/* discharge graph */}
    <text x="535" y="55" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>DISCHARGING — milliseconds</text>
    <line x1="410" y1="200" x2="680" y2="200" stroke={LINE} strokeWidth="2.5" />
    <line x1="410" y1="200" x2="410" y2="80" stroke={LINE} strokeWidth="2.5" />
    <path d="M425 95 L445 95 L460 200" stroke={ROSE} strokeWidth="4" fill="none" />
    <text x="535" y="230" textAnchor="middle" fontSize="16" fill={DIM}>the SAME energy escapes at once</text>
    <text x="535" y="256" textAnchor="middle" fontSize="16" fill={DIM}>enormous peak power — camera flash, defibrillator</text>
    <rect x="110" y="300" width="500" height="80" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="332" textAnchor="middle" fontSize="18" fill={AMBER}>Energy says HOW MUCH. Power says HOW FAST.</text>
    <text x="360" y="360" textAnchor="middle" fontSize="17" fill={INK}>Storage decouples the two — charge slowly, spend instantly.</text>
  </Svg>
);

/* ---------------- Lesson 10: Power ---------------- */

export const PassiveSignDiagram: React.FC = () => (
  <Svg title="Passive sign convention: current entering the positive terminal">
    <Arrow id="a2-l10d" />
    {/* load panel */}
    <rect x="45" y="80" width="290" height="200" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="190" y="115" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>LOAD — absorbs power</text>
    <rect x="130" y="150" width="120" height="55" fill="none" stroke={INK} strokeWidth="3" />
    <text x="190" y="140" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>+ terminal</text>
    <path d="M60 177 H125" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l10d)" />
    <text x="190" y="240" textAnchor="middle" fontSize="18" fill={INK}>I enters the + terminal</text>
    <text x="190" y="266" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>P = V × I (positive)</text>
    {/* source panel */}
    <rect x="385" y="80" width="290" height="200" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="530" y="115" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>SOURCE — delivers power</text>
    <rect x="470" y="150" width="120" height="55" fill="none" stroke={INK} strokeWidth="3" />
    <text x="530" y="140" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>+ terminal</text>
    <path d="M465 177 H400" stroke={SKY} strokeWidth="4.5" markerEnd="url(#a2-l10d)" />
    <text x="530" y="240" textAnchor="middle" fontSize="18" fill={INK}>I leaves the + terminal</text>
    <text x="530" y="266" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>P = −V × I (it supplies)</text>
    <text x="360" y="45" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The sign is bookkeeping: direction of I against the + sign</text>
    <text x="360" y="330" textAnchor="middle" fontSize="17" fill={DIM}>Pick the convention once, apply it to every element,</text>
    <text x="360" y="356" textAnchor="middle" fontSize="17" fill={DIM}>and the signs themselves tell you who feeds whom.</text>
  </Svg>
);

export const PowerBalanceDiagram: React.FC = () => (
  <Svg title="Power balance: delivered equals absorbed">
    <Arrow id="a2-l10p" />
    <rect x="35" y="150" width="150" height="110" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="110" y="195" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>SOURCE</text>
    <text x="110" y="225" textAnchor="middle" fontSize="19" fill={INK}>delivers 24 W</text>
    {/* flows */}
    <path d="M185 175 C 280 175, 300 110, 400 110" stroke={SKY} strokeWidth="10" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    <path d="M185 205 C 280 205, 300 205, 400 205" stroke={SKY} strokeWidth="6" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    <path d="M185 235 C 280 235, 300 300, 400 300" stroke={SKY} strokeWidth="4" fill="none" markerEnd="url(#a2-l10p)" opacity="0.85" />
    {/* loads */}
    <rect x="410" y="80" width="270" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="545" y="117" textAnchor="middle" fontSize="18" fill={INK}>Lamp — absorbs 14 W</text>
    <rect x="410" y="175" width="270" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="545" y="212" textAnchor="middle" fontSize="18" fill={INK}>Heater — absorbs 6 W</text>
    <rect x="410" y="270" width="270" height="60" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="545" y="307" textAnchor="middle" fontSize="18" fill={INK}>Motor — absorbs 4 W</text>
    <text x="360" y="385" textAnchor="middle" fontSize="20" fontWeight="700" fill={GREEN}>14 + 6 + 4 = 24 W — power always balances exactly</text>
  </Svg>
);

/* ---------------- Lesson 11: Joule heating ---------------- */

export const ThermalOhmsLawDiagram: React.FC = () => (
  <Svg title="Thermal Ohm's law: power in, temperature rise out">
    <Arrow id="a2-l11d" />
    <rect x="35" y="120" width="170" height="110" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="120" y="162" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>POWER P</text>
    <text x="120" y="192" textAnchor="middle" fontSize="17" fill={INK}>heat generated</text>
    <text x="120" y="215" textAnchor="middle" fontSize="16" fill={DIM}>(watts) ↔ current</text>
    <path d="M205 175 H285" stroke={SKY} strokeWidth="5" markerEnd="url(#a2-l11d)" />
    <rect x="295" y="120" width="170" height="110" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="380" y="162" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>THERMAL R θ</text>
    <text x="380" y="192" textAnchor="middle" fontSize="17" fill={INK}>path to the air</text>
    <text x="380" y="215" textAnchor="middle" fontSize="16" fill={DIM}>(°C/W) ↔ resistance</text>
    <path d="M465 175 H545" stroke={SKY} strokeWidth="5" markerEnd="url(#a2-l11d)" />
    <rect x="555" y="120" width="150" height="110" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="630" y="162" textAnchor="middle" fontSize="18" fontWeight="700" fill={VIOLET}>RISE ΔT</text>
    <text x="630" y="192" textAnchor="middle" fontSize="17" fill={INK}>how hot it gets</text>
    <text x="630" y="215" textAnchor="middle" fontSize="16" fill={DIM}>(°C) ↔ voltage</text>
    <rect x="160" y="280" width="400" height="60" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="318" textAnchor="middle" fontSize="21" fontWeight="700" fill={GREEN}>ΔT = P × θ — Ohm's law in thermal clothing</text>
    <text x="360" y="375" textAnchor="middle" fontSize="17" fill={DIM}>Example: 2 W through θ = 40 °C/W → the part runs 80 °C above ambient.</text>
  </Svg>
);

export const FuseOperationDiagram: React.FC = () => (
  <Svg title="How a fuse operates, in four stages">
    {[
      { x: 30, t: '1 · NORMAL', d: 'rated current flows;', d2: 'element stays cool', melt: false, c: GREEN },
      { x: 195, t: '2 · OVERCURRENT', d: 'I²R heating soars;', d2: 'element glows hot', melt: false, c: AMBER },
      { x: 360, t: '3 · ELEMENT MELTS', d: 'the link vaporises;', d2: 'a gap opens', melt: true, c: ROSE },
      { x: 525, t: '4 · CIRCUIT OPEN', d: 'arc is quenched;', d2: 'current = 0, load safe', melt: true, c: SKY },
    ].map((s, i) => (
      <g key={i}>
        <rect x={s.x} y="80" width="165" height="215" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2.5" />
        <text x={s.x + 82} y="112" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={s.c}>{s.t}</text>
        {/* fuse body */}
        <rect x={s.x + 22} y="150" width="121" height="34" rx="15" fill="none" stroke={INK} strokeWidth="2.5" />
        {s.melt ? (
          <>
            <line x1={s.x + 30} y1="167" x2={s.x + 68} y2="167" stroke={AMBER} strokeWidth="4" />
            <line x1={s.x + 97} y1="167" x2={s.x + 135} y2="167" stroke={AMBER} strokeWidth="4" />
            <text x={s.x + 82} y="173" textAnchor="middle" fontSize="16" fill={ROSE}>gap</text>
          </>
        ) : (
          <line x1={s.x + 30} y1="167" x2={s.x + 135} y2="167" stroke={i === 1 ? ROSE : AMBER} strokeWidth="4" />
        )}
        <text x={s.x + 82} y="228" textAnchor="middle" fontSize="15.5" fill={INK}>{s.d}</text>
        <text x={s.x + 82} y="252" textAnchor="middle" fontSize="15.5" fill={INK}>{s.d2}</text>
      </g>
    ))}
    <text x="360" y="50" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A fuse is Joule heating, put to work as a guard</text>
    <text x="360" y="340" textAnchor="middle" fontSize="17" fill={DIM}>The fuse sacrifices itself at a chosen current —</text>
    <text x="360" y="366" textAnchor="middle" fontSize="17" fill={DIM}>so the wiring (and the building) does not have to.</text>
  </Svg>
);

/* ---------------- Lesson 12: Resistance — physical foundations ---------------- */

export const GeometryLawDiagram: React.FC = () => (
  <Svg title="Geometry law: resistance versus length and area">
    {/* baseline wire */}
    <rect x="80" y="80" width="300" height="44" fill={SKY} opacity="0.75" />
    <text x="230" y="65" textAnchor="middle" fontSize="17" fill={INK}>length L · area A</text>
    <text x="420" y="110" fontSize="20" fontWeight="700" fill={SKY}>R = 4 Ω</text>
    {/* double length */}
    <rect x="80" y="165" width="560" height="44" fill={AMBER} opacity="0.75" />
    <text x="360" y="150" textAnchor="middle" fontSize="17" fill={INK}>length 2L · area A</text>
    <text x="420" y="195" fontSize="20" fontWeight="700" fill={AMBER}>R = 8 Ω (doubled)</text>
    {/* double area */}
    <rect x="80" y="250" width="300" height="88" fill={GREEN} opacity="0.75" />
    <text x="230" y="235" textAnchor="middle" fontSize="17" fill={INK}>length L · area 2A</text>
    <text x="420" y="300" fontSize="20" fontWeight="700" fill={GREEN}>R = 2 Ω (halved)</text>
    <text x="360" y="385" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>R = ρL / A — longer is harder, wider is easier</text>
  </Svg>
);

export const CollisionPathDiagram: React.FC = () => (
  <Svg title="Why longer and thinner means more collisions">
    <Arrow id="a2-l12p" />
    {/* short wide */}
    <text x="60" y="70" fontSize="18" fontWeight="700" fill={GREEN}>SHORT + WIDE — easy path</text>
    <rect x="60" y="85" width="330" height="95" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {[100, 170, 240, 310].map((x, i) => (
      <circle key={i} cx={x} cy={132} r="13" fill={DIM} />
    ))}
    <path d="M70 132 H380" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l12p)" />
    <text x="430" y="140" fontSize="17" fill={GREEN}>few collisions → low R</text>
    {/* long thin */}
    <text x="60" y="245" fontSize="18" fontWeight="700" fill={ROSE}>LONG + THIN — obstacle course</text>
    <rect x="60" y="260" width="600" height="48" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {[120, 200, 280, 360, 440, 520, 600].map((x, i) => (
      <circle key={i} cx={x} cy={284} r="11" fill={DIM} />
    ))}
    <path d="M70 284 L140 268 L215 298 L295 268 L375 298 L455 268 L535 298 L640 280" stroke={ROSE} strokeWidth="3.5" fill="none" markerEnd="url(#a2-l12p)" />
    <text x="360" y="350" textAnchor="middle" fontSize="17" fill={INK}>Every collision steals drift energy and turns it into heat.</text>
    <text x="360" y="378" textAnchor="middle" fontSize="17" fill={DIM}>More collisions per journey = more resistance. Geometry IS the physics.</text>
  </Svg>
);
