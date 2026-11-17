import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lesson 1 (DMM architecture & dual-slope ADC).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): complete labels with
 * the lesson's own numbers only, formula panels with worked lines taken ONLY
 * from the lesson text / worked example / mathematical model / captions,
 * §8 graph rules for the dual-slope ramp, §12 honesty notes, bench-panel
 * palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). Slate palette eliminated.
 * viewBox is 720 wide; label fonts >= 15.5 keep text readable on phones.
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

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 560, children }) => (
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

const FlowBlock: React.FC<{ x: number; y: number; t: string; l1: string; l2: string; c: string }> = ({ x, y, t, l1, l2, c }) => (
  <g>
    <rect x={x} y={y} width="210" height="118" rx="12" fill={PANEL} stroke={c} strokeWidth="2.5" />
    <text x={x + 105} y={y + 36} textAnchor="middle" fontSize="16.5" fontWeight="700" fill={c}>{t}</text>
    <text x={x + 105} y={y + 66} textAnchor="middle" fontSize="15.5" fill={INK}>{l1}</text>
    <text x={x + 105} y={y + 92} textAnchor="middle" fontSize="15.5" fill={DIM}>{l2}</text>
  </g>
);

/* ---------------- Lesson 1: DMM architecture ---------------- */

export const DmmArchitectureDiagram: React.FC = () => (
  <Svg title="Inside a digital multimeter: jacks, protection, range network, dual-slope ADC, controller and display, with the 48 volt jack-mistake fault example" h={768}>
    <Arrow id="ch6a-flow" color={GREEN} />
    <Title>Inside a DMM: one signal path, five guardians</Title>
    {/* flow row 1 */}
    <FlowBlock x={24} y={72} t="1 · INPUT JACKS" l1="COM (black) · always" l2="VΩ/Hz · mA/µA · 10 A" c={COPPER} />
    <FlowBlock x={255} y={72} t="2 · PROTECTION" l1="HRC fuses · MOV · PTC" l2="guards every range" c={ROSE} />
    <FlowBlock x={486} y={72} t="3 · RANGE NETWORK" l1="10 MΩ divider ladder" l2="shunts 0.01 Ω – 100 Ω" c={SKY} />
    <path d="M238 131 H247" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <path d="M469 131 H478" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    {/* flow row 2 (snake back) */}
    <FlowBlock x={486} y={232} t="4 · DUAL-SLOPE ADC" l1="integrate · then count" l2="input scaled to 0–200 mV" c={VIOLET} />
    <FlowBlock x={255} y={232} t="5 · CONTROLLER" l1="auto-range · maths" l2="drives the annunciators" c={EMERALD} />
    <FlowBlock x={24} y={232} t="6 · DISPLAY" l1="counts + units shown" l2="4.5-digit reading" c={COPPER} />
    <path d="M591 194 V224" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <path d="M478 291 H469" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <path d="M247 291 H238" stroke={GREEN} strokeWidth="4" markerEnd="url(#ch6a-flow)" />
    <text x="360" y="222" textAnchor="middle" fontSize="15.5" fill={DIM}>the rotary switch reconfigures the whole front end — mode AND jack both matter</text>
    {/* three measurement engines */}
    <text x="24" y="392" fontSize="16.5" fontWeight="700" fill={SKY}>THE THREE MEASUREMENT ENGINES (LESSON VALUES)</text>
    <g>
      <rect x="24" y="406" width="210" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="129" y="436" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>VOLTMETER</text>
      <text x="129" y="464" textAnchor="middle" fontSize="15.5" fill={INK}>10 MΩ ladder in</text>
      <text x="129" y="490" textAnchor="middle" fontSize="15.5" fill={DIM}>parallel — gentle touch</text>
    </g>
    <g>
      <rect x="255" y="406" width="210" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="360" y="436" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>AMMETER</text>
      <text x="360" y="464" textAnchor="middle" fontSize="15.5" fill={INK}>V = I × R_shunt</text>
      <text x="360" y="490" textAnchor="middle" fontSize="15.5" fill={DIM}>mA jack fused &lt; 400 mA</text>
    </g>
    <g>
      <rect x="486" y="406" width="210" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
      <text x="591" y="436" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>OHMMETER</text>
      <text x="591" y="464" textAnchor="middle" fontSize="15.5" fill={INK}>I_ref 1 µA – 1 mA</text>
      <text x="591" y="490" textAnchor="middle" fontSize="15.5" fill={DIM}>R = V_measured / I_ref</text>
    </g>
    <text x="360" y="552" textAnchor="middle" fontSize="15.5" fill={DIM}>Diode test forces 1.0 mA and reads the drop · continuity beeps below ≈ 30–50 Ω</text>
    <FormulaPanel
      y={572}
      header="FORMULA + FAULT EXAMPLE — THE JACKS ARE HARDWIRED, THE DIAL IS NOT"
      lines={[
        { t: 'Shunt law: V = I × R_shunt — every current range is a voltmeter across a shunt', c: DIM },
        { t: 'Worked fault: red lead left in 10 A jack across a 48.0 V rail (R_b = 0.050 Ω):', b: true },
        { t: 'I_fault = 48.0 V / (0.010 Ω + 0.050 Ω) = 800 A · P = 800² × 0.010 Ω = 6.4 kW' },
      ]}
    />
    <text x="24" y="730" fontSize="15.5" fill={ROSE}>Dial set to Volts does NOT save you: in the 10 A jack the shunt is across the probes.</text>
    <text x="24" y="756" fontSize="15.5" fill={DIM}>Correct for 48 V: black in COM, red in V/Ω/Hz, dial on DC Volts.</text>
  </Svg>
);

export const DualSlopeDiagram: React.FC = () => (
  <Svg title="Dual-slope conversion graph: integrator output versus time, fixed 100 millisecond run-up of 20000 counts, then run-down of 12450 counts giving 1.2450 volts" h={668}>
    <Title>Dual-slope: charge for a fixed time, then time the fall</Title>
    {/* axes: origin (110,330), peak (350,140), zero again (560,330) */}
    <line x1="110" y1="86" x2="110" y2="330" stroke={LINE} strokeWidth="2.5" />
    <line x1="110" y1="330" x2="660" y2="330" stroke={LINE} strokeWidth="2.5" />
    <text x="58" y="208" fontSize="15.5" fill={DIM} transform="rotate(-90 58 208)" textAnchor="middle">V_cap output</text>
    <text x="660" y="358" textAnchor="end" fontSize="15.5" fill={DIM}>time t (ms) →</text>
    <line x1="110" y1="140" x2="660" y2="140" stroke={LINE} strokeWidth="1" strokeDasharray="3 6" opacity="0.5" />
    {/* ramps */}
    <line x1="110" y1="330" x2="350" y2="140" stroke={SKY} strokeWidth="3.5" />
    <line x1="350" y1="140" x2="560" y2="330" stroke={COPPER} strokeWidth="3.5" />
    <line x1="350" y1="140" x2="350" y2="330" stroke={LINE} strokeWidth="1.8" strokeDasharray="6 5" />
    <line x1="560" y1="140" x2="560" y2="330" stroke={LINE} strokeWidth="1.8" strokeDasharray="6 5" />
    <circle cx="350" cy="140" r="6.5" fill={COPPER} stroke={DARK} strokeWidth="2" />
    <text x="362" y="128" fontSize="15.5" fill={INK}>peak ∝ V_in × T₁ / (RC)</text>
    <text x="118" y="106" fontSize="15.5" fill={DIM}>0 V at start</text>
    {/* phase brackets */}
    <path d="M110 372 H350" stroke={SKY} strokeWidth="2.5" />
    <path d="M350 372 H560" stroke={COPPER} strokeWidth="2.5" />
    <text x="200" y="398" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>PHASE 1 · RUN-UP: integrate V_in</text>
    <text x="200" y="422" textAnchor="middle" fontSize="15.5" fill={DIM}>T₁ = 100 ms fixed · N₁ = 20,000 counts</text>
    <text x="490" y="398" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>PHASE 2 · RUN-DOWN: −V_ref</text>
    <text x="490" y="422" textAnchor="middle" fontSize="15.5" fill={DIM}>count until zero · N₂ = 12,450</text>
    <text x="360" y="452" textAnchor="middle" fontSize="15.5" fill={DIM}>T₁ = five full 50 Hz cycles (5 × 20 ms) — mains hum integrates to zero</text>
    {/* how to read */}
    <rect x="24" y="466" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="490" textAnchor="middle" fontSize="15.5" fill={INK}>HOW TO READ: the up-ramp height is set by V_in; the down-ramp TIME is the answer.</text>
    <text x="360" y="514" textAnchor="middle" fontSize="15.5" fill={DIM}>A bigger input charges higher, so the counted run-down takes longer.</text>
    <FormulaPanel
      y={538}
      header="FORMULA — DUAL-SLOPE: V_in = V_ref × (T₂ / T₁) = V_ref × (N₂ / N₁)"
      lines={[
        { t: 'Worked (model): V_in = 2.000 V × (12,450 / 20,000) = 2.000 × 0.6225', b: true },
        { t: 'V_in = 1.2450 V — a 4.5-digit precision reading; R and C cancel out.' },
      ]}
    />
    <text x="24" y="656" fontSize="15.5" fill={DIM}>§12 note: magnitude drawn — the real (inverting) integrator ramps negative.</text>
  </Svg>
);
