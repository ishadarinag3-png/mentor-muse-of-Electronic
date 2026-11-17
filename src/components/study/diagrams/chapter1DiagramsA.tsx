import React from 'react';

/**
 * Chapter 1 original SVG diagrams — Lessons 1–5.
 * Drawn in code for the Visual-First Teaching Standard: standard symbols,
 * labelled parts, colour coding. Dark-theme palette to match the reader.
 * viewBox is 720 wide; font sizes >= 17 keep labels readable at phone width.
 */
const INK = '#e2e8f0';
const DIM = '#94a3b8';
const SKY = '#38bdf8';
const AMBER = '#fbbf24';
const GREEN = '#34d399';
const ROSE = '#fb7185';
const VIOLET = '#a78bfa';
const PANEL = '#1e293b';
const LINE = '#64748b';

const Svg: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <svg viewBox="0 0 720 420" className="w-full h-auto" role="img" aria-label={title}>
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

/* ---------------- Lesson 1 ---------------- */

export const EnergyCycleDiagram: React.FC = () => (
  <Svg title="Energy conversion cycle in a circuit">
    <Arrow id="ah-ec" />
    {/* wires */}
    <path d="M190 120 H530" stroke={SKY} strokeWidth="4" fill="none" markerEnd="url(#ah-ec)" />
    <path d="M530 320 H190" stroke={LINE} strokeWidth="4" fill="none" markerEnd="url(#ah-ec)" />
    <path d="M150 120 V320" stroke={LINE} strokeWidth="4" fill="none" />
    <path d="M570 120 V320" stroke={LINE} strokeWidth="4" fill="none" />
    {/* source */}
    <rect x="30" y="150" width="160" height="140" rx="14" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="110" y="195" textAnchor="middle" fontSize="22" fontWeight="700" fill={AMBER}>SOURCE</text>
    <text x="110" y="225" textAnchor="middle" fontSize="16" fill={INK}>Battery / solar cell</text>
    <text x="110" y="252" textAnchor="middle" fontSize="16" fill={DIM}>separates charges,</text>
    <text x="110" y="274" textAnchor="middle" fontSize="16" fill={DIM}>lifts their energy</text>
    {/* load */}
    <rect x="530" y="150" width="160" height="140" rx="14" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="610" y="195" textAnchor="middle" fontSize="22" fontWeight="700" fill={GREEN}>LOAD</text>
    <text x="610" y="225" textAnchor="middle" fontSize="16" fill={INK}>LED · resistor · motor</text>
    <text x="610" y="252" textAnchor="middle" fontSize="16" fill={DIM}>energy converted to</text>
    <text x="610" y="274" textAnchor="middle" fontSize="16" fill={DIM}>light · heat · motion</text>
    {/* wire labels */}
    <text x="365" y="100" textAnchor="middle" fontSize="19" fill={SKY}>charges travel at HIGH potential energy →</text>
    <text x="365" y="352" textAnchor="middle" fontSize="19" fill={DIM}>← charges return at LOW energy, ready to be lifted again</text>
    <text x="360" y="222" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Charges are never used up —</text>
    <text x="360" y="248" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>only their energy is delivered</text>
  </Svg>
);

export const DriftVsFieldDiagram: React.FC = () => (
  <Svg title="Electron drift versus field propagation">
    <Arrow id="ah-df" color={ROSE} />
    <text x="30" y="40" fontSize="20" fontWeight="700" fill={INK}>No battery connected</text>
    <rect x="30" y="60" width="660" height="90" rx="10" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {[90, 170, 250, 330, 410, 490, 570, 640].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={105} r="11" fill={ROSE} />
        <text x={x} y={111} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">−</text>
        <path d={`M${x} ${84} l${i % 2 ? 12 : -12} ${i % 3 ? -8 : 8}`} stroke={DIM} strokeWidth="2" fill="none" />
      </g>
    ))}
    <text x="30" y="180" fontSize="18" fill={DIM}>Electrons jiggle randomly (thermal motion) — net movement: zero, no current.</text>
    <text x="30" y="240" fontSize="20" fontWeight="700" fill={INK}>Battery connected</text>
    <rect x="30" y="260" width="660" height="90" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2" />
    {[100, 200, 300, 400, 500, 600].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={305} r="11" fill={ROSE} />
        <text x={x} y={311} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">−</text>
        <path d={`M${x - 16} 305 H${x - 34}`} stroke={ROSE} strokeWidth="2.5" markerEnd="url(#ah-df)" />
      </g>
    ))}
    <text x="30" y="382" fontSize="17" fill={INK}>Each electron drifts slowly (∼0.1 mm/s) — but the electric field that pushes them</text>
    <text x="30" y="406" fontSize="17" fill={INK}>spreads through the wire at ∼0.7 × the speed of light, so the lamp lights at once.</text>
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
        return <circle key={`${si}-${k}`} cx={x} cy={y} r={outer ? 9 : 6} fill={outer ? AMBER : '#64748b'} stroke="#0f172a" strokeWidth="1.5" />;
      })
    )}
    <circle cx={cx} cy={cy} r="26" fill={color} />
    <text x={cx} y={cy + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill="#0f172a">{z}</text>
  </g>
);

export const AtomShellsDiagram: React.FC = () => (
  <Svg title="Copper and silicon atoms: electron shells compared">
    <text x="180" y="34" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>COPPER (conductor)</text>
    <ShellAtom cx={180} cy={205} z="+29" shells={[2, 8, 18, 1]} radii={[46, 78, 108, 138]} color={AMBER} />
    <text x="180" y="378" textAnchor="middle" fontSize="18" fill={AMBER}>1 valence electron, far from nucleus</text>
    <text x="180" y="402" textAnchor="middle" fontSize="18" fill={DIM}>loosely held → escapes easily → current</text>
    <text x="545" y="34" textAnchor="middle" fontSize="21" fontWeight="700" fill={INK}>SILICON (semiconductor)</text>
    <ShellAtom cx={545} cy={205} z="+14" shells={[2, 8, 4]} radii={[52, 92, 132]} color={SKY} />
    <text x="545" y="378" textAnchor="middle" fontSize="18" fill={SKY}>4 valence electrons</text>
    <text x="545" y="402" textAnchor="middle" fontSize="18" fill={DIM}>locked into shared covalent bonds</text>
  </Svg>
);

export const FreeElectronDiagram: React.FC = () => (
  <Svg title="How copper gets its free electrons">
    <Arrow id="ah-fe" />
    {['1', '2', '3'].map((n, i) => (
      <g key={n}>
        <circle cx={70 + i * 245} cy="52" r="17" fill={SKY} />
        <text x={70 + i * 245} y={59} textAnchor="middle" fontSize="19" fontWeight="700" fill="#0f172a">{n}</text>
      </g>
    ))}
    <text x="70" y="95" textAnchor="middle" fontSize="18" fill={INK}>One copper atom</text>
    <text x="315" y="95" textAnchor="middle" fontSize="18" fill={INK}>Atoms lock into a lattice</text>
    <text x="560" y="95" textAnchor="middle" fontSize="18" fill={INK}>The “electron sea”</text>
    {/* stage 1 */}
    <circle cx="70" cy="215" r="52" fill="none" stroke={LINE} strokeWidth="1.6" strokeDasharray="4 4" />
    <circle cx="70" cy="215" r="20" fill={AMBER} />
    <circle cx="70" cy="163" r="9" fill={AMBER} stroke="#0f172a" strokeWidth="1.5" />
    <text x="100" y="310" textAnchor="middle" fontSize="17" fill={DIM}>outer electron barely held</text>
    <path d="M140 215 H215" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-fe)" />
    {/* stage 2 */}
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <circle key={`${r}${c}`} cx={262 + c * 52} cy={163 + r * 52} r="17" fill={PANEL} stroke={AMBER} strokeWidth="2" />
      ))
    )}
    <circle cx="340" cy="215" r="8" fill={ROSE} />
    <text x="315" y="345" textAnchor="middle" fontSize="17" fill={DIM}>outer electrons detach</text>
    <path d="M385 215 H460" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-fe)" />
    {/* stage 3 */}
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <circle key={`${r}${c}`} cx={507 + c * 52} cy={163 + r * 52} r="17" fill={PANEL} stroke={AMBER} strokeWidth="2" />
      ))
    )}
    {[485, 540, 595, 515, 570, 500, 620].map((x, i) => (
      <circle key={i} cx={x} cy={150 + (i % 4) * 38} r="7" fill={ROSE} />
    ))}
    <text x="560" y="345" textAnchor="middle" fontSize="17" fill={DIM}>≈1 free electron per atom,</text>
    <text x="560" y="368" textAnchor="middle" fontSize="17" fill={DIM}>shared by the whole metal</text>
    <text x="360" y="408" textAnchor="middle" fontSize="18" fill={INK}>That roaming electron sea is why metals conduct so well.</text>
  </Svg>
);

/* ---------------- Lesson 3 ---------------- */

export const ChargeQuantizationDiagram: React.FC = () => (
  <Svg title="Charge is quantized in units of e">
    <text x="30" y="42" fontSize="20" fontWeight="700" fill={INK}>Charge comes in identical packets</text>
    {[0, 1, 2, 3, 4].map((n) => (
      <g key={n}>
        <rect x={40 + n * 62} y={330 - n * 48} width="52" height={30 + n * 48} fill={n === 0 ? PANEL : SKY} opacity={n === 0 ? 1 : 0.35 + n * 0.16} stroke={SKY} strokeWidth="1.5" />
        <text x={66 + n * 62} y={356} textAnchor="middle" fontSize="17" fill={INK}>{n === 0 ? '0' : `${n}e`}</text>
      </g>
    ))}
    <text x="40" y="392" fontSize="17" fill={DIM}>Every charge is a whole number × e.</text>
    <text x="395" y="42" fontSize="20" fontWeight="700" fill={INK}>How big is one coulomb?</text>
    <rect x="395" y="70" width="290" height="180" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    {Array.from({ length: 48 }).map((_, i) => (
      <circle key={i} cx={420 + (i % 8) * 33} cy={100 + Math.floor(i / 8) * 24} r="6" fill={ROSE} />
    ))}
    <text x="540" y="282" textAnchor="middle" fontSize="18" fill={INK}>1 C = charge of 6.24 × 10¹⁸ electrons</text>
    <text x="395" y="330" fontSize="18" fill={DIM}>e = 1.602 × 10⁻¹⁹ C — the charge of</text>
    <text x="395" y="356" fontSize="18" fill={DIM}>one electron (−e) or one proton (+e).</text>
    <text x="545" y="392" textAnchor="middle" fontSize="17" fill={AMBER}>Charge is conserved — only ever moved.</text>
  </Svg>
);

export const ChargingProcessDiagram: React.FC = () => (
  <Svg title="Three ways to charge an object">
    <Arrow id="ah-cp" />
    {[
      { n: '1', t: 'FRICTION', d: 'Rubbing moves electrons', d2: 'from one material to another' },
      { n: '2', t: 'CONTACT', d: 'Touching shares the charge', d2: 'between the two objects' },
      { n: '3', t: 'INDUCTION', d: 'A nearby charge pulls charges', d2: 'apart — with no touching at all' },
    ].map((p, i) => (
      <g key={p.n}>
        <circle cx={70 + i * 245} cy="46" r="17" fill={SKY} />
        <text x={70 + i * 245} y={53} textAnchor="middle" fontSize="19" fontWeight="700" fill="#0f172a">{p.n}</text>
        <text x={70 + i * 245} y={92} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{p.t}</text>
      </g>
    ))}
    {/* friction */}
    <rect x="30" y="130" width="130" height="26" rx="13" fill={ROSE} />
    <text x="95" y="178" textAnchor="middle" fontSize="17" fill={ROSE}>rod gains e⁻ → −</text>
    <rect x="30" y="200" width="130" height="40" rx="8" fill={PANEL} stroke={LINE} strokeWidth="2" />
    <text x="95" y="226" textAnchor="middle" fontSize="17" fill={SKY}>cloth loses e⁻ → +</text>
    {/* contact */}
    <circle cx="290" cy="150" r="16" fill={ROSE} />
    <path d="M310 150 H345" stroke={SKY} strokeWidth="3" markerEnd="url(#ah-cp)" />
    <circle cx="385" cy="150" r="30" fill={PANEL} stroke={INK} strokeWidth="2" />
    <text x="385" y="205" textAnchor="middle" fontSize="17" fill={DIM}>neutral sphere</text>
    <circle cx="385" cy="245" r="30" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="385" y="252" textAnchor="middle" fontSize="17" fill={ROSE}>now −</text>
    {/* induction */}
    <rect x="520" y="120" width="26" height="120" rx="13" fill={ROSE} />
    <circle cx="625" cy="180" r="48" fill={PANEL} stroke={INK} strokeWidth="2" />
    <text x="592" y="186" fontSize="20" fill={SKY}>+</text>
    <text x="648" y="186" fontSize="20" fill={ROSE}>−</text>
    <text x="625" y="262" textAnchor="middle" fontSize="17" fill={DIM}>charges separate inside</text>
    <text x="360" y="330" textAnchor="middle" fontSize="18" fill={DIM}>Friction: balloon on hair · Contact: touching a charged rod to a sphere</text>
    <text x="360" y="356" textAnchor="middle" fontSize="18" fill={DIM}>Induction: how a charged comb attracts neutral paper bits</text>
    <text x="360" y="396" textAnchor="middle" fontSize="18" fill={AMBER}>In every case the total charge before = total charge after.</text>
  </Svg>
);

/* ---------------- Lesson 4 ---------------- */

export const CoulombForcesDiagram: React.FC = () => (
  <Svg title="Coulomb forces between two charges">
    <Arrow id="ah-cf" color={ROSE} />
    <Arrow id="ah-cf2" color={GREEN} />
    <text x="30" y="40" fontSize="20" fontWeight="700" fill={INK}>Like charges REPEL</text>
    <circle cx="200" cy="105" r="30" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="200" y="113" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROSE}>+q₁</text>
    <circle cx="520" cy="105" r="30" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="520" y="113" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROSE}>+q₂</text>
    <path d="M165 105 H80" stroke={ROSE} strokeWidth="4" markerEnd="url(#ah-cf)" />
    <path d="M555 105 H640" stroke={ROSE} strokeWidth="4" markerEnd="url(#ah-cf)" />
    <path d="M200 155 H520" stroke={DIM} strokeWidth="2" strokeDasharray="6 5" />
    <text x="360" y="182" textAnchor="middle" fontSize="18" fill={DIM}>distance r</text>
    <text x="30" y="248" fontSize="20" fontWeight="700" fill={INK}>Unlike charges ATTRACT</text>
    <circle cx="200" cy="310" r="30" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="200" y="318" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROSE}>+q₁</text>
    <circle cx="520" cy="310" r="30" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="520" y="318" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>−q₂</text>
    <path d="M235 310 H330" stroke={GREEN} strokeWidth="4" markerEnd="url(#ah-cf2)" />
    <path d="M485 310 H390" stroke={GREEN} strokeWidth="4" markerEnd="url(#ah-cf2)" />
    <text x="360" y="382" textAnchor="middle" fontSize="20" fill={INK}>F = k · q₁ · q₂ / r²        k = 8.99 × 10⁹ N·m²/C²</text>
    <text x="360" y="408" textAnchor="middle" fontSize="16" fill={DIM}>The two forces are equal in size, opposite in direction — Newton's third law.</text>
  </Svg>
);

export const InverseSquareDiagram: React.FC = () => (
  <Svg title="The inverse-square law">
    <path d="M90 350 H660" stroke={LINE} strokeWidth="2.5" />
    <path d="M90 350 V50" stroke={LINE} strokeWidth="2.5" />
    <text x="660" y="382" textAnchor="end" fontSize="18" fill={INK}>distance r →</text>
    <text x="60" y="60" fontSize="18" fill={INK}>F</text>
    <path d="M95 90 C 200 200, 300 300, 640 338" stroke={AMBER} strokeWidth="4" fill="none" />
    {[
      { x: 130, y: 118, l: 'r → F' },
      { x: 225, y: 268, l: '2r → F/4' },
      { x: 330, y: 312, l: '3r → F/9' },
    ].map((p, i) => (
      <g key={i}>
        <circle cx={p.x} cy={p.y} r="7" fill={AMBER} stroke="#0f172a" strokeWidth="2" />
        <text x={p.x + 14} y={p.y - 10} fontSize="18" fill={INK}>{p.l}</text>
      </g>
    ))}
    <text x="360" y="415" textAnchor="middle" fontSize="19" fill={AMBER}>Double the distance → only ¼ of the force. Triple it → 1⁄9.</text>
  </Svg>
);

/* ---------------- Lesson 5 ---------------- */

export const FieldLinesDiagram: React.FC = () => (
  <Svg title="Electric field lines">
    <Arrow id="ah-fl" />
    <text x="170" y="38" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Single + charge</text>
    {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
      const a = (deg * Math.PI) / 180;
      const x1 = 170 + 34 * Math.cos(a), y1 = 215 + 34 * Math.sin(a);
      const x2 = 170 + 105 * Math.cos(a), y2 = 215 + 105 * Math.sin(a);
      return <path key={deg} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={SKY} strokeWidth="2.5" markerEnd="url(#ah-fl)" />;
    })}
    <circle cx="170" cy="215" r="26" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="170" y="223" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>+</text>
    <text x="170" y="368" textAnchor="middle" fontSize="17" fill={DIM}>lines point away from +</text>
    <text x="520" y="38" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>A + / − pair (dipole)</text>
    {[-52, -26, 0, 26, 52].map((dy) => (
      <path key={dy} d={`M455 215 C 490 ${215 + dy * 1.7}, 550 ${215 + dy * 1.7}, 585 215`} stroke={SKY} strokeWidth="2.5" fill="none" markerEnd="url(#ah-fl)" />
    ))}
    <circle cx="430" cy="215" r="26" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="430" y="223" textAnchor="middle" fontSize="21" fontWeight="700" fill={ROSE}>+</text>
    <circle cx="610" cy="215" r="26" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="610" y="223" textAnchor="middle" fontSize="21" fontWeight="700" fill={SKY}>−</text>
    <text x="520" y="368" textAnchor="middle" fontSize="17" fill={DIM}>lines run from + to −</text>
    <text x="360" y="408" textAnchor="middle" fontSize="18" fill={AMBER}>Where lines are packed close together, the field is strong; spread out = weak.</text>
  </Svg>
);

export const ParallelPlatesDiagram: React.FC = () => (
  <Svg title="Uniform field between parallel plates, and the Faraday cage">
    <Arrow id="ah-pp" />
    <rect x="60" y="70" width="330" height="26" rx="6" fill={ROSE} opacity="0.85" />
    <text x="225" y="60" textAnchor="middle" fontSize="19" fill={ROSE}>+ + + plate at +V + + +</text>
    <rect x="60" y="290" width="330" height="26" rx="6" fill={SKY} opacity="0.85" />
    <text x="225" y="345" textAnchor="middle" fontSize="19" fill={SKY}>− − − plate at 0 V − − −</text>
    {[105, 175, 245, 315].map((x) => (
      <path key={x} d={`M${x} 110 V275`} stroke={AMBER} strokeWidth="3" markerEnd="url(#ah-pp)" />
    ))}
    <circle cx="225" cy="195" r="14" fill={PANEL} stroke={ROSE} strokeWidth="2" />
    <text x="225" y="202" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+q</text>
    <text x="225" y="385" textAnchor="middle" fontSize="18" fill={INK}>Uniform field: E = V / d everywhere between the plates</text>
    {/* Faraday cage */}
    <rect x="460" y="90" width="210" height="190" rx="10" fill="none" stroke={AMBER} strokeWidth="3" strokeDasharray="10 6" />
    <text x="565" y="70" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>FARADAY CAGE</text>
    <rect x="520" y="155" width="90" height="60" rx="8" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    <text x="565" y="182" textAnchor="middle" fontSize="16" fill={GREEN}>circuit</text>
    <text x="565" y="202" textAnchor="middle" fontSize="16" fill={GREEN}>safe inside</text>
    <text x="565" y="315" textAnchor="middle" fontSize="18" fill={INK}>E = 0 inside a closed</text>
    <text x="565" y="339" textAnchor="middle" fontSize="18" fill={INK}>conductor — charges stay</text>
    <text x="565" y="363" textAnchor="middle" fontSize="18" fill={INK}>on the outer surface</text>
  </Svg>
);
