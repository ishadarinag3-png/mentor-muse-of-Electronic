import React from 'react';

/**
 * Chapter 1 original SVG diagrams — Lessons 1–5.
 * PROFESSIONAL SCHEMATIC STANDARD (Knight, 2026-11-17): proper symbols,
 * complete labels with the lesson's own numbers, formula panels with
 * worked lines taken ONLY from each lesson's text / worked example /
 * mathematical model, in-diagram titles, and a bench-panel palette
 * (dark-green panels #0B2016/#10291C, edge #1E4634, ink #E6F2EA,
 * copper #E8A15C/#CE7F3A, PCB green #4ADE80/#34D399).
 * viewBox is 720 wide; label font sizes >= 15 keep text readable on phones.
 */
const INK = '#E6F2EA';
const DIM = '#9DB8A8';
const SKY = '#38BDF8';
const COPPER = '#E8A15C';
const COPPER2 = '#CE7F3A';
const GREEN = '#4ADE80';
const EMERALD = '#34D399';
const ROSE = '#FB7185';
const VIOLET = '#A78BFA';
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

/** Bordered formula panel: copper header + worked lines (lesson numbers only). */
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

/* ---------------- Lesson 1 ---------------- */

export const EnergyCycleDiagram: React.FC = () => (
  <Svg title="Energy conversion cycle in a circuit" h={592}>
    <Arrow id="ah-ec" color={COPPER} />
    <Title>Energy conversion cycle — one trip around the loop</Title>
    {/* loop wires */}
    <path d="M70 120 H650 V340 H70 Z" stroke={WIRE} strokeWidth="3.5" fill="none" />
    {/* battery symbol on the left side (vertical wire) */}
    <path d="M70 196 V206" stroke={WIRE} strokeWidth="3.5" />
    <rect x="42" y="206" width="56" height="7" fill={INK} />
    <rect x="54" y="221" width="32" height="12" fill={INK} />
    <path d="M70 233 V340" stroke={WIRE} strokeWidth="0" fill="none" />
    <text x="30" y="200" fontSize="20" fontWeight="700" fill={ROSE}>+</text>
    <text x="32" y="252" fontSize="20" fontWeight="700" fill={SKY}>−</text>
    {/* resistor (load) on the right side */}
    <path d="M650 168 l14 13 l-28 13 l28 13 l-28 13 l28 13 l-14 12" stroke={COPPER} strokeWidth="3.5" fill="none" />
    {/* node dots */}
    {[[70, 120], [650, 120], [650, 340], [70, 340]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r="5.5" fill={INK} />
    ))}
    {/* current arrow on top wire */}
    <path d="M300 120 H430" stroke={COPPER} strokeWidth="4" markerEnd="url(#ah-ec)" />
    <text x="365" y="102" textAnchor="middle" fontSize="17" fontWeight="700" fill={COPPER}>I = 45.0 mA →</text>
    <text x="365" y="146" textAnchor="middle" fontSize="16" fill={DIM}>charges travel at HIGH potential energy</text>
    <text x="365" y="326" textAnchor="middle" fontSize="16" fill={DIM}>charges return at LOW energy — ready to be lifted again</text>
    {/* ground on the return wire */}
    <Ground x={360} y={340} />
    <text x="386" y="366" fontSize="15" fill={DIM}>return · GND 0 V</text>
    {/* source / load labels inside the loop */}
    <text x="150" y="184" fontSize="19" fontWeight="700" fill={COPPER}>SOURCE — battery</text>
    <text x="150" y="208" fontSize="16" fill={INK}>or solar cell — separates charges,</text>
    <text x="150" y="232" fontSize="16" fill={DIM}>lifts their energy (EMF)</text>
    <text x="622" y="184" textAnchor="end" fontSize="19" fontWeight="700" fill={GREEN}>LOAD — LED · resistor · motor</text>
    <text x="622" y="232" textAnchor="end" fontSize="16" fill={INK}>energy out: light · heat · motion</text>
    <text x="360" y="272" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>Charges are never used up —</text>
    <text x="360" y="296" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>only their energy is delivered</text>
    <FormulaPanel
      y={396}
      header="FORMULA — WORK AND CHARGE"
      lines={[
        { t: 'W = Q · ΔV  (energy delivered)        Q = I · t  (charge delivered)', b: true },
        { t: 'Lesson example:  Q = 0.045 A × 7200 s = 324 C', c: DIM },
        { t: 'W = 324 C × 3.30 V = 1069.2 J  =  0.297 Wh  (runs 2.0 h at 45.0 mA)' },
      ]}
    />
    <text x="24" y="580" fontSize="15" fill={DIM}>Idealised loop model — real sources and loads differ in detail.</text>
  </Svg>
);

export const DriftVsFieldDiagram: React.FC = () => (
  <Svg title="Electron drift versus field propagation" h={486}>
    <Arrow id="ah-df" color={ROSE} />
    <Title>Why the lamp lights instantly — drift vs field</Title>
    <text x="24" y="92" fontSize="19" fontWeight="700" fill={INK}>No battery connected</text>
    <rect x="24" y="106" width="672" height="86" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    {[90, 170, 250, 330, 410, 490, 570, 640].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={149} r="11" fill={ROSE} />
        <text x={x} y={155} textAnchor="middle" fontSize="15" fontWeight="700" fill={DARK}>−</text>
        <path d={`M${x} ${128} l${i % 2 ? 12 : -12} ${i % 3 ? -8 : 8}`} stroke={DIM} strokeWidth="2" fill="none" />
      </g>
    ))}
    <text x="24" y="222" fontSize="16" fill={DIM}>Electrons jiggle randomly (thermal motion) — net movement zero, no current.</text>
    <text x="24" y="278" fontSize="19" fontWeight="700" fill={INK}>Battery connected — the field does the pushing</text>
    <rect x="24" y="292" width="672" height="86" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    {[100, 200, 300, 400, 500, 600].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={335} r="11" fill={ROSE} />
        <text x={x} y={341} textAnchor="middle" fontSize="15" fontWeight="700" fill={DARK}>−</text>
        <path d={`M${x - 16} 335 H${x - 36}`} stroke={ROSE} strokeWidth="2.5" markerEnd="url(#ah-df)" />
      </g>
    ))}
    <rect x="24" y="404" width="672" height="58" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="428" fontSize="16" fill={INK}>electron drift ≈ 0.1 mm/s — very slow</text>
    <text x="44" y="452" fontSize="16" fill={INK}>electric field spreads ≈ 0.7 × speed of light — lamp lights at once</text>
  </Svg>
);

/* ---------------- Lesson 2 ---------------- */

const ShellAtom: React.FC<{ cx: number; cy: number; z: string; shells: number[]; radii: number[]; color: string }> = ({ cx, cy, z, shells, radii, color }) => (
  <g>
    {radii.map((r, i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray={i === radii.length - 1 ? '0' : '4 4'} />
    ))}
    {shells.map((n, si) =>
      Array.from({ length: n }).map((_, k) => {
        const a = (2 * Math.PI * k) / n + si * 0.6;
        const x = cx + radii[si] * Math.cos(a);
        const y = cy + radii[si] * Math.sin(a);
        const outer = si === shells.length - 1;
        return <circle key={`${si}-${k}`} cx={x} cy={y} r={outer ? 9 : 6} fill={outer ? COPPER : LINE} stroke={DARK} strokeWidth="1.5" />;
      })
    )}
    <circle cx={cx} cy={cy} r="26" fill={color} />
    <text x={cx} y={cy + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill={DARK}>{z}</text>
  </g>
);

export const AtomShellsDiagram: React.FC = () => (
  <Svg title="Copper and silicon atoms: electron shells compared" h={618}>
    <Title>Copper vs silicon — the shells that decide everything</Title>
    <text x="180" y="86" textAnchor="middle" fontSize="20" fontWeight="700" fill={COPPER}>COPPER — conductor</text>
    <ShellAtom cx={180} cy={228} z="+29" shells={[2, 8, 18, 1]} radii={[46, 78, 108, 138]} color={COPPER} />
    <text x="180" y="398" textAnchor="middle" fontSize="17" fill={INK}>Z = 29 · shells 2 · 8 · 18 · 1</text>
    <text x="180" y="424" textAnchor="middle" fontSize="16" fill={COPPER}>1 valence electron, far from nucleus</text>
    <text x="180" y="448" textAnchor="middle" fontSize="16" fill={DIM}>loosely held → escapes easily → current</text>
    <text x="180" y="472" textAnchor="middle" fontSize="16" fill={DIM}>σ = 5.96 × 10⁷ S/m (pure annealed Cu)</text>
    <text x="545" y="86" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>SILICON — semiconductor</text>
    <ShellAtom cx={545} cy={228} z="+14" shells={[2, 8, 4]} radii={[52, 92, 132]} color={SKY} />
    <text x="545" y="398" textAnchor="middle" fontSize="17" fill={INK}>Z = 14 · shells 2 · 8 · 4</text>
    <text x="545" y="424" textAnchor="middle" fontSize="16" fill={SKY}>4 valence electrons</text>
    <text x="545" y="448" textAnchor="middle" fontSize="16" fill={DIM}>locked into shared covalent bonds</text>
    <text x="545" y="472" textAnchor="middle" fontSize="16" fill={DIM}>frees only with E_g = 1.12 eV of energy</text>
    <FormulaPanel
      y={492}
      header="FORMULA — SHELL CAPACITY"
      lines={[
        { t: 'N_max = 2n²  —  a shell holds at most 2n² electrons', b: true },
        { t: 'M shell (n = 3):  N_max = 2 × 3² = 18 — full in copper; Si (period 3) fills 4', c: DIM },
      ]}
    />
    <text x="24" y="606" fontSize="15" fill={DIM}>Bohr shell picture — a simplified model of the real quantum atom.</text>
  </Svg>
);

export const FreeElectronDiagram: React.FC = () => (
  <Svg title="How copper gets its free electrons" h={492}>
    <Arrow id="ah-fe" color={SKY} />
    <Title>How copper gets its free electrons</Title>
    {['1', '2', '3'].map((n, i) => (
      <g key={n}>
        <circle cx={70 + i * 245} cy="86" r="17" fill={COPPER} />
        <text x={70 + i * 245} y={93} textAnchor="middle" fontSize="19" fontWeight="700" fill={DARK}>{n}</text>
      </g>
    ))}
    <text x="70" y="128" textAnchor="middle" fontSize="17" fill={INK}>One copper atom</text>
    <text x="315" y="128" textAnchor="middle" fontSize="17" fill={INK}>Atoms lock into a lattice</text>
    <text x="560" y="128" textAnchor="middle" fontSize="17" fill={INK}>The “electron sea”</text>
    <rect x="16" y="146" width="200" height="196" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <rect x="256" y="146" width="200" height="196" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <rect x="496" y="146" width="200" height="196" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <circle cx="116" cy="238" r="52" fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="4 4" />
    <circle cx="116" cy="238" r="20" fill={COPPER} />
    <circle cx="116" cy="186" r="9" fill={COPPER} stroke={DARK} strokeWidth="1.5" />
    <text x="116" y="322" textAnchor="middle" fontSize="15" fill={DIM}>outer electron barely held</text>
    <path d="M222 244 H250" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-fe)" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <circle key={`${r}${c}`} cx={303 + c * 52} cy={190 + r * 52} r="17" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
      ))
    )}
    <circle cx="356" cy="242" r="8" fill={ROSE} />
    <text x="356" y="322" textAnchor="middle" fontSize="15" fill={DIM}>outer electrons detach</text>
    <path d="M462 244 H490" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-fe)" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <circle key={`${r}${c}`} cx={543 + c * 52} cy={190 + r * 52} r="17" fill={PANEL2} stroke={COPPER} strokeWidth="2" />
      ))
    )}
    {[520, 575, 630, 548, 605, 535, 655].map((x, i) => (
      <circle key={i} cx={x} cy={176 + (i % 4) * 38} r="7" fill={ROSE} />
    ))}
    <text x="596" y="322" textAnchor="middle" fontSize="15" fill={DIM}>≈ 1 free electron per atom</text>
    <rect x="24" y="368" width="672" height="56" rx="10" fill={PANEL2} stroke={EDGE} strokeWidth="2" />
    <text x="360" y="392" textAnchor="middle" fontSize="16" fill={INK}>That roaming sea — n ≈ 8.5 × 10²⁸ free electrons per m³ —</text>
    <text x="360" y="416" textAnchor="middle" fontSize="16" fill={INK}>shared by the whole metal, is why copper conducts so well.</text>
    <text x="24" y="462" fontSize="15" fill={DIM}>Step order: atom → lattice → shared electron sea.</text>
  </Svg>
);

/* ---------------- Lesson 3 ---------------- */

export const ChargeQuantizationDiagram: React.FC = () => (
  <Svg title="Charge is quantized in units of e" h={560}>
    <Title>Charge comes in identical packets of e</Title>
    {[0, 1, 2, 3, 4].map((n) => (
      <g key={n}>
        <rect x={44 + n * 62} y={342 - n * 48} width="52" height={42 + n * 48} fill={n === 0 ? PANEL : SKY} opacity={n === 0 ? 1 : 0.35 + n * 0.16} stroke={SKY} strokeWidth="1.5" />
        <text x={70 + n * 62} y={368} textAnchor="middle" fontSize="17" fill={INK}>{n === 0 ? '0' : `${n}e`}</text>
      </g>
    ))}
    <path d="M36 384 H360" stroke={LINE} strokeWidth="2.5" />
    <text x="44" y="416" fontSize="16" fill={DIM}>Every free charge is a whole number × e — never a fraction.</text>
    <text x="404" y="92" fontSize="19" fontWeight="700" fill={INK}>How big is one coulomb?</text>
    <rect x="404" y="108" width="292" height="176" rx="12" fill={PANEL} stroke={COPPER2} strokeWidth="2" />
    {Array.from({ length: 48 }).map((_, i) => (
      <circle key={i} cx={430 + (i % 8) * 33} cy={138 + Math.floor(i / 8) * 24} r="6" fill={ROSE} />
    ))}
    <text x="550" y="316" textAnchor="middle" fontSize="17" fill={INK}>1 C = charge of 6.24 × 10¹⁸ electrons</text>
    <text x="404" y="348" fontSize="16" fill={DIM}>e = 1.602 × 10⁻¹⁹ C — one electron (−e)</text>
    <text x="404" y="372" fontSize="16" fill={DIM}>or one proton (+e).</text>
    <text x="404" y="396" fontSize="16" fill={DIM}>No smaller free charge is observed.</text>
    <FormulaPanel
      y={428}
      header="FORMULA — CHARGE QUANTIZATION"
      lines={[
        { t: 'Q = n · e  —  total charge = (whole number of electrons) × e', b: true },
        { t: 'Check: 6.2415 × 10¹⁸ × 1.60218 × 10⁻¹⁹ C = 1.0 C', c: DIM },
      ]}
    />
    <text x="24" y="548" fontSize="15" fill={COPPER}>Charge is conserved — only ever moved, never made or destroyed.</text>
  </Svg>
);

export const ChargingProcessDiagram: React.FC = () => (
  <Svg title="Three ways to charge an object" h={512}>
    <Arrow id="ah-cp" color={SKY} />
    <Title>Three ways to charge an object</Title>
    {[
      { n: '1', t: 'FRICTION', d: 'Rubbing moves electrons', d2: 'from one material to another' },
      { n: '2', t: 'CONTACT', d: 'Touching shares the charge', d2: 'between the two objects' },
      { n: '3', t: 'INDUCTION', d: 'A nearby charge pulls charges', d2: 'apart — no touching at all' },
    ].map((p, i) => (
      <g key={p.n}>
        <circle cx={70 + i * 245} cy="84" r="17" fill={COPPER} />
        <text x={70 + i * 245} y={91} textAnchor="middle" fontSize="19" fontWeight="700" fill={DARK}>{p.n}</text>
        <text x={70 + i * 245} y={128} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{p.t}</text>
        <rect x={16 + i * 240} y="146" width="208" height="196" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
        <text x={120 + i * 240} y={368} textAnchor="middle" fontSize="15" fill={DIM}>{p.d}</text>
        <text x={120 + i * 240} y={390} textAnchor="middle" fontSize="15" fill={DIM}>{p.d2}</text>
      </g>
    ))}
    {/* friction */}
    <rect x="36" y="168" width="130" height="26" rx="13" fill={ROSE} />
    <text x="101" y="218" textAnchor="middle" fontSize="16" fill={ROSE}>rod gains e⁻ → −</text>
    <rect x="36" y="238" width="130" height="40" rx="8" fill={PANEL2} stroke={LINE} strokeWidth="2" />
    <text x="101" y="264" textAnchor="middle" fontSize="16" fill={SKY}>cloth loses e⁻ → +</text>
    <text x="101" y="306" textAnchor="middle" fontSize="15" fill={DIM}>balloon on hair</text>
    {/* contact */}
    <circle cx="300" cy="190" r="16" fill={ROSE} />
    <path d="M320 190 H352" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-cp)" />
    <circle cx="392" cy="190" r="30" fill={PANEL2} stroke={INK} strokeWidth="2" />
    <text x="392" y="248" textAnchor="middle" fontSize="15" fill={DIM}>neutral sphere</text>
    <circle cx="392" cy="290" r="26" fill={PANEL2} stroke={ROSE} strokeWidth="2" />
    <text x="392" y="297" textAnchor="middle" fontSize="16" fill={ROSE}>now −</text>
    {/* induction */}
    <rect x="510" y="160" width="26" height="120" rx="13" fill={ROSE} />
    <circle cx="618" cy="220" r="48" fill={PANEL2} stroke={INK} strokeWidth="2" />
    <text x="588" y="227" fontSize="20" fill={SKY}>+</text>
    <text x="642" y="227" fontSize="20" fill={ROSE}>−</text>
    <text x="618" y="300" textAnchor="middle" fontSize="15" fill={DIM}>charges separate inside</text>
    <text x="360" y="440" textAnchor="middle" fontSize="16" fill={DIM}>Friction: balloon on hair · Contact: charged rod touched to a sphere</text>
    <text x="360" y="464" textAnchor="middle" fontSize="16" fill={DIM}>Induction: how a charged comb attracts neutral paper bits</text>
    <text x="360" y="496" textAnchor="middle" fontSize="16" fontWeight="700" fill={COPPER}>In every case: total charge before = total charge after.</text>
  </Svg>
);

/* ---------------- Lesson 4 ---------------- */

export const CoulombForcesDiagram: React.FC = () => (
  <Svg title="Coulomb forces between two charges" h={612}>
    <Arrow id="ah-cf" color={ROSE} />
    <Arrow id="ah-cf2" color={GREEN} />
    <Title>Coulomb's law — the lesson's own two charges</Title>
    <rect x="24" y="66" width="672" height="196" rx="12" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="96" fontSize="17" fontWeight="700" fill={INK}>WORKED EXAMPLE — unlike charges ATTRACT</text>
    <circle cx="200" cy="158" r="32" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="200" y="152" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>q₁</text>
    <text x="200" y="174" textAnchor="middle" fontSize="15" fill={ROSE}>+4.0 µC</text>
    <circle cx="520" cy="158" r="32" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="520" y="152" textAnchor="middle" fontSize="17" fontWeight="700" fill={SKY}>q₂</text>
    <text x="520" y="174" textAnchor="middle" fontSize="15" fill={SKY}>−6.0 µC</text>
    <path d="M238 158 H336" stroke={GREEN} strokeWidth="4" markerEnd="url(#ah-cf2)" />
    <path d="M482 158 H384" stroke={GREEN} strokeWidth="4" markerEnd="url(#ah-cf2)" />
    <text x="282" y="140" fontSize="16" fontWeight="700" fill={GREEN}>F = 86.3 N</text>
    <text x="392" y="140" fontSize="16" fontWeight="700" fill={GREEN}>F = 86.3 N</text>
    <path d="M200 214 H520" stroke={DIM} strokeWidth="2" strokeDasharray="6 5" />
    <circle cx="200" cy="214" r="4" fill={DIM} /><circle cx="520" cy="214" r="4" fill={DIM} />
    <text x="360" y="240" textAnchor="middle" fontSize="16" fill={DIM}>distance r = 5.0 cm (0.050 m)</text>
    <text x="44" y="302" fontSize="17" fontWeight="700" fill={INK}>Like charges REPEL (same law, same sign)</text>
    <circle cx="200" cy="352" r="26" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="200" y="359" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+q</text>
    <circle cx="520" cy="352" r="26" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="520" y="359" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+q</text>
    <path d="M168 352 H92" stroke={ROSE} strokeWidth="4" markerEnd="url(#ah-cf)" />
    <path d="M552 352 H628" stroke={ROSE} strokeWidth="4" markerEnd="url(#ah-cf)" />
    <text x="360" y="359" textAnchor="middle" fontSize="16" fill={DIM}>forces push the charges apart</text>
    <FormulaPanel
      y={396}
      header="FORMULA — COULOMB'S LAW"
      lines={[
        { t: 'F = k · |q₁ · q₂| / r²          k = 8.988 × 10⁹ N·m²/C²', b: true },
        { t: 'Vacuum: F = 8.988×10⁹ × (4.0×10⁻⁶ · 6.0×10⁻⁶) / (0.050)² = 86.3 N', c: DIM },
        { t: 'In transformer oil (ε_r = 2.2):  F = 86.3 / 2.2 = 39.2 N — attractive', c: DIM },
        { t: 'Equal size, opposite direction on the two charges — Newton\u2019s third law.' },
      ]}
    />
  </Svg>
);

export const InverseSquareDiagram: React.FC = () => (
  <Svg title="The inverse-square law" h={580}>
    <Title>The inverse-square law — force vs distance</Title>
    {/* axes */}
    <path d="M110 368 H664" stroke={WIRE} strokeWidth="2.5" />
    <path d="M110 368 V78" stroke={WIRE} strokeWidth="2.5" />
    <text x="664" y="424" textAnchor="end" fontSize="17" fill={INK}>distance r (cm) →</text>
    <text x="86" y="88" fontSize="17" fill={INK}>F (N)</text>
    {[0, 25, 50, 75, 100].map((f) => (
      <g key={f}>
        <path d={`M102 ${368 - f * 2.7} H110`} stroke={DIM} strokeWidth="2" />
        <text x="94" y={373 - f * 2.7} textAnchor="end" fontSize="14" fill={DIM}>{f}</text>
      </g>
    ))}
    {[5, 10, 15].map((r, i) => (
      <g key={r}>
        <path d={`M${200 + i * 180} 368 V376`} stroke={DIM} strokeWidth="2" />
        <text x={200 + i * 180} y="398" textAnchor="middle" fontSize="14" fill={DIM}>{r}</text>
      </g>
    ))}
    {/* curve through the lesson points */}
    <path d="M118 130 C 260 190, 330 290, 470 330 C 540 348, 610 356, 656 360" stroke={COPPER} strokeWidth="4" fill="none" />
    {[
      { x: 200, y: 135, l1: 'r = 5.0 cm', l2: 'F = 86.3 N' },
      { x: 380, y: 310, l1: '2r = 10 cm', l2: 'F = 21.6 N' },
      { x: 560, y: 342, l1: '3r = 15 cm', l2: 'F = 9.6 N' },
    ].map((p, i) => (
      <g key={i}>
        <circle cx={p.x} cy={p.y} r="7" fill={COPPER} stroke={DARK} strokeWidth="2" />
        <text x={p.x + 14} y={p.y - 16} fontSize="16" fontWeight="700" fill={INK}>{p.l1}</text>
        <text x={p.x + 14} y={p.y + 6} fontSize="16" fill={COPPER}>{p.l2}</text>
      </g>
    ))}
    <text x="696" y="102" textAnchor="end" fontSize="15" fill={DIM}>curve for q₁ = +4.0 µC, q₂ = −6.0 µC (lesson charges)</text>
    <rect x="24" y="440" width="672" height="52" rx="10" fill={PANEL} stroke={EDGE} strokeWidth="2" />
    <text x="44" y="472" fontSize="16" fill={INK}>How to read: move right (larger r) — the curve falls fast, not steadily.</text>
    <FormulaPanel
      y={504}
      header="FORMULA — INVERSE SQUARE"
      lines={[
        { t: 'F ∝ 1 / r²   ·   double r → F ÷ 4 (86.3 → 21.6 N)   ·   triple r → F ÷ 9 (→ 9.6 N)', b: true },
      ]}
    />
  </Svg>
);

/* ---------------- Lesson 5 ---------------- */

export const FieldLinesDiagram: React.FC = () => (
  <Svg title="Electric field lines" h={576}>
    <Arrow id="ah-fl" color={SKY} />
    <Title>Electric field lines — direction and strength</Title>
    <text x="170" y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>Single + charge</text>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x1 = 170 + 34 * Math.cos(a), y1 = 240 + 34 * Math.sin(a);
      const x2 = 170 + 105 * Math.cos(a), y2 = 240 + 105 * Math.sin(a);
      return <path key={deg} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={SKY} strokeWidth="2.5" markerEnd="url(#ah-fl)" />;
    })}
    <circle cx="170" cy="240" r="26" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="170" y="248" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>+</text>
    <text x="170" y="386" textAnchor="middle" fontSize="16" fill={DIM}>lines point away from +</text>
    <text x="520" y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>A + / − pair (dipole)</text>
    {[-52, -26, 0, 26, 52].map((dy) => (
      <path key={dy} d={`M455 240 C 490 ${240 + dy * 1.7}, 550 ${240 + dy * 1.7}, 585 240`} stroke={SKY} strokeWidth="2.5" fill="none" markerEnd="url(#ah-fl)" />
    ))}
    <circle cx="430" cy="240" r="26" fill={PANEL2} stroke={ROSE} strokeWidth="2.5" />
    <text x="430" y="248" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>+</text>
    <circle cx="610" cy="240" r="26" fill={PANEL2} stroke={SKY} strokeWidth="2.5" />
    <text x="610" y="248" textAnchor="middle" fontSize="21" fontWeight="700" fill={SKY}>−</text>
    <circle cx="520" cy="240" r="11" fill={PANEL} stroke={COPPER} strokeWidth="2" />
    <text x="520" y="245" textAnchor="middle" fontSize="13" fontWeight="700" fill={COPPER}>+</text>
    <text x="520" y="282" textAnchor="middle" fontSize="15" fill={COPPER}>test charge +q₀ feels F = q₀·E</text>
    <text x="520" y="386" textAnchor="middle" fontSize="16" fill={DIM}>lines run from + to −</text>
    <text x="360" y="424" textAnchor="middle" fontSize="16" fill={COPPER}>Where lines are packed close together the field is strong; spread out = weak.</text>
    <FormulaPanel
      y={440}
      header="FORMULA — ELECTRIC FIELD"
      lines={[
        { t: 'E = F / q₀  —  force per unit positive test charge (N/C = V/m)', b: true },
        { t: 'Lesson model: F = 4.5 × 10⁻³ N, q₀ = 1.5 × 10⁻⁶ C → E = 3000 V/m', c: DIM },
        { t: 'Around one charge: E = k · Q / r² — the same 1/r² fall-off as Coulomb\u2019s law.', c: DIM },
      ]}
    />
  </Svg>
);

export const ParallelPlatesDiagram: React.FC = () => (
  <Svg title="Uniform field between parallel plates, and the Faraday cage" h={576}>
    <Arrow id="ah-pp" color={COPPER} />
    <Title>A uniform field, and a field-free box</Title>
    <rect x="56" y="96" width="330" height="26" rx="6" fill={ROSE} opacity="0.9" />
    <text x="221" y="86" textAnchor="middle" fontSize="17" fill={ROSE}>+ + + plate at +V + + +</text>
    <rect x="56" y="300" width="330" height="26" rx="6" fill={SKY} opacity="0.9" />
    <text x="221" y="352" textAnchor="middle" fontSize="17" fill={SKY}>− − − plate at 0 V − − −</text>
    {[100, 168, 236, 304].map((x) => (
      <path key={x} d={`M${x} 136 V284`} stroke={COPPER} strokeWidth="3" markerEnd="url(#ah-pp)" />
    ))}
    <circle cx="221" cy="212" r="15" fill={PANEL2} stroke={ROSE} strokeWidth="2" />
    <text x="221" y="219" textAnchor="middle" fontSize="16" fontWeight="700" fill={ROSE}>+q</text>
    <text x="330" y="200" fontSize="15" fill={DIM}>pushed down</text>
    <text x="330" y="222" fontSize="15" fill={DIM}>by F = q · E</text>
    <text x="221" y="392" textAnchor="middle" fontSize="16" fill={INK}>Evenly spaced lines = same E everywhere</text>
    {/* Faraday cage */}
    <text x="565" y="86" textAnchor="middle" fontSize="18" fontWeight="700" fill={COPPER}>FARADAY CAGE</text>
    <rect x="460" y="100" width="210" height="196" rx="10" fill={PANEL} stroke={COPPER} strokeWidth="3" strokeDasharray="10 6" />
    <rect x="520" y="166" width="90" height="60" rx="8" fill={PANEL2} stroke={GREEN} strokeWidth="2" />
    <text x="565" y="193" textAnchor="middle" fontSize="16" fill={GREEN}>circuit</text>
    <text x="565" y="215" textAnchor="middle" fontSize="16" fill={GREEN}>safe inside</text>
    <text x="565" y="330" textAnchor="middle" fontSize="16" fill={INK}>E = 0 inside a closed conductor</text>
    <text x="565" y="354" textAnchor="middle" fontSize="16" fill={DIM}>charges stay on the outer surface</text>
    <text x="565" y="378" textAnchor="middle" fontSize="16" fill={DIM}>— the shield around sensitive circuits</text>
    <FormulaPanel
      y={420}
      header="FORMULA — UNIFORM FIELD BETWEEN PLATES"
      lines={[
        { t: 'E = V / d  —  plate voltage divided by plate separation', b: true },
        { t: 'Lesson example (MOSFET gate oxide): E = 1.05 V / 1.20 nm = 8.75 × 10⁸ V/m', c: DIM },
        { t: '= 8.75 MV/cm — 87.5% of SiO₂ breakdown (10.0 MV/cm): safe, but close.', c: DIM },
      ]}
    />
  </Svg>
);
