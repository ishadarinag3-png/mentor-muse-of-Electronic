import React from 'react';

/**
 * Syllabus Folder 10 (Power Electronics) — original SVG diagrams for the
 * folder's two syllabus-only lessons, drawn to the same professional
 * standard as syllabusDiagramsF08: proper converter schematics (MOSFET
 * switch, Schottky diode, inductor coil, output capacitor, load), current
 * paths for the switch-ON and switch-OFF intervals, formula panels with
 * ONLY each lesson's own values, in-diagram titles, and the bench-panel
 * palette (#0B2016/#10291C panels, #1E4634 edge, #E6F2EA ink, copper
 * #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399, sky #38BDF8, wire #B9D6C6).
 * viewBox is 720 wide; label fonts >= 15 keep text readable on phones.
 *
 * Derived figures are plain arithmetic on the lessons' own numbers via
 * the lessons' own Go Deeper formulas: with L = 100 µH and f_sw = 50 kHz,
 * ΔIL = 0.58 A in both lessons (buck: (12 − 5) × 0.417 / (L·f); boost:
 * 5 × 0.583 / (L·f)); T = 1 / 50 kHz = 20 µs.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';
const RED = '#F87171';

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

/** Inductor coil along a horizontal wire at height y, from x1 to x2. */
const CoilH: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => {
  const n = 4;
  const seg = (x2 - x1) / n;
  const r = seg / 2;
  let d = `M${x1} ${y}`;
  for (let i = 0; i < n; i++) d += ` a ${r} ${r + 4} 0 0 1 ${seg} 0`;
  return <path d={d} stroke={WIRE} strokeWidth="3.5" fill="none" />;
};

/** Capacitor symbol on a vertical branch at x, wire from yTop to yBot. */
const CapV: React.FC<{ x: number; yTop: number; yBot: number }> = ({ x, yTop, yBot }) => (
  <g>
    <path d={`M${x} ${yTop} V${(yTop + yBot) / 2 - 7}`} stroke={WIRE} strokeWidth="3" />
    <path d={`M${x - 20} ${(yTop + yBot) / 2 - 7} H${x + 20}`} stroke={INK} strokeWidth="3.5" />
    <path d={`M${x - 20} ${(yTop + yBot) / 2 + 7} H${x + 20}`} stroke={INK} strokeWidth="3.5" />
    <path d={`M${x} ${(yTop + yBot) / 2 + 7} V${yBot}`} stroke={WIRE} strokeWidth="3" />
    <text x={x - 30} y={(yTop + yBot) / 2 - 12} fontSize="16" fontWeight="700" fill={COPPER}>+</text>
  </g>
);

const Gnd: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={DIM} strokeWidth="2.5">
    <path d={`M${x - 16} ${y} H${x + 16}`} />
    <path d={`M${x - 10} ${y + 7} H${x + 10}`} />
    <path d={`M${x - 4} ${y + 14} H${x + 4}`} />
  </g>
);

/** Two interval boxes side by side. */
const StateBoxes: React.FC<{ y: number; left: { h: string; lines: string[]; c: string }; right: { h: string; lines: string[]; c: string } }> = ({ y, left, right }) => (
  <g>
    {[{ b: left, x: 24 }, { b: right, x: 364 }].map(({ b, x }, k) => (
      <g key={k}>
        <rect x={x} y={y} width="332" height={52 + b.lines.length * 24} rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={x + 18} y={y + 30} fontSize="15.5" fontWeight="700" fill={b.c}>{b.h}</text>
        {b.lines.map((t, i) => (
          <text key={i} x={x + 18} y={y + 58 + i * 24} fontSize="15" fill={INK}>{t}</text>
        ))}
      </g>
    ))}
  </g>
);

/* ============ Folder 10: buck converter, primary ============ */

export const BuckConverterDiagram: React.FC = () => (
  <Svg title="Buck converter schematic: 12 volt input through an IRLZ44N MOSFET switch whose gate is driven through a high-side bootstrap gate driver stage, not directly by the PWM source, and a 100 microhenry inductor to a 5 volt output with a 470 microfarad capacitor and load; a 1N5822 Schottky freewheeling diode connects the switching node to ground; with the switch on, current flows from the input through the inductor to the load, and with the switch off the inductor current freewheels through the diode; duty cycle 41.7 percent gives Vout equals D times Vin equals 5 volts" h={838}>
    <Title>Buck converter: 12 V in, 5 V out — the switch does the work</Title>
    {/* top rail: Vin -> switch -> SW node -> L -> Vout -> load */}
    <path d="M70 140 H150 M238 140 H300 M452 140 H656" stroke={WIRE} strokeWidth="3" fill="none" />
    {/* input source */}
    <circle cx="52" cy="140" r="17" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="52" y="147" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>+</text>
    <text x="24" y="110" fontSize="16" fontWeight="700" fill={SKY}>Vin = 12 V</text>
    <path d="M52 157 V268" stroke={WIRE} strokeWidth="3" />
    {/* switch S */}
    <rect x="150" y="116" width="88" height="48" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="194" y="146" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>S · MOSFET</text>
    <text x="194" y="188" textAnchor="middle" fontSize="15" fill={DIM}>IRLZ44N · PWM 50 kHz</text>
    <text x="194" y="210" textAnchor="middle" fontSize="15" fill={DIM}>gate via bootstrap driver</text>
    <text x="194" y="240" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>PWM → gate driver → gate</text>
    {/* switching node */}
    <Dot cx={300} cy={140} />
    <text x="300" y="110" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>SW node</text>
    {/* inductor */}
    <CoilH x1={318} x2={452} y={140} />
    <text x="385" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>L = 100 µH</text>
    <text x="318" y="172" fontSize="15" fill={DIM}>iL flows → in BOTH intervals</text>
    {/* Vout node */}
    <Dot cx={540} cy={140} color={GREEN} />
    <text x="540" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Vout = 5 V</text>
    {/* load branch at x=656 */}
    <path d="M656 140 V176" stroke={WIRE} strokeWidth="3" />
    <rect x="638" y="176" width="36" height="52" rx="6" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="622" y="196" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>LOAD</text>
    <text x="648" y="252" textAnchor="end" fontSize="15" fill={DIM}>5 V out</text>
    <path d="M656 228 V268" stroke={WIRE} strokeWidth="3" />
    {/* capacitor branch at x=540 */}
    <CapV x={540} yTop={140} yBot={268} />
    <text x="512" y="248" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>C = 470 µF · 25 V low-ESR</text>
    {/* diode branch at x=300: anode to GND, cathode to SW node */}
    <path d="M300 140 V196" stroke={WIRE} strokeWidth="3" />
    <polygon points="300,226 284,200 316,200" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <path d="M284 226 H316" stroke={COPPER} strokeWidth="3.5" />
    <path d="M300 226 V268" stroke={WIRE} strokeWidth="3" />
    <text x="330" y="200" fontSize="15.5" fontWeight="700" fill={COPPER}>D · 1N5822 Schottky</text>
    <text x="330" y="222" fontSize="15" fill={DIM}>3 A 40 V · cathode ↑ to SW</text>
    {/* ground rail */}
    <path d="M52 268 H656" stroke={LINE} strokeWidth="3" />
    <Gnd x={120} y={276} />
    <text x="146" y="290" fontSize="15" fill={DIM}>GND</text>
    {/* current-path legend */}
    <path d="M24 322 H64" stroke={GREEN} strokeWidth="4" />
    <text x="76" y="328" fontSize="15.5" fill={INK}>Switch ON path: Vin → S → L → load (inductor charges)</text>
    <path d="M24 352 H64" stroke={COPPER} strokeWidth="4" strokeDasharray="8 5" />
    <text x="76" y="358" fontSize="15.5" fill={INK}>Switch OFF path: L → load → GND → diode → L (freewheeling)</text>
    <StateBoxes
      y={378}
      left={{ h: 'INTERVAL 1 — SWITCH ON · D = 41.7%', c: GREEN, lines: ['VL = Vin − Vout = 12 − 5 = +7 V', 'iL ramps UP — L stores energy (½·L·I²)', 'Diode reverse-biased: OFF'] }}
      right={{ h: 'INTERVAL 2 — SWITCH OFF · 58.3%', c: COPPER, lines: ['VL = −Vout = −5 V across L', 'iL ramps DOWN through the diode', 'L keeps load current flowing'] }}
    />
    <FormulaPanel
      y={522}
      header="VOLT-SECOND BALANCE — the inductor averages zero volts per cycle"
      lines={[
        { t: '(Vin − Vout) · Ton = Vout · Toff   →   Vout = D · Vin', b: true },
        { t: 'D = Vout / Vin = 5 V / 12 V = 41.7% · f_sw = 50 kHz (T = 20 µs)', c: DIM },
        { t: 'Ripple: ΔIL = (Vin − Vout) · D / (L · f_sw) = 7 × 0.417 / 5 ≈ 0.58 A', c: DIM },
      ]}
    />
    <text x="24" y="668" fontSize="15.5" fill={INK}>Measure It: SW node is a clean 0 V ↔ 12 V square wave at 50 kHz; output ripple {'<'} 50 mV peak-to-peak.</text>
    <text x="24" y="694" fontSize="15.5" fill={INK}>Why switch at all? A linear regulator dropping 24 V → 5 V at 2 A wastes 38 W as heat;</text>
    <text x="24" y="720" fontSize="15.5" fill={INK}>this buck does its conversion wasting {'<'} 1.5 W (efficiency 85–96%).</text>
    <rect x="24" y="742" width="672" height="66" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="770" fontSize="15.5" fontWeight="700" fill={RED}>NEVER RUN WITHOUT THE FREEWHEELING DIODE</text>
    <text x="44" y="796" fontSize="15.5" fill={INK}>The switch-off kickback exceeds 80 V and instantly destroys the MOSFET (Build It safety note).</text>
  </Svg>
);

/* ============ Folder 10: buck inductor current + duty behaviour, process ============ */

export const BuckWaveformsDiagram: React.FC = () => (
  <Svg title="Buck waveforms over one 20 microsecond period at 50 kilohertz: the gate is high for the 41.7 percent on-time, the inductor current ramps up under plus 7 volts and down under minus 5 volts with 0.58 ampere peak-to-peak ripple and never reaches zero in continuous conduction mode, and the output voltage is a straight line Vout equals D times Vin reaching 5 volts at D equals 41.7 percent for the 12 volt input" h={800}>
    <Title>Inside one period: iL ramps up, ramps down, never stops</Title>
    {/* period markers: x 150..650 = one period T=20µs; Ton ends at 150+500*0.417=358 */}
    <path d="M358 84 V330" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    {/* Gate lane */}
    <text x="24" y="118" fontSize="15.5" fontWeight="700" fill={GREEN}>GATE</text>
    <text x="24" y="142" fontSize="15" fill={DIM}>50 kHz</text>
    <path d="M150 96 H650 M150 136 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 136 V96 H358 V136 H650" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="254" y="86" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>ON · Ton</text>
    <text x="504" y="86" textAnchor="middle" fontSize="15" fill={DIM}>OFF · Toff</text>
    {/* iL lane: ramp up 358, down to 650; ripple band y 190..270 */}
    <text x="24" y="218" fontSize="15.5" fontWeight="700" fill={SKY}>iL</text>
    <text x="24" y="242" fontSize="15" fill={DIM}>inductor</text>
    <text x="24" y="264" fontSize="15" fill={DIM}>current</text>
    <path d="M150 290 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 262 L358 206 L650 262" stroke={SKY} strokeWidth="3.5" fill="none" />
    <path d="M120 206 H650" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
    <path d="M120 262 H650" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
    <text x="664" y="212" fontSize="15" fontWeight="700" fill={SKY}>+ΔIL/2</text>
    <text x="664" y="268" fontSize="15" fill={DIM}>−ΔIL/2</text>
    <text x="254" y="202" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>VL = +7 V · ramps UP</text>
    <text x="504" y="202" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>VL = −5 V · ramps DOWN</text>
    <text x="150" y="322" fontSize="15.5" fill={INK}>ΔIL ≈ 0.58 A peak-to-peak (from the lesson formula) — and iL never touches zero:</text>
    <text x="150" y="348" fontSize="15.5" fill={INK}>that unbroken triangle IS Continuous Conduction Mode (CCM).</text>
    <text x="150" y="374" fontSize="15" fill={DIM}>One period T = 1 / 50 kHz = 20 µs · Ton = 41.7% of T · Toff = 58.3% of T</text>
    {/* Vout vs D graph: axes x 150..620, y 430..640; Vout 0..12 -> y = 640 - Vout*17.5 */}
    <text x="24" y="406" fontSize="16" fontWeight="700" fill={INK}>Vout vs duty cycle — a straight line: Vout = D · Vin</text>
    <path d="M150 640 H620 M150 430 V640" stroke={LINE} strokeWidth="2" />
    <path d="M150 640 L620 430" stroke={GREEN} strokeWidth="3.5" fill="none" />
    {[0, 3, 6, 9, 12].map((v) => (
      <g key={v}>
        <text x="140" y={645 - v * 17.5} textAnchor="end" fontSize="15" fill={DIM}>{v} V</text>
        <path d={`M150 ${640 - v * 17.5} H620`} stroke={EDGE} strokeWidth="1" />
      </g>
    ))}
    {[0, 0.25, 0.5, 0.75, 1].map((d) => (
      <text key={d} x={150 + d * 470} y="668" textAnchor="middle" fontSize="15" fill={DIM}>{d === 0 ? 'D = 0' : d === 1 ? 'D = 1' : `D = ${d}`}</text>
    ))}
    {/* operating point D=0.417 -> x=346, Vout=5 -> y=552.5 */}
    <Dot cx={346} cy={553} color={GREEN} />
    <path d="M346 553 V640 M150 553 H346" stroke={GREEN} strokeWidth="1.5" strokeDasharray="4 4" />
    <text x="360" y="540" fontSize="15.5" fontWeight="700" fill={GREEN}>THIS LESSON: D = 41.7% → 5.0 V</text>
    <text x="360" y="566" fontSize="15" fill={DIM}>(Vin = 12 V)</text>
    <text x="470" y="470" fontSize="15" fill={DIM}>slope = Vin = 12 V</text>
    <FormulaPanel
      y={690}
      header="CHECK IT WITH THE PRACTICE QUESTION"
      lines={[
        { t: 'Vin = 24 V, D = 0.25 → Vout = 0.25 × 24 V = 6.0 V — same straight line, steeper slope.', b: true },
      ]}
    />
  </Svg>
);

/* ============ Folder 10: boost converter, primary ============ */

export const BoostConverterDiagram: React.FC = () => (
  <Svg title="Boost converter schematic: 5 volt input through a 100 microhenry inductor to a switching node; an IRLZ44N MOSFET connects the switching node to ground, and a 1N5822 Schottky diode connects it to the 12 volt output with a 470 microfarad capacitor and load; with the switch on the inductor charges from the input, and with the switch off the inductor voltage adds in series with the input through the diode; Vout equals Vin divided by one minus D gives 12 volts at 58 percent duty" h={838}>
    <Title>Boost converter: 5 V in, 12 V out — no transformer</Title>
    {/* top rail: Vin -> L -> SW node -> diode -> Vout -> load */}
    <path d="M70 140 H170 M304 140 H386 M502 140 H656" stroke={WIRE} strokeWidth="3" fill="none" />
    <text x="432" y="84" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>D · 1N5822 Schottky · anode at SW, cathode to Vout</text>
    {/* input source */}
    <circle cx="52" cy="140" r="17" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="52" y="147" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>+</text>
    <text x="24" y="110" fontSize="16" fontWeight="700" fill={SKY}>Vin = 5 V</text>
    <path d="M52 157 V268" stroke={WIRE} strokeWidth="3" />
    {/* inductor */}
    <CoilH x1={170} x2={304} y={140} />
    <text x="237" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>L = 100 µH</text>
    <text x="237" y="176" textAnchor="middle" fontSize="15" fill={DIM}>3 A toroid · iL flows → always</text>
    {/* switching node */}
    <Dot cx={386} cy={140} />
    <text x="386" y="110" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>SW node</text>
    {/* diode horizontal: anode at SW, cathode to Vout */}
    <polygon points="444,140 420,124 420,156" fill={PANEL2} stroke={COPPER} strokeWidth="2.5" />
    <path d="M444 122 V158" stroke={COPPER} strokeWidth="3.5" />
    <path d="M386 140 H420 M444 140 H502" stroke={WIRE} strokeWidth="3" />
    {/* Vout node */}
    <Dot cx={560} cy={140} color={GREEN} />
    <text x="560" y="110" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>Vout = 12 V</text>
    {/* load branch at x=656 */}
    <path d="M656 140 V176" stroke={WIRE} strokeWidth="3" />
    <rect x="638" y="176" width="36" height="52" rx="6" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="622" y="196" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>LOAD</text>
    <text x="648" y="252" textAnchor="end" fontSize="15" fill={DIM}>12 V out</text>
    <path d="M656 228 V268" stroke={WIRE} strokeWidth="3" />
    {/* capacitor branch at x=560 */}
    <CapV x={560} yTop={140} yBot={268} />
    <text x="530" y="248" textAnchor="end" fontSize="15.5" fontWeight="700" fill={INK}>C = 470 µF · 35 V</text>
    {/* MOSFET branch at x=386: SW node down to GND */}
    <path d="M386 140 V186" stroke={WIRE} strokeWidth="3" />
    <rect x="348" y="186" width="76" height="44" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2.5" />
    <text x="386" y="214" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={GREEN}>S · MOSFET</text>
    <path d="M386 230 V268" stroke={WIRE} strokeWidth="3" />
    <text x="336" y="204" textAnchor="end" fontSize="15" fill={DIM}>IRLZ44N</text>
    <text x="336" y="226" textAnchor="end" fontSize="15" fill={DIM}>Drain ↑ · Source ↓ GND</text>
    <text x="336" y="248" textAnchor="end" fontSize="15" fill={DIM}>PWM 50 kHz · D = 58%</text>
    {/* ground rail */}
    <path d="M52 268 H656" stroke={LINE} strokeWidth="3" />
    <Gnd x={120} y={276} />
    <text x="146" y="290" fontSize="15" fill={DIM}>GND</text>
    {/* current-path legend */}
    <path d="M24 322 H64" stroke={GREEN} strokeWidth="4" />
    <text x="76" y="328" fontSize="15.5" fill={INK}>Switch ON path: Vin → L → MOSFET → GND (inductor charges)</text>
    <path d="M24 352 H64" stroke={COPPER} strokeWidth="4" strokeDasharray="8 5" />
    <text x="76" y="358" fontSize="15.5" fill={INK}>Switch OFF path: Vin → L → diode → C / load (kick adds in series)</text>
    <StateBoxes
      y={378}
      left={{ h: 'INTERVAL 1 — SWITCH ON · D = 58%', c: GREEN, lines: ['VL = Vin = +5 V · iL ramps UP', 'Energy stored: E = ½·L·I²', 'Diode OFF — C alone feeds the load'] }}
      right={{ h: 'INTERVAL 2 — SWITCH OFF · 42%', c: COPPER, lines: ['VL = Vin − Vout = 5 − 12 = −7 V', 'iL ramps DOWN through the diode', 'Vout = Vin + |VL kick| — in series'] }}
    />
    <FormulaPanel
      y={522}
      header="VOLT-SECOND BALANCE — charge slow, discharge against a higher voltage"
      lines={[
        { t: 'Vin · Ton + (Vin − Vout) · Toff = 0   →   Vout = Vin / (1 − D)', b: true },
        { t: 'Vout = 5 V / (1 − 0.583) = 5 / 0.417 = 12.0 V · f_sw = 50 kHz (T = 20 µs)', c: DIM },
        { t: 'Ripple: ΔIL = Vin · D / (L · f_sw) = 5 × 0.583 / 5 ≈ 0.58 A', c: DIM },
      ]}
    />
    <text x="24" y="668" fontSize="15.5" fill={INK}>Measure It: SW node swings 0.1 V (MOSFET ON) ↔ 12.4 V (OFF) at 50 kHz —</text>
    <text x="24" y="694" fontSize="15.5" fill={INK}>the extra 0.4 V above Vout is the conducting Schottky diode drop.</text>
    <text x="24" y="720" fontSize="15.5" fill={INK}>Input cap (Build It): 100 µF 25 V across Vin. Gate pull-down: 100 kΩ gate-to-source.</text>
    <rect x="24" y="742" width="672" height="66" rx="10" fill={PANEL} stroke={RED} strokeWidth="2" />
    <text x="44" y="770" fontSize="15.5" fontWeight="700" fill={RED}>NEVER RUN A BOOST OPEN-LOOP WITH NO LOAD</text>
    <text x="44" y="796" fontSize="15.5" fill={INK}>With nowhere for the energy to go, Vout can rise beyond 100 V and explode the output capacitor.</text>
  </Svg>
);

/* ============ Folder 10: boost inductor current + duty behaviour, process ============ */

export const BoostWaveformsDiagram: React.FC = () => (
  <Svg title="Boost waveforms over one 20 microsecond period at 50 kilohertz: the gate is high for the 58 percent on-time, the inductor current ramps up gently under plus 5 volts and down steeply under minus 7 volts with 0.58 ampere ripple in continuous conduction mode, and the output voltage follows the hyperbola Vout equals Vin divided by one minus D, passing 10 volts at D equals 0.5, 12 volts at this lesson duty of 58.3 percent, and 12.5 volts at the practice duty of 60 percent" h={812}>
    <Title>Inside one period: charge gently, discharge steeply</Title>
    {/* period markers: x 150..650; Ton ends at 150+500*0.583=442 */}
    <path d="M442 84 V330" stroke={COPPER2} strokeWidth="2" strokeDasharray="5 4" />
    {/* Gate lane */}
    <text x="24" y="118" fontSize="15.5" fontWeight="700" fill={GREEN}>GATE</text>
    <text x="24" y="142" fontSize="15" fill={DIM}>50 kHz</text>
    <path d="M150 96 H650 M150 136 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 136 V96 H442 V136 H650" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <text x="296" y="86" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>ON · Ton = 58%</text>
    <text x="546" y="86" textAnchor="middle" fontSize="15" fill={DIM}>OFF · 42%</text>
    {/* iL lane */}
    <text x="24" y="218" fontSize="15.5" fontWeight="700" fill={SKY}>iL</text>
    <text x="24" y="242" fontSize="15" fill={DIM}>inductor</text>
    <text x="24" y="264" fontSize="15" fill={DIM}>current</text>
    <path d="M150 290 H650" stroke={EDGE} strokeWidth="1.5" />
    <path d="M150 262 L442 206 L650 262" stroke={SKY} strokeWidth="3.5" fill="none" />
    <path d="M120 206 H650" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
    <path d="M120 262 H650" stroke={LINE} strokeWidth="1.5" strokeDasharray="4 4" />
    <text x="664" y="212" fontSize="15" fontWeight="700" fill={SKY}>+ΔIL/2</text>
    <text x="664" y="268" fontSize="15" fill={DIM}>−ΔIL/2</text>
    <text x="296" y="202" textAnchor="middle" fontSize="15" fontWeight="700" fill={GREEN}>VL = +5 V · ramps UP gently</text>
    <text x="546" y="202" textAnchor="middle" fontSize="15" fontWeight="700" fill={COPPER}>VL = −7 V · DOWN steeply</text>
    <text x="150" y="322" fontSize="15.5" fill={INK}>ΔIL ≈ 0.58 A peak-to-peak (lesson formula) — the fall is steeper because |−7 V| {'>'} |+5 V|,</text>
    <text x="150" y="348" fontSize="15.5" fill={INK}>so the OFF interval is shorter: the two volt-second areas balance exactly.</text>
    <text x="150" y="374" fontSize="15" fill={DIM}>One period T = 1 / 50 kHz = 20 µs · Ton = 58.3% of T · Toff = 41.7% of T</text>
    {/* Vout vs D hyperbola: axes x 150..620, y 430..640; Vout 0..25 -> y = 640 - Vout*8.4 */}
    <text x="24" y="406" fontSize="16" fontWeight="700" fill={INK}>Vout vs duty cycle — a hyperbola: Vout = Vin / (1 − D), Vin = 5 V</text>
    <path d="M150 640 H620 M150 430 V640" stroke={LINE} strokeWidth="2" />
    {[0, 5, 10, 15, 20, 25].map((v) => (
      <g key={v}>
        <text x="140" y={645 - v * 8.4} textAnchor="end" fontSize="15" fill={DIM}>{v} V</text>
        <path d={`M150 ${640 - v * 8.4} H620`} stroke={EDGE} strokeWidth="1" />
      </g>
    ))}
    {[0, 0.25, 0.5, 0.75].map((d) => (
      <text key={d} x={150 + d * 470} y="668" textAnchor="middle" fontSize="15" fill={DIM}>{d === 0 ? 'D = 0' : `D = ${d}`}</text>
    ))}
    <text x="612" y="668" textAnchor="middle" fontSize="15" fill={RED}>D → 1</text>
    {/* hyperbola points: V=5/(1-D); x=150+470D, y=640-8.4V */}
    <path d="M150 598 L197 593 L244 588 L291 580 L338 570 L385 556 L424 539 L479 500 L526 430" stroke={GREEN} strokeWidth="3.5" fill="none" />
    <Dot cx={385} cy={556} color={GREEN} />
    <text x="330" y="602" textAnchor="end" fontSize="15" fill={DIM}>D = 0.5 → 10.0 V</text>
    {/* lesson point D=0.583 -> x=424, V=12 -> y=539 */}
    <Dot cx={424} cy={539} color={GREEN} />
    <path d="M424 539 V640 M150 539 H424" stroke={GREEN} strokeWidth="1.5" strokeDasharray="4 4" />
    <text x="438" y="526" fontSize="15.5" fontWeight="700" fill={GREEN}>THIS LESSON: D = 58% → 12.0 V</text>
    <text x="438" y="566" fontSize="15" fill={COPPER}>practice: D = 0.60 → 12.5 V (just past it)</text>
    <text x="170" y="472" fontSize="15" fill={RED}>theory → ∞ as D → 1;</text>
    <text x="170" y="496" fontSize="15" fill={DIM}>practice: ≈ 5× max (losses)</text>
    <FormulaPanel
      y={690}
      header="WHY THE CURVE BENDS UP — every extra slice of Ton steals from Toff"
      lines={[
        { t: 'Vout = Vin / (1 − D): at D = 0.5 the gain is 2×, at D = 0.583 it is 2.4×, at D = 0.6 it is 2.5×.', b: true },
        { t: 'Pin ≈ Pout: stepping voltage UP steps current DOWN — energy is conserved, never created.', c: DIM },
      ]}
    />
  </Svg>
);
