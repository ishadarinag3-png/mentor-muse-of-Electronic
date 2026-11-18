import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { DIODE_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/diodes/diodesCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as CapacitorSchematicsSVG.tsx)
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
// Standard diode symbol pointing right, centred at (cx,cy); body half-width 11.
// Cathode bar at the triangle apex with a plain centre lead stub to cx+22 — no diagonal
// flare ticks (they read as another family's decoration; F-LIBD-003, C4L-04).
const DiodeSymbol = ({ cx, cy, stroke = '#f8fafc' }: { cx: number; cy: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round">
    <polygon points={`${cx - 11},${cy - 11} ${cx - 11},${cy + 11} ${cx + 11},${cy}`} fill="#1e293b" />
    <line x1={cx + 11} y1={cy - 11} x2={cx + 11} y2={cy + 11} />
    <line x1={cx + 11} y1={cy} x2={cx + 22} y2={cy} />
  </g>
);
const Wire = ({ x1, y1, x2, y2, stroke = '#94a3b8' }: any) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />;

// ============================================================================
// DIAGRAM 1 — PN JUNCTION & DEPLETION REGION
// ============================================================================
const DiagramPnJunction = () => (
  <svg viewBox="0 0 800 500" className="w-full h-auto select-none">
    <rect width="800" height="500" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={17} fill="#f8fafc">PN JUNCTION — DEPLETION REGION & BUILT-IN POTENTIAL</Fmt>
    {/* P region */}
    <rect x={90} y={70} width={240} height={210} rx="10" fill="#7f1d1d" fillOpacity="0.35" stroke="#f87171" strokeWidth="2" />
    <Fmt x={150} y={95} size={15} fill="#fca5a5">P-TYPE (ANODE)</Fmt>
    <Fmt x={150} y={115} size={11} fill="#fca5a5" weight={500}>holes ○ majority</Fmt>
    {/* N region */}
    <rect x={470} y={70} width={240} height={210} rx="10" fill="#172554" fillOpacity="0.6" stroke="#60a5fa" strokeWidth="2" />
    <Fmt x={650} y={95} size={15} fill="#93c5fd">N-TYPE (CATHODE)</Fmt>
    <Fmt x={650} y={115} size={11} fill="#93c5fd" weight={500}>electrons ● majority</Fmt>
    {/* Depletion region */}
    <rect x={330} y={70} width={140} height={210} fill="#f59e0b" fillOpacity="0.14" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />
    <Fmt x={400} y={95} size={12} fill="#fcd34d">DEPLETION</Fmt>
    <Fmt x={400} y={112} size={11} fill="#fcd34d" weight={500}>fixed ions only</Fmt>
    {/* ions in depletion */}
    {[0, 1, 2, 3].map((r) => (
      <g key={`pi${r}`}>
        <circle cx={352} cy={140 + r * 34} r="10" fill="none" stroke="#f87171" strokeWidth="1.6" />
        <Fmt x={352} y={145 + r * 34} size={13} fill="#f87171">−</Fmt>
        <circle cx={448} cy={140 + r * 34} r="10" fill="none" stroke="#60a5fa" strokeWidth="1.6" />
        <Fmt x={448} y={145 + r * 34} size={13} fill="#60a5fa">+</Fmt>
      </g>
    ))}
    {/* majority carriers */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={`h${i}`} cx={130 + (i % 3) * 62} cy={150 + Math.floor(i / 3) * 62} r="9" fill="none" stroke="#fca5a5" strokeWidth="1.6" />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={`e${i}`} cx={528 + (i % 3) * 62} cy={150 + Math.floor(i / 3) * 62} r="5" fill="#93c5fd" />
    ))}
    {/* barrier arrow — E-field points from the positive donor ions (N side) to the negative acceptor ions (P side): N → P, i.e. arrowhead at the P end (C3L-17 / F-LIBD-001) */}
    <line x1={455} y1={262} x2={345} y2={262} stroke="#fbbf24" strokeWidth="2.4" markerEnd="url(#dioArr)" />
    <Fmt x={400} y={252} size={12} fill="#fbbf24">E-field: N → P</Fmt>
    <defs><marker id="dioArr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6 Z" fill="#fbbf24" /></marker></defs>
    {/* symbol produced */}
    <Fmt x={400} y={322} size={13} fill="#e2e8f0">THE JUNCTION BECOMES THE SYMBOL:</Fmt>
    <Wire x1={250} y1={352} x2={389} y2={352} /><DiodeSymbol cx={400} cy={352} /><Wire x1={422} y1={352} x2={550} y2={352} />
    <Fmt x={310} y={338} size={13} fill="#fca5a5">A (ANODE = P)</Fmt>
    <Fmt x={492} y={338} size={13} fill="#93c5fd">K (CATHODE = N)</Fmt>
    <Fmt x={400} y={382} size={11.5} fill="#94a3b8" weight={500}>forward current flows A → K (triangle direction)</Fmt>
    <FormulaPanel x={90} y={398} w={620} lines={[
      'Vbi(Si) ≈ 0.6–0.7 V   ·   VT = kT/q = 25.85 mV @ 300 K',
      'Forward bias: barrier ↓ → ID = IS·(e^(VD/nVT) − 1)   ·   Reverse: barrier ↑ → ID ≈ −IS',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION (drawn — schema has no photo field)
// ============================================================================
const DiagramPackages = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">PACKAGES & PIN IDENTIFICATION — BAND / STRIPE = CATHODE</Fmt>
    {/* DO-41 */}
    <Fmt x={200} y={66} size={13} fill="#38bdf8">DO-41 AXIAL — 1N4007 (1 A / 1000 V)</Fmt>
    <Wire x1={60} y1={105} x2={130} y2={105} /><Wire x1={270} y1={105} x2={340} y2={105} />
    <rect x={130} y={86} width={140} height={38} rx="16" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
    <rect x={238} y={86} width={13} height={38} fill="#f8fafc" />
    <Fmt x={200} y={146} size={11.5} fill="#e2e8f0">white/silver BAND → K</Fmt>
    <Fmt x={95} y={96} size={12} fill="#fca5a5">A</Fmt><Fmt x={308} y={96} size={12} fill="#93c5fd">K</Fmt>
    {/* DO-35 */}
    <Fmt x={600} y={66} size={13} fill="#38bdf8">DO-35 GLASS — 1N4148 (small-signal)</Fmt>
    <Wire x1={460} y1={105} x2={530} y2={105} /><Wire x1={640} y1={105} x2={710} y2={105} />
    <rect x={530} y={90} width={110} height={30} rx="14" fill="#7dd3fc" fillOpacity="0.25" stroke="#7dd3fc" strokeWidth="2" />
    <rect x={612} y={90} width={11} height={30} fill="#0f172a" stroke="#f8fafc" strokeWidth="1.2" />
    <Fmt x={585} y={146} size={11.5} fill="#e2e8f0">dark BAND → K</Fmt>
    {/* SMA */}
    <Fmt x={200} y={196} size={13} fill="#38bdf8">SMA / SOD SMD — stripe = K</Fmt>
    <rect x={120} y={212} width={150} height={44} rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    <rect x={120} y={212} width={16} height={44} fill="#f8fafc" />
    <rect x={104} y={224} width={16} height={20} fill="#64748b" /><rect x={270} y={224} width={16} height={20} fill="#64748b" />
    <Fmt x={195} y={278} size={11.5} fill="#e2e8f0">stripe end → K pad</Fmt>
    {/* LED */}
    <Fmt x={600} y={196} size={13} fill="#38bdf8">5 mm LED — WP7113ID</Fmt>
    <path d="M 555 256 L 555 226 Q 555 200 600 200 Q 645 200 645 226 L 645 256 Z" fill="#fca5a5" fillOpacity="0.3" stroke="#f87171" strokeWidth="2" />
    <line x1={548} y1={256} x2={652} y2={256} stroke="#f87171" strokeWidth="3" />
    <line x1={640} y1={256} x2={640} y2={262} stroke="#f87171" strokeWidth="3" />
    <rect x={575} y={218} width={6} height={20} fill="#fca5a5" />
    <polygon points="608,238 622,220 636,238" fill="#fca5a5" />
    <Wire x1={578} y1={256} x2={578} y2={306} stroke="#fca5a5" />
    <Wire x1={622} y1={256} x2={622} y2={288} stroke="#93c5fd" />
    <Fmt x={578} y={326} size={11.5} fill="#fca5a5">LONG lead = A (+)</Fmt>
    <Fmt x={640} y={308} size={11.5} fill="#93c5fd">SHORT + FLAT side = K</Fmt>
    <Fmt x={600} y={250} size={10} fill="#fecaca" weight={500}>big flag = K post</Fmt>
    {/* TO-220 warning */}
    <rect x={70} y={356} width={660} height={86} rx="10" fill="#450a0a" fillOpacity="0.5" stroke="#ef4444" strokeWidth="1.8" />
    <Fmt x={400} y={384} size={14} fill="#fca5a5">TO-220 / TO-247 POWER PACKAGES: NEVER GUESS THE PINS</Fmt>
    <Fmt x={400} y={406} size={12} fill="#fecaca" weight={500}>Single diode, dual common-cathode and dual common-anode variants share the same outline.</Fmt>
    <Fmt x={400} y={426} size={12} fill="#fecaca" weight={500}>Read the pin diagram for the EXACT part number on the manufacturer datasheet.</Fmt>
    <FormulaPanel x={90} y={458} w={620} lines={[
      'Bench rule: DMM diode mode — red lead on A reads ≈ Vf and (LED) glows faintly.',
      'Band/stripe/flat all mark the CATHODE — the bar of the schematic symbol.',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 3 — I–V CHARACTERISTIC CURVES
// ============================================================================
const DiagramIvCurves = () => (
  <svg viewBox="0 0 800 520" className="w-full h-auto select-none">
    <rect width="800" height="520" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">DIODE I–V CHARACTERISTIC — FORWARD KNEE, LEAKAGE, ZENER BREAKDOWN</Fmt>
    {/* axes: origin at (400,300); x: 60px per 0.25V fwd scaled separately — draw schematic axes */}
    <line x1={70} y1={300} x2={740} y2={300} stroke="#64748b" strokeWidth="2" />
    <line x1={400} y1={70} x2={400} y2={430} stroke="#64748b" strokeWidth="2" />
    <Fmt x={712} y={322} size={12} fill="#94a3b8">VD (V)</Fmt>
    <Fmt x={428} y={84} size={12} fill="#94a3b8" anchor="start">ID (mA)</Fmt>
    {/* forward gridlines/ticks */}
    {[0.45, 0.6, 0.7].map((v, i) => {
      const x = 400 + (v / 0.9) * 300;
      return (<g key={i}><line x1={x} y1={295} x2={x} y2={305} stroke="#64748b" strokeWidth="2" /><Fmt x={x} y={322} size={11} fill="#94a3b8">{v.toFixed(2)}</Fmt></g>);
    })}
    <line x1={395} y1={140} x2={405} y2={140} stroke="#64748b" strokeWidth="2" /><Fmt x={368} y={144} size={11} fill="#94a3b8">100</Fmt>
    <line x1={395} y1={220} x2={405} y2={220} stroke="#64748b" strokeWidth="2" /><Fmt x={368} y={224} size={11} fill="#94a3b8">50</Fmt>
    {/* Schottky curve (knee ~0.45) */}
    <path d="M 400 298 C 480 296, 540 290, 575 262 C 605 238, 630 190, 648 118" fill="none" stroke="#fbbf24" strokeWidth="3" />
    <Fmt x={636} y={104} size={12.5} fill="#fbbf24">SCHOTTKY ≈ 0.45 V class</Fmt>
    {/* Si curve (knee ~0.7) */}
    <path d="M 400 299 C 560 298, 615 294, 648 272 C 678 252, 700 200, 716 128" fill="none" stroke="#38bdf8" strokeWidth="3" />
    <Fmt x={706} y={114} size={12.5} fill="#38bdf8">Si PN 0.6–0.7 V</Fmt>
    {/* reverse leakage shelf */}
    <path d="M 400 306 C 320 307, 240 308, 168 309" fill="none" stroke="#94a3b8" strokeWidth="2.4" />
    <Fmt x={215} y={296} size={11.5} fill="#94a3b8">IR leakage shelf (µA class, exaggerated)</Fmt>
    {/* zener breakdown */}
    <path d="M 168 309 C 160 330, 156 380, 154 424" fill="none" stroke="#c084fc" strokeWidth="3" />
    <line x1={154} y1={300} x2={154} y2={430} stroke="#c084fc" strokeWidth="1.4" strokeDasharray="5 4" />
    <Fmt x={150} y={452} size={12} fill="#c084fc">−5.1 V</Fmt>
    <Fmt x={205} y={392} size={12.5} fill="#c084fc" anchor="start">ZENER BREAKDOWN (1N4733A)</Fmt>
    {/* Axis break on the reverse side: the reverse voltage scale is compressed relative to the forward scale — marked explicitly so positions are not read quantitatively across the break (C3L-17 / F-LIBD-002) */}
    <g stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round">
      <line x1={322} y1={292} x2={334} y2={308} />
      <line x1={336} y1={292} x2={348} y2={308} />
    </g>
    <Fmt x={335} y={322} size={10.5} fill="#94a3b8">axis break — reverse scale compressed, not to forward scale</Fmt>
    <FormulaPanel x={86} y={452} w={628} lines={[
      'Slope at bias = dynamic resistance:  rd = nVT/ID → 2.585 Ω @ 10 mA · 1.00 Ω @ 25.85 mA (300 K, n=1)',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 4 — SYMBOL GALLERY
// ============================================================================
const GalleryItem = ({ x, y, label, part, children }: any) => (
  <g>
    <rect x={x} y={y} width={218} height={118} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    {children}
    <Fmt x={x + 109} y={y + 92} size={12.5} fill="#f8fafc">{label}</Fmt>
    <Fmt x={x + 109} y={y + 110} size={10.5} fill="#94a3b8" weight={500}>{part}</Fmt>
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 480" className="w-full h-auto select-none">
    <rect width="800" height="480" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">DIODE FAMILY SYMBOL GALLERY — DECORATIONS ENCODE THE PHYSICS</Fmt>
    <GalleryItem x={52} y={52} label="RECTIFIER" part="1N4007 · 1 A / 1000 V">
      <Wire x1={82} y1={102} x2={150} y2={102} /><DiodeSymbol cx={161} cy={102} /><Wire x1={183} y1={102} x2={240} y2={102} />
    </GalleryItem>
    <GalleryItem x={291} y={52} label="SMALL-SIGNAL" part="1N4148 · fast, DO-35">
      <Wire x1={321} y1={102} x2={389} y2={102} /><DiodeSymbol cx={400} cy={102} /><Wire x1={422} y1={102} x2={479} y2={102} />
    </GalleryItem>
    <GalleryItem x={530} y={52} label="SCHOTTKY" part="1N5819 · Vf typ 0.45 / max 0.60 V @ 1 A · VRRM 40 V">
      <Wire x1={560} y1={102} x2={628} y2={102} />
      <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
        <polygon points="628,91 628,113 650,102" fill="#1e293b" />
        <line x1={650} y1={91} x2={650} y2={113} />
        <path d="M 650 91 l -8 -6 M 650 91 l 2 -8 M 650 113 l -8 6 M 650 113 l 2 8" />
      </g>
      <Wire x1={661} y1={102} x2={718} y2={102} />
      <Fmt x={639} y={76} size={10.5} fill="#fbbf24">hooked bar</Fmt>
    </GalleryItem>
    <GalleryItem x={52} y={190} label="ZENER" part="1N4733A · 5.1 V / 1 W">
      <Wire x1={82} y1={240} x2={150} y2={240} />
      <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
        <polygon points="150,229 150,251 172,240" fill="#1e293b" />
        <line x1={172} y1={229} x2={172} y2={251} />
        <path d="M 172 229 l -9 0 l 0 -6 M 172 251 l 9 0 l 0 6" />
      </g>
      <Wire x1={183} y1={240} x2={240} y2={240} />
      <Fmt x={161} y={214} size={10.5} fill="#c084fc">winged bar = breakdown</Fmt>
    </GalleryItem>
    <GalleryItem x={291} y={190} label="LED" part="WP7113ID · Vf typ 1.9 V @ 10 mA">
      <Wire x1={321} y1={240} x2={389} y2={240} /><DiodeSymbol cx={400} cy={240} /><Wire x1={422} y1={240} x2={479} y2={240} />
      <g stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round">
        <line x1={404} y1={222} x2={418} y2={206} /><path d="M 418 206 l -7 1 l 4 6" fill="none" />
        <line x1={420} y1={226} x2={434} y2={210} /><path d="M 434 210 l -7 1 l 4 6" fill="none" />
      </g>
      <Fmt x={400} y={214} size={10.5} fill="#fbbf24">arrows OUT = light emitted</Fmt>
    </GalleryItem>
    <GalleryItem x={530} y={190} label="PHOTODIODE" part="BPW34 class · current ∝ light">
      <Wire x1={560} y1={240} x2={628} y2={240} /><DiodeSymbol cx={639} cy={240} /><Wire x1={661} y1={240} x2={718} y2={240} />
      <g stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round">
        <line x1={600} y1={206} x2={614} y2={222} /><path d="M 614 222 l -7 0 l 3 -7" fill="none" />
        <line x1={618} y1={202} x2={632} y2={218} /><path d="M 632 218 l -7 0 l 3 -7" fill="none" />
      </g>
      <Fmt x={639} y={214} size={10.5} fill="#38bdf8">arrows IN = light received</Fmt>
    </GalleryItem>
    <FormulaPanel x={90} y={336} w={620} lines={[
      'Vf classes: Si PN 0.6–0.7 V range · Schottky typ 0.45 / max 0.60 V @ 1 A (1N5819, VRRM 40 V) · LED by colour (red 1.9 V typ)',
      'All symbols: current flows ANODE → CATHODE. Zener works in REVERSE breakdown by design.',
    ]} />
    <Fmt x={400} y={446} size={11.5} fill="#94a3b8" weight={500}>Also in the family: varactor (variable Cj), TVS (bidirectional clamps), SiC Schottky (650 V+ class).</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET CURVES & DERATING
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 500" className="w-full h-auto select-none">
    <rect width="800" height="500" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">READING THE DATASHEET — Vf CURVE · DERATING · LEAKAGE vs TEMPERATURE</Fmt>
    {/* Plot A: Vf vs IF */}
    <rect x={50} y={56} width={225} height={210} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={162} y={80} size={12.5} fill="#38bdf8">IF vs VF (log IF axis)</Fmt>
    <line x1={78} y1={240} x2={252} y2={240} stroke="#64748b" strokeWidth="1.8" /><line x1={78} y1={240} x2={78} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 96 236 C 140 232, 176 224, 200 200 C 220 180, 234 140, 242 104" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
    <Fmt x={150} y={258} size={10.5} fill="#94a3b8">VF (V) →</Fmt><Fmt x={66} y={110} size={10.5} fill="#94a3b8">IF</Fmt>
    <Fmt x={162} y={282} size={10.5} fill="#94a3b8" weight={500}>Read Vf at YOUR current</Fmt>
    {/* Plot B: derating */}
    <rect x={290} y={56} width={225} height={210} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={402} y={80} size={12.5} fill="#fbbf24">IF(AV) DERATING vs Ta</Fmt>
    <line x1={318} y1={240} x2={492} y2={240} stroke="#64748b" strokeWidth="1.8" /><line x1={318} y1={240} x2={318} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 318 120 L 410 120 L 486 236" fill="none" stroke="#fbbf24" strokeWidth="2.6" />
    <Fmt x={402} y={258} size={10.5} fill="#94a3b8">Ambient / lead temp (°C) →</Fmt>
    <Fmt x={402} y={282} size={10.5} fill="#94a3b8" weight={500}>Rating is conditional — derate!</Fmt>
    {/* Plot C: IR vs T */}
    <rect x={530} y={56} width={225} height={210} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={642} y={80} size={12.5} fill="#f87171">IR vs TJ (exponential)</Fmt>
    <line x1={558} y1={240} x2={732} y2={240} stroke="#64748b" strokeWidth="1.8" /><line x1={558} y1={240} x2={558} y2={94} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 566 232 C 620 228, 668 214, 696 182 C 716 158, 726 128, 730 106" fill="none" stroke="#f87171" strokeWidth="2.6" />
    <Fmt x={642} y={258} size={10.5} fill="#94a3b8">Tj (°C) →</Fmt>
    <Fmt x={642} y={282} size={10.5} fill="#94a3b8" weight={500}>Doubles ≈ every 10 °C</Fmt>
    <FormulaPanel x={70} y={306} w={660} lines={[
      'Worked leakage growth: 5 µA @ 25 °C → ×2^6 = ~320 µA @ 85 °C (rule-of-thumb estimate).',
      'Design heat from Vf(max) · leakage from IR(max) at max Tj · current from the DERATED curve.',
    ]} />
    <Fmt x={400} y={412} size={12} fill="#e2e8f0">Curves drawn as teaching shapes — exact curves come from the specific manufacturer datasheet.</Fmt>
    <Fmt x={400} y={436} size={12} fill="#e2e8f0">Zener check: 1N4733A Vz 5.1 V ±5% at Izt = 49 mA → band 4.845–5.355 V.</Fmt>
    <Fmt x={400} y={460} size={12} fill="#e2e8f0">LED check: WP7113ID Vf typ 1.9 V / max 2.3 V at IF = 10 mA.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — HALF-WAVE & BRIDGE RECTIFIERS
// ============================================================================
const DiagramRectifiers = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">RECTIFIERS — 12.0 Vrms / 50 Hz WORKED EXAMPLE (BRIDGE)</Fmt>
    {/* Half-wave mini */}
    <Fmt x={185} y={64} size={13} fill="#38bdf8">HALF-WAVE: Vdc = (Vp − Vf)/π</Fmt>
    <Wire x1={60} y1={110} x2={120} y2={110} /><DiodeSymbol cx={131} cy={110} /><Wire x1={153} y1={110} x2={240} y2={110} />
    <rect x={240} y={98} width={56} height={24} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={268} y={92} size={11} fill="#e2e8f0">R LOAD</Fmt>
    <Wire x1={296} y1={110} x2={296} y2={150} /><Wire x1={60} y1={110} x2={60} y2={150} />
    <Wire x1={60} y1={150} x2={296} y2={150} /><SvgDot x={60} y={110} />
    <path d="M 60 210 C 100 168, 130 168, 165 210 C 175 222, 185 222, 195 210 L 290 210" fill="none" stroke="#64748b" strokeWidth="1.6" strokeDasharray="4 3" />
    <path d="M 60 210 C 100 172, 130 172, 165 210 L 290 210" fill="none" stroke="#38bdf8" strokeWidth="2.4" />
    <Fmt x={185} y={238} size={11} fill="#94a3b8" weight={500}>one arch per cycle · ripple at f = 50 Hz</Fmt>
    {/* Bridge */}
    <Fmt x={590} y={64} size={13} fill="#38bdf8">BRIDGE: 4 × D · C1 2200 µF · 0.50 A</Fmt>
    <Wire x1={470} y1={92} x2={520} y2={92} />
    <Fmt x={478} y={84} size={11} fill="#fbbf24" anchor="start">AC 12 Vrms</Fmt>
    {/* bridge rectangle: corners TL = AC1, TR = + OUT, BR = AC2, BL = − OUT; one diode ON each side */}
    <DiodeSymbol cx={566} cy={92} />
    <g transform="rotate(270 612 130)"><DiodeSymbol cx={612} cy={130} /></g>
    <DiodeSymbol cx={566} cy={168} />
    <g transform="rotate(270 520 130)"><DiodeSymbol cx={520} cy={130} /></g>
    <Wire x1={520} y1={92} x2={555} y2={92} /><Wire x1={577} y1={92} x2={612} y2={92} />
    <Wire x1={612} y1={92} x2={612} y2={119} /><Wire x1={612} y1={141} x2={612} y2={168} />
    <Wire x1={520} y1={168} x2={555} y2={168} /><Wire x1={577} y1={168} x2={612} y2={168} />
    <Wire x1={520} y1={92} x2={520} y2={119} /><Wire x1={520} y1={141} x2={520} y2={168} />
    <SvgDot x={520} y={92} /><SvgDot x={612} y={92} /><SvgDot x={612} y={168} /><SvgDot x={520} y={168} />
    <Wire x1={612} y1={196} x2={612} y2={168} />
    <Fmt x={624} y={192} size={11} fill="#fbbf24" anchor="start">AC in</Fmt>
    <Fmt x={664} y={84} size={11} fill="#fca5a5">+ OUT</Fmt>
    <Wire x1={612} y1={92} x2={716} y2={92} />
    <Wire x1={520} y1={168} x2={520} y2={210} /><Wire x1={520} y1={210} x2={716} y2={210} />
    <Wire x1={660} y1={92} x2={660} y2={140} />
    <line x1={646} y1={140} x2={674} y2={140} stroke="#f8fafc" strokeWidth="2.4" /><line x1={646} y1={148} x2={674} y2={148} stroke="#f8fafc" strokeWidth="2.4" />
    <Wire x1={660} y1={148} x2={660} y2={210} />
    <Fmt x={642} y={144} size={11} fill="#e2e8f0" anchor="end">C1</Fmt>
    <Wire x1={700} y1={92} x2={700} y2={128} />
    <rect x={688} y={128} width={24} height={36} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Wire x1={700} y1={164} x2={700} y2={210} />
    <Fmt x={724} y={150} size={10.5} fill="#e2e8f0" anchor="start">LOAD</Fmt>
    <Wire x1={565} y1={210} x2={565} y2={218} />
    <SvgGround x={565} y={218} />
    <Fmt x={565} y={248} size={11} fill="#93c5fd">− OUT = 0 V</Fmt>
    {/* waveform with ripple */}
    <Fmt x={400} y={282} size={13} fill="#e2e8f0">OUTPUT WITH RESERVOIR — RIPPLE AT 2f = 100 Hz</Fmt>
    <line x1={70} y1={300} x2={730} y2={440} stroke="none" />
    <line x1={70} y1={428} x2={730} y2={428} stroke="#64748b" strokeWidth="1.8" />
    <path d="M 70 318 L 150 318 L 205 386 L 260 318 L 370 318 L 425 386 L 480 318 L 590 318 L 645 386 L 700 318" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
    <line x1={70} y1={318} x2={730} y2={318} stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="5 4" />
    <Fmt x={120} y={310} size={11.5} fill="#fbbf24" anchor="start">Vp(out) = 15.57 V</Fmt>
    <line x1={70} y1={386} x2={730} y2={386} stroke="#f87171" strokeWidth="1.4" strokeDasharray="5 4" />
    <Fmt x={120} y={404} size={11.5} fill="#f87171" anchor="start">trough = 13.30 V</Fmt>
    <Fmt x={330} y={352} size={12} fill="#38bdf8">ΔV = 2.27 Vpp</Fmt>
    <FormulaPanel x={70} y={452} w={660} lines={[
      'Vp = 12.0×√2 = 16.97 V · Vp(out) = 16.97 − 2(0.70) = 15.57 V · Vdc(no C) = 2×15.57/π = 9.91 V',
      'ΔVpp = I/(2fC) = 0.50/(100×2200 µF) = 2.27 V · Vdc(with C) ≈ 14.43 V · PIV ≈ 16.3 V',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 7 — LED BALLAST & ZENER REGULATOR
// ============================================================================
const DiagramLedZener = () => (
  <svg viewBox="0 0 800 500" className="w-full h-auto select-none">
    <rect width="800" height="500" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">TWO WORKED DESIGNS — LED BALLAST & ZENER SHUNT REGULATOR</Fmt>
    {/* LED circuit */}
    <Fmt x={195} y={66} size={13.5} fill="#38bdf8">LED: +5.0 V · Vf 1.9 V · 10 mA</Fmt>
    <Fmt x={80} y={104} size={13} fill="#fbbf24" anchor="start">+5.0 V</Fmt>
    <Wire x1={110} y1={98} x2={150} y2={98} />
    <rect x={150} y={86} width={70} height={24} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={185} y={80} size={12} fill="#e2e8f0">R = 330 Ω E24</Fmt>
    <Wire x1={220} y1={98} x2={262} y2={98} />
    <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <polygon points="262,87 262,109 284,98" fill="#7f1d1d" /><line x1={284} y1={87} x2={284} y2={109} />
    </g>
    <g stroke="#fbbf24" strokeWidth="2" strokeLinecap="round"><line x1={272} y1={84} x2={284} y2={70} /><line x1={288} y1={86} x2={300} y2={72} /></g>
    <Fmt x={273} y={126} size={11.5} fill="#fca5a5">LED1 red</Fmt>
    <Wire x1={295} y1={98} x2={340} y2={98} />
    <SvgDot x={185} y={98} />
    <Fmt x={185} y={140} size={11.5} fill="#94a3b8" weight={500}>VR = 3.1 V across R</Fmt>
    <Wire x1={340} y1={98} x2={340} y2={150} /><SvgGround x={340} y={158} />
    <Fmt x={120} y={176} size={12} fill="#38bdf8" anchor="start">IF = 3.1 V / 330 Ω = 9.39 mA</Fmt>
    <Fmt x={120} y={198} size={12} fill="#94a3b8" anchor="start">PR = 29 mW · PLED = 17.8 mW</Fmt>
    {/* Zener circuit */}
    <Fmt x={600} y={66} size={13.5} fill="#c084fc">ZENER: 12 V → 5.1 V · 1N4733A</Fmt>
    <Fmt x={440} y={104} size={13} fill="#fbbf24" anchor="start">+12 V</Fmt>
    <Wire x1={478} y1={98} x2={516} y2={98} />
    <rect x={516} y={86} width={70} height={24} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2.2" />
    <Fmt x={551} y={80} size={12} fill="#e2e8f0">RS = 230 Ω</Fmt>
    <Wire x1={586} y1={98} x2={690} y2={98} />
    <SvgDot x={640} y={98} />
    <Fmt x={700} y={92} size={12.5} fill="#4ade80" anchor="start">VOUT +5.1 V</Fmt>
    <Wire x1={640} y1={98} x2={640} y2={128} />
    <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <polygon points="629,150 651,150 640,128" fill="#1e293b" />
      <line x1={629} y1={128} x2={651} y2={128} />
      <path d="M 629 128 l 0 -6 l -7 0 M 651 128 l 0 -6 l 7 0" />
    </g>
    <Fmt x={640} y={176} size={11.5} fill="#c084fc">DZ — REVERSE breakdown</Fmt>
    <Wire x1={640} y1={182} x2={640} y2={206} /><SvgGround x={640} y={214} />
    <Wire x1={690} y1={98} x2={690} y2={150} />
    <rect x={668} y={150} width={44} height={24} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={690} y={192} size={11} fill="#e2e8f0">LOAD 20 mA</Fmt>
    <Wire x1={690} y1={174} x2={690} y2={206} /><SvgGround x={690} y={214} />
    <Fmt x={470} y={250} size={12} fill="#c084fc" anchor="start">Itot 30 mA = IL 20 mA + IZ 10 mA</Fmt>
    <FormulaPanel x={70} y={286} w={660} lines={[
      'LED: R = (5.0 − 1.9)/10 mA = 310 Ω → 330 Ω E24 (round UP) → IF = 9.39 mA, PR = 29 mW',
      'ZENER: RS = (12 − 5.1)/(20+10 mA) = 230 Ω · worst case (load off): IZ 30 mA → PZ 153 mW of 1 W',
    ]} />
    <Fmt x={400} y={424} size={12} fill="#e2e8f0">Zener symbol drawn in its working orientation: cathode (winged bar) UP toward VOUT, anode to GND.</Fmt>
    <Fmt x={400} y={448} size={12} fill="#f87171">Connected forward by mistake, it clamps at ≈ 0.7 V and RS overheats — the classic build error.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 8 — CLAMPS & FREEWHEEL PROTECTION
// ============================================================================
const DiagramClampFreewheel = () => (
  <svg viewBox="0 0 800 520" className="w-full h-auto select-none">
    <rect width="800" height="520" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">PROTECTION — FREEWHEEL DIODE & RAIL CLAMPS (WORKED VALUES)</Fmt>
    {/* Freewheel circuit */}
    <Fmt x={200} y={64} size={13.5} fill="#38bdf8">RELAY COIL 12 V · L 100 mH · 120 Ω</Fmt>
    <Fmt x={66} y={96} size={12.5} fill="#fbbf24" anchor="start">+12 V</Fmt>
    <Wire x1={104} y1={90} x2={300} y2={90} />
    <SvgDot x={150} y={90} /><SvgDot x={255} y={90} />
    {/* coil */}
    <path d="M 150 90 L 150 118 q 14 10 0 20 q -14 10 0 20 q 14 10 0 20 q -14 10 0 20 L 150 214" fill="none" stroke="#f8fafc" strokeWidth="2.4" />
    <Fmt x={120} y={160} size={11.5} fill="#e2e8f0" anchor="end">COIL</Fmt>
    {/* freewheel diode vertical at x=255: cathode up */}
    <Wire x1={255} y1={90} x2={255} y2={128} />
    <g stroke="#4ade80" strokeWidth="2.4" fill="none" strokeLinejoin="round">
      <polygon points="244,150 266,150 255,128" fill="#052e16" />
      <line x1={244} y1={128} x2={266} y2={128} />
    </g>
    <Wire x1={255} y1={150} x2={255} y2={214} />
    <Fmt x={285} y={146} size={11.5} fill="#4ade80" anchor="start">D_FW — K up to +12 V</Fmt>
    <Wire x1={150} y1={214} x2={255} y2={214} />
    <SvgDot x={200} y={214} />
    <Fmt x={200} y={236} size={11.5} fill="#94a3b8" weight={500}>switch node: clamped ≤ 12 V + Vf</Fmt>
    {/* switch */}
    <Wire x1={200} y1={214} x2={200} y2={252} />
    <rect x={178} y={252} width={44} height={26} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={200} y={269} size={11} fill="#e2e8f0">SWITCH</Fmt>
    <Wire x1={200} y1={278} x2={200} y2={300} /><SvgGround x={200} y={308} />
    <path d="M 236 128 A 60 60 0 1 0 236 176" fill="none" stroke="#4ade80" strokeWidth="2" strokeDasharray="5 4" />
    <Fmt x={330} y={160} size={11.5} fill="#4ade80" anchor="start">circulating decay: Ipk 100 mA, τ = 0.83 ms</Fmt>
    {/* Clamp circuit */}
    <Fmt x={610} y={64} size={13.5} fill="#c084fc">INPUT CLAMPS TO RAILS</Fmt>
    <Fmt x={520} y={96} size={12} fill="#fbbf24" anchor="start">+3.3 V rail</Fmt>
    <Wire x1={520} y1={110} x2={700} y2={110} />
    <Wire x1={470} y1={190} x2={520} y2={190} />
    <rect x={520} y={178} width={56} height={24} rx="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
    <Fmt x={548} y={170} size={11} fill="#e2e8f0">R SERIES</Fmt>
    <Wire x1={576} y1={190} x2={640} y2={190} />
    <SvgDot x={640} y={190} />
    <Fmt x={470} y={196} size={11.5} fill="#94a3b8" anchor="end">FAULT IN</Fmt>
    <Fmt x={700} y={196} size={11.5} fill="#4ade80" anchor="start">→ IC PIN</Fmt>
    {/* upper clamp diode: anode at node, cathode to rail */}
    <Wire x1={640} y1={190} x2={640} y2={152} />
    <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <polygon points="629,152 651,152 640,130" fill="#1e293b" /><line x1={629} y1={130} x2={651} y2={130} />
    </g>
    <Wire x1={640} y1={130} x2={640} y2={110} />
    <Fmt x={664} y={140} size={11} fill="#e2e8f0" anchor="start">D_UP</Fmt>
    {/* lower clamp diode: anode gnd, cathode node */}
    <Wire x1={640} y1={190} x2={640} y2={228} />
    <g stroke="#f8fafc" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <polygon points="629,250 651,250 640,228" fill="#1e293b" /><line x1={629} y1={228} x2={651} y2={228} />
    </g>
    <Wire x1={640} y1={250} x2={640} y2={272} /><SvgGround x={640} y={280} />
    <Fmt x={664} y={240} size={11} fill="#e2e8f0" anchor="start">D_DN</Fmt>
    <Fmt x={610} y={316} size={11.5} fill="#94a3b8" weight={500}>node held within −Vf … 3.3 V + Vf</Fmt>
    <FormulaPanel x={70} y={348} w={660} lines={[
      'Coil energy: EL = ½LI² = ½ × 100 mH × (100 mA)² = 0.50 mJ · τ = L/R = 100 mH/120 Ω = 0.83 ms',
      'Clamp current is set by R_SERIES — a clamp without it dumps unlimited fault current into the rail.',
    ]} />
    <Fmt x={400} y={470} size={12} fill="#f87171">Reversed freewheel diode = supply short through the switch at turn-on. Verify polarity before power.</Fmt>
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY diode diagram spec.
// Prop contract mirrors CapacitorSchematicsCard exactly:
// { diagram, onOpenCalculator, onOpenWorkbench }.
// ============================================================================
interface DiodesSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function DiodesSchematicsCard({ diagram, onOpenCalculator }: DiodesSchematicsCardProps) {
  const spec = DIODE_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-dio-01-pn-junction-depletion': return <DiagramPnJunction />;
            case 'diag-dio-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-dio-03-iv-characteristic-curves': return <DiagramIvCurves />;
            case 'diag-dio-04-types-symbol-gallery': return <DiagramGallery />;
            case 'diag-dio-05-datasheet-curves-derating': return <DiagramDatasheet />;
            case 'diag-dio-06-half-full-wave-rectifiers': return <DiagramRectifiers />;
            case 'diag-dio-07-led-zener-applications': return <DiagramLedZener />;
            case 'diag-dio-08-clamp-protection-freewheel': return <DiagramClampFreewheel />;
            default: return <DiagramPnJunction />;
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
export function DiodesInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-dio-01-pn-junction-depletion');
  const activeSpec: ComponentCircuitDiagramSpec = DIODE_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || DIODE_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — Diodes (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional diode diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          node voltages, current paths and the lesson's own worked numbers in the formula panel.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {DIODE_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <DiodesSchematicsCard diagram={activeSpec} />
    </div>
  );
}
