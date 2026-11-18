import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { SEN_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/sensors/sensorsCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as LogicSchematicsSVG.tsx)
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
// Vertical resistor zigzag centred on x, from y1 to y2
const ResV = ({ x, y1, y2, stroke = '#f8fafc' }: any) => {
  const mid = (y1 + y2) / 2; const h = (y2 - y1) / 2;
  const pts = `${x},${y1} ${x - 9},${mid - h * 0.55} ${x + 9},${mid - h * 0.18} ${x - 9},${mid + h * 0.18} ${x + 9},${mid + h * 0.55} ${x},${y2}`;
  return <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />;
};
// Horizontal resistor zigzag centred on y, from x1 to x2
const ResH = ({ y, x1, x2, stroke = '#f8fafc' }: any) => {
  const mid = (x1 + x2) / 2; const w = (x2 - x1) / 2;
  const pts = `${x1},${y} ${mid - w * 0.55},${y - 9} ${mid - w * 0.18},${y + 9} ${mid + w * 0.18},${y - 9} ${mid + w * 0.55},${y + 9} ${x2},${y}`;
  return <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />;
};
const Panel = ({ x, y, w, h, title, color = '#38bdf8' }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={x + w / 2} y={y + 24} size={12.5} fill={color}>{title}</Fmt>
  </g>
);

// ============================================================================
// DIAGRAM 1 — SENSING FUNDAMENTALS
// LM35 panel: x: 120 + T*3.3 (0..100 °C), y: 300 − V*200 (0..1.0 V)
// NTC panel:  x: 120 + T*3.3, y: 545 − R(kΩ)*5 (0..35 kΩ)
// ============================================================================
const DiagramFundamentals = () => (
  <svg viewBox="0 0 800 660" className="w-full h-auto select-none">
    <rect width="800" height="660" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">SENSING FUNDAMENTALS — TWO TRANSFER CURVES, SIX WORDS</Fmt>
    <Fmt x={60} y={66} size={12.5} fill="#38bdf8" anchor="start">A · LM35-CLASS LINE: SLOPE = SENSITIVITY</Fmt>
    <line x1={120} y1={80} x2={120} y2={300} stroke="#64748b" strokeWidth="2" />
    <line x1={120} y1={300} x2={470} y2={300} stroke="#64748b" strokeWidth="2" />
    <Fmt x={108} y={92} size={10.5} fill="#94a3b8" anchor="end">Vout (V)</Fmt>
    <Fmt x={470} y={340} size={10.5} fill="#94a3b8" anchor="end">T (°C)</Fmt>
    {[{ v: 1.0, lab: '1.0' }, { v: 0.5, lab: '0.5' }, { v: 0, lab: '0' }].map((t) => (
      <g key={t.lab}><line x1={114} y1={300 - t.v * 200} x2={120} y2={300 - t.v * 200} stroke="#64748b" strokeWidth="2" /><Fmt x={108} y={304 - t.v * 200} size={10} fill="#94a3b8" anchor="end">{t.lab}</Fmt></g>
    ))}
    {[{ v: 50, lab: '50' }, { v: 100, lab: '100' }].map((t) => (
      <g key={t.lab}><line x1={120 + t.v * 3.3} y1={300} x2={120 + t.v * 3.3} y2={306} stroke="#64748b" strokeWidth="2" /><Fmt x={120 + t.v * 3.3} y={320} size={10} fill="#94a3b8">{t.lab}</Fmt></g>
    ))}
    <line x1={120} y1={300} x2={450} y2={102} stroke="#4ade80" strokeWidth="2.6" />
    <SvgDot x={242} y={226} />
    <Fmt x={252} y={218} size={11} fill="#4ade80" anchor="start">37 °C → 0.370 V</Fmt>
    <Fmt x={320} y={126} size={11} fill="#4ade80">slope S = 10 mV/°C</Fmt>
    <Fmt x={150} y={330} size={10.5} fill="#94a3b8" anchor="start" weight={500}>offset 0 V at 0 °C (trimmed)</Fmt>
    {/* right vocab panel */}
    <rect x={505} y={56} width={255} height={274} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={632} y={82} size={12} fill="#fbbf24">THE VOCABULARY</Fmt>
    <Fmt x={520} y={112} size={11} fill="#e2e8f0" anchor="start">sensitivity — slope, local</Fmt>
    <Fmt x={520} y={138} size={11} fill="#e2e8f0" anchor="start">offset — output at zero input</Fmt>
    <Fmt x={520} y={164} size={11} fill="#e2e8f0" anchor="start">linearity — curve vs line gap</Fmt>
    <Fmt x={520} y={190} size={11} fill="#e2e8f0" anchor="start">hysteresis — up ≠ down path</Fmt>
    <Fmt x={520} y={216} size={11} fill="#e2e8f0" anchor="start">repeatability — scatter</Fmt>
    <Fmt x={520} y={242} size={11} fill="#e2e8f0" anchor="start">response time — τ / t90</Fmt>
    {/* hysteresis mini loop */}
    <line x1={545} y1={262} x2={545} y2={312} stroke="#64748b" strokeWidth="1.6" />
    <line x1={545} y1={312} x2={720} y2={312} stroke="#64748b" strokeWidth="1.6" />
    <path d="M 560 306 L 690 272" stroke="#f87171" strokeWidth="2.2" fill="none" />
    <path d="M 690 282 L 560 312" stroke="#60a5fa" strokeWidth="2.2" fill="none" />
    <Fmt x={632} y={268} size={10} fill="#f87171">warming ↑</Fmt>
    <Fmt x={700} y={306} size={10} fill="#60a5fa">cooling ↓</Fmt>
    <Fmt x={60} y={368} size={12.5} fill="#c084fc" anchor="start">B · NTC CURVE: SENSITIVITY IS LOCAL</Fmt>
    <line x1={120} y1={390} x2={120} y2={545} stroke="#64748b" strokeWidth="2" />
    <line x1={120} y1={545} x2={470} y2={545} stroke="#64748b" strokeWidth="2" />
    <Fmt x={108} y={404} size={10.5} fill="#94a3b8" anchor="end">R (kΩ)</Fmt>
    <Fmt x={470} y={565} size={10.5} fill="#94a3b8" anchor="end">T (°C)</Fmt>
    {[{ v: 33.62, lab: '33.6 @ 0 °C', x: 120, y: 397 }, { v: 10, lab: '10.0 @ 25 °C', x: 202, y: 501 }, { v: 3.59, lab: '3.59 @ 50 °C', x: 285, y: 529 }].map((p) => (
      <g key={p.lab}><SvgDot x={p.x} y={p.y} /><Fmt x={p.x + 12} y={p.y - 8} size={10.5} fill="#c084fc" anchor="start">{p.lab}</Fmt></g>
    ))}
    <path d="M 120 397 C 165 440, 185 482, 202 501 C 228 520, 258 526, 285 529 C 340 535, 410 539, 450 541" stroke="#c084fc" strokeWidth="2.6" fill="none" />
    <Fmt x={560} y={420} size={11} fill="#c084fc">α = −B/T² : −4.44 %/K @ 25 °C</Fmt>
    <Fmt x={560} y={446} size={11} fill="#94a3b8" weight={500}>only −3.78 %/K @ 50 °C —</Fmt>
    <Fmt x={560} y={468} size={11} fill="#94a3b8" weight={500}>the slope itself moves</Fmt>
    <Fmt x={560} y={510} size={11} fill="#f87171">response: bead τ seconds class</Fmt>
    <Fmt x={560} y={532} size={11} fill="#94a3b8" weight={500}>(mounting governs — L5/L7)</Fmt>
    <FormulaPanel x={70} y={586} w={660} lines={['Vout = S·x + Voff · S is a slope, not a promise · accuracy ≠ resolution ≠ repeatability']} />
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION (mandated pin-ID art)
// ============================================================================
const To92 = ({ x, title, pins, note, color }: any) => (
  <g>
    <Fmt x={x + 110} y={86} size={12.5} fill={color}>{title}</Fmt>
    <rect x={x} y={100} width={220} height={150} rx="26" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.2" />
    <Fmt x={x + 110} y={140} size={11} fill="#94a3b8" weight={500}>FLAT / BRANDED FACE</Fmt>
    <Fmt x={x + 110} y={160} size={11} fill="#94a3b8" weight={500}>FACING YOU · LEGS DOWN</Fmt>
    {[40, 110, 180].map((dx, i) => (
      <g key={i}>
        <line x1={x + dx} y1={250} x2={x + dx} y2={310} stroke="#cbd5e1" strokeWidth="7" />
        <Fmt x={x + dx} y={336} size={12} fill="#f8fafc">{i + 1}</Fmt>
        <Fmt x={x + dx} y={360} size={11.5} fill={color}>{pins[i]}</Fmt>
      </g>
    ))}
    <Fmt x={x + 110} y={388} size={10.5} fill="#fcd34d" weight={500}>{note}</Fmt>
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 960 740" className="w-full h-auto select-none">
    <rect width="960" height="740" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">PIN IDENTIFICATION — READ THE FACE, NAME THE PINS, THEN POWER</Fmt>
    <To92 x={90} title="LM35 — TEMPERATURE, TO-92" pins={['+Vs', 'VOUT', 'GND']} note="pin 2 = 10 mV/°C output" color="#4ade80" />
    <To92 x={650} title="A3144-CLASS — HALL SWITCH, TO-92" pins={['VCC', 'GND', 'OUT']} note="OUT = open-collector: fit a pull-up!" color="#38bdf8" />
    <Fmt x={480} y={60} size={11.5} fill="#f87171">SAME PLASTIC — SUPPLY & GROUND SWAPPED. TO-92 IS AN OUTLINE, NOT A PINOUT.</Fmt>
    {/* HC-SR04 */}
    <Panel x={50} y={410} w={420} h={180} title="HC-SR04 MODULE — PINS AS SILKSCREENED" color="#c084fc" />
    <rect x={90} y={452} width={340} height={62} rx="10" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <circle cx={170} cy={483} r={22} fill="none" stroke="#94a3b8" strokeWidth="2.2" />
    <circle cx={350} cy={483} r={22} fill="none" stroke="#94a3b8" strokeWidth="2.2" />
    <Fmt x={170} y={488} size={11} fill="#94a3b8">T</Fmt>
    <Fmt x={350} y={488} size={11} fill="#94a3b8">R</Fmt>
    {[120, 200, 280, 360].map((px, i) => (
      <g key={i}>
        <line x1={px} y1={514} x2={px} y2={540} stroke="#cbd5e1" strokeWidth="5" />
        <Fmt x={px} y={566} size={11} fill="#c084fc">{['VCC', 'TRIG', 'ECHO', 'GND'][i]}</Fmt>
      </g>
    ))}
    <Fmt x={260} y={584} size={10} fill="#94a3b8" weight={500}>check the silkscreen on YOUR board</Fmt>
    {/* DHT22 */}
    <Panel x={490} y={410} w={420} h={180} title="DHT22 / AM2302 — BARE PART vs MODULE" color="#fbbf24" />
    <Fmt x={590} y={462} size={11.5} fill="#e2e8f0">BARE: 4 PINS</Fmt>
    <Fmt x={590} y={486} size={10.5} fill="#94a3b8" weight={500}>VCC · DATA · NC · GND</Fmt>
    <Fmt x={590} y={510} size={10.5} fill="#f87171">pull-up is YOURS to fit</Fmt>
    <Fmt x={800} y={462} size={11.5} fill="#e2e8f0">MODULE: 3 PINS</Fmt>
    <Fmt x={800} y={486} size={10.5} fill="#94a3b8" weight={500}>VCC · DATA · GND</Fmt>
    <Fmt x={800} y={510} size={10.5} fill="#4ade80">pull-up fitted on the PCB</Fmt>
    <Fmt x={700} y={552} size={10.5} fill="#94a3b8" weight={500}>same sensing element — different product.</Fmt>
    <Fmt x={700} y={572} size={10.5} fill="#94a3b8" weight={500}>identify which one is in your hand</Fmt>
    <FormulaPanel x={150} y={622} w={660} lines={['Identify → continuity to rails → current-limited first power → decode & judge plausibility']} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — MATHEMATICAL MODEL (4 PANELS)
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 700" className="w-full h-auto select-none">
    <rect width="800" height="700" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE MATHEMATICAL MODEL — FOUR EQUATIONS RUN THE CHAPTER</Fmt>
    <Panel x={40} y={52} w={350} h={190} title="A · BETA EQUATION (CALC 1)" color="#c084fc" />
    <Fmt x={60} y={92} size={11} fill="#e2e8f0" anchor="start">R(0 °C) = 33.62 kΩ · R(25 °C) = 10.00 kΩ</Fmt>
    <Fmt x={60} y={116} size={11} fill="#e2e8f0" anchor="start">R(50 °C) = 3.588 kΩ · R(85 °C) = 1.087 kΩ</Fmt>
    <Fmt x={60} y={148} size={11} fill="#c084fc" anchor="start">α = −B/T² : −4.44 %/K @ 25 °C</Fmt>
    <Fmt x={60} y={172} size={11} fill="#94a3b8" anchor="start" weight={500}>kelvin inside 1/T — always</Fmt>
    <Fmt x={60} y={204} size={11} fill="#fbbf24" anchor="start">inverse: R → T (firmware direction)</Fmt>
    <Panel x={410} y={52} w={350} h={190} title="B · DIVIDER + SENSITIVITY (CALC 2)" color="#4ade80" />
    <Wire x1={470} y1={86} x2={470} y2={104} />
    <Fmt x={458} y={100} size={10.5} fill="#f87171" anchor="end">+3.3 V</Fmt>
    <ResV x={470} y1={104} y2={150} />
    <Fmt x={486} y={130} size={10.5} fill="#e2e8f0" anchor="start">Rfix 10 kΩ</Fmt>
    <SvgDot x={470} y={150} />
    <Wire x1={470} y1={150} x2={560} y2={150} />
    <Fmt x={566} y={154} size={10.5} fill="#4ade80" anchor="start">Vout 1.650 V @ 25 °C</Fmt>
    <ResV x={470} y1={150} y2={196} stroke="#c084fc" />
    <Fmt x={486} y={176} size={10.5} fill="#c084fc" anchor="start">NTC 10 kΩ</Fmt>
    <Wire x1={470} y1={196} x2={470} y2={212} />
    <SvgGround x={470} y={212} />
    <Fmt x={600} y={196} size={10.5} fill="#94a3b8">dV/dT −36.66 mV/°C</Fmt>
    <Fmt x={600} y={216} size={10.5} fill="#94a3b8" weight={500}>peak at Rfix = R_NTC</Fmt>
    <Panel x={40} y={262} w={350} h={190} title="C · BRIDGE (CALC 5)" color="#38bdf8" />
    <Fmt x={60} y={302} size={11} fill="#e2e8f0" anchor="start">quarter bridge, Vex = 5 V, ΔR/R = 0.002</Fmt>
    <Fmt x={60} y={330} size={11.5} fill="#38bdf8" anchor="start">approx: 5 × 0.002/4 = 2.500 mV</Fmt>
    <Fmt x={60} y={356} size={11.5} fill="#38bdf8" anchor="start">exact: 5 × 0.002/4.004 = 2.498 mV</Fmt>
    <Fmt x={60} y={390} size={11} fill="#94a3b8" anchor="start" weight={500}>approximation error is a number,</Fmt>
    <Fmt x={60} y={412} size={11} fill="#94a3b8" anchor="start" weight={500}>not a suspicion — 0.1% here</Fmt>
    <Panel x={410} y={262} w={350} h={190} title="D · ADC RESOLUTION (CALC 3)" color="#fbbf24" />
    <Fmt x={430} y={302} size={11} fill="#e2e8f0" anchor="start">LM35 + 10-bit/5 V: 0.488 °C/LSB</Fmt>
    <rect x={430} y={316} width={300} height={16} fill="#7f1d1d" />
    <Fmt x={430} y={356} size={11} fill="#e2e8f0" anchor="start">divider + 12-bit/3.3 V: 0.022 °C/LSB</Fmt>
    <rect x={430} y={370} width={14} height={16} fill="#14532d" />
    <Fmt x={430} y={404} size={10.5} fill="#f87171" anchor="start" weight={500}>log-spaced bars (schematic)</Fmt>
    <Fmt x={430} y={426} size={10.5} fill="#94a3b8" anchor="start" weight={500}>step size — NEVER the accuracy</Fmt>
    <FormulaPanel x={70} y={486} w={660} lines={['R(T) beta · Vout divider · Vbr ≈ Vex·(ΔR/R)/4 · Δunit = (Vref/2^N)/S', 'every flagship in Lesson 6 is a substitution into one of these four lines']} />
    <Fmt x={400} y={580} size={11} fill="#94a3b8" weight={500}>worked anchors: 3,588 Ω @ 50 °C · 1.650 V @ 25 °C · 2.50 mV bridge · 0.488 °C/LSB</Fmt>
    <Fmt x={400} y={606} size={11} fill="#94a3b8" weight={500}>nominal class constants — tolerances stated in Lessons 3 & 5, never hidden</Fmt>
    <Fmt x={400} y={640} size={11.5} fill="#4ade80">MODEL + ASSUMPTIONS + VERIFICATION — THE CHAPTER STANDARD</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY
// ============================================================================
const GalleryBox = ({ x, y, title, l1, l2, color }: any) => (
  <g>
    <rect x={x} y={y} width={175} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={x + 87} y={y + 26} size={11.5} fill={color}>{title}</Fmt>
    <Fmt x={x + 87} y={y + 62} size={10} fill="#e2e8f0" weight={500}>{l1}</Fmt>
    <Fmt x={x + 87} y={y + 96} size={10} fill="#94a3b8" weight={500}>{l2}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE SHELF BY MEASURAND — MECHANISM FIRST</Fmt>
    <GalleryBox x={40} y={56} title="NTC THERMISTOR" l1="−4.44 %/K @ 25 °C" l2="sensitive · calibrate" color="#c084fc" />
    <GalleryBox x={225} y={56} title="RTD PT100" l1="100 Ω @ 0 °C · 0.385 Ω/°C" l2="stable · standard · feeble" color="#38bdf8" />
    <GalleryBox x={410} y={56} title="LM35 CLASS" l1="10 mV/°C, trimmed" l2="linear · easy · die temp" color="#4ade80" />
    <GalleryBox x={595} y={56} title="DIGITAL MODULE" l1="±0.5 °C class (DHT22)" l2="complete · closed · slow" color="#fbbf24" />
    <GalleryBox x={40} y={226} title="LDR" l1="bright ~kΩ · dark ~MΩ" l2="THRESHOLDS ONLY" color="#f87171" />
    <GalleryBox x={225} y={226} title="PHOTODIODE" l1="Iph = ℛ·Popt, linear" l2="measures light · needs TIA" color="#4ade80" />
    <GalleryBox x={410} y={226} title="HALL SWITCH" l1="field → clean edge" l2="binary · wear-free" color="#38bdf8" />
    <GalleryBox x={595} y={226} title="ULTRASONIC" l1="echo time → distance" l2="blind zone · acoustics" color="#c084fc" />
    <GalleryBox x={40} y={396} title="PIR" l1="infrared CHANGE" l2="motion — NOT presence" color="#fbbf24" />
    <GalleryBox x={225} y={396} title="STRAIN BRIDGE" l1="GF·ε = ΔR/R → mV" l2="force · offset discipline" color="#38bdf8" />
    <GalleryBox x={410} y={396} title="THERMOCOUPLE*" l1="µV · huge span" l2="*overview — specialist" color="#94a3b8" />
    <GalleryBox x={595} y={396} title="GAS / ENVIRON*" l1="ppm-class indication" l2="*overview — calibrate!" color="#94a3b8" />
    <FormulaPanel x={70} y={566} w={660} lines={['Choose the mechanism whose weakness your application can tolerate']} />
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET PARAMETERS
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">ACCURACY ≠ RESOLUTION ≠ REPEATABILITY — THREE PICTURES</Fmt>
    <Panel x={40} y={56} w={230} h={210} title="RESOLUTION" color="#38bdf8" />
    <Fmt x={155} y={120} size={11} fill="#e2e8f0">the STEP size</Fmt>
    {[0, 1, 2, 3, 4].map((i) => (<rect key={i} x={75 + i * 32} y={210 - i * 16} width={26} height={i * 16 + 8} fill="#1e3a5f" stroke="#60a5fa" strokeWidth="1.4" />))}
    <Fmt x={155} y={248} size={10.5} fill="#94a3b8" weight={500}>0.488 °C/LSB can still</Fmt>
    <Fmt x={155} y={264} size={10.5} fill="#94a3b8" weight={500}>sit 2 °C from the truth</Fmt>
    <Panel x={285} y={56} w={230} h={210} title="REPEATABILITY" color="#4ade80" />
    <Fmt x={400} y={120} size={11} fill="#e2e8f0">the SCATTER</Fmt>
    {[[370, 180], [385, 165], [378, 195], [392, 182], [368, 172], [388, 190]].map((p, i) => (<circle key={i} cx={p[0]} cy={p[1]} r="5" fill="#4ade80" />))}
    <line x1={430} y1={140} x2={430} y2={230} stroke="#f87171" strokeWidth="2.4" />
    <Fmt x={400} y={248} size={10.5} fill="#94a3b8" weight={500}>tight cluster — possibly</Fmt>
    <Fmt x={400} y={264} size={10.5} fill="#94a3b8" weight={500}>around the WRONG value</Fmt>
    <Fmt x={452} y={150} size={10} fill="#f87171" anchor="start">truth</Fmt>
    <Panel x={530} y={56} w={230} h={210} title="ACCURACY" color="#fbbf24" />
    <Fmt x={645} y={120} size={11} fill="#e2e8f0">distance from TRUTH</Fmt>
    <circle cx={645} cy={182} r={42} fill="none" stroke="#64748b" strokeWidth="1.6" />
    <circle cx={645} cy={182} r={24} fill="none" stroke="#64748b" strokeWidth="1.6" />
    <circle cx={645} cy={182} r={5} fill="#f87171" />
    {[[618, 168], [628, 190], [612, 182]].map((p, i) => (<circle key={i} cx={p[0]} cy={p[1]} r="4.5" fill="#fbbf24" />))}
    <Fmt x={645} y={248} size={10.5} fill="#94a3b8" weight={500}>cluster + its offset</Fmt>
    <Fmt x={645} y={264} size={10.5} fill="#94a3b8" weight={500}>from the bullseye</Fmt>
    <Fmt x={60} y={310} size={12.5} fill="#38bdf8" anchor="start">THE BUDGET (LESSON 5, ILLUSTRATIVE TERMS) — SAME CHANNEL, TWO HONEST NUMBERS</Fmt>
    <Fmt x={60} y={344} size={11} fill="#e2e8f0" anchor="start">worst-case Σ|E|</Fmt>
    <rect x={200} y={330} width={342} height={20} fill="#7f1d1d" />
    <Fmt x={552} y={345} size={11} fill="#f87171" anchor="start">±1.71 °C</Fmt>
    <Fmt x={60} y={380} size={11} fill="#e2e8f0" anchor="start">RSS √(ΣE²)</Fmt>
    <rect x={200} y={366} width={224} height={20} fill="#14532d" />
    <Fmt x={434} y={381} size={11} fill="#4ade80" anchor="start">≈ ±1.12 °C</Fmt>
    <Fmt x={60} y={416} size={11} fill="#fbbf24" anchor="start">+ self-heating bias up to +0.27 °C carried separately (one-sided)</Fmt>
    <Fmt x={60} y={452} size={11} fill="#94a3b8" anchor="start" weight={500}>excitation trade: signal ∝ I · heating ∝ I² · drift sets the recalibration date</Fmt>
    <Fmt x={60} y={478} size={11} fill="#94a3b8" anchor="start" weight={500}>MIN/MAX columns are the design — TYP is a photograph of one good day</Fmt>
    <FormulaPanel x={70} y={506} w={660} lines={['Convert every term to the same units at YOUR operating point — then combine, labelled']} />
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP APPLICATIONS (divider + bridge as real schematics)
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 960 780" className="w-full h-auto select-none">
    <rect width="960" height="780" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">FLAGSHIPS — FOUR DESIGNS, EVERY LABEL A WORKED NUMBER</Fmt>
    {/* A: divider thermometer */}
    <Panel x={30} y={52} w={440} h={300} title="A · THERMISTOR DIVIDER THERMOMETER" color="#4ade80" />
    <Wire x1={130} y1={110} x2={130} y2={130} />
    <Fmt x={130} y={102} size={11} fill="#f87171">+3.3 V (ratiometric)</Fmt>
    <ResV x={130} y1={130} y2={185} />
    <Fmt x={146} y={162} size={11} fill="#e2e8f0" anchor="start">R1 10 kΩ 1%</Fmt>
    <SvgDot x={130} y={185} />
    <Wire x1={130} y1={185} x2={250} y2={185} />
    <rect x={250} y={163} width={120} height={44} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={310} y={181} size={11} fill="#f8fafc">ADC 12-BIT</Fmt>
    <Fmt x={310} y={199} size={10} fill="#4ade80">1.650 V @ 25 °C</Fmt>
    <ResV x={130} y1={185} y2={240} stroke="#c084fc" />
    <Fmt x={146} y={216} size={11} fill="#c084fc" anchor="start">RT1 NTC 10K/B3950</Fmt>
    <Wire x1={130} y1={240} x2={130} y2={262} />
    <SvgGround x={130} y={262} />
    <Fmt x={300} y={248} size={10.5} fill="#94a3b8">−36.66 mV/°C · 0.022 °C/LSB</Fmt>
    <Fmt x={300} y={270} size={10.5} fill="#94a3b8" weight={500}>I = 0.165 mA · P = 0.272 mW</Fmt>
    <Fmt x={300} y={292} size={10.5} fill="#4ade80" weight={500}>firmware inverts beta on R</Fmt>
    <Fmt x={300} y={314} size={10.5} fill="#94a3b8" weight={500}>50 °C → 0.871 V (Calc 2)</Fmt>
    {/* B: TIA */}
    <Panel x={490} y={52} w={440} h={300} title="B · PHOTODIODE TIA (FOLDER 21)" color="#38bdf8" />
    <Fmt x={540} y={120} size={11} fill="#94a3b8" weight={500}>light ↓↓</Fmt>
    <polygon points="540,140 540,175 575,157" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <line x1={580} y1={138} x2={580} y2={177} stroke="#f8fafc" strokeWidth="2.6" />
    <Fmt x={551} y={196} size={10.5} fill="#e2e8f0">BPW34</Fmt>
    <Wire x1={580} y1={157} x2={640} y2={157} />
    <Wire x1={540} y1={157} x2={515} y2={157} />
    <Wire x1={515} y1={157} x2={515} y2={230} />
    <SvgGround x={515} y={230} />
    <SvgDot x={640} y={157} />
    <polygon points="640,120 640,195 715,157" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={652} y={140} size={13} fill="#f8fafc" anchor="start">−</Fmt>
    <Fmt x={652} y={182} size={13} fill="#f8fafc" anchor="start">+</Fmt>
    <Wire x1={640} y1={178} x2={600} y2={178} />
    <Wire x1={600} y1={178} x2={600} y2={230} />
    <SvgGround x={600} y={230} />
    <Wire x1={640} y1={110} x2={640} y2={120} />
    <Wire x1={640} y1={110} x2={790} y2={110} />
    <Wire x1={790} y1={110} x2={790} y2={157} />
    <ResH y={110} x1={665} y2={110} x2={765} />
    <Fmt x={715} y={98} size={10.5} fill="#fbbf24">Rf 100 kΩ ∥ Cf 5 pF class</Fmt>
    <Wire x1={715} y1={157} x2={830} y2={157} />
    <Fmt x={836} y={161} size={11} fill="#38bdf8" anchor="start">Vout</Fmt>
    <Fmt x={710} y={258} size={11} fill="#38bdf8">Vout = +Iph·Rf : 10 µA → +1.00 V</Fmt>
    <Fmt x={710} y={280} size={10.5} fill="#94a3b8" weight={500}>cathode → virtual earth · anode → GND</Fmt>
    <Fmt x={710} y={300} size={10.5} fill="#94a3b8" weight={500}>Cf = stability, not an option</Fmt>
    <Fmt x={710} y={320} size={10.5} fill="#94a3b8" weight={500}>full treatment: Folder 21 / Op-Amps</Fmt>
    {/* C: ultrasonic timing */}
    <Panel x={30} y={372} w={440} h={240} title="C · HC-SR04 TIMING (CALC 4)" color="#c084fc" />
    <Fmt x={55} y={428} size={11} fill="#e2e8f0" anchor="start">TRIG</Fmt>
    <path d="M 110 428 L 150 428 L 150 408 L 185 408 L 185 428 L 420 428" stroke="#4ade80" strokeWidth="2.4" fill="none" />
    <Fmt x={55} y={478} size={11} fill="#e2e8f0" anchor="start">ECHO</Fmt>
    <path d="M 110 478 L 165 478 L 165 452 L 385 452 L 385 478 L 420 478" stroke="#c084fc" strokeWidth="2.4" fill="none" />
    <line x1={165} y1={492} x2={385} y2={492} stroke="#fbbf24" strokeWidth="2" />
    <Fmt x={275} y={514} size={11.5} fill="#fbbf24">t_echo = 5.82 ms → d = 1.00 m @ 20 °C</Fmt>
    <Fmt x={250} y={544} size={10.5} fill="#94a3b8" weight={500}>timeout = NO ECHO — never a distance</Fmt>
    <Fmt x={250} y={568} size={10.5} fill="#94a3b8" weight={500}>blind zone: first few cm class</Fmt>
    <Fmt x={250} y={592} size={10.5} fill="#f87171" weight={500}>forget ÷2 → every distance doubles</Fmt>
    {/* D: bridge */}
    <Panel x={490} y={372} w={440} h={240} title="D · WHEATSTONE BRIDGE + GAIN (CALC 5)" color="#fbbf24" />
    <Fmt x={710} y={412} size={11} fill="#f87171">Vex 5 V</Fmt>
    <Wire x1={710} y1={418} x2={710} y2={436} />
    <SvgDot x={710} y={436} />
    <polyline points="710,436 685.4,442.6 678.6,463 657.4,459.4 640,478" fill="none" stroke="#fbbf24" strokeWidth="2.4" strokeLinejoin="round" />
    <polyline points="710,436 727.4,454.6 748.6,451 755.4,471.4 780,478" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinejoin="round" />
    <polyline points="640,478 657.4,496.6 678.6,493 685.4,513.4 710,520" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinejoin="round" />
    <polyline points="780,478 755.4,484.6 748.6,505 727.4,501.4 710,520" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinejoin="round" />
    <SvgDot x={710} y={520} />
    <Wire x1={710} y1={520} x2={710} y2={538} />
    <SvgGround x={710} y={538} />
    <SvgDot x={640} y={478} />
    <SvgDot x={780} y={478} />
    <Wire x1={640} y1={478} x2={560} y2={478} />
    <Wire x1={780} y1={478} x2={830} y2={478} />
    <Fmt x={565} y={466} size={10.5} fill="#fbbf24" anchor="start">2.50 mV</Fmt>
    <Fmt x={836} y={482} size={10.5} fill="#e2e8f0" anchor="start">→ in-amp</Fmt>
    <Fmt x={836} y={502} size={10.5} fill="#4ade80" anchor="start">G=400</Fmt>
    <Fmt x={836} y={522} size={10.5} fill="#4ade80" anchor="start">→ 1.00 V</Fmt>
    <Fmt x={620} y={566} size={10.5} fill="#f87171">active arm: gauge ΔR/R = GF·ε = 0.002</Fmt>
    <Fmt x={620} y={590} size={10.5} fill="#94a3b8" weight={500}>gain multiplies OFFSET too — null first</Fmt>
    <FormulaPanel x={150} y={640} w={660} lines={['A: divider+beta · B: +Iph·Rf · C: t·c/2 · D: Vex·(ΔR/R)/4 × G']} />
    <Fmt x={480} y={726} size={10.5} fill="#94a3b8" weight={500}>sensors fail at their interfaces — flagships are designed at them</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 7 — FAILURE MODES
// ============================================================================
const DiagramFailure = () => (
  <svg viewBox="0 0 800 640" className="w-full h-auto select-none">
    <rect width="800" height="640" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">FAILURE PANELS — THE FAULT, DRAWN AS A CIRCUIT</Fmt>
    <Panel x={40} y={52} w={350} h={230} title="FM-1 · SELF-HEATING" color="#f87171" />
    <ResV x={120} y1={110} y2={165} stroke="#c084fc" />
    <Fmt x={136} y={142} size={10.5} fill="#e2e8f0" anchor="start">bead: P = I²R = 0.272 mW</Fmt>
    <Wire x1={120} y1={165} x2={120} y2={185} />
    <SvgGround x={120} y={185} />
    <Fmt x={60} y={222} size={11} fill="#f87171" anchor="start">ΔT ≈ +0.27 °C (illustrative δ)</Fmt>
    <Fmt x={60} y={246} size={10.5} fill="#94a3b8" anchor="start" weight={500}>test: vary excitation — reading follows?</Fmt>
    <Fmt x={60} y={268} size={10.5} fill="#4ade80" anchor="start">cure: pulse it (1% duty → ≈ +0.003 °C)</Fmt>
    <Panel x={410} y={52} w={350} h={230} title="FM-2 · LEAD RESISTANCE" color="#fbbf24" />
    <Fmt x={430} y={104} size={11} fill="#e2e8f0" anchor="start">meter —[1 Ω lead]— PT100 —[1 Ω lead]—</Fmt>
    <Fmt x={430} y={140} size={11.5} fill="#fbbf24" anchor="start">error = 2 Ω / 0.385 Ω/°C = +5.19 °C</Fmt>
    <Fmt x={430} y={172} size={11} fill="#e2e8f0" anchor="start">PT1000: +0.52 °C · 3-wire: matched-cancel</Fmt>
    <Fmt x={430} y={198} size={11} fill="#4ade80" anchor="start">4-wire Kelvin: ≈ 0 °C</Fmt>
    <Fmt x={430} y={232} size={10.5} fill="#94a3b8" anchor="start" weight={500}>test: short the FAR end — read the leads alone</Fmt>
    <Fmt x={430} y={256} size={10.5} fill="#94a3b8" anchor="start" weight={500}>never calibrate out a cable length</Fmt>
    <Panel x={40} y={302} w={350} h={230} title="FM-3 · PICKUP ON HIGH-Z NODES" color="#38bdf8" />
    <path d="M 70 380 q 12 -26 24 0 q 12 26 24 0 q 12 -26 24 0 q 12 26 24 0" stroke="#f87171" strokeWidth="2.4" fill="none" />
    <Fmt x={200} y={352} size={11} fill="#f87171">mains hum couples in</Fmt>
    <SvgDot x={200} y={430} />
    <Fmt x={60} y={462} size={11} fill="#e2e8f0" anchor="start">weak node (MΩ class) cannot swamp it</Fmt>
    <Fmt x={60} y={492} size={10.5} fill="#94a3b8" anchor="start" weight={500}>test: hand approaches → reading moves</Fmt>
    <Fmt x={60} y={516} size={10.5} fill="#4ade80" anchor="start">cure: lower Z · twist/shield · filter</Fmt>
    <Panel x={410} y={302} w={350} h={230} title="FM-4/5 · DAMP & AGING" color="#c084fc" />
    <Fmt x={430} y={352} size={11} fill="#e2e8f0" anchor="start">moisture film = MΩ leakage across the node</Fmt>
    <line x1={450} y1={390} x2={720} y2={390} stroke="#60a5fa" strokeWidth="2.2" strokeDasharray="7 5" />
    <Fmt x={585} y={380} size={10.5} fill="#60a5fa">~ ~ damp path ~ ~</Fmt>
    <Fmt x={430} y={432} size={11} fill="#e2e8f0" anchor="start">bake-out recovers → condensation</Fmt>
    <Fmt x={430} y={458} size={11} fill="#e2e8f0" anchor="start">no recovery → aging / contamination</Fmt>
    <Fmt x={430} y={492} size={10.5} fill="#4ade80" anchor="start">cure: seal/coat/vent · recalibrate on drift</Fmt>
    <Fmt x={430} y={516} size={10.5} fill="#94a3b8" anchor="start" weight={500}>substitution test acquits the readout first</Fmt>
    <FormulaPanel x={70} y={556} w={660} lines={['Order: identity → excitation → SUBSTITUTION → node → history → model']} />
  </svg>
);

// ============================================================================
// DIAGRAM 8 — SELECTION & PROJECTS
// ============================================================================
const DiagramSelection = () => (
  <svg viewBox="0 0 800 640" className="w-full h-auto select-none">
    <rect width="800" height="640" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">SELECTION — SIX QUESTIONS, IN ORDER</Fmt>
    {[
      { q: 'Q1 MEASURAND & RANGE', w: 560, c: '#38bdf8' },
      { q: 'Q2 ACCURACY BUDGET', w: 500, c: '#4ade80' },
      { q: 'Q3 RESPONSE & SAMPLING', w: 440, c: '#fbbf24' },
      { q: 'Q4 ENVIRONMENT', w: 380, c: '#c084fc' },
      { q: 'Q5 CONDITIONING & CONVERSION', w: 320, c: '#60a5fa' },
      { q: 'Q6 CALIBRATION PLAN', w: 260, c: '#f87171' },
    ].map((r, i) => (
      <g key={r.q}>
        <rect x={70} y={58 + i * 44} width={r.w} height={34} rx="8" fill="#0f172a" stroke={r.c} strokeWidth="1.8" />
        <Fmt x={85} y={80 + i * 44} size={11.5} fill={r.c} anchor="start">{r.q}</Fmt>
      </g>
    ))}
    <rect x={660} y={58} width={110} height={250} rx="10" fill="#14532d" opacity="0.5" stroke="#4ade80" strokeWidth="1.6" />
    <Fmt x={715} y={140} size={11.5} fill="#4ade80">ONE ROW</Fmt>
    <Fmt x={715} y={164} size={11.5} fill="#4ade80">SURVIVES</Fmt>
    <Fmt x={715} y={196} size={10} fill="#94a3b8" weight={500}>runner-up</Fmt>
    <Fmt x={715} y={214} size={10} fill="#94a3b8" weight={500}>recorded</Fmt>
    <Panel x={40} y={336} w={350} h={180} title="WORKED VERDICT — COLD CHAIN" color="#4ade80" />
    <Fmt x={60} y={382} size={11} fill="#f87171" anchor="start">DHT22 class ±0.5 °C vs budget ±0.5 °C</Fmt>
    <Fmt x={60} y={406} size={11} fill="#f87171" anchor="start">→ margin ZERO — rejected at Q2</Fmt>
    <Fmt x={60} y={438} size={11} fill="#4ade80" anchor="start">NTC + 2-pt calibration survives:</Fmt>
    <Fmt x={60} y={462} size={11} fill="#e2e8f0" anchor="start">±0.32 °C WC · ≈ ±0.19 °C RSS</Fmt>
    <Fmt x={60} y={486} size={10.5} fill="#94a3b8" anchor="start" weight={500}>(illustrative residual terms)</Fmt>
    <Panel x={410} y={336} w={350} h={180} title="PROJECTS VERIFY FLAGSHIPS" color="#38bdf8" />
    <Fmt x={430} y={380} size={10.5} fill="#e2e8f0" anchor="start">P1 thermometer ↔ A · P2 LM35 ↔ L2</Fmt>
    <Fmt x={430} y={406} size={10.5} fill="#e2e8f0" anchor="start">P3 dusk switch ↔ L4 · P4 TIA ↔ B</Fmt>
    <Fmt x={430} y={432} size={10.5} fill="#e2e8f0" anchor="start">P5 ranger+T ↔ C · P6 scale ↔ D</Fmt>
    <Fmt x={430} y={466} size={10.5} fill="#94a3b8" anchor="start" weight={500}>every project has a test designed</Fmt>
    <Fmt x={430} y={488} size={10.5} fill="#94a3b8" anchor="start" weight={500}>to FAIL on a named failure mode</Fmt>
    <FormulaPanel x={70} y={540} w={660} lines={['Accuracy is a system property — purchased wherever it is cheapest']} />
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY sensors diagram spec.
// Prop contract mirrors LogicSchematicsCard exactly.
// ============================================================================
interface SensorsSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function SensorsSchematicsCard({ diagram, onOpenCalculator }: SensorsSchematicsCardProps) {
  const spec = SEN_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-sen-01-sensing-fundamentals': return <DiagramFundamentals />;
            case 'diag-sen-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-sen-03-mathematical-model': return <DiagramModel />;
            case 'diag-sen-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-sen-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-sen-06-flagship-applications': return <DiagramFlagship />;
            case 'diag-sen-07-failure-troubleshooting': return <DiagramFailure />;
            case 'diag-sen-08-selection-projects': return <DiagramSelection />;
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
export function SensorsInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-sen-01-sensing-fundamentals');
  const activeSpec: ComponentCircuitDiagramSpec = SEN_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || SEN_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">📡</span> Interactive Circuit Topology & Datasheet Explorer — Sensors & Transducers (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional sensors diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel — including the full
          LM35 / A3144 TO-92 pin-identification drawings and the thermistor-divider and Wheatstone-bridge schematics.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {SEN_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <SensorsSchematicsCard diagram={activeSpec} />
    </div>
  );
}
