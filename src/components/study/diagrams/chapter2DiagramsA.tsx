import React from 'react';

/**
 * Chapter 2 original SVG diagrams — Lessons 1–4.
 * Drawn in code for the Visual-First Teaching Standard: standard symbols,
 * labelled parts, colour coding. Dark-theme palette to match the reader.
 * viewBox is 720 wide; font sizes >= 16 keep labels readable at phone width.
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

/* ---------------- Lesson 1: Charge as a circuit quantity ---------------- */

export const ChargeAccumulationDiagram: React.FC = () => (
  <Svg title="Charge accumulating on capacitor plates">
    <Arrow id="a2-l1d" />
    {/* battery */}
    <rect x="40" y="300" width="150" height="80" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="115" y="335" textAnchor="middle" fontSize="20" fontWeight="700" fill={AMBER}>SOURCE</text>
    <text x="115" y="362" textAnchor="middle" fontSize="16" fill={DIM}>pushes electrons</text>
    {/* plates */}
    <rect x="330" y="90" width="26" height="200" fill={SKY} />
    <rect x="430" y="90" width="26" height="200" fill={ROSE} />
    <text x="343" y="70" textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>+Q plate</text>
    <text x="443" y="70" textAnchor="middle" fontSize="20" fontWeight="700" fill={ROSE}>−Q plate</text>
    {['+', '+', '+', '+', '+'].map((s, i) => (
      <text key={i} x="318" y={125 + i * 38} textAnchor="middle" fontSize="24" fontWeight="700" fill={SKY}>{s}</text>
    ))}
    {['−', '−', '−', '−', '−'].map((s, i) => (
      <text key={i} x="472" y={125 + i * 38} textAnchor="middle" fontSize="24" fontWeight="700" fill={ROSE}>{s}</text>
    ))}
    {/* wires + electron flow */}
    <path d="M190 340 H300 V290" stroke={LINE} strokeWidth="4" fill="none" />
    <path d="M486 290 V340 H560" stroke={LINE} strokeWidth="4" fill="none" />
    <path d="M250 340 H292" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l1d)" />
    <text x="255" y="322" fontSize="16" fill={ROSE}>electrons flow in</text>
    <text x="520" y="200" fontSize="18" fill={INK}>Every electron that lands here</text>
    <text x="520" y="226" fontSize="18" fill={INK}>leaves one + charge behind there.</text>
    <text x="520" y="262" fontSize="18" fontWeight="700" fill={GREEN}>Net charge of the pair: still zero</text>
    <text x="520" y="300" fontSize="17" fill={DIM}>Charge is never created —</text>
    <text x="520" y="324" fontSize="17" fill={DIM}>only separated and counted.</text>
    <text x="115" y="55" fontSize="18" fill={DIM}>1 coulomb = 6.24 × 10¹⁸ electrons</text>
  </Svg>
);

export const ChargeCountingDiagram: React.FC = () => (
  <Svg title="Counting charge through a counting plane">
    <Arrow id="a2-l1p" />
    {/* wire */}
    <rect x="60" y="150" width="600" height="90" fill={PANEL} stroke={LINE} strokeWidth="2.5" />
    {/* counting plane */}
    <line x1="400" y1="120" x2="400" y2="270" stroke={AMBER} strokeWidth="4" strokeDasharray="10 7" />
    <text x="400" y="100" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>COUNTING PLANE</text>
    {/* electrons */}
    {[110, 180, 250, 320].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">e−</text>
      </g>
    ))}
    {[470, 540].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={GREEN} />
        <text x={x} y={202} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">✓</text>
      </g>
    ))}
    <path d="M90 195 H640" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a2-l1p)" opacity="0.65" />
    <text x="360" y="300" textAnchor="middle" fontSize="19" fill={INK}>Charge that passed = current × time</text>
    <rect x="150" y="325" width="420" height="60" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="363" textAnchor="middle" fontSize="21" fontWeight="700" fill={SKY}>ΔQ = I × Δt = 2 A × 3 s = 6 C</text>
    <text x="360" y="52" textAnchor="middle" fontSize="18" fill={DIM}>Count what crosses the plane — that count IS the transferred charge</text>
  </Svg>
);

/* ---------------- Lesson 2: Electric current ---------------- */

export const CurrentCrossSectionDiagram: React.FC = () => (
  <Svg title="Current as charge per second through a cross-section">
    <Arrow id="a2-l2d" />
    <rect x="60" y="140" width="600" height="110" fill={PANEL} stroke={LINE} strokeWidth="2.5" />
    <line x1="360" y1="105" x2="360" y2="285" stroke={AMBER} strokeWidth="4" strokeDasharray="10 7" />
    <text x="360" y="85" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>CROSS-SECTION</text>
    {[120, 190, 260].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">e−</text>
      </g>
    ))}
    {[430, 500, 570].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={195} r="17" fill={ROSE} />
        <text x={x} y={202} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">e−</text>
      </g>
    ))}
    <path d="M85 195 H635" stroke={SKY} strokeWidth="3.5" markerEnd="url(#a2-l2d)" opacity="0.6" />
    <rect x="90" y="305" width="540" height="80" rx="12" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="360" y="338" textAnchor="middle" fontSize="20" fill={INK}>0.5 C crosses in 0.25 s</text>
    <text x="360" y="368" textAnchor="middle" fontSize="21" fontWeight="700" fill={SKY}>I = ΔQ / Δt = 0.5 / 0.25 = 2 A</text>
    <text x="360" y="45" textAnchor="middle" fontSize="18" fill={DIM}>Current is a RATE: how much charge passes per second</text>
  </Svg>
);

export const CurrentDirectionsDiagram: React.FC = () => (
  <Svg title="Conventional current versus electron flow in one loop">
    <Arrow id="a2-l2p-sky" />
    <Arrow id="a2-l2p-rose" color={ROSE} />
    {/* loop */}
    <rect x="150" y="110" width="420" height="180" fill="none" stroke={LINE} strokeWidth="4" />
    {/* battery */}
    <rect x="105" y="160" width="90" height="80" rx="10" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="150" y="195" textAnchor="middle" fontSize="19" fontWeight="700" fill={AMBER}>+</text>
    <text x="150" y="222" textAnchor="middle" fontSize="16" fill={DIM}>source</text>
    {/* load */}
    <rect x="525" y="160" width="90" height="80" rx="10" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="570" y="195" textAnchor="middle" fontSize="17" fontWeight="700" fill={GREEN}>LOAD</text>
    <text x="570" y="220" textAnchor="middle" fontSize="15" fill={DIM}>lamp</text>
    {/* conventional arrows (clockwise) */}
    <path d="M250 110 H470" stroke={SKY} strokeWidth="5" markerEnd="url(#a2-l2p-sky)" />
    <path d="M570 240 V290" stroke={SKY} strokeWidth="5" markerEnd="url(#a2-l2p-sky)" />
    <text x="360" y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>CONVENTIONAL CURRENT I — out of +, clockwise</text>
    {/* electron arrows (counter-clockwise) */}
    <path d="M470 290 H250" stroke={ROSE} strokeWidth="5" markerEnd="url(#a2-l2p-rose)" />
    <path d="M150 240 V160" stroke={ROSE} strokeWidth="5" markerEnd="url(#a2-l2p-rose)" />
    <text x="360" y="330" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>ELECTRON FLOW e− — out of −, counter-clockwise</text>
    <text x="360" y="372" textAnchor="middle" fontSize="18" fill={INK}>One circuit, two descriptions — every calculation agrees.</text>
    <text x="360" y="398" textAnchor="middle" fontSize="16" fill={DIM}>Engineering uses conventional current everywhere.</text>
  </Svg>
);

/* ---------------- Lesson 3: Drift and signal propagation ---------------- */

export const TwoSpeedsDiagram: React.FC = () => (
  <Svg title="The two speeds in a wire: drift versus signal">
    <Arrow id="a2-l3d" />
    <text x="360" y="48" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>A 1-metre wire, the instant the switch closes</text>
    {/* signal track */}
    <rect x="60" y="90" width="600" height="56" rx="10" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <path d="M80 118 H620" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l3d)" />
    <text x="80" y="80" fontSize="18" fontWeight="700" fill={SKY}>ELECTRIC FIELD (the signal)</text>
    <text x="660" y="125" textAnchor="end" fontSize="17" fill={SKY}>≈ 2 × 10⁸ m/s → crosses in ≈ 5 ns</text>
    {/* drift track */}
    <rect x="60" y="215" width="600" height="56" rx="10" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    <circle cx="105" cy="243" r="14" fill={ROSE} />
    <text x="105" y="250" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">e−</text>
    <path d="M125 243 H165" stroke={ROSE} strokeWidth="4" markerEnd="url(#a2-l3d)" />
    <text x="80" y="205" fontSize="18" fontWeight="700" fill={ROSE}>EACH ELECTRON (the drift)</text>
    <text x="660" y="250" textAnchor="end" fontSize="17" fill={ROSE}>≈ 0.1 mm/s → 1 m would take ≈ 3 hours</text>
    <rect x="110" y="315" width="500" height="66" rx="12" fill={PANEL} stroke={GREEN} strokeWidth="2.5" />
    <text x="360" y="342" textAnchor="middle" fontSize="18" fill={GREEN}>The lamp lights at the SIGNAL's speed,</text>
    <text x="360" y="368" textAnchor="middle" fontSize="18" fill={GREEN}>because electrons everywhere start drifting at once.</text>
  </Svg>
);

export const SwitchSequenceDiagram: React.FC = () => (
  <Svg title="Three snapshots when a switch closes">
    <Arrow id="a2-l3p" />
    {/* snapshot 1 */}
    <text x="60" y="55" fontSize="18" fontWeight="700" fill={DIM}>1 · SWITCH OPEN</text>
    <rect x="60" y="70" width="600" height="52" fill={PANEL} stroke={LINE} strokeWidth="2" />
    {[130, 230, 330, 430, 530].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={96} r="12" fill={ROSE} />
        <text x={x} y={102} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">e−</text>
      </g>
    ))}
    <text x="660" y={102} textAnchor="end" fontSize="16" fill={DIM}>electrons jiggle randomly, no net flow</text>
    {/* snapshot 2 */}
    <text x="60" y="180" fontSize="18" fontWeight="700" fill={SKY}>2 · SWITCH CLOSES — FIELD RACES ALONG THE WIRE</text>
    <rect x="60" y="195" width="600" height="52" fill={PANEL} stroke={SKY} strokeWidth="2" />
    <path d="M75 221 H470" stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l3p)" />
    <path d="M480 208 L560 221 L480 234" stroke={AMBER} strokeWidth="4" fill="none" />
    <text x="660" y={227} textAnchor="end" fontSize="16" fill={SKY}>wavefront ≈ ⅔ c</text>
    {/* snapshot 3 */}
    <text x="60" y="305" fontSize="18" fontWeight="700" fill={GREEN}>3 · A MOMENT LATER — EVERY ELECTRON DRIFTS, SLOWLY</text>
    <rect x="60" y="320" width="600" height="52" fill={PANEL} stroke={GREEN} strokeWidth="2" />
    {[130, 230, 330, 430, 530].map((x, i) => (
      <g key={i}>
        <circle cx={x} cy={346} r="12" fill={ROSE} />
        <text x={x} y={352} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">e−</text>
        <path d={`M${x + 16} 346 H${x + 34}`} stroke={GREEN} strokeWidth="3.5" markerEnd="url(#a2-l3p)" />
      </g>
    ))}
    <text x="660" y={352} textAnchor="end" fontSize="16" fill={GREEN}>all drift together ≈ 0.1 mm/s</text>
    <text x="360" y="408" textAnchor="middle" fontSize="17" fill={INK}>The field is the starting gun; the electrons are the runners.</text>
  </Svg>
);

/* ---------------- Lesson 4: Current density ---------------- */

export const CurrentDensityDiagram: React.FC = () => (
  <Svg title="Same current, different density: wide versus narrow conductor">
    <Arrow id="a2-l4d" />
    {/* wide section */}
    <path d="M60 90 H300 V190 H60 Z" fill={PANEL} stroke={LINE} strokeWidth="2.5" />
    {/* narrow section */}
    <path d="M300 115 H470 V165 H300 Z" fill={PANEL} stroke={ROSE} strokeWidth="2.5" />
    {/* wide again */}
    <path d="M470 90 H660 V190 H470 Z" fill={PANEL} stroke={LINE} strokeWidth="2.5" />
    {/* arrows wide */}
    {[110, 140, 170].map((y, i) => (
      <path key={i} d={`M85 ${y} H270`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l4d)" opacity="0.8" />
    ))}
    {/* arrows narrow - dense */}
    {[124, 140, 156].map((y, i) => (
      <path key={i} d={`M315 ${y} H455`} stroke={ROSE} strokeWidth="4.5" markerEnd="url(#a2-l4d)" />
    ))}
    {[110, 140, 170].map((y, i) => (
      <path key={i} d={`M495 ${y} H635`} stroke={SKY} strokeWidth="4" markerEnd="url(#a2-l4d)" opacity="0.8" />
    ))}
    <text x="180" y="70" textAnchor="middle" fontSize="18" fill={SKY}>A = 4 mm²</text>
    <text x="385" y="70" textAnchor="middle" fontSize="18" fontWeight="700" fill={ROSE}>A = 1 mm²</text>
    <text x="565" y="70" textAnchor="middle" fontSize="18" fill={SKY}>A = 4 mm²</text>
    <text x="180" y="235" textAnchor="middle" fontSize="19" fill={INK}>J = I/A = 2/4</text>
    <text x="180" y="263" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>= 0.5 A/mm²</text>
    <text x="385" y="235" textAnchor="middle" fontSize="19" fill={INK}>J = I/A = 2/1</text>
    <text x="385" y="263" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>= 2 A/mm²</text>
    <text x="565" y="235" textAnchor="middle" fontSize="19" fill={INK}>J falls again</text>
    <text x="565" y="263" textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>= 0.5 A/mm²</text>
    <rect x="120" y="305" width="480" height="66" rx="12" fill={PANEL} stroke={AMBER} strokeWidth="2.5" />
    <text x="360" y="332" textAnchor="middle" fontSize="18" fill={AMBER}>The current is the same 2 A everywhere —</text>
    <text x="360" y="358" textAnchor="middle" fontSize="18" fill={AMBER}>the DENSITY quadruples where the conductor narrows.</text>
  </Svg>
);

export const TraceHeatingDiagram: React.FC = () => (
  <Svg title="Why a narrow PCB trace runs hottest">
    {/* trace top view */}
    <path d="M40 130 H280 L330 165 H390 L440 130 H680 V230 H440 L390 195 H330 L280 230 H40 Z" fill={PANEL} stroke={LINE} strokeWidth="2.5" />
    <rect x="330" y="165" width="60" height="30" fill={ROSE} opacity="0.85" />
    <rect x="300" y="155" width="30" height="50" fill={AMBER} opacity="0.55" />
    <rect x="390" y="155" width="30" height="50" fill={AMBER} opacity="0.55" />
    <text x="360" y="120" textAnchor="middle" fontSize="19" fontWeight="700" fill={ROSE}>NECK — hottest spot</text>
    <text x="150" y="120" textAnchor="middle" fontSize="17" fill={DIM}>wide trace: cool</text>
    <text x="570" y="120" textAnchor="middle" fontSize="17" fill={DIM}>wide trace: cool</text>
    {/* steps */}
    <text x="70" y="300" fontSize="18" fill={INK}>1 · Same current I is forced through every section</text>
    <text x="70" y="335" fontSize="18" fill={INK}>2 · At the neck, J = I/A is highest</text>
    <text x="70" y="370" fontSize="18" fill={INK}>3 · Heating per volume goes as J² — so the neck heats first and most</text>
    <text x="360" y="408" textAnchor="middle" fontSize="17" fill={AMBER}>A deliberate neck is a fuse; an accidental one is a failure waiting to happen.</text>
  </Svg>
);
