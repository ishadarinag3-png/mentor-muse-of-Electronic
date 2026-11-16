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

export const InductorSchematicsCard: React.FC<InductorSchematicsCardProps> = ({
  diagram,
  onOpenCalculator,
  onOpenWorkbench,
}) => {
  const renderSvgCanvas = () => {
    switch (diagram.id) {
      case 'diag-ind-01-coil-magnetic-field':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Magnetic Flux Loops */}
            <ellipse cx="320" cy="70" rx="170" ry="38" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="5 3" />
            <ellipse cx="320" cy="160" rx="170" ry="38" fill="none" stroke="#34d399" strokeWidth="1.5" strokeDasharray="5 3" />
            {/* Ferromagnetic Core */}
            <rect x="180" y="95" width="280" height="40" rx="4" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
            <text x="320" y="119" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              Magnetic Core: B = μ₀·μ_r·H = Φ / A_e
            </text>
            {/* Solenoid Winding Loops */}
            {[205, 240, 275, 310, 345, 380, 415].map((x) => (
              <path
                key={x}
                d={`M ${x} 135 C ${x + 8} 82, ${x + 22} 82, ${x + 30} 135`}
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
            <text x="320" y="24" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              MMF: F = N·I = Φ·R_m  |  V_L = N(dΦ/dt) = L(di/dt)
            </text>
          </svg>
        );

      case 'diag-ind-02-magnetic-flux-path-reluctance':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Left: Series RL Schematic */}
            <circle cx="55" cy="125" r="20" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="129" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">V_S</text>
            <line x1="55" y1="105" x2="55" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <line x1="55" y1="55" x2="115" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <rect x="115" y="45" width="52" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="141" y="38" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">R_m = l_e/μA_e</text>
            <line x1="167" y1="55" x2="215" y2="55" stroke="#38bdf8" strokeWidth="2" />
            {/* Inductor Coils */}
            <path d="M 215 55 L 215 80 Q 232 86, 215 94 Q 232 100, 215 108 Q 232 114, 215 122 Q 232 128, 215 136 L 215 185" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <text x="242" y="112" fill="#34d399" fontSize="10" fontFamily="monospace">L (v_L = L di/dt)</text>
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
            <text x="480" y="38" fill="#34d399" fontSize="10" fontFamily="monospace">i_L(t) = (V_S/R)(1 - e^(-t/τ))</text>
            <text x="480" y="172" fill="#f59e0b" fontSize="10" fontFamily="monospace">v_L(t) = V_S·e^(-t/τ), τ = L/R</text>
          </svg>
        );

      case 'diag-ind-03-bh-curve-hysteresis':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
            <text x="505" y="58" fill="#f43f5e" fontSize="10" fontFamily="monospace">+B_sat (μ_inc → μ₀!)</text>
            {/* Hysteresis S-curve */}
            <path d="M 165 182 C 250 180, 285 150, 300 120 C 315 85, 355 58, 475 55" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <path d="M 475 55 C 385 58, 350 85, 340 120 C 325 155, 280 180, 165 182" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <circle cx="320" cy="92" r="4" fill="#f59e0b" />
            <text x="308" y="90" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="monospace">+B_r</text>
            <circle cx="298" cy="120" r="4" fill="#f59e0b" />
            <text x="292" y="135" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="monospace">-H_c</text>
          </svg>
        );

      case 'diag-ind-04-inductor-equivalent-circuit':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
            <text x="272" y="92" fill="#34d399" fontSize="10" fontFamily="monospace">D_flyback (+ Zener)</text>
            {/* Low-side MOSFET */}
            <rect x="132" y="145" width="36" height="28" rx="3" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="150" y="163" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">Q1 SW</text>
            <line x1="150" y1="173" x2="150" y2="200" stroke="#64748b" strokeWidth="2" />
            {/* Right: Drain Voltage Comparison */}
            <rect x="370" y="45" width="245" height="155" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="492" y="68" textAnchor="middle" fill="#f43f5e" fontSize="10" fontFamily="monospace">
              Unclamped: V_DS spikes &gt; 600V (Avalanche!)
            </text>
            <text x="492" y="102" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              1N4007 Diode Only: V_DS = 24.7V (Slow τ)
            </text>
            <text x="492" y="136" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              Diode + 24V Zener: V_DS = 48.7V (5× Faster!)
            </text>
            <text x="492" y="172" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontFamily="monospace">
              SRF = 1/(2π√(L·C_p)) | t_reset ≈ L·I_0 / V_clamp
            </text>
          </svg>
        );

      case 'diag-ind-05-buck-converter-current-paths':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
          </svg>
        );

      case 'diag-ind-06-boost-converter-current-paths':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
          </svg>
        );

      case 'diag-ind-07-flyback-coupled-inductor':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
          </svg>
        );

      case 'diag-ind-08-transformer-equivalent-circuit':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Steinmetz Transformer Equivalent Circuit: R_p, L_lk,p, R_core || L_m, and Ideal N_p:N_s Coupler
            </text>
            {/* Primary Winding */}
            <line x1="90" y1="55" x2="255" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="242" cy="68" r="4.5" fill="#f59e0b" />
            <path d="M 255 55 L 255 70 Q 280 78, 255 90 Q 280 98, 255 110 Q 280 118, 255 130 Q 280 138, 255 150 L 255 175" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <line x1="90" y1="175" x2="255" y2="175" stroke="#64748b" strokeWidth="2" />
            <text x="165" y="115" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">R_p + jωL_lk + L_m</text>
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
          </svg>
        );

      case 'diag-ind-09-transformer-dot-convention':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Transformer Dot Convention & Series-Aiding vs. Series-Opposing Inductance Test
            </text>
            {/* Left: Forward / In-Phase */}
            <rect x="45" y="45" width="255" height="155" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="172" y="68" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              Forward Mode (Same-Side Dots)
            </text>
            <circle cx="115" cy="95" r="4.5" fill="#f59e0b" />
            <circle cx="225" cy="95" r="4.5" fill="#f59e0b" />
            <text x="172" y="125" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              Series-Aiding: L_aid = L₁ + L₂ + 2M
            </text>
            <text x="172" y="155" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              Instantaneous Power Transfer
            </text>
            {/* Right: Flyback / Inverted */}
            <rect x="340" y="45" width="255" height="155" rx="8" fill="#0f172a" stroke="#334155" />
            <text x="467" y="68" textAnchor="middle" fill="#f59e0b" fontSize="10" fontFamily="monospace">
              Flyback Mode (Opposite Dots)
            </text>
            <circle cx="410" cy="95" r="4.5" fill="#f59e0b" />
            <circle cx="520" cy="165" r="4.5" fill="#f59e0b" />
            <text x="467" y="125" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              Series-Opposing: L_opp = L₁ + L₂ - 2M
            </text>
            <text x="467" y="155" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              M = (L_aid - L_opp) / 4
            </text>
          </svg>
        );

      case 'diag-ind-10-core-air-gap-fringing':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Air-Gap Reluctance & Fringing Flux: R_total = R_core + R_gap ≈ l_g / (μ₀·A_e)
            </text>
            {/* Upper & Lower Core Halves */}
            <rect x="230" y="42" width="180" height="58" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <rect x="230" y="132" width="180" height="58" rx="4" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <text x="320" y="75" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">Ferrite Center Leg</text>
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
              Keep-Out ≥ 3×l_g
            </text>
          </svg>
        );

      case 'diag-ind-11-inductor-saturation-waveform':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
            <text x="435" y="52" fill="#f43f5e" fontSize="10" fontFamily="monospace">
              Saturation Spike (L_inc → 0!)
            </text>
          </svg>
        );

      case 'diag-ind-12-ccm-dcm-ripple-waveforms':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Switching Converter Inductor Current Regimes: CCM vs. BCM vs. DCM (Zero-Current Coast)
            </text>
            <line x1="70" y1="185" x2="580" y2="185" stroke="#64748b" strokeWidth="1.5" />
            {/* CCM Waveform */}
            <polyline points="80,105 160,65 240,105 320,65 400,105 480,65" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <text x="500" y="78" fill="#34d399" fontSize="10" fontFamily="monospace">CCM (i_L &gt; 0 always)</text>
            {/* BCM Waveform */}
            <polyline points="80,185 160,120 240,185 320,120 400,185 480,120" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 2" />
            <text x="500" y="132" fill="#38bdf8" fontSize="10" fontFamily="monospace">BCM (I_out = ΔI_L/2)</text>
            {/* DCM Waveform */}
            <polyline points="80,185 135,145 185,185 240,185 295,145 345,185 400,185" fill="none" stroke="#f59e0b" strokeWidth="2.5" />
            <text x="500" y="172" fill="#fbbf24" fontSize="10" fontFamily="monospace">DCM (Ringing Coast)</text>
          </svg>
        );

      case 'diag-ind-13-lc-resonance-common-mode':
      default:
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="320" y="22" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Common-Mode Choke Flux Cancellation (Φ_DM = 0) & Self-Resonant Frequency (SRF)
            </text>
            {/* Left: Toroid Common-Mode Choke */}
            <circle cx="170" cy="122" r="56" fill="none" stroke="#64748b" strokeWidth="14" />
            <line x1="55" y1="82" x2="285" y2="82" stroke="#38bdf8" strokeWidth="2.5" />
            <line x1="55" y1="162" x2="285" y2="162" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="170" y="72" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace">
              I_DM → (Φ₁ cancels Φ₂)
            </text>
            <text x="170" y="195" textAnchor="middle" fill="#f43f5e" fontSize="9" fontFamily="monospace">
              I_CM → (Φ_CM1 + Φ_CM2 = 2Φ → High Z!)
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
            <text x="530" y="135" fill="#f43f5e" fontSize="9" fontFamily="monospace">Capacitive (-j/ωC_p)</text>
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
