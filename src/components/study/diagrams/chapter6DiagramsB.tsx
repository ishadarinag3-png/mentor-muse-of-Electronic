import React from 'react';

/**
 * Chapter 6 original SVG diagrams — Lessons 2–3 (voltage loading & current burden).
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper symbols,
 * complete labels with the lessons' own numbers only, formula panels with
 * worked lines from each lesson, §8 waveform rules for the RMS graph,
 * wrong/right state panels for the parallel-ammeter fault, §12 honesty
 * notes, bench-panel palette (panels #0B2016/#10291C, edge #1E4634, ink
 * #E6F2EA, copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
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

const Ground: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke={WIRE} strokeWidth="3">
    <path d={`M${x} ${y} V${y + 12}`} />
    <path d={`M${x - 16} ${y + 12} H${x + 16} M${x - 10} ${y + 20} H${x + 10} M${x - 4} ${y + 28} H${x + 4}`} />
  </g>
);

const Dot: React.FC<{ cx: number; cy: number; color?: string }> = ({ cx, cy, color = COPPER }) => (
  <circle cx={cx} cy={cy} r="6.5" fill={color} stroke={DARK} strokeWidth="2" />
);

const ResV: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <rect x={cx - 11} y={cy - 32} width="22" height="64" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
);

/* ---------------- Lesson 2: Loading ---------------- */

export const LoadingCircuitDiagram: React.FC = () => (
  <Svg title="Voltmeter loading circuit: 100 volt supply, two 10 megaohm divider resistors, a 10 megaohm DMM in parallel with the lower resistor, node falls from 50.00 to 33.33 volts" h={806}>
    <Arrow id="ch6b-i" color={COPPER} />
    <Title>The meter becomes part of the divider it measures</Title>
    {/* top + bottom rails */}
    <path d="M120 100 H560" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 380 H560" stroke={WIRE} strokeWidth="3.5" />
    {/* source on the left leg */}
    <path d="M120 100 V176" stroke={WIRE} strokeWidth="3.5" />
    <path d="M100 180 H140" stroke={INK} strokeWidth="3.5" />
    <path d="M108 196 H132" stroke={INK} strokeWidth="7" />
    <path d="M120 196 V380" stroke={WIRE} strokeWidth="3.5" />
    <text x="52" y="172" fontSize="16" fontWeight="700" fill={COPPER}>+</text>
    <text x="52" y="204" fontSize="16" fill={DIM}>−</text>
    <text x="24" y="238" fontSize="15.5" fontWeight="700" fill={COPPER}>VS1 = 100.0 V DC</text>
    <Ground x={200} y={380} />
    <text x="224" y="402" fontSize="15.5" fill={DIM}>GND · 0 V</text>
    {/* current arrow on top rail */}
    <path d="M196 100 H252" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch6b-i)" />
    <text x="224" y="90" textAnchor="middle" fontSize="15.5" fill={COPPER}>I flows →</text>
    {/* divider chain at x=360 */}
    <path d="M360 100 V150" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={360} cy={182} />
    <text x="384" y="176" fontSize="16" fontWeight="700" fill={INK}>R1 = 10.0 MΩ</text>
    <text x="384" y="200" fontSize="15.5" fill={DIM}>upper leg</text>
    <path d="M360 214 V234" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={360} cy={240} />
    <path d="M360 246 V268" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={360} cy={300} />
    <text x="384" y="294" fontSize="16" fontWeight="700" fill={INK}>R2 = 10.0 MΩ</text>
    <text x="384" y="318" fontSize="15.5" fill={DIM}>lower leg</text>
    <path d="M360 332 V380" stroke={WIRE} strokeWidth="3.5" />
    <text x="360" y="70" textAnchor="middle" fontSize="15.5" fill={DIM}>TP1 · Node X — the point being measured</text>
    {/* meter branch at x=560, in parallel with R2 */}
    <path d="M360 240 H560" stroke={SKY} strokeWidth="3" />
    <path d="M560 240 V268" stroke={SKY} strokeWidth="3" />
    <rect x="549" y="268" width="22" height="64" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <path d="M560 332 V380" stroke={SKY} strokeWidth="3" />
    <Dot cx={560} cy={380} color={SKY} />
    <text x="582" y="288" fontSize="16" fontWeight="700" fill={SKY}>DMM Rm</text>
    <text x="582" y="312" fontSize="15.5" fill={SKY}>= 10.0 MΩ</text>
    <text x="470" y="224" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>RED probe (+) → TP1</text>
    <text x="470" y="410" textAnchor="middle" fontSize="15.5" fill={DIM}>BLACK probe (−) → TP2 · GND rail</text>
    {/* state panels */}
    <rect x="24" y="436" width="330" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="466" fontSize="16" fontWeight="700" fill={GREEN}>NO METER — TRUE CIRCUIT</text>
    <text x="44" y="494" fontSize="15.5" fill={INK}>Node X = 100.0 × 10 / (10 + 10)</text>
    <text x="44" y="520" fontSize="15.5" fill={INK}>= 50.00 V · R_th = R1 ∥ R2 = 5.00 MΩ</text>
    <text x="44" y="544" fontSize="15" fill={DIM}>this is the voltage you designed</text>
    <rect x="366" y="436" width="330" height="118" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="386" y="466" fontSize="16" fontWeight="700" fill={ROSE}>METER ON — LOADED CIRCUIT</text>
    <text x="386" y="494" fontSize="15.5" fill={INK}>R2 ∥ Rm = 5.00 MΩ → node falls</text>
    <text x="386" y="520" fontSize="15.5" fill={INK}>to 33.33 V · error −33.33 %</text>
    <text x="386" y="544" fontSize="15" fill={DIM}>the meter itself is flawless</text>
    <FormulaPanel
      y={570}
      header="FORMULA — LOADING: V_measured = V_th × Rm / (Rm + R_th)"
      lines={[
        { t: 'Worked: 100.0 × [ 5.00 MΩ / (10.0 MΩ + 5.00 MΩ) ] = 33.33 V', b: true },
        { t: 'Model check: 5.00 V, R_th = 2.5 MΩ → 5.00 × (10.0 / 12.5) = 4.00 V (−20 %)', c: DIM },
        { t: 'Error % = −R_th / (Rm + R_th) × 100 % — keep Rm ≫ R_th and it vanishes.' },
      ]}
    />
    <text x="24" y="762" fontSize="15.5" fill={DIM}>Contrast (lesson): R_th = 100 Ω against Rm = 10 MΩ → error 0.001 %, negligible.</text>
    <text x="24" y="790" fontSize="15.5" fill={DIM}>§12 note: Thévenin model — linear source, steady temperature, ideal 10 MΩ input.</text>
  </Svg>
);

export const RmsVsAverageDiagram: React.FC = () => (
  <Svg title="PWM waveform graph, 10 percent duty, 10 volt peak: true RMS level 3.16 volts, average level 1.0 volt, average-responding meter displays 1.11 volts" h={724}>
    <Title>Same PWM waveform, two different “voltages”</Title>
    {/* axes: baseline y=300, 10 V peak y=110 (19 units per volt) */}
    <line x1="80" y1="86" x2="80" y2="300" stroke={LINE} strokeWidth="2.5" />
    <line x1="80" y1="300" x2="680" y2="300" stroke={LINE} strokeWidth="2.5" />
    <text x="52" y="200" fontSize="15.5" fill={DIM} transform="rotate(-90 52 200)" textAnchor="middle">voltage v (V)</text>
    <text x="680" y="326" textAnchor="end" fontSize="15.5" fill={DIM}>time t → · one PWM period = 190 units here</text>
    <text x="68" y="116" textAnchor="end" fontSize="15.5" fill={INK}>10</text>
    <text x="68" y="306" textAnchor="end" fontSize="15.5" fill={DIM}>0</text>
    {/* level lines: RMS 3.16 V -> y=240 ; average 1.0 V -> y=281 */}
    <line x1="80" y1="110" x2="680" y2="110" stroke={LINE} strokeWidth="1.5" strokeDasharray="5 5" />
    <line x1="80" y1="240" x2="680" y2="240" stroke={GREEN} strokeWidth="2" strokeDasharray="8 5" />
    <line x1="80" y1="281" x2="680" y2="281" stroke={COPPER} strokeWidth="2" strokeDasharray="8 5" />
    <text x="92" y="102" fontSize="15.5" fontWeight="700" fill={INK}>peak = 10 V</text>
    <text x="92" y="232" fontSize="15.5" fontWeight="700" fill={GREEN}>RMS level = 3.16 V</text>
    <text x="345" y="273" fontSize="15.5" fontWeight="700" fill={COPPER}>average level = 1.0 V</text>
    {/* pulses: period 190, on-time 19 (10 percent) */}
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M${110 + i * 190} 300 V110 H${129 + i * 190} V300`} fill="none" stroke={SKY} strokeWidth="3.5" />
    ))}
    <text x="500" y="102" textAnchor="end" fontSize="15.5" fill={DIM}>pulse ON for 10 % of each period</text>
    {/* how to read */}
    <rect x="24" y="340" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="364" textAnchor="middle" fontSize="15.5" fill={INK}>HOW TO READ: heating follows the SQUARE of v — short tall pulses heat far</text>
    <text x="360" y="388" textAnchor="middle" fontSize="15.5" fill={DIM}>more than their plain average suggests. That gap is the whole lesson.</text>
    {/* readings */}
    <rect x="24" y="412" width="330" height="104" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="189" y="442" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>TRUE-RMS METER ✓</text>
    <text x="189" y="470" textAnchor="middle" fontSize="15.5" fill={INK}>reads 3.16 V</text>
    <text x="189" y="496" textAnchor="middle" fontSize="15.5" fill={DIM}>heats exactly like 3.16 V DC</text>
    <rect x="366" y="412" width="330" height="104" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="531" y="442" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>AVERAGE-RESPONDING ✗</text>
    <text x="531" y="470" textAnchor="middle" fontSize="15.5" fill={INK}>displays 1.11 V — 65 % low</text>
    <text x="531" y="496" textAnchor="middle" fontSize="15.5" fill={DIM}>its 1.11 factor assumes a sine</text>
    <FormulaPanel
      y={532}
      header="FORMULA — V_rms = √( (1/T) ∫ v² dt ) · AVERAGE METER: reading = mean × 1.1107"
      lines={[
        { t: 'PWM (lesson): V_rms = √(0.10 × 10²) = √10 = 3.16 V', b: true },
        { t: 'Average meter: mean 1.0 V × 1.1107 = 1.11 V — valid ONLY for a pure sine.', c: DIM },
        { t: 'Crest factor here: CF = V_peak / V_rms = 10 / 3.16 = 3.16 (sine: 1.414).' },
      ]}
    />
    <text x="24" y="712" fontSize="15.5" fill={DIM}>§12 note: ideal rectangular PWM drawn — real edges slope and ring a little.</text>
  </Svg>
);

/* ---------------- Lesson 3: Burden ---------------- */

export const BurdenCircuitDiagram: React.FC = () => (
  <Svg title="Burden voltage circuit: 3.0 volt coin cell, ammeter with 15 ohm internal resistance in series, 100 ohm sensor load, measured 26.09 milliamps, burden 0.391 volts, load receives 2.609 volts" h={794}>
    <Arrow id="ch6b-bi" color={COPPER} />
    <Title>The ammeter taxes the current it measures</Title>
    {/* loop rails */}
    <path d="M120 120 H560" stroke={WIRE} strokeWidth="3.5" />
    <path d="M120 320 H560" stroke={WIRE} strokeWidth="3.5" />
    {/* source left */}
    <path d="M120 120 V206" stroke={WIRE} strokeWidth="3.5" />
    <path d="M100 210 H140" stroke={INK} strokeWidth="3.5" />
    <path d="M108 226 H132" stroke={INK} strokeWidth="7" />
    <path d="M120 226 V320" stroke={WIRE} strokeWidth="3.5" />
    <text x="52" y="202" fontSize="16" fontWeight="700" fill={COPPER}>+</text>
    <text x="52" y="234" fontSize="16" fill={DIM}>−</text>
    <text x="24" y="268" fontSize="15.5" fontWeight="700" fill={COPPER}>BT1 = 3.00 V</text>
    <text x="24" y="292" fontSize="15.5" fill={DIM}>coin cell</text>
    <Ground x={200} y={320} />
    <text x="224" y="342" fontSize="15.5" fill={DIM}>GND · 0 V</text>
    {/* ammeter in series on top rail: break between x=258 and x=342 */}
    <path d="M120 120 H258" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="300" cy="120" r="42" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="300" y="128" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>A</text>
    <path d="M342 120 H560" stroke={WIRE} strokeWidth="3.5" />
    <Dot cx={258} cy={120} color={ROSE} />
    <Dot cx={342} cy={120} color={ROSE} />
    <text x="300" y="66" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>DMM in SERIES — circuit broken here</text>
    <text x="300" y="186" textAnchor="middle" fontSize="15.5" fill={INK}>R_ammeter = 15.0 Ω (shunt + fuse + leads)</text>
    <text x="300" y="210" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={ROSE}>V_burden = 0.391 V dropped inside the meter</text>
    {/* current arrow + load node */}
    <path d="M420 120 H500" stroke={COPPER} strokeWidth="3.5" markerEnd="url(#ch6b-bi)" />
    <text x="460" y="100" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>I_meas = 26.09 mA</text>
    <Dot cx={560} cy={120} />
    <text x="560" y="70" textAnchor="middle" fontSize="15.5" fill={DIM}>TP1 · load node</text>
    <path d="M560 120 V188" stroke={WIRE} strokeWidth="3.5" />
    <ResV cx={560} cy={220} />
    <text x="480" y="140" textAnchor="end" fontSize="16" fontWeight="700" fill={INK}>R_load = 100.0 Ω</text>
    <text x="480" y="164" textAnchor="end" fontSize="15.5" fill={DIM}>sensor node</text>
    <path d="M560 252 V320" stroke={WIRE} strokeWidth="3.5" />
    <text x="480" y="292" textAnchor="end" fontSize="15.5" fill={GREEN}>V_node = 2.609 V only</text>
    {/* state panels */}
    <rect x="24" y="372" width="330" height="118" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="402" fontSize="16" fontWeight="700" fill={GREEN}>NO METER — TRUE STATE</text>
    <text x="44" y="430" fontSize="15.5" fill={INK}>I_actual = 3.00 V / 100.0 Ω</text>
    <text x="44" y="456" fontSize="15.5" fill={INK}>= 30.0 mA · load gets full 3.00 V</text>
    <text x="44" y="480" fontSize="15" fill={DIM}>the circuit as designed</text>
    <rect x="366" y="372" width="330" height="118" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="386" y="402" fontSize="16" fontWeight="700" fill={ROSE}>METER IN — MEASURED STATE</text>
    <text x="386" y="430" fontSize="15.5" fill={INK}>I_meas = 26.09 mA (−13.0 %)</text>
    <text x="386" y="456" fontSize="15.5" fill={INK}>load gets 2.609 V — below the</text>
    <text x="386" y="480" fontSize="15" fill={DIM}>2.70 V brownout trip → MCU resets</text>
    <FormulaPanel
      y={506}
      header="FORMULA — BURDEN: V_burden = I_measured × R_ammeter"
      lines={[
        { t: 'Worked: I_meas = 3.00 / (100.0 + 15.0) = 26.09 mA · V_burden = 0.391 V', b: true },
        { t: 'Model check: 3.30 V, 33.0 Ω load, 5.0 Ω meter → 86.8 mA (−13.2 %)', c: DIM },
        { t: 'Fix (worked): 10 A range, 0.01 Ω shunt → burden = 0.03 A × 0.01 Ω = 0.3 mV' },
      ]}
    />
    <text x="24" y="678" fontSize="15.5" fill={DIM}>Red probe to the source side, black to the load side — sign shows direction.</text>
    <text x="24" y="706" fontSize="15.5" fill={DIM}>Power OFF before breaking or re-joining the loop (lesson procedure).</text>
    <text x="24" y="734" fontSize="15.5" fill={DIM}>§12 note: load drawn as a fixed 100.0 Ω resistor — the lesson&apos;s own model.</text>
    <text x="24" y="762" fontSize="15.5" fill={COPPER}>A clamp meter avoids all of this: zero burden, no break in the circuit.</text>
  </Svg>
);

export const ParallelDisasterDiagram: React.FC = () => (
  <Svg title="Wrong versus right ammeter connection: across a 12 volt battery the 0.01 ohm shunt demands 1200 amps; in series the meter reads the circuit current safely" h={692}>
    <Title>Ammeter across a battery — wrong vs right</Title>
    {/* WRONG panel */}
    <rect x="24" y="70" width="330" height="262" rx="12" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="189" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={ROSE}>✗ WRONG — IN PARALLEL</text>
    <rect x="64" y="118" width="250" height="58" rx="8" fill={PANEL2} stroke={COPPER2} strokeWidth="2" />
    <text x="189" y="142" textAnchor="middle" fontSize="15.5" fontWeight="700" fill={COPPER}>CAR BATTERY · 12 V</text>
    <text x="189" y="164" textAnchor="middle" fontSize="15" fill={DIM}>can source kiloamps</text>
    <path d="M110 176 V224" stroke={ROSE} strokeWidth="3.5" />
    <path d="M268 176 V224" stroke={ROSE} strokeWidth="3.5" />
    <circle cx="189" cy="252" r="28" fill={PANEL} stroke={ROSE} strokeWidth="3" />
    <text x="189" y="260" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>A</text>
    <path d="M110 224 H161 M217 224 H268" stroke={ROSE} strokeWidth="3.5" />
    <text x="189" y="306" textAnchor="middle" fontSize="15.5" fill={INK}>meter shunt R = 0.01 Ω</text>
    <text x="189" y="326" textAnchor="middle" fontSize="15" fill={ROSE}>clipped straight ACROSS ✗</text>
    {/* RIGHT panel */}
    <rect x="366" y="70" width="330" height="262" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="531" y="100" textAnchor="middle" fontSize="16.5" fontWeight="700" fill={GREEN}>✓ RIGHT — IN SERIES</text>
    <path d="M420 150 H640 V282 H420 Z" fill="none" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="480" cy="150" r="28" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="480" y="158" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>A</text>
    <rect x="629" y="184" width="22" height="64" fill={PANEL2} stroke={INK} strokeWidth="2.5" />
    <text x="620" y="176" textAnchor="end" fontSize="15.5" fill={INK}>R_load</text>
    <path d="M404 196 H436" stroke={INK} strokeWidth="3.5" />
    <path d="M412 212 H428" stroke={INK} strokeWidth="7" />
    <text x="531" y="132" textAnchor="middle" fontSize="15.5" fill={DIM}>12 V source (left leg)</text>
    <text x="531" y="306" textAnchor="middle" fontSize="15.5" fill={INK}>circuit broken, meter inserted</text>
    <text x="531" y="326" textAnchor="middle" fontSize="15" fill={GREEN}>meter reads the circuit current ✓</text>
    <FormulaPanel
      y={352}
      header="FORMULA — WHY PARALLEL IS A SHORT: I = V / R_shunt"
      lines={[
        { t: 'Lesson figure: I = 12 V / 0.01 Ω = 1200 A through a meter on its 10 A jack', b: true },
        { t: 'The HRC fuse ruptures in milliseconds — if the meter has one fitted.', c: DIM },
      ]}
    />
    <text x="24" y="496" fontSize="15.5" fill={GREEN}>Rule carved in stone: ammeters go IN SERIES. Always. No exceptions.</text>
    <text x="24" y="524" fontSize="15.5" fill={DIM}>Park the red lead back in the VΩ jack the moment a current reading is done.</text>
    <text x="24" y="552" fontSize="15.5" fill={DIM}>§12 note: 1200 A is the lesson&apos;s simplified figure — shunt resistance only;</text>
    <text x="24" y="580" fontSize="15.5" fill={DIM}>battery and lead resistance would trim it, never to anything survivable.</text>
    <text x="24" y="616" fontSize="15.5" fill={INK}>Same trap, smaller scale: probes across a resistor short that resistor out.</text>
    <text x="24" y="644" fontSize="15.5" fill={DIM}>That is the lesson&apos;s common-mistake warning for current mode.</text>
    <text x="24" y="672" fontSize="15.5" fill={COPPER}>Series. Break the loop. Insert the meter. Then power on.</text>
  </Svg>
);
