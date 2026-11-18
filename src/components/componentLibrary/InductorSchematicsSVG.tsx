import React from 'react';
import type {
  ComponentCalculatorId,
  ComponentCircuitDiagramSpec,
} from '../../lib/componentLibrary/types';
import { Calculator as CalculatorIcon, Cpu, AlertTriangle } from 'lucide-react';

interface InductorSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: ComponentCalculatorId) => void;
  onOpenWorkbench?: (presetId: string) => void;
}


const FormulaPanel: React.FC<{ y: number; lines: string[] }> = ({ y, lines }) => (
  <g>
    <rect x="16" y={y} width="608" height={18 + lines.length * 16} rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
    {lines.map((t, i) => (
      <text key={i} x="28" y={y + 20 + i * 16} fill={i === 0 ? '#fbbf24' : '#e2e8f0'} fontSize="10" fontFamily="monospace" fontWeight={i === 0 ? 'bold' : 'normal'}>
        {t}
      </text>
    ))}
  </g>
);

export const InductorSchematicsCard: React.FC<InductorSchematicsCardProps> = ({
  diagram,
  onOpenCalculator,
  onOpenWorkbench,
}) => {
  const renderSvgCanvas = () => {
    switch (diagram.id) {
      case 'diag-ind-01-coil-magnetic-field':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Magnetic Flux Loops */}
            <ellipse cx="320" cy="70" rx="170" ry="38" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="5 3" />
            <ellipse cx="320" cy="160" rx="170" ry="38" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="5 3" />
            {/* F-LIBI-004: flux-direction arrowheads on the outer (return) arcs — outside the core the field runs N → S (right to left here); inside the core it runs S → N (see "N-Pole → Φ"). */}
            <polygon points="285,32 299,25 299,39" fill="#34d399" />
            <polygon points="285,198 299,191 299,205" fill="#34d399" />
            {/* Ferromagnetic Core */}
            <rect x="180" y="95" width="280" height="40" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
            <text x="320" y="119" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace" stroke="#1e293b" strokeWidth="5" paintOrder="stroke">
              Magnetic Core: B = µ₀·µ_r·H = Φ / A_e
            </text>
            {/* Solenoid Winding Loops — back arcs over the top of the core */}
            {[205, 240, 275, 310, 345, 380, 415].map((x) => (
              <path
                key={x}
                d={`M ${x} 135 C ${x + 8} 82, ${x + 22} 82, ${x + 30} 135`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
              />
            ))}
            {/* F-LIBI-004: front arcs across the core's front face — with the back arcs above they show the winding's handedness: for +I entering the left lead of a right-handed winding (thumb → N-pole on the right), the front-face current runs down-and-to-the-right (tangent at the front of each turn points +x and visually downward). The core label carries a background-coloured halo so it stays readable where the front arcs pass behind it. */}
            {[205, 240, 275, 310, 345, 380, 415].map((x) => (
              <path
                key={`front-${x}`}
                d={`M ${x + 5} 97 L ${x + 25} 133`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
              />
            ))}
            {/* Current Input/Output Leads */}
            <line x1="90" y1="135" x2="205" y2="135" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="445" y1="135" x2="555" y2="135" stroke="#38bdf8" strokeWidth="2.5" />
            <polygon points="145,131 157,135 145,139" fill="#38bdf8" />
            <text x="145" y="124" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">
              +I (Thumb → N-Pole)
            </text>
            {/* N / S Poles */}
            <text x="155" y="116" textAnchor="end" fill="#fb7185" fontSize="12" fontWeight="bold" fontFamily="monospace">
              S-Pole
            </text>
            <text x="485" y="116" textAnchor="start" fill="#34d399" fontSize="12" fontWeight="bold" fontFamily="monospace">
              N-Pole → Φ
            </text>
            <text x="320" y="212" textAnchor="middle" fill="#f59e0b" fontSize="10" fontFamily="monospace">L1 — N-turn solenoid winding (current I enters left lead)</text>
            <text x="320" y="24" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              MMF: F = N·I = Φ·R_m  |  V_L = N(dΦ/dt) = L(di/dt)
            </text>
          
            <FormulaPanel y={240} lines={['FORMULA — ℱ = N·I [A·turns] · Φ = ℱ ÷ (ℛ_c + ℛ_g) · B = Φ ÷ A_e = µ₀µ_rH · V_L = L(di/dt)',
                'Right-hand rule: thumb in +I direction → fingers curl with Φ; field exits the N-pole']} />
          </svg>
        );

      case 'diag-ind-02-magnetic-flux-path-reluctance':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Left: Hopkinson magnetic-circuit ANALOGY (C3L-17 / F-LIBI-001):
                this loop is the magnetic analogy circuit — ℱ is an MMF
                source, ℛ_c / ℛ_g are MAGNETIC reluctances and the loop
                "current" is flux Φ. It is NOT a wired electrical circuit
                and ℛ is not an electrical resistor in the coil loop. */}
            <text x="160" y="24" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">Magnetic-Circuit Analogy — NOT an electrical circuit</text>
            <circle cx="55" cy="125" r="20" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="129" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">ℱ</text>
            <text x="62" y="168" fill="#38bdf8" fontSize="8.5" fontFamily="monospace">ℱ = N·I [A·t]</text>
            <line x1="55" y1="105" x2="55" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <line x1="55" y1="55" x2="115" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <rect x="115" y="45" width="52" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="141" y="38" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">ℛ_c = l_e/(µ₀µ_rA_e)</text>
            <line x1="167" y1="55" x2="215" y2="55" stroke="#38bdf8" strokeWidth="2" />
            {/* Second series reluctance (air gap) in the analogy loop */}
            <path d="M 215 55 L 215 80 Q 232 86, 215 94 Q 232 100, 215 108 Q 232 114, 215 122 Q 232 128, 215 136 L 215 185" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <text x="242" y="112" fill="#34d399" fontSize="9" fontFamily="monospace">ℛ_g = l_g/(µ₀A_e)</text>
            <text x="140" y="208" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">Loop “current” = flux Φ = ℱ/(ℛ_c + ℛ_g)</text>
            <line x1="55" y1="145" x2="55" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="55" y1="185" x2="215" y2="185" stroke="#64748b" strokeWidth="2" />
            {/* Right: Exponential RL Curves */}
            <line x1="330" y1="185" x2="610" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="330" y1="35" x2="330" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="330" y1="45" x2="610" y2="45" stroke="#475569" strokeDasharray="3 3" />
            {/* Current i_L(t) growth */}
            <path d="M 330 185 Q 375 75, 435 58 T 605 46" fill="none" stroke="#34d399" strokeWidth="2.5" />
            {/* Inductor Voltage v_L(t) decay */}
            <path d="M 330 45 Q 375 155, 435 172 T 605 184" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 3" />
            <text x="470" y="30" fill="#94a3b8" fontSize="9" fontFamily="monospace">i_L, v_L vs t →</text>
            <text x="480" y="38" fill="#34d399" fontSize="10" fontFamily="monospace">i_L(t) = (V_S/R)(1 - e^(-t/τ))</text>
            <text x="480" y="172" fill="#f59e0b" fontSize="10" fontFamily="monospace">v_L(t) = V_S·e^(-t/τ), τ = L/R</text>
          
            <FormulaPanel y={230} lines={['FORMULA — Hopkinson: ℱ = Φ·ℛ · ℛ_c = l_e ÷ (µ₀µ_rA_e) · ℛ_g = l_g ÷ (µ₀A_e) · gap takes >90% of ℱ',
                'ANALOGY ONLY (left): ℱ ↔ V · Φ ↔ I · ℛ ↔ R — ℛ is magnetic reluctance, NOT an electrical resistor',
                'RL transient (right): τ = L ÷ R · i_L(t) = (V_S/R)(1 − e^(−t/τ)) · v_L(t) = V_S·e^(−t/τ)']} />
          </svg>
        );

      case 'diag-ind-03-bh-curve-hysteresis':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Magnetic Core B–H Hysteresis Loop, Remanence (B_r), Coercivity (H_c) & Saturation Knee (B_sat)
            </text>
            {/* Axes */}
            <line x1="120" y1="120" x2="520" y2="120" stroke="#64748b" strokeWidth="1.5" />
            <line x1="320" y1="35" x2="320" y2="205" stroke="#64748b" strokeWidth="1.5" />
            <text x="530" y="124" fill="#38bdf8" fontSize="10" fontFamily="monospace">+H = NI/l_e [A/m]</text>
            <text x="328" y="42" fill="#34d399" fontSize="10" fontFamily="monospace">+B [Tesla]</text>
            {/* Saturation asymptotes */}
            <line x1="140" y1="55" x2="500" y2="55" stroke="#f43f5e" strokeDasharray="4 3" />
            <text x="505" y="58" fill="#f43f5e" fontSize="10" fontFamily="monospace">+B_sat (µ_inc → µ₀!)</text>
            {/* Hysteresis S-curve */}
            <path d="M 165 182 C 250 180, 285 150, 300 120 C 315 85, 355 58, 475 55" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <path d="M 475 55 C 385 58, 350 85, 340 120 C 325 155, 280 180, 165 182" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="320" cy="92" r="4" fill="#f59e0b" />
            <text x="308" y="90" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="monospace">+B_r</text>
            <line x1="140" y1="185" x2="500" y2="185" stroke="#f43f5e" strokeDasharray="4 3" />
            <text x="505" y="188" fill="#f43f5e" fontSize="10" fontFamily="monospace">−B_sat</text>
            <circle cx="320" cy="148" r="4" fill="#f59e0b" />
            <text x="328" y="152" fill="#fbbf24" fontSize="9" fontFamily="monospace">−B_r</text>
            <circle cx="342" cy="120" r="4" fill="#f59e0b" />
            <text x="348" y="112" fill="#fbbf24" fontSize="9" fontFamily="monospace">+H_c</text>
            <text x="112" y="124" textAnchor="end" fill="#38bdf8" fontSize="10" fontFamily="monospace">−H</text>
            <circle cx="298" cy="120" r="4" fill="#f59e0b" />
            <text x="292" y="135" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="monospace">-H_c</text>
          
            <FormulaPanel y={240} lines={['FORMULA — Loop area = ∮H·dB = hysteresis loss per cycle [J/m³] · P_hyst = area × f × V_core',
                'Ferrite B_sat = 0.36–0.39 T at 100 °C (spec) · gapped slope: µ_e = µ_r ÷ (1 + µ_r·l_g/l_e)']} />
          </svg>
        );

      case 'diag-ind-04-inductor-equivalent-circuit':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="24" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Practical Inductor Lumped Model (DCR, R_core, C_p) & Flyback Clamp Suppression
            </text>
            {/* +24V Rail */}
            <line x1="70" y1="45" x2="300" y2="45" stroke="#f43f5e" strokeWidth="2" />
            <text x="65" y="49" textAnchor="end" fill="#f43f5e" fontSize="10" fontFamily="monospace">+24V</text>
            {/* Relay / Solenoid Coil */}
            <path d="M 150 45 L 150 65 Q 168 72, 150 80 Q 168 87, 150 95 Q 168 102, 150 110 L 150 135" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="135" y="92" textAnchor="end" fill="#38bdf8" fontSize="10" fontFamily="monospace">L + DCR + C_p</text>
            {/* Parallel Freewheeling Diode + Zener */}
            <line x1="150" y1="55" x2="255" y2="55" stroke="#34d399" strokeWidth="2" />
            <line x1="150" y1="128" x2="255" y2="128" stroke="#34d399" strokeWidth="2" />
            <line x1="255" y1="55" x2="255" y2="128" stroke="#34d399" strokeWidth="2" />
            <polygon points="247,98 263,98 255,82" fill="#34d399" />
            <line x1="247" y1="82" x2="263" y2="82" stroke="#34d399" strokeWidth="2" />
            <text x="262" y="92" fill="#34d399" fontSize="10" fontFamily="monospace">D_flyback + Zener</text>
            {/* Low-side MOSFET */}
            <rect x="132" y="145" width="36" height="28" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="150" y="163" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">Q1 SW</text>
            <line x1="150" y1="173" x2="150" y2="200" stroke="#64748b" strokeWidth="2" />
            <line x1="136" y1="200" x2="164" y2="200" stroke="#94a3b8" strokeWidth="2" />
            <line x1="141" y1="205" x2="159" y2="205" stroke="#94a3b8" strokeWidth="2" />
            <line x1="146" y1="210" x2="154" y2="210" stroke="#94a3b8" strokeWidth="2" />
            <text x="170" y="204" fill="#94a3b8" fontSize="9" fontFamily="monospace">GND</text>
            <text x="20" y="222" fill="#94a3b8" fontSize="9" fontFamily="monospace">Coil model: DCR in series · C_p across · R_c core loss</text>
            {/* Right: Drain Voltage Comparison */}
            <rect x="370" y="45" width="245" height="155" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="492" y="68" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace">
              Unclamped: large V_DS spike!
            </text>
            <text x="492" y="102" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              Diode only: V_DS = 24.7 V (slow)
            </text>
            <text x="492" y="136" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              Diode+Zener: V_DS = 48.7 V (5× faster)
            </text>
            <text x="492" y="172" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
              t_reset ≈ L·I_0 / V_clamp
            </text>
          
            <FormulaPanel y={240} lines={['FORMULA — SRF = 1 ÷ (2π√(L·C_p)) · below SRF |Z| ≈ 2πfL (+90°) · above SRF |Z| ≈ 1/(2πfC_p) (−90°)',
                'Clamp check: diode only V_DS = 24.7 V (slow) · diode + 24 V zener = 48.7 V (~5× faster)']} />
          </svg>
        );

      case 'diag-ind-05-buck-converter-current-paths':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Synchronous Buck Converter Stage: V_out = D·V_in  |  ΔI_L = (V_in - V_out)·D / (L·f_s)
            </text>
            {/* V_in */}
            <circle cx="65" cy="125" r="22" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="65" y="129" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">V_in</text>
            <line x1="65" y1="103" x2="65" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <line x1="65" y1="65" x2="145" y2="65" stroke="#38bdf8" strokeWidth="2" />
            {/* High-side Switch Q1 */}
            <rect x="145" y="52" width="55" height="26" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="172" y="69" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">Q_HS (D)</text>
            <line x1="200" y1="65" x2="290" y2="65" stroke="#34d399" strokeWidth="2.5" />
            <text x="245" y="55" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">SW Node</text>
            {/* Freewheeling Diode / Sync FET */}
            <line x1="245" y1="65" x2="245" y2="185" stroke="#f43f5e" strokeWidth="2" />
            <polygon points="235,135 255,135 245,115" fill="#f43f5e" />
            <line x1="235" y1="115" x2="255" y2="115" stroke="#f43f5e" strokeWidth="2" />
            <text x="218" y="130" textAnchor="end" fill="#fb7185" fontSize="9" fontFamily="monospace">D1 (1-D)</text>
            {/* Buck Inductor L */}
            <path d="M 290 65 Q 305 42, 320 65 Q 335 42, 350 65 Q 365 42, 380 65 Q 395 42, 410 65" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <text x="350" y="42" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              L_buck (+V_in-V_out / -V_out)
            </text>
            <line x1="410" y1="65" x2="555" y2="65" stroke="#34d399" strokeWidth="2.5" />
            {/* C_out and R_load */}
            <line x1="470" y1="65" x2="470" y2="115" stroke="#38bdf8" strokeWidth="2" />
            <line x1="454" y1="115" x2="486" y2="115" stroke="#38bdf8" strokeWidth="3" />
            <line x1="454" y1="125" x2="486" y2="125" stroke="#38bdf8" strokeWidth="3" />
            <line x1="470" y1="125" x2="470" y2="185" stroke="#64748b" strokeWidth="2" />
            <text x="492" y="124" fill="#94a3b8" fontSize="9" fontFamily="monospace">C_out</text>
            <rect x="540" y="95" width="30" height="55" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
            <text x="555" y="126" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">LOAD</text>
            <line x1="555" y1="65" x2="555" y2="95" stroke="#34d399" strokeWidth="2" />
            <line x1="555" y1="150" x2="555" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="65" y1="147" x2="65" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="65" y1="185" x2="555" y2="185" stroke="#64748b" strokeWidth="2" />
          
            <FormulaPanel y={240} lines={['FORMULA — V_out = D·V_in · ΔI_L = (V_in − V_out)·D ÷ (L·f_s) · I_L,avg = I_out (CCM)',
                'V_L: ON +(V_in − V_out) · OFF −V_out · V_sw ON = +V_in, OFF = −V_F / 0 V (spec)']} />
          </svg>
        );

      case 'diag-ind-06-boost-converter-current-paths':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Boost Step-Up Converter: V_out = V_in / (1 - D)  |  I_L,avg = I_out / ((1 - D)·η)
            </text>
            <circle cx="65" cy="125" r="22" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="65" y="129" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">V_in</text>
            <line x1="65" y1="103" x2="65" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <line x1="65" y1="65" x2="135" y2="65" stroke="#38bdf8" strokeWidth="2" />
            {/* Input Boost Inductor */}
            <path d="M 135 65 Q 150 42, 165 65 Q 180 42, 195 65 Q 210 42, 225 65 Q 240 42, 255 65" fill="none" stroke="#f59e0b" strokeWidth="3" />
            <text x="195" y="42" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">
              L_boost (Stores ½L·I_pk²)
            </text>
            <line x1="255" y1="65" x2="345" y2="65" stroke="#34d399" strokeWidth="2.5" />
            {/* Low-side MOSFET Q1 to GND */}
            <line x1="300" y1="65" x2="300" y2="110" stroke="#f59e0b" strokeWidth="2" />
            <rect x="280" y="110" width="40" height="32" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="300" y="130" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">Q1 (ON)</text>
            <line x1="300" y1="142" x2="300" y2="185" stroke="#64748b" strokeWidth="2" />
            {/* Boost Diode D1 */}
            <polygon points="345,55 345,75 368,65" fill="#34d399" />
            <line x1="368" y1="55" x2="368" y2="75" stroke="#34d399" strokeWidth="2.5" />
            <text x="356" y="46" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">D_boost</text>
            <line x1="368" y1="65" x2="555" y2="65" stroke="#34d399" strokeWidth="2.5" />
            {/* C_out and Load */}
            <line x1="460" y1="65" x2="460" y2="115" stroke="#38bdf8" strokeWidth="2" />
            <line x1="444" y1="115" x2="476" y2="115" stroke="#38bdf8" strokeWidth="3" />
            <line x1="444" y1="125" x2="476" y2="125" stroke="#38bdf8" strokeWidth="3" />
            <line x1="460" y1="125" x2="460" y2="185" stroke="#64748b" strokeWidth="2" />
            <rect x="540" y="95" width="30" height="55" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
            <text x="555" y="126" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">V_out</text>
            <line x1="555" y1="65" x2="555" y2="95" stroke="#34d399" strokeWidth="2" />
            <line x1="555" y1="150" x2="555" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="65" y1="147" x2="65" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="65" y1="185" x2="555" y2="185" stroke="#64748b" strokeWidth="2" />
          
            <FormulaPanel y={240} lines={['FORMULA — V_out = V_in ÷ (1 − D) · I_L,avg = I_out ÷ ((1 − D)·η) · E_cycle = ½L·I_pk²',
                'V_L: ON +V_in (store) · OFF V_in − V_out < 0 (transfer) · V_sw OFF = V_out + V_F']} />
          </svg>
        );

      case 'diag-ind-07-flyback-coupled-inductor':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Flyback Coupled Inductor: Opposing Polarity Dots + Air Gap Stores ½L_p·I_pk² During t_on
            </text>
            {/* Primary Side */}
            <line x1="80" y1="55" x2="245" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="232" cy="68" r="5" fill="#f59e0b" />
            <path d="M 245 55 L 245 72 Q 268 82, 245 96 Q 268 106, 245 120 Q 268 130, 245 144 L 245 155" fill="none" stroke="#38bdf8" strokeWidth="3" />
            {/* Primary Clamp + Switch */}
            <rect x="225" y="158" width="40" height="28" rx="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="245" y="176" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">Q_pri</text>
            <line x1="245" y1="186" x2="245" y2="200" stroke="#64748b" strokeWidth="2" />
            <line x1="231" y1="200" x2="259" y2="200" stroke="#94a3b8" strokeWidth="2" />
            <line x1="236" y1="205" x2="254" y2="205" stroke="#94a3b8" strokeWidth="2" />
            <text x="265" y="204" fill="#94a3b8" fontSize="9" fontFamily="monospace">GND (primary)</text>
            {/* Gapped Ferrite Core */}
            <line x1="305" y1="50" x2="305" y2="102" stroke="#cbd5e1" strokeWidth="4" />
            <line x1="305" y1="118" x2="305" y2="175" stroke="#cbd5e1" strokeWidth="4" />
            <text x="305" y="114" textAnchor="middle" fill="#f43f5e" fontSize="9" fontFamily="monospace">GAP l_g</text>
            {/* Secondary Side (Dot at Bottom!) */}
            <path d="M 365 55 L 365 72 Q 342 84, 365 100 Q 342 114, 365 130 L 365 165" fill="none" stroke="#34d399" strokeWidth="3" />
            <circle cx="378" cy="152" r="5" fill="#f59e0b" />
            <line x1="365" y1="55" x2="435" y2="55" stroke="#34d399" strokeWidth="2" />
            <polygon points="435,46 435,64 455,55" fill="#34d399" />
            <line x1="455" y1="46" x2="455" y2="64" stroke="#34d399" strokeWidth="2" />
            <line x1="455" y1="55" x2="555" y2="55" stroke="#34d399" strokeWidth="2" />
            <line x1="365" y1="165" x2="555" y2="165" stroke="#64748b" strokeWidth="2" />
            <text x="495" y="112" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              t_on: Q_pri ON, D_sec OFF
            </text>
            <text x="495" y="128" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              t_off: Q_pri OFF, D_sec ON
            </text>
          
            <FormulaPanel y={240} lines={['FORMULA — E = ½·L_p·I_pk² stored in the GAP during t_on, delivered to output during t_off',
                'OFF stress: V_drain = V_in + (N_p/N_s)(V_out + V_F) + spike → RCD clamp (spec)']} />
          </svg>
        );

      case 'diag-ind-08-transformer-equivalent-circuit':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Steinmetz Transformer Equivalent Circuit: R_p, L_lk,p, R_core || L_m, and Ideal N_p:N_s Coupler
            </text>
            {/* Primary Winding */}
            <line x1="90" y1="55" x2="255" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="242" cy="68" r="4.5" fill="#f59e0b" />
            <path d="M 255 55 L 255 70 Q 280 78, 255 90 Q 280 98, 255 110 Q 280 118, 255 130 Q 280 138, 255 150 L 255 175" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <line x1="90" y1="175" x2="255" y2="175" stroke="#64748b" strokeWidth="2" />
            <text x="165" y="108" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">series: R_p + jωL_lk,p</text>
            <text x="165" y="124" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">shunt: R_c ∥ L_m (at core)</text>
            <text x="460" y="108" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">series: R_s, L_lk,s</text>
            <text x="465" y="124" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">ideal coupler n = N_p : N_s</text>
            {/* Core Bars */}
            <line x1="312" y1="55" x2="312" y2="175" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="328" y1="55" x2="328" y2="175" stroke="#cbd5e1" strokeWidth="3" />
            <text x="320" y="198" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              Mutual Flux Φ_m (Galvanic Isolation Barrier)
            </text>
            {/* Secondary Winding */}
            <line x1="385" y1="55" x2="545" y2="55" stroke="#34d399" strokeWidth="2" />
            <circle cx="398" cy="68" r="4.5" fill="#f59e0b" />
            <path d="M 385 55 L 385 75 Q 360 88, 385 105 Q 360 118, 385 135 Q 360 148, 385 160 L 385 175" fill="none" stroke="#34d399" strokeWidth="3" />
            <line x1="385" y1="175" x2="545" y2="175" stroke="#64748b" strokeWidth="2" />
            <rect x="530" y="88" width="30" height="54" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="545" y="119" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">Z_L</text>
            <line x1="545" y1="55" x2="545" y2="88" stroke="#34d399" strokeWidth="2" />
            <line x1="545" y1="142" x2="545" y2="175" stroke="#64748b" strokeWidth="2" />
          
            <FormulaPanel y={240} lines={['FORMULA — n = N_p ÷ N_s · V_s(FL) = (V_p ÷ n) − I_s·Z_eq,s',
                'Ampere-turn balance: N_p·i_p − N_s·i_s = N_p·i_m · shunt branch R_c ∥ L_m at the core']} />
          </svg>
        );

      case 'diag-ind-09-transformer-dot-convention':
        return (
          <svg viewBox="0 0 640 342" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Transformer Dot Convention &amp; Series-Aiding vs. Series-Opposing Inductance Test
            </text>
            {/* Left: dots both top - in phase */}
            <rect x="45" y="40" width="255" height="190" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="172" y="60" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">Forward (Dots Both Top, 0°)</text>
            <line x1="80" y1="80" x2="140" y2="80" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="128" cy="92" r="4.5" fill="#f59e0b" />
            <path d="M 140 80 L 140 92 Q 158 100, 140 110 Q 158 118, 140 128 Q 158 136, 140 146 L 140 160" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="80" y1="160" x2="140" y2="160" stroke="#64748b" strokeWidth="2" />
            <text x="105" y="124" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace">L₁ (pri)</text>
            <line x1="175" y1="80" x2="175" y2="160" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="183" y1="80" x2="183" y2="160" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="218" y1="80" x2="275" y2="80" stroke="#34d399" strokeWidth="2" />
            <circle cx="230" cy="92" r="4.5" fill="#f59e0b" />
            <path d="M 218 80 L 218 92 Q 200 100, 218 110 Q 200 118, 218 128 Q 200 136, 218 146 L 218 160" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <line x1="218" y1="160" x2="275" y2="160" stroke="#64748b" strokeWidth="2" />
            <text x="250" y="124" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">L₂ (sec)</text>
            <text x="172" y="185" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">v_p(•) &gt; 0 ⟹ v_s(•) &gt; 0 — in phase</text>
            <text x="172" y="205" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace">Series-aiding: L_aid = L₁ + L₂ + 2M</text>
            <text x="172" y="222" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">currents enter dotted ends → fluxes ADD</text>
            {/* Right: dot top / dot bottom - inverted */}
            <rect x="340" y="40" width="255" height="190" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="467" y="60" textAnchor="middle" fill="#f59e0b" fontSize="10" fontFamily="monospace">Flyback (Dot Top / Dot Bottom, 180°)</text>
            <line x1="375" y1="80" x2="435" y2="80" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="423" cy="92" r="4.5" fill="#f59e0b" />
            <path d="M 435 80 L 435 92 Q 453 100, 435 110 Q 453 118, 435 128 Q 453 136, 435 146 L 435 160" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="375" y1="160" x2="435" y2="160" stroke="#64748b" strokeWidth="2" />
            <text x="400" y="124" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace">L₁ (pri)</text>
            <line x1="470" y1="80" x2="470" y2="160" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="478" y1="80" x2="478" y2="160" stroke="#cbd5e1" strokeWidth="3" />
            <line x1="513" y1="80" x2="570" y2="80" stroke="#34d399" strokeWidth="2" />
            <path d="M 513 80 L 513 92 Q 495 100, 513 110 Q 495 118, 513 128 Q 495 136, 513 146 L 513 160" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <circle cx="525" cy="148" r="4.5" fill="#f59e0b" />
            <line x1="513" y1="160" x2="570" y2="160" stroke="#64748b" strokeWidth="2" />
            <text x="545" y="124" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">L₂ (sec)</text>
            <text x="467" y="185" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">v_p(•) &gt; 0 ⟹ v_s(•) &gt; 0 — dots same sign</text>
            <text x="467" y="205" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">Series-opposing: L_opp = L₁ + L₂ − 2M</text>
            <text x="467" y="222" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">inversion from grounded end, not dots</text>
            <FormulaPanel y={242} lines={['FORMULA — Measure both: M = (L_aid − L_opp) ÷ 4 · k = M ÷ √(L₁·L₂) (coupling coefficient)', 'Dot rule (spec): current entering a dotted terminal makes the other dotted terminal positive']} />
          </svg>
        );

      case 'diag-ind-10-core-air-gap-fringing':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Air-Gap Reluctance & Fringing Flux: R_total = R_core + R_gap ≈ l_g / (µ₀·A_e)
            </text>
            {/* Upper & Lower Core Halves */}
            <rect x="230" y="42" width="180" height="58" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <rect x="230" y="132" width="180" height="58" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <text x="320" y="75" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">Ferrite Center Leg</text>
            <text x="425" y="120" fill="#fbbf24" fontSize="9" fontFamily="monospace">← l_g gap (flux Φ ↓)</text>
            {/* Direct Gap Flux Lines */}
            {[265, 300, 335, 370].map((x) => (
              <line key={x} x1={x} y1="100" x2={x} y2="132" stroke="#34d399" strokeWidth="2" />
            ))}
            {/* Bowed Fringing Flux Lines */}
            <path d="M 235 96 C 195 106, 195 126, 235 136" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 2" />
            <path d="M 405 96 C 445 106, 445 126, 405 136" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 2" />
            {/* Adjacent Copper Winding Foil Danger Zone */}
            <rect x="165" y="92" width="26" height="48" fill="#f59e0b" opacity="0.85" />
            <rect x="449" y="92" width="26" height="48" fill="#f59e0b" opacity="0.85" />
            <text x="148" y="118" textAnchor="end" fill="#fb7185" fontSize="9" fontFamily="monospace">
              Eddy Heating if Cu in Fringing Zone!
            </text>
            <text x="490" y="118" textAnchor="start" fill="#34d399" fontSize="9" fontFamily="monospace">
              Keep-Out 2×–3× l_g
            </text>
          
            <FormulaPanel y={240} lines={['FORMULA — ℛ_total = ℛ_core + ℛ_gap ≈ l_g ÷ (µ₀·A_e) · energy density in gap w_m = B² ÷ (2µ₀)',
                '&gt;90% of ½LI² lives in the gap (spec) · keep copper 2×–3× l_g from the gap or fringing flux eddy-heats it']} />
          </svg>
        );

      case 'diag-ind-11-inductor-saturation-waveform':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Oscilloscope Current-Ramp Waveform: Linear Slope (di/dt = V/L₀) vs. Saturation Hook!
            </text>
            <line x1="90" y1="185" x2="560" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="90" y1="40" x2="90" y2="185" stroke="#64748b" strokeWidth="1.5" />
            {/* Linear ideal slope */}
            <line x1="90" y1="185" x2="520" y2="85" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 3" />
            <text x="525" y="88" fill="#38bdf8" fontSize="10" fontFamily="monospace">Linear Core</text>
            {/* Nonlinear upward hook at I_sat */}
            <path d="M 90 185 L 330 130 Q 395 110, 425 42" fill="none" stroke="#f43f5e" strokeWidth="3" />
            <line x1="90" y1="125" x2="365" y2="125" stroke="#f59e0b" strokeDasharray="3 3" />
            <text x="82" y="128" textAnchor="end" fill="#fbbf24" fontSize="10" fontFamily="monospace">I_sat</text>
            <text x="96" y="52" fill="#94a3b8" fontSize="9" fontFamily="monospace">i_L [A] ↑</text>
            <text x="520" y="200" fill="#94a3b8" fontSize="9" fontFamily="monospace">t →</text>
            {/* F-LIBI-002: L_inc collapses toward the air-core (µ₀) slope, never to zero — label wrapped over two lines to fit the canvas width. */}
            <text x="632" y="42" textAnchor="end" fill="#f43f5e" fontSize="9.5" fontFamily="monospace">
              Saturation Spike (L_inc collapses
            </text>
            <text x="632" y="58" textAnchor="end" fill="#f43f5e" fontSize="9.5" fontFamily="monospace">
              toward the air-core value!)
            </text>
          
            <FormulaPanel y={240} lines={['FORMULA — Linear: di/dt = V_on ÷ L₀ (constant) · Saturated: di/dt = V_on ÷ L_sat — 5×–10× faster (spec)',
                'Design rule: I_pk (incl. ripple + transient) must stay below I_sat at worst-case temperature']} />
          </svg>
        );

      case 'diag-ind-12-ccm-dcm-ripple-waveforms':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Switching Converter Inductor Current Regimes: CCM vs. BCM vs. DCM (Zero-Current Coast)
            </text>
            <line x1="70" y1="185" x2="580" y2="185" stroke="#64748b" strokeWidth="1.5" />
            {/* CCM Waveform */}
            <polyline points="80,105 160,65 240,105 320,65 400,105 480,65" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <text x="500" y="78" fill="#34d399" fontSize="10" fontFamily="monospace">CCM (i_L &gt; 0 always)</text>
            <text x="76" y="60" fill="#94a3b8" fontSize="9" fontFamily="monospace">i_L [A] ↑</text>
            <text x="520" y="200" fill="#94a3b8" fontSize="9" fontFamily="monospace">t →</text>
            {/* BCM Waveform */}
            <polyline points="80,185 160,120 240,185 320,120 400,185 480,120" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
            <text x="500" y="132" fill="#38bdf8" fontSize="10" fontFamily="monospace">BCM (I_out = ΔI_L/2)</text>
            {/* DCM Waveform */}
            <polyline points="80,185 135,145 185,185 240,185 295,145 345,185 400,185" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            <text x="500" y="172" fill="#fbbf24" fontSize="10" fontFamily="monospace">DCM (Ringing Coast)</text>
          
            <FormulaPanel y={240} lines={['FORMULA — CCM: I_out > ΔI_L/2 · BCM: I_out = ΔI_L/2 · DCM: I_out < ΔI_L/2',
                'DCM has a zero-current coast (V_sw rings) · I_rms² = I_DC² + ΔI_L²/12 (CCM, spec)']} />
          </svg>
        );

      case 'diag-ind-13-lc-resonance-common-mode':
      default:
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Common-Mode Choke Flux Cancellation (Φ_DM = 0) & Self-Resonant Frequency (SRF)
            </text>
            {/* Left: Toroid Common-Mode Choke (C3L-17 / E-LIBI-004):
                both bifilar windings are drawn wrapping the toroid, with
                polarity dots on the INPUT (left) side of BOTH the Line
                and Neutral windings, as the diag-ind-13 spec states. */}
            <circle cx="170" cy="122" r="56" fill="none" stroke="#64748b" strokeWidth="14" />
            {/* Line winding (top): lead, winding turns over the toroid, lead */}
            <line x1="55" y1="82" x2="108" y2="82" stroke="#38bdf8" strokeWidth="2.5" />
            <path d="M 108 82 Q 120 60, 132 82 Q 144 60, 156 82 Q 168 60, 180 82 Q 192 60, 204 82 Q 216 60, 228 82" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="228" y1="82" x2="285" y2="82" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="99" cy="70" r="4.5" fill="#f59e0b" />
            <text x="57" y="73" fill="#94a3b8" fontSize="8" fontFamily="monospace">LINE in</text>
            {/* Neutral winding (bottom): lead, winding turns under the toroid, lead */}
            <line x1="55" y1="162" x2="108" y2="162" stroke="#38bdf8" strokeWidth="2.5" />
            <path d="M 108 162 Q 120 184, 132 162 Q 144 184, 156 162 Q 168 184, 180 162 Q 192 184, 204 162 Q 216 184, 228 162" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="228" y1="162" x2="285" y2="162" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="99" cy="174" r="4.5" fill="#f59e0b" />
            <text x="57" y="156" fill="#94a3b8" fontSize="8" fontFamily="monospace">NEUTRAL in</text>
            <text x="170" y="50" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">
              I_DM → (Φ₁ cancels Φ₂)
            </text>
            <text x="170" y="195" textAnchor="middle" fill="#f43f5e" fontSize="9" fontFamily="monospace">
              I_CM → (Φ_CM1 + Φ_CM2 = 2Φ → High Z!)
            </text>
            <text x="170" y="212" textAnchor="middle" fill="#f59e0b" fontSize="9" fontFamily="monospace">
              ● dots on the input side of BOTH windings (spec)
            </text>
            {/* Right: Impedance vs Frequency Curve */}
            <line x1="355" y1="185" x2="605" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="355" y1="45" x2="355" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <path d="M 360 175 L 480 55 L 595 170" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            <line x1="480" y1="55" x2="480" y2="185" stroke="#34d399" strokeDasharray="3 3" />
            <text x="480" y="45" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              SRF = 1/(2π√(L·C_p))
            </text>
            <text x="410" y="135" fill="#38bdf8" fontSize="9" fontFamily="monospace">Inductive (+jωL)</text>
            <text x="360" y="38" fill="#94a3b8" fontSize="9" fontFamily="monospace">|Z| ↑</text>
            <text x="560" y="200" fill="#94a3b8" fontSize="9" fontFamily="monospace">f →</text>
            <text x="530" y="135" fill="#f43f5e" fontSize="9" fontFamily="monospace">Capacitive (-j/ωC_p)</text>
          
            <FormulaPanel y={240} lines={['FORMULA — Φ_DM = N·I − N·I = 0 (cancels) · Φ_CM = 2·N·I_CM ÷ ℛ_core',
                'Z_CM = 2πf·L_CM blocks CM noise · SRF = 1 ÷ (2π√(L·C_p)): above SRF, C_p dominates']} />
          </svg>
        );
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
            {diagram.topologyCategory} • Supply: {diagram.supplyPolarity}
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-100 mt-0.5">{diagram.title}</h3>
          <p className="text-xs text-slate-400">{diagram.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {diagram.linkedCalculatorId && onOpenCalculator && (
            <button
              type="button"
              onClick={() => onOpenCalculator(diagram.linkedCalculatorId!)}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-mono flex items-center gap-1.5"
            >
              <CalculatorIcon className="w-3.5 h-3.5" />
              <span>Open Linked Calculator</span>
            </button>
          )}
          {diagram.linkedWorkbenchPresetId && onOpenWorkbench && (
            <button
              type="button"
              onClick={() => onOpenWorkbench(diagram.linkedWorkbenchPresetId!)}
              className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-mono flex items-center gap-1.5"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Simulate in Workbench</span>
            </button>
          )}
        </div>
      </div>

      {/* Technical SVG Diagram */}
      {renderSvgCanvas()}

      {/* Node Voltages & Current Paths */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
          <div className="text-xs font-mono uppercase text-sky-400 font-bold">
            Key Node Voltages & Flux States
          </div>
          {diagram.nodeVoltages.map((nv, i) => (
            <div key={i} className="text-xs text-slate-300">
              <span className="font-mono text-amber-300 font-semibold">{nv.nodeName}:</span>{' '}
              <span className="font-mono text-emerald-300">{nv.nominalValue}</span> — {nv.meaning}
            </div>
          ))}
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
          <div className="text-xs font-mono uppercase text-emerald-400 font-bold">
            Current Paths & Commutation Loops
          </div>
          {diagram.currentPaths.map((cp, i) => (
            <div key={i} className="text-xs text-slate-300">
              <span className="font-mono text-amber-300 font-semibold">{cp.branchName}:</span>{' '}
              {cp.direction} (<span className="font-mono text-sky-300">{cp.nominalValue}</span>)
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
        {diagram.engineeringExplanation}
      </p>

      {diagram.designPitfalls.length > 0 && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-rose-300 font-bold">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Design Pitfalls to Avoid</span>
          </div>
          <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
            {diagram.designPitfalls.map((p, idx) => (
              <li key={idx}>{p}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
