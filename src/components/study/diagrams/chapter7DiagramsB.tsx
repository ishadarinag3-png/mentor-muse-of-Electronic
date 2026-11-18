import React from 'react';

/**
 * Chapter 7 original SVG diagrams — Case study (automotive shared-ground
 * fault & star-ground fix). PROFESSIONAL SCHEMATIC STANDARD (Knight,
 * 2026-11-17): complete labels with the case study's own numbers only
 * (fan 20.0 A, shared wire 0.025 Ω / 2.5 m, offset +0.500 V; worked example
 * ABS pump 35.0 A × 0.065 Ω = 2.275 V), formula panels with worked lines,
 * wrong/right ground-topology panels, §12 honesty notes, bench-panel
 * palette (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399). Slate palette eliminated.
 * viewBox is 720 wide; fonts >= 16 units.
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
    <rect x="24" y={y} width="672" height={44 + lines.length * 26} rx="10" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="44" y={y + 28} fontSize="16" fontWeight="700" fill={COPPER}>{header}</text>
    {lines.map((l, i) => (
      <text key={i} x="44" y={y + 58 + i * 26} fontSize="16" fontWeight={l.b ? 700 : 400} fill={l.c ?? INK}>{l.t}</text>
    ))}
  </g>
);

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={INK} strokeWidth="2.5">
    <line x1={x} y1={y} x2={x} y2={y + 10} />
    <line x1={x - 15} y1={y + 10} x2={x + 15} y2={y + 10} />
    <line x1={x - 10} y1={y + 17} x2={x + 10} y2={y + 17} />
    <line x1={x - 5} y1={y + 24} x2={x + 5} y2={y + 24} />
  </g>
);

/* ---------------- Case study: shared ground (WRONG) ---------------- */

export const SharedGroundDiagram: React.FC = () => (
  <Svg title="Shared ground fault: fan 20 amps and the throttle sensor share one 0.025 ohm 2.5 metre ground wire, lifting the sensor ground by 0.50 volts so the ECU reads 1.00 volt instead of 0.50 volt" h={836}>
    <Arrow id="ch7b-fan" color={COPPER} />
    <Arrow id="ch7b-sig" color={SKY} />
    <Title>✗ SHARED GROUND — one wire carries somebody else's 20 A</Title>
    {/* battery + top rail */}
    <rect x="24" y="86" width="140" height="86" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="94" y="116" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>BT1 · 12 V</text>
    <text x="94" y="142" textAnchor="middle" fontSize="16" fill={INK}>+ rail (top)</text>
    <text x="94" y="164" textAnchor="middle" fontSize="16" fill={DIM}>− = true 0 V</text>
    <line x1="164" y1="100" x2="660" y2="100" stroke={WIRE} strokeWidth="3.5" />
    <text x="400" y="84" textAnchor="middle" fontSize="16" fill={DIM}>+12 V supply rail — fan and sensor both fed from here</text>
    {/* fan branch */}
    <line x1="250" y1="100" x2="250" y2="140" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="250" cy="176" r="36" fill={PANEL} stroke={COPPER} strokeWidth="2.5" />
    <text x="250" y="172" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>FAN</text>
    <text x="250" y="196" textAnchor="middle" fontSize="16" fill={INK}>M · 20.0 A</text>
    <text x="250" y="232" textAnchor="middle" fontSize="16" fill={DIM}>radiator cooling fan</text>
    <line x1="250" y1="212" x2="250" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <path d="M262 250 V306" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch7b-fan)" />
    <text x="278" y="282" fontSize="16" fill={COPPER}>20.0 A ↓</text>
    {/* sensor branch */}
    <line x1="470" y1="100" x2="470" y2="140" stroke={WIRE} strokeWidth="3.5" />
    <rect x="386" y="140" width="168" height="86" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="470" y="170" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>TPS SENSOR</text>
    <text x="470" y="196" textAnchor="middle" fontSize="16" fill={INK}>true output 0.50 V</text>
    <text x="470" y="218" textAnchor="middle" fontSize="16" fill={DIM}>range 0.50–4.50 V</text>
    <line x1="470" y1="226" x2="470" y2="330" stroke={WIRE} strokeWidth="3" />
    <text x="484" y="282" fontSize="16" fill={SKY}>sensor return · µA only</text>
    {/* signal wire to ECU */}
    <line x1="554" y1="162" x2="600" y2="162" stroke={SKY} strokeWidth="3" markerEnd="url(#ch7b-sig)" />
    <rect x="600" y="126" width="96" height="110" rx="10" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="648" y="156" textAnchor="middle" fontSize="16" fontWeight="700" fill={VIOLET}>ECU</text>
    <text x="648" y="182" textAnchor="middle" fontSize="16" fill={INK}>ADC reads</text>
    <text x="648" y="208" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>1.00 V ✗</text>
    <text x="648" y="230" textAnchor="middle" fontSize="16" fill={DIM}>DTC P0121</text>
    <text x="600" y="112" fontSize="16" fill={SKY}>signal →</text>
    {/* splice junction + shared segment */}
    <line x1="250" y1="330" x2="470" y2="330" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="360" cy="330" r="7" fill={ROSE} stroke={DARK} strokeWidth="2" />
    <text x="378" y="322" fontSize="16" fontWeight="700" fill={ROSE}>SPLICE S — both returns join HERE</text>
    <text x="378" y="348" fontSize="16" fill={DIM}>below here: ONE shared wire</text>
    <line x1="360" y1="330" x2="360" y2="366" stroke={ROSE} strokeWidth="4" />
    <rect x="338" y="366" width="44" height="72" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="396" y="394" fontSize="16" fontWeight="700" fill={ROSE}>R_wire = 0.025 Ω · 2.5 m shared harness</text>
    <text x="396" y="420" fontSize="16" fill={ROSE}>drop across it: +0.50 V (fan ON)</text>
    <line x1="360" y1="438" x2="360" y2="486" stroke={ROSE} strokeWidth="4" />
    <Gnd x={360} y={486} />
    <text x="360" y="538" textAnchor="middle" fontSize="16" fill={DIM}>TP2 · battery − / chassis — true 0 V</text>
    <text x="120" y="394" fontSize="16" fontWeight="700" fill={GREEN}>TP1 · sensor GND pin</text>
    <text x="120" y="420" fontSize="16" fill={INK}>DMM TP1→TP2 (fan ON):</text>
    <text x="120" y="446" fontSize="17" fontWeight="700" fill={ROSE}>reads +0.50 V ✗</text>
    <FormulaPanel
      y={556}
      header="FORMULA — COMMON-IMPEDANCE COUPLING: V_read = V_true + I · R"
      lines={[
        { t: 'Offset: V_offset = I_fan × R_wire = 20.0 A × 0.025 Ω = +0.500 V', b: true },
        { t: 'ECU sees: V_read = 0.500 V + 0.500 V = 1.000 V (100% false shift)' },
        { t: 'Worked ex. (brake): 35.0 A × 0.065 Ω = 2.275 V → 2,275 PSI false' },
      ]}
    />
    <text x="24" y="798" fontSize="16" fill={INK}>The sensor and ECU are perfect. Their shared “ground” is a resistor.</text>
    <text x="24" y="824" fontSize="16" fill={DIM}>§12 note: DC steady state; harness treated as purely resistive.</text>
  </Svg>
);

/* ---------------- Case study: star fix (process: find / split / prove) ---------------- */

export const StarFixDiagram: React.FC = () => (
  <Svg title="Star ground fix in three steps: find the 0.50 volt drop under load, separate the fan and sensor returns so they meet only at the battery, verify the same test reads under 1 millivolt" h={810}>
    <Title>Find it, split it, prove it — the star-ground fix</Title>
    {/* Panel 1: find */}
    <rect x="20" y="70" width="215" height="216" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="127" y="100" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>1 · FIND (loaded)</text>
    <text x="127" y="138" textAnchor="middle" fontSize="16" fill={INK}>Fan ON, loads live.</text>
    <text x="127" y="164" textAnchor="middle" fontSize="16" fill={INK}>DMM: sensor GND pin</text>
    <text x="127" y="190" textAnchor="middle" fontSize="16" fill={INK}>to battery − post.</text>
    <text x="127" y="230" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>reads 0.50 V ✗</text>
    <text x="127" y="260" textAnchor="middle" fontSize="16" fill={DIM}>fault if &gt; 50 mV</text>
    {/* Panel 2: separate */}
    <rect x="252" y="70" width="215" height="216" rx="12" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="359" y="100" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>2 · SEPARATE (star)</text>
    <line x1="302" y1="140" x2="338" y2="196" stroke={SKY} strokeWidth="3" />
    <line x1="416" y1="140" x2="380" y2="196" stroke={COPPER} strokeWidth="3" />
    <circle cx="359" cy="204" r="7" fill={COPPER} stroke={DARK} strokeWidth="2" />
    <line x1="359" y1="211" x2="359" y2="238" stroke={WIRE} strokeWidth="3" />
    <Gnd x={359} y={238} />
    <text x="288" y="132" fontSize="16" fill={SKY}>sensor</text>
    <text x="398" y="132" fontSize="16" fill={COPPER}>fan</text>
    <text x="359" y="278" textAnchor="middle" fontSize="16" fill={DIM}>each return: OWN wire home</text>
    {/* Panel 3: verify */}
    <rect x="484" y="70" width="215" height="216" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="591" y="100" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>3 · VERIFY (same test)</text>
    <text x="591" y="138" textAnchor="middle" fontSize="16" fill={INK}>Fan ON again.</text>
    <text x="591" y="164" textAnchor="middle" fontSize="16" fill={INK}>Same two probe points.</text>
    <text x="591" y="230" textAnchor="middle" fontSize="18" fontWeight="700" fill={GREEN}>reads &lt; 1 mV ✓</text>
    <text x="591" y="260" textAnchor="middle" fontSize="16" fill={DIM}>phantom codes gone</text>
    {/* RIGHT topology: the star wiring itself */}
    <text x="24" y="330" fontSize="16" fontWeight="700" fill={GREEN}>✓ THE FIXED WIRING — RETURNS MEET ONLY AT THE BATTERY</text>
    <rect x="24" y="346" width="672" height="176" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <line x1="150" y1="386" x2="330" y2="440" stroke={COPPER} strokeWidth="3.5" />
    <line x1="570" y1="386" x2="390" y2="440" stroke={SKY} strokeWidth="3" />
    <text x="150" y="376" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>FAN · 20.0 A</text>
    <text x="570" y="376" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>SENSOR · &lt; 1 mA</text>
    <text x="196" y="424" fontSize="16" fill={COPPER}>dedicated heavy wire</text>
    <text x="404" y="424" fontSize="16" fill={SKY}>dedicated clean wire</text>
    <circle cx="360" cy="448" r="8" fill={GREEN} stroke={DARK} strokeWidth="2" />
    <text x="378" y="454" fontSize="16" fontWeight="700" fill={GREEN}>STAR POINT · battery − (only join)</text>
    <line x1="360" y1="456" x2="360" y2="478" stroke={WIRE} strokeWidth="3" />
    <Gnd x={360} y={478} />
    <text x="360" y="514" textAnchor="middle" fontSize="16" fill={DIM}>no shared segment → no shared I·R drop → no offset</text>
    <FormulaPanel
      y={538}
      header="FORMULA — WHY THE STAR KILLS THE OFFSET"
      lines={[
        { t: 'Clean wire carries sensor current only: V = I × R', b: true },
        { t: 'Worked ex.: 0.001 A × 0.065 Ω = 65 µV (under 0.1 PSI error)' },
        { t: 'Procedure target after rewire: offset under 1 mV, fan ON.' },
      ]}
    />
    <text x="24" y="730" fontSize="16" fill={INK}>An ohmmeter (power OFF) swore the old ground was perfect.</text>
    <text x="24" y="756" fontSize="16" fill={INK}>Only a voltage-drop test UNDER LOAD could see the 0.50 V.</text>
    <text x="24" y="782" fontSize="16" fill={DIM}>Disconnect battery − before modifying vehicle wiring.</text>
  </Svg>
);
