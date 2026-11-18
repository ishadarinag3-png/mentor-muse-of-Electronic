import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { BJT_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/bjt/bjtCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as DiodesSchematicsSVG.tsx)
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
// NPN symbol: base bar vertical at x, centre y; collector up-right, emitter down-right with arrow OUT.
const NpnSymbol = ({ x, y, s = 1, stroke = '#f8fafc' }: { x: number; y: number; s?: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <line x1={x} y1={y - 15 * s} x2={x} y2={y + 15 * s} strokeWidth="3" />
    <line x1={x} y1={y - 6 * s} x2={x + 17 * s} y2={y - 20 * s} />
    <line x1={x} y1={y + 6 * s} x2={x + 17 * s} y2={y + 20 * s} />
    <polygon points={`${x + 12 * s},${y + 21 * s} ${x + 20 * s},${y + 25 * s} ${x + 19 * s},${y + 14 * s}`} fill={stroke} stroke="none" />
  </g>
);
// PNP symbol: emitter up-right with arrow pointing IN toward the base bar.
const PnpSymbol = ({ x, y, s = 1, stroke = '#f8fafc' }: { x: number; y: number; s?: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <line x1={x} y1={y - 15 * s} x2={x} y2={y + 15 * s} strokeWidth="3" />
    <line x1={x} y1={y + 6 * s} x2={x + 17 * s} y2={y + 20 * s} />
    <line x1={x} y1={y - 6 * s} x2={x + 17 * s} y2={y - 20 * s} />
    <polygon points={`${x + 6 * s},${y - 12 * s} ${x + 2 * s},${y - 22 * s} ${x + 13 * s},${y - 19 * s}`} fill={stroke} stroke="none" />
  </g>
);
const ArrowR = ({ x, y, color = '#4ade80' }: { x: number; y: number; color?: string }) => (
  <g stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none">
    <line x1={x} y1={y} x2={x + 22} y2={y} />
    <path d={`M ${x + 22} ${y} l -7 -4 M ${x + 22} ${y} l -7 4`} />
  </g>
);

// ============================================================================
// DIAGRAM 1 — STRUCTURE, SYMBOLS & TERMINAL CURRENTS
// ============================================================================
const DiagramStructure = () => (
  <svg viewBox="0 0 800 540" className="w-full h-auto select-none">
    <rect width="800" height="540" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={17} fill="#f8fafc">BJT STRUCTURE, SYMBOLS & TERMINAL CURRENTS — IE = IC + IB</Fmt>
    {/* Layer stack */}
    <Fmt x={185} y={66} size={13} fill="#38bdf8">NPN LAYER STACK (not to scale)</Fmt>
    <rect x={70} y={82} width={70} height={120} fill="#7f1d1d" fillOpacity="0.45" stroke="#f87171" strokeWidth="2" />
    <rect x={140} y={82} width={26} height={120} fill="#f59e0b" fillOpacity="0.3" stroke="#f59e0b" strokeWidth="2" />
    <rect x={166} y={82} width={134} height={120} fill="#172554" fillOpacity="0.7" stroke="#60a5fa" strokeWidth="2" />
    <Fmt x={105} y={150} size={13} fill="#fca5a5">N</Fmt>
    <Fmt x={105} y={222} size={12} fill="#fca5a5">EMITTER</Fmt>
    <Fmt x={105} y={240} size={10.5} fill="#94a3b8" weight={500}>heavily doped</Fmt>
    <Fmt x={153} y={150} size={12} fill="#fcd34d">P</Fmt>
    <Fmt x={153} y={222} size={12} fill="#fcd34d">BASE</Fmt>
    <Fmt x={153} y={258} size={10.5} fill="#94a3b8" weight={500}>VERY thin</Fmt>
    <Fmt x={233} y={150} size={13} fill="#93c5fd">N</Fmt>
    <Fmt x={233} y={222} size={12} fill="#93c5fd">COLLECTOR</Fmt>
    <Fmt x={233} y={240} size={10.5} fill="#94a3b8" weight={500}>wide · sets VCEO</Fmt>
    {/* NPN symbol with currents */}
    <Fmt x={560} y={66} size={13} fill="#38bdf8">NPN SYMBOL — WORKED CURRENT SPLIT</Fmt>
    <Wire x1={452} y1={142} x2={516} y2={142} />
    <NpnSymbol x={516} y={142} s={1.5} />
    <Wire x1={541} y1={112} x2={592} y2={84} /><Wire x1={541} y1={172} x2={600} y2={208} />
    <Fmt x={472} y={130} size={12} fill="#fcd34d">B</Fmt>
    <Fmt x={622} y={70} size={12} fill="#93c5fd">C</Fmt>
    <Fmt x={622} y={224} size={12} fill="#fca5a5">E → arrow OUT</Fmt>
    <ArrowR x={470} y={120} color="#fcd34d" />
    <Fmt x={430} y={124} size={11.5} fill="#fcd34d" anchor="end">IB 20 µA</Fmt>
    <Fmt x={640} y={96} size={11.5} fill="#93c5fd" anchor="start">IC 3.00 mA (in)</Fmt>
    <Fmt x={640} y={196} size={11.5} fill="#fca5a5" anchor="start">IE 3.02 mA (out)</Fmt>
    <Fmt x={560} y={262} size={12} fill="#e2e8f0">beta = 150 → alpha = 150/151 = 0.9934</Fmt>
    {/* PNP symbol */}
    <Fmt x={185} y={300} size={13} fill="#c084fc">PNP SYMBOL — POLARITIES MIRRORED</Fmt>
    <Wire x1={90} y1={356} x2={150} y2={356} />
    <PnpSymbol x={150} y={356} s={1.5} />
    <Wire x1={175} y1={326} x2={232} y2={292} /><Wire x1={175} y1={386} x2={232} y2={420} />
    <Fmt x={262} y={330} size={12} fill="#fca5a5" anchor="start">E → arrow IN</Fmt>
    <Fmt x={252} y={434} size={12} fill="#93c5fd" anchor="start">C · VE &gt; VB &gt; VC in the active region (currents reverse vs NPN)</Fmt>
    {/* Regions strip */}
    <rect x={420} y={300} width={330} height={118} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={585} y={326} size={12.5} fill="#f8fafc">THREE REGIONS</Fmt>
    <Fmt x={436} y={352} size={11.5} fill="#94a3b8" anchor="start">CUTOFF: VBE &lt; ~0.5 V → IC ≈ 0 (switch OPEN)</Fmt>
    <Fmt x={436} y={376} size={11.5} fill="#4ade80" anchor="start">ACTIVE: BE fwd, BC rev → IC = beta × IB (AMPLIFY)</Fmt>
    <Fmt x={436} y={400} size={11.5} fill="#fbbf24" anchor="start">SATURATION: both fwd, VCE ≈ 0.2 V (switch CLOSED)</Fmt>
    <FormulaPanel x={70} y={452} w={660} lines={[
      'Ebers-Moll: IC ≈ IS·e^(VBE/VT) · VT = 25.85 mV @ 300 K · IC = 0.831 mA',
      'At VBE 0.65 V / IS 1e-14 A · VBE ≈ 0.7 V APPROXIMATE · beta = RANGE (200–450)',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION (THE TO-92 TRAP)
// ============================================================================
const To92Body = ({ x, y, pins, title, color }: any) => (
  <g>
    <Fmt x={x + 75} y={y - 14} size={13} fill={color}>{title}</Fmt>
    <path d={`M ${x} ${y + 78} L ${x} ${y + 26} Q ${x} ${y} ${x + 75} ${y} Q ${x + 150} ${y} ${x + 150} ${y + 26} L ${x + 150} ${y + 78} Z`} fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <line x1={x} y1={y + 78} x2={x + 150} y2={y + 78} stroke="#94a3b8" strokeWidth="2.5" />
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <line x1={x + 30 + i * 45} y1={y + 78} x2={x + 30 + i * 45} y2={y + 128} stroke="#cbd5e1" strokeWidth="5" />
        <Fmt x={x + 30 + i * 45} y={y + 152} size={14} fill={i === 1 ? '#fcd34d' : pins[i] === 'C' ? '#93c5fd' : '#fca5a5'}>{pins[i]}</Fmt>
        <Fmt x={x + 30 + i * 45} y={y + 60} size={10.5} fill="#64748b">{i + 1}</Fmt>
      </g>
    ))}
    <Fmt x={x + 75} y={y + 174} size={10.5} fill="#94a3b8" weight={500}>FLAT FACE toward you · legs down</Fmt>
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 800 600" className="w-full h-auto select-none">
    <rect width="800" height="600" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">PACKAGES & PIN IDENTIFICATION — THE TO-92 TRAP</Fmt>
    <To92Body x={70} y={70} pins={['C', 'B', 'E']} title="BC547 — C · B · E" color="#93c5fd" />
    <To92Body x={330} y={70} pins={['E', 'B', 'C']} title="2N3904 / 2N2222 — E · B · C" color="#fca5a5" />
    <rect x={556} y={86} width={196} height={120} rx="10" fill="#450a0a" fillOpacity="0.55" stroke="#ef4444" strokeWidth="1.8" />
    <Fmt x={654} y={116} size={13.5} fill="#fca5a5">⚠ C and E SWAPPED!</Fmt>
    <Fmt x={654} y={140} size={11} fill="#fecaca" weight={500}>Base is centre on both.</Fmt>
    <Fmt x={654} y={160} size={11} fill="#fecaca" weight={500}>Swapping the parts installs</Fmt>
    <Fmt x={654} y={178} size={11} fill="#fecaca" weight={500}>the transistor REVERSED:</Fmt>
    <Fmt x={654} y={196} size={11} fill="#fecaca" weight={500}>beta ~1–10 · VEBO risk</Fmt>
    {/* TO-220 */}
    <Fmt x={185} y={292} size={13} fill="#38bdf8">TO-220 POWER — FRONT VIEW (TIP31 CLASS)</Fmt>
    <rect x={110} y={308} width={150} height={26} rx="4" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
    <circle cx={185} cy={321} r={8} fill="#020617" stroke="#94a3b8" strokeWidth="2" />
    <rect x={118} y={334} width={134} height={74} fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <Fmt x={185} y={376} size={11.5} fill="#fbbf24">TAB = COLLECTOR (live!)</Fmt>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <line x1={140 + i * 45} y1={408} x2={140 + i * 45} y2={452} stroke="#cbd5e1" strokeWidth="5" />
        <Fmt x={140 + i * 45} y={476} size={14} fill={i === 0 ? '#fcd34d' : i === 1 ? '#93c5fd' : '#fca5a5'}>{['B', 'C', 'E'][i]}</Fmt>
      </g>
    ))}
    <Fmt x={185} y={498} size={10.5} fill="#94a3b8" weight={500}>B-C-E class arrangement — VERIFY the exact part</Fmt>
    {/* SOT-23 */}
    <Fmt x={600} y={292} size={13} fill="#38bdf8">SOT-23 SMD — TOP VIEW</Fmt>
    <rect x={510} y={318} width={180} height={90} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <rect x={496} y={336} width={14} height={18} fill="#64748b" /><rect x={496} y={368} width={14} height={18} fill="#64748b" />
    <rect x={690} y={352} width={14} height={18} fill="#64748b" />
    <Fmt x={470} y={348} size={12} fill="#fcd34d">1 = B</Fmt>
    <Fmt x={470} y={380} size={12} fill="#fca5a5">2 = E</Fmt>
    <Fmt x={730} y={364} size={12} fill="#93c5fd">3 = C</Fmt>
    <Fmt x={600} y={436} size={11} fill="#e2e8f0">MMBT3904-class common arrangement</Fmt>
    <Fmt x={600} y={458} size={11} fill="#f87171">Marking code identifies the part — several</Fmt>
    <Fmt x={600} y={478} size={11} fill="#f87171">pin orders exist. VERIFY, never assume.</Fmt>
    <Fmt x={600} y={498} size={10.5} fill="#94a3b8" weight={500}>Schema has no photo field — identification is taught drawn.</Fmt>
    <FormulaPanel x={70} y={516} w={660} lines={[
      'Bench rule: DMM diode mode finds the base (two ~0.6 V junctions)',
      'Tester beta separates C from E: correct = tens–hundreds · swapped = ~1–10',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — OUTPUT CHARACTERISTICS & LOAD LINE
// plot: x: VCE 0..13 V -> px 90..730 (49.23 px/V); y: IC 0..4 mA -> py 430..90 (85 px/mA)
// ============================================================================
const DiagramCharacteristics = () => {
  const X = (v: number) => 90 + v * 49.23;
  const Y = (ma: number) => 430 - ma * 85;
  const curves = [0.85, 1.7, 2.55, 3.4];
  return (
    <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
      <rect width="800" height="560" fill="#020617" rx="14" />
      <Fmt x={400} y={32} size={16.5} fill="#f8fafc">OUTPUT CHARACTERISTICS & DC LOAD LINE — WORKED 12 V EXAMPLE</Fmt>
      {/* saturation knee shading */}
      <rect x={X(0)} y={90} width={X(0.3) - X(0)} height={340} fill="#f59e0b" fillOpacity="0.13" />
      <Fmt x={X(0.15)} y={452} size={10.5} fill="#fbbf24">SAT</Fmt>
      {/* axes */}
      <line x1={90} y1={430} x2={740} y2={430} stroke="#64748b" strokeWidth="2" />
      <line x1={90} y1={430} x2={90} y2={70} stroke="#64748b" strokeWidth="2" />
      <Fmt x={716} y={452} size={12} fill="#94a3b8">VCE (V)</Fmt>
      <Fmt x={118} y={82} size={12} fill="#94a3b8" anchor="start">IC (mA)</Fmt>
      {[0, 3, 6, 9, 12].map((v) => (
        <g key={v}><line x1={X(v)} y1={425} x2={X(v)} y2={435} stroke="#64748b" strokeWidth="2" /><Fmt x={X(v)} y={452} size={11} fill="#94a3b8">{v}</Fmt></g>
      ))}
      {[1, 2, 3, 4].map((ma) => (
        <g key={ma}><line x1={85} y1={Y(ma)} x2={95} y2={Y(ma)} stroke="#64748b" strokeWidth="2" /><Fmt x={66} y={Y(ma) + 4} size={11} fill="#94a3b8">{ma}</Fmt></g>
      ))}
      {/* characteristic family with slight Early slope */}
      {curves.map((ma, i) => (
        <path key={i} d={`M ${X(0.05)} ${Y(ma * 0.25)} C ${X(0.3)} ${Y(ma * 0.92)}, ${X(0.8)} ${Y(ma * 0.99)}, ${X(2)} ${Y(ma)} L ${X(12.6)} ${Y(ma * 1.07)}`} fill="none" stroke="#38bdf8" strokeWidth="2.2" strokeOpacity={0.55 + i * 0.15} />
      ))}
      <Fmt x={X(11.2)} y={Y(3.75)} size={11} fill="#38bdf8">IB steps ↑</Fmt>
      <Fmt x={X(10.8)} y={Y(3.3)} size={10.5} fill="#94a3b8" weight={500}>slight upward tilt = Early effect (ro)</Fmt>
      {/* load line: (12 V, 0) to (0.2 V, 3.6875 mA) */}
      <line x1={X(12)} y1={Y(0)} x2={X(0.2)} y2={Y(3.6875)} stroke="#f87171" strokeWidth="3" />
      <circle cx={X(12)} cy={Y(0)} r="5" fill="#f87171" />
      <circle cx={X(0.2)} cy={Y(3.6875)} r="5" fill="#f87171" />
      <Fmt x={X(12)} y={Y(0) - 14} size={11.5} fill="#f87171">CUTOFF corner (12 V, 0 mA)</Fmt>
      <Fmt x={X(0.35)} y={Y(3.6875) - 14} size={11.5} fill="#f87171" anchor="start">SAT corner (0.2 V, 3.69 mA)</Fmt>
      {/* Q point (5.6 V, 2.0 mA) */}
      <circle cx={X(5.6)} cy={Y(2.0)} r="7" fill="#4ade80" stroke="#020617" strokeWidth="2" />
      <Fmt x={X(6.15)} y={Y(2.0) - 18} size={13} fill="#4ade80" anchor="start">Q (5.6 V, 2.0 mA)</Fmt>
      <line x1={X(5.6)} y1={Y(2.0)} x2={X(5.6)} y2={430} stroke="#4ade80" strokeWidth="1.4" strokeDasharray="5 4" />
      <line x1={90} y1={Y(2.0)} x2={X(5.6)} y2={Y(2.0)} stroke="#4ade80" strokeWidth="1.4" strokeDasharray="5 4" />
      {/* swing markers */}
      <line x1={X(0.2)} y1={Y(2.0)} x2={X(5.6)} y2={Y(2.0)} stroke="#fbbf24" strokeWidth="0" />
      <Fmt x={X(3.4)} y={Y(2.2)} size={11.5} fill="#fbbf24">swing to SAT: 5.4 V pk ← LIMITS</Fmt>
      <Fmt x={X(8.8)} y={Y(0.55)} size={11.5} fill="#94a3b8">swing to CUTOFF: 6.4 V pk</Fmt>
      <FormulaPanel x={70} y={470} w={660} lines={[
        'Load line: IC = (VCC − VCE)/(RC + RE) · IC(sat) = (12 − 0.2)/3.2 kΩ = 3.69 mA',
        'Max swing = min(5.6 − 0.2, 2.0 mA × 3.2 kΩ) = min(5.4, 6.4) = 5.4 V pk (Calc 5)',
      ]} />
    </svg>
  );
};

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY
// ============================================================================
const GalleryItem = ({ x, y, w, label, part, children }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    {children}
    <Fmt x={x + w / 2} y={y + 122} size={12.5} fill="#f8fafc">{label}</Fmt>
    <Fmt x={x + w / 2} y={y + 140} size={10.5} fill="#94a3b8" weight={500}>{part}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 540" className="w-full h-auto select-none">
    <rect width="800" height="540" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">BJT VARIANT GALLERY — PICK BY THE JOB, NOT BY HABIT</Fmt>
    <GalleryItem x={46} y={52} w={222} label="SMALL-SIGNAL" part="BC547 · 100 mA · VCEO 45 V">
      <Wire x1={76} y1={118} x2={128} y2={118} /><NpnSymbol x={128} y={118} s={1.3} /><Wire x1={150} y1={92} x2={196} y2={66} /><Wire x1={150} y1={144} x2={196} y2={170} />
    </GalleryItem>
    <GalleryItem x={289} y={52} w={222} label="POWER (TO-220)" part="TIP31 class · SOA + heatsink">
      <rect x={359} y={66} width={82} height={14} rx="3" fill="#475569" stroke="#94a3b8" strokeWidth="1.6" />
      <rect x={363} y={80} width={74} height={40} fill="#1e293b" stroke="#94a3b8" strokeWidth="1.6" />
      {[0, 1, 2].map((i) => (<line key={i} x1={378 + i * 22} y1={120} x2={378 + i * 22} y2={140} stroke="#cbd5e1" strokeWidth="4" />))}
      <Fmt x={400} y={102} size={10.5} fill="#fbbf24">TAB = C</Fmt>
      <Fmt x={400} y={160} size={10.5} fill="#94a3b8" weight={500}>beta in 10s at full current</Fmt>
    </GalleryItem>
    <GalleryItem x={532} y={52} w={222} label="DARLINGTON" part="beta_D 5150 · VBE 1.4 V">
      <Wire x1={560} y1={118} x2={600} y2={118} />
      <NpnSymbol x={600} y={118} s={1.1} />
      <Wire x1={619} y1={96} x2={648} y2={80} /><Wire x1={619} y1={140} x2={660} y2={140} />
      <Wire x1={660} y1={140} x2={660} y2={128} />
      <NpnSymbol x={660} y={106} s={1.1} />
      <Wire x1={679} y1={84} x2={716} y2={66} /><Wire x1={679} y1={128} x2={716} y2={146} />
      <Wire x1={648} y1={80} x2={679} y2={84} />
      <Fmt x={643} y={160} size={10.5} fill="#94a3b8" weight={500}>Q1 emitter → Q2 base</Fmt>
    </GalleryItem>
    <GalleryItem x={46} y={222} w={345} label="COMPLEMENTARY PAIR — PUSH-PULL" part="BC547 (NPN) + BC557 (PNP) · mirrors">
      <Wire x1={120} y1={268} x2={196} y2={268} />
      <NpnSymbol x={196} y={268} s={1.1} />
      <Wire x1={215} y1={246} x2={262} y2={232} /><Fmt x={282} y={228} size={11} fill="#93c5fd" anchor="start">+rail</Fmt>
      <Wire x1={215} y1={290} x2={300} y2={290} />
      <Wire x1={120} y1={330} x2={196} y2={330} />
      <PnpSymbol x={196} y={330} s={1.1} />
      <Wire x1={215} y1={352} x2={262} y2={366} /><Fmt x={282} y={390} size={11} fill="#93c5fd" anchor="start">−rail</Fmt>
      <Wire x1={215} y1={308} x2={300} y2={308} />
      <line x1={300} y1={290} x2={300} y2={308} stroke="#94a3b8" strokeWidth="2.2" />
      <SvgDot x={300} y={299} />
      <Fmt x={322} y={303} size={11.5} fill="#4ade80" anchor="start">OUT = joined emitters</Fmt>
    </GalleryItem>
    <GalleryItem x={412} y={222} w={342} label="RF / HIGH-fT SMALL-SIGNAL" part="fT 100s of MHz typ class (GP) · GHz class (RF parts)">
      <Wire x1={470} y1={299} x2={540} y2={299} /><NpnSymbol x={540} y={299} s={1.3} /><Wire x1={562} y1={273} x2={620} y2={246} /><Wire x1={562} y1={325} x2={620} y2={352} />
      <Fmt x={660} y={262} size={11} fill="#38bdf8" anchor="start">small geometry</Fmt>
      <Fmt x={660} y={282} size={11} fill="#38bdf8" anchor="start">low Ccb · mA class</Fmt>
      <Fmt x={660} y={322} size={11} fill="#94a3b8" anchor="start">beta(f) ≈ fT / f</Fmt>
    </GalleryItem>
    <FormulaPanel x={70} y={404} w={660} lines={[
      'Darlington: beta_D = 101 × 51 − 1 = 5150 → 97 µA switches 500 mA',
      'Darlington price: VBE ≈ 1.4 V class · P(on) ≈ 0.45 W at 500 mA',
      'Power rule: SOA graph + heatsink decide — IC(max) alone never selects.',
    ]} />
    <Fmt x={400} y={524} size={11.5} fill="#94a3b8" weight={500}>Also: medium-power drivers (BD139 class, TO-126) and pre-biased “digital” BJTs.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET CURVES: hFE vs IC, DERATING, beta(f)
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 520" className="w-full h-auto select-none">
    <rect width="800" height="520" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">READING THE DATASHEET — hFE BAND · DERATING · GAIN ROLL-OFF</Fmt>
    {/* Plot A: hFE vs IC */}
    <rect x={50} y={56} width={225} height={215} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={162} y={80} size={12.5} fill="#38bdf8">hFE vs IC (log IC)</Fmt>
    <rect x={78} y={118} width={170} height={62} fill="#38bdf8" fillOpacity="0.13" />
    <line x1={78} y1={242} x2={252} y2={242} stroke="#64748b" strokeWidth="1.8" /><line x1={78} y1={242} x2={78} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 84 226 C 120 160, 150 128, 182 124 C 214 128, 236 168, 246 224" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
    <Fmt x={163} y={112} size={10.5} fill="#93c5fd">BC547B band 200–450</Fmt>
    <Fmt x={163} y={258} size={10.5} fill="#94a3b8">IC (mA, log) →</Fmt>
    <Fmt x={163} y={288} size={10.5} fill="#94a3b8" weight={500}>Guarantee lives AT the test point</Fmt>
    {/* Plot B: derating */}
    <rect x={290} y={56} width={225} height={215} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={402} y={80} size={12.5} fill="#fbbf24">Pd DERATING vs Ta</Fmt>
    <line x1={318} y1={242} x2={492} y2={242} stroke="#64748b" strokeWidth="1.8" /><line x1={318} y1={242} x2={318} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 318 118 L 402 118 L 486 238" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
    <Fmt x={430} y={96} size={10.5} fill="#fbbf24">500 mW class (BC547)</Fmt>
    <Fmt x={402} y={258} size={10.5} fill="#94a3b8">Ambient temp (°C) →</Fmt>
    <Fmt x={402} y={288} size={10.5} fill="#94a3b8" weight={500}>Headline Pd is conditional</Fmt>
    {/* Plot C: beta(f) */}
    <rect x={530} y={56} width={225} height={215} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={642} y={80} size={12.5} fill="#f87171">beta(f) ≈ fT / f</Fmt>
    <line x1={558} y1={242} x2={732} y2={242} stroke="#64748b" strokeWidth="1.8" /><line x1={558} y1={242} x2={558} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 566 120 L 640 168 L 726 226" fill="none" stroke="#f87171" strokeWidth="2.6" />
    <circle cx={664} cy={182} r={5} fill="#f87171" />
    <Fmt x={664} y={168} size={10.5} fill="#fca5a5">10 MHz → beta ≈ 30</Fmt>
    <Fmt x={642} y={258} size={10.5} fill="#94a3b8">f (log) → · fT ≈ 300 MHz typ class</Fmt>
    <Fmt x={642} y={288} size={10.5} fill="#94a3b8" weight={500}>fT is TYPICAL — an estimate</Fmt>
    <FormulaPanel x={70} y={318} w={660} lines={[
      'IB for IC = 2 mA: 2/200 = 10.0 µA … 2/450 = 4.44 µA — design at hFE(min)',
      'VCE(sat) ≈ 0.2 V class ONLY at its stated test conditions · VEBO ≈ 6 V class',
    ]} />
    <Fmt x={400} y={428} size={12} fill="#e2e8f0">Curves drawn as teaching shapes — exact curves come from the specific manufacturer datasheet.</Fmt>
    <Fmt x={400} y={452} size={12} fill="#e2e8f0">Anchors: BC547 VCEO 45 V · IC(max) 100 mA · groups A 110–220 / B 200–450 / C 420–800.</Fmt>
    <Fmt x={400} y={476} size={12} fill="#e2e8f0">Heat chain: Pd → × RθJA (your mounting) → Tj vs Tj(max) with ≥ 25 °C margin (Calculator 4).</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — VOLTAGE-DIVIDER BIAS STAGE (WORKED VALUES)
// ============================================================================
const DiagramDividerBias = () => (
  <svg viewBox="0 0 800 540" className="w-full h-auto select-none">
    <rect width="800" height="540" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">VOLTAGE-DIVIDER BIAS — THE BETA-TOLERANT Q-POINT (WORKED)</Fmt>
    {/* rails */}
    <Wire x1={110} y1={84} x2={690} y2={84} stroke="#f87171" />
    <Fmt x={110} y={70} size={13} fill="#f87171" anchor="start">+VCC = +10 V</Fmt>
    <Wire x1={110} y1={420} x2={690} y2={420} stroke="#64748b" />
    <SvgGround x={400} y={428} />
    <Fmt x={690} y={442} size={11} fill="#94a3b8" anchor="end">0 V</Fmt>
    {/* divider: R1 top, R2 bottom at x=210 */}
    <Wire x1={210} y1={84} x2={210} y2={130} />
    <rect x={196} y={130} width={28} height={64} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={168} y={166} size={12.5} fill="#e2e8f0" anchor="end">R1 30 kΩ</Fmt>
    <Wire x1={210} y1={194} x2={210} y2={238} />
    <SvgDot x={210} y={238} />
    <rect x={196} y={238} width={28} height={64} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={168} y={274} size={12.5} fill="#e2e8f0" anchor="end">R2 10 kΩ</Fmt>
    <Wire x1={210} y1={302} x2={210} y2={420} />
    <Fmt x={238} y={266} size={12.5} fill="#fcd34d" anchor="start">VB = 2.50 V</Fmt>
    <Fmt x={238} y={286} size={10.5} fill="#94a3b8" anchor="start" weight={500}>VTH 2.5 V · RTH 7.5 kΩ</Fmt>
    {/* base wire to Q1 */}
    <Wire x1={210} y1={238} x2={420} y2={238} />
    <ArrowR x={330} y={226} color="#fcd34d" />
    <Fmt x={322} y={220} size={11} fill="#fcd34d" anchor="end">IB 16.59 µA</Fmt>
    {/* Q1 at (420,238) */}
    <NpnSymbol x={420} y={238} s={1.6} />
    <Fmt x={450} y={190} size={12.5} fill="#e2e8f0" anchor="start">Q1 BC547B</Fmt>
    {/* collector: horizontal wire to x=520, then up via vertical RC to the rail */}
    <Wire x1={447} y1={206} x2={520} y2={206} />
    <rect x={506} y={118} width={28} height={64} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Wire x1={520} y1={182} x2={520} y2={206} />
    <Wire x1={520} y1={118} x2={520} y2={84} />
    <SvgDot x={520} y={206} />
    <Fmt x={548} y={154} size={12.5} fill="#e2e8f0" anchor="start">RC 2.2 kΩ</Fmt>
    <Fmt x={548} y={216} size={12.5} fill="#93c5fd" anchor="start">VC = 6.350 V</Fmt>
    <Fmt x={548} y={236} size={10.5} fill="#94a3b8" anchor="start" weight={500}>IC 1.659 mA ↓ through RC</Fmt>
    {/* emitter: down via RE */}
    <Wire x1={447} y1={270} x2={520} y2={326} />
    <Wire x1={520} y1={326} x2={520} y2={420} />
    <rect x={506} y={336} width={28} height={56} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Wire x1={520} y1={326} x2={520} y2={336} />
    <Wire x1={520} y1={392} x2={520} y2={420} />
    <SvgDot x={520} y={326} />
    <Fmt x={548} y={368} size={12.5} fill="#e2e8f0" anchor="start">RE 1.0 kΩ</Fmt>
    <Fmt x={548} y={322} size={12.5} fill="#fca5a5" anchor="start">VE = 1.676 V</Fmt>
    <Fmt x={300} y={330} size={12} fill="#4ade80">VCE = VC − VE = 4.675 V → ACTIVE ✓</Fmt>
    <Fmt x={300} y={354} size={11.5} fill="#94a3b8" weight={500}>Idiv 0.250 mA · stiffness = Idiv / IB = 15.1 (≥ 10 ✓)</Fmt>
    <FormulaPanel x={70} y={452} w={660} lines={[
      'IB = (2.5 − 0.7)/(7.5 kΩ + 101 × 1 kΩ) = 16.59 µA · IC = 1.659 mA',
      'IC(sat) = (10 − 0.2)/3.2 kΩ = 3.06 mA · re-run at hFE 200 & 450 (Calc 1)',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 7 — SWITCH DRIVER & CE AMPLIFIER (WORKED VALUES)
// ============================================================================
const DiagramSwitchAmp = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">TWO FLAGSHIPS — SWITCH DRIVER & CE AMPLIFIER (WORKED)</Fmt>
    {/* LEFT: switch */}
    <Fmt x={195} y={62} size={13} fill="#38bdf8">SWITCH: 12 V COIL · FORCED beta 10</Fmt>
    <Fmt x={56} y={92} size={12} fill="#f87171" anchor="start">+12 V</Fmt>
    <Wire x1={100} y1={86} x2={300} y2={86} />
    <SvgDot x={150} y={86} /><SvgDot x={248} y={86} />
    {/* coil vertical x=150 */}
    <path d="M 150 86 L 150 112 q 14 10 0 20 q -14 10 0 20 q 14 10 0 20 q -14 10 0 20 L 150 214" fill="none" stroke="#f8fafc" strokeWidth="2.4" />
    <Fmt x={118} y={160} size={11.5} fill="#e2e8f0" anchor="end">COIL 100 mA</Fmt>
    {/* freewheel diode vertical x=248, cathode up */}
    <Wire x1={248} y1={86} x2={248} y2={122} />
    <g stroke="#4ade80" strokeWidth="2.4" fill="none" strokeLinejoin="round">
      <polygon points="237,144 259,144 248,122" fill="#052e16" />
      <line x1={237} y1={144} x2={259} y2={144} />
    </g>
    <Wire x1={248} y1={144} x2={248} y2={214} />
    <Fmt x={272} y={140} size={11} fill="#4ade80" anchor="start">D_FW — K to +12 V</Fmt>
    <Wire x1={150} y1={214} x2={248} y2={214} />
    <SvgDot x={199} y={214} />
    <Fmt x={52} y={382} size={11} fill="#94a3b8" anchor="start" weight={500}>Collector node: ON ≈ 0.2 V · OFF spike clamped ≈ 12.7 V by D_FW</Fmt>
    {/* Q switch: base left, collector up, emitter down — draw at (199, 262) rotated layout manually */}
    <Wire x1={199} y1={214} x2={199} y2={240} />
    <NpnSymbol x={199} y={262} s={1.2} />
    <Wire x1={216} y1={240} x2={199} y2={240} />
    <Wire x1={216} y1={284} x2={216} y2={330} />
    <Wire x1={199} y1={330} x2={216} y2={330} />
    <SvgGround x={207} y={338} />
    {/* base drive from left */}
    <Fmt x={52} y={250} size={11.5} fill="#fbbf24" anchor="start">5 V LOGIC</Fmt>
    <Wire x1={104} y1={262} x2={130} y2={262} />
    <rect x={130} y={250} width={52} height={24} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={156} y={240} size={11.5} fill="#e2e8f0">RB 430 Ω</Fmt>
    <Wire x1={182} y1={262} x2={199} y2={262} />
    <Fmt x={120} y={292} size={11.5} fill="#fcd34d" anchor="start">IB = 10 mA (driver must source it!)</Fmt>
    <Fmt x={120} y={314} size={11.5} fill="#94a3b8" anchor="start">PQ(on) = 0.2×0.1 + 0.7×0.01 = 27 mW</Fmt>
    {/* RIGHT: CE amplifier */}
    <Fmt x={605} y={62} size={13} fill="#c084fc">CE AMPLIFIER: IC 1 mA · RC 4.7 kΩ</Fmt>
    <Wire x1={470} y1={100} x2={740} y2={100} stroke="#f87171" />
    <Fmt x={470} y={88} size={11.5} fill="#f87171" anchor="start">+VCC</Fmt>
    <Wire x1={620} y1={100} x2={620} y2={118} />
    <rect x={606} y={118} width={28} height={56} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={648} y={150} size={12} fill="#e2e8f0" anchor="start">RC 4.7 kΩ</Fmt>
    <Wire x1={620} y1={174} x2={620} y2={196} />
    <SvgDot x={620} y={196} />
    <Fmt x={648} y={200} size={11.5} fill="#4ade80" anchor="start">VOUT (inverted)</Fmt>
    <Wire x1={620} y1={196} x2={596} y2={218} />
    <NpnSymbol x={578} y={240} s={1.3} />
    <Wire x1={596} y1={218} x2={596} y2={224} />
    <Wire x1={470} y1={240} x2={578} y2={240} />
    <Fmt x={470} y={228} size={11.5} fill="#fcd34d" anchor="start">VIN → base</Fmt>
    <Wire x1={597} y1={264} x2={620} y2={292} />
    <Wire x1={620} y1={292} x2={620} y2={308} />
    <rect x={606} y={308} width={28} height={48} rx={4} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={648} y={336} size={12} fill="#e2e8f0" anchor="start">RE (part bypassed)</Fmt>
    <Wire x1={620} y1={356} x2={620} y2={384} />
    <SvgGround x={620} y={392} />
    <Fmt x={470} y={296} size={11.5} fill="#c084fc" anchor="start">gm = 38.68 mS</Fmt>
    <Fmt x={470} y={318} size={11.5} fill="#c084fc" anchor="start">rπ = 5.17 kΩ</Fmt>
    <Fmt x={470} y={340} size={11.5} fill="#c084fc" anchor="start">re = 25.85 Ω (at 1 mA)</Fmt>
    <FormulaPanel x={70} y={436} w={660} lines={[
      'SWITCH: IB = 100 mA/10 = 10 mA · RB = (5.0 − 0.7)/10 mA = 430 Ω · overdrive 10×',
      'AMP: Av = −gm·RC = −181.8 bypassed · −37.3 with 100 Ω unbypassed',
    ]} />
    <Fmt x={400} y={540} size={11.5} fill="#f87171">No freewheel diode = 0.50 mJ (100 mH, 100 mA) avalanches Q every switch-off until it shorts.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 8 — DARLINGTON, PUSH-PULL & BENCH TEST
// ============================================================================
const DiagramDarlingtonTest = () => (
  <svg viewBox="0 0 800 540" className="w-full h-auto select-none">
    <rect width="800" height="540" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">DARLINGTON · PUSH-PULL · BENCH TEST CONNECTIONS</Fmt>
    {/* Darlington */}
    <Fmt x={170} y={62} size={13} fill="#38bdf8">DARLINGTON PAIR</Fmt>
    <Wire x1={56} y1={130} x2={104} y2={130} />
    <Fmt x={56} y={102} size={11} fill="#fcd34d" anchor="start">IN (≈1.4 V)</Fmt>
    <NpnSymbol x={104} y={130} s={1.2} />
    <Wire x1={121} y1={108} x2={180} y2={84} />
    <Wire x1={121} y1={152} x2={168} y2={152} />
    <Wire x1={168} y1={152} x2={168} y2={140} />
    <NpnSymbol x={168} y={118} s={1.2} />
    <Wire x1={185} y1={96} x2={240} y2={84} />
    <Wire x1={180} y1={84} x2={240} y2={84} />
    <Wire x1={185} y1={140} x2={240} y2={168} />
    <Fmt x={262} y={88} size={11} fill="#93c5fd" anchor="start">C (common)</Fmt>
    <Fmt x={262} y={172} size={11} fill="#fca5a5" anchor="start">E out</Fmt>
    <Fmt x={170} y={212} size={11} fill="#94a3b8" weight={500}>beta_D ≈ beta1 × beta2 · DMM input reads ~2 drops</Fmt>
    {/* Push-pull */}
    <Fmt x={430} y={62} size={13} fill="#c084fc">PUSH-PULL FOLLOWER</Fmt>
    <Wire x1={352} y1={96} x2={470} y2={96} stroke="#f87171" />
    <Fmt x={352} y={84} size={11} fill="#f87171" anchor="start">+rail</Fmt>
    <Wire x1={430} y1={96} x2={412} y2={118} />
    <NpnSymbol x={394} y={140} s={1.1} />
    <Wire x1={352} y1={140} x2={394} y2={140} />
    <Wire x1={411} y1={162} x2={452} y2={186} />
    <Wire x1={430} y1={212} x2={412} y2={234} />
    <PnpSymbol x={394} y={256} s={1.1} />
    <Wire x1={352} y1={256} x2={394} y2={256} />
    <Wire x1={411} y1={278} x2={430} y2={300} />
    <Wire x1={352} y1={300} x2={470} y2={300} stroke="#64748b" />
    <Fmt x={352} y={322} size={11} fill="#94a3b8" anchor="start">−rail</Fmt>
    <Wire x1={452} y1={186} x2={452} y2={210} />
    <SvgDot x={441} y={199} />
    <Fmt x={478} y={203} size={11.5} fill="#4ade80" anchor="start">OUT</Fmt>
    <Fmt x={420} y={348} size={11} fill="#94a3b8" weight={500}>Class B notch ≈ 2×VBE · AB bias closes it</Fmt>
    {/* Bench test */}
    <Fmt x={660} y={62} size={13} fill="#4ade80">BENCH TEST</Fmt>
    <rect x={566} y={80} width={188} height={150} rx={10} fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={660} y={104} size={11.5} fill="#f8fafc">DMM DIODE MODE (NPN)</Fmt>
    <Fmt x={582} y={130} size={11.5} fill="#e2e8f0" anchor="start">Red on B, black on E: ≈ 0.6 V</Fmt>
    <Fmt x={582} y={152} size={11.5} fill="#e2e8f0" anchor="start">Red on B, black on C: ≈ 0.6 V</Fmt>
    <Fmt x={582} y={174} size={11.5} fill="#e2e8f0" anchor="start">C–E either way: OL (healthy)</Fmt>
    <Fmt x={582} y={196} size={11.5} fill="#fbbf24" anchor="start">~0 V both ways = SHORTED</Fmt>
    <Fmt x={582} y={218} size={11.5} fill="#fbbf24" anchor="start">OL both junctions = OPEN</Fmt>
    <rect x={566} y={244} width={188} height={104} rx={10} fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={660} y={268} size={11.5} fill="#f8fafc">TESTER beta CHECK</Fmt>
    <Fmt x={582} y={294} size={11.5} fill="#4ade80" anchor="start">Correct C/E: beta 10s–100s</Fmt>
    <Fmt x={582} y={316} size={11.5} fill="#f87171" anchor="start">Swapped C/E: beta ≈ 1–10</Fmt>
    <Fmt x={582} y={338} size={10.5} fill="#94a3b8" anchor="start" weight={500}>Re-test reversed first!</Fmt>
    <FormulaPanel x={70} y={392} w={660} lines={[
      'Identification: base = common terminal of two ~0.6 V junctions',
      'VEBO warning: never “test” BE breakdown on a part you will use',
    ]} />
    <Fmt x={400} y={500} size={11.5} fill="#94a3b8" weight={500}>Darlington and push-pull drawn simplified; full worked circuits live in Lessons 4 and 8 and Projects 3 and 6.</Fmt>
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY bjt diagram spec.
// Prop contract mirrors DiodesSchematicsCard exactly:
// { diagram, onOpenCalculator, onOpenWorkbench }.
// ============================================================================
interface BjtSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function BjtSchematicsCard({ diagram, onOpenCalculator }: BjtSchematicsCardProps) {
  const spec = BJT_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-bjt-01-structure-symbols-current': return <DiagramStructure />;
            case 'diag-bjt-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-bjt-03-output-characteristics-load-line': return <DiagramCharacteristics />;
            case 'diag-bjt-04-types-variants-gallery': return <DiagramGallery />;
            case 'diag-bjt-05-datasheet-curves-hfe-derating': return <DiagramDatasheet />;
            case 'diag-bjt-06-voltage-divider-bias': return <DiagramDividerBias />;
            case 'diag-bjt-07-switch-driver-ce-amplifier': return <DiagramSwitchAmp />;
            case 'diag-bjt-08-darlington-complementary-bench-test': return <DiagramDarlingtonTest />;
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
export function BjtInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-bjt-01-structure-symbols-current');
  const activeSpec: ComponentCircuitDiagramSpec = BJT_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || BJT_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — BJT Transistors (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional BJT diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          node voltages, current paths and the lesson's own worked numbers in the formula panel.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {BJT_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <BjtSchematicsCard diagram={activeSpec} />
    </div>
  );
}
