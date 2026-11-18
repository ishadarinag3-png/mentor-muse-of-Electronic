import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { MOS_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/mosfets/mosfetsCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as BjtSchematicsSVG.tsx)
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
// N-channel MOSFET symbol (gate left, channel bar, drain up-right, source down-right with body arrow pointing IN toward channel).
const MosN = ({ x, y, s = 1, stroke = '#f8fafc' }: { x: number; y: number; s?: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <line x1={x} y1={y - 16 * s} x2={x} y2={y + 16 * s} strokeWidth="2.6" />
    <line x1={x + 9 * s} y1={y - 20 * s} x2={x + 9 * s} y2={y + 20 * s} strokeWidth="3" />
    <line x1={x + 9 * s} y1={y - 12 * s} x2={x + 26 * s} y2={y - 12 * s} />
    <line x1={x + 9 * s} y1={y + 12 * s} x2={x + 26 * s} y2={y + 12 * s} />
    <polygon points={`${x + 10 * s},${y + 12 * s} ${x + 19 * s},${y + 8 * s} ${x + 19 * s},${y + 16 * s}`} fill={stroke} stroke="none" />
  </g>
);
// P-channel MOSFET symbol: source up-right with arrow pointing OUT away from channel (toward source terminal side reversed) — drawn with arrow on upper arm pointing toward channel bar from source for P-ch body orientation; label in diagrams disambiguates.
const MosP = ({ x, y, s = 1, stroke = '#f8fafc' }: { x: number; y: number; s?: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <line x1={x} y1={y - 16 * s} x2={x} y2={y + 16 * s} strokeWidth="2.6" />
    <line x1={x + 9 * s} y1={y - 20 * s} x2={x + 9 * s} y2={y + 20 * s} strokeWidth="3" />
    <line x1={x + 9 * s} y1={y - 12 * s} x2={x + 26 * s} y2={y - 12 * s} />
    <line x1={x + 9 * s} y1={y + 12 * s} x2={x + 26 * s} y2={y + 12 * s} />
    <polygon points={`${x + 25 * s},${y - 12 * s} ${x + 16 * s},${y - 16 * s} ${x + 16 * s},${y - 8 * s}`} fill={stroke} stroke="none" />
  </g>
);
const ArrowR = ({ x, y, color = '#4ade80' }: { x: number; y: number; color?: string }) => (
  <g stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none">
    <line x1={x} y1={y} x2={x + 22} y2={y} />
    <path d={`M ${x + 22} ${y} l -7 -4 M ${x + 22} ${y} l -7 4`} />
  </g>
);

// ============================================================================
// DIAGRAM 1 — STRUCTURE, SYMBOLS & BODY DIODE
// ============================================================================
const DiagramStructure = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">MOSFET STRUCTURE, SYMBOLS & THE BODY DIODE</Fmt>
    {/* Cross-section */}
    <Fmt x={190} y={64} size={13} fill="#38bdf8">N-CHANNEL CROSS-SECTION (not to scale)</Fmt>
    <rect x={60} y={140} width={260} height={110} fill="#172554" fillOpacity="0.7" stroke="#60a5fa" strokeWidth="2" />
    <rect x={84} y={112} width={66} height={28} fill="#7f1d1d" fillOpacity="0.5" stroke="#f87171" strokeWidth="2" />
    <rect x={230} y={112} width={66} height={28} fill="#7f1d1d" fillOpacity="0.5" stroke="#f87171" strokeWidth="2" />
    <rect x={84} y={100} width={212} height={10} fill="#f59e0b" fillOpacity="0.85" />
    <rect x={150} y={84} width={80} height={14} fill="#475569" stroke="#94a3b8" strokeWidth="1.6" />
    <Fmt x={190} y={76} size={12} fill="#fcd34d">GATE</Fmt>
    <Fmt x={190} y={108} size={9.5} fill="#78350f" weight={700}>OXIDE</Fmt>
    <Fmt x={117} y={130} size={11} fill="#fca5a5">N+ SOURCE</Fmt>
    <Fmt x={263} y={130} size={11} fill="#fca5a5">N+ DRAIN</Fmt>
    <Fmt x={196} y={188} size={11.5} fill="#93c5fd">P-BODY · drift region sets VDS rating</Fmt>
    <Fmt x={196} y={212} size={11} fill="#4ade80">VGS &gt; Vth → electrons form CHANNEL under oxide</Fmt>
    <Fmt x={190} y={268} size={10.5} fill="#94a3b8" weight={500}>Body tied to source → body diode S → D (below)</Fmt>
    {/* Symbol + body diode */}
    <Fmt x={565} y={64} size={13} fill="#38bdf8">SYMBOL + BODY DIODE (discrete part)</Fmt>
    <Wire x1={452} y1={150} x2={512} y2={150} />
    <MosN x={512} y={150} s={1.6} />
    <Wire x1={526} y1={131} x2={600} y2={104} /><Wire x1={526} y1={169} x2={600} y2={196} />
    <Fmt x={470} y={138} size={12} fill="#fcd34d">G</Fmt>
    <Fmt x={622} y={98} size={12} fill="#93c5fd" anchor="start">D</Fmt>
    <Fmt x={622} y={210} size={12} fill="#fca5a5" anchor="start">S · arrow = body tie</Fmt>
    {/* body diode drawn in parallel */}
    <Wire x1={676} y1={104} x2={676} y2={140} />
    <g stroke="#c084fc" strokeWidth="2.4" fill="none" strokeLinejoin="round">
      <polygon points="664,164 688,164 676,140" fill="#2e1065" />
      <line x1={664} y1={164} x2={688} y2={164} />
    </g>
    <Wire x1={676} y1={164} x2={676} y2={196} />
    <Wire x1={600} y1={104} x2={676} y2={104} /><Wire x1={600} y1={196} x2={676} y2={196} />
    <Fmt x={700} y={156} size={11} fill="#c084fc" anchor="start">BODY</Fmt>
    <Fmt x={700} y={174} size={11} fill="#c084fc" anchor="start">DIODE</Fmt>
    <Fmt x={565} y={240} size={11.5} fill="#e2e8f0">Diode conducts S → D · Vf PN class · Qrr in bridges</Fmt>
    {/* Regions strip */}
    <rect x={60} y={282} width={680} height={104} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={400} y={308} size={12.5} fill="#f8fafc">THREE REGIONS — WORKED POINTS (Lesson 1)</Fmt>
    <Fmt x={76} y={334} size={11.5} fill="#94a3b8" anchor="start">CUTOFF: VGS = 0 &lt; Vth,min 2.0 V → ID ≈ 0 (switch OPEN, guaranteed for every sample)</Fmt>
    <Fmt x={76} y={358} size={11.5} fill="#4ade80" anchor="start">LINEAR: VGS 10 V, VDS 0.35 V, ID 20 A → RDS(on) = 17.5 mΩ (switch CLOSED — IRFZ44N anchor)</Fmt>
    <Fmt x={76} y={382} size={11.5} fill="#fbbf24" anchor="start">SATURATION: VGS 3.0 V, Vth(sample) 2.5 V, VDS 12 V → current-source region (AMPLIFIER)</Fmt>
    <FormulaPanel x={70} y={404} w={660} lines={[
      'Enhancement = normally OFF · Depletion/JFET = normally ON (IDSS at VGS = 0)',
      'VGS(th) = 2.0–4.0 V RANGE at ~250 µA — never a design drive level',
    ]} />
    <Fmt x={400} y={540} size={11.5} fill="#94a3b8" weight={500}>P-channel mirrors everything: VGS negative, source to the positive rail, diode D → S.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION
// ============================================================================
const To92BodyMos = ({ x, y, pins, title, color }: any) => (
  <g>
    <Fmt x={x + 75} y={y - 14} size={13} fill={color}>{title}</Fmt>
    <path d={`M ${x} ${y + 78} L ${x} ${y + 26} Q ${x} ${y} ${x + 75} ${y} Q ${x + 150} ${y} ${x + 150} ${y + 26} L ${x + 150} ${y + 78} Z`} fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <line x1={x} y1={y + 78} x2={x + 150} y2={y + 78} stroke="#94a3b8" strokeWidth="2.5" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <line x1={x + 30 + i * 45} y1={y + 78} x2={x + 30 + i * 45} y2={y + 128} stroke="#cbd5e1" strokeWidth="5" />
        <Fmt x={x + 30 + i * 45} y={y + 152} size={14} fill={pins[i] === 'G' ? '#fcd34d' : pins[i] === 'D' ? '#93c5fd' : '#fca5a5'}>{pins[i]}</Fmt>
        <Fmt x={x + 30 + i * 45} y={y + 60} size={10.5} fill="#64748b">{i + 1}</Fmt>
      </g>
    ))}
    <Fmt x={x + 75} y={y + 174} size={10.5} fill="#94a3b8" weight={500}>FLAT FACE toward you · legs down</Fmt>
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 800 644" className="w-full h-auto select-none">
    <rect width="800" height="644" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">PACKAGES & PIN IDENTIFICATION — TO-220 G-D-S · THE TO-92 TRAP</Fmt>
    <To92BodyMos x={60} y={70} pins={['S', 'G', 'D']} title="2N7000 — S · G · D" color="#93c5fd" />
    <To92BodyMos x={300} y={70} pins={['D', 'G', 'S']} title="BS170 — D · G · S" color="#fca5a5" />
    <rect x={546} y={86} width={204} height={120} rx="10" fill="#450a0a" fillOpacity="0.55" stroke="#ef4444" strokeWidth="1.8" />
    <Fmt x={648} y={116} size={13.5} fill="#fca5a5">⚠ S and D SWAPPED!</Fmt>
    <Fmt x={648} y={140} size={11} fill="#fecaca" weight={500}>Gate is centre on both.</Fmt>
    <Fmt x={648} y={160} size={11} fill="#fecaca" weight={500}>Swapping the parts puts</Fmt>
    <Fmt x={648} y={178} size={11} fill="#fecaca" weight={500}>the body diode BACKWARDS:</Fmt>
    <Fmt x={648} y={196} size={11} fill="#fecaca" weight={500}>conducts when "OFF"</Fmt>
    {/* TO-220 */}
    <Fmt x={185} y={296} size={13} fill="#38bdf8">TO-220 POWER — FRONT VIEW (IRFZ44N / IRF540N)</Fmt>
    <rect x={110} y={312} width={150} height={26} rx="4" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
    <circle cx={185} cy={325} r={8} fill="#020617" stroke="#94a3b8" strokeWidth="2" />
    <rect x={118} y={338} width={134} height={74} fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <Fmt x={185} y={380} size={11.5} fill="#fbbf24">TAB = DRAIN (live!)</Fmt>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <line x1={140 + i * 45} y1={412} x2={140 + i * 45} y2={456} stroke="#cbd5e1" strokeWidth="5" />
        <Fmt x={140 + i * 45} y={480} size={14} fill={i === 0 ? '#fcd34d' : i === 1 ? '#93c5fd' : '#fca5a5'}>{['G', 'D', 'S'][i]}</Fmt>
      </g>
    ))}
    <Fmt x={60} y={502} size={10.5} fill="#94a3b8" weight={500} anchor="start">G-D-S — strong convention, still verify</Fmt>
    {/* JFET warning panel */}
    <rect x={330} y={312} width={420} height={200} rx="10" fill="#451a03" fillOpacity="0.5" stroke="#f59e0b" strokeWidth="1.8" />
    <Fmt x={540} y={344} size={14} fill="#fcd34d">⚠ JFET PINOUTS VARY — NO STANDARD EXISTS</Fmt>
    <Fmt x={348} y={374} size={11.5} fill="#fde68a" anchor="start" weight={500}>Common JFETs (2N5457, J201, 2N3819 families and their</Fmt>
    <Fmt x={348} y={396} size={11.5} fill="#fde68a" anchor="start" weight={500}>second sources) appear in MORE THAN ONE TO-92 pin order</Fmt>
    <Fmt x={348} y={418} size={11.5} fill="#fde68a" anchor="start" weight={500}>depending on manufacturer and exact part.</Fmt>
    <Fmt x={348} y={446} size={11.5} fill="#f8fafc" anchor="start">RULE: pin order comes from the datasheet of the</Fmt>
    <Fmt x={348} y={468} size={11.5} fill="#f8fafc" anchor="start">EXACT part in hand. DMM finds the JFET gate: it is the</Fmt>
    <Fmt x={348} y={494} size={11.5} fill="#f8fafc" anchor="start">terminal with a junction to BOTH others.</Fmt>
    <FormulaPanel x={70} y={548} w={660} lines={[
      'Bench rule (MOSFET): body-diode drop S(+) → D(−) identifies S and D',
      'Gate reads OPEN to everything on a healthy MOSFET — any low reading = oxide dead',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — OUTPUT & TRANSFER CHARACTERISTICS
// Plot A: x: VDS 0..14 V -> px 90..390 (21.43 px/V); y: ID 0..5 A -> py 420..110 (62 px/A)
// Plot B: x: VGS 0..6 V -> px 500..740 (40 px/V); y: ID 0..5 A -> py 420..110 (62 px/A)
// ============================================================================
const DiagramCharacteristics = () => {
  const Xa = (v: number) => 90 + v * 21.43;
  const Xb = (v: number) => 500 + v * 40;
  const Y = (a: number) => 420 - a * 62;
  const steps = [1.2, 2.4, 3.6, 4.8];
  return (
    <svg viewBox="0 0 800 598" className="w-full h-auto select-none">
      <rect width="800" height="598" fill="#020617" rx="14" />
      <Fmt x={400} y={32} size={16.5} fill="#f8fafc">OUTPUT & TRANSFER CHARACTERISTICS — THE THRESHOLD IS A BAND</Fmt>
      {/* Plot A */}
      <Fmt x={240} y={62} size={12.5} fill="#38bdf8">A · OUTPUT: ID vs VDS (VGS steps)</Fmt>
      <line x1={90} y1={420} x2={400} y2={420} stroke="#64748b" strokeWidth="2" />
      <line x1={90} y1={420} x2={90} y2={90} stroke="#64748b" strokeWidth="2" />
      <Fmt x={382} y={442} size={11} fill="#94a3b8">VDS (V)</Fmt>
      <Fmt x={112} y={100} size={11} fill="#94a3b8" anchor="start">ID (A)</Fmt>
      {[0, 5, 10].map((v) => (<g key={v}><line x1={Xa(v)} y1={415} x2={Xa(v)} y2={425} stroke="#64748b" strokeWidth="2" /><Fmt x={Xa(v)} y={442} size={10.5} fill="#94a3b8">{v}</Fmt></g>))}
      {[1, 2, 3, 4, 5].map((a) => (<g key={a}><line x1={85} y1={Y(a)} x2={95} y2={Y(a)} stroke="#64748b" strokeWidth="2" /><Fmt x={68} y={Y(a) + 4} size={10.5} fill="#94a3b8">{a}</Fmt></g>))}
      {steps.map((a, i) => (
        <path key={i} d={`M ${Xa(0)} ${Y(0.02)} C ${Xa(0.7)} ${Y(a * 0.75)}, ${Xa(1.6)} ${Y(a * 0.97)}, ${Xa(3)} ${Y(a)} L ${Xa(13.5)} ${Y(a * 1.04)}`} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeOpacity={0.55 + i * 0.15} />
      ))}
      <Fmt x={Xa(11.6)} y={Y(5.15)} size={10.5} fill="#38bdf8">VGS steps ↑</Fmt>
      <line x1={Xa(3)} y1={420} x2={Xa(13.5)} y2={Y(4.8)} stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="6 4" />
      <Fmt x={Xa(6.4)} y={Y(1.55)} size={10.5} fill="#fbbf24">boundary: VDS = VGS − Vth</Fmt>
      <Fmt x={Xa(1.1)} y={452} size={10.5} fill="#4ade80">LINEAR (switch)</Fmt>
      <Fmt x={Xa(9.6)} y={452} size={10.5} fill="#fbbf24">SATURATION (amplifier)</Fmt>
      {/* Plot B */}
      <Fmt x={620} y={62} size={12.5} fill="#c084fc">B · TRANSFER: ID vs VGS</Fmt>
      <rect x={Xb(2)} y={110} width={Xb(4) - Xb(2)} height={310} fill="#f59e0b" fillOpacity="0.13" />
      <line x1={500} y1={420} x2={748} y2={420} stroke="#64748b" strokeWidth="2" />
      <line x1={500} y1={420} x2={500} y2={90} stroke="#64748b" strokeWidth="2" />
      <Fmt x={716} y={442} size={11} fill="#94a3b8">VGS (V)</Fmt>
      {[0, 2, 4, 6].map((v) => (<g key={v}><line x1={Xb(v)} y1={415} x2={Xb(v)} y2={425} stroke="#64748b" strokeWidth="2" /><Fmt x={Xb(v)} y={442} size={10.5} fill="#94a3b8">{v}</Fmt></g>))}
      <path d={`M ${Xb(2.6)} ${Y(0)} C ${Xb(3.6)} ${Y(0.5)}, ${Xb(4.4)} ${Y(2.2)}, ${Xb(5.6)} ${Y(4.9)}`} fill="none" stroke="#c084fc" strokeWidth="2.6" />
      <Fmt x={620} y={100} size={10.5} fill="#fbbf24">Vth BAND 2–4 V</Fmt>
      <circle cx={Xb(5)} cy={Y(4.5)} r="5.5" fill="#4ade80" />
      <circle cx={Xb(5)} cy={Y(0.5)} r="5.5" fill="#f87171" />
      <Fmt x={512} y={Y(4.5)} size={10.5} fill="#4ade80" anchor="start">Vth 2 V → 4.5 A</Fmt>
      <Fmt x={512} y={Y(0.5) + 4} size={10.5} fill="#f87171" anchor="start">Vth 4 V → 0.5 A</Fmt>
      <Fmt x={620} y={468} size={10.5} fill="#94a3b8">same VGS = 5 V · K = 0.5 A/V² model · 9:1 spread</Fmt>
      <FormulaPanel x={70} y={486} w={660} lines={[
        'Square law (ROUGH): ID = K(VGS − Vth)² · gm = 2ID/VOV = 200 mS at 100 mA / 1 V',
        'Switch truth lives in the LINEAR corner: RDS(on) at the specified VGS (Calc 1)',
      ]} />
      <Fmt x={400} y={584} size={11} fill="#94a3b8" weight={500}>Curves drawn from the teaching model — production curves come from the specific datasheet (typical only).</Fmt>
    </svg>
  );
};

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY
// ============================================================================
const GalleryBox = ({ x, y, w, label, part, children }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={158} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    {children}
    <Fmt x={x + w / 2} y={y + 128} size={12} fill="#f8fafc">{label}</Fmt>
    <Fmt x={x + w / 2} y={y + 147} size={10} fill="#94a3b8" weight={500}>{part}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">FET VARIANT GALLERY — PICK BY THE JOB AND THE DRIVE CONTRACT</Fmt>
    <GalleryBox x={36} y={50} w={230} label="STANDARD POWER N-CH" part="IRFZ44N · RDS(on) @ VGS = 10 V">
      <Wire x1={66} y1={118} x2={104} y2={118} /><MosN x={104} y={118} s={1.2} /><Wire x1={118} y1={104} x2={168} y2={84} /><Wire x1={118} y1={132} x2={168} y2={152} />
      <Fmt x={184} y={88} size={10.5} fill="#93c5fd" anchor="start">55 V · 49 A</Fmt>
      <Fmt x={184} y={108} size={10.5} fill="#93c5fd" anchor="start">17.5 mΩ</Fmt>
    </GalleryBox>
    <GalleryBox x={285} y={50} w={230} label="LOGIC-LEVEL N-CH" part="IRLZ44N · RDS(on) @ VGS = 5 V">
      <Wire x1={315} y1={118} x2={353} y2={118} /><MosN x={353} y={118} s={1.2} stroke="#4ade80" /><Wire x1={367} y1={104} x2={417} y2={84} /><Wire x1={367} y1={132} x2={417} y2={152} />
      <Fmt x={436} y={88} size={10.5} fill="#4ade80" anchor="start">5 V drive</Fmt>
      <Fmt x={436} y={108} size={10.5} fill="#4ade80" anchor="start">honoured</Fmt>
    </GalleryBox>
    <GalleryBox x={534} y={50} w={230} label="P-CHANNEL (HIGH-SIDE)" part="Source to +rail · VGS negative">
      <Wire x1={564} y1={118} x2={602} y2={118} /><MosP x={602} y={118} s={1.2} stroke="#c084fc" /><Wire x1={616} y1={104} x2={666} y2={84} /><Wire x1={616} y1={132} x2={666} y2={152} />
      <Fmt x={682} y={88} size={10.5} fill="#c084fc" anchor="start">simple drive</Fmt>
      <Fmt x={682} y={108} size={10.5} fill="#c084fc" anchor="start">~2–3x RDS(on)</Fmt>
    </GalleryBox>
    <GalleryBox x={36} y={228} w={230} label="SMALL-SIGNAL (TO-92)" part="2N7000 / BS170 · ohms-class RDS(on)">
      <Wire x1={66} y1={296} x2={104} y2={296} /><MosN x={104} y={296} s={1.2} /><Wire x1={118} y1={282} x2={168} y2={262} /><Wire x1={118} y1={310} x2={168} y2={330} />
      <Fmt x={184} y={266} size={10.5} fill="#93c5fd" anchor="start">60 V class</Fmt>
      <Fmt x={184} y={286} size={10.5} fill="#f87171" anchor="start">pin trap!</Fmt>
    </GalleryBox>
    <GalleryBox x={285} y={228} w={230} label="JFET (JUNCTION GATE)" part="Depletion-only · IDSS at VGS = 0">
      <Wire x1={315} y1={296} x2={353} y2={296} /><MosN x={353} y={296} s={1.2} stroke="#fcd34d" /><Wire x1={367} y1={282} x2={417} y2={262} /><Wire x1={367} y1={310} x2={417} y2={330} />
      <Fmt x={436} y={266} size={10.5} fill="#fcd34d" anchor="start">low noise</Fmt>
      <Fmt x={436} y={286} size={10.5} fill="#fcd34d" anchor="start">VGS ≤ 0 law</Fmt>
    </GalleryBox>
    <GalleryBox x={534} y={228} w={230} label="DEPLETION MOSFET" part="Normally-ON · insulated gate">
      <Wire x1={564} y1={296} x2={602} y2={296} /><MosN x={602} y={296} s={1.2} stroke="#94a3b8" /><Wire x1={616} y1={282} x2={666} y2={262} /><Wire x1={616} y1={310} x2={666} y2={330} />
      <Fmt x={682} y={266} size={10.5} fill="#94a3b8" anchor="start">conducts at</Fmt>
      <Fmt x={682} y={286} size={10.5} fill="#94a3b8" anchor="start">VGS = 0</Fmt>
    </GalleryBox>
    <FormulaPanel x={70} y={412} w={660} lines={[
      'Variant = contract: drive VGS (10 V vs 5 V) · rail side (N low / P high)',
      'JFET/depletion: normally-ON physics for front ends, limiters, start-up paths',
    ]} />
    <Fmt x={400} y={512} size={11.5} fill="#94a3b8" weight={500}>Wide-bandgap (SiC/GaN): same audits, their own datasheets — outside this chapter's anchors.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET CURVES: RDS(on) vs VGS, HOT FACTOR, GATE CHARGE, SOA
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">READING THE DATASHEET — RDS(on) · HEAT · GATE CHARGE · SOA</Fmt>
    {/* Plot A: RDS(on) vs VGS */}
    <rect x={40} y={52} width={232} height={208} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={156} y={76} size={12} fill="#38bdf8">RDS(on) vs VGS</Fmt>
    <line x1={66} y1={228} x2={252} y2={228} stroke="#64748b" strokeWidth="1.8" /><line x1={66} y1={228} x2={66} y2={92} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 74 108 C 120 116, 150 150, 178 196 C 196 222, 220 226, 248 227" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
    <circle cx={228} cy={226} r={5} fill="#4ade80" />
    <Fmt x={188} y={198} size={10.5} fill="#4ade80">10 V → 17.5 mΩ ✓ spec</Fmt>
    <Fmt x={110} y={130} size={10.5} fill="#f87171">5 V: NOT specified</Fmt>
    <Fmt x={156} y={246} size={10.5} fill="#94a3b8">VGS (V) →</Fmt>
    {/* Plot B: hot normalisation */}
    <rect x={288} y={52} width={232} height={208} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={404} y={76} size={12} fill="#fbbf24">RDS(on) RISES HOT</Fmt>
    <line x1={314} y1={228} x2={500} y2={228} stroke="#64748b" strokeWidth="1.8" /><line x1={314} y1={228} x2={314} y2={92} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 322 196 C 380 188, 440 150, 494 104" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
    <Fmt x={404} y={112} size={10.5} fill="#fbbf24">x1.6 ILLUSTRATIVE</Fmt>
    <Fmt x={404} y={132} size={10.5} fill="#94a3b8" weight={500}>at high Tj (curve governs)</Fmt>
    <Fmt x={404} y={246} size={10.5} fill="#94a3b8">Junction temp (°C) →</Fmt>
    {/* Plot C: gate charge */}
    <rect x={536} y={52} width={232} height={208} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={652} y={76} size={12} fill="#f87171">GATE CHARGE (VGS vs Qg)</Fmt>
    <line x1={562} y1={228} x2={748} y2={228} stroke="#64748b" strokeWidth="1.8" /><line x1={562} y1={228} x2={562} y2={92} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 570 214 L 622 168 L 684 162 L 742 104" fill="none" stroke="#f87171" strokeWidth="2.6" />
    <line x1={622} y1={168} x2={684} y2={168} stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="4 3" />
    <Fmt x={652} y={156} size={10.5} fill="#fbbf24">PLATEAU = Qgd</Fmt>
    <Fmt x={652} y={246} size={10.5} fill="#94a3b8">Qg → · total 50 nC (teaching)</Fmt>
    {/* SOA strip */}
    <rect x={40} y={276} width={728} height={104} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={64} y={300} size={12} fill="#c084fc" anchor="start">SOA: switching crosses briefly inside PULSE curves —</Fmt>
    <Fmt x={64} y={322} size={12} fill="#c084fc" anchor="start">LINEAR service must live inside the DC line (Spirito downturn on trench parts)</Fmt>
    <path d="M 90 368 L 300 368 L 430 352 L 560 338 L 700 332" fill="none" stroke="#c084fc" strokeWidth="2.4" />
    <Fmt x={648} y={354} size={10.5} fill="#c084fc">DC SOA →</Fmt>
    <Fmt x={200} y={354} size={10.5} fill="#94a3b8">RDS(on) limit</Fmt>
    <FormulaPanel x={70} y={398} w={660} lines={[
      'Hot audit: 17.5 mΩ x 1.6 = 28.0 mΩ → Pcond at 10 A: 1.75 W cold vs 2.80 W hot',
      'Qg at YOUR bus voltage sizes the driver (Calc 2) — Ciss alone misleads',
    ]} />
    <Fmt x={400} y={502} size={11.5} fill="#e2e8f0">Anchors: IRFZ44N 55 V · 49 A · VGS(th) 2.0–4.0 V @ ~250 µA · IRF540N 100 V · 33 A · 44 mΩ.</Fmt>
    <Fmt x={400} y={526} size={11.5} fill="#94a3b8" weight={500}>Curves are teaching shapes — exact curves come from the specific manufacturer datasheet.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — LOW-SIDE SWITCH & GATE DRIVE (FLAGSHIP)
// ============================================================================
const DiagramSwitch = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">LOW-SIDE SWITCH & GATE DRIVE — FLAGSHIP WORKED VALUES</Fmt>
    <Fmt x={64} y={76} size={12} fill="#f87171" anchor="start">+24 V</Fmt>
    <Wire x1={110} y1={70} x2={430} y2={70} stroke="#f87171" />
    <SvgDot x={300} y={70} />
    {/* load */}
    <rect x={286} y={70} width={28} height={62} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={278} y={106} size={12} fill="#e2e8f0" anchor="end">LOAD 10 A</Fmt>
    <Wire x1={300} y1={132} x2={300} y2={196} />
    {/* freewheel diode across load */}
    <Wire x1={392} y1={70} x2={392} y2={106} />
    <g stroke="#4ade80" strokeWidth="2.4" fill="none" strokeLinejoin="round">
      <polygon points="380,134 404,134 392,110" fill="#052e16" />
      <line x1={380} y1={106} x2={404} y2={106} />
    </g>
    <Wire x1={392} y1={134} x2={392} y2={196} />
    <Wire x1={300} y1={196} x2={392} y2={196} />
    <Fmt x={420} y={126} size={11} fill="#4ade80" anchor="start">D_FW (inductive loads)</Fmt>
    {/* MOSFET: drain up at x=300 node, gate left, source down */}
    <SvgDot x={300} y={196} />
    <Wire x1={300} y1={196} x2={300} y2={222} />
    <MosN x={272} y={248} s={1.5} />
    <Wire x1={286} y1={230} x2={300} y2={222} />
    <Wire x1={286} y1={266} x2={300} y2={292} />
    <Wire x1={300} y1={292} x2={300} y2={330} />
    <SvgGround x={300} y={338} />
    <Fmt x={330} y={240} size={12} fill="#e2e8f0" anchor="start">Q1 IRFZ44N</Fmt>
    <Fmt x={330} y={260} size={11} fill="#93c5fd" anchor="start">VDS(on) = 0.175 V</Fmt>
    {/* gate network */}
    <Fmt x={64} y={232} size={11.5} fill="#fbbf24" anchor="start">10 V DRIVER</Fmt>
    <Wire x1={128} y1={248} x2={158} y2={248} />
    <rect x={158} y={236} width={56} height={24} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={186} y={226} size={11.5} fill="#e2e8f0">RG ≈12.5 Ω</Fmt>
    <Wire x1={214} y1={248} x2={272} y2={248} />
    <SvgDot x={243} y={248} />
    <Wire x1={243} y1={248} x2={243} y2={306} />
    <rect x={231} y={306} width={24} height={44} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Wire x1={243} y1={350} x2={243} y2={368} />
    <SvgGround x={243} y={376} />
    <Fmt x={222} y={332} size={11} fill="#94a3b8" anchor="end">RPD 10 kΩ pull-down</Fmt>
    {/* right annotations */}
    <rect x={486} y={196} width={282} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={627} y={222} size={12} fill="#f8fafc">DRIVE AUDIT (Calc 2)</Fmt>
    <Fmt x={502} y={248} size={11.5} fill="#e2e8f0" anchor="start">Qg 50 nC (teaching) → IG(avg) 1.0 mA</Fmt>
    <Fmt x={502} y={270} size={11.5} fill="#e2e8f0" anchor="start">Pgate = 10 mW (driver + RG)</Fmt>
    <Fmt x={502} y={292} size={11.5} fill="#e2e8f0" anchor="start">Plateau ≈ 5 V → IG(pk) ≈ 0.40 A</Fmt>
    <Fmt x={502} y={314} size={11.5} fill="#fbbf24" anchor="start">→ driver stage, not a bare MCU pin</Fmt>
    <Fmt x={502} y={336} size={11.5} fill="#94a3b8" anchor="start" weight={500}>Fit RG 10 Ω (faster) or 15 Ω (softer)</Fmt>
    <FormulaPanel x={70} y={404} w={660} lines={[
      'Pcond = 10² x 17.5 mΩ = 1.75 W · Psw = ½·24·10·100 ns·20 kHz = 0.24 W',
      'Tj ≈ 38 °C cold-basis (≈45 °C hot-RDS(on)) on the illustrative 6.5 °C/W mounting',
    ]} />
    <Fmt x={400} y={508} size={11.5} fill="#94a3b8" weight={500}>Voltage audit: 24/55 = 44% of VDS ✓ · Load receives 24 − 0.175 = 23.8 V.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 7 — JFET SELF-BIAS STAGE & TRANSFER CURVE
// ============================================================================
const DiagramJfet = () => {
  const X = (v: number) => 728 + v * 52; // VGS -4..0 -> 520..728
  const Y = (ma: number) => 380 - ma * 32; // ID 0..8 mA -> 380..124
  return (
    <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
      <rect width="800" height="560" fill="#020617" rx="14" />
      <Fmt x={400} y={32} size={16.5} fill="#f8fafc">JFET SELF-BIAS — THE BIAS LINE FINDS THE Q-POINT</Fmt>
      {/* Circuit */}
      <Wire x1={90} y1={76} x2={330} y2={76} stroke="#f87171" />
      <Fmt x={90} y={62} size={12} fill="#f87171" anchor="start">+VDD = +12 V</Fmt>
      <Wire x1={230} y1={76} x2={230} y2={94} />
      <rect x={216} y={94} width={28} height={54} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <Fmt x={258} y={126} size={12} fill="#e2e8f0" anchor="start">RD 2.2 kΩ</Fmt>
      <Wire x1={230} y1={148} x2={230} y2={188} />
      <SvgDot x={230} y={188} />
      <Fmt x={258} y={192} size={11.5} fill="#93c5fd" anchor="start">VD = 7.6 V</Fmt>
      <Wire x1={230} y1={188} x2={216} y2={206} />
      <MosN x={188} y={224} s={1.4} stroke="#fcd34d" />
      <Fmt x={150} y={212} size={12} fill="#fcd34d" anchor="end">J1</Fmt>
      <Wire x1={202} y1={206} x2={216} y2={206} />
      <Wire x1={202} y1={242} x2={230} y2={268} />
      <Wire x1={230} y1={268} x2={230} y2={330} />
      <SvgDot x={230} y={268} />
      <rect x={216} y={282} width={28} height={48} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <Fmt x={258} y={310} size={12} fill="#e2e8f0" anchor="start">RS 1.0 kΩ</Fmt>
      <Fmt x={258} y={272} size={11.5} fill="#fca5a5" anchor="start">VS = 2.0 V</Fmt>
      <Wire x1={230} y1={330} x2={230} y2={368} />
      <Wire x1={90} y1={368} x2={330} y2={368} />
      <SvgGround x={230} y={376} />
      {/* gate return */}
      <Wire x1={110} y1={224} x2={188} y2={224} />
      <rect x={110} y={212} width={24} height={44} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" transform="rotate(90 122 234)" />
      <Wire x1={110} y1={224} x2={110} y2={368} />
      <Fmt x={96} y={300} size={11} fill="#94a3b8" anchor="end">RG 1 MΩ</Fmt>
      <Fmt x={200} y={408} size={11.5} fill="#4ade80">VGS = 0 − VS = −2.0 V (self-bias, no negative supply)</Fmt>
      {/* Transfer plot */}
      <Fmt x={624} y={62} size={12.5} fill="#c084fc">TRANSFER CURVE + BIAS LINE</Fmt>
      <line x1={520} y1={380} x2={740} y2={380} stroke="#64748b" strokeWidth="2" />
      <line x1={520} y1={380} x2={520} y2={100} stroke="#64748b" strokeWidth="2" />
      <Fmt x={742} y={344} size={11} fill="#94a3b8" anchor="end">VGS (V)</Fmt>
      <Fmt x={540} y={108} size={11} fill="#94a3b8" anchor="start">ID (mA)</Fmt>
      {[-4, -2, 0].map((v) => (<g key={v}><line x1={X(v)} y1={375} x2={X(v)} y2={385} stroke="#64748b" strokeWidth="2" /><Fmt x={X(v)} y={402} size={10.5} fill="#94a3b8">{v}</Fmt></g>))}
      {[2, 4, 6, 8].map((ma) => (<g key={ma}><line x1={515} y1={Y(ma)} x2={525} y2={Y(ma)} stroke="#64748b" strokeWidth="2" /><Fmt x={498} y={Y(ma) + 4} size={10.5} fill="#94a3b8">{ma}</Fmt></g>))}
      <path d={`M ${X(-4)} ${Y(0)} C ${X(-3)} ${Y(0.9)}, ${X(-1.6)} ${Y(3.6)}, ${X(0)} ${Y(8)}`} fill="none" stroke="#c084fc" strokeWidth="2.6" />
      <line x1={X(-4)} y1={Y(4)} x2={X(0)} y2={Y(0)} stroke="#4ade80" strokeWidth="2.4" />
      <circle cx={X(-2)} cy={Y(2)} r="7" fill="#4ade80" stroke="#020617" strokeWidth="2" />
      <Fmt x={X(-2) + 14} y={Y(2) - 12} size={12} fill="#4ade80" anchor="start">Q (−2.0 V, 2.0 mA)</Fmt>
      <Fmt x={X(-3.55)} y={Y(4.6)} size={10.5} fill="#4ade80" anchor="start">bias line: VGS = −ID·RS</Fmt>
      <Fmt x={624} y={428} size={10.5} fill="#94a3b8">IDSS 8 mA · VP −4 V (ILLUSTRATIVE device)</Fmt>
      <FormulaPanel x={70} y={440} w={660} lines={[
        'ID = 8(1 − ID·1k/4)² → ID = 2.00 mA · gm = 2.00 mS · VDS = 12 − 2m·3.2k = 5.6 V',
        'Headroom: VDS 5.6 V ≥ |VP| − |VGS| = 2.0 V ✓ saturation (Calc 5)',
      ]} />
      {/* F-LIBT-002: J1 is rendered with the renderer's MOSFET symbol — the substitution is labelled here on-diagram (the spec discloses it too). */}
      <Fmt x={400} y={528} size={10.5} fill="#94a3b8" weight={500}>Simplification: J1 (JFET) drawn with the MOSFET symbol — gate-junction arrow omitted.</Fmt>
    </svg>
  );
};

// ============================================================================
// DIAGRAM 8 — GATE PROTECTION, dv/dt COUPLING & BENCH TEST
// ============================================================================
const DiagramProtection = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">GATE PROTECTION · dv/dt COUPLING · BENCH TEST</Fmt>
    {/* Bridge leg */}
    <Fmt x={170} y={62} size={13} fill="#38bdf8">HALF-BRIDGE LEG (off device)</Fmt>
    <Wire x1={90} y1={86} x2={260} y2={86} stroke="#f87171" />
    <Fmt x={266} y={78} size={11} fill="#f87171" anchor="end">+VBUS</Fmt>
    <Wire x1={196} y1={86} x2={196} y2={110} />
    <Wire x1={146} y1={128} x2={168} y2={128} />
    <MosN x={168} y={128} s={1.2} />
    <Wire x1={182} y1={113} x2={196} y2={110} />
    <Wire x1={182} y1={143} x2={196} y2={168} />
    <SvgDot x={196} y={168} />
    <Fmt x={222} y={172} size={11} fill="#93c5fd" anchor="start">SW node slews</Fmt>
    <Wire x1={196} y1={168} x2={196} y2={196} />
    <Wire x1={146} y1={214} x2={168} y2={214} />
    <MosN x={168} y={214} s={1.2} stroke="#fbbf24" />
    <Wire x1={182} y1={199} x2={196} y2={196} />
    <Wire x1={182} y1={229} x2={196} y2={252} />
    <Wire x1={120} y1={252} x2={260} y2={252} />
    <SvgGround x={196} y={260} />
    <Fmt x={88} y={200} size={11} fill="#fbbf24" anchor="start">Q_LO = OFF</Fmt>
    {/* injection arrow */}
    <path d="M 226 190 C 268 200, 268 226, 232 238" fill="none" stroke="#f87171" strokeWidth="2.4" />
    <polygon points="232,238 244,232 240,244" fill="#f87171" />
    <Fmt x={300} y={206} size={11} fill="#f87171" anchor="start">Cgd injects</Fmt>
    <Fmt x={300} y={224} size={11} fill="#f87171" anchor="start">I = Cgd·dv/dt</Fmt>
    <Fmt x={40} y={306} size={11} fill="#94a3b8" weight={500} anchor="start">Worked: 50 pF × 2 V/ns = 0.10 A → ≈1.0 V into 10 Ω</Fmt>
    <Fmt x={170} y={328} size={11} fill="#f87171">Must stay ≪ VGS(th),min = 2.0 V</Fmt>
    {/* Protection network */}
    <rect x={420} y={62} width={340} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={590} y={88} size={12.5} fill="#4ade80">GATE PROTECTION STACK</Fmt>
    <Fmt x={436} y={114} size={11.5} fill="#e2e8f0" anchor="start">• RG at the pin (damps gate-loop ringing)</Fmt>
    <Fmt x={436} y={136} size={11.5} fill="#e2e8f0" anchor="start">• 10 kΩ-class pull-down (defined OFF state)</Fmt>
    <Fmt x={436} y={158} size={11.5} fill="#e2e8f0" anchor="start">• G-S Zener/TVS clamp below ±VGS(max)</Fmt>
    <Fmt x={436} y={180} size={11.5} fill="#e2e8f0" anchor="start">• Low-Z off-drive / Miller clamp (bridges)</Fmt>
    <Fmt x={436} y={202} size={11.5} fill="#94a3b8" anchor="start" weight={500}>ESD discipline whenever a gate is touched</Fmt>
    {/* Bench test */}
    <rect x={420} y={228} width={340} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={590} y={254} size={12.5} fill="#f8fafc">BENCH RITUALS (DMM, power off)</Fmt>
    <Fmt x={436} y={280} size={11.5} fill="#e2e8f0" anchor="start">Gate → S and Gate → D: OPEN both ways</Fmt>
    <Fmt x={436} y={302} size={11.5} fill="#e2e8f0" anchor="start">Body diode: S(+) → D(−) drop (N-ch)</Fmt>
    <Fmt x={436} y={324} size={11.5} fill="#4ade80" anchor="start">Charge gate → channel conducts & HOLDS</Fmt>
    <Fmt x={436} y={346} size={11.5} fill="#f87171" anchor="start">Gate cannot hold charge = oxide punctured</Fmt>
    <Fmt x={436} y={368} size={11.5} fill="#94a3b8" anchor="start" weight={500}>Scope VGS at the PINS, short ground spring</Fmt>
    <FormulaPanel x={70} y={404} w={660} lines={[
      'ΔVGS ≈ Iinj x Zgate,off — defences shrink Z, clamp V, or slow dv/dt',
      'Half-on heater check: VDS(on) in VOLTS (not mV) = drive failure until disproven',
    ]} />
    <Fmt x={400} y={508} size={11.5} fill="#94a3b8" weight={500}>JFET bench rule: gate = terminal with a junction to BOTH others — then verify vs the exact datasheet.</Fmt>
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY mosfet diagram spec.
// Prop contract mirrors BjtSchematicsCard exactly:
// { diagram, onOpenCalculator, onOpenWorkbench }.
// ============================================================================
interface MosfetsSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function MosfetsSchematicsCard({ diagram, onOpenCalculator }: MosfetsSchematicsCardProps) {
  const spec = MOS_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-mos-01-structure-symbols-body-diode': return <DiagramStructure />;
            case 'diag-mos-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-mos-03-output-transfer-characteristics': return <DiagramCharacteristics />;
            case 'diag-mos-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-mos-05-datasheet-curves-rdson-soa': return <DiagramDatasheet />;
            case 'diag-mos-06-low-side-switch-gate-drive': return <DiagramSwitch />;
            case 'diag-mos-07-jfet-self-bias-drain-curves': return <DiagramJfet />;
            case 'diag-mos-08-gate-protection-troubleshooting-bench': return <DiagramProtection />;
            default: return <DiagramStructure />;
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
export function MosfetsInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-mos-01-structure-symbols-body-diode');
  const activeSpec: ComponentCircuitDiagramSpec = MOS_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || MOS_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — MOSFETs & JFETs (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional MOSFET/JFET diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          node voltages, current paths and the lesson's own worked numbers in the formula panel.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {MOS_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <MosfetsSchematicsCard diagram={activeSpec} />
    </div>
  );
}
