import React from 'react';

/** Chapter 1 original SVG diagrams — Lessons 10–13. See chapter1DiagramsA.tsx for style notes. */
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

/* ---------------- Lesson 10 ---------------- */

export const SiLatticeDiagram: React.FC = () => {
  const pts: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) pts.push([150 + c * 150, 90 + r * 110]);
  return (
    <Svg title="Silicon crystal lattice with a broken bond">
      {/* bonds */}
      {pts.map(([x, y], i) => (
        <g key={`b${i}`}>
          {i % 3 < 2 && <path d={`M${x} ${y} H${x + 150}`} stroke={LINE} strokeWidth="5" />}
          {i < 6 && <path d={`M${x} ${y} V${y + 110}`} stroke={LINE} strokeWidth="5" />}
        </g>
      ))}
      {/* bond electrons */}
      {pts.map(([x, y], i) => (
        <g key={`e${i}`}>
          {i % 3 < 2 && i !== 4 && (
            <>
              <circle cx={x + 68} cy={y - 7} r="5.5" fill={INK} />
              <circle cx={x + 82} cy={y + 7} r="5.5" fill={INK} />
            </>
          )}
          {i < 6 && i !== 4 && (
            <>
              <circle cx={x - 7} cy={y + 48} r="5.5" fill={INK} />
              <circle cx={x + 7} cy={y + 62} r="5.5" fill={INK} />
            </>
          )}
        </g>
      ))}
      {/* broken bond at centre-right of middle atom */}
      <circle cx={375 + 75} cy={200} r="13" fill="none" stroke={ROSE} strokeWidth="2.5" strokeDasharray="4 3" />
      <circle cx="505" cy="150" r="9" fill={ROSE} />
      <text x="505" y="155" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">−</text>
      <path d="M462 190 C 480 175, 490 165, 498 156" stroke={ROSE} strokeWidth="2.5" fill="none" strokeDasharray="4 3" />
      <text x="548" y="140" fontSize="18" fill={ROSE}>free electron</text>
      <text x="548" y="163" fontSize="18" fill={ROSE}>(can conduct)</text>
      <text x="548" y="212" fontSize="18" fill={AMBER}>hole — empty bond</text>
      <text x="548" y="235" fontSize="18" fill={AMBER}>left behind</text>
      {pts.map(([x, y], i) => (
        <g key={`a${i}`}>
          <circle cx={x} cy={y} r="26" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
          <text x={x} y={y + 7} textAnchor="middle" fontSize="19" fontWeight="700" fill={SKY}>Si</text>
        </g>
      ))}
      <text x="300" y="368" textAnchor="middle" fontSize="18" fill={INK}>Each silicon atom shares electron pairs with 4 neighbours.</text>
      <text x="300" y="392" textAnchor="middle" fontSize="18" fill={DIM}>Heat or light snaps a bond: free electron + hole, born together.</text>
    </Svg>
  );
};

export const BandGenerationDiagram: React.FC = () => (
  <Svg title="Energy bands and electron-hole pair generation">
    <Arrow id="ah-bg" color={AMBER} />
    <rect x="60" y="70" width="470" height="62" rx="8" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
    <text x="80" y="108" fontSize="18" fontWeight="700" fill={SKY}>CONDUCTION BAND — free electrons</text>
    <circle cx="480" cy="101" r="10" fill={ROSE} />
    <text x="480" y="106" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">−</text>
    <rect x="60" y="270" width="470" height="62" rx="8" fill={PANEL} stroke={VIOLET} strokeWidth="2.5" />
    <text x="80" y="308" fontSize="18" fontWeight="700" fill={VIOLET}>VALENCE BAND — bound electrons</text>
    <circle cx="480" cy="301" r="10" fill="none" stroke={AMBER} strokeWidth="2.5" />
    <text x="480" y="307" textAnchor="middle" fontSize="13" fontWeight="700" fill={AMBER}>h</text>
    <path d="M300 262 V140" stroke={AMBER} strokeWidth="4" markerEnd="url(#ah-bg)" />
    <text x="322" y="190" fontSize="18" fill={AMBER}>energy input (heat / light)</text>
    <text x="322" y="214" fontSize="18" fill={AMBER}>must be at least E_g = 1.12 eV</text>
    <text x="570" y="190" fontSize="18" fill={DIM}>forbidden</text>
    <text x="570" y="212" fontSize="18" fill={DIM}>gap: no</text>
    <text x="570" y="234" fontSize="18" fill={DIM}>electron can</text>
    <text x="570" y="256" fontSize="18" fill={DIM}>rest here</text>
    <text x="360" y="382" textAnchor="middle" fontSize="18" fill={INK}>One jump creates a pair: a free electron above, a mobile hole below.</text>
    <text x="360" y="406" textAnchor="middle" fontSize="18" fill={DIM}>Both carry current — that pair-creation is the heart of every semiconductor device.</text>
  </Svg>
);

/* ---------------- Lesson 11 ---------------- */

export const CarrierAvailabilityDiagram: React.FC = () => {
  const block = (x: number, title: string, color: string, free: number, note: string, note2: string) => (
    <g>
      <text x={x + 100} y="52" textAnchor="middle" fontSize="20" fontWeight="700" fill={color}>{title}</text>
      <rect x={x} y="70" width="200" height="200" rx="10" fill={PANEL} stroke={color} strokeWidth="2" />
      {Array.from({ length: free }).map((_, i) => (
        <circle key={i} cx={x + 25 + (i % 6) * 30} cy={95 + Math.floor(i / 6) * 32} r="6.5" fill={ROSE} />
      ))}
      {free < 30 &&
        Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <circle cx={x + 30 + (i % 4) * 48} cy={105 + Math.floor(i / 4) * 55} r="9" fill="none" stroke={DIM} strokeWidth="1.8" />
            <circle cx={x + 30 + (i % 4) * 48} cy={105 + Math.floor(i / 4) * 55} r="3.5" fill={DIM} />
          </g>
        ))}
      <text x={x + 100} y="302" textAnchor="middle" fontSize="17" fill={INK}>{note}</text>
      <text x={x + 100} y="324" textAnchor="middle" fontSize="17" fill={DIM}>{note2}</text>
    </g>
  );
  return (
    <Svg title="Free carriers in metal, semiconductor and insulator">
      {block(30, 'METAL', AMBER, 30, '∼10²⁸ free e⁻ per m³', 'always ready to flow')}
      {block(260, 'SEMICONDUCTOR', SKY, 3, '∼10¹⁶ per m³ (pure Si)', 'few — but controllable')}
      {block(490, 'INSULATOR', VIOLET, 0, 'almost none', 'all electrons locked in bonds')}
      <text x="360" y="382" textAnchor="middle" fontSize="18" fill={INK}>Conductivity is mostly a head-count: how many electrons are free to move?</text>
      <text x="360" y="406" textAnchor="middle" fontSize="18" fill={DIM}>Dots = free electrons · rings = electrons bound inside atoms</text>
    </Svg>
  );
};

export const ResistivitySpectrumDiagram: React.FC = () => {
  const X = (logv: number) => 70 + ((logv + 8) / 24) * 580;
  return (
    <Svg title="Resistivity spectrum of materials">
      <defs>
        <linearGradient id="rs-grad" x1="0" x2="1">
          <stop offset="0%" stopColor="#fbbf24" />
          <stop offset="45%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>
      <rect x="70" y="150" width="580" height="42" rx="10" fill="url(#rs-grad)" opacity="0.75" />
      {[-8, -4, 0, 4, 8, 12, 16].map((v) => (
        <g key={v}>
          <path d={`M${X(v)} 192 V206`} stroke={DIM} strokeWidth="2" />
          <text x={X(v)} y="230" textAnchor="middle" fontSize="16" fill={DIM}>10^{v}</text>
        </g>
      ))}
      <text x="360" y="262" textAnchor="middle" fontSize="17" fill={DIM}>resistivity ρ in Ω·m (log scale) — 24 orders of magnitude!</text>
      {[
        { v: -7.77, l: 'Copper 1.7×10⁻⁸', y: 96, c: AMBER },
        { v: 3.36, l: 'Pure silicon ∼2.3×10³', y: 96, c: SKY },
        { v: 12, l: 'Glass 10¹⁰–10¹⁴', y: 96, c: VIOLET },
      ].map((m, i) => (
        <g key={i}>
          <path d={`M${X(m.v)} 148 V${m.y + 22}`} stroke={m.c} strokeWidth="2.5" />
          <circle cx={X(m.v)} cy={150} r="6" fill={m.c} />
          <text x={X(m.v)} y={m.y} textAnchor="middle" fontSize="17" fill={m.c}>{m.l}</text>
        </g>
      ))}
      <text x={X(-6)} y="300" fontSize="18" fill={AMBER}>CONDUCTORS</text>
      <text x={X(1.5)} y="300" fontSize="18" fill={SKY}>SEMICONDUCTORS</text>
      <text x={X(10.5)} y="300" fontSize="18" fill={VIOLET}>INSULATORS</text>
      <text x="360" y="356" textAnchor="middle" fontSize="18" fill={INK}>No other everyday property spans such an enormous range —</text>
      <text x="360" y="380" textAnchor="middle" fontSize="18" fill={INK}>and engineers exploit every part of it.</text>
    </Svg>
  );
};

/* ---------------- Lesson 12 ---------------- */

export const BandgapSpectrumDiagram: React.FC = () => {
  const X = (ev: number) => 70 + (ev / 6) * 580;
  return (
    <Svg title="Bandgap spectrum of electronic materials">
      <rect x={X(0)} y="170" width={X(0.5) - X(0)} height="46" fill={AMBER} opacity="0.55" />
      <rect x={X(0.5)} y="170" width={X(2.2) - X(0.5)} height="46" fill={SKY} opacity="0.45" />
      <rect x={X(2.2)} y="170" width={X(4.2) - X(2.2)} height="46" fill={GREEN} opacity="0.4" />
      <rect x={X(4.2)} y="170" width={X(6) - X(4.2)} height="46" fill={VIOLET} opacity="0.45" />
      {[0, 1, 2, 3, 4, 5, 6].map((v) => (
        <g key={v}>
          <path d={`M${X(v)} 216 V230`} stroke={DIM} strokeWidth="2" />
          <text x={X(v)} y="254" textAnchor="middle" fontSize="16" fill={DIM}>{v} eV</text>
        </g>
      ))}
      {[
        { v: 0, l: 'Metals', l2: '0 (overlap)', y: 88 },
        { v: 0.66, l: 'Ge', l2: '0.66', y: 128 },
        { v: 1.12, l: 'Si', l2: '1.12', y: 88 },
        { v: 1.42, l: 'GaAs', l2: '1.42', y: 128 },
        { v: 3.26, l: 'SiC', l2: '3.26', y: 88 },
        { v: 3.4, l: 'GaN', l2: '3.40', y: 128 },
        { v: 5.5, l: 'Diamond', l2: '5.5', y: 88 },
      ].map((m, i) => (
        <g key={i}>
          <path d={`M${X(m.v)} 168 V${m.y + 26}`} stroke={INK} strokeWidth="2" />
          <circle cx={X(m.v)} cy={170} r="6" fill={INK} />
          <text x={X(m.v)} y={m.y} textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{m.l}</text>
          <text x={X(m.v)} y={m.y + 20} textAnchor="middle" fontSize="15" fill={DIM}>{m.l2}</text>
        </g>
      ))}
      <text x={X(0.25)} y="292" textAnchor="middle" fontSize="16" fill={AMBER}>metals</text>
      <text x={X(1.35)} y="292" textAnchor="middle" fontSize="16" fill={SKY}>semiconductors</text>
      <text x={X(3.2)} y="292" textAnchor="middle" fontSize="16" fill={GREEN}>wide-bandgap</text>
      <text x={X(5.1)} y="292" textAnchor="middle" fontSize="16" fill={VIOLET}>insulators</text>
      <text x="360" y="348" textAnchor="middle" fontSize="18" fill={INK}>Silicon's 1.12 eV is the industry's sweet spot: easy to switch,</text>
      <text x="360" y="372" textAnchor="middle" fontSize="18" fill={INK}>stable at working temperatures. Wider gaps (SiC, GaN) take</text>
      <text x="360" y="396" textAnchor="middle" fontSize="18" fill={INK}>far higher voltages — the materials of EV chargers and fast adapters.</text>
    </Svg>
  );
};

export const OctetBondingDiagram: React.FC = () => (
  <Svg title="Covalent bonding completes the octet">
    {[[360, 195], [130, 80], [590, 80], [130, 315], [590, 315]].map(([x, y], i) => (
      <g key={i}>
        {i > 0 && <path d={`M360 195 L${x} ${y}`} stroke={LINE} strokeWidth="6" />}
      </g>
    ))}
    {[[245, 137], [475, 137], [245, 253], [475, 253]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x - 9} cy={y} r="6" fill={INK} />
        <circle cx={x + 9} cy={y} r="6" fill={INK} />
      </g>
    ))}
    {[[360, 195], [130, 80], [590, 80], [130, 315], [590, 315]].map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r="30" fill={PANEL} stroke={SKY} strokeWidth="2.5" />
        <text x={x} y={y + 8} textAnchor="middle" fontSize="20" fontWeight="700" fill={SKY}>Si</text>
      </g>
    ))}
    <text x="360" y="130" textAnchor="middle" fontSize="18" fill={INK}>each bond = 2 shared electrons</text>
    <text x="360" y="290" textAnchor="middle" fontSize="18" fill={INK}>the centre atom “sees” 8 electrons</text>
    <text x="360" y="314" textAnchor="middle" fontSize="18" fill={DIM}>(4 of its own + 4 shared) → stable octet</text>
    <text x="360" y="384" textAnchor="middle" fontSize="17" fill={AMBER}>Sharing — not giving or taking — is how silicon atoms bond.</text>
    <text x="360" y="408" textAnchor="middle" fontSize="17" fill={AMBER}>No free electrons remain at 0 K.</text>
  </Svg>
);

/* ---------------- Lesson 13 ---------------- */

export const ZoomChainDiagram: React.FC = () => (
  <Svg title="From system to atom: the zoom chain">
    <Arrow id="ah-zc" />
    {[
      { t: 'SYSTEM', s: 'smartphone', c: AMBER },
      { t: 'BOARD', s: 'motherboard', c: AMBER },
      { t: 'CHIP', s: 'chip (IC)', c: SKY },
      { t: 'TRANSISTOR', s: 'transistors', c: SKY },
      { t: 'CRYSTAL', s: 'Si lattice', c: VIOLET },
      { t: 'ATOM', s: 'one atom', c: VIOLET },
    ].map((b, i) => (
      <g key={b.t}>
        <rect x={18 + i * 118} y="130" width="106" height="110" rx="10" fill={PANEL} stroke={b.c} strokeWidth="2" />
        <text x={71 + i * 118} y="178" textAnchor="middle" fontSize="16" fontWeight="700" fill={b.c}>{b.t}</text>
        <text x={71 + i * 118} y="205" textAnchor="middle" fontSize="13.5" fill={DIM}>{b.s}</text>
        {i < 5 && <path d={`M${128 + i * 118} 185 H${140 + i * 118}`} stroke={INK} strokeWidth="2.5" markerEnd="url(#ah-zc)" />}
      </g>
    ))}
    <text x="360" y="90" textAnchor="middle" fontSize="20" fontWeight="700" fill={INK}>Every level is built from the one below it</text>
    <text x="360" y="300" textAnchor="middle" fontSize="18" fill={DIM}>Zoom in far enough on any gadget and you always arrive at the same place:</text>
    <text x="360" y="326" textAnchor="middle" fontSize="18" fill={INK}>atoms, charges and fields — the physics of this whole chapter.</text>
    <text x="360" y="380" textAnchor="middle" fontSize="18" fill={AMBER}>Circuit laws (Chapter 3) are what this physics looks like from the top level.</text>
  </Svg>
);

export const TierFlowDiagram: React.FC = () => (
  <Svg title="One event traced through the tiers: switching on a torch">
    <Arrow id="ah-tf" />
    {[
      { tier: 'SYSTEM', text: 'You tap the torch icon — an output pin goes high', c: AMBER },
      { tier: 'CIRCUIT', text: 'Circuit law sizes the LED current: I = (V − V_LED) / R', c: AMBER },
      { tier: 'MATERIAL', text: "In the LED's semiconductor, electrons fall across the bandgap", c: SKY },
      { tier: 'FIELD & DRIFT', text: "The battery's field pushes charges around the loop", c: VIOLET },
      { tier: 'ATOMS', text: 'Each falling electron releases its energy as one photon — light!', c: VIOLET },
    ].map((s, i) => (
      <g key={s.tier}>
        <rect x="60" y={30 + i * 76} width="600" height="58" rx="10" fill={PANEL} stroke={s.c} strokeWidth="2" />
        <text x="82" y={66 + i * 76} fontSize="16" fontWeight="700" fill={s.c}>{s.tier}</text>
        <text x="222" y={66 + i * 76} fontSize="15.5" fill={INK}>{s.text}</text>
        {i < 4 && <path d={`M360 ${90 + i * 76} V${102 + i * 76}`} stroke={INK} strokeWidth="2.5" markerEnd="url(#ah-tf)" />}
      </g>
    ))}
  </Svg>
);
