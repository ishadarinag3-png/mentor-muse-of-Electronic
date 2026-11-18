import React, { useState } from 'react';
import type { ComponentCircuitDiagramSpec } from '../../lib/componentLibrary/types';
import { OP_CIRCUIT_DIAGRAMS } from '../../lib/componentLibrary/chapters/opamps/opampsCatalogueAndSpecs';

// ============================================================================
// HOUSE HELPERS (same pattern as MosfetsSchematicsSVG.tsx)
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
// Op-amp symbol: body triangle with apex right at (x+34, y); inputs at (x-34, y-13)=IN- and (x-34, y+13)=IN+; supply stubs up (+V) and down (-V).
const OpAmp = ({ x, y, s = 1, stroke = '#f8fafc' }: { x: number; y: number; s?: number; stroke?: string }) => (
  <g stroke={stroke} strokeWidth="2.2" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <polygon points={`${x - 30 * s},${y - 27 * s} ${x - 30 * s},${y + 27 * s} ${x + 34 * s},${y}`} fill="#1e293b" />
    <line x1={x - 44 * s} y1={y - 13 * s} x2={x - 30 * s} y2={y - 13 * s} />
    <line x1={x - 44 * s} y1={y + 13 * s} x2={x - 30 * s} y2={y + 13 * s} />
    <line x1={x + 34 * s} y1={y} x2={x + 48 * s} y2={y} />
    <line x1={x - 6 * s} y1={y - 18 * s} x2={x - 6 * s} y2={y - 34 * s} />
    <line x1={x - 6 * s} y1={y + 18 * s} x2={x - 6 * s} y2={y + 34 * s} />
    <text x={x - 24 * s} y={y - 16 * s} fontSize={13 * s} fill={stroke} stroke="none" fontWeight="800">−</text>
    <text x={x - 25 * s} y={y + 24 * s} fontSize={12 * s} fill={stroke} stroke="none" fontWeight="800">+</text>
  </g>
);
const ResH = ({ x, y, w = 52 }: { x: number; y: number; w?: number }) => (
  <rect x={x} y={y - 9} width={w} height={18} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
);
const ResV = ({ x, y, h = 52 }: { x: number; y: number; h?: number }) => (
  <rect x={x - 9} y={y} width={18} height={h} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
);

// ============================================================================
// DIAGRAM 1 — FUNDAMENTALS: SYMBOL, TRANSFER, GOLDEN RULES
// ============================================================================
const DiagramFundamentals = () => (
  <svg viewBox="0 0 800 560" className="w-full h-auto select-none">
    <rect width="800" height="560" fill="#020617" rx="14" />
    <Fmt x={400} y={34} size={16.5} fill="#f8fafc">OP-AMP FUNDAMENTALS — SYMBOL, TRANSFER & THE GOLDEN RULES</Fmt>
    <Fmt x={190} y={66} size={13} fill="#38bdf8">SYMBOL — SUPPLIES ALWAYS DRAWN</Fmt>
    <OpAmp x={200} y={180} s={1.7} />
    <Wire x1={96} y1={158} x2={126} y2={158} /><Wire x1={96} y1={202} x2={126} y2={202} />
    <Fmt x={88} y={162} size={12} fill="#fca5a5" anchor="end">IN−</Fmt>
    <Fmt x={88} y={206} size={12} fill="#4ade80" anchor="end">IN+</Fmt>
    <Wire x1={182} y1={122} x2={182} y2={96} stroke="#f87171" /><Fmt x={182} y={88} size={12} fill="#f87171">+V (+12 V)</Fmt>
    <Wire x1={182} y1={238} x2={182} y2={264} stroke="#60a5fa" /><Fmt x={182} y={284} size={12} fill="#60a5fa">−V (−12 V)</Fmt>
    <Wire x1={258} y1={180} x2={330} y2={180} /><Fmt x={344} y={184} size={12} fill="#fcd34d" anchor="start">OUT</Fmt>
    <Fmt x={200} y={322} size={11} fill="#94a3b8" weight={500}>Vout = AOL × (V+ − V−) · AOL ≈ 10^5–10^6 at DC</Fmt>
    {/* Transfer plot: x Vdiff -20..20 uV schematic (not to scale), y Vout -12..12 */}
    <Fmt x={590} y={66} size={13} fill="#c084fc">OPEN-LOOP TRANSFER (not to scale)</Fmt>
    <line x1={450} y1={300} x2={740} y2={300} stroke="#64748b" strokeWidth="2" />
    <line x1={595} y1={320} x2={595} y2={86} stroke="#64748b" strokeWidth="2" />
    <Fmt x={736} y={322} size={10.5} fill="#94a3b8" anchor="end">V+ − V−</Fmt>
    <Fmt x={610} y={100} size={10.5} fill="#94a3b8" anchor="start">Vout (V)</Fmt>
    <line x1={450} y1={118} x2={740} y2={118} stroke="#f87171" strokeWidth="1.4" strokeDasharray="5 4" />
    <line x1={450} y1={282} x2={740} y2={282} stroke="#60a5fa" strokeWidth="1.4" strokeDasharray="5 4" />
    <Fmt x={452} y={110} size={10.5} fill="#f87171" anchor="start">+swing ≈ +10.5 V</Fmt>
    <Fmt x={452} y={298} size={10.5} fill="#60a5fa" anchor="start">−swing ≈ −11.5 V</Fmt>
    <path d="M 452 282 L 582 282 L 608 118 L 738 118" fill="none" stroke="#c084fc" strokeWidth="2.6" />
    <Fmt x={648} y={206} size={10.5} fill="#c084fc" anchor="start">linear sliver:</Fmt>
    <Fmt x={648} y={224} size={10.5} fill="#c084fc" anchor="start">µV wide only</Fmt>
    <Fmt x={595} y={342} size={10.5} fill="#94a3b8">open loop = comparator behaviour</Fmt>
    {/* Golden rules strip */}
    <rect x={60} y={368} width={680} height={88} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={400} y={392} size={12.5} fill="#f8fafc">THE GOLDEN RULES — PROMISES OF NEGATIVE FEEDBACK</Fmt>
    <Fmt x={76} y={418} size={11.5} fill="#4ade80" anchor="start">RULE 1 (virtual short): V− ≈ V+ — at Vout 5 V, AOL 10^5: error = 50 µV</Fmt>
    <Fmt x={76} y={440} size={11.5} fill="#4ade80" anchor="start">RULE 2: inputs draw ≈ 0 (nA bipolar / pA JFET class) — feedback takes all the current</Fmt>
    <FormulaPanel x={70} y={470} w={660} lines={[
      'Rules VOID when: output clipped · beyond GBW · slew-limited · input outside CM window',
    ]} />
    <Fmt x={400} y={540} size={11.5} fill="#94a3b8" weight={500}>Positive feedback breaks Rule 1 on purpose — that is the Schmitt trigger (Diagram 7).</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 2 — PACKAGES & PIN IDENTIFICATION (DIP-8 dual / DIP-8 single / DIP-14 quad)
// ============================================================================
const DipBody = ({ x, y, w, h, notch = true }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
    {notch && <path d={`M ${x + w / 2 - 16} ${y} A 16 12 0 0 0 ${x + w / 2 + 16} ${y}`} fill="#020617" stroke="#94a3b8" strokeWidth="1.6" />}
    <circle cx={x + 18} cy={y + 18} r="4" fill="#94a3b8" />
  </g>
);
const DiagramPackages = () => (
  <svg viewBox="0 0 960 660" className="w-full h-auto select-none">
    <rect width="960" height="660" fill="#020617" rx="14" />
    <Fmt x={480} y={32} size={16} fill="#f8fafc">PACKAGES & PIN IDENTIFICATION — TWO DIP-8 MAPS + THE QUAD</Fmt>
    {/* DUAL DIP-8: body x 120..330, y 78..318; left pins y 108,168,228,288 (1..4); right pins y 288(5),228(6),168(7),108(8) */}
    <Fmt x={225} y={62} size={13} fill="#38bdf8">DUAL DIP-8 — LM358 / TL072</Fmt>
    <DipBody x={120} y={78} w={210} h={240} />
    {[
      { n: 1, lab: 'OUT1', y: 108, c: '#fcd34d' }, { n: 2, lab: 'IN1−', y: 168, c: '#fca5a5' },
      { n: 3, lab: 'IN1+', y: 228, c: '#4ade80' }, { n: 4, lab: 'V− / GND', y: 288, c: '#60a5fa' },
    ].map((p) => (
      <g key={p.n}>
        <line x1={88} y1={p.y} x2={120} y2={p.y} stroke="#cbd5e1" strokeWidth="4" />
        <Fmt x={80} y={p.y + 4} size={12} fill={p.c} anchor="end">{p.n} {p.lab}</Fmt>
      </g>
    ))}
    {[
      { n: 8, lab: 'V+', y: 108, c: '#f87171' }, { n: 7, lab: 'OUT2', y: 168, c: '#fcd34d' },
      { n: 6, lab: 'IN2−', y: 228, c: '#fca5a5' }, { n: 5, lab: 'IN2+', y: 288, c: '#4ade80' },
    ].map((p) => (
      <g key={p.n}>
        <line x1={330} y1={p.y} x2={362} y2={p.y} stroke="#cbd5e1" strokeWidth="4" />
        <Fmt x={370} y={p.y + 4} size={12} fill={p.c} anchor="start">{p.n} {p.lab}</Fmt>
      </g>
    ))}
    <Fmt x={225} y={342} size={10.5} fill="#fbbf24" weight={500}>⚠ pins 5/6 mirror amp 1: 5 = +, 6 = −</Fmt>
    {/* SINGLE DIP-8: body x 620..830 */}
    <Fmt x={725} y={62} size={13} fill="#c084fc">SINGLE DIP-8 — LM741</Fmt>
    <DipBody x={620} y={78} w={210} h={240} />
    {[
      { n: 1, lab: 'OFFSET NULL', y: 108, c: '#94a3b8' }, { n: 2, lab: 'IN−', y: 168, c: '#fca5a5' },
      { n: 3, lab: 'IN+', y: 228, c: '#4ade80' }, { n: 4, lab: 'V−', y: 288, c: '#60a5fa' },
    ].map((p) => (
      <g key={p.n}>
        <line x1={588} y1={p.y} x2={620} y2={p.y} stroke="#cbd5e1" strokeWidth="4" />
        <Fmt x={580} y={p.y + 4} size={11} fill={p.c} anchor="end">{p.n} {p.lab}</Fmt>
      </g>
    ))}
    {[
      { n: 8, lab: 'NC', y: 108, c: '#94a3b8' }, { n: 7, lab: 'V+', y: 168, c: '#f87171' },
      { n: 6, lab: 'OUT', y: 228, c: '#fcd34d' }, { n: 5, lab: 'OFFSET NULL', y: 288, c: '#94a3b8' },
    ].map((p) => (
      <g key={p.n}>
        <line x1={830} y1={p.y} x2={856} y2={p.y} stroke="#cbd5e1" strokeWidth="4" />
        <Fmt x={862} y={p.y + 4} size={10.5} fill={p.c} anchor="start">{p.n} {p.lab}</Fmt>
      </g>
    ))}
    <Fmt x={725} y={342} size={10.5} fill="#fbbf24" weight={500}>V+ on pin 7 (dual: pin 8) · OUT on pin 6</Fmt>
    {/* QUAD concept strip */}
    <rect x={70} y={366} width={820} height={104} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={480} y={392} size={12.5} fill="#f8fafc">QUAD DIP-14 CONCEPT (LM324 class) — 4 AMPLIFIERS, ONE SUPPLY PAIR</Fmt>
    <Fmt x={480} y={420} size={11.5} fill="#e2e8f0">V+ = pin 4 · V−/GND = pin 11 · outputs on pins 1, 7, 8, 14 · each amp keeps the dual's local pattern</Fmt>
    <Fmt x={480} y={444} size={11.5} fill="#fbbf24">CONCEPT, not universal law: quad maps are standard within families — the exact datasheet governs.</Fmt>
    <FormulaPanel x={70} y={486} w={820} lines={[
      'Ritual: notch/dot = pin-1 end · count anti-clockwise · say the map aloud before power',
      'Spare amps: tie as followers at a valid CM voltage — never leave them floating',
    ]} />
    <Fmt x={480} y={578} size={11.5} fill="#94a3b8" weight={500}>Pin identification is taught by these drawings — the lesson schema has no photo field.</Fmt>
    <Fmt x={480} y={602} size={11.5} fill="#f87171">Dual ≠ single: confusing the two DIP-8 maps puts supply voltage on signal pins.</Fmt>
    <Fmt x={480} y={636} size={11} fill="#64748b" weight={500}>SOIC/SOT-23 versions keep the same relative pin functions for standard parts — verify per part.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 3 — CLOSED-LOOP MODEL: BOTH TOPOLOGIES + IMPEDANCE
// ============================================================================
const DiagramModel = () => (
  <svg viewBox="0 0 800 600" className="w-full h-auto select-none">
    <rect width="800" height="600" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">CLOSED-LOOP MODEL — TWO TOPOLOGIES, ONE NOISE GAIN</Fmt>
    {/* INVERTING (left): opamp centre (250,190); node at x=150 */}
    <Fmt x={205} y={66} size={13} fill="#38bdf8">INVERTING — VIRTUAL EARTH</Fmt>
    <Wire x1={52} y1={177} x2={78} y2={177} /><ResH x={78} y={177} /><Wire x1={130} y1={177} x2={150} y2={177} />
    <Fmt x={104} y={160} size={11} fill="#e2e8f0">Rin</Fmt>
    <Fmt x={40} y={181} size={11.5} fill="#4ade80" anchor="end">Vin</Fmt>
    <SvgDot x={150} y={177} />
    <Wire x1={150} y1={177} x2={172} y2={177} />
    <Wire x1={150} y1={177} x2={150} y2={110} /><ResH x={150} y={110} w={140} /><Wire x1={290} y1={110} x2={290} y2={190} />
    <Fmt x={220} y={98} size={11} fill="#e2e8f0">Rf — carries ALL of Iin</Fmt>
    <OpAmp x={250} y={190} s={1.05} />
    <Wire x1={290} y1={190} x2={330} y2={190} /><SvgDot x={290} y={190} />
    <Fmt x={344} y={194} size={11.5} fill="#fcd34d" anchor="start">Vout</Fmt>
    <Wire x1={205} y1={203} x2={150} y2={203} /><Wire x1={150} y1={203} x2={150} y2={252} /><SvgGround x={150} y={260} />
    <Fmt x={104} y={140} size={10.5} fill="#fbbf24" anchor="start">Iin = Vin/Rin</Fmt>
    <Fmt x={205} y={292} size={11} fill="#4ade80">V− ≈ 0 V · Zin = Rin · Av = −Rf/Rin</Fmt>
    <Wire x1={244} y1={146} x2={244} y2={128} stroke="#f87171" /><Fmt x={254} y={134} size={10} fill="#f87171" anchor="start">+V</Fmt>
    <Wire x1={244} y1={234} x2={244} y2={252} stroke="#60a5fa" /><Fmt x={244} y={268} size={10} fill="#60a5fa">−V</Fmt>
    {/* NON-INVERTING (right): opamp centre (640,190) */}
    <Fmt x={600} y={66} size={13} fill="#c084fc">NON-INVERTING — DIVIDER SETS GAIN</Fmt>
    <Wire x1={470} y1={203} x2={552} y2={203} />
    <Fmt x={462} y={207} size={11.5} fill="#4ade80" anchor="end">Vin → IN+</Fmt>
    <OpAmp x={640} y={190} s={1.05} />
    <Wire x1={686} y1={190} x2={736} y2={190} />
    <Fmt x={742} y={194} size={11.5} fill="#fcd34d" anchor="start">Vout</Fmt>
    <SvgDot x={700} y={190} />
    <Wire x1={562} y1={177} x2={596} y2={177} />
    <Wire x1={562} y1={177} x2={562} y2={110} /><ResH x={562} y={110} w={138} /><Wire x1={700} y1={110} x2={700} y2={190} />
    <Fmt x={631} y={98} size={11} fill="#e2e8f0">Rf</Fmt>
    <Wire x1={562} y1={177} x2={562} y2={238} /><ResV x={562} y={238} h={44} /><Wire x1={562} y1={282} x2={562} y2={300} /><SvgGround x={562} y={308} />
    <Fmt x={586} y={264} size={11} fill="#e2e8f0" anchor="start">R1</Fmt>
    <Fmt x={600} y={292} size={11} fill="#4ade80">V− = Vin · Av = 1 + Rf/R1 · Zin ≈ huge</Fmt>
    <Wire x1={634} y1={146} x2={634} y2={128} stroke="#f87171" /><Fmt x={644} y={134} size={10} fill="#f87171" anchor="start">+V</Fmt>
    <Wire x1={634} y1={234} x2={634} y2={252} stroke="#60a5fa" /><Fmt x={644} y={268} size={10} fill="#60a5fa" anchor="start">−V</Fmt>
    {/* Impedance panel */}
    <rect x={60} y={330} width={680} height={96} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={400} y={354} size={12.5} fill="#f8fafc">IMPEDANCE TRANSFORMATION (loop-gain factor 1 + AOL·β, β = 1/NG)</Fmt>
    <Fmt x={76} y={380} size={11.5} fill="#e2e8f0" anchor="start">Zout: 75 Ω (ILLUSTRATIVE open-loop) ÷ 10^4 → ≈ 7.5 mΩ at DC, NG = 10 — fades as AOL falls</Fmt>
    <Fmt x={76} y={404} size={11.5} fill="#e2e8f0" anchor="start">Zin (non-inv): device Zin × loop gain → GΩ class at DC; board leakage is the real ceiling</Fmt>
    <FormulaPanel x={70} y={442} w={660} lines={[
      'NG = 1 + Rf/Rg prices EVERYTHING: BW = GBW/NG · offset = Vos × NG · stability',
      'Exact gain: Aideal / (1 + Aideal/AOL(f)) — 1% flatness needs AOL(f) ≥ 100 × ACL',
    ]} />
    <Fmt x={400} y={556} size={11.5} fill="#94a3b8" weight={500}>Follower = Rf 0, R1 removed: signal gain 1, noise gain 1, full GBW bandwidth.</Fmt>
    <Fmt x={400} y={580} size={11.5} fill="#94a3b8" weight={500}>Supplies drawn on the inverting stage; the non-inverting stage shares the same ± rails.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 4 — VARIANT GALLERY + COMPARATOR DISTINCTION PANEL
// ============================================================================
const FamBox = ({ x, y, w, label, lines, color }: any) => (
  <g>
    <rect x={x} y={y} width={w} height={118} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <OpAmp x={x + 44} y={y + 52} s={0.62} stroke={color} />
    <Fmt x={x + w / 2 + 18} y={y + 30} size={11.5} fill={color}>{label}</Fmt>
    {lines.map((ln: string, i: number) => (
      <Fmt key={i} x={x + w / 2 + 18} y={y + 54 + i * 20} size={10.5} fill="#e2e8f0" weight={500}>{ln}</Fmt>
    ))}
  </g>
);
const DiagramGallery = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">VARIANT GALLERY — AND THE COMPARATOR DISTINCTION</Fmt>
    <FamBox x={36} y={48} w={230} label="GP BIPOLAR" color="#38bdf8" lines={['LM358 · nA bias', 'GBW ~1 MHz class']} />
    <FamBox x={285} y={48} w={230} label="JFET INPUT" color="#4ade80" lines={['TL072 · pA bias', 'SR ~13 V/µs class']} />
    <FamBox x={534} y={48} w={230} label="PRECISION / ZERO-DRIFT" color="#fcd34d" lines={['Vos µV class', 'drift ≈ 0 class']} />
    <FamBox x={36} y={182} w={230} label="HISTORIC SINGLE" color="#94a3b8" lines={['LM741 · ± rails', 'SR ~0.5 V/µs class']} />
    <FamBox x={285} y={182} w={230} label="RRIO CMOS" color="#c084fc" lines={['pA–fA bias', 'low-V single supply']} />
    <FamBox x={534} y={182} w={230} label="HIGH-SPEED" color="#f87171" lines={['GBW 10s–100s MHz', 'layout discipline!']} />
    {/* Comparator distinction panel */}
    <rect x={36} y={322} width={728} height={196} rx="10" fill="#450a0a" fillOpacity="0.45" stroke="#ef4444" strokeWidth="1.8" />
    <Fmt x={400} y={348} size={14} fill="#fca5a5">⚠ COMPARATOR ≠ OP-AMP — LM393 OPEN-COLLECTOR PANEL</Fmt>
    {/* LM393 output stage drawn: box, transistor, pull-up */}
    <rect x={70} y={396} width={150} height={84} rx="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.8" />
    <Fmt x={145} y={420} size={11.5} fill="#f8fafc">LM393 OUT</Fmt>
    <Fmt x={145} y={440} size={10} fill="#94a3b8" weight={500}>collector = pin</Fmt>
    <Fmt x={145} y={458} size={10} fill="#94a3b8" weight={500}>emitter = GND</Fmt>
    <Wire x1={220} y1={430} x2={330} y2={430} />
    <SvgDot x={330} y={430} />
    <Fmt x={352} y={434} size={12} fill="#fcd34d" anchor="start">OUT</Fmt>
    <Wire x1={330} y1={430} x2={330} y2={428} /><ResV x={330} y={382} h={46} />
    <Wire x1={330} y1={382} x2={330} y2={376} />
    <Wire x1={290} y1={376} x2={420} y2={376} stroke="#f87171" />
    <Fmt x={282} y={380} size={11.5} fill="#f87171" anchor="end">+5 V LOGIC rail</Fmt>
    <Fmt x={352} y={398} size={10.5} fill="#e2e8f0" anchor="start">R_PU 4.7 kΩ</Fmt>
    <Wire x1={145} y1={480} x2={145} y2={492} /><SvgGround x={145} y={498} />
    <Fmt x={470} y={388} size={11} fill="#fecaca" anchor="start">Output can only PULL DOWN or FLOAT.</Fmt>
    <Fmt x={470} y={410} size={11} fill="#fecaca" anchor="start">No pull-up → NO high level. Ever.</Fmt>
    <Fmt x={470} y={432} size={11} fill="#e2e8f0" anchor="start">Sink ≈ 1.0 mA @ 4.7 kΩ / 5 V (worked)</Fmt>
    <Fmt x={470} y={454} size={11} fill="#e2e8f0" anchor="start">Pull-up rail = the HIGH level (translation!)</Fmt>
    <Fmt x={470} y={476} size={10.5} fill="#94a3b8" anchor="start" weight={500}>Delay-specified · uncompensated · never an amp</Fmt>
    <FormulaPanel x={70} y={534} w={660} lines={[
      'Family = contract: input technology (bias/Vos) · output stage (swing) · speed (GBW + SR)',
    ]} />
    <Fmt x={400} y={606} size={11} fill="#94a3b8" weight={500}>Full LM393 working circuit with waveform: Diagram 8.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 5 — DATASHEET CURVES: GBW ROLLOFF, SLEW TRIANGLE, WINDOWS
// ============================================================================
const DiagramDatasheet = () => (
  <svg viewBox="0 0 800 580" className="w-full h-auto select-none">
    <rect width="800" height="580" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">DATASHEET CURVES — GBW · SLEW · THE WINDOWS</Fmt>
    {/* Plot A: AOL rolloff. x log f schematic 90..380, y gain dB 300..90 */}
    <Fmt x={235} y={62} size={12.5} fill="#38bdf8">A · AOL(f) ROLLS OFF — GBW</Fmt>
    <line x1={90} y1={300} x2={390} y2={300} stroke="#64748b" strokeWidth="2" />
    <line x1={90} y1={300} x2={90} y2={84} stroke="#64748b" strokeWidth="2" />
    <Fmt x={386} y={322} size={10.5} fill="#94a3b8" anchor="end">f (log) →</Fmt>
    <Fmt x={104} y={98} size={10.5} fill="#94a3b8" anchor="start">AOL (dB)</Fmt>
    <path d="M 96 110 L 240 110 L 384 272" fill="none" stroke="#38bdf8" strokeWidth="2.6" />
    <Fmt x={208} y={100} size={10.5} fill="#38bdf8">100–120 dB DC</Fmt>
    <Fmt x={290} y={256} size={10.5} fill="#38bdf8">−20 dB/dec</Fmt>
    <line x1={96} y1={196} x2={384} y2={196} stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="5 4" />
    <Fmt x={100} y={188} size={10.5} fill="#fbbf24" anchor="start">closed-loop gain line → BW where it meets AOL</Fmt>
    <Fmt x={235} y={336} size={10.5} fill="#94a3b8">BW = GBW / NG (Calc 2)</Fmt>
    {/* Plot B: slew triangle */}
    <Fmt x={590} y={62} size={12.5} fill="#f87171">B · SLEW: SINE SHEARS TO TRIANGLE</Fmt>
    <line x1={450} y1={196} x2={748} y2={196} stroke="#64748b" strokeWidth="2" />
    <path d="M 456 196 C 500 110, 540 110, 584 196 C 628 282, 668 282, 712 196" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
    <path d="M 456 196 L 540 118 L 628 274 L 712 196" fill="none" stroke="#f87171" strokeWidth="2.6" />
    <Fmt x={600} y={322} size={10.5} fill="#f87171">at 10 Vpk: LM358-class wall ≈ 8 kHz</Fmt>
    <Fmt x={600} y={338} size={10.5} fill="#4ade80">TL072-class wall ≈ 207 kHz</Fmt>
    <Fmt x={600} y={100} size={10.5} fill="#94a3b8">Vout (V) vs t — dashed = wanted sine</Fmt>
    {/* Windows strip */}
    <rect x={40} y={366} width={728} height={118} rx="8" fill="#0f172a" stroke="#334155" />
    <Fmt x={64} y={390} size={12} fill="#c084fc" anchor="start">C · THE WINDOWS INSIDE ±12 V RAILS (LM358-class, schematic)</Fmt>
    <line x1={90} y1={440} x2={720} y2={440} stroke="#64748b" strokeWidth="2.4" />
    <Fmt x={90} y={402} size={10.5} fill="#60a5fa">−12 V</Fmt><Fmt x={720} y={424} size={10.5} fill="#f87171" anchor="end">+12 V</Fmt>
    <rect x={90} y={432} width={472} height={16} fill="#4ade80" fillOpacity="0.5" />
    <Fmt x={250} y={466} size={10.5} fill="#4ade80">INPUT CM range: from −rail to ≈ +10.5 V</Fmt>
    <rect x={96} y={408} width={466} height={10} fill="#fbbf24" fillOpacity="0.65" />
    <Fmt x={712} y={466} size={10.5} fill="#fbbf24" anchor="end">OUTPUT swing band (low ≈ −rail)</Fmt>
    <FormulaPanel x={70} y={500} w={660} lines={[
      'Error terms: Vos × NG + Ios × Rf + ΔVcm/CMRR + ΔVrail/PSRR — budget ALL of them',
    ]} />
    <Fmt x={400} y={566} size={11} fill="#94a3b8" weight={500}>Curves are teaching shapes with anchor class figures — exact curves come from the specific datasheet.</Fmt>
  </svg>
);

// ============================================================================
// DIAGRAM 6 — FLAGSHIP AMPLIFIERS + SATURATION AUDIT
// ============================================================================
const DiagramFlagship = () => (
  <svg viewBox="0 0 800 580" className="w-full h-auto select-none">
    <rect width="800" height="580" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">FLAGSHIP AMPLIFIERS — WORKED VALUES + SATURATION AUDIT</Fmt>
    {/* Inverting circuit */}
    <Fmt x={200} y={62} size={13} fill="#38bdf8">INVERTING · gain −10</Fmt>
    <Wire x1={46} y1={167} x2={66} y2={167} /><ResH x={66} y={167} /><Wire x1={118} y1={167} x2={140} y2={167} />
    <Fmt x={92} y={150} size={11} fill="#e2e8f0">Rin 10 kΩ</Fmt>
    <Fmt x={38} y={171} size={11} fill="#4ade80" anchor="end">Vin</Fmt>
    <SvgDot x={140} y={167} />
    <Wire x1={140} y1={167} x2={140} y2={104} /><ResH x={140} y={104} w={130} /><Wire x1={270} y1={104} x2={270} y2={180} />
    <Fmt x={205} y={92} size={11} fill="#e2e8f0">Rf 100 kΩ</Fmt>
    <OpAmp x={240} y={180} s={1.0} />
    <Wire x1={140} y1={167} x2={164} y2={167} />
    <Wire x1={196} y1={193} x2={140} y2={193} /><Wire x1={140} y1={193} x2={140} y2={238} /><SvgGround x={140} y={246} />
    <Wire x1={270} y1={180} x2={330} y2={180} /><SvgDot x={270} y={180} />
    <Fmt x={344} y={184} size={11.5} fill="#fcd34d" anchor="start">Vout</Fmt>
    <Wire x1={234} y1={138} x2={234} y2={120} stroke="#f87171" /><Fmt x={234} y={112} size={10} fill="#f87171">+12 V</Fmt>
    <Wire x1={234} y1={222} x2={234} y2={240} stroke="#60a5fa" /><Fmt x={234} y={256} size={10} fill="#60a5fa">−12 V</Fmt>
    <Fmt x={200} y={286} size={11} fill="#4ade80">Vin −0.30 V → Vout +3.00 V ✓ inside limits</Fmt>
    {/* Audit box */}
    <rect x={430} y={62} width={338} height={224} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={599} y={88} size={12.5} fill="#f8fafc">THREE-CHECK AUDIT (±12 V)</Fmt>
    <Fmt x={446} y={116} size={11.5} fill="#e2e8f0" anchor="start">Swing entered honestly (LM358 class):</Fmt>
    <Fmt x={446} y={138} size={11.5} fill="#fbbf24" anchor="start">+10.5 V / −11.5 V — NOT the rails</Fmt>
    <Fmt x={446} y={166} size={11.5} fill="#e2e8f0" anchor="start">Overdrive case: Vin +1.20 V → ideal</Fmt>
    <Fmt x={446} y={188} size={11.5} fill="#f87171" anchor="start">−12.0 V → CLIPPED at −11.5 V (Calc 1)</Fmt>
    <Fmt x={446} y={216} size={11.5} fill="#e2e8f0" anchor="start">BW: GBW 1 MHz / NG 11 ≈ 91 kHz</Fmt>
    <Fmt x={446} y={238} size={11.5} fill="#e2e8f0" anchor="start">Slew at 3 Vpk: FPBW ≈ 26.5 kHz</Fmt>
    <Fmt x={446} y={266} size={11.5} fill="#94a3b8" anchor="start" weight={500}>Non-inv flagship: R1 10 kΩ, Rf 90 kΩ → +10</Fmt>
    {/* Clipped waveform */}
    <Fmt x={400} y={322} size={12.5} fill="#f87171">WHAT CLIPPING LOOKS LIKE — DEMANDED (dashed) vs DELIVERED</Fmt>
    <line x1={70} y1={400} x2={740} y2={400} stroke="#64748b" strokeWidth="2" />
    <line x1={70} y1={348} x2={740} y2={348} stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="5 4" />
    <line x1={70} y1={452} x2={740} y2={452} stroke="#fbbf24" strokeWidth="1.3" strokeDasharray="5 4" />
    <Fmt x={748} y={352} size={10.5} fill="#fbbf24" anchor="end">+10.5</Fmt>
    <Fmt x={748} y={468} size={10.5} fill="#fbbf24" anchor="end">−11.5</Fmt>
    <path d="M 76 400 C 150 316, 210 316, 284 400 C 358 484, 418 484, 492 400 C 566 316, 626 316, 700 400" fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 4" />
    <path d="M 76 400 C 130 344, 176 348, 226 352 L 300 356 C 340 380, 360 420, 396 446 L 470 450 C 520 430, 560 360, 610 352 L 700 400" fill="none" stroke="#f87171" strokeWidth="2.6" />
    <Fmt x={400} y={492} size={10.5} fill="#94a3b8">While clipped, the virtual earth collapses — the loop is OPEN (Lesson 1)</Fmt>
    <FormulaPanel x={70} y={506} w={660} lines={[
      'Audit order: (1) SWING at max input · (2) BW = GBW/NG · (3) SLEW at Vpk — every design',
    ]} />
  </svg>
);

// ============================================================================
// DIAGRAM 7 — DIFFERENTIAL + INTEGRATOR + SCHMITT HYSTERESIS
// ============================================================================
const DiagramDiffIntSchmitt = () => {
  const X = (v: number) => 624 + v * 46; // Vin -3..3 -> 486..762
  const Yh = (v: number) => 445 - v * 6; // Vout -13.5..13.5 -> 526..364 (fits above the formula panel)
  return (
    <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
      <rect width="800" height="620" fill="#020617" rx="14" />
      <Fmt x={400} y={32} size={16.5} fill="#f8fafc">DIFFERENTIAL · INTEGRATOR · SCHMITT — THREE FLAGSHIPS</Fmt>
      {/* Differential circuit (left top) — shifted +28 so the end-anchored input labels are not clipped */}
      <Fmt x={195} y={62} size={12.5} fill="#38bdf8">DIFFERENTIAL · matched ×10</Fmt>
      <g transform="translate(28,0)">
        <Wire x1={40} y1={137} x2={56} y2={137} /><ResH x={56} y={137} /><Wire x1={108} y1={137} x2={150} y2={137} />
        <Fmt x={82} y={122} size={10.5} fill="#e2e8f0">R1 10k</Fmt>
        <Fmt x={32} y={141} size={10.5} fill="#fca5a5" anchor="end">V− 0.50</Fmt>
        <Wire x1={108} y1={137} x2={108} y2={88} /><ResH x={108} y={88} w={120} /><Wire x1={228} y1={88} x2={228} y2={150} />
        <Fmt x={168} y={76} size={10.5} fill="#e2e8f0">R2 100k</Fmt>
        <OpAmp x={200} y={150} s={0.95} />
        <Wire x1={150} y1={137} x2={156} y2={137} />
        <Wire x1={40} y1={163} x2={56} y2={163} /><ResH x={56} y={163} /><Wire x1={108} y1={163} x2={156} y2={163} />
        <Fmt x={82} y={186} size={10.5} fill="#e2e8f0">R3 10k</Fmt>
        <Fmt x={32} y={167} size={10.5} fill="#4ade80" anchor="end">V+ 0.55</Fmt>
        <Wire x1={130} y1={163} x2={130} y2={216} /><ResV x={130} y={216} h={36} /><Wire x1={130} y1={252} x2={130} y2={264} /><SvgGround x={130} y={272} />
        <Fmt x={152} y={238} size={10.5} fill="#e2e8f0" anchor="start">R4 100k</Fmt>
        <Wire x1={228} y1={150} x2={300} y2={150} /><SvgDot x={228} y={150} />
        <Fmt x={312} y={154} size={11} fill="#fcd34d" anchor="start">0.50 V out</Fmt>
        <Wire x1={194} y1={110} x2={194} y2={100} stroke="#f87171" /><Fmt x={204} y={108} size={9.5} fill="#f87171" anchor="start">+12</Fmt>
        <Wire x1={194} y1={190} x2={194} y2={204} stroke="#60a5fa" /><Fmt x={194} y={218} size={9.5} fill="#60a5fa">−12</Fmt>
      </g>
      <Fmt x={195} y={300} size={10.5} fill="#94a3b8">10 × (0.55 − 0.50) = 0.50 V · CM out = 0 (matched)</Fmt>
      {/* Integrator (right top) — op-amp lowered so the +12 label clears the capacitor box */}
      <Fmt x={590} y={62} size={12.5} fill="#4ade80">INTEGRATOR · −1.0 V/s</Fmt>
      <Wire x1={440} y1={153} x2={456} y2={153} /><ResH x={456} y={153} /><Wire x1={508} y1={153} x2={540} y2={153} />
      <Fmt x={482} y={138} size={10.5} fill="#e2e8f0">R 100k</Fmt>
      <Fmt x={432} y={138} size={10.5} fill="#4ade80" anchor="end">+0.10 V</Fmt>
      <SvgDot x={540} y={153} />
      <Wire x1={540} y1={153} x2={540} y2={92} />
      <rect x={540} y={80} width={110} height={24} rx={3} fill="none" stroke="#f8fafc" strokeWidth="2.2" />
      <Fmt x={595} y={96} size={10.5} fill="#e2e8f0">C 1 µF (film)</Fmt>
      <Wire x1={650} y1={92} x2={650} y2={166} />
      <OpAmp x={610} y={166} s={0.95} />
      <Wire x1={540} y1={153} x2={566} y2={153} />
      <Wire x1={586} y1={179} x2={540} y2={179} /><Wire x1={540} y1={179} x2={540} y2={224} /><SvgGround x={540} y={232} />
      <Wire x1={650} y1={166} x2={716} y2={166} /><SvgDot x={650} y={166} />
      <Fmt x={724} y={170} size={11} fill="#fcd34d" anchor="start">ramp out</Fmt>
      <Wire x1={604} y1={126} x2={604} y2={106} stroke="#f87171" /><Fmt x={614} y={120} size={9.5} fill="#f87171" anchor="start">+12</Fmt>
      <Wire x1={604} y1={206} x2={604} y2={220} stroke="#60a5fa" /><Fmt x={614} y={234} size={9.5} fill="#60a5fa" anchor="start">−12</Fmt>
      <path d="M 448 268 L 560 268 L 700 300" fill="none" stroke="#4ade80" strokeWidth="2.2" />
      <Fmt x={574} y={256} size={10.5} fill="#4ade80">ramp: −3.0 V at 3.0 s · rail ≈ 11.5 s · reset SW across C</Fmt>
      <Fmt x={574} y={300} size={10.5} fill="#94a3b8">Vout (V) falling linearly vs t (s)</Fmt>
      {/* Schmitt hysteresis (bottom) */}
      <Fmt x={300} y={348} size={12.5} fill="#fbbf24">SCHMITT TRIGGER — HYSTERESIS LOOP (labelled axes)</Fmt>
      <line x1={486} y1={445} x2={770} y2={445} stroke="#64748b" strokeWidth="2" />
      <line x1={486} y1={534} x2={486} y2={356} stroke="#64748b" strokeWidth="2" />
      <Fmt x={628} y={494} size={10.5} fill="#94a3b8">Vin (V)</Fmt>
      <Fmt x={500} y={354} size={10.5} fill="#94a3b8" anchor="start">Vout (V)</Fmt>
      {[-1.35, 1.35].map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={440} x2={X(v)} y2={450} stroke="#64748b" strokeWidth="2" />
          <Fmt x={X(v) + (v > 0 ? 6 : -6)} y={470} size={10.5} fill="#fbbf24" anchor={v > 0 ? 'start' : 'end'}>{v > 0 ? '+1.35' : '−1.35'}</Fmt>
        </g>
      ))}
      <line x1={486} y1={Yh(13.5)} x2={770} y2={Yh(13.5)} stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
      <line x1={486} y1={Yh(-13.5)} x2={770} y2={Yh(-13.5)} stroke="#334155" strokeWidth="1.2" strokeDasharray="4 4" />
      <Fmt x={764} y={Yh(13.5) - 6} size={10.5} fill="#94a3b8" anchor="end">+13.5</Fmt>
      <Fmt x={480} y={Yh(-13.5) + 14} size={10.5} fill="#94a3b8" anchor="end">−13.5</Fmt>
      {/* Loop: rising input along bottom until +1.35 then jump up; falling along top until -1.35 then jump down */}
      <path d={`M ${X(-3)} ${Yh(-13.5)} L ${X(1.35)} ${Yh(-13.5)} L ${X(1.35)} ${Yh(13.5)} L ${X(3)} ${Yh(13.5)}`} fill="none" stroke="#fbbf24" strokeWidth="2.6" />
      <path d={`M ${X(3)} ${Yh(13.5)} L ${X(-1.35)} ${Yh(13.5)} L ${X(-1.35)} ${Yh(-13.5)} L ${X(-3)} ${Yh(-13.5)}`} fill="none" stroke="#38bdf8" strokeWidth="2.6" />
      <polygon points={`${X(0.6)},${Yh(-13.5)} ${X(0.2)},${Yh(-13.5) - 5} ${X(0.2)},${Yh(-13.5) + 5}`} fill="#fbbf24" />
      <polygon points={`${X(-0.6)},${Yh(13.5)} ${X(-0.2)},${Yh(13.5) - 5} ${X(-0.2)},${Yh(13.5) + 5}`} fill="#38bdf8" />
      <Fmt x={628} y={540} size={10.5} fill="#fbbf24">width = 2.70 V of noise immunity (Calc 5)</Fmt>
      {/* Schmitt circuit note left */}
      <rect x={52} y={366} width={380} height={150} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
      <Fmt x={242} y={392} size={12} fill="#f8fafc">SCHMITT CIRCUIT (text form)</Fmt>
      <Fmt x={68} y={418} size={11.5} fill="#e2e8f0" anchor="start">Vin → R1 10 kΩ → (+) node ← Rf 100 kΩ ← OUT</Fmt>
      <Fmt x={68} y={440} size={11.5} fill="#e2e8f0" anchor="start">(−) input at Vref = 0 V · supplies ± (drawn in build)</Fmt>
      <Fmt x={68} y={462} size={11.5} fill="#e2e8f0" anchor="start">Positive feedback: output HOLDS the + node past</Fmt>
      <Fmt x={68} y={484} size={11.5} fill="#e2e8f0" anchor="start">the trip point — two thresholds, one per direction</Fmt>
      <Fmt x={68} y={506} size={11.5} fill="#94a3b8" anchor="start" weight={500}>Yellow: rising input · Blue: falling input</Fmt>
      <FormulaPanel x={70} y={556} w={660} lines={[
        'Diff: match ratios or buy an INA · Integrator: t_sat is a countdown · Schmitt: from SWING',
      ]} />
    </svg>
  );
};

// ============================================================================
// DIAGRAM 8 — FAILURE / PROTECTION + LM393 FULL CIRCUIT WITH PULL-UP
// ============================================================================
const DiagramProtection = () => (
  <svg viewBox="0 0 800 620" className="w-full h-auto select-none">
    <rect width="800" height="620" fill="#020617" rx="14" />
    <Fmt x={400} y={32} size={16.5} fill="#f8fafc">FAILURE PROTECTION & THE LM393 CIRCUIT — DRAWN COMPLETE</Fmt>
    {/* Left: protection stack */}
    <rect x={40} y={52} width={350} height={218} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={215} y={78} size={12.5} fill="#4ade80">PROTECTION STACK (Lesson 7)</Fmt>
    <Fmt x={56} y={106} size={11.5} fill="#e2e8f0" anchor="start">INPUT: series R (fault-current limit)</Fmt>
    <Fmt x={56} y={128} size={11.5} fill="#e2e8f0" anchor="start">+ clamp diodes to BOTH rails</Fmt>
    <Fmt x={56} y={150} size={11.5} fill="#e2e8f0" anchor="start">WINDOW: inputs inside CM range at</Fmt>
    <Fmt x={56} y={172} size={11.5} fill="#e2e8f0" anchor="start">ALL conditions — phase reversal lives here</Fmt>
    <Fmt x={56} y={200} size={11.5} fill="#e2e8f0" anchor="start">OUTPUT: R_ISO 22–100 Ω vs capacitive</Fmt>
    <Fmt x={56} y={222} size={11.5} fill="#e2e8f0" anchor="start">loads · short audit = Vrail × Isc × Rθ</Fmt>
    <Fmt x={56} y={250} size={11.5} fill="#fbbf24" anchor="start">SUPPLIES: 100 nF at the pins, every package</Fmt>
    {/* Right top: failure signatures */}
    <rect x={410} y={52} width={350} height={218} rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.6" />
    <Fmt x={585} y={78} size={12.5} fill="#f87171">SIGNATURES → FIRST SUSPECT</Fmt>
    <Fmt x={426} y={106} size={11.5} fill="#e2e8f0" anchor="start">Wrong rail held → input window violated</Fmt>
    <Fmt x={426} y={128} size={11.5} fill="#e2e8f0" anchor="start">Hot + HF sine from nowhere → CL oscillation</Fmt>
    <Fmt x={426} y={150} size={11.5} fill="#e2e8f0" anchor="start">Offset grew after an event → input damage</Fmt>
    <Fmt x={426} y={172} size={11.5} fill="#e2e8f0" anchor="start">Putt-putt LF oscillation → decoupling</Fmt>
    <Fmt x={426} y={200} size={11.5} fill="#e2e8f0" anchor="start">Works ±, fails single → no mid-rail reference</Fmt>
    <Fmt x={426} y={222} size={11.5} fill="#e2e8f0" anchor="start">Comparator output never high → NO PULL-UP</Fmt>
    <Fmt x={424} y={250} size={9.5} fill="#94a3b8" anchor="start" weight={500}>Order: supplies → window → DC point → dynamics → heat</Fmt>
    {/* LM393 full circuit */}
    <Fmt x={400} y={302} size={13} fill="#fcd34d">LM393 BATTERY GUARD — COMPLETE CIRCUIT (pull-up fitted!)</Fmt>
    <Wire x1={60} y1={330} x2={300} y2={330} stroke="#f87171" />
    <Fmt x={60} y={318} size={11} fill="#f87171" anchor="start">+12 V (pin 8)</Fmt>
    <Wire x1={120} y1={330} x2={120} y2={352} /><ResV x={120} y={352} h={40} />
    <Wire x1={120} y1={392} x2={120} y2={414} /><ResV x={120} y={414} h={40} />
    <Wire x1={120} y1={454} x2={120} y2={470} />
    <Fmt x={104} y={376} size={10.5} fill="#e2e8f0" anchor="end">16 kΩ</Fmt>
    <Fmt x={104} y={438} size={10.5} fill="#e2e8f0" anchor="end">12 kΩ</Fmt>
    <Wire x1={60} y1={470} x2={300} y2={470} />
    <SvgGround x={180} y={478} />
    <SvgDot x={120} y={403} />
    <Wire x1={120} y1={403} x2={196} y2={387} /><Wire x1={196} y1={387} x2={226} y2={387} />
    <Fmt x={140} y={346} size={10} fill="#94a3b8" anchor="start">divider</Fmt>
    <Fmt x={150} y={364} size={10.5} fill="#e2e8f0" anchor="start">monitored V → IN−</Fmt>
    {/* comparator triangle (opamp glyph reused, labelled comparator) */}
    <OpAmp x={270} y={400} s={1.0} />
    <Fmt x={335} y={446} size={10.5} fill="#fcd34d">LM393 (1/2)</Fmt>
    <Wire x1={196} y1={413} x2={226} y2={413} />
    <Fmt x={190} y={450} size={10.5} fill="#e2e8f0" anchor="start">Vref → IN+</Fmt>
    <SvgDot x={180} y={330} />
    <Wire x1={180} y1={330} x2={180} y2={344} /><ResV x={180} y={344} h={36} />
    <Wire x1={180} y1={380} x2={180} y2={410} /><ResV x={180} y={410} h={50} />
    <Wire x1={180} y1={460} x2={180} y2={470} />
    <line x1={164} y1={420} x2={180} y2={435} stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
    <Wire x1={180} y1={435} x2={196} y2={413} />
    <Fmt x={196} y={342} size={10.5} fill="#e2e8f0" anchor="start">10 kΩ</Fmt>
    <Fmt x={190} y={440} size={10.5} fill="#e2e8f0" anchor="start">10 kΩ POT</Fmt>
    <Fmt x={200} y={492} size={10.5} fill="#e2e8f0" anchor="start">Vref 3.0 V</Fmt>
    <Wire x1={264} y1={362} x2={264} y2={330} stroke="#f87171" />
    <Wire x1={264} y1={438} x2={264} y2={470} />
    {/* output + pull-up + LED */}
    <Wire x1={304} y1={400} x2={430} y2={400} />
    <SvgDot x={430} y={400} />
    <Fmt x={444} y={388} size={11.5} fill="#fcd34d" anchor="start">OUT (pin 1)</Fmt>
    <Wire x1={430} y1={400} x2={430} y2={368} /><ResV x={430} y={322} h={46} />
    <Wire x1={380} y1={322} x2={560} y2={322} stroke="#4ade80" />
    <Fmt x={568} y={326} size={11.5} fill="#4ade80" anchor="start">+5 V LOGIC</Fmt>
    <Fmt x={452} y={352} size={10.5} fill="#e2e8f0" anchor="start">R_PU 4.7 kΩ</Fmt>
    <SvgDot x={500} y={322} />
    <Wire x1={500} y1={322} x2={500} y2={348} />
    <g stroke="#fbbf24" strokeWidth="2.2" fill="none" strokeLinejoin="round">
      <polygon points="488,348 512,348 500,370" fill="#451a03" />
      <line x1={488} y1={370} x2={512} y2={370} />
    </g>
    <Wire x1={500} y1={370} x2={500} y2={380} /><ResV x={500} y={380} h={40} />
    <Wire x1={500} y1={420} x2={500} y2={444} />
    <Wire x1={500} y1={444} x2={430} y2={444} />
    <Wire x1={430} y1={444} x2={430} y2={400} />
    <Fmt x={514} y={366} size={10.5} fill="#fbbf24" anchor="start">LED</Fmt>
    <Fmt x={514} y={404} size={10.5} fill="#e2e8f0" anchor="start">1 kΩ</Fmt>
    <Fmt x={500} y={464} size={10.5} fill="#fbbf24">LED: ON when LOW</Fmt>
    {/* waveform inset */}
    <rect x={560} y={366} width={200} height={104} rx="8" fill="#020617" stroke="#334155" />
    <Fmt x={660} y={386} size={10.5} fill="#94a3b8">OUT WAVEFORM</Fmt>
    <path d="M 574 404 L 630 404 L 630 442 C 660 442, 690 438, 716 404 L 746 404" fill="none" stroke="#4ade80" strokeWidth="2.2" />
    <Fmt x={660} y={460} size={9.5} fill="#94a3b8" weight={500}>fast fall · RC rise (pull-up)</Fmt>
    <FormulaPanel x={70} y={500} w={660} lines={[
      'Sink ≈ (5 − 0.2)/4.7k ≈ 1.0 mA · rise ≈ 2.2 × 4.7k × 50 pF ≈ 0.52 µs (Lesson 4)',
      'High level = the PULL-UP rail (+5 V), NOT the +12 V comparator supply',
    ]} />
    <Fmt x={400} y={596} size={11} fill="#94a3b8" weight={500}>An LM393 schematic without a pull-up is unfinished — in this chapter it is always drawn.</Fmt>
  </svg>
);

// ============================================================================
// CARD COMPONENT — dedicated case for EVERY opamp diagram spec.
// Prop contract mirrors MosfetsSchematicsCard exactly.
// ============================================================================
interface OpampsSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: string) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export function OpampsSchematicsCard({ diagram, onOpenCalculator }: OpampsSchematicsCardProps) {
  const spec = OP_CIRCUIT_DIAGRAMS.find((d) => d.id === diagram.id) || diagram;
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
            case 'diag-op-01-fundamentals-symbol-transfer': return <DiagramFundamentals />;
            case 'diag-op-02-packages-pin-identification': return <DiagramPackages />;
            case 'diag-op-03-closed-loop-model-impedance': return <DiagramModel />;
            case 'diag-op-04-types-variants-comparator': return <DiagramGallery />;
            case 'diag-op-05-datasheet-curves-limits': return <DiagramDatasheet />;
            case 'diag-op-06-flagship-amplifiers-saturation': return <DiagramFlagship />;
            case 'diag-op-07-diff-integrator-schmitt': return <DiagramDiffIntSchmitt />;
            case 'diag-op-08-failure-troubleshooting-comparator-pullup': return <DiagramProtection />;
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
export function OpampsInteractiveDiagrams() {
  const [activeId, setActiveId] = useState<string>('diag-op-01-fundamentals-symbol-transfer');
  const activeSpec: ComponentCircuitDiagramSpec = OP_CIRCUIT_DIAGRAMS.find((d) => d.id === activeId) || OP_CIRCUIT_DIAGRAMS[0];
  return (
    <div className="space-y-6 text-left animate-fadeIn w-full">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <span className="text-xl">🔌</span> Interactive Circuit Topology & Datasheet Explorer — Op-Amps (8 Diagrams)
        </h3>
        <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm mt-1 leading-relaxed">
          Select any of the 8 professional op-amp diagrams. Every diagram is hand-drawn for this chapter with complete labels,
          supply rails and grounds, node voltages and the lesson's own worked numbers in the formula panel.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {OP_CIRCUIT_DIAGRAMS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${activeId === d.id ? 'bg-sky-600 text-white border-sky-600 shadow-md' : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {d.title.split(':')[0]}: {d.title.split(':')[1]?.trim().split(' ').slice(0, 3).join(' ') || ''}
            </button>
          ))}
        </div>
      </div>
      <OpampsSchematicsCard diagram={activeSpec} />
    </div>
  );
}
