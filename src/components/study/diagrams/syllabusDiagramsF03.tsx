import React from 'react';

/**
 * Syllabus Folder 03 (Circuit Analysis) —
 * original SVG diagrams for the folder’s syllabus-only lesson, drawn to the
 * same professional standard as syllabusDiagramsF09 / F01F02: proper
 * symbols, complete labels with ONLY each lesson's own values, formula
 * panels with the lesson's numbers substituted, in-diagram titles, and
 * the bench-panel palette (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA
 * ink, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399, sky #38BDF8,
 * wire #B9D6C6). viewBox is 720 wide; label fonts >= 15 keep text
 * readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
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

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

/** IEC resistor on a vertical wire at x, centred on cy. */
const ResistorV: React.FC<{ x: number; cy: number; h?: number }> = ({ x, cy, h = 80 }) => (
  <rect x={x - 15} y={cy - h / 2} width="30" height={h} fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** IEC resistor on a horizontal wire at y, centred on cx. */
const ResistorH: React.FC<{ cx: number; y: number; w?: number }> = ({ cx, y, w = 80 }) => (
  <rect x={cx - w / 2} y={y - 15} width={w} height="30" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/** Battery cell pair (long plate = +, short thick plate = −), vertical. */
const BatteryV: React.FC<{ x: number; yTop: number; yBot: number }> = ({ x, yTop, yBot }) => {
  const mid = (yTop + yBot) / 2;
  return (
    <g stroke={INK} fill="none">
      <path d={`M${x} ${yTop} V${mid - 8}`} stroke={WIRE} strokeWidth="3" />
      <path d={`M${x - 34} ${mid - 8} H${x + 34}`} strokeWidth="3.5" />
      <path d={`M${x - 16} ${mid + 10} H${x + 16}`} strokeWidth="7" />
      <path d={`M${x} ${mid + 10} V${yBot}`} stroke={WIRE} strokeWidth="3" />
    </g>
  );
};

/* ============ Folder 03: Thévenin divider, primary ============ */

export const TheveninDividerDiagram: React.FC = () => (
  <Svg title="Voltage divider with load: 12 volts, R1 and R2 both 10 kilo-ohms, load 10 kilo-ohms in parallel with R2, output sagging from 6.0 volts unloaded to 4.0 volts loaded, beside its Thevenin equivalent of 6.0 volts in series with 5 kilo-ohms" h={636}>
    <Title>A divider is a source in disguise — Thévenin proves it</Title>
    <text x="60" y="84" fontSize="15" fontWeight="700" fill={SKY}>THE DIVIDER ITSELF — 12 V case</text>
    <text x="440" y="84" fontSize="15" fontWeight="700" fill={EMERALD}>ITS THÉVENIN EQUIVALENT</text>
    {/* left divider */}
    <BatteryV x={90} yTop={110} yBot={320} />
    <text x="82" y="100" textAnchor="end" fontSize="16" fontWeight="700" fill={COPPER}>+12 V</text>
    <path d="M90 110 H250 M90 320 H410" stroke={WIRE} strokeWidth="3" fill="none" />
    <path d="M250 110 V130 M250 210 V220 M250 220 V230 M250 310 V320" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={250} cy={170} />
    <ResistorV x={250} cy={270} />
    <path d="M250 220 H410 M410 220 V230 M410 310 V320" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={410} cy={270} />
    <Dot cx={250} cy={220} />
    <text x="266" y="176" fontSize="15.5" fontWeight="700" fill={INK}>R1 = 10 kΩ</text>
    <text x="266" y="276" fontSize="15.5" fontWeight="700" fill={INK}>R2 = 10 kΩ</text>
    <text x="426" y="270" fontSize="15.5" fontWeight="700" fill={COPPER}>RL = 10 kΩ (load)</text>
    <text x="234" y="212" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Vout</text>
    <text x="60" y="352" fontSize="15" fill={DIM}>No RL: 6.0 V · with RL: 4.0 V</text>
    {/* equivalence marker */}
    <text x="382" y="150" textAnchor="middle" fontSize="26" fontWeight="700" fill={COPPER}>≡</text>
    <text x="382" y="182" textAnchor="middle" fontSize="15" fill={DIM}>same terminals,</text>
    <text x="382" y="204" textAnchor="middle" fontSize="15" fill={DIM}>same Vout</text>
    {/* right equivalent */}
    <BatteryV x={450} yTop={110} yBot={320} />
    <path d="M450 110 H520 M600 110 H640 M450 320 H640" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorH cx={560} y={110} />
    <text x="560" y="142" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={INK}>Rth = 5 kΩ in series</text>
    <path d="M640 110 V230 M640 310 V320" stroke={WIRE} strokeWidth="3" fill="none" />
    <ResistorV x={640} cy={270} />
    <Dot cx={640} cy={170} />
    <text x="624" y="176" textAnchor="end" fontSize="15.5" fontWeight="700" fill={SKY}>Vout</text>
    <text x="624" y="302" textAnchor="end" fontSize="15.5" fontWeight="700" fill={COPPER}>RL = 10 kΩ</text>
    <text x="440" y="352" fontSize="15" fill={DIM}>Vth = 6.0 V — predicts every load</text>
    <FormulaPanel
      y={378}
      header="THÉVENIN — Vth = Vin × R2/(R1+R2) · Rth = R1 ∥ R2 · Vout = Vth × RL/(Rth+RL)"
      lines={[
        { t: 'Vth = 12 V × 10k/(10k+10k) = 6.0 V · Rth = 10k ∥ 10k = 5 kΩ', b: true },
        { t: 'Loaded: Vout = 6.0 × 10k/(5k+10k) = 4.0 V — a third of the voltage, gone.' },
        { t: 'Bench build (10 V): open 5.00 V → RL 10 kΩ: 3.33 V → RL 100 kΩ: 4.76 V.', c: DIM },
        { t: 'Practice check: R1 = R2 = 20 kΩ → Rth = 20k ∥ 20k = 10 kΩ.', c: DIM },
      ]}
    />
    <text x="24" y="596" fontSize="15" fill={DIM}>Maximum power lands in the load when RL = Rth — at only 50% efficiency (Go Deeper, Level 4).</text>
    <text x="24" y="620" fontSize="15" fill={DIM}>For a stiff output you want the opposite corner: RL ≫ Rth, so the sag stays tiny.</text>
  </Svg>
);

/* ============ Folder 03: loading sag curve, process ============ */

export const LoadingSagDiagram: React.FC = () => (
  <Svg title="Loading sag curve for the 10 volt bench divider: output voltage against load resistance, 3.33 volts at 10 kilo-ohms and 4.76 volts at 100 kilo-ohms, approaching the 5.00 volt open-circuit Thevenin voltage" h={572}>
    <Title>The sag curve: heavier load (smaller RL), deeper sag</Title>
    {/* asymptote */}
    <path d="M150 120 H640" stroke={COPPER} strokeWidth="2" strokeDasharray="7 5" />
    <text x="150" y="106" fontSize="15.5" fontWeight="700" fill={COPPER}>Vth = 5.00 V — open circuit (RL = ∞, nothing connected)</text>
    {/* axes: x 150..640 = RL 0..100 kΩ, y 380..120 = V 0..5 */}
    <path d="M150 120 V380 H640" fill="none" stroke={LINE} strokeWidth="2.5" />
    <text x="138" y="124" textAnchor="end" fontSize="15" fill={DIM}>5 V</text>
    <text x="138" y="254" textAnchor="end" fontSize="15" fill={DIM}>2.5 V</text>
    <text x="138" y="384" textAnchor="end" fontSize="15" fill={DIM}>0</text>
    <text x="52" y="254" fontSize="15" fill={DIM} transform="rotate(-90 52 254)" textAnchor="middle">Vout (V) — bench divider, 10 V in</text>
    <text x="150" y="408" fontSize="15" fill={DIM}>0</text>
    <text x="199" y="408" textAnchor="middle" fontSize="15" fill={DIM}>10 kΩ</text>
    <text x="396" y="408" textAnchor="middle" fontSize="15" fill={DIM}>50 kΩ</text>
    <text x="640" y="408" textAnchor="middle" fontSize="15" fill={DIM}>100 kΩ</text>
    <text x="470" y="434" fontSize="15" fill={DIM}>load resistance RL → (bigger RL = lighter load)</text>
    {/* curve through (0,0) (2k,1.43) (5k,2.5) (10k,3.33) (20k,4.0) (50k,4.545) (100k,4.76) */}
    <path d="M150 380 L160 306 L175 250 L199 207 L249 172 L396 144 L640 133" fill="none" stroke={SKY} strokeWidth="3.5" />
    <path d="M199 207 V380 M640 133 V380" stroke={LINE} strokeWidth="1.8" strokeDasharray="5 4" />
    <Dot cx={199} cy={207} />
    <Dot cx={640} cy={133} color={GREEN} />
    <text x="215" y="196" fontSize="15.5" fontWeight="700" fill={INK}>RL = 10 kΩ → 3.33 V</text>
    <text x="215" y="220" fontSize="15" fill={DIM}>RL = 2 × Rth — deep sag (Measure It)</text>
    <text x="632" y="160" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>RL = 100 kΩ → 4.76 V</text>
    <text x="632" y="184" textAnchor="end" fontSize="15" fill={DIM}>RL = 20 × Rth — sag down to 0.24 V</text>
    <FormulaPanel
      y={452}
      header="WHY IT SAGS — the load parallels R2, so R1 drops more"
      lines={[
        { t: 'R2_eff = R2 ∥ RL = 10k ∥ 10k = 5 kΩ → the divider ratio itself falls.', b: true },
        { t: 'Fixes (Troubleshoot It): lower R1/R2, or buffer with an op-amp follower.', c: DIM },
      ]}
    />
  </Svg>
);
