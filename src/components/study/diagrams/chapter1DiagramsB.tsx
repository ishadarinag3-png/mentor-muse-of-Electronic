import React from 'react';

/** Chapter 1 original SVG diagrams — Lessons 6–9. See chapter1DiagramsA.tsx for style notes. */
const INK = '#e2e8f0';
const DIM = '#94a3b8';
const SKY = '#38bdf8';
const AMBER = '#fbbf24';
const GREEN = '#34d399';
const ROSE = '#fb7185';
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

/* ---------------- Lesson 6 ---------------- */

export const PotentialHillDiagram: React.FC = () => (
  <Svg title="Electric potential as a hill">
    <Arrow id="ah-ph" color={AMBER} />
    <path d="M40 350 C 200 350, 260 340, 340 210 C 400 115, 470 90, 680 90" stroke={LINE} strokeWidth="4" fill="none" />
    <circle cx="105" cy="338" r="17" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="105" y="345" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+q</text>
    <text x="105" y="392" textAnchor="middle" fontSize="18" fill={DIM}>low potential energy U</text>
    <path d="M140 320 C 220 290, 300 240, 350 190" stroke={AMBER} strokeWidth="4" fill="none" markerEnd="url(#ah-ph)" />
    <text x="215" y="255" fontSize="19" fill={AMBER}>external work pushes</text>
    <text x="215" y="279" fontSize="19" fill={AMBER}>the charge “uphill”</text>
    <circle cx="520" cy="82" r="17" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <text x="520" y="89" textAnchor="middle" fontSize="17" fontWeight="700" fill={ROSE}>+q</text>
    <text x="520" y="48" textAnchor="middle" fontSize="18" fill={INK}>high potential energy U</text>
    <path d="M430 300 V120" stroke={DIM} strokeWidth="2" strokeDasharray="6 5" />
    <text x="442" y="215" fontSize="18" fill={DIM}>height gained ↔ ΔV</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fill={INK}>Moving a charge against the field stores energy: ΔU = q · ΔV.</text>
    <text x="360" y="414" textAnchor="middle" fontSize="17" fill={DIM}>Release it, and the field does that work back for you.</text>
  </Svg>
);

export const CapacitorChargingDiagram: React.FC = () => (
  <Svg title="Energy stored in a charging capacitor">
    <path d="M110 340 H470" stroke={LINE} strokeWidth="2.5" />
    <path d="M110 340 V60" stroke={LINE} strokeWidth="2.5" />
    <text x="470" y="368" textAnchor="end" fontSize="18" fill={INK}>charge Q →</text>
    <text x="76" y="66" fontSize="18" fill={INK}>V</text>
    <path d="M110 340 L440 90" stroke={SKY} strokeWidth="3.5" />
    <path d="M110 340 L440 90 L440 340 Z" fill={AMBER} opacity="0.3" />
    <text x="300" y="265" fontSize="19" fontWeight="700" fill={AMBER}>area = stored energy</text>
    <text x="300" y="290" fontSize="19" fontWeight="700" fill={AMBER}>U = ½ · Q · V = ½ · C · V²</text>
    <text x="120" y="90" fontSize="17" fill={DIM}>voltage rises as</text>
    <text x="120" y="112" fontSize="17" fill={DIM}>charge accumulates</text>
    {/* mini plate stages */}
    <text x="565" y="80" textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>On the plates</text>
    {[0, 1, 2].map((s) => (
      <g key={s}>
        <rect x={505 + s * 8} y={110 + s * 78} width="120" height="10" fill={ROSE} opacity="0.9" />
        <rect x={505 + s * 8} y={140 + s * 78} width="120" height="10" fill={SKY} opacity="0.9" />
        {Array.from({ length: 2 + s * 3 }).map((_, i) => (
          <text key={i} x={518 + i * 16} y={108 + s * 78} fontSize="15" fill={ROSE}>+</text>
        ))}
        {Array.from({ length: 2 + s * 3 }).map((_, i) => (
          <text key={i} x={518 + i * 16} y={166 + s * 78} fontSize="15" fill={SKY}>−</text>
        ))}
      </g>
    ))}
    <text x="565" y="368" textAnchor="middle" fontSize="17" fill={DIM}>more charge → stronger field → more stored energy</text>
    <text x="290" y="408" textAnchor="middle" fontSize="18" fill={INK}>The ½ appears because voltage grows from 0 as charging proceeds.</text>
  </Svg>
);

/* ---------------- Lesson 7 ---------------- */

export const VoltageStaircaseDiagram: React.FC = () => (
  <Svg title="Node voltages in a divider, as a staircase">
    <Arrow id="ah-vs" />
    {/* circuit left */}
    <rect x="52" y="86" width="66" height="86" rx="8" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="85" y="122" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>24 V</text>
    <text x="85" y="146" textAnchor="middle" fontSize="15" fill={DIM}>supply</text>
    <path d="M118 110 H210" stroke={INK} strokeWidth="3" />
    <circle cx="210" cy="110" r="6" fill={SKY} />
    <text x="210" y="88" textAnchor="middle" fontSize="18" fill={SKY}>Node A · 24 V</text>
    <path d="M210 110 V150" stroke={INK} strokeWidth="3" />
    <path d="M210 150 l-14 12 l28 12 l-28 12 l28 12 l-28 12 l14 12" stroke={INK} strokeWidth="3" fill="none" />
    <text x="248" y="196" fontSize="17" fill={INK}>R1 — drops 16 V</text>
    <path d="M210 222 V262" stroke={INK} strokeWidth="3" />
    <circle cx="210" cy="262" r="6" fill={SKY} />
    <text x="210" y="292" textAnchor="middle" fontSize="18" fill={SKY}>Node B · 8 V</text>
    <path d="M210 262 V300" stroke={INK} strokeWidth="3" />
    <path d="M210 300 l-14 12 l28 12 l-28 12 l28 12 l-14 10" stroke={INK} strokeWidth="3" fill="none" />
    <text x="248" y="338" fontSize="17" fill={INK}>R2 — drops 8 V</text>
    <path d="M210 358 V382" stroke={INK} strokeWidth="3" />
    <path d="M182 382 H238 M192 392 H228 M202 402 H218" stroke={INK} strokeWidth="3" />
    <text x="120" y="398" fontSize="17" fill={DIM}>GND · 0 V</text>
    {/* staircase right */}
    <text x="540" y="60" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>The same voltages as steps</text>
    <path d="M420 130 H540 V238 H660" stroke={AMBER} strokeWidth="4" fill="none" />
    <text x="480" y="118" textAnchor="middle" fontSize="18" fill={AMBER}>24 V</text>
    <text x="600" y="226" textAnchor="middle" fontSize="18" fill={AMBER}>8 V</text>
    <path d="M660 238 V330" stroke={AMBER} strokeWidth="4" />
    <text x="600" y="360" textAnchor="middle" fontSize="18" fill={DIM}>0 V (ground)</text>
    <path d="M548 140 V228" stroke={ROSE} strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#ah-vs)" />
    <text x="556" y="190" fontSize="17" fill={ROSE}>−16 V across R1</text>
    <path d="M668 248 V320" stroke={ROSE} strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#ah-vs)" />
    <text x="600" y="290" fontSize="17" fill={ROSE}>−8 V across R2</text>
    <text x="360" y="396" textAnchor="middle" fontSize="17" fill={INK}>Voltage is always a DIFFERENCE between two points —</text>
    <text x="360" y="418" textAnchor="middle" fontSize="17" fill={INK}>never a property of one point alone.</text>
  </Svg>
);

export const VoltmeterDiagram: React.FC = () => (
  <Svg title="Measuring voltage with a voltmeter">
    <rect x="60" y="150" width="60" height="100" rx="8" fill={PANEL} stroke={AMBER} strokeWidth="2" />
    <text x="90" y="195" textAnchor="middle" fontSize="17" fontWeight="700" fill={AMBER}>9 V</text>
    <text x="90" y="218" textAnchor="middle" fontSize="15" fill={DIM}>battery</text>
    <path d="M120 170 H300" stroke={INK} strokeWidth="3" />
    <path d="M120 230 H300" stroke={INK} strokeWidth="3" />
    {/* lamp */}
    <circle cx="330" cy="200" r="34" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <path d="M310 182 L350 218 M350 182 L310 218" stroke={AMBER} strokeWidth="2.5" />
    <text x="330" y="262" textAnchor="middle" fontSize="17" fill={INK}>lamp</text>
    <path d="M364 185 H470 V170" stroke={INK} strokeWidth="3" fill="none" />
    <path d="M364 215 H470 V230" stroke={INK} strokeWidth="3" fill="none" />
    {/* voltmeter */}
    <circle cx="560" cy="200" r="42" fill={PANEL} stroke={SKY} strokeWidth="3" />
    <text x="560" y="210" textAnchor="middle" fontSize="26" fontWeight="700" fill={SKY}>V</text>
    <path d="M470 170 H518" stroke={ROSE} strokeWidth="3.5" />
    <path d="M470 230 H518" stroke={INK} strokeWidth="3.5" />
    <text x="480" y="152" fontSize="17" fill={ROSE}>red probe → higher point</text>
    <text x="480" y="262" fontSize="17" fill={DIM}>black probe → lower point</text>
    <text x="360" y="330" textAnchor="middle" fontSize="19" fill={INK}>A voltmeter connects ACROSS the component (in parallel).</text>
    <text x="360" y="360" textAnchor="middle" fontSize="18" fill={DIM}>It compares the potential of its two probes. Swap the probes and the</text>
    <text x="360" y="384" textAnchor="middle" fontSize="18" fill={DIM}>reading flips sign: +9 V becomes −9 V. Same voltage — different viewpoint.</text>
  </Svg>
);

/* ---------------- Lesson 8 ---------------- */

export const DrudeLatticeDiagram: React.FC = () => (
  <Svg title="Inside copper: ion lattice and free electrons">
    <Arrow id="ah-dl" color={ROSE} />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2, 3, 4, 5].map((c) => (
        <g key={`${r}-${c}`}>
          <circle cx={80 + c * 105} cy={80 + r * 78} r="24" fill={PANEL} stroke={AMBER} strokeWidth="2" />
          <text x={80 + c * 105} y={88 + r * 78} textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>Cu⁺</text>
        </g>
      ))
    )}
    <path d="M120 320 L200 250 L285 300 L370 235 L455 290 L540 240" stroke={ROSE} strokeWidth="3" fill="none" markerEnd="url(#ah-dl)" />
    {[[200, 250], [370, 235], [540, 240]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="10" fill={ROSE} />
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">−</text>
      </g>
    ))}
    {[[285, 300], [455, 290]].map(([x, y], i) => (
      <path key={i} d={`M${x - 10} ${y - 10} l20 20 M${x + 10} ${y - 10} l-20 20`} stroke={AMBER} strokeWidth="3" />
    ))}
    <text x="30" y="392" fontSize="17" fill={INK}>Cu⁺ ions form a fixed lattice — they only vibrate in place.</text>
    <text x="30" y="414" fontSize="17" fill={INK}>Free electrons wander; each collision ( ✕ ) turns their energy into heat.</text>
  </Svg>
);

export const DriftCollisionsDiagram: React.FC = () => (
  <Svg title="Random motion versus drift">
    <Arrow id="ah-dc" color={ROSE} />
    <text x="30" y="42" fontSize="20" fontWeight="700" fill={INK}>No field: random walk</text>
    <path d="M60 90 L120 130 L90 180 L160 210 L120 260 L190 290" stroke={DIM} strokeWidth="2.5" fill="none" />
    <circle cx="60" cy="90" r="8" fill={ROSE} />
    <circle cx="190" cy="290" r="8" fill={ROSE} />
    <text x="60" y="330" fontSize="17" fill={DIM}>fast thermal zigzag,</text>
    <text x="60" y="352" fontSize="17" fill={DIM}>ends near where it started</text>
    <text x="400" y="42" fontSize="20" fontWeight="700" fill={INK}>Field applied: zigzag + drift</text>
    <path d="M400 90 L455 125 L430 170 L495 195 L465 240 L540 262 L515 300 L600 320" stroke={ROSE} strokeWidth="2.5" fill="none" />
    <path d="M400 360 H640" stroke={ROSE} strokeWidth="3.5" markerEnd="url(#ah-dc)" />
    <text x="520" y="388" textAnchor="middle" fontSize="17" fill={ROSE}>net drift of the electron</text>
    <text x="400" y="130" fontSize="17" fill={DIM}>same collisions — but every</text>
    <text x="400" y="152" fontSize="17" fill={DIM}>segment leans one way</text>
    <text x="360" y="392" textAnchor="middle" fontSize="17" fill={INK}>Drift is tiny (∼0.1 mm/s), yet it IS the current.</text>
    <text x="360" y="414" textAnchor="middle" fontSize="17" fill={DIM}>Conventional current is drawn opposite to electron drift.</text>
  </Svg>
);

/* ---------------- Lesson 9 ---------------- */

export const PolarizationDiagram: React.FC = () => (
  <Svg title="Polarization of a dielectric">
    <Arrow id="ah-pz" />
    <text x="30" y="42" fontSize="20" fontWeight="700" fill={INK}>No field: atoms are symmetric</text>
    {[110, 250, 390, 530].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy="105" r="30" fill={PANEL} stroke={LINE} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={x} cy="105" r="11" fill={AMBER} />
        <text x={x} y={111} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">+</text>
      </g>
    ))}
    <text x="578" y="100" fontSize="16" fill={DIM}>electron cloud centred</text>
    <text x="578" y="122" fontSize="16" fill={DIM}>on the nucleus</text>
    <text x="30" y="196" fontSize="20" fontWeight="700" fill={INK}>Field applied: clouds shift, dipoles align</text>
    <path d="M30 232 H120" stroke={SKY} strokeWidth="3.5" markerEnd="url(#ah-pz)" />
    <text x="30" y="222" fontSize="17" fill={SKY}>E →</text>
    {[180, 320, 460, 600].map((x, i) => (
      <g key={i}>
        <ellipse cx={x - 8} cy="290" rx="38" ry="27" fill={PANEL} stroke={SKY} strokeWidth="2" strokeDasharray="5 4" />
        <circle cx={x + 8} cy="290" r="11" fill={AMBER} />
        <text x={x + 8} y={296} textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">+</text>
        <text x={x - 26} y={297} fontSize="17" fill={SKY}>−</text>
        <text x={x + 22} y={297} fontSize="17" fill={ROSE}>+</text>
      </g>
    ))}
    <text x="360" y="356" textAnchor="middle" fontSize="18" fill={INK}>Bound electrons cannot leave their atoms — the cloud only stretches.</text>
    <text x="360" y="382" textAnchor="middle" fontSize="18" fill={DIM}>Millions of aligned dipoles create an internal field opposing the applied one.</text>
    <text x="360" y="408" textAnchor="middle" fontSize="18" fill={AMBER}>That is why a dielectric raises a capacitor's capacitance.</text>
  </Svg>
);

export const BreakdownDiagram: React.FC = () => (
  <Svg title="Dielectric breakdown in three stages">
    {[
      { n: '1', t: 'Normal field', d: 'electrons stay bound;', d2: 'no current flows' },
      { n: '2', t: 'Very strong field', d: 'the field tears an electron', d2: 'free — ionisation begins' },
      { n: '3', t: 'Avalanche', d: 'freed electrons knock out', d2: 'more — a spark conducts' },
    ].map((p, i) => (
      <g key={p.n}>
        <circle cx={70 + i * 245} cy="44" r="17" fill={i === 2 ? ROSE : SKY} />
        <text x={70 + i * 245} y={51} textAnchor="middle" fontSize="19" fontWeight="700" fill="#0f172a">{p.n}</text>
        <text x={70 + i * 245} y={88} textAnchor="middle" fontSize="19" fontWeight="700" fill={INK}>{p.t}</text>
      </g>
    ))}
    {/* stage panels */}
    {[0, 1, 2].map((s) => (
      <rect key={s} x={25 + s * 240} y="115" width="215" height="150" rx="10" fill={PANEL} stroke={LINE} strokeWidth="2" />
    ))}
    {[70, 130, 190].map((x) => (
      <g key={x}>
        <circle cx={x} cy="190" r="16" fill="none" stroke={DIM} strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={x} cy="190" r="6" fill={AMBER} />
      </g>
    ))}
    <circle cx="330" cy="165" r="6" fill={AMBER} />
    <circle cx="395" cy="215" r="6" fill={AMBER} />
    <circle cx="360" cy="190" r="7" fill={ROSE} />
    <text x="360" y={196} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">−</text>
    <path d="M560 130 L600 175 L575 200 L625 250" stroke={AMBER} strokeWidth="4" fill="none" />
    <circle cx="530" cy="150" r="6" fill={ROSE} />
    <circle cx="600" cy="230" r="6" fill={ROSE} />
    <circle cx="545" cy="245" r="6" fill={ROSE} />
    {[0, 1, 2].map((s) => (
      <g key={s}>
        <text x={132 + s * 240} y={300} textAnchor="middle" fontSize="17" fill={DIM}>{['electrons stay bound;', 'the field tears an electron', 'freed electrons knock out'][s]}</text>
        <text x={132 + s * 240} y={322} textAnchor="middle" fontSize="17" fill={DIM}>{['no current flows', 'free — ionisation begins', 'more — a spark conducts'][s]}</text>
      </g>
    ))}
    <text x="360" y="372" textAnchor="middle" fontSize="18" fill={INK}>Every insulator has a breakdown strength (V/m). Exceed it and the</text>
    <text x="360" y="396" textAnchor="middle" fontSize="18" fill={INK}>insulator becomes a conductor — often destructively, as in lightning.</text>
  </Svg>
);
