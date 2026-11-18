import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { PWR_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/power/powerCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as OpampsSchematicsSVG.tsx)
// ============================================================================
const Fmt = ({ children, x, y, size = 12, fill = '#e2e8f0', weight = 700, anchor = 'middle', mono = true }: any) => (
  <text x={x} y={y} fontSize={size} fill={fill} fontWeight={weight} textAnchor={anchor} fontFamily={mono ? 'ui-monospace, monospace' : 'inherit'}>{children}</text>
);
const SvgGround = ({ x, y }: { x: number; y: number }) => (
  <g stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round">
    <line x1={x - 13} y1={y} x2={x + 13} y2={y} />
    <line x1={x - 8.5} y1={y + 5} x2={x + 8.5} y2={y + 5} />
    <line x1={x - 3.5} y1={y + 10} x2={x + 3.5} y2={y + 10} />
  </g>
);
const SvgDot = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="4.5" fill="#38bdf8" />;
const FormulaPanel = ({ x, y, w, lines }: { x: number; y: number; w: number; lines: string[] }) => (
  <g>
    <rect x={x} y={y} width={w} height={lines.length * 21 + 18} rx="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.6" />
    {lines.map((ln, i) => (
      <text key={i} x={x + 14} y={y + 28 + i * 21} fontSize="12.5" fill="#fde68a" fontFamily="ui-monospace, monospace" fontWeight="600">{ln}</text>
    ))}
  </g>
);
const Wire = ({ x1, y1, x2, y2, stroke = '#94a3b8' }: any) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />;
const RegBox = ({ x, y, w = 110, h = 56, label }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <text x={x + w / 2} y={y + h / 2 + 5} fontSize="13" fill="#f8fafc" fontWeight="800" textAnchor="middle" fontFamily="ui-monospace, monospace">{label}</text>
  </g>
);
const InductorH = ({ x, y }: { x: number; y: number }) => (
  <path d={`M ${x} ${y} a 9 9 0 0 1 18 0 a 9 9 0 0 1 18 0 a 9 9 0 0 1 18 0 a 9 9 0 0 1 18 0`} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
);

// ============================================================================
// DIAGRAM 1 — FUNDAMENTALS: LINEAR vs BUCK + EFFICIENCY GRAPH
// ============================================================================
const DiagramFundamentals = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">POWER CONVERSION — LINEAR vs SWITCHING, AND THE EFFICIENCY CEILING</Fmt>
    <Fmt x={200} y={66} size={13} fill="#38bdf8">LINEAR — PASS ELEMENT BURNS THE DROP</Fmt>
    <Wire x1={50} y1={130} x2={110} y2={130} stroke="#f87171" />
    <Fmt x={52} y={118} size={11.5} fill="#f87171" anchor="start">VIN 12 V</Fmt>
    <RegBox x={110} y={102} w={120} h={56} label="PASS EL." />
    <Wire x1={230} y1={130} x2={310} y2={130} stroke="#fcd34d" />
    <Fmt x={312} y={118} size={11.5} fill="#fcd34d" anchor="start">VOUT 5 V</Fmt>
    <Wire x1={310} y1={130} x2={310} y2={170} /><SvgGround x={310} y={170} />
    <Fmt x={170} y={186} size={11} fill="#fb923c">heat: (12−5) x 1 A + Iq term = 7.06 W</Fmt>
    <Fmt x={170} y={206} size={11} fill="#94a3b8" weight={500}>same current in and out → η ≤ Vout/Vin</Fmt>
    <Fmt x={590} y={66} size={13} fill="#4ade80">BUCK — SWITCH + LC AVERAGES PULSES</Fmt>
    <Wire x1={440} y1={130} x2={486} y2={130} stroke="#f87171" />
    <Fmt x={482} y={118} size={11.5} fill="#f87171" anchor="end">VIN 12 V</Fmt>
    <rect x={486} y={112} width={44} height={36} rx={6} fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={508} y={134} size={11} fill="#f8fafc">SW</Fmt>
    <Wire x1={530} y1={130} x2={560} y2={130} stroke="#c084fc" />
    <SvgDot x={560} y={130} />
    <InductorH x={560} y={130} />
    <Wire x1={632} y1={130} x2={700} y2={130} stroke="#fcd34d" />
    <Fmt x={702} y={118} size={11.5} fill="#fcd34d" anchor="start">5 V</Fmt>
    <Wire x1={560} y1={130} x2={560} y2={168} stroke="#c084fc" />
    <path d="M 548 168 L 572 168 L 560 186 Z" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Wire x1={560} y1={186} x2={560} y2={200} /><SvgGround x={560} y={200} />
    <Wire x1={668} y1={130} x2={668} y2={168} /><line x1={656} y1={168} x2={680} y2={168} stroke="#f8fafc" strokeWidth="2.2" /><line x1={656} y1={176} x2={680} y2={176} stroke="#f8fafc" strokeWidth="2.2" />
    <Wire x1={668} y1={176} x2={668} y2={200} /><SvgGround x={668} y={200} />
    <Fmt x={600} y={232} size={11} fill="#4ade80">current paths: SW on → L charges · SW off → L freewheels</Fmt>
    <Fmt x={600} y={252} size={11} fill="#94a3b8" weight={500}>loss 0.88 W at 85% class — 8x less heat (Lesson 1)</Fmt>
    {/* Efficiency graph: origin (90,500), x to 740 (ratio 0..1), y to 350 (0..100%) */}
    <Fmt x={400} y={292} size={13} fill="#c084fc">EFFICIENCY: THE LINEAR CEILING vs A BUCK CURVE (ILLUSTRATIVE BUCK SHAPE)</Fmt>
    <line x1={90} y1={500} x2={740} y2={500} stroke="#64748b" strokeWidth="2" />
    <line x1={90} y1={500} x2={90} y2={350} stroke="#64748b" strokeWidth="2" />
    <Fmt x={740} y={514} size={10.5} fill="#94a3b8" anchor="end">Vout / Vin ratio →</Fmt>
    <Fmt x={78} y={358} size={10.5} fill="#94a3b8" anchor="end">η (%)</Fmt>
    <Fmt x={78} y={428} size={10.5} fill="#94a3b8" anchor="end">50</Fmt>
    <line x1={86} y1={425} x2={90} y2={425} stroke="#64748b" strokeWidth="2" />
    <line x1={90} y1={350} x2={740} y2={500} stroke="#38bdf8" strokeWidth="2.6" />
    <Fmt x={420} y={478} size={11} fill="#38bdf8" anchor="start">linear ceiling η = Vout/Vin</Fmt>
    <line x1={90} y1={372} x2={740} y2={372} stroke="#4ade80" strokeWidth="2.2" strokeDasharray="7 5" />
    <Fmt x={600} y={362} size={11} fill="#4ade80">buck ≈ 85% class</Fmt>
    <circle cx={361} cy={413} r="5.5" fill="#fcd34d" />
    <Fmt x={361} y={458} size={11} fill="#fcd34d">12→5 V point: ceiling 41.7%</Fmt>
    <FormulaPanel x={70} y={518} w={660} lines={['η = Pout / Pin · linear: η ≤ Vout/Vin · PD = (Vin − Vout)·Iout + Vin·Iq']} />
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION
// ============================================================================
const To220 = ({ x, y, title, pins, tabLabel, warn }: any) => (
  <g>
    <Fmt x={x + 85} y={y - 14} size={12.5} fill="#38bdf8">{title}</Fmt>
    <rect x={x} y={y} width={170} height={170} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <circle cx={x + 85} cy={y + 26} r="10" fill="#020617" stroke="#94a3b8" strokeWidth="1.8" />
    <Fmt x={x + 85} y={y + 62} size={10.5} fill="#94a3b8" weight={500}>{tabLabel}</Fmt>
    {pins.map((p: any, i: number) => (
      <g key={i}>
        <line x1={x + 30 + i * 55} y1={y + 170} x2={x + 30 + i * 55} y2={y + 204} stroke="#cbd5e1" strokeWidth="6" />
        <Fmt x={x + 30 + i * 55} y={y + 226} size={11} fill={p.c}>{p.lab}</Fmt>
      </g>
    ))}
    {warn && <Fmt x={x + 85} y={y + 250} size={11} fill="#f87171">{warn}</Fmt>}
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 960 700" className="w-full h-auto select-none">
    <rect width="960" height="700" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">PACKAGES & PIN IDENTIFICATION — FIVE MAPS, ONE FAMOUS TRAP (FRONT VIEW, PINS DOWN)</Fmt>
    <To220 x={60} y={90} title="7805 — TO-220" tabLabel="TAB = GND" pins={[{ lab: '1 IN', c: '#f87171' }, { lab: '2 GND', c: '#60a5fa' }, { lab: '3 OUT', c: '#fcd34d' }]} />
    <To220 x={395} y={90} title="7905 — TO-220" tabLabel="TAB = IN" warn="⚠ GND/IN SWAPPED vs 7805" pins={[{ lab: '1 GND', c: '#60a5fa' }, { lab: '2 IN', c: '#f87171' }, { lab: '3 OUT', c: '#fcd34d' }]} />
    <To220 x={730} y={90} title="LM317 — TO-220" tabLabel="TAB = OUT" warn="⚠ TAB SHORTS OUTPUT IF BOLTED BARE" pins={[{ lab: '1 ADJ', c: '#c084fc' }, { lab: '2 OUT', c: '#fcd34d' }, { lab: '3 IN', c: '#f87171' }]} />
    {/* LM2596 TO-220-5 */}
    <Fmt x={230} y={392} size={12.5} fill="#38bdf8">LM2596 — TO-220-5 (BUCK)</Fmt>
    <rect x={70} y={406} width={320} height={150} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <circle cx={230} cy={430} r="10" fill="#020617" stroke="#94a3b8" strokeWidth="1.8" />
    <Fmt x={230} y={466} size={10.5} fill="#94a3b8" weight={500}>TAB = GND (this part — verify per datasheet)</Fmt>
    {[{ lab: '1 VIN', c: '#f87171' }, { lab: '2 OUT', c: '#c084fc' }, { lab: '3 GND', c: '#60a5fa' }, { lab: '4 FB', c: '#4ade80' }, { lab: '5 ON/OFF', c: '#fcd34d' }].map((p, i) => (
      <g key={i}>
        <line x1={105 + i * 62} y1={556} x2={105 + i * 62} y2={590} stroke="#cbd5e1" strokeWidth="6" />
        <Fmt x={105 + i * 62} y={612} size={10.5} fill={p.c}>{p.lab}</Fmt>
      </g>
    ))}
    <Fmt x={230} y={640} size={10.5} fill="#94a3b8" weight={500}>pin 2 = switch node → external inductor (not a DC output)</Fmt>
    {/* AMS1117 SOT-223 */}
    <Fmt x={680} y={392} size={12.5} fill="#38bdf8">AMS1117 — SOT-223 (TOP VIEW)</Fmt>
    <rect x={560} y={406} width={240} height={44} rx="6" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
    <Fmt x={680} y={433} size={11} fill="#fcd34d">TAB = OUT (cooling pour is LIVE)</Fmt>
    <rect x={545} y={450} width={270} height={106} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    {[{ lab: '1 GND/ADJ', c: '#60a5fa' }, { lab: '2 OUT', c: '#fcd34d' }, { lab: '3 IN', c: '#f87171' }].map((p, i) => (
      <g key={i}>
        <line x1={600 + i * 80} y1={556} x2={600 + i * 80} y2={590} stroke="#cbd5e1" strokeWidth="6" />
        <Fmt x={600 + i * 80} y={612} size={10.5} fill={p.c}>{p.lab}</Fmt>
      </g>
    ))}
    <Fmt x={680} y={640} size={10.5} fill="#94a3b8" weight={500}>dropout 1.1–1.3 V class at full current (LDO)</Fmt>
    <Fmt x={480} y={682} size={11.5} fill="#fbbf24" weight={500}>Pin-1 function differs on all five maps: IN · GND · ADJ · VIN · GND/ADJ — the datasheet governs, every time.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 3 — MATHEMATICAL MODEL
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">THE MATHEMATICAL MODEL — LM317 LAW, BUCK WAVEFORMS, THERMAL CHAIN</Fmt>
    <Fmt x={195} y={66} size={13} fill="#38bdf8">LM317 — 1.25 V HELD ACROSS R1</Fmt>
    <Wire x1={45} y1={130} x2={105} y2={130} stroke="#f87171" />
    <Fmt x={47} y={118} size={11} fill="#f87171" anchor="start">IN ≥ 8 V</Fmt>
    <RegBox x={105} y={102} w={110} h={56} label="LM317" />
    <Fmt x={160} y={96} size={10} fill="#94a3b8" weight={500}>3 IN · 2 OUT · 1 ADJ</Fmt>
    <Wire x1={215} y1={130} x2={330} y2={130} stroke="#fcd34d" />
    <SvgDot x={268} y={130} />
    <Fmt x={332} y={118} size={11} fill="#fcd34d" anchor="start">OUT 5.036 V</Fmt>
    <Wire x1={268} y1={130} x2={268} y2={196} />
    <rect x={259} y={196} width={18} height={44} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={292} y={222} size={11} fill="#e2e8f0" anchor="start">R1 240 Ω</Fmt>
    <Wire x1={268} y1={240} x2={268} y2={262} />
    <SvgDot x={268} y={262} />
    <Fmt x={252} y={266} size={11} fill="#c084fc" anchor="end">ADJ</Fmt>
    <rect x={259} y={262} width={18} height={44} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={292} y={288} size={11} fill="#e2e8f0" anchor="start">R2 720 Ω</Fmt>
    <Wire x1={268} y1={306} x2={268} y2={330} /><SvgGround x={268} y={330} />
    <Fmt x={120} y={222} size={11} fill="#4ade80" anchor="start">VREF = 1.25 V</Fmt>
    <Fmt x={120} y={242} size={11} fill="#4ade80" anchor="start">across R1 → 5.21 mA</Fmt>
    <Fmt x={195} y={368} size={10.5} fill="#94a3b8" weight={500}>+ IADJ·R2 = 50 µA x 720 Ω = 36 mV → 5.036 V total</Fmt>
    <Fmt x={600} y={66} size={13} fill="#4ade80">BUCK WAVEFORMS — 12→5 V, 2 A, 150 kHz</Fmt>
    <line x1={440} y1={170} x2={770} y2={170} stroke="#64748b" strokeWidth="1.6" />
    <path d="M 440 170 L 440 108 L 578 108 L 578 170 L 716 170 L 716 108 L 770 108" fill="none" stroke="#c084fc" strokeWidth="2.4" />
    <Fmt x={442} y={96} size={10.5} fill="#c084fc" anchor="start">switch node (V): 0 ↔ 12 V</Fmt>
    <line x1={440} y1={196} x2={578} y2={196} stroke="#f59e0b" strokeWidth="1.4" strokeDasharray="4 3" />
    <Fmt x={509} y={212} size={10.5} fill="#f59e0b">D = 41.7%</Fmt>
    <line x1={440} y1={300} x2={770} y2={300} stroke="#64748b" strokeWidth="1.6" />
    <path d="M 440 282 L 578 252 L 716 282 L 770 267" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
    <Fmt x={442} y={240} size={10.5} fill="#38bdf8" anchor="start">inductor current (A): 1.71 ↔ 2.29</Fmt>
    <line x1={740} y1={252} x2={740} y2={282} stroke="#fcd34d" strokeWidth="1.8" />
    <Fmt x={736} y={242} size={10.5} fill="#fcd34d" anchor="end">ΔIL 0.589 A</Fmt>
    <Fmt x={600} y={330} size={10.5} fill="#94a3b8" weight={500}>time → (two switching periods)</Fmt>
    <Fmt x={600} y={352} size={10.5} fill="#94a3b8" weight={500}>average IL = Iout = 2 A · filter averages node to 5 V</Fmt>
    <Fmt x={400} y={404} size={13} fill="#fb923c">THERMAL CHAIN — TEMPERATURE FLOWS LIKE CURRENT</Fmt>
    <Fmt x={52} y={458} size={12} fill="#f87171" anchor="start">Tj</Fmt>
    <rect x={92} y={440} width={120} height={34} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={152} y={461} size={11} fill="#e2e8f0">RθJC 5 °C/W</Fmt>
    <Wire x1={212} y1={457} x2={252} y2={457} />
    <rect x={252} y={440} width={140} height={34} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={322} y={461} size={11} fill="#e2e8f0">RθCS ≈ 1 °C/W</Fmt>
    <Wire x1={392} y1={457} x2={432} y2={457} />
    <rect x={432} y={440} width={130} height={34} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={497} y={461} size={11} fill="#e2e8f0">RθSA (sink)</Fmt>
    <Wire x1={562} y1={457} x2={610} y2={457} />
    <Fmt x={614} y={461} size={12} fill="#60a5fa" anchor="start">Ta (ambient)</Fmt>
    <Fmt x={400} y={500} size={11} fill="#94a3b8" weight={500}>bare package: single RθJA (board-dependent) replaces the whole chain</Fmt>
    <FormulaPanel x={70} y={524} w={660} lines={['Vout = 1.25(1 + R2/R1) + IADJ·R2 · D ≈ Vout/Vin · Tj = Ta + P·Rθ']} />
  </svg>
);

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY
// ============================================================================
const FamCard = ({ x, y, title, l1, l2, c }: any) => (
  <g>
    <rect x={x} y={y} width={178} height={128} rx="10" fill="#0f172a" stroke={c} strokeWidth="1.6" />
    <Fmt x={x + 89} y={y + 26} size={11.5} fill={c}>{title}</Fmt>
    <Fmt x={x + 89} y={y + 56} size={10.5} fill="#e2e8f0" weight={500}>{l1}</Fmt>
    <Fmt x={x + 89} y={y + 78} size={10.5} fill="#e2e8f0" weight={500}>{l2}</Fmt>
    <Fmt x={x + 89} y={y + 106} size={9.5} fill="#94a3b8" weight={500}>see Lesson 4</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">VARIANT GALLERY — EIGHT FAMILIES, EIGHT CONTRACTS</Fmt>
    <FamCard x={36} y={58} title="FIXED LINEAR" l1="78xx / 79xx" l2="dropout ~2 V class" c="#38bdf8" />
    <FamCard x={226} y={58} title="ADJUSTABLE LINEAR" l1="LM317 / LM337" l2="1.25 V + divider" c="#38bdf8" />
    <FamCard x={416} y={58} title="CLASSIC LDO" l1="AMS1117 class" l2="dropout 1.1–1.3 V class" c="#4ade80" />
    <FamCard x={606} y={58} title="MODERN CMOS LDO" l1="ceramic-stable" l2="mV dropout · µA Iq" c="#4ade80" />
    <FamCard x={36} y={202} title="BUCK" l1="step-down" l2="D ≈ Vout/Vin" c="#c084fc" />
    <FamCard x={226} y={202} title="BOOST" l1="step-up" l2="D = 1 − Vin/Vout" c="#c084fc" />
    <FamCard x={416} y={202} title="BUCK-BOOST" l1="crosses Vin" l2="battery-curve rails" c="#c084fc" />
    <FamCard x={606} y={202} title="CHARGE PUMP" l1="no inductor" l2="fixed ratios · mA class" c="#fcd34d" />
    <rect x={36} y={356} width={728} height={120} rx="10" fill="#0f172a" stroke="#f87171" strokeWidth="1.8" />
    <Fmt x={400} y={384} size={13} fill="#f87171">VOLTAGE REFERENCES — SERIES vs SHUNT (TL431)</Fmt>
    <Fmt x={400} y={412} size={11.5} fill="#e2e8f0" weight={500}>precision sources for ADC/DAC/thresholds — mA-class loads, ppm/°C drift classes, NOT power rails</Fmt>
    <Fmt x={400} y={438} size={11.5} fill="#fcd34d">TL431: Vout = 2.495 V class x (1 + R2/R1) · PINOUT VARIES by maker/package — verify, never memorise</Fmt>
    <Fmt x={400} y={462} size={10.5} fill="#94a3b8" weight={500}>shunt bias resistor is part of the design (Lesson 8 verifies both corners)</Fmt>
    <FormulaPanel x={70} y={492} w={660} lines={['Topology first → family second → verify at the corners']} />
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET CURVES
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">DATASHEET CURVES — READ AT YOUR CORNER, NOT THE HEADLINE</Fmt>
    {/* Panel 1 dropout: origin (75,300) w200 h170 */}
    <Fmt x={175} y={66} size={12} fill="#38bdf8">DROPOUT vs CURRENT</Fmt>
    <line x1={75} y1={300} x2={275} y2={300} stroke="#64748b" strokeWidth="2" /><line x1={75} y1={300} x2={75} y2={130} stroke="#64748b" strokeWidth="2" />
    <Fmt x={275} y={320} size={10} fill="#94a3b8" anchor="end">Iout (A) →</Fmt>
    <Fmt x={66} y={138} size={10} fill="#94a3b8" anchor="end">VDO (V)</Fmt>
    <path d="M 75 268 L 175 226 L 275 196" fill="none" stroke="#f87171" strokeWidth="2.4" />
    <Fmt x={88} y={152} size={10.5} fill="#f87171" anchor="start">78xx ~2 V class</Fmt>
    <path d="M 75 278 L 175 252 L 275 234" fill="none" stroke="#fcd34d" strokeWidth="2.4" />
    <Fmt x={88} y={172} size={10.5} fill="#fcd34d" anchor="start">AMS1117 1.1–1.3</Fmt>
    <path d="M 75 294 L 175 290 L 275 286" fill="none" stroke="#4ade80" strokeWidth="2.4" />
    <Fmt x={270} y={280} size={10.5} fill="#4ade80" anchor="end">modern LDO</Fmt>
    {/* Panel 2 efficiency: origin (330,300) */}
    <Fmt x={430} y={66} size={12} fill="#4ade80">BUCK η vs LOAD</Fmt>
    <line x1={330} y1={300} x2={530} y2={300} stroke="#64748b" strokeWidth="2" /><line x1={330} y1={300} x2={330} y2={130} stroke="#64748b" strokeWidth="2" />
    <Fmt x={530} y={320} size={10} fill="#94a3b8" anchor="end">Iout →</Fmt>
    <Fmt x={321} y={138} size={10} fill="#94a3b8" anchor="end">η (%)</Fmt>
    <path d="M 330 268 L 380 190 L 450 168 L 530 196" fill="none" stroke="#4ade80" strokeWidth="2.4" />
    <Fmt x={450} y={156} size={10.5} fill="#4ade80">peak ≠ your point</Fmt>
    <Fmt x={352} y={286} size={10} fill="#94a3b8" anchor="start">light-load fall</Fmt>
    {/* Panel 3 PSRR: origin (585,300) */}
    <Fmt x={685} y={66} size={12} fill="#c084fc">PSRR vs FREQUENCY</Fmt>
    <line x1={585} y1={300} x2={785} y2={300} stroke="#64748b" strokeWidth="2" /><line x1={585} y1={300} x2={585} y2={130} stroke="#64748b" strokeWidth="2" />
    <Fmt x={785} y={320} size={10} fill="#94a3b8" anchor="end">f (log) →</Fmt>
    <Fmt x={576} y={138} size={10} fill="#94a3b8" anchor="end">dB</Fmt>
    <path d="M 585 168 L 660 196 L 785 262" fill="none" stroke="#c084fc" strokeWidth="2.4" />
    <circle cx={700} cy={218} r="5" fill="#fcd34d" />
    <Fmt x={700} y={204} size={10.5} fill="#fcd34d">60 dB point</Fmt>
    <Fmt x={700} y={340} size={10.5} fill="#94a3b8" weight={500}>read at YOUR ripple frequency</Fmt>
    <Fmt x={430} y={340} size={10.5} fill="#94a3b8" weight={500}>runtime uses η at the TYPICAL load</Fmt>
    <Fmt x={175} y={340} size={10.5} fill="#94a3b8" weight={500}>design VDO at Imax, worst temp</Fmt>
    <FormulaPanel x={70} y={380} w={660} lines={['Vripple,out = Vripple,in / 10^(PSRR/20) · 60 dB → /1000: 1.0 Vpp in → 1.0 mVpp out (Lesson 5)', 'Corners: dropout at (Vin min, Imax, worst T) · heat at (Vin max, Imax, Ta max) · Iq at sleep']} />
    <Fmt x={400} y={540} size={11} fill="#94a3b8" weight={500}>Curves are class shapes for teaching — the exact part's datasheet curves govern production design.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP APPLICATIONS
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">FLAGSHIP APPLICATIONS — THREE DESIGNS, THREE VERDICTS</Fmt>
    <Fmt x={135} y={66} size={12.5} fill="#38bdf8">A · LM317 SUPPLY</Fmt>
    <RegBox x={80} y={92} w={110} h={52} label="LM317" />
    <Wire x1={40} y1={118} x2={80} y2={118} stroke="#f87171" /><Wire x1={190} y1={118} x2={250} y2={118} stroke="#fcd34d" />
    <Fmt x={247} y={110} size={10.5} fill="#fcd34d" anchor="start">5.036 V</Fmt>
    <Wire x1={250} y1={118} x2={250} y2={148} />
    <rect x={241} y={148} width={18} height={40} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={266} y={172} size={10} fill="#e2e8f0" anchor="start">R1</Fmt>
    <Wire x1={250} y1={188} x2={250} y2={196} />
    <SvgDot x={250} y={196} />
    <rect x={241} y={196} width={18} height={40} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={266} y={220} size={10} fill="#e2e8f0" anchor="start">R2</Fmt>
    <Wire x1={250} y1={236} x2={250} y2={252} /><SvgGround x={250} y={252} />
    <Fmt x={135} y={168} size={10.5} fill="#e2e8f0">R1 240 Ω · R2 720 Ω</Fmt>
    <Fmt x={135} y={188} size={10.5} fill="#e2e8f0">divider 5.21 mA = min load</Fmt>
    <Fmt x={135} y={208} size={10.5} fill="#4ade80">ADJ cap + protection diode</Fmt>
    <Fmt x={135} y={228} size={10.5} fill="#94a3b8" weight={500}>headroom at ripple TROUGH</Fmt>
    <Fmt x={400} y={66} size={12.5} fill="#fb923c">B · 7805 THERMAL</Fmt>
    <RegBox x={345} y={92} w={110} h={52} label="7805" />
    <path d="M 462 96 l 10 8 l -10 8 l 10 8 l -10 8 l 10 8 l -10 8" fill="none" stroke="#94a3b8" strokeWidth="2" />
    <Fmt x={400} y={168} size={10.5} fill="#e2e8f0">PD = 7.06 W (12→5 V, 1 A)</Fmt>
    <Fmt x={400} y={190} size={11} fill="#f87171">bare: Tj 378 °C — VOID</Fmt>
    <Fmt x={400} y={212} size={11} fill="#4ade80">sunk: 109.7 °C @ 25 °C amb ✓</Fmt>
    <Fmt x={400} y={234} size={11} fill="#f87171">sunk: 134.7 °C @ 50 °C amb ✗</Fmt>
    <Fmt x={665} y={66} size={12.5} fill="#4ade80">C · BUCK BUDGET</Fmt>
    <rect x={580} y={100} width={40} height={32} rx={6} fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={600} y={120} size={10.5} fill="#f8fafc">SW</Fmt>
    <InductorH x={624} y={116} />
    <Wire x1={696} y1={116} x2={740} y2={116} stroke="#fcd34d" />
    <Fmt x={665} y={168} size={10.5} fill="#e2e8f0">D 41.7% · ΔIL 0.589 A</Fmt>
    <Fmt x={665} y={188} size={10.5} fill="#e2e8f0">cond: 0.167 + 0.233 W</Fmt>
    <Fmt x={665} y={208} size={10.5} fill="#4ade80">bound 96.2% (cond. only)</Fmt>
    <Fmt x={665} y={228} size={10.5} fill="#fcd34d">unpriced: SW, drive, DCR,</Fmt>
    <Fmt x={665} y={246} size={10.5} fill="#fcd34d">diode, core — named, not hidden</Fmt>
    <rect x={40} y={290} width={720} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={400} y={318} size={12.5} fill="#f8fafc">THE FLAGSHIP HABIT — SAME SKELETON, EVERY DESIGN</Fmt>
    <Fmt x={60} y={348} size={11.5} fill="#4ade80" anchor="start">1 · Ideal law with the design's own numbers (set-point / duty / ripple)</Fmt>
    <Fmt x={60} y={376} size={11.5} fill="#fcd34d" anchor="start">2 · Real limits audited at the CORNER (dropout trough · Tj at Ta max · Ipk vs saturation)</Fmt>
    <Fmt x={60} y={404} size={11.5} fill="#38bdf8" anchor="start">3 · Verdict stated with its margin AND its ambient/conditions — never a bare "it works"</Fmt>
    <FormulaPanel x={70} y={470} w={660} lines={['A: 5.036 V as fitted (713 Ω → 5.000 V) · B: heatsink MANDATORY (ambient-tied margin)', 'C: 0.40 W conduction of a budget measured and reconciled (Project 4)']} />
    <Fmt x={400} y={596} size={11} fill="#94a3b8" weight={500}>All figures are the lessons' own worked values (Calculators 1–3 reproduce them).</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 7 — FAILURE & TROUBLESHOOTING
// ============================================================================
const FailPanel = ({ x, y, title, c, children }: any) => (
  <g>
    <rect x={x} y={y} width={368} height={196} rx="10" fill="#0f172a" stroke={c} strokeWidth="1.6" />
    <Fmt x={x + 184} y={y + 26} size={12} fill={c}>{title}</Fmt>
    {children}
  </g>
);
const DiagramFailure = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">FAILURE MODES — FOUR SIGNATURES, NONE CURED BY SWAPPING THE REGULATOR</Fmt>
    <FailPanel x={24} y={56} title="THERMAL CYCLING" c="#f87171">
      <path d="M 48 150 L 150 150 L 150 108 L 252 108 L 252 150 L 354 150" fill="none" stroke="#f87171" strokeWidth="2.4" transform="translate(0,-6)" />
      <Fmt x={216} y={168} size={10.5} fill="#e2e8f0" weight={500}>Vout: on… off… on (die thermostat)</Fmt>
      <Fmt x={216} y={188} size={10.5} fill="#94a3b8" weight={500}>fix the HEAT PATH (FM-1)</Fmt>
    </FailPanel>
    <FailPanel x={408} y={56} title="ESR OSCILLATION (LDO)" c="#c084fc">
      <path d="M 432 130 Q 448 108 464 130 Q 480 152 496 130 Q 512 108 528 130 Q 544 152 560 130 Q 576 108 592 130 Q 608 152 624 130 Q 640 108 656 130 Q 672 152 688 130 Q 704 108 720 130 Q 736 152 752 130" fill="none" stroke="#c084fc" strokeWidth="2.2" />
      <Fmt x={600} y={168} size={10.5} fill="#e2e8f0" weight={500}>DMM reads fine — scope AC-coupled</Fmt>
      <Fmt x={600} y={188} size={10.5} fill="#94a3b8" weight={500}>capacitor outside its ESR window (FM-2)</Fmt>
    </FailPanel>
    <FailPanel x={24} y={276} title="REVERSE-POLARITY PROTECTION" c="#fcd34d">
      <Fmt x={216} y={330} size={11} fill="#e2e8f0" weight={500}>Schottky: simple · 0.4 V class x I heat</Fmt>
      <Fmt x={216} y={354} size={11} fill="#e2e8f0" weight={500}>P-MOSFET ideal diode: mΩ-class loss</Fmt>
      <Fmt x={216} y={384} size={10.5} fill="#94a3b8" weight={500}>unprotected die: ms-class destruction (FM-3)</Fmt>
      <Fmt x={216} y={406} size={10.5} fill="#94a3b8" weight={500}>back-feed paths audited too</Fmt>
    </FailPanel>
    <FailPanel x={408} y={276} title="INRUSH — 470 µF FROM 12 V" c="#4ade80">
      <line x1={432} y1={420} x2={752} y2={420} stroke="#64748b" strokeWidth="1.6" />
      <path d="M 432 330 C 470 334 520 372 600 404 C 660 424 710 420 752 420" fill="none" stroke="#4ade80" strokeWidth="2.4" />
      <Fmt x={446} y={326} size={10.5} fill="#4ade80" anchor="start">Ipk 24 A (0.5 Ω loop)</Fmt>
      <Fmt x={600} y={448} size={10.5} fill="#94a3b8" weight={500}>τ = RC = 235 µs · E = 33.8 mJ · SOA dwell priced (FM-4)</Fmt>
    </FailPanel>
    <FormulaPanel x={70} y={492} w={660} lines={['Troubleshoot order: INPUT → HEAT maths → SCOPE → LOAD → CAPS → PIN MAP']} />
  </svg>
);

// ============================================================================
// DIAGRAM 8 — SELECTION, TL431, HYBRID
// ============================================================================
const DiagramSelection = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">SELECTION WORKFLOW, TL431 REFERENCE & THE HYBRID ARCHITECTURE</Fmt>
    <Fmt x={185} y={66} size={13} fill="#38bdf8">SEVEN QUESTIONS (Lesson 8)</Fmt>
    {['Q1 direction? → switching if crossing', 'Q2 dropout at the corner? (Calc 4)', 'Q3 thermal verdict? (Calc 2)', 'Q4 noise budget? (PSRR at fSW)', 'Q5 sleep / Iq budget? (Calc 5)', 'Q6 start-up, SOA, polarity?', 'Q7 package on YOUR board + cost?'].map((q, i) => (
      <g key={i}>
        <rect x={45} y={82 + i * 52} width={280} height={38} rx={8} fill="#0f172a" stroke="#334155" strokeWidth="1.4" />
        <Fmt x={185} y={106 + i * 52} size={10.5} fill="#e2e8f0" weight={500}>{q}</Fmt>
        {i < 6 && <line x1={185} y1={120 + i * 52} x2={185} y2={134 + i * 52} stroke="#64748b" strokeWidth="2" />}
      </g>
    ))}
    <Fmt x={590} y={66} size={13} fill="#fcd34d">TL431 SHUNT REFERENCE — 4.99 V DESIGN</Fmt>
    <Wire x1={420} y1={120} x2={520} y2={120} stroke="#f87171" />
    <Fmt x={422} y={108} size={10.5} fill="#f87171" anchor="start">FEED 9–12 V</Fmt>
    <rect x={520} y={106} width={64} height={28} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={552} y={98} size={10.5} fill="#e2e8f0">Rbias 1 kΩ</Fmt>
    <Wire x1={584} y1={120} x2={760} y2={120} stroke="#fcd34d" />
    <SvgDot x={640} y={120} />
    <Fmt x={702} y={108} size={10.5} fill="#fcd34d" anchor="start">OUT 4.99 V</Fmt>
    <Wire x1={640} y1={120} x2={640} y2={160} />
    <rect x={600} y={160} width={80} height={52} rx={8} fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={640} y={182} size={11} fill="#f8fafc">TL431</Fmt>
    <Fmt x={640} y={198} size={8.5} fill="#94a3b8" weight={500}>pins: datasheet</Fmt>
    <Wire x1={640} y1={212} x2={640} y2={250} /><SvgGround x={640} y={250} />
    <Wire x1={715} y1={120} x2={715} y2={150} />
    <rect x={706} y={150} width={18} height={40} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={733} y={174} size={10.5} fill="#e2e8f0" anchor="start">R2 10 kΩ</Fmt>
    <Wire x1={715} y1={190} x2={715} y2={198} />
    <SvgDot x={715} y={198} />
    <Wire x1={680} y1={198} x2={715} y2={198} />
    <Fmt x={707} y={192} size={9.5} fill="#c084fc" anchor="end">REF</Fmt>
    <rect x={706} y={198} width={18} height={40} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={733} y={222} size={10.5} fill="#e2e8f0" anchor="start">R1 10 kΩ</Fmt>
    <Wire x1={715} y1={238} x2={715} y2={254} /><SvgGround x={715} y={254} />
    <Fmt x={590} y={300} size={10.5} fill="#94a3b8" weight={500}>REF node = divider midpoint · VREF 2.495 V class</Fmt>
    <Fmt x={590} y={322} size={10.5} fill="#94a3b8" weight={500}>bias: 4.01 mA avail. vs 3.25 mA req. at 9 V ✓</Fmt>
    <Fmt x={590} y={392} size={13} fill="#4ade80">HYBRID: BUCK THEN LDO</Fmt>
    <RegBox x={400} y={412} w={92} h={48} label="BUCK" />
    <Wire x1={362} y1={436} x2={400} y2={436} stroke="#f87171" />
    <Fmt x={364} y={424} size={10.5} fill="#f87171" anchor="start">12 V</Fmt>
    <Wire x1={492} y1={436} x2={540} y2={436} stroke="#c084fc" />
    <Fmt x={516} y={408} size={10.5} fill="#c084fc">mid rail</Fmt>
    <RegBox x={540} y={412} w={92} h={48} label="LDO" />
    <Wire x1={632} y1={436} x2={700} y2={436} stroke="#fcd34d" />
    <Fmt x={702} y={424} size={10.5} fill="#fcd34d" anchor="start">quiet 5 V</Fmt>
    <Fmt x={590} y={486} size={10.5} fill="#e2e8f0" weight={500}>ripple: 1.0 Vpp → 1.0 mVpp (60 dB PSRR)</Fmt>
    <Fmt x={590} y={508} size={10.5} fill="#94a3b8" weight={500}>efficiency at the big drop · quiet at the small one</Fmt>
    <FormulaPanel x={70} y={540} w={660} lines={['Selection = elimination with numbers · TL431 pins verified per maker/package']} />
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY power diagram spec.
// Prop contract mirrors OpampsSchematicsCard exactly.
// ============================================================================
interface PowerSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function PowerSchematicsCard({ diagram, onOpenCalculator }: PowerSchematicsCardProps) {
  const spec = PWR_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
  const diagramId = spec.id;
  return (
    <div className="bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl my-6 text-left w-full">
      <div className="bg-slate-900 px-5 py-4 border-b border-slate-800 flex flex-wrap justify-between items-center gap-3">
        <div>
          <h4 className="text-white font-black text-base md:text-lg font-mono tracking-tight">{spec.title}</h4>
          <p className="text-slate-400 text-xs md:text-sm font-medium mt-0.5">{spec.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="bg-sky-950 text-sky-400 border border-sky-800/60 text-[10px] font-black font-mono px-2.5 py-1 rounded-md uppercase tracking-wider">{spec.topologyCategory}</span>
          {spec.linkedCalculatorId && onOpenCalculator && (
            <button
              type="button"
              onClick={() => onOpenCalculator(spec.linkedCalculatorId!)}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono"
            >
              Open Linked Calculator
            </button>
          )}
        </div>
      </div>
      <div className="p-3 bg-slate-950">
        {(() => {
          switch (diagramId) {
            case 'diag-pwr-01-conversion-fundamentals': return <DiagramFundamentals />;
            case 'diag-pwr-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-pwr-03-mathematical-model': return <DiagramModel />;
            case 'diag-pwr-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-pwr-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-pwr-06-flagship-applications': return <DiagramFlagship />;
            case 'diag-pwr-07-failure-troubleshooting': return <DiagramFailure />;
            case 'diag-pwr-08-selection-reference-projects': return <DiagramSelection />;
            default: return <DiagramFundamentals />;
          }
        })()}
      </div>
      <div className="bg-slate-900/80 px-5 py-4 border-t border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
        <div>
          <span className="text-sky-400 font-black uppercase tracking-wider block mb-1.5">Components & Node Voltages</span>
          <ul className="space-y-1 text-slate-300">
            {spec.components.map((c, idx) => (<li key={idx}><strong className="text-white">{c.refDes}:</strong> {c.value} — {c.description}</li>))}
            {spec.nodeVoltages.map((n, idx) => (<li key={`nv-${idx}`}><strong className="text-amber-400">{n.nodeName}:</strong> {n.nominalValue} ({n.meaning})</li>))}
          </ul>
        </div>
        <div>
          <span className="text-emerald-400 font-black uppercase tracking-wider block mb-1.5">Engineering Analysis</span>
          <p className="text-slate-300 leading-relaxed">{spec.engineeringExplanation}</p>
          {spec.designPitfalls.map((p, idx) => (<p key={idx} className="text-rose-400 font-bold mt-1.5">⚠ {p}</p>))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// INTERACTIVE DIAGRAM SELECTOR
// ============================================================================
export function PowerInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-pwr-01-conversion-fundamentals');
  const activeSpec: ComponentCircuitDiagramSpec = PWR_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || PWR_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — Power Management (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional power-management diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {PWR_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <PowerSchematicsCard diagram={activeSpec} />
    </div>
  );
}
