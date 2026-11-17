import React from 'react';

/**
 * Chapter 7 original SVG diagrams — Case study (automotive shared-ground fault).
 * Numbers are the case study's own: 20 A fan current, 0.025 Ω shared segment, +0.50 V offset.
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
const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 14} y1={y + 10} x2={x + 14} y2={y + 10} />
    <line x1={x - 9} y1={y + 16} x2={x + 9} y2={y + 16} />
    <line x1={x - 4} y1={y + 22} x2={x + 4} y2={y + 22} />
  </g>
);

/* ---------------- Case study: shared ground ---------------- */

export const SharedGroundDiagram: React.FC = () => (
  <Svg title="The shared ground segment: fan current lifts the sensor ground by half a volt" h={460}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>One shared wire, two innocent victims</text>
    {/* ECU/sensor branch (top) */}
    <rect x="30" y="80" width="150" height="70" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="105" y="110" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={SKY}>ECU + SENSOR</text>
    <text x="105" y="132" textAnchor="middle" fontSize="14" fill={DIM}>expects 0.00 V ref</text>
    <line x1="180" y1="115" x2="330" y2="115" stroke={SKY} strokeWidth="2.5" />
    <text x="255" y="100" textAnchor="middle" fontSize="14.5" fill={SKY}>sensor ground wire</text>
    {/* fan branch */}
    <rect x="30" y="200" width="150" height="70" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="105" y="230" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>COOLING FAN</text>
    <text x="105" y="252" textAnchor="middle" fontSize="14" fill={DIM}>draws 20 A running</text>
    <line x1="180" y1="235" x2="330" y2="235" stroke={AMBER} strokeWidth="3" />
    <path d="M300 224 H336" stroke={AMBER} strokeWidth="3.5" markerEnd="url(#ch7b-fan)" />
    <Arrow id="ch7b-fan" color={AMBER} />
    <text x="248" y="208" textAnchor="middle" fontSize="14.5" fill={AMBER}>fan ground wire · 20 A →</text>
    {/* junction and shared segment */}
    <circle cx="345" cy="175" r="9" fill={ROSE} stroke="#0f172a" strokeWidth="2" />
    <line x1="330" y1="115" x2="345" y2="166" stroke={SKY} strokeWidth="2.5" />
    <line x1="330" y1="235" x2="345" y2="184" stroke={AMBER} strokeWidth="3" />
    <text x="352" y="160" fontSize="15" fontWeight="700" fill={ROSE}>splice S</text>
    <line x1="345" y1="184" x2="345" y2="300" stroke={ROSE} strokeWidth="4" />
    <rect x="316" y="216" width="58" height="40" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="345" y="242" textAnchor="middle" fontSize="14.5" fontWeight="700" fill={ROSE}>0.025 Ω</text>
    <text x="470" y="230" fontSize="15" fill={ROSE}>SHARED segment: corroded splice</text>
    <text x="470" y="254" fontSize="15" fill={ROSE}>+ long thin wire to the chassis bolt</text>
    <Gnd x={345} y={300} />
    <text x="345" y="352" textAnchor="middle" fontSize="14.5" fill={DIM}>chassis / battery − (true 0 V)</text>
    {/* the consequence */}
    <rect x="420" y="80" width="280" height="110" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="560" y="108" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>WHEN THE FAN RUNS</text>
    <text x="560" y="136" textAnchor="middle" fontSize="15" fill={INK}>ΔV = 20 A × 0.025 Ω = +0.50 V</text>
    <text x="560" y="162" textAnchor="middle" fontSize="15" fill={INK}>sensor "ground" floats at 0.50 V</text>
    <text x="560" y="186" textAnchor="middle" fontSize="14.5" fill={DIM}>every reading shifts — phantom codes</text>
    <text x="360" y="404" textAnchor="middle" fontSize="16" fill={INK}>The sensor and ECU are perfect. Their shared piece of "ground" is a 0.025 Ω resistor</text>
    <text x="360" y="428" textAnchor="middle" fontSize="16" fill={INK}>carrying somebody else's 20 A — ground is a circuit, not a place.</text>
  </Svg>
);

export const StarFixDiagram: React.FC = () => (
  <Svg title="The fix in three panels: find the drop, separate the returns, verify under load" h={430}>
    <text x="360" y="40" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Find it, split it, prove it</text>
    {/* Panel 1: find */}
    <rect x="20" y="70" width="215" height="230" rx="12" fill="none" stroke={ROSE} strokeWidth="2" />
    <text x="127" y="98" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>1 · FIND (loaded test)</text>
    <text x="127" y="140" textAnchor="middle" fontSize="14.5" fill={INK}>Fan ON, loads live.</text>
    <text x="127" y="168" textAnchor="middle" fontSize="14.5" fill={INK}>DMM: sensor GND pin</text>
    <text x="127" y="192" textAnchor="middle" fontSize="14.5" fill={INK}>to battery − post.</text>
    <text x="127" y="238" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>reads 0.50 V ✗</text>
    <text x="127" y="268" textAnchor="middle" fontSize="13.5" fill={DIM}>a good ground reads &lt; 0.05 V</text>
    {/* Panel 2: separate */}
    <rect x="252" y="70" width="215" height="230" rx="12" fill="none" stroke={AMBER} strokeWidth="2" />
    <text x="359" y="98" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={AMBER}>2 · SEPARATE (star)</text>
    <line x1="300" y1="150" x2="330" y2="200" stroke={SKY} strokeWidth="2.5" />
    <line x1="418" y1="150" x2="388" y2="200" stroke={AMBER} strokeWidth="2.5" />
    <circle cx="359" cy="208" r="8" fill={AMBER} stroke="#0f172a" strokeWidth="2" />
    <line x1="359" y1="216" x2="359" y2="248" stroke={INK} strokeWidth="2.5" />
    <Gnd x={359} y={248} />
    <text x="296" y="140" fontSize="13.5" fill={SKY}>sensor</text>
    <text x="398" y="140" fontSize="13.5" fill={AMBER}>fan</text>
    <text x="359" y="292" textAnchor="middle" fontSize="13.5" fill={DIM}>each return gets its OWN wire home</text>
    {/* Panel 3: verify */}
    <rect x="484" y="70" width="215" height="230" rx="12" fill="none" stroke={GREEN} strokeWidth="2" />
    <text x="591" y="98" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>3 · VERIFY (same test)</text>
    <text x="591" y="140" textAnchor="middle" fontSize="14.5" fill={INK}>Fan ON again.</text>
    <text x="591" y="168" textAnchor="middle" fontSize="14.5" fill={INK}>Same two probe points.</text>
    <text x="591" y="238" textAnchor="middle" fontSize="19" fontWeight="700" fill={GREEN}>reads 0.01 V ✓</text>
    <text x="591" y="268" textAnchor="middle" fontSize="13.5" fill={DIM}>phantom codes gone, fan still runs</text>
    <text x="360" y="344" textAnchor="middle" fontSize="16" fill={INK}>Voltage-drop testing under load found in minutes what an ohmmeter (power off)</text>
    <text x="360" y="370" textAnchor="middle" fontSize="16" fill={INK}>would have sworn was a perfect 0.0 Ω ground.</text>
    <text x="360" y="402" textAnchor="middle" fontSize="15" fill={DIM}>Star grounding: high-current and sensitive returns meet only at the source.</text>
  </Svg>
);
