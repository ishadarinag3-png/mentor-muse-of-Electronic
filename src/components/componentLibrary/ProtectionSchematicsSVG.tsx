import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { PRO_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/protection/protectionCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as ElectromechanicalSchematicsSVG.tsx)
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
// Fuse symbol: wire through a rectangle (IEC fuse box)
const FuseH = ({ x, y }: { x: number; y: number }) => (
  <g>
    <rect x={x} y={y - 10} width={52} height={20} rx="3" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <line x1={x - 18} y1={y} x2={x} y2={y} stroke="#94a3b8" strokeWidth="2.2" />
    <line x1={x + 52} y1={y} x2={x + 70} y2={y} stroke="#94a3b8" strokeWidth="2.2" />
  </g>
);
// TVS shunt branch: node down through a diode (triangle to bar) to ground
const TvsShunt = ({ x, yTop, yGnd }: { x: number; yTop: number; yGnd: number }) => (
  <g>
    <line x1={x} y1={yTop} x2={x} y2={yTop + 26} stroke="#94a3b8" strokeWidth="2.2" />
    <polygon points={`${x},${yTop + 26} ${x - 11},${yTop + 46} ${x + 11},${yTop + 46}`} fill="#f8fafc" />
    <line x1={x - 13} y1={yTop + 26} x2={x + 13} y2={yTop + 26} stroke="#f8fafc" strokeWidth="3" />
    <line x1={x - 13} y1={yTop + 26} x2={x - 19} y2={yTop + 32} stroke="#f8fafc" strokeWidth="2.4" />
    <line x1={x + 13} y1={yTop + 26} x2={x + 19} y2={yTop + 32} stroke="#f8fafc" strokeWidth="2.4" />
    <line x1={x} y1={yTop + 46} x2={x} y2={yGnd} stroke="#94a3b8" strokeWidth="2.2" />
    <SvgGround x={x} y={yGnd} />
  </g>
);

// ============================================================================
// DIAGRAM 1 — FUNDAMENTALS
// ============================================================================
const DiagramFundamentals = () => (
  <svg viewBox="0 0 800 680" className="w-full h-auto select-none">
    <rect width="800" height="680" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">FUNDAMENTALS — SACRIFICIAL PARTS, ONE COORDINATED CHAIN</Fmt>
    <Panel x={40} y={52} w={720} h={210} title="THE INPUT CHAIN: EACH ELEMENT COVERS A FAULT THE OTHERS CANNOT" color="#4ade80" />
    <Wire x1={70} y1={130} x2={730} y2={130} stroke="#f87171" />
    <rect x={70} y={112} width={86} height={36} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={113} y={135} size={10.5} fill="#f8fafc">CONNECTOR</Fmt>
    <TvsShunt x={215} yTop={130} yGnd={196} />
    <Fmt x={215} y={100} size={10.5} fill="#38bdf8">TVS (shunt)</Fmt>
    <FuseH x={300} y={130} />
    <Fmt x={326} y={100} size={10.5} fill="#fbbf24">F1 FUSE / PTC</Fmt>
    <rect x={430} y={112} width={86} height={36} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={473} y={135} size={10} fill="#f8fafc">P-MOS POL.</Fmt>
    <rect x={590} y={112} width={110} height={36} rx="6" fill="#14532d" stroke="#4ade80" strokeWidth="2" />
    <Fmt x={645} y={135} size={10.5} fill="#4ade80">PROTECTED LOAD</Fmt>
    <Fmt x={215} y={228} size={10} fill="#94a3b8" weight={500}>fast edge: ns class</Fmt>
    <Fmt x={348} y={228} size={10} fill="#94a3b8" weight={500}>sustained current</Fmt>
    <Fmt x={480} y={228} size={10} fill="#94a3b8" weight={500}>wrong-way power</Fmt>
    <Fmt x={645} y={228} size={10} fill="#94a3b8" weight={500}>never sees the fight</Fmt>
    <Fmt x={60} y={302} size={12.5} fill="#38bdf8" anchor="start">THE RACE — LET-THROUGH vs WITHSTAND (LESSON 1 WORKED FAULT: 50 A INTO 0.1 Ω)</Fmt>
    <Fmt x={60} y={336} size={11} fill="#e2e8f0" anchor="start">UNPROTECTED, 100 ms</Fmt>
    <rect x={60} y={346} width={660} height={20} fill="#7f1d1d" />
    <Fmt x={60} y={390} size={11} fill="#f87171" anchor="start">25 J — vaporised trace class</Fmt>
    <Fmt x={60} y={424} size={11} fill="#e2e8f0" anchor="start">FUSED (clearing I²t 12 A²s)</Fmt>
    <rect x={60} y={434} width={32} height={20} fill="#14532d" />
    <Fmt x={104} y={449} size={11} fill="#4ade80" anchor="start">1.2 J — clears in ≈4.8 ms (bars to scale)</Fmt>
    <Fmt x={60} y={492} size={11} fill="#fbbf24" anchor="start">coordination: the clamp dies SHORT → the series device clears it → the load survives</Fmt>
    <Fmt x={60} y={518} size={11} fill="#94a3b8" anchor="start" weight={500}>a fuse cannot melt in nanoseconds (ESD needs the shunt) · a TVS cannot stop a sustained short</Fmt>
    <FormulaPanel x={70} y={548} w={660} lines={['t(clear) ≈ I²t / I² · P(clamp) = VC × IPP · protector first, victim never']} />
    <Fmt x={400} y={648} size={11} fill="#f87171" weight={500}>mains-side protection = principles + simulation only in this app — never live-mains procedure</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 2 — IDENTIFICATION DECODERS (mandated identification art)
// ============================================================================
const DiagramIdentification = () => (
  <svg viewBox="0 0 960 800" className="w-full h-auto select-none">
    <rect width="960" height="800" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">IDENTIFICATION DECODERS — EVERY FIELD IS A SPECIFICATION</Fmt>
    <Panel x={30} y={52} w={290} h={360} title="FUSE MARKING DECODER" color="#fbbf24" />
    <rect x={70} y={96} width={150} height={44} rx={22} fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <rect x={52} y={106} width={18} height={24} fill="#94a3b8" />
    <rect x={220} y={106} width={18} height={24} fill="#94a3b8" />
    <Fmt x={145} y={124} size={13} fill="#fde68a">T 2A L 250V</Fmt>
    <Fmt x={52} y={176} size={11} fill="#fbbf24" anchor="start">T = TIME-LAG (slow-blow)</Fmt>
    <Fmt x={52} y={202} size={11} fill="#e2e8f0" anchor="start">F = FAST-ACTING (other class)</Fmt>
    <Fmt x={52} y={228} size={11} fill="#e2e8f0" anchor="start">2A = CARRY rating (not melt!)</Fmt>
    <Fmt x={52} y={254} size={11} fill="#e2e8f0" anchor="start">L = LOW breaking capacity</Fmt>
    <Fmt x={52} y={280} size={11} fill="#e2e8f0" anchor="start">H = HIGH breaking (ceramic)</Fmt>
    <Fmt x={52} y={306} size={11} fill="#e2e8f0" anchor="start">250V = voltage rating</Fmt>
    <Fmt x={52} y={342} size={10.5} fill="#f87171" anchor="start">replace by ALL FOUR fields</Fmt>
    <Fmt x={52} y={366} size={10} fill="#94a3b8" anchor="start" weight={500}>IEC 60127 convention · FF/TT = extremes</Fmt>
    <Fmt x={52} y={388} size={10} fill="#94a3b8" anchor="start" weight={500}>SMD codes: exact vendor table only</Fmt>
    <Panel x={335} y={52} w={290} h={360} title="MOV PART-NUMBER DECODER" color="#60a5fa" />
    <circle cx={480} cy={140} r={46} fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2.2" />
    <Fmt x={480} y={136} size={12} fill="#ffffff">07D471K</Fmt>
    <Fmt x={480} y={156} size={9.5} fill="#bfdbfe" weight={500}>radial disc</Fmt>
    <line x1={466} y1={186} x2={466} y2={216} stroke="#cbd5e1" strokeWidth="4" />
    <line x1={494} y1={186} x2={494} y2={216} stroke="#cbd5e1" strokeWidth="4" />
    <Fmt x={357} y={248} size={11} fill="#60a5fa" anchor="start">07 = 7 mm disc (energy class)</Fmt>
    <Fmt x={357} y={274} size={11} fill="#e2e8f0" anchor="start">471 = 47 × 10¹ = 470 V</Fmt>
    <Fmt x={357} y={300} size={11} fill="#e2e8f0" anchor="start">…at the 1 mA test point</Fmt>
    <Fmt x={357} y={326} size={11} fill="#e2e8f0" anchor="start">K = ±10% tolerance</Fmt>
    <Fmt x={357} y={352} size={11} fill="#fbbf24" anchor="start">band: 423–517 V (Lesson 2)</Fmt>
    <Fmt x={357} y={378} size={10} fill="#94a3b8" anchor="start" weight={500}>470 V is NOT its surge clamp (L5)</Fmt>
    <Fmt x={357} y={398} size={10} fill="#94a3b8" anchor="start" weight={500}>J = ±5% · M = ±20% (same letters)</Fmt>
    <Panel x={640} y={52} w={290} h={360} title="TVS POLARITY & PACKAGE" color="#4ade80" />
    <rect x={700} y={92} width={130} height={52} rx="8" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.2" />
    <rect x={700} y={92} width={16} height={52} fill="#e2e8f0" />
    <Fmt x={776} y={122} size={11} fill="#f8fafc">SMBJ5.0A</Fmt>
    <Fmt x={662} y={176} size={11} fill="#4ade80" anchor="start">band end = CATHODE</Fmt>
    <Fmt x={662} y={202} size={11} fill="#e2e8f0" anchor="start">cathode → protected line (+)</Fmt>
    <Fmt x={662} y={228} size={11} fill="#e2e8f0" anchor="start">anode → GND</Fmt>
    <Fmt x={662} y={254} size={11} fill="#e2e8f0" anchor="start">suffix A = UNIDIRECTIONAL</Fmt>
    <Fmt x={662} y={280} size={11} fill="#e2e8f0" anchor="start">suffix CA = BIDIRECTIONAL</Fmt>
    <Fmt x={662} y={306} size={11} fill="#e2e8f0" anchor="start">CA: symmetric, no one band</Fmt>
    <Fmt x={662} y={342} size={10.5} fill="#f87171" anchor="start">uni fitted reversed = a diode</Fmt>
    <Fmt x={662} y={364} size={10.5} fill="#f87171" anchor="start">short across the rail!</Fmt>
    <Fmt x={662} y={390} size={10} fill="#94a3b8" anchor="start" weight={500}>DMM: uni = diode 1 way · bi = both</Fmt>
    <Panel x={30} y={432} w={900} h={230} title="TVS SHUNT PLACEMENT AT A CONNECTOR — THE SHORT-TRACE RULE (FULL DRAWING IN DIAGRAM 6)" color="#38bdf8" />
    <Wire x1={90} y1={520} x2={430} y2={520} stroke="#f87171" />
    <rect x={90} y={502} width={80} height={36} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={130} y={524} size={10} fill="#f8fafc">CONN.</Fmt>
    <TvsShunt x={300} yTop={520} yGnd={610} />
    <Fmt x={300} y={496} size={10.5} fill="#38bdf8">TVS — mm from the pins</Fmt>
    <SvgDot x={300} y={520} />
    <Fmt x={352} y={544} size={10.5} fill="#94a3b8" anchor="start">→ protected circuitry</Fmt>
    <Fmt x={520} y={496} size={11} fill="#fbbf24" anchor="start">why: V(victim) ≈ VC + L(trace) × di/dt</Fmt>
    <Fmt x={520} y={524} size={11} fill="#e2e8f0" anchor="start">long traces ADD volts on the fastest edges</Fmt>
    <Fmt x={520} y={552} size={11} fill="#e2e8f0" anchor="start">ground = short, wide pour into the plane</Fmt>
    <Fmt x={520} y={580} size={11} fill="#4ade80" anchor="start">rule: connector → TVS → series → circuitry</Fmt>
    <Fmt x={520} y={616} size={10} fill="#94a3b8" anchor="start" weight={500}>the band faces the line; the pour faces the plane (Folder 22)</Fmt>
    <FormulaPanel x={150} y={682} w={660} lines={['Decode all fields · compute the band · place by the band · verify by meter']} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — MATHEMATICAL MODEL (fuse curve = representative, labelled)
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 720" className="w-full h-auto select-none">
    <rect width="800" height="720" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE MATHEMATICAL MODEL — FOUR LINES RUN THE CHAPTER</Fmt>
    <Panel x={40} y={52} w={350} h={260} title="A · FUSE TIME–CURRENT (LOG–LOG)" color="#fbbf24" />
    <Fmt x={352} y={96} size={10.5} fill="#f87171" anchor="end">REPRESENTATIVE — shape only, not a spec</Fmt>
    <line x1={80} y1={110} x2={80} y2={250} stroke="#64748b" strokeWidth="2" />
    <line x1={80} y1={250} x2={360} y2={250} stroke="#64748b" strokeWidth="2" />
    <Fmt x={70} y={120} size={9.5} fill="#94a3b8" anchor="end">100×</Fmt>
    <Fmt x={70} y={185} size={9.5} fill="#94a3b8" anchor="end">10×</Fmt>
    <Fmt x={70} y={248} size={9.5} fill="#94a3b8" anchor="end">1× In</Fmt>
    <Fmt x={88} y={268} size={9.5} fill="#94a3b8" anchor="start">0.01</Fmt>
    <Fmt x={160} y={268} size={9.5} fill="#94a3b8">0.1</Fmt>
    <Fmt x={230} y={268} size={9.5} fill="#94a3b8">1</Fmt>
    <Fmt x={300} y={268} size={9.5} fill="#94a3b8">10</Fmt>
    <Fmt x={352} y={268} size={9.5} fill="#94a3b8" anchor="end">100 s</Fmt>
    <Fmt x={215} y={290} size={9.5} fill="#94a3b8" weight={500}>x: time to open (s, log) · y: current × rating (log)</Fmt>
    <path d="M 96 116 C 150 130 185 165 225 205 C 255 235 300 246 356 249" stroke="#fbbf24" strokeWidth="2.6" fill="none" />
    <Fmt x={300} y={140} size={10} fill="#fbbf24">T slower than F</Fmt>
    <path d="M 96 132 C 140 148 175 182 215 218 C 248 244 300 249 356 250" stroke="#64748b" strokeWidth="2.2" fill="none" strokeDasharray="6 4" />
    <Fmt x={120} y={160} size={10} fill="#94a3b8" anchor="start">F (dashed)</Fmt>
    <Panel x={410} y={52} w={350} h={260} title="B · I²t: PULSE vs MELTING (CALC 1)" color="#4ade80" />
    <Fmt x={430} y={96} size={11} fill="#e2e8f0" anchor="start">load pulse 6 A × 20 ms</Fmt>
    <rect x={430} y={106} width={62} height={18} fill="#14532d" />
    <Fmt x={502} y={120} size={11} fill="#4ade80" anchor="start">0.72 A²s</Fmt>
    <Fmt x={430} y={152} size={11} fill="#e2e8f0" anchor="start">fuse melting I²t (entered)</Fmt>
    <rect x={430} y={162} width={310} height={18} fill="#1e40af" />
    <Fmt x={430} y={204} size={11} fill="#38bdf8" anchor="start">3.6 A²s → margin 5.0× ✓</Fmt>
    <Fmt x={430} y={238} size={11} fill="#fbbf24" anchor="start">rating: 1.5 / (0.75 × 0.90) = 2.22 A</Fmt>
    <Fmt x={430} y={264} size={11} fill="#e2e8f0" anchor="start">→ fit 2.5 A class (Flagship A)</Fmt>
    <Fmt x={430} y={292} size={10} fill="#94a3b8" anchor="start" weight={500}>bars to scale · margin &lt; ~2× = fatigue (L7)</Fmt>
    <Panel x={40} y={332} w={350} h={190} title="C · TVS CLAMP EVENT (CALC 2)" color="#38bdf8" />
    <Fmt x={60} y={378} size={11} fill="#e2e8f0" anchor="start">surge 24 V behind Z = 2 Ω</Fmt>
    <Fmt x={60} y={406} size={11} fill="#e2e8f0" anchor="start">clamp VC = 9.2 V (SMBJ5.0A cl.)</Fmt>
    <Fmt x={60} y={440} size={11.5} fill="#38bdf8" anchor="start">IPP = (24 − 9.2) / 2 = 7.4 A</Fmt>
    <Fmt x={60} y={468} size={11.5} fill="#38bdf8" anchor="start">PPP = 9.2 × 7.4 ≈ 68 W</Fmt>
    <Fmt x={60} y={500} size={10} fill="#94a3b8" anchor="start" weight={500}>vs 600 W class @ 10/1000 µs (L5 caveat)</Fmt>
    <Panel x={410} y={332} w={350} h={190} title="D · PTC DERATING (CALC 3)" color="#c084fc" />
    <line x1={450} y1={390} x2={450} y2={480} stroke="#64748b" strokeWidth="2" />
    <line x1={450} y1={480} x2={730} y2={480} stroke="#64748b" strokeWidth="2" />
    <Fmt x={450} y={500} size={9.5} fill="#94a3b8" anchor="start">23 °C</Fmt>
    <Fmt x={730} y={500} size={9.5} fill="#94a3b8" anchor="end">ambient →</Fmt>
    <line x1={470} y1={404} x2={700} y2={452} stroke="#c084fc" strokeWidth="2.6" />
    <SvgDot x={560} y={428} />
    <Fmt x={530} y={456} size={10.5} fill="#c084fc">40 °C: hold × 0.85</Fmt>
    <line x1={450} y1={462} x2={730} y2={462} stroke="#f87171" strokeWidth="2" strokeDasharray="6 4" />
    <Fmt x={690} y={476} size={10} fill="#f87171" anchor="end">load 0.9 A</Fmt>
    <Fmt x={430} y={378} size={11} fill="#e2e8f0" anchor="start">fit 1.1 A → derated 0.935 A ≥ 0.9 ✓</Fmt>
    <FormulaPanel x={70} y={548} w={660} lines={['Rating = load/(kcont×kamb) · IPP = (VS−VC)/Z · hold(23) ≥ load/kamb · E = ½CV²']} />
    <Fmt x={400} y={626} size={11} fill="#94a3b8" weight={500}>NTC (Calc 5): 12 V, loop 1.5 Ω + cold 5 Ω → peak 8.0 A falls to 1.85 A · 1000 µF stores 0.072 J</Fmt>
    <Fmt x={400} y={652} size={11} fill="#94a3b8" weight={500}>every model here is entered-value honest: exact part data in, chapter arithmetic out</Fmt>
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
    <Fmt x={400} y={34} size={16} fill="#f8fafc">THE SHELF — BY FAULT EATEN, PRICED ON THREE AXES</Fmt>
    <GalleryBox x={40} y={56} title="FUSE · F CLASS" l1="fast melt · delicate loads" l2="one-shot · honest open" color="#fbbf24" />
    <GalleryBox x={225} y={56} title="FUSE · T CLASS" l1="rides inrush · melts faults" l2="speed = Lesson 2 letter" color="#fbbf24" />
    <GalleryBox x={410} y={56} title="PTC RESETTABLE" l1="trips hot · resets cool" l2="tripped ≠ disconnected" color="#c084fc" />
    <GalleryBox x={595} y={56} title="NTC LIMITER" l1="cold Ω tames switch-on" l2="hot restart = no limit" color="#c084fc" />
    <GalleryBox x={40} y={216} title="TVS UNIDIR." l1="DC rails · tight clamp" l2="negatives: forward path" color="#38bdf8" />
    <GalleryBox x={225} y={216} title="TVS BIDIR." l1="AC / bipolar signals" l2="symmetric clamp (CA)" color="#38bdf8" />
    <GalleryBox x={410} y={216} title="MOV" l1="joules appetite · soft clamp" l2="ages → failed SHORT (L7)" color="#60a5fa" />
    <GalleryBox x={595} y={216} title="GDT" l1="biggest surge current" l2="slowest · widest tolerance" color="#60a5fa" />
    <GalleryBox x={40} y={376} title="ESD ARRAY" l1="TVS × channels at pins" l2="low-cap grades for data" color="#4ade80" />
    <GalleryBox x={225} y={376} title="SERIES DIODE" l1="polarity: 0.45 V forever" l2="0.90 W at 2 A (Flagship C)" color="#f87171" />
    <GalleryBox x={410} y={376} title="P-MOSFET POL." l1="polarity: 0.04 V drop" l2="0.08 W at 2 A · VGS audit" color="#4ade80" />
    <GalleryBox x={595} y={376} title="CROWBAR+FUSE" l1="0 W in health" l2="a fuse per reversal" color="#fbbf24" />
    <FormulaPanel x={70} y={548} w={660} lines={['Axes: tightness · speed · joules — no winner takes all three → STAGE them']} />
    <Fmt x={400} y={616} size={11} fill="#94a3b8" weight={500}>no single device wins all three axes — Flagship B is this gallery wired in order</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET PARAMETERS + WAVEFORMS
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 680" className="w-full h-auto select-none">
    <rect width="800" height="680" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">DATASHEET AT ITS CORNERS — STAIRCASE, GATE, WAVEFORMS</Fmt>
    <Panel x={40} y={52} w={350} h={230} title="TVS THREE VOLTAGES (SMBJ5.0A CL.)" color="#38bdf8" />
    <line x1={70} y1={240} x2={360} y2={240} stroke="#64748b" strokeWidth="2" />
    <line x1={70} y1={240} x2={70} y2={96} stroke="#64748b" strokeWidth="2" />
    <line x1={70} y1={196} x2={300} y2={196} stroke="#4ade80" strokeWidth="2.6" />
    <Fmt x={306} y={200} size={10.5} fill="#4ade80" anchor="start">VRWM 5.0</Fmt>
    <line x1={70} y1={160} x2={300} y2={160} stroke="#fbbf24" strokeWidth="2.6" />
    <Fmt x={306} y={164} size={10.5} fill="#fbbf24" anchor="start">VBR 6.4–7.0</Fmt>
    <line x1={70} y1={112} x2={300} y2={112} stroke="#f87171" strokeWidth="2.6" />
    <Fmt x={306} y={116} size={10.5} fill="#f87171" anchor="start">VC ≈ 9.2</Fmt>
    <Fmt x={60} y={266} size={10} fill="#94a3b8" anchor="start" weight={500}>rail corner 5.25 V sits ABOVE VRWM — L5 audit flags it</Fmt>
    <Panel x={410} y={52} w={350} h={230} title="BREAKING-CAPACITY GATE" color="#f87171" />
    <Fmt x={430} y={100} size={12} fill="#f8fafc" anchor="start">I(breaking) ≥ I(prospective)</Fmt>
    <Fmt x={430} y={132} size={11} fill="#e2e8f0" anchor="start">L class (glass): tens of A class</Fmt>
    <rect x={430} y={142} width={90} height={16} fill="#7f1d1d" />
    <Fmt x={430} y={182} size={11} fill="#e2e8f0" anchor="start">H class (ceramic): 100s–1000s A</Fmt>
    <rect x={430} y={192} width={290} height={16} fill="#14532d" />
    <Fmt x={430} y={232} size={10.5} fill="#f87171" anchor="start">below the gate the fuse fails CONDUCTING</Fmt>
    <Fmt x={430} y={256} size={10} fill="#94a3b8" anchor="start" weight={500}>checked FIRST — before rating or speed</Fmt>
    <Panel x={40} y={302} w={720} h={230} title="STANDARD SURGE WAVEFORMS — FRONT TIME × TIME TO HALF VALUE" color="#c084fc" />
    <line x1={90} y1={360} x2={90} y2={470} stroke="#64748b" strokeWidth="2" />
    <line x1={90} y1={470} x2={380} y2={470} stroke="#64748b" strokeWidth="2" />
    <Fmt x={82} y={370} size={9.5} fill="#94a3b8" anchor="end">I</Fmt>
    <Fmt x={380} y={488} size={9.5} fill="#94a3b8" anchor="end">t (µs)</Fmt>
    <path d="M 90 470 L 128 384 L 142 392 C 185 428 250 458 378 468" stroke="#38bdf8" strokeWidth="2.6" fill="none" />
    <Fmt x={235} y={352} size={11} fill="#38bdf8">8/20 µs — surge CURRENT</Fmt>
    <Fmt x={128} y={510} size={10} fill="#94a3b8">front 8 µs</Fmt>
    <Fmt x={235} y={510} size={10} fill="#94a3b8">half at 20 µs</Fmt>
    <line x1={440} y1={360} x2={440} y2={470} stroke="#64748b" strokeWidth="2" />
    <line x1={440} y1={470} x2={740} y2={470} stroke="#64748b" strokeWidth="2" />
    <Fmt x={432} y={370} size={9.5} fill="#94a3b8" anchor="end">P</Fmt>
    <Fmt x={740} y={488} size={9.5} fill="#94a3b8" anchor="end">t (µs)</Fmt>
    <path d="M 440 470 L 472 388 L 486 396 C 540 420 640 452 738 466" stroke="#c084fc" strokeWidth="2.6" fill="none" />
    <Fmt x={590} y={352} size={11} fill="#c084fc">10/1000 µs — TVS POWER</Fmt>
    <Fmt x={478} y={510} size={10} fill="#94a3b8">front 10 µs</Fmt>
    <Fmt x={600} y={510} size={10} fill="#94a3b8">half at 1000 µs</Fmt>
    <FormulaPanel x={70} y={552} w={660} lines={['Quote the voltage matching the question · read the waveform before the headline']} />
    <Fmt x={400} y={622} size={11} fill="#94a3b8" weight={500}>MOV trio: MCOV (health) · V at 1 mA (identity) · clamp at surge current (victim)</Fmt>
    <Fmt x={400} y={648} size={11} fill="#94a3b8" weight={500}>same peak, longer shape ≈ far more energy — cross-shape comparisons need conversion</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP APPLICATIONS (incl. staged MOV+GDT+TVS + P-MOSFET)
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 960 820" className="w-full h-auto select-none">
    <rect width="960" height="820" fill="#020617" rx="14" />
    <Fmt x={480} y={34} size={16} fill="#f8fafc">FLAGSHIPS — FOUR DESIGNS, EVERY LABEL A WORKED NUMBER</Fmt>
    <Panel x={30} y={52} w={440} h={330} title="A · FUSE SELECTION CHAIN (CALC 1)" color="#fbbf24" />
    <Wire x1={70} y1={130} x2={400} y2={130} stroke="#f87171" />
    <Fmt x={70} y={122} size={11} fill="#f87171" anchor="start">+12 V</Fmt>
    <FuseH x={150} y={130} />
    <Fmt x={176} y={108} size={10.5} fill="#fbbf24">F1 · T · 2.5 A class</Fmt>
    <rect x={300} y={112} width={100} height={36} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={350} y={135} size={10.5} fill="#f8fafc">LOAD 1.5 A</Fmt>
    <Wire x1={70} y1={130} x2={70} y2={180} />
    <Wire x1={70} y1={180} x2={400} y2={180} />
    <SvgGround x={235} y={180} />
    <Fmt x={60} y={222} size={11} fill="#e2e8f0" anchor="start">min rating = 1.5/(0.75×0.90) = 2.22 A</Fmt>
    <Fmt x={60} y={248} size={11} fill="#e2e8f0" anchor="start">pulse 0.72 vs melting 3.6 A²s = 5.0×</Fmt>
    <Fmt x={60} y={274} size={11} fill="#e2e8f0" anchor="start">speed T: start pulse is a non-event</Fmt>
    <Fmt x={60} y={300} size={11} fill="#4ade80" anchor="start">breaking gate: H class vs source</Fmt>
    <Fmt x={60} y={326} size={11} fill="#e2e8f0" anchor="start">deliverable = FULL marking (L2)</Fmt>
    <Fmt x={60} y={356} size={10} fill="#94a3b8" anchor="start" weight={500}>both inequalities + the gate, or it is not selected</Fmt>
    <Panel x={490} y={52} w={440} h={330} title="B · STAGED SURGE: MOV/GDT + TVS (CALC 2)" color="#38bdf8" />
    <Wire x1={530} y1={130} x2={890} y2={130} stroke="#f87171" />
    <rect x={530} y={112} width={70} height={36} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={565} y={135} size={10} fill="#f8fafc">CONN.</Fmt>
    <line x1={650} y1={130} x2={650} y2={168} stroke="#94a3b8" strokeWidth="2.2" />
    <rect x={632} y={168} width={36} height={30} rx="4" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="2" />
    <line x1={650} y1={198} x2={650} y2={216} stroke="#94a3b8" strokeWidth="2.2" />
    <SvgGround x={650} y={216} />
    <Fmt x={650} y={248} size={10} fill="#60a5fa">MOV: bulk joules</Fmt>
    <line x1={712} y1={130} x2={712} y2={168} stroke="#94a3b8" strokeWidth="2.2" />
    <SvgDot x={712} y={130} />
    <circle cx={712} cy={183} r={15} fill="none" stroke="#94a3b8" strokeWidth="2" />
    <line x1={703} y1={176} x2={721} y2={176} stroke="#e2e8f0" strokeWidth="2.4" />
    <line x1={703} y1={190} x2={721} y2={190} stroke="#e2e8f0" strokeWidth="2.4" />
    <line x1={712} y1={198} x2={712} y2={216} stroke="#94a3b8" strokeWidth="2.2" />
    <SvgGround x={712} y={216} />
    <Fmt x={712} y={270} size={10} fill="#94a3b8">GDT option</Fmt>
    <ResH y={130} x1={742} x2={796} />
    <Fmt x={769} y={112} size={10} fill="#fbbf24">R series</Fmt>
    <Fmt x={769} y={248} size={10} fill="#fbbf24">sharing</Fmt>
    <TvsShunt x={845} yTop={130} yGnd={216} />
    <Fmt x={845} y={248} size={10} fill="#38bdf8">TVS: tight clamp</Fmt>
    <Fmt x={530} y={286} size={11} fill="#e2e8f0" anchor="start">event at TVS: 7.4 A · ≈68 W (Calc 2)</Fmt>
    <Fmt x={530} y={312} size={11} fill="#f87171" anchor="start">no series R → TVS hogs it all (L7)</Fmt>
    <Fmt x={530} y={338} size={11} fill="#4ade80" anchor="start">TVS at the pins · pour to plane</Fmt>
    <Fmt x={530} y={364} size={10} fill="#94a3b8" anchor="start" weight={500}>front stage eats the tail; TVS keeps the edge</Fmt>
    <Panel x={30} y={402} w={440} h={330} title="C · REVERSE-POLARITY P-MOSFET (CALC 4)" color="#4ade80" />
    <g transform="translate(0,330)">
    <Wire x1={70} y1={130} x2={150} y2={130} stroke="#f87171" />
    <Fmt x={70} y={122} size={11} fill="#f87171" anchor="start">+12 V in</Fmt>
    <rect x={150} y={104} width={90} height={52} rx="6" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={195} y={126} size={10.5} fill="#f8fafc">Q1 P-CH</Fmt>
    <Fmt x={195} y={144} size={9.5} fill="#94a3b8" weight={500}>S in · D out</Fmt>
    <Wire x1={240} y1={130} x2={330} y2={130} />
    <rect x={330} y={112} width={90} height={36} rx="6" fill="#14532d" stroke="#4ade80" strokeWidth="2" />
    <Fmt x={375} y={135} size={10.5} fill="#4ade80">LOAD 2 A</Fmt>
    <Wire x1={172} y1={156} x2={172} y2={196} />
    <ResH y={196} x1={172} x2={118} stroke="#f8fafc" />
    <Wire x1={118} y1={196} x2={118} y2={226} />
    <SvgGround x={118} y={226} />
    <Fmt x={200} y={200} size={10} fill="#94a3b8" anchor="start">gate pull-down R (G→GND)</Fmt>
    <Fmt x={60} y={266} size={11} fill="#4ade80" anchor="start">ON (correct): drop 0.04 V · loss 0.08 W</Fmt>
    <Fmt x={60} y={292} size={11} fill="#e2e8f0" anchor="start">series diode instead: 0.45 V · 0.90 W</Fmt>
    <Fmt x={60} y={318} size={11} fill="#38bdf8" anchor="start">ratio 11.25× (Calculator 4)</Fmt>
    <Fmt x={60} y={344} size={11} fill="#e2e8f0" anchor="start">reversed: body diode blocks · Q off</Fmt>
    <Fmt x={60} y={370} size={10.5} fill="#fbbf24" anchor="start">audit: VGS(on) = rail 12 V vs ±VGS(max)</Fmt>
    <Fmt x={60} y={392} size={10} fill="#94a3b8" anchor="start" weight={500}>topology per MOSFET chapter — RDS(on) at real VGS</Fmt>
    </g>
    <Panel x={490} y={402} w={440} h={330} title="D · PTC FOR USB-CLASS PORT (CALC 3)" color="#c084fc" />
    <g transform="translate(0,330)">
    <Wire x1={530} y1={130} x2={890} y2={130} stroke="#f87171" />
    <Fmt x={530} y={122} size={11} fill="#f87171" anchor="start">+5 V</Fmt>
    <rect x={600} y={114} width={72} height={32} rx={16} fill="#1e293b" stroke="#c084fc" strokeWidth="2.2" />
    <Fmt x={636} y={135} size={10.5} fill="#c084fc">PTC 1.1 A</Fmt>
    <SvgDot x={760} y={130} />
    <Fmt x={800} y={135} size={10.5} fill="#4ade80" anchor="start">VBUS out</Fmt>
    <Fmt x={530} y={186} size={11} fill="#e2e8f0" anchor="start">load 0.9 A · ambient 40 °C (k 0.85)</Fmt>
    <Fmt x={530} y={212} size={11} fill="#e2e8f0" anchor="start">required hold = 0.9/0.85 = 1.06 A</Fmt>
    <Fmt x={530} y={238} size={11} fill="#4ade80" anchor="start">derated hold 0.935 A ≥ 0.9 ✓ (thin!)</Fmt>
    <Fmt x={530} y={264} size={11} fill="#e2e8f0" anchor="start">trip ≈ 2.2 A class at 23 °C</Fmt>
    <Fmt x={530} y={290} size={11} fill="#e2e8f0" anchor="start">drop 0.162 V → port sees 4.84 V</Fmt>
    <Fmt x={530} y={316} size={11} fill="#e2e8f0" anchor="start">running dissipation ≈ 0.146 W</Fmt>
    <Fmt x={530} y={352} size={10.5} fill="#fbbf24" anchor="start">chosen for FORGIVENESS (user cables)</Fmt>
    <Fmt x={530} y={378} size={10} fill="#94a3b8" anchor="start" weight={500}>a 50 °C corner fails this hold — recorded (L6)</Fmt>
    </g>
    <FormulaPanel x={150} y={752} w={660} lines={['A: both inequalities · B: stages share · C: loss priced · D: derated hold + drop budgeted']} />
  </svg>
);

// ============================================================================
// DIAGRAM 7 — FAILURE MODES
// ============================================================================
const DiagramFailure = () => (
  <svg viewBox="0 0 800 660" className="w-full h-auto select-none">
    <rect width="800" height="660" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16} fill="#f8fafc">FAILURE PANELS — THE FAULT, DRAWN</Fmt>
    <Panel x={40} y={52} w={350} h={230} title="FM-1 · FUSE FATIGUE" color="#fbbf24" />
    <line x1={80} y1={130} x2={140} y2={130} stroke="#94a3b8" strokeWidth="3" />
    <line x1={140} y1={130} x2={185} y2={124} stroke="#fbbf24" strokeWidth="2" />
    <line x1={185} y1={124} x2={215} y2={136} stroke="#f87171" strokeWidth="1.2" />
    <line x1={215} y1={136} x2={260} y2={128} stroke="#fbbf24" strokeWidth="2" />
    <line x1={260} y1={128} x2={330} y2={130} stroke="#94a3b8" strokeWidth="3" />
    <Fmt x={215} y={106} size={10.5} fill="#f87171">element thinned by pulses</Fmt>
    <Fmt x={60} y={176} size={11} fill="#e2e8f0" anchor="start">opens on a HEALTHY load</Fmt>
    <Fmt x={60} y={202} size={11} fill="#e2e8f0" anchor="start">replacements die younger each time</Fmt>
    <Fmt x={60} y={234} size={10.5} fill="#4ade80" anchor="start">cure: margins re-run (Calc 1) / T class</Fmt>
    <Fmt x={60} y={258} size={10.5} fill="#94a3b8" anchor="start" weight={500}>not “one size bigger” blindly</Fmt>
    <Panel x={410} y={52} w={350} h={230} title="FM-2 · MOV RUNAWAY LOOP" color="#f87171" />
    <Fmt x={430} y={100} size={11} fill="#e2e8f0" anchor="start">ageing → leakage ↑</Fmt>
    <Fmt x={430} y={128} size={11} fill="#e2e8f0" anchor="start">leakage × V = HEAT ↑</Fmt>
    <Fmt x={430} y={156} size={11} fill="#e2e8f0" anchor="start">heat → leakage ↑↑ …</Fmt>
    <Fmt x={430} y={190} size={11.5} fill="#f87171" anchor="start">ends FAILED SHORT</Fmt>
    <Fmt x={430} y={222} size={10.5} fill="#4ade80" anchor="start">exits: MCOV margin + series fuse</Fmt>
    <Fmt x={430} y={248} size={10.5} fill="#94a3b8" anchor="start" weight={500}>bench whisper: disc warm at rest</Fmt>
    <Panel x={40} y={302} w={350} h={230} title="FM-3/4 · TVS: SHORT vs OPEN" color="#38bdf8" />
    <Fmt x={60} y={352} size={11} fill="#f87171" anchor="start">SHORT (common): rail 0.4 V @ 2 A</Fmt>
    <Fmt x={60} y={378} size={11} fill="#e2e8f0" anchor="start">R = 0.2 Ω → fuse cleared it ✓</Fmt>
    <Fmt x={60} y={412} size={11} fill="#38bdf8" anchor="start">OPEN (silent): rail perfect…</Fmt>
    <Fmt x={60} y={438} size={11} fill="#e2e8f0" anchor="start">…protection GONE. diode-test finds it</Fmt>
    <Fmt x={60} y={476} size={10.5} fill="#4ade80" anchor="start">uni: 1-way · bi: 2-way · open/open = dead</Fmt>
    <Fmt x={60} y={502} size={10.5} fill="#94a3b8" anchor="start" weight={500}>functional tests cannot see FM-4</Fmt>
    <Panel x={410} y={302} w={350} h={230} title="FM-6 · MISSING PROTECTION" color="#c084fc" />
    <rect x={440} y={340} width={70} height={30} rx={5} fill="#1e293b" stroke="#f8fafc" strokeWidth="1.8" />
    <Fmt x={475} y={359} size={9.5} fill="#f8fafc">CONN.</Fmt>
    <line x1={510} y1={355} x2={580} y2={355} stroke="#f87171" strokeWidth="2.4" />
    <rect x={580} y={340} width={70} height={30} rx={5} fill="#7f1d1d" stroke="#f87171" strokeWidth="1.8" />
    <Fmt x={615} y={359} size={9.5} fill="#fca5a5">IC ✕ dead</Fmt>
    <line x1={650} y1={355} x2={688} y2={355} stroke="#64748b" strokeWidth="2" strokeDasharray="5 4" />
    <Fmt x={694} y={359} size={9.5} fill="#94a3b8" anchor="start">TVS… late</Fmt>
    <Fmt x={430} y={412} size={11} fill="#e2e8f0" anchor="start">damage geography = the omission</Fmt>
    <Fmt x={430} y={438} size={11} fill="#e2e8f0" anchor="start">absent / late / long ground / no exit</Fmt>
    <Fmt x={430} y={476} size={10.5} fill="#4ade80" anchor="start">retrofit by Flagship B geography</Fmt>
    <Fmt x={430} y={502} size={10.5} fill="#94a3b8" anchor="start" weight={500}>replace the victim LAST</Fmt>
    <FormulaPanel x={70} y={556} w={660} lines={['Order: source → series device → shunt device → victim. Measure first, replace last']} />
    <Fmt x={400} y={628} size={11} fill="#94a3b8" weight={500}>an open fuse is a symptom with a story — read it before refitting</Fmt>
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
      { q: 'Q1 FAULT SHAPE', w: 560, c: '#38bdf8' },
      { q: 'Q2 ENERGY & PROSPECTIVE (GATE)', w: 500, c: '#f87171' },
      { q: 'Q3 CLAMP vs WITHSTAND', w: 440, c: '#4ade80' },
      { q: 'Q4 RECOVERY MODEL', w: 380, c: '#fbbf24' },
      { q: 'Q5 ENVIRONMENT & DERATING', w: 320, c: '#c084fc' },
      { q: 'Q6 IDENTIFICATION & VERIFICATION', w: 280, c: '#60a5fa' },
    ].map((r, i) => (
      <g key={r.q}>
        <rect x={70} y={58 + i * 44} width={r.w} height={34} rx="8" fill="#0f172a" stroke={r.c} strokeWidth="1.8" />
        <Fmt x={85} y={80 + i * 44} size={11} fill={r.c} anchor="start">{r.q}</Fmt>
      </g>
    ))}
    <rect x={660} y={58} width={110} height={250} rx="10" fill="#14532d" opacity="0.5" stroke="#4ade80" strokeWidth="1.6" />
    <Fmt x={715} y={140} size={11.5} fill="#4ade80">A CHAIN</Fmt>
    <Fmt x={715} y={164} size={11.5} fill="#4ade80">SURVIVES</Fmt>
    <Fmt x={715} y={196} size={10} fill="#94a3b8" weight={500}>runner-up</Fmt>
    <Fmt x={715} y={214} size={10} fill="#94a3b8" weight={500}>+ its failed Q</Fmt>
    <Fmt x={715} y={232} size={10} fill="#94a3b8" weight={500}>recorded</Fmt>
    <Panel x={40} y={336} w={350} h={180} title="WORKED VERDICT — 12 V SENSOR NODE" color="#4ade80" />
    <Fmt x={60} y={382} size={11} fill="#4ade80" anchor="start">fuse: min 1.19 A → 1.25 A, H class</Fmt>
    <Fmt x={60} y={408} size={11} fill="#4ade80" anchor="start">Q2 gate: breaking ≥ 60 A prosp.</Fmt>
    <Fmt x={60} y={434} size={11} fill="#4ade80" anchor="start">Q3: clamp margin 26 − 19.9 = 6.1 V</Fmt>
    <Fmt x={60} y={460} size={11} fill="#f87171" anchor="start">Q4: PTC REJECTED (hot leak ≠ OFF)</Fmt>
    <Fmt x={60} y={490} size={10.5} fill="#94a3b8" anchor="start" weight={500}>polarity: P-MOSFET (crowbar = service visit)</Fmt>
    <Panel x={410} y={336} w={350} h={180} title="PROJECTS VERIFY FLAGSHIPS" color="#38bdf8" />
    <Fmt x={430} y={380} size={10.5} fill="#e2e8f0" anchor="start">P1 timed clearing ↔ L2/3 · P2 decode drill ↔ L2</Fmt>
    <Fmt x={430} y={406} size={10.5} fill="#e2e8f0" anchor="start">P3 clamp the kick ↔ B · P4 staging ↔ B</Fmt>
    <Fmt x={430} y={432} size={10.5} fill="#e2e8f0" anchor="start">P5 polarity priced ↔ C · P6 autopsy ↔ L7</Fmt>
    <Fmt x={430} y={466} size={10.5} fill="#94a3b8" anchor="start" weight={500}>every project has a test designed</Fmt>
    <Fmt x={430} y={488} size={10.5} fill="#94a3b8" anchor="start" weight={500}>to FAIL on a named failure mode</Fmt>
    <FormulaPanel x={70} y={540} w={660} lines={['Selections are audits with a purchase at the end — show all six numbers']} />
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY protection diagram spec.
// Prop contract mirrors ElectromechanicalSchematicsCard exactly.
// ============================================================================
interface ProtectionSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function ProtectionSchematicsCard({ diagram, onOpenCalculator }: ProtectionSchematicsCardProps) {
  const spec = PRO_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-pro-01-protection-fundamentals': return <DiagramFundamentals />;
            case 'diag-pro-02-packages-identification': return <DiagramIdentification />;
            case 'diag-pro-03-mathematical-model': return <DiagramModel />;
            case 'diag-pro-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-pro-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-pro-06-flagship-applications': return <DiagramFlagship />;
            case 'diag-pro-07-failure-troubleshooting': return <DiagramFailure />;
            case 'diag-pro-08-selection-projects': return <DiagramSelection />;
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
export function ProtectionInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-pro-01-protection-fundamentals');
  const activeSpec: ComponentCircuitDiagramSpec = PRO_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || PRO_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🛡️</span> Interactive Circuit Topology & Datasheet Explorer — Protection Components (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional protection diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel — including the fuse-marking
          decoder, the MOV part-number decoder, the TVS connector placement rule, the staged MOV+GDT+TVS front end, and the
          reverse-polarity P-MOSFET circuit. The fuse time-current curve is drawn as a representative shape and labelled as such.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {PRO_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <ProtectionSchematicsCard diagram={activeSpec} />
    </div>
  );
}
