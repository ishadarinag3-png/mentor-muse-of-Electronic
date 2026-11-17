import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 5–8.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper symbols,
 * complete labels with each lesson's own numbers only, formula panels
 * with worked lines from the lesson's model / worked example / circuit
 * diagram / captions, in-diagram titles, bench-panel palette
 * (panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
const AMBER = '#E8A15C';
const PANEL = '#0B2016';
const PANEL2 = '#10291C';
const EDGE = '#1E4634';
const LINE = '#54755F';
const WIRE = '#B9D6C6';
const DARK = '#071410';

const Svg: React.FC<{ title: string; h?: number; children: React.ReactNode }> = ({ title, h = 540, children }) => (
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

/* ---------------- Lesson 5: Electric potential ---------------- */

export const PotentialProfileDiagram: React.FC = () => (
  <Svg title="Potential profile around a complete loop" h={624}>
    <Arrow id="a2-l5d" color={COPPER} />
    <Title>Potential profile — the lesson divider, walked as a graph</Title>
    <path d="M100 380 H680" stroke={WIRE} strokeWidth="2.5" />
    <path d="M100 380 V80" stroke={WIRE} strokeWidth="2.5" />
    <text x="680" y="436" textAnchor="end" fontSize="17" fill={INK}>position walking around the loop →</text>
    <text x="24" y="70" fontSize="17" fill={INK}>V (V)</text>
    {[0, 4, 8, 12].map((v) => (
      <g key={v}>
        <path d={`M92 ${380 - v * 25} H100`} stroke={DIM} strokeWidth="2" />
        <text x="84" y={385 - v * 25} textAnchor="end" fontSize="15" fill={DIM}>{v}</text>
        <path d={`M100 ${380 - v * 25} H680`} stroke={EDGE} strokeWidth="1" strokeDasharray="4 6" />
      </g>
    ))}
    {/* profile: GND 0 -> battery lift to A +12 -> R1 drop to B +4 -> R2 drop to GND 0 */}
    <path d="M120 380 V80 H300 V280 H480 V380 H660" stroke={COPPER} strokeWidth="4.5" fill="none" />
    <circle cx="120" cy="380" r="6" fill={GREEN} />
    <text x="120" y="410" textAnchor="middle" fontSize="15" fill={GREEN}>GND 0 V</text>
    <text x="205" y="66" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>battery lifts 0 → +12 V</text>
    <text x="210" y="106" textAnchor="middle" fontSize="15" fill={DIM}>node A · TP1 · V_A = +12.0 V</text>
    <text x="392" y="172" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>R1 2.0 kΩ drops 8.0 V</text>
    <text x="392" y="306" textAnchor="middle" fontSize="15" fill={DIM}>node B · TP2 · V_B = +4.0 V</text>
    <text x="575" y="240" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>R2 1.0 kΩ drops 4.0 V</text>
    <text x="620" y="410" textAnchor="middle" fontSize="15" fill={DIM}>back at GND</text>
    <rect x="24" y="452" width="672" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="484" fontSize="16" fill={INK}>How to read: flat = wire (no drop); a step = a component (rise or drop).</text>
    <FormulaPanel
      y={516}
      header="FORMULA — POTENTIAL AND NODE DIFFERENCE"
      lines={[
        { t: 'V = W / q — model: 24.0 J / 2.0 C = 12.0 V', b: true },
        { t: 'V_AB = V_A − V_B — model: 9.0 − 3.3 = +5.7 V · divider: 12.0 − 4.0 = +8.0 V over R1', c: DIM },
      ]}
    />
  </Svg>
);

export const LoopWalkDiagram: React.FC = () => (
  <Svg title="Walking a loop: gains equal losses" h={560}>
    <Arrow id="a2-l5p" color={SKY} />
    <Title>Walking the loop — running total must return to zero</Title>
    <path d="M170 110 H550 V300 H170 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <rect x="110" y="165" width="120" height="80" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="170" y="198" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>BATTERY</text>
    <text x="170" y="223" textAnchor="middle" fontSize="16" fill={INK}>+12 V lift</text>
    <rect x="490" y="80" width="120" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="550" y="105" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>R1</text>
    <text x="550" y="128" textAnchor="middle" fontSize="16" fill={INK}>−5 V</text>
    <rect x="490" y="270" width="120" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="550" y="295" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>R2</text>
    <text x="550" y="318" textAnchor="middle" fontSize="16" fill={INK}>−7 V</text>
    <path d="M260 110 H460" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l5p)" />
    <path d="M460 300 H260" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l5p)" />
    <Ground x={360} y={300} />
    <text x="386" y="326" fontSize="15" fill={DIM}>GND · start 0 V</text>
    <text x="360" y="176" textAnchor="middle" fontSize="17" fill={DIM}>running potential (lesson caption walk):</text>
    <text x="360" y="204" textAnchor="middle" fontSize="18" fill={INK}>start 0 V → after battery 12 V</text>
    <text x="360" y="232" textAnchor="middle" fontSize="18" fill={INK}>→ after R1: 7 V → after R2: 0 V</text>
    <FormulaPanel
      y={380}
      header="FORMULA — KIRCHHOFF LOOP RULE FOR THIS WALK"
      lines={[
        { t: 'ΣV around a closed loop = 0:   +12 − 5 − 7 = 0 ✓', b: true },
        { t: 'Worked example rails: V_AB = +15.0 − (−15.0) = +30.0 V · V_BC = −20.0 V', c: DIM },
      ]}
    />
    <text x="24" y="510" fontSize="15" fill={DIM}>If your total does not return to zero, the arithmetic is wrong — the loop never is.</text>
  </Svg>
);

/* ---------------- Lesson 6: Voltage = energy per charge ---------------- */

export const EnergyPerChargeDiagram: React.FC = () => (
  <Svg title="Voltage is joules handed to each coulomb" h={560}>
    <Title>Voltage is joules handed to each coulomb</Title>
    <rect x="40" y="80" width="300" height="180" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="190" y="118" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>1.5 V CELL</text>
    <rect x="80" y="140" width="90" height="52" fill={COPPER} />
    <rect x="180" y="140" width="45" height="52" fill={COPPER} opacity="0.55" />
    <text x="190" y="228" textAnchor="middle" fontSize="16" fill={INK}>each coulomb leaves with</text>
    <text x="190" y="252" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>1.5 joules of energy</text>
    <rect x="380" y="80" width="300" height="180" rx="12" fill={PANEL} stroke={VIOLET} strokeWidth="2" />
    <text x="530" y="118" textAnchor="middle" fontSize="20" fontWeight="700" fill={VIOLET}>12 V BATTERY</text>
    <rect x="410" y="136" width="210" height="26" fill={COPPER} />
    <rect x="410" y="168" width="210" height="26" fill={COPPER} opacity="0.8" />
    <text x="530" y="228" textAnchor="middle" fontSize="16" fill={INK}>each coulomb leaves with</text>
    <text x="530" y="252" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>12 joules — 8× as much</text>
    <text x="360" y="300" textAnchor="middle" fontSize="16" fill={DIM}>Same charge courier in both cases — only the energy ticket differs (lesson caption).</text>
    <FormulaPanel
      y={322}
      header="FORMULA — ENERGY PER CHARGE"
      lines={[
        { t: 'V = W / Q   ·   W = Q · V = I · V · t', b: true },
        { t: 'Model: V = 450 J / 37.5 C = 12.0 V', c: DIM },
        { t: 'Model: W = 3.0 A × 120.0 V × 60.0 s = 21,600 J (21.6 kJ)', c: DIM },
      ]}
    />
    <text x="24" y="500" fontSize="15" fill={DIM}>Worked example totals: Q = 360,000 C carries 4.61 MJ (1280 Wh) in that lesson system.</text>
  </Svg>
);

export const LoopEnergyLedgerDiagram: React.FC = () => (
  <Svg title="Energy ledger around a loop, per coulomb" h={520}>
    <Arrow id="a2-l6p" color={SKY} />
    <Title>Energy ledger around a loop — per coulomb</Title>
    <path d="M200 100 H520 V280 H200 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <rect x="130" y="150" width="140" height="80" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="200" y="183" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>SOURCE</text>
    <text x="200" y="208" textAnchor="middle" fontSize="17" fill={INK}>+12 J/C</text>
    <rect x="450" y="70" width="150" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="525" y="95" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>LAMP</text>
    <text x="525" y="118" textAnchor="middle" fontSize="15" fill={INK}>−7 J/C → light, heat</text>
    <rect x="450" y="250" width="150" height="60" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="525" y="275" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>MOTOR</text>
    <text x="525" y="298" textAnchor="middle" fontSize="15" fill={INK}>−5 J/C → motion</text>
    <path d="M290 100 H430" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l6p)" />
    <path d="M430 280 H290" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l6p)" />
    <text x="360" y="176" textAnchor="middle" fontSize="16" fill={DIM}>follow ONE coulomb:</text>
    <text x="360" y="204" textAnchor="middle" fontSize="17" fill={INK}>gains 12 J, spends 7 + 5 J,</text>
    <text x="360" y="230" textAnchor="middle" fontSize="17" fill={INK}>returns empty, ready to refill</text>
    <FormulaPanel
      y={340}
      header="FORMULA — THE LEDGER MUST BALANCE"
      lines={[
        { t: 'Per coulomb:  +12 − 7 − 5 = 0 J/C   ·   in general W = Q · V', b: true },
        { t: 'Source rise +12 V and load drops −12 V in total (lesson schematic) — net loop ΔW = 0', c: DIM },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 7: Voltage between two points ---------------- */

export const DifferentialVoltageDiagram: React.FC = () => (
  <Svg title="Voltage between two points is a difference" h={620}>
    <Title>Differential voltage — the lesson ladder, probed B to C</Title>
    {/* vertical ladder: supply +24 at A, R1 10k, B +20, R2 20k, C +12, R3 30k, D GND 0 */}
    <path d="M150 90 V500" stroke={WIRE} strokeWidth="3.5" />
    <circle cx="150" cy="90" r="6" fill={INK} />
    <text x="176" y="86" fontSize="17" fontWeight="700" fill={SKY}>Node A · TP1 · V_A = +24.0 V</text>
    <text x="176" y="110" fontSize="15" fill={DIM}>+24 V supply rail</text>
    <path d="M150 118 V132 l-13 11 l26 13 l-26 13 l26 13 l-13 11 V206" stroke={COPPER} strokeWidth="3" fill="none" />
    <text x="196" y="160" fontSize="16" fontWeight="700" fill={COPPER}>R1 10 kΩ</text>
    <text x="196" y="184" fontSize="15" fill={DIM}>drop V_AB = +4.0 V · + at A, − at B</text>
    <circle cx="150" cy="220" r="6" fill={INK} />
    <text x="176" y="216" fontSize="17" fontWeight="700" fill={SKY}>Node B · TP2 · V_B = +20.0 V</text>
    <path d="M150 248 V262 l-13 11 l26 13 l-26 13 l26 13 l-13 11 V336" stroke={COPPER} strokeWidth="3" fill="none" />
    <text x="196" y="290" fontSize="16" fontWeight="700" fill={COPPER}>R2 20 kΩ</text>
    <text x="196" y="314" fontSize="15" fill={DIM}>drop V_BC = +8.0 V · + at B, − at C</text>
    <circle cx="150" cy="350" r="6" fill={INK} />
    <text x="176" y="346" fontSize="17" fontWeight="700" fill={SKY}>Node C · TP3 · V_C = +12.0 V</text>
    <path d="M150 378 V392 l-13 11 l26 13 l-26 13 l26 13 l-13 11 V466" stroke={COPPER} strokeWidth="3" fill="none" />
    <text x="196" y="420" fontSize="16" fontWeight="700" fill={COPPER}>R3 30 kΩ</text>
    <text x="196" y="444" fontSize="15" fill={DIM}>drop V_CD = +12.0 V</text>
    <circle cx="150" cy="480" r="6" fill={INK} />
    <text x="176" y="476" fontSize="17" fontWeight="700" fill={GREEN}>Node D · V_D = 0.0 V</text>
    <Ground x={150} y={486} />
    <text x="176" y="512" fontSize="15" fill={DIM}>ground reference</text>
    {/* voltmeter across R2 */}
    <rect x="500" y="238" width="180" height="86" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="590" y="270" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>VOLTMETER</text>
    <text x="590" y="298" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>+8.0 V</text>
    <path d="M500 258 H300 V220 H162" stroke={ROSE} strokeWidth="3" fill="none" />
    <text x="400" y="246" textAnchor="middle" fontSize="15" fill={ROSE}>red lead (+) → B</text>
    <path d="M500 304 H320 V350 H162" stroke={INK} strokeWidth="3" fill="none" />
    <text x="580" y="344" textAnchor="middle" fontSize="15" fill={DIM}>black lead (−) → C</text>
    <FormulaPanel
      y={528}
      header="FORMULA — VOLTAGE IS ALWAYS A DIFFERENCE"
      lines={[
        { t: 'V_AB = V_A − V_B — model: 15.0 − 5.0 = +10.0 V · V_BA = −10.0 V', b: true },
        { t: 'Here: V_BC = 20.0 − 12.0 = +8.0 V · swapped → −8.0 V · V_CA = −12.0 V', c: DIM },
      ]}
    />
  </Svg>
);

export const FloatingMeasurementDiagram: React.FC = () => (
  <Svg title="Measuring a floating circuit: difference only" h={520}>
    <Arrow id="a2-l7p" color={SKY} />
    <Title>Measuring a floating circuit — difference only</Title>
    <path d="M120 100 H420 V260 H120 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    <rect x="80" y="152" width="80" height="55" rx="8" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="120" y="177" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>9 V</text>
    <text x="120" y="197" textAnchor="middle" fontSize="14" fill={DIM}>battery</text>
    <circle cx="270" cy="100" r="7" fill={SKY} />
    <circle cx="270" cy="260" r="7" fill={VIOLET} />
    <text x="270" y="82" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>point B · TP1</text>
    <text x="270" y="292" textAnchor="middle" fontSize="17" fontWeight="700" fill={VIOLET}>point C · TP2</text>
    <text x="310" y="172" textAnchor="middle" fontSize="16" fill={DIM}>no earth connection</text>
    <text x="310" y="196" textAnchor="middle" fontSize="16" fill={DIM}>(floating circuit)</text>
    <rect x="500" y="135" width="180" height="90" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="590" y="168" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>METER (floating)</text>
    <text x="590" y="196" textAnchor="middle" fontSize="16" fill={INK}>red → B · black → C</text>
    <path d="M500 155 H292" stroke={ROSE} strokeWidth="3" markerEnd="url(#a2-l7p)" />
    <path d="M500 205 H292" stroke={INK} strokeWidth="3" markerEnd="url(#a2-l7p)" />
    <text x="44" y="348" fontSize="17" fill={INK}>1 · Neither point has a defined voltage to earth — and it does not matter</text>
    <text x="44" y="380" fontSize="17" fill={INK}>2 · The meter only ever reports the DIFFERENCE between its two leads</text>
    <text x="44" y="412" fontSize="17" fill={GREEN}>3 · Swap the leads and the same difference appears with a minus sign</text>
    <text x="24" y="462" fontSize="15" fill={DIM}>Caption check: A at 8 V and B at 3 V vs ground → the component between them feels 5 V only.</text>
  </Svg>
);

/* ---------------- Lesson 8: Electromotive force ---------------- */

export const RealBatteryDiagram: React.FC = () => (
  <Svg title="Inside a real battery: ideal EMF plus internal resistance" h={620}>
    <Arrow id="a2-l8d" color={COPPER} />
    <Title>Real battery — ℰ in series with r, terminals A and B</Title>
    <rect x="24" y="76" width="400" height="212" rx="12" fill="none" stroke={COPPER2} strokeWidth="2.5" strokeDasharray="10 6" />
    <text x="44" y="104" fontSize="16" fontWeight="700" fill={COPPER}>INSIDE THE BATTERY (lesson model)</text>
    <text x="110" y="196" textAnchor="middle" fontSize="22" fontWeight="700" fill={GREEN}>ℰ = 9.45 V</text>
    <text x="110" y="222" textAnchor="middle" fontSize="15" fill={DIM}>ideal source</text>
    <path d="M160 182 H205" stroke={WIRE} strokeWidth="3" />
    <path d="M205 182 l12 -13 l22 26 l-22 26 l22 26 l-12 -13" stroke={ROSE} strokeWidth="3" fill="none" transform="rotate(90 216 182)" />
    <text x="262" y="140" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>r = 1.5 Ω</text>
    <text x="262" y="238" textAnchor="middle" fontSize="15" fill={DIM}>internal resistance</text>
    <path d="M300 182 H452" stroke={WIRE} strokeWidth="3" markerEnd="url(#a2-l8d)" />
    <circle cx="466" cy="182" r="8" fill={SKY} />
    <text x="490" y="150" textAnchor="end" fontSize="16" fontWeight="700" fill={SKY}>Terminal A (+)</text>
    <text x="466" y="222" textAnchor="middle" fontSize="15" fill={DIM}>Terminal B (−) below</text>
    <circle cx="466" cy="252" r="8" fill={SKY} />
    {/* load + voltmeter */}
    <rect x="500" y="120" width="176" height="72" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="588" y="150" textAnchor="middle" fontSize="16" fontWeight="700" fill={GREEN}>R_load 6.375 Ω</text>
    <text x="588" y="174" textAnchor="middle" fontSize="15" fill={INK}>motor load · I = 1.2 A</text>
    <rect x="500" y="216" width="176" height="60" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <text x="588" y="242" textAnchor="middle" fontSize="16" fontWeight="700" fill={SKY}>VOLTMETER A–B</text>
    <text x="588" y="264" textAnchor="middle" fontSize="16" fill={INK}>V_T = 7.65 V</text>
    {/* V-I graph */}
    <path d="M110 420 H400" stroke={WIRE} strokeWidth="2.5" />
    <path d="M110 420 V330" stroke={WIRE} strokeWidth="2.5" />
    <text x="400" y="448" textAnchor="end" fontSize="15" fill={INK}>load current I (A) →</text>
    <text x="24" y="322" fontSize="15" fill={INK}>V_T (V)</text>
    <path d="M118 344 L330 398" stroke={VIOLET} strokeWidth="4" />
    <circle cx="118" cy="344" r="6" fill={VIOLET} />
    <text x="126" y="332" fontSize="15" fill={VIOLET}>I = 0 → V_T = ℰ = 9.45 V</text>
    <circle cx="238" cy="371" r="6" fill={VIOLET} />
    <text x="248" y="362" fontSize="15" fill={INK}>I = 1.2 A → V_T = 7.65 V</text>
    <text x="44" y="478" fontSize="15" fill={DIM}>How to read: the line falls with slope −r — more current, more volts lost inside.</text>
    <FormulaPanel
      y={492}
      header="FORMULA — TERMINAL VOLTAGE"
      lines={[
        { t: 'V_T = ℰ − I·r   ·   r = (V_oc − V_T) / I', b: true },
        { t: 'Car-battery model: V_T = 12.6 − 40.0 × 0.05 = 10.6 V', c: DIM },
        { t: 'Model: r = (9.40 − 7.90) / 0.75 = 2.00 Ω', c: DIM },
      ]}
    />
  </Svg>
);

export const TerminalSagDiagram: React.FC = () => (
  <Svg title="Terminal voltage sag in three stages" h={520}>
    <Title>Terminal sag — one battery, three loads (worked example)</Title>
    {[
      { x: 24, t: '1 · NO LOAD', v: 'V_T = 9.45 V', c: GREEN, note: 'full ℰ at the terminals', note2: 'I = 0, drop in r: 0 V' },
      { x: 248, t: '2 · LOW LOAD', v: 'V_T = 9.44 V', c: AMBER, note: 'worked example, low load', note2: 'barely any sag' },
      { x: 472, t: '3 · HIGH LOAD', v: 'V_T = 7.65 V', c: ROSE, note: 'sag = 1.80 V · I = 1.2 A', note2: 'internal heat = 2.16 W' },
    ].map((s, idx) => (
      <g key={idx}>
        <rect x={s.x} y="76" width="224" height="230" rx="12" fill={PANEL} stroke={s.c} strokeWidth="2" />
        <text x={s.x + 112} y="112" textAnchor="middle" fontSize="17" fontWeight="700" fill={s.c}>{s.t}</text>
        <text x={s.x + 112} y="162" textAnchor="middle" fontSize="20" fontWeight="700" fill={s.c}>{s.v}</text>
        <text x={s.x + 112} y="204" textAnchor="middle" fontSize="15" fill={INK}>{s.note}</text>
        <text x={s.x + 112} y="230" textAnchor="middle" fontSize="15" fill={DIM}>{s.note2}</text>
        <text x={s.x + 112} y="272" textAnchor="middle" fontSize="15" fill={DIM}>ℰ = 9.45 V · r = 1.5 Ω</text>
      </g>
    ))}
    <rect x="24" y="330" width="672" height="82" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="362" fontSize="16" fill={SKY}>Short-circuit current of this source: I_sc = 6.30 A (worked example).</text>
    <text x="44" y="388" fontSize="16" fill={DIM}>A “dead” battery is often just a grown r: the EMF is fine, the sag is huge.</text>
    <text x="24" y="452" fontSize="15" fill={DIM}>ON/OFF-style state panels: same source, three load states — only I changes.</text>
  </Svg>
);
