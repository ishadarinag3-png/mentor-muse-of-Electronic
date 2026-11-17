import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 17–20.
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

/* ---------------- Lesson 17: Electrical units ---------------- */

export const UnitsWebDiagram: React.FC = () => (
  <Svg title="The web of SI electrical units">
    {/* edges */}
    <line x1="150" y1="210" x2="330" y2="110" stroke={LINE} strokeWidth="2.5" />
    <line x1="150" y1="210" x2="330" y2="300" stroke={LINE} strokeWidth="2.5" />
    <line x1="390" y1="110" x2="560" y2="200" stroke={LINE} strokeWidth="2.5" />
    <line x1="390" y1="300" x2="560" y2="230" stroke={LINE} strokeWidth="2.5" />
    <line x1="380" y1="130" x2="380" y2="280" stroke={LINE} strokeWidth="2.5" strokeDasharray="6 5" />
    {/* nodes */}
    {[
      { x: 90, y: 175, w: 120, t: 'COULOMB C', d: 'charge', c: AMBER },
      { x: 300, y: 75, w: 160, t: 'AMPERE A', d: 'A = C / s', c: SKY },
      { x: 300, y: 285, w: 160, t: 'VOLT V', d: 'V = J / C', c: VIOLET },
      { x: 530, y: 165, w: 150, t: 'OHM Ω', d: 'Ω = V / A', c: GREEN },
    ].map((n, i) => (
      <g key={i}>
        <rect x={n.x} y={n.y} width={n.w} height="72" rx="12" fill={PANEL} stroke={n.c} strokeWidth="2.5" />
        <text x={n.x + n.w / 2} y={n.y + 32} textAnchor="middle" fontSize="18" fontWeight="700" fill={n.c}>{n.t}</text>
        <text x={n.x + n.w / 2} y={n.y + 56} textAnchor="middle" fontSize="16" fill={INK}>{n.d}</text>
      </g>
    ))}
    <rect x="300" y="180" width="160" height="60" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="380" y="205" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>WATT W</text>
    <text x="380" y="228" textAnchor="middle" fontSize="16" fill={INK}>W = V × A = J / s</text>
    <text x="360" y="395" textAnchor="middle" fontSize="17" fill={DIM}>No unit stands alone: each is defined through the others — and one joule (J) anchors energy.</text>
    <text x="360" y="45" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Six quantities, one connected framework</text>
  </Svg>
);

export const UnitDerivationDiagram: React.FC = () => (
  <Svg title="Deriving the ohm from base units, step by step">
    <Arrow id="a2-l17p" />
    {[
      { x: 25, w: 150, t: 'START', d: 'Ω = V / A', c: SKY },
      { x: 200, w: 160, t: 'EXPAND', d: 'V = J/C · A = C/s', c: VIOLET },
      { x: 385, w: 150, t: 'SUBSTITUTE', d: 'Ω = J·s / C²', c: AMBER },
      { x: 560, w: 145, t: 'BASE UNITS', d: 'kg·m²/(A²·s³)', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="130" width={b.w} height="110" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + b.w / 2} y="165" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + b.w / 2} y="200" textAnchor="middle" fontSize="16.5" fill={INK}>{b.d}</text>
        {i < 3 && <path d={`M${b.x + b.w + 4} 185 H${b.x + b.w + 22}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l17p)" />}
      </g>
    ))}
    <text x="360" y="85" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Every derived unit unfolds into the base units</text>
    <text x="360" y="290" textAnchor="middle" fontSize="17" fill={DIM}>Using J = kg·m²/s² and C = A·s along the way.</text>
    <text x="360" y="325" textAnchor="middle" fontSize="17" fill={INK}>If a formula cannot survive this unfolding, it was never true.</text>
    <text x="360" y="368" textAnchor="middle" fontSize="17" fill={GREEN}>That is the working core of dimensional analysis (next lessons).</text>
  </Svg>
);

/* ---------------- Lesson 18: SI prefixes ---------------- */

export const PrefixLadderDiagram: React.FC = () => (
  <Svg title="The SI prefix ladder: thousand-fold steps">
    {[
      { y: 40, p: 'G — giga', v: '× 10⁹', ex: '2.4 GHz Wi-Fi', c: VIOLET },
      { y: 85, p: 'M — mega', v: '× 10⁶', ex: '1 MΩ resistor', c: SKY },
      { y: 130, p: 'k — kilo', v: '× 10³', ex: '47 kHz, 10 kΩ', c: GREEN },
      { y: 175, p: '— plain unit', v: '× 1', ex: '5 V · 2 A · 100 Ω', c: INK },
      { y: 220, p: 'm — milli', v: '× 10⁻³', ex: '250 mA fuse', c: AMBER },
      { y: 265, p: 'µ — micro', v: '× 10⁻⁶', ex: '10 µF capacitor', c: ROSE },
      { y: 310, p: 'n — nano', v: '× 10⁻⁹', ex: '100 nF = 0.1 µF', c: VIOLET },
      { y: 355, p: 'p — pico', v: '× 10⁻¹²', ex: '22 pF capacitor', c: DIM },
    ].map((r, i) => (
      <g key={i}>
        <rect x="90" y={r.y} width="230" height="38" rx="8" fill={PANEL} stroke={r.c} strokeWidth="2" />
        <text x="205" y={r.y + 26} textAnchor="middle" fontSize="17.5" fontWeight="700" fill={r.c}>{r.p}</text>
        <text x="345" y={r.y + 26} fontSize="17" fill={INK}>{r.v}</text>
        <text x="470" y={r.y + 26} fontSize="17" fill={DIM}>{r.ex}</text>
      </g>
    ))}
    <text x="60" y="225" fontSize="17" fill={DIM} transform="rotate(-90 60 225)" textAnchor="middle">each step ÷ 1000 going down</text>
  </Svg>
);

export const CodeDecodingDiagram: React.FC = () => (
  <Svg title="Decoding component codes step by step">
    {/* row 1 */}
    <rect x="40" y="55" width="640" height="85" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="65" y="90" fontSize="19" fontWeight="700" fill={SKY}>SMD resistor "473"</text>
    <text x="65" y="122" fontSize="17.5" fill={INK}>keep 47, add 3 zeros → 47,000 Ω → write it as 47 kΩ</text>
    {/* row 2 */}
    <rect x="40" y="165" width="640" height="85" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="65" y="200" fontSize="19" fontWeight="700" fill={AMBER}>Axial resistor "4R7"</text>
    <text x="65" y="232" fontSize="17.5" fill={INK}>R marks the decimal point → 4.7 Ω (K = kΩ, M = MΩ)</text>
    {/* row 3 */}
    <rect x="40" y="275" width="640" height="85" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="65" y="310" fontSize="19" fontWeight="700" fill={GREEN}>Ceramic capacitor "104"</text>
    <text x="65" y="342" fontSize="17.5" fill={INK}>10 + 4 zeros, in pF → 100,000 pF = 100 nF = 0.1 µF</text>
    <text x="360" y="400" textAnchor="middle" fontSize="17" fill={DIM}>Same three-digit grammar everywhere: two digits + a power of ten.</text>
  </Svg>
);

/* ---------------- Lesson 19: Dimensional analysis ---------------- */

export const UnitCancellationDiagram: React.FC = () => (
  <Svg title="Unit cancellation checks Ohm's law">
    <text x="360" y="60" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Claim: V = I × R. Do the units agree?</text>
    <rect x="70" y="110" width="130" height="80" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="135" y="143" textAnchor="middle" fontSize="18" fontWeight="700" fill={SKY}>I</text>
    <text x="135" y="170" textAnchor="middle" fontSize="17" fill={INK}>amperes (A)</text>
    <text x="225" y="160" textAnchor="middle" fontSize="24" fill={DIM}>×</text>
    <rect x="250" y="110" width="170" height="80" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="335" y="143" textAnchor="middle" fontSize="18" fontWeight="700" fill={AMBER}>R</text>
    <text x="335" y="170" textAnchor="middle" fontSize="17" fill={INK}>ohms = V / A</text>
    <text x="445" y="160" textAnchor="middle" fontSize="24" fill={DIM}>=</text>
    <rect x="475" y="110" width="180" height="80" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="565" y="143" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>A × (V / A)</text>
    <text x="565" y="170" textAnchor="middle" fontSize="17" fill={INK}>the A's cancel → V ✓</text>
    <line x1="492" y1="128" x2="512" y2="150" stroke={ROSE} strokeWidth="3.5" />
    <line x1="618" y1="128" x2="638" y2="150" stroke={ROSE} strokeWidth="3.5" />
    <rect x="120" y="245" width="480" height="90" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="360" y="280" textAnchor="middle" fontSize="18" fill={VIOLET}>Treat units like algebra: they multiply, divide and cancel.</text>
    <text x="360" y="310" textAnchor="middle" fontSize="17" fill={INK}>If the surviving unit is the one you wanted, the formula may be right.</text>
    <text x="360" y="375" textAnchor="middle" fontSize="17" fill={DIM}>If it is not, the formula is certainly wrong — no exceptions.</text>
  </Svg>
);

export const ErrorHuntDiagram: React.FC = () => (
  <Svg title="Dimensional analysis hunts formula errors">
    <Arrow id="a2-l19p" />
    {/* reject path */}
    <rect x="35" y="80" width="300" height="120" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="185" y="115" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>Candidate: P = V / R</text>
    <text x="185" y="148" textAnchor="middle" fontSize="17" fill={INK}>units: V / Ω = A</text>
    <text x="185" y="178" textAnchor="middle" fontSize="17" fill={INK}>amperes are not watts → REJECT</text>
    <path d="M185 200 V245" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l19p)" />
    <text x="185" y="285" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>✗ wrong, whatever the numbers say</text>
    {/* accept path */}
    <rect x="385" y="80" width="300" height="120" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="535" y="115" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>Candidate: P = V² / R</text>
    <text x="535" y="148" textAnchor="middle" fontSize="17" fill={INK}>units: V² / Ω = V × A</text>
    <text x="535" y="178" textAnchor="middle" fontSize="17" fill={INK}>volts × amperes = watts → PLAUSIBLE</text>
    <path d="M535 200 V245" stroke={GREEN} strokeWidth="4" markerEnd="url(#a2-l19p)" />
    <text x="535" y="285" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>✓ survives the unit audit</text>
    <text x="360" y="345" textAnchor="middle" fontSize="17" fill={DIM}>Bonus check: τ = R × C → Ω × F = (V/A) × (C/V) = C/A = seconds ✓</text>
    <text x="360" y="380" textAnchor="middle" fontSize="17" fill={INK}>Units cannot prove a formula right — but they execute wrong ones on sight.</text>
  </Svg>
);

/* ---------------- Lesson 20: All quantities together ---------------- */

export const EnergyChainMapDiagram: React.FC = () => (
  <Svg title="The complete quantity chain: charge to heat">
    <Arrow id="a2-l20d" />
    {[
      { x: 25, t: 'CHARGE Q', u: 'coulombs (C)', c: AMBER },
      { x: 200, t: 'CURRENT I', u: 'amperes (A)', c: SKY },
      { x: 375, t: 'POWER P', u: 'watts (W)', c: ROSE },
      { x: 550, t: 'ENERGY W', u: 'joules (J)', c: GREEN },
    ].map((b, i) => (
      <g key={i}>
        <rect x={b.x} y="150" width="150" height="95" rx="12" fill={PANEL} stroke={b.c} strokeWidth="2.5" />
        <text x={b.x + 75} y="190" textAnchor="middle" fontSize="18" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={b.x + 75} y="218" textAnchor="middle" fontSize="15.5" fill={DIM}>{b.u}</text>
        {i < 3 && <path d={`M${b.x + 154} 197 H${b.x + 172}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l20d)" />}
      </g>
    ))}
    <text x="187" y="140" textAnchor="middle" fontSize="15.5" fill={DIM}>÷ time</text>
    <text x="362" y="140" textAnchor="middle" fontSize="15.5" fill={DIM}>× voltage</text>
    <text x="537" y="140" textAnchor="middle" fontSize="15.5" fill={DIM}>× time</text>
    {/* voltage feeder */}
    <rect x="375" y="40" width="150" height="60" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="450" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>VOLTAGE V</text>
    <text x="450" y="88" textAnchor="middle" fontSize="14.5" fill={DIM}>joules per coulomb</text>
    <path d="M450 100 V145" stroke={VIOLET} strokeWidth="4" markerEnd="url(#a2-l20d)" />
    {/* heat sink */}
    <path d="M625 245 V300" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l20d)" />
    <text x="625" y="330" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>in a resistor: HEAT</text>
    <text x="360" y="385" textAnchor="middle" fontSize="17.5" fill={INK}>Every quantity in Chapter 2 is one arrow in this single chain.</text>
  </Svg>
);

export const CoulombJourneyDiagram: React.FC = () => (
  <Svg title="One coulomb's journey: the energy balance at each stop">
    <Arrow id="a2-l20p" />
    {[
      { x: 30, w: 130, t: 'BATTERY', e: '+12 J', bal: 'balance 12 J', c: GREEN },
      { x: 185, w: 110, t: 'WIRE', e: '−0 J', bal: 'balance 12 J', c: SKY },
      { x: 320, w: 120, t: 'LAMP', e: '−9 J', bal: 'balance 3 J', c: AMBER },
      { x: 465, w: 120, t: 'MOTOR', e: '−3 J', bal: 'balance 0 J', c: ROSE },
      { x: 610, w: 90, t: 'RETURN', e: 'refill', bal: 'back to start', c: VIOLET },
    ].map((s, i) => (
      <g key={i}>
        <rect x={s.x} y="120" width={s.w} height="130" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2.5" />
        <text x={s.x + s.w / 2} y="155" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={s.c}>{s.t}</text>
        <text x={s.x + s.w / 2} y="190" textAnchor="middle" fontSize="18" fill={INK}>{s.e}</text>
        <text x={s.x + s.w / 2} y="222" textAnchor="middle" fontSize="14.5" fill={DIM}>{s.bal}</text>
        {i < 4 && <path d={`M${s.x + s.w + 3} 185 H${s.x + s.w + 22}`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l20p)" />}
      </g>
    ))}
    <text x="360" y="80" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Ride along with a single coulomb</text>
    <text x="360" y="300" textAnchor="middle" fontSize="17" fill={DIM}>The coulomb itself is never spent — it completes the trip thousands of times.</text>
    <text x="360" y="330" textAnchor="middle" fontSize="17" fill={INK}>Only its energy cargo is delivered, exactly 12 J per trip here.</text>
    <text x="360" y="375" textAnchor="middle" fontSize="17" fill={GREEN}>Charge circulates; energy flows one way. That sentence is Chapter 2.</text>
  </Svg>
);
