import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { EM_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/electromechanical/electromechanicalCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as SensorsSchematicsSVG.tsx)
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
const ResV = ({ x, y1, y2, stroke = '#f8fafc' }: any) => {
  const mid = (y1 + y2) / 2; const h = (y2 - y1) / 2;
  const pts = `${x},${y1} ${x - 9},${mid - h * 0.55} ${x + 9},${mid - h * 0.18} ${x - 9},${mid + h * 0.18} ${x + 9},${mid + h * 0.55} ${x},${y2}`;
  return <polyline points={pts} fill="none" stroke={stroke} strokeWidth="2.4" strokeLinejoin="round" />;
};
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
// Capacitor symbol: vertical wire with two plates (for crystal legs / debounce)
const CapV = ({ x, yTop, yBot }: any) => (
  <g stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round">
    <line x1={x} y1={yTop} x2={x} y2={yTop + (yBot - yTop) / 2 - 4} />
    <line x1={x - 13} y1={yTop + (yBot - yTop) / 2 - 4} x2={x + 13} y2={yTop + (yBot - yTop) / 2 - 4} />
    <line x1={x - 13} y1={yTop + (yBot - yTop) / 2 + 4} x2={x + 13} y2={yTop + (yBot - yTop) / 2 + 4} />
    <line x1={x} y1={yTop + (yBot - yTop) / 2 + 4} x2={x} y2={yBot} />
  </g>
);

// ============================================================================
// DIAGRAM 1 — FUNDAMENTALS
// ============================================================================
const DiagramFundamentals = () => (
  <svg viewBox="0 0 800 680" className="w-full h-auto select-none">
    <rect width="800" height="680" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">FUNDAMENTALS — WHAT MOVES, WHAT PUSHES IT, HOW IT LIES</Fmt>
    <Panel x={40} y={52} w={350} h={260} title="A · RELAY CROSS-SECTION: THE FORCE CHAIN" color="#4ade80" />
    {/* coil */}
    <rect x={70} y={120} width={70} height={110} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    {[140, 165, 190, 215].map((yy) => (<path key={yy} d={`M 70 ${yy} q 17 -14 35 0 q 17 14 35 0`} fill="none" stroke="#fbbf24" strokeWidth="2" />))}
    <Fmt x={105} y={104} size={11} fill="#fbbf24">COIL</Fmt>
    <Fmt x={105} y={256} size={10.5} fill="#94a3b8" weight={500}>Icoil → magnetic pull</Fmt>
    <Fmt x={105} y={276} size={10.5} fill="#94a3b8" weight={500}>SRD class: 71.4 mA</Fmt>
    {/* armature + contacts */}
    <line x1={185} y1={110} x2={300} y2={150} stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
    <circle cx={185} cy={110} r={6} fill="#38bdf8" />
    <Fmt x={185} y={96} size={10.5} fill="#38bdf8">pivot</Fmt>
    <path d="M 250 128 l 10 -12 l 10 12 l 10 -12 l 10 12" fill="none" stroke="#94a3b8" strokeWidth="2.2" />
    <Fmt x={300} y={104} size={10.5} fill="#94a3b8" anchor="end">spring</Fmt>
    <SvgDot x={300} y={150} />
    <Fmt x={312} y={140} size={11} fill="#4ade80" anchor="start">COM</Fmt>
    <SvgDot x={330} y={118} />
    <Fmt x={342} y={112} size={11} fill="#e2e8f0" anchor="start">NO</Fmt>
    <SvgDot x={330} y={186} />
    <Fmt x={342} y={192} size={11} fill="#e2e8f0" anchor="start">NC</Fmt>
    <Fmt x={245} y={230} size={10.5} fill="#94a3b8" weight={500}>contact FORCE sets</Fmt>
    <Fmt x={245} y={250} size={10.5} fill="#94a3b8" weight={500}>Rc (mΩ class) → rating</Fmt>
    <Fmt x={245} y={282} size={10.5} fill="#f87171" weight={500}>opening under load → ARC</Fmt>
    {/* bounce waveform */}
    <Panel x={410} y={52} w={350} h={260} title="B · BOUNCE: ONE PRESS, MANY EDGES" color="#f87171" />
    <line x1={450} y1={110} x2={450} y2={230} stroke="#64748b" strokeWidth="2" />
    <line x1={450} y1={230} x2={730} y2={230} stroke="#64748b" strokeWidth="2" />
    <Fmt x={458} y={120} size={10.5} fill="#94a3b8" anchor="start">state</Fmt>
    <Fmt x={730} y={252} size={10.5} fill="#94a3b8" anchor="end">time (ms)</Fmt>
    <path d="M 450 215 L 505 215 L 505 140 L 522 140 L 522 215 L 538 215 L 538 140 L 556 140 L 556 215 L 574 215 L 574 140 L 730 140" stroke="#f87171" strokeWidth="2.6" fill="none" />
    <line x1={505} y1={262} x2={574} y2={262} stroke="#fbbf24" strokeWidth="2" />
    <Fmt x={540} y={282} size={10.5} fill="#fbbf24">bounce burst — ms class</Fmt>
    <Fmt x={660} y={128} size={10.5} fill="#4ade80">settled CLOSED</Fmt>
    <Fmt x={590} y={300} size={10.5} fill="#94a3b8" weight={500}>a counter sees EVERY edge (L1/L6)</Fmt>
    {/* lifetimes */}
    <Fmt x={60} y={352} size={12.5} fill="#38bdf8" anchor="start">TWO LIFETIMES — SAME RELAY, DIFFERENT COMPONENTS WEARING OUT</Fmt>
    <Fmt x={60} y={386} size={11} fill="#e2e8f0" anchor="start">MECHANICAL (unloaded)</Fmt>
    <rect x={60} y={396} width={680} height={20} fill="#14532d" />
    <Fmt x={735} y={411} size={11} fill="#4ade80" anchor="end">10,000,000 class</Fmt>
    <Fmt x={60} y={442} size={11} fill="#e2e8f0" anchor="start">ELECTRICAL (at rated load)</Fmt>
    <rect x={60} y={452} width={68} height={20} fill="#7f1d1d" />
    <Fmt x={140} y={467} size={11} fill="#f87171" anchor="start">100,000 class — the planning figure (log-spaced bars)</Fmt>
    <Fmt x={60} y={506} size={11} fill="#fbbf24" anchor="start">worked: 6 ops/h × 24 h = 144/day → electrical life ≈ 694 days ≈ 1.9 years</Fmt>
    <Fmt x={60} y={532} size={11} fill="#94a3b8" anchor="start" weight={500}>contact heating check: P = I²·Rc — (10 A)² × 10 mΩ = 1 W at the spots</Fmt>
    <FormulaPanel x={70} y={560} w={660} lines={['Actuate honestly · debounce always · specify ELECTRICAL life at YOUR load']} />
    <Fmt x={400} y={648} size={11} fill="#94a3b8" weight={500}>crystals belong here too: a vibrating bar is a moving part (drive level = its force limit)</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 2 — TERMINAL IDENTIFICATION (mandated identification art)
// ============================================================================
const DiagramIdentification = () => (
  <svg viewBox="0 0 960 800" className="w-full h-auto select-none">
    <rect width="960" height="800" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">TERMINAL IDENTIFICATION — DRAWINGS + METER, NEVER MEMORY</Fmt>
    <Fmt x={480} y={60} size={11.5} fill="#f87171">RELAY TERMINAL LAYOUTS VARY BY MODEL — IDENTIFY BY DATASHEET + CONTINUITY</Fmt>
    {/* Relay structure */}
    <Panel x={30} y={74} w={440} h={330} title="RELAY INTERNAL STRUCTURE (SPDT CLASS)" color="#4ade80" />
    <rect x={70} y={150} width={64} height={100} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    {[172, 196, 220].map((yy) => (<path key={yy} d={`M 70 ${yy} q 16 -13 32 0 q 16 13 32 0`} fill="none" stroke="#fbbf24" strokeWidth="2" />))}
    <Fmt x={102} y={136} size={11} fill="#fbbf24">COIL</Fmt>
    <Fmt x={102} y={272} size={10.5} fill="#94a3b8" weight={500}>pair reads ~70 Ω</Fmt>
    <Fmt x={102} y={290} size={10.5} fill="#94a3b8" weight={500}>(SRD-05 class)</Fmt>
    <line x1={175} y1={140} x2={290} y2={176} stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
    <circle cx={175} cy={140} r={6} fill="#38bdf8" />
    <SvgDot x={290} y={176} />
    <Fmt x={290} y={162} size={11} fill="#4ade80">COM</Fmt>
    <SvgDot x={322} y={140} />
    <Fmt x={334} y={134} size={11} fill="#e2e8f0" anchor="start">NO</Fmt>
    <SvgDot x={322} y={216} />
    <Fmt x={334} y={222} size={11} fill="#e2e8f0" anchor="start">NC</Fmt>
    <Fmt x={250} y={300} size={10.5} fill="#94a3b8" weight={500}>rest: COM–NC closed · COM–NO open</Fmt>
    <Fmt x={250} y={322} size={10.5} fill="#94a3b8" weight={500}>energised: pairs swap — that test FINDS COM</Fmt>
    <Fmt x={250} y={352} size={10.5} fill="#fcd34d" weight={500}>pin POSITIONS come from YOUR part’s drawing</Fmt>
    <Fmt x={250} y={374} size={10.5} fill="#fcd34d" weight={500}>— this art teaches structure, not a layout</Fmt>
    {/* Tact switch pairs */}
    <Panel x={490} y={74} w={440} h={330} title="6×6 mm TACT SWITCH — CONNECTED PAIRS TRAP" color="#c084fc" />
    <rect x={620} y={130} width={180} height={150} rx="14" fill="#1e293b" stroke="#94a3b8" strokeWidth="2.2" />
    <circle cx={710} cy={205} r={34} fill="#334155" stroke="#e2e8f0" strokeWidth="2" />
    <Fmt x={710} y={209} size={11} fill="#e2e8f0">PRESS</Fmt>
    {/* internal pair links */}
    <line x1={648} y1={112} x2={648} y2={298} stroke="#4ade80" strokeWidth="6" />
    <line x1={772} y1={112} x2={772} y2={298} stroke="#38bdf8" strokeWidth="6" />
    {[112, 298].map((yy) => (<g key={yy}><line x1={648} y1={yy} x2={672} y2={yy === 112 ? 140 : 270} stroke="#cbd5e1" strokeWidth="4" /><line x1={772} y1={yy} x2={748} y2={yy === 112 ? 140 : 270} stroke="#cbd5e1" strokeWidth="4" /></g>))}
    <Fmt x={600} y={190} size={11.5} fill="#4ade80" anchor="end">PAIR A</Fmt>
    <Fmt x={600} y={210} size={10} fill="#4ade80" anchor="end">= ONE node</Fmt>
    <Fmt x={820} y={190} size={11.5} fill="#38bdf8" anchor="start">PAIR B</Fmt>
    <Fmt x={820} y={210} size={10} fill="#38bdf8" anchor="start">= ONE node</Fmt>
    <Fmt x={710} y={330} size={10.5} fill="#f87171">wiring across ONE pair = permanently closed!</Fmt>
    <Fmt x={710} y={354} size={10.5} fill="#94a3b8" weight={500}>press bridges A ↔ B · VERIFY pairing by continuity</Fmt>
    <Fmt x={710} y={376} size={10.5} fill="#94a3b8" weight={500}>(common pattern drawn — your part, your meter)</Fmt>
    {/* ULN2003 DIP-16 */}
    <Panel x={30} y={424} w={900} h={250} title="ULN2003 DIP-16 PINOUT — INPUTS 1–7 · GND 8 · COM 9 · OUTPUTS 16–10" color="#fbbf24" />
    <rect x={230} y={500} width={500} height={90} rx="10" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <path d="M 455 500 a 25 14 0 0 0 50 0" fill="none" stroke="#94a3b8" strokeWidth="2" />
    <Fmt x={480} y={552} size={13} fill="#f8fafc">ULN2003</Fmt>
    {/* bottom pins 1..8 left->right ; top pins 16..9 left->right */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const px = 262 + i * 62;
      const topLabels = ['OUT1·16', 'OUT2·15', 'OUT3·14', 'OUT4·13', 'OUT5·12', 'OUT6·11', 'OUT7·10', 'COM·9'];
      const botLabels = ['IN1·1', 'IN2·2', 'IN3·3', 'IN4·4', 'IN5·5', 'IN6·6', 'IN7·7', 'GND·8'];
      return (
        <g key={i}>
          <line x1={px} y1={474} x2={px} y2={500} stroke="#cbd5e1" strokeWidth="5" />
          <Fmt x={px} y={462} size={10} fill={i === 7 ? '#f87171' : '#38bdf8'}>{topLabels[i]}</Fmt>
          <line x1={px} y1={590} x2={px} y2={616} stroke="#cbd5e1" strokeWidth="5" />
          <Fmt x={px} y={638} size={10} fill={i === 7 ? '#94a3b8' : '#4ade80'}>{botLabels[i]}</Fmt>
        </g>
      );
    })}
    <Fmt x={480} y={662} size={10.5} fill="#f87171">COM (pin 9) → load rail, or the clamp diodes protect NOTHING</Fmt>
    <FormulaPanel x={150} y={692} w={660} lines={['Identify → continuity to rails → current-limited first power → verify the action']} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — MATHEMATICAL MODEL
// Quadrature: A high from x=480..600, B high from 540..660 (quarter-cycle shift)
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 720" className="w-full h-auto select-none">
    <rect width="800" height="720" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE MATHEMATICAL MODEL — FIVE LINES RUN THE CHAPTER</Fmt>
    <Panel x={40} y={52} w={350} h={180} title="A · COIL (CALC 2)" color="#4ade80" />
    <Fmt x={60} y={92} size={11} fill="#e2e8f0" anchor="start">I = V/R = 5/70 → 71.4 mA</Fmt>
    <Fmt x={60} y={118} size={11} fill="#e2e8f0" anchor="start">P = V·I → 357 mW (SRD class)</Fmt>
    <Fmt x={60} y={150} size={11} fill="#fbbf24" anchor="start">corner: Vsupply(min) − Vdriver</Fmt>
    <Fmt x={60} y={172} size={11} fill="#fbbf24" anchor="start">≥ must-operate (hot) — L5</Fmt>
    <Fmt x={60} y={204} size={10.5} fill="#94a3b8" anchor="start" weight={500}>copper R rises ~0.4%/°C class</Fmt>
    <Panel x={410} y={52} w={350} h={180} title="B · CONTACT DERATING" color="#f87171" />
    <Fmt x={430} y={92} size={11} fill="#e2e8f0" anchor="start">headline = RESISTIVE only</Fmt>
    <Fmt x={430} y={122} size={11} fill="#f87171" anchor="start">DC &lt; AC (no zero crossing)</Fmt>
    <Fmt x={430} y={148} size={11} fill="#f87171" anchor="start">inductive &lt; resistive (break arc)</Fmt>
    <Fmt x={430} y={174} size={11} fill="#f87171" anchor="start">lamp/motor: MAKE surge rules</Fmt>
    <Fmt x={430} y={204} size={10.5} fill="#94a3b8" anchor="start" weight={500}>rating = V + I + waveform + load type</Fmt>
    <Panel x={40} y={252} w={350} h={200} title="C · CRYSTAL LOAD (CALC 1)" color="#c084fc" />
    <Fmt x={60} y={292} size={11.5} fill="#c084fc" anchor="start">CL = C1·C2/(C1+C2) + Cstray</Fmt>
    <Fmt x={60} y={322} size={11} fill="#e2e8f0" anchor="start">CL 18 pF, stray 5 → legs 26 pF</Fmt>
    <Fmt x={60} y={348} size={11} fill="#e2e8f0" anchor="start">check: 13 + 5 = 18.0 pF ✓</Fmt>
    <Fmt x={60} y={380} size={11} fill="#e2e8f0" anchor="start">32.768 kHz: 12.5 / 3 → 19 pF legs</Fmt>
    <Fmt x={60} y={410} size={10.5} fill="#94a3b8" anchor="start" weight={500}>same equation as Capacitors diag-cap-10</Fmt>
    <Panel x={410} y={252} w={350} h={200} title="D · QUADRATURE TIMING (×4)" color="#38bdf8" />
    <Fmt x={436} y={306} size={11} fill="#e2e8f0" anchor="start">A</Fmt>
    <path d="M 470 306 L 520 306 L 520 284 L 620 284 L 620 306 L 720 306" stroke="#4ade80" strokeWidth="2.4" fill="none" />
    <Fmt x={436} y={350} size={11} fill="#e2e8f0" anchor="start">B</Fmt>
    <path d="M 470 350 L 550 350 L 550 328 L 650 328 L 650 350 L 720 350" stroke="#38bdf8" strokeWidth="2.4" fill="none" />
    <line x1={470} y1={366} x2={720} y2={366} stroke="#64748b" strokeWidth="1.6" />
    <Fmt x={720} y={384} size={10} fill="#94a3b8" anchor="end">time →</Fmt>
    <Fmt x={595} y={406} size={10.5} fill="#94a3b8" weight={500}>A leads B = one direction (reverse: B leads)</Fmt>
    <Fmt x={595} y={428} size={10.5} fill="#fbbf24" weight={500}>24 PPR ×4 = 96 counts/rev = 3.75°/count</Fmt>
    <Panel x={40} y={472} w={720} h={130} title="E · MOTOR: V = I·R + E — BACK-EMF IS THE GOVERNOR (CALC 3)" color="#fbbf24" />
    <Fmt x={70} y={516} size={11} fill="#e2e8f0" anchor="start">stall (E = 0): I = 6/3 = 2.0 A</Fmt>
    <Fmt x={70} y={544} size={11} fill="#e2e8f0" anchor="start">run (I = 0.5 A): E = 6 − 1.5 = 4.5 V · ratio 4.0×</Fmt>
    <Fmt x={480} y={516} size={11} fill="#f87171" anchor="start">size driver at STALL</Fmt>
    <Fmt x={480} y={544} size={10.5} fill="#94a3b8" anchor="start" weight={500}>(illustrative motor — ratio is</Fmt>
    <Fmt x={480} y={564} size={10.5} fill="#94a3b8" anchor="start" weight={500}>motor-specific, always computed)</Fmt>
    <FormulaPanel x={70} y={622} w={660} lines={['Icoil = V/R · CL series + stray · counts = 4·PPR · Istall = V/Rw']} />
  </svg>
);

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY
// ============================================================================
const GalleryBox = ({ x, y, title, l1, l2, color }: any) => (
  <g>
    <rect x={x} y={y} width={175} height={140} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
    <Fmt x={x + 87} y={y + 26} size={11} fill={color}>{title}</Fmt>
    <Fmt x={x + 87} y={y + 62} size={9.5} fill="#e2e8f0" weight={500}>{l1}</Fmt>
    <Fmt x={x + 87} y={y + 94} size={9.5} fill="#94a3b8" weight={500}>{l2}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 640" className="w-full h-auto select-none">
    <rect width="800" height="640" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE SHELF — BY WHAT MOVES, PRICED IN THE CHAPTER’S CURRENCIES</Fmt>
    <GalleryBox x={40} y={56} title="SPST" l1="1 pole · on/off" l2="tact · simple relay" color="#4ade80" />
    <GalleryBox x={225} y={56} title="SPDT" l1="changeover COM/NO/NC" l2="SRD anchor contact set" color="#38bdf8" />
    <GalleryBox x={410} y={56} title="DPDT" l1="2 poles ganged" l2="motor reversing crossover" color="#c084fc" />
    <GalleryBox x={595} y={56} title="LATCHING" l1="pulse flips · 0 hold power" l2="state unknown at power-up" color="#fbbf24" />
    <GalleryBox x={40} y={216} title="CERAMIC RESON." l1="1000s of ppm class" l2="cheap clocks — NOT time" color="#f87171" />
    <GalleryBox x={225} y={216} title="QUARTZ CRYSTAL" l1="10s of ppm class" l2="needs CL + margin (L5)" color="#4ade80" />
    <GalleryBox x={410} y={216} title="OSC. MODULE" l1="finished clock out" l2="money + current buy certainty" color="#38bdf8" />
    <GalleryBox x={595} y={216} title="TCXO MODULE" l1="single-digit ppm class" l2="temperature-compensated" color="#c084fc" />
    <GalleryBox x={40} y={376} title="BRUSHED DC" l1="V → speed · stall rules" l2="brushes wear · flyback!" color="#fbbf24" />
    <GalleryBox x={225} y={376} title="STEPPER" l1="steps → position" l2="stalls silently open-loop" color="#38bdf8" />
    <GalleryBox x={410} y={376} title="ACTIVE BUZZER" l1="DC in → fixed tone" l2="oscillator INSIDE" color="#4ade80" />
    <GalleryBox x={595} y={376} title="PASSIVE / SPEAKER" l1="waveform in → sound" l2="oscillator is YOURS" color="#f87171" />
    <FormulaPanel x={70} y={548} w={660} lines={['Grammar first (poles × throws) · class by currency (ops · ppm · mA · ms)']} />
    <Fmt x={400} y={616} size={11} fill="#94a3b8" weight={500}>SSR & reed sit beside the relays: no gap / sealed small-signal (Lesson 4)</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET PARAMETERS
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 640" className="w-full h-auto select-none">
    <rect width="800" height="640" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">DATASHEET AT ITS CORNERS — STAIRCASE, DEAD BAND, CEILINGS</Fmt>
    <Panel x={40} y={52} w={350} h={230} title="CONTACT RATING STAIRCASE" color="#f87171" />
    <Fmt x={60} y={96} size={11} fill="#e2e8f0" anchor="start">RESISTIVE AC</Fmt>
    <rect x={60} y={106} width={300} height={18} fill="#14532d" />
    <Fmt x={60} y={140} size={10.5} fill="#4ade80" anchor="start">10 A @ 250 VAC — the HEADLINE (SRD class)</Fmt>
    <Fmt x={60} y={170} size={11} fill="#e2e8f0" anchor="start">DC / INDUCTIVE / LAMP / MOTOR</Fmt>
    <rect x={60} y={180} width={170} height={18} fill="#7f1d1d" />
    <Fmt x={60} y={214} size={10.5} fill="#f87171" anchor="start">LOWER — figure from the load-type table</Fmt>
    <Fmt x={60} y={236} size={10} fill="#94a3b8" anchor="start" weight={500}>(bars schematic — the table, not the</Fmt>
    <Fmt x={60} y={254} size={10} fill="#94a3b8" anchor="start" weight={500}>drawing, carries the derated numbers)</Fmt>
    <Panel x={410} y={52} w={350} h={230} title="COIL VOLTAGE MAP (5 V CLASS)" color="#fbbf24" />
    <line x1={440} y1={200} x2={730} y2={200} stroke="#64748b" strokeWidth="2" />
    <rect x={440} y={182} width={36} height={18} fill="#14532d" />
    <rect x={476} y={182} width={188} height={18} fill="#713f12" />
    <rect x={664} y={182} width={66} height={18} fill="#14532d" />
    <Fmt x={458} y={168} size={10} fill="#4ade80">OFF</Fmt>
    <Fmt x={570} y={168} size={10.5} fill="#fbbf24">DEAD BAND = HISTORY</Fmt>
    <Fmt x={697} y={168} size={10} fill="#4ade80">ON</Fmt>
    <Fmt x={440} y={228} size={10} fill="#94a3b8" anchor="start">≤ ~0.5 V</Fmt>
    <Fmt x={664} y={228} size={10} fill="#94a3b8" anchor="start">≥ ~3.75 V</Fmt>
    <Fmt x={430} y={254} size={10} fill="#94a3b8" anchor="start" weight={500}>must-release ~10% · must-operate ~75% — class</Fmt>
    <Fmt x={60} y={326} size={12.5} fill="#38bdf8" anchor="start">CRYSTAL: TWO CEILINGS AT ONCE</Fmt>
    <Fmt x={60} y={360} size={11} fill="#e2e8f0" anchor="start">startup margin |−Rneg| / ESRmax</Fmt>
    <rect x={330} y={346} width={240} height={18} fill="#14532d" />
    <Fmt x={580} y={361} size={11} fill="#4ade80" anchor="start">want ×3–×5 class</Fmt>
    <Fmt x={60} y={396} size={11} fill="#e2e8f0" anchor="start">drive level ceiling</Fmt>
    <Fmt x={330} y={410} size={11} fill="#f87171" anchor="start">MHz: 100s µW class · 32.768 kHz fork: ~µW class</Fmt>
    <Fmt x={60} y={446} size={11} fill="#94a3b8" anchor="start" weight={500}>oversized load caps shrink the margin bar — FM-3 is drawn here first</Fmt>
    <Fmt x={60} y={482} size={11} fill="#fbbf24" anchor="start">bounce time: ms class, make ≠ break — it sizes Calculator 4, worst-case</Fmt>
    <FormulaPanel x={70} y={512} w={660} lines={['Read the rating FOR YOUR LOAD · prove the coil AT ITS CORNER · margin AND drive']} />
    <Fmt x={400} y={592} size={11} fill="#94a3b8" weight={500}>MIN/MAX and load-type tables are the design — the headline is the best case</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP APPLICATIONS
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 960 800" className="w-full h-auto select-none">
    <rect width="960" height="800" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">FLAGSHIPS — FOUR DESIGNS, EVERY LABEL A WORKED NUMBER</Fmt>
    {/* A: relay driver */}
    <Panel x={30} y={52} w={440} h={330} title="A · RELAY DRIVER + FLYBACK (FOLDER 02)" color="#4ade80" />
    <Wire x1={110} y1={96} x2={330} y2={96} stroke="#f87171" />
    <Fmt x={110} y={88} size={11} fill="#f87171" anchor="start">+5 V</Fmt>
    <rect x={85} y={96} width={50} height={64} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={110} y={124} size={9.5} fill="#fbbf24">COIL</Fmt>
    <Fmt x={110} y={142} size={9.5} fill="#e2e8f0">70 Ω</Fmt>
    {/* diode branch */}
    <Wire x1={240} y1={96} x2={240} y2={112} />
    <polygon points="240,112 228,132 252,132" fill="#f8fafc" />
    <line x1={226} y1={112} x2={254} y2={112} stroke="#f8fafc" strokeWidth="3" />
    <Wire x1={240} y1={132} x2={240} y2={176} />
    <Fmt x={262} y={130} size={10.5} fill="#38bdf8" anchor="start">D1 1N4007 cl.</Fmt>
    <Fmt x={262} y={148} size={9.5} fill="#94a3b8" anchor="start">cathode → +5 V</Fmt>
    <Wire x1={110} y1={160} x2={110} y2={176} />
    <line x1={110} y1={176} x2={240} y2={176} stroke="#94a3b8" strokeWidth="2.2" />
    <SvgDot x={110} y={176} />
    {/* transistor */}
    <Wire x1={110} y1={176} x2={110} y2={216} />
    <line x1={96} y1={216} x2={124} y2={216} stroke="#f8fafc" strokeWidth="3" />
    <Wire x1={110} y1={216} x2={110} y2={238} />
    <line x1={110} y1={238} x2={86} y2={262} stroke="#f8fafc" strokeWidth="2.4" />
    <line x1={110} y1={238} x2={134} y2={262} stroke="#f8fafc" strokeWidth="2.4" />
    <polygon points="134,262 122,258 130,250" fill="#f8fafc" />
    <Wire x1={96} y1={228} x2={88} y2={228} />
    <ResH y={228} x1={88} x2={48} stroke="#f8fafc" />
    <Fmt x={48} y={212} size={10} fill="#94a3b8">GPIO</Fmt>
    <Fmt x={68} y={252} size={9.5} fill="#e2e8f0">RB 560 Ω</Fmt>
    <Wire x1={110} y1={262} x2={110} y2={292} />
    <SvgGround x={110} y={292} />
    <Fmt x={300} y={220} size={10.5} fill="#4ade80">Icoil 71.4 mA · IB 7.7 mA</Fmt>
    <Fmt x={300} y={242} size={10.5} fill="#94a3b8" weight={500}>Q ≈ 14 mW · βforced 10</Fmt>
    <Fmt x={300} y={264} size={10.5} fill="#94a3b8" weight={500}>diode carries 71 mA</Fmt>
    <Fmt x={300} y={286} size={10.5} fill="#94a3b8" weight={500}>at turn-off</Fmt>
    <Fmt x={250} y={330} size={10.5} fill="#f87171">no diode = spike kills Q1</Fmt>
    <Fmt x={250} y={352} size={10.5} fill="#94a3b8" weight={500}>contacts: COM/NO to the load</Fmt>
    {/* B: crystal */}
    <Panel x={490} y={52} w={440} h={330} title="B · CRYSTAL + LOAD CAPS (CALC 1)" color="#c084fc" />
    <rect x={540} y={130} width={90} height={120} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={585} y={182} size={11} fill="#f8fafc">MCU</Fmt>
    <Fmt x={585} y={202} size={9.5} fill="#94a3b8" weight={500}>OSC in/out</Fmt>
    <Wire x1={630} y1={155} x2={700} y2={155} />
    <Wire x1={630} y1={225} x2={700} y2={225} />
    <rect x={700} y={150} width={14} height={80} fill="#334155" stroke="#e2e8f0" strokeWidth="2" />
    <line x1={714} y1={158} x2={714} y2={222} stroke="#e2e8f0" strokeWidth="3" />
    <line x1={722} y1={158} x2={722} y2={222} stroke="#e2e8f0" strokeWidth="3" />
    <Wire x1={722} y1={155} x2={790} y2={155} />
    <Wire x1={722} y1={225} x2={790} y2={225} />
    <Wire x1={790} y1={155} x2={790} y2={225} stroke="#64748b" strokeWidth="1.6" strokeDasharray="5 4" />
    <Fmt x={736} y={140} size={10.5} fill="#c084fc">XTAL · CL 18 pF</Fmt>
    <CapV x={700} yTop={230} yBot={292} />
    <Wire x1={700} y1={292} x2={700} y2={300} />
    <SvgGround x={700} y={300} />
    <Fmt x={664} y={266} size={10} fill="#e2e8f0" anchor="end">C1 26 pF</Fmt>
    <CapV x={790} yTop={230} yBot={292} />
    <Wire x1={790} y1={292} x2={790} y2={300} />
    <SvgGround x={790} y={300} />
    <Fmt x={826} y={266} size={10} fill="#e2e8f0" anchor="start">C2 26 pF</Fmt>
    <Fmt x={710} y={338} size={10.5} fill="#94a3b8" weight={500}>stray 5 pF in the loop · C0G dielectric</Fmt>
    <Fmt x={710} y={360} size={10.5} fill="#c084fc" weight={500}>32.768 kHz variant: 19 pF legs (CL 12.5/3)</Fmt>
    {/* C: ULN2003 stepper */}
    <Panel x={30} y={402} w={440} h={240} title="C · ULN2003 STEPPER (CALC VIA L2 DROP)" color="#fbbf24" />
    <rect x={90} y={470} width={120} height={90} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={150} y={508} size={11} fill="#f8fafc">ULN2003</Fmt>
    <Fmt x={150} y={528} size={9.5} fill="#f87171">COM(9)→+5 V</Fmt>
    {[478, 502, 526, 550].map((yy, i) => (
      <g key={i}>
        <Wire x1={210} y1={yy} x2={290} y2={yy} />
        <rect x={290} y={yy - 10} width={56} height={20} rx="5" fill="#334155" stroke="#e2e8f0" strokeWidth="1.8" />
        <Wire x1={346} y1={yy} x2={400} y2={yy} stroke="#f87171" />
      </g>
    ))}
    <Wire x1={400} y1={478} x2={400} y2={550} stroke="#f87171" />
    <Fmt x={462} y={466} size={10.5} fill="#f87171" anchor="end">+5 V phases</Fmt>
    <Fmt x={250} y={592} size={10.5} fill="#94a3b8" weight={500}>per phase: (5 − ~1.0)/50 Ω = 80 mA (illustrative motor)</Fmt>
    <Fmt x={250} y={614} size={10.5} fill="#94a3b8" weight={500}>2 phases on: 160 mA · pkg ≈ 0.16 W</Fmt>
    {/* D: debounce */}
    <Panel x={490} y={402} w={440} h={240} title="D · DEBOUNCE RC + SCHMITT (CALC 4)" color="#38bdf8" />
    <Wire x1={560} y1={452} x2={560} y2={470} />
    <Fmt x={560} y={444} size={10.5} fill="#f87171">+5 V</Fmt>
    <ResV x={560} y1={470} y2={516} />
    <Fmt x={576} y={496} size={10} fill="#e2e8f0" anchor="start">R 68 kΩ</Fmt>
    <SvgDot x={560} y={516} />
    <Wire x1={560} y1={516} x2={560} y2={548} />
    <line x1={536} y1={548} x2={584} y2={548} stroke="#f8fafc" strokeWidth="3" />
    <Wire x1={560} y1={548} x2={560} y2={580} />
    <SvgGround x={560} y={580} />
    <Fmt x={530} y={544} size={10} fill="#94a3b8" anchor="end">tact to GND</Fmt>
    <CapV x={640} yTop={516} yBot={566} />
    <Wire x1={560} y1={516} x2={640} y2={516} />
    <Wire x1={640} y1={566} x2={640} y2={580} />
    <SvgGround x={640} y={580} />
    <Fmt x={640} y={506} size={10} fill="#e2e8f0">C 100 nF</Fmt>
    <Wire x1={560} y1={516} x2={740} y2={516} />
    <polygon points="740,486 740,546 806,516" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={758} y={510} size={10} fill="#f8fafc" anchor="start">|‾‾</Fmt>
    <Fmt x={758} y={530} size={10} fill="#f8fafc" anchor="start">|__</Fmt>
    <Wire x1={806} y1={516} x2={856} y2={516} />
    <Fmt x={862} y={520} size={10.5} fill="#38bdf8" anchor="start">MCU</Fmt>
    <Fmt x={710} y={592} size={10.5} fill="#4ade80">τ 6.8 ms → t± 8.19 ms ≥ 5 ms bounce ✓</Fmt>
    <Fmt x={710} y={614} size={10.5} fill="#94a3b8" weight={500}>74HC14-class thresholds 3.5 / 1.5 V entered</Fmt>
    <FormulaPanel x={150} y={662} w={660} lines={['A: diode fitted · B: caps calculated · C: drop subtracted · D: bounce covered']} />
    <Fmt x={480} y={742} size={10.5} fill="#94a3b8" weight={500}>cross-refs: Diodes/BJT/MOSFET ch. · Folder 02 · Capacitors diag-cap-10 · Logic Calc 5</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 7 — FAILURE MODES
// ============================================================================
const DiagramFailure = () => (
  <svg viewBox="0 0 800 660" className="w-full h-auto select-none">
    <rect width="800" height="660" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">FAILURE PANELS — THE FAULT, DRAWN</Fmt>
    <Panel x={40} y={52} w={350} h={230} title="FM-1 · WELDED CONTACTS" color="#f87171" />
    <SvgDot x={120} y={130} />
    <SvgDot x={190} y={130} />
    <ellipse cx={155} cy={130} rx={26} ry={11} fill="#f87171" opacity="0.85" />
    <Fmt x={215} y={110} size={10.5} fill="#f87171" anchor="start">spots FUSED</Fmt>
    <Fmt x={60} y={176} size={11} fill="#e2e8f0" anchor="start">lamp audit: 1.2 A hot × 11 = 13.2 A make</Fmt>
    <Fmt x={60} y={202} size={11} fill="#e2e8f0" anchor="start">coil proven OFF → weld, not driver</Fmt>
    <Fmt x={60} y={234} size={10.5} fill="#4ade80" anchor="start">cure: rate for the LOAD / limit inrush</Fmt>
    <Fmt x={60} y={258} size={10.5} fill="#94a3b8" anchor="start" weight={500}>replacement welds too if cause survives</Fmt>
    <Panel x={410} y={52} w={350} h={230} title="FM-2 · MISSING FLYBACK DIODE" color="#fbbf24" />
    <line x1={450} y1={110} x2={450} y2={210} stroke="#64748b" strokeWidth="2" />
    <line x1={450} y1={210} x2={730} y2={210} stroke="#64748b" strokeWidth="2" />
    <Fmt x={442} y={120} size={10} fill="#94a3b8" anchor="end">V</Fmt>
    <Fmt x={730} y={230} size={10} fill="#94a3b8" anchor="end">t</Fmt>
    <path d="M 450 150 L 580 150 L 580 210 L 596 84 L 606 196 L 616 150 L 730 150" stroke="#f87171" strokeWidth="2.4" fill="none" />
    <Fmt x={745} y={100} size={10.5} fill="#f87171" anchor="end">spike: tens of V class</Fmt>
    <Fmt x={430} y={254} size={10.5} fill="#94a3b8" anchor="start" weight={500}>every turn-off spends the transistor (Folder 02)</Fmt>
    <Panel x={40} y={302} w={350} h={230} title="FM-3 · CRYSTAL NO-START" color="#c084fc" />
    <Fmt x={60} y={352} size={11} fill="#e2e8f0" anchor="start">fitted caps ≫ calculated caps</Fmt>
    <Fmt x={60} y={382} size={11} fill="#e2e8f0" anchor="start">margin |−Rneg|/ESR:</Fmt>
    <rect x={60} y={394} width={130} height={16} fill="#7f1d1d" />
    <Fmt x={200} y={407} size={10.5} fill="#f87171" anchor="start">below start threshold</Fmt>
    <Fmt x={60} y={442} size={11} fill="#e2e8f0" anchor="start">starts when touched (probe adds C)</Fmt>
    <Fmt x={60} y={476} size={10.5} fill="#4ade80" anchor="start">cure: fit CALCULATED caps (Calc 1)</Fmt>
    <Fmt x={60} y={500} size={10.5} fill="#94a3b8" anchor="start" weight={500}>bigger caps make it WORSE — margin shrinks</Fmt>
    <Panel x={410} y={302} w={350} h={230} title="FM-4 · ENCODER BOUNCE MISCOUNTS" color="#38bdf8" />
    <Fmt x={436} y={352} size={11} fill="#e2e8f0" anchor="start">A</Fmt>
    <path d="M 470 352 L 520 352 L 520 330 L 534 330 L 534 352 L 546 352 L 546 330 L 640 330 L 640 352 L 720 352" stroke="#4ade80" strokeWidth="2.2" fill="none" />
    <Fmt x={436} y={396} size={11} fill="#e2e8f0" anchor="start">B</Fmt>
    <path d="M 470 396 L 560 396 L 560 374 L 680 374 L 680 396 L 720 396" stroke="#38bdf8" strokeWidth="2.2" fill="none" />
    <Fmt x={505} y={372} size={10} fill="#f87171">bounce edges</Fmt>
    <Fmt x={430} y={442} size={11} fill="#e2e8f0" anchor="start">naive counter: edges = motion → creep</Fmt>
    <Fmt x={430} y={476} size={10.5} fill="#4ade80" anchor="start">cure: legality state machine ± RC/Schmitt</Fmt>
    <Fmt x={430} y={500} size={10.5} fill="#94a3b8" anchor="start" weight={500}>scope first — convict contacts or decoder</Fmt>
    <FormulaPanel x={70} y={556} w={660} lines={['Order: coil voltage → continuity → spike trace → caps → channels on scope']} />
    <Fmt x={400} y={628} size={11} fill="#94a3b8" weight={500}>every panel’s cure is a Lesson 5/6 calculation performed on time</Fmt>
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
      { q: 'Q1 LOAD & WAVEFORM', w: 560, c: '#38bdf8' },
      { q: 'Q2 LIFE IN OPERATIONS', w: 500, c: '#4ade80' },
      { q: 'Q3 DRIVE BUDGET', w: 440, c: '#fbbf24' },
      { q: 'Q4 ACCURACY IN PPM', w: 380, c: '#c084fc' },
      { q: 'Q5 ENVIRONMENT & ISOLATION', w: 320, c: '#60a5fa' },
      { q: 'Q6 IDENTIFICATION & AVAILABILITY', w: 280, c: '#f87171' },
    ].map((r, i) => (
      <g key={r.q}>
        <rect x={70} y={58 + i * 44} width={r.w} height={34} rx="8" fill="#0f172a" stroke={r.c} strokeWidth="1.8" />
        <Fmt x={85} y={80 + i * 44} size={11} fill={r.c} anchor="start">{r.q}</Fmt>
      </g>
    ))}
    <rect x={660} y={58} width={110} height={250} rx="10" fill="#14532d" opacity="0.5" stroke="#4ade80" strokeWidth="1.6" />
    <Fmt x={715} y={140} size={11.5} fill="#4ade80">ONE PART</Fmt>
    <Fmt x={715} y={164} size={11.5} fill="#4ade80">SURVIVES</Fmt>
    <Fmt x={715} y={196} size={10} fill="#94a3b8" weight={500}>runner-up</Fmt>
    <Fmt x={715} y={214} size={10} fill="#94a3b8" weight={500}>+ its failed Q</Fmt>
    <Fmt x={715} y={232} size={10} fill="#94a3b8" weight={500}>recorded</Fmt>
    <Panel x={40} y={336} w={350} h={180} title="WORKED VERDICT — HEATER CONTROL" color="#4ade80" />
    <Fmt x={60} y={382} size={11} fill="#4ade80" anchor="start">Q1: 7.83 A resistive — PASS (thin)</Fmt>
    <Fmt x={60} y={408} size={11} fill="#f87171" anchor="start">Q2: 262,800 ops vs 100,000 class</Fmt>
    <Fmt x={60} y={432} size={11} fill="#f87171" anchor="start">→ FAIL: frame upsized FOR LIFE</Fmt>
    <Fmt x={60} y={464} size={11} fill="#4ade80" anchor="start">Q4: ≤116 ppm → crystal class ✓</Fmt>
    <Fmt x={60} y={490} size={10.5} fill="#94a3b8" anchor="start" weight={500}>Q3/Q5/Q6 pass with Flagship A drive</Fmt>
    <Panel x={410} y={336} w={350} h={180} title="PROJECTS VERIFY FLAGSHIPS" color="#38bdf8" />
    <Fmt x={430} y={380} size={10.5} fill="#e2e8f0" anchor="start">P1 driver+diode proof ↔ A · P2 ID drill ↔ L2</Fmt>
    <Fmt x={430} y={406} size={10.5} fill="#e2e8f0" anchor="start">P3 crystal measured ↔ B · P4 stall ↔ C</Fmt>
    <Fmt x={430} y={432} size={10.5} fill="#e2e8f0" anchor="start">P5 100 presses = 100 ↔ D · P6 still counter</Fmt>
    <Fmt x={430} y={466} size={10.5} fill="#94a3b8" anchor="start" weight={500}>every project has a test designed</Fmt>
    <Fmt x={430} y={488} size={10.5} fill="#94a3b8" anchor="start" weight={500}>to FAIL on a named failure mode</Fmt>
    <FormulaPanel x={70} y={540} w={660} lines={['Selections are audits with a purchase at the end — show all six numbers']} />
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY electromechanical diagram spec.
// Prop contract mirrors SensorsSchematicsCard exactly.
// ============================================================================
interface ElectromechanicalSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function ElectromechanicalSchematicsCard({ diagram, onOpenCalculator }: ElectromechanicalSchematicsCardProps) {
  const spec = EM_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-em-01-electromechanical-fundamentals': return <DiagramFundamentals />;
            case 'diag-em-02-packages-terminal-identification': return <DiagramIdentification />;
            case 'diag-em-03-mathematical-model': return <DiagramModel />;
            case 'diag-em-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-em-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-em-06-flagship-applications': return <DiagramFlagship />;
            case 'diag-em-07-failure-troubleshooting': return <DiagramFailure />;
            case 'diag-em-08-selection-projects': return <DiagramSelection />;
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
export function ElectromechanicalInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-em-01-electromechanical-fundamentals');
  const activeSpec: ComponentCircuitDiagramSpec = EM_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || EM_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">⚙️</span> Interactive Circuit Topology & Datasheet Explorer — Electromechanical & Frequency (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional electromechanical diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel — including the relay internal
          structure, the 6 mm tact-switch pin-pairing drawing, the ULN2003 DIP-16 pinout, and the crystal + load-cap circuit.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {EM_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <ElectromechanicalSchematicsCard diagram={activeSpec} />
    </div>
  );
}
