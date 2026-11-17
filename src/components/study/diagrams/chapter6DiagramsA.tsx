import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lesson 1 (DMM architecture & the dual-slope ADC).
 * Block names follow the lesson's own architecture description; dark reader palette.
 * viewBox is 720 wide; font sizes >= 15 keep labels readable at phone width.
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

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 420, children }) => (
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
const Block: React.FC<{ x: number; y: number; w: number; h: number; t: string; s?: string; c?: string }> = ({ x, y, w, h, t, s, c = SKY }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={PANEL} stroke={c} strokeWidth="2.5" />
    <text x={x + w / 2} y={y + (s ? h / 2 - 4 : h / 2 + 6)} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>{t}</text>
    {s && <text x={x + w / 2} y={y + h / 2 + 20} textAnchor="middle" fontSize="14" fill={DIM}>{s}</text>}
  </g>
);

/* ---------------- Lesson 1: DMM architecture ---------------- */

export const DmmArchitectureDiagram: React.FC = () => (
  <Svg title="Inside a digital multimeter: jacks, protection, range switching, dual-slope converter, display" h={460}>
    <Arrow id="ch6a-flow" color={GREEN} />
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One signal path, five guardians</text>
    <Block x={30} y={90} w={150} h={76} t="INPUT JACKS" s="COM · VΩ · mA · 10 A" c={AMBER} />
    <Block x={225} y={90} w={150} h={76} t="PROTECTION" s="fuses · MOV · PTC" c={ROSE} />
    <Block x={420} y={90} w={150} h={76} t="RANGE NETWORK" s="divider · shunts" c={SKY} />
    <Block x={420} y={230} w={150} h={76} t="DUAL-SLOPE ADC" s="integrate · count" c={VIOLET} />
    <Block x={225} y={230} w={150} h={76} t="CONTROLLER" s="auto-range · math" c={GREEN} />
    <Block x={30} y={230} w={150} h={76} t="DISPLAY" s="counts + annunciators" c={AMBER} />
    {[180, 375].map((x, i) => (
      <path key={i} d={`M${x} 128 H${x + 37}`} stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    ))}
    <path d="M495 166 V222" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <path d="M420 268 H383" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <path d="M225 268 H188" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <text x="706" y="120" textAnchor="end" fontSize="15" fill={DIM}>the rotary switch</text>
    <text x="706" y="142" textAnchor="end" fontSize="15" fill={DIM}>reconfigures</text>
    <text x="706" y="164" textAnchor="end" fontSize="15" fill={DIM}>the front end</text>
    <rect x="90" y="356" width="540" height="70" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="360" y="384" textAnchor="middle" fontSize="16" fill={INK}>The meter is floating: COM may sit hundreds of volts from earth.</text>
    <text x="360" y="410" textAnchor="middle" fontSize="16" fill={GREEN}>Isolation between the input path and the display is a safety feature, not a luxury.</text>
  </Svg>
);

export const DualSlopeDiagram: React.FC = () => (
  <Svg title="Dual-slope conversion: fixed-time integration of the input, then timed discharge with a reference" h={440}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Dual-slope: measure by charging, then timing the fall</text>
    {/* axes */}
    <line x1="110" y1="90" x2="110" y2="300" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="300" x2="660" y2="300" stroke={LINE} strokeWidth="2.5" />
    <text x="60" y="195" fontSize="15.5" fill={DIM} transform="rotate(-90 60 195)" textAnchor="middle">integrator output</text>
    {/* phase 1: ramp up for fixed T1 (100 ms) */}
    <line x1="110" y1="300" x2="330" y2="130" stroke={SKY} strokeWidth="3.5" />
    {/* phase 2: ramp down with -Vref, time T2 proportional to Vin */}
    <line x1="330" y1="130" x2="520" y2="300" stroke={AMBER} strokeWidth="3.5" />
    <line x1="330" y1="130" x2="330" y2="300" stroke={LINE} strokeWidth="1.8" strokeDasharray="6 5" />
    <line x1="520" y1="130" x2="520" y2="300" stroke={LINE} strokeWidth="1.8" strokeDasharray="6 5" />
    <text x="220" y="330" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>PHASE 1 · integrate V_in</text>
    <text x="220" y="354" textAnchor="middle" fontSize="14.5" fill={DIM}>fixed time T₁ = 100 ms (rejects 50 Hz hum)</text>
    <text x="425" y="330" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>PHASE 2 · discharge with −V_ref</text>
    <text x="425" y="354" textAnchor="middle" fontSize="14.5" fill={DIM}>counter runs until zero: T₂ ∝ V_in</text>
    <text x="345" y="118" fontSize="15" fill={INK}>peak ∝ V_in × T₁</text>
    <rect x="120" y="378" width="480" height="46" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="360" y="407" textAnchor="middle" fontSize="16" fill={GREEN}>Reading = V_ref × (T₂ / T₁) — R and C cancel out of the answer.</text>
  </Svg>
);
