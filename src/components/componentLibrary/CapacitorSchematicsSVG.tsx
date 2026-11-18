import React from 'react';
import type {
  ComponentCalculatorId,
  ComponentCircuitDiagramSpec,
} from '../../lib/componentLibrary/types';
import { Calculator as CalculatorIcon, Cpu, AlertTriangle } from 'lucide-react';

const SvgGround: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g stroke="#94a3b8" strokeWidth="2">
    <line x1={x} y1={y} x2={x} y2={y + 7} />
    <line x1={x - 11} y1={y + 7} x2={x + 11} y2={y + 7} />
    <line x1={x - 7} y1={y + 12} x2={x + 7} y2={y + 12} />
    <line x1={x - 3} y1={y + 17} x2={x + 3} y2={y + 17} />
  </g>
);

const SvgDot: React.FC<{ cx: number; cy: number }> = ({ cx, cy }) => (
  <circle cx={cx} cy={cy} r="4" fill="#34d399" />
);

const FormulaPanel: React.FC<{ y: number; lines: string[] }> = ({ y, lines }) => (
  <g>
    <rect x="16" y={y} width="608" height={18 + lines.length * 16} rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
    {lines.map((t, i) => (
      <text
        key={i}
        x="28"
        y={y + 20 + i * 16}
        fill={i === 0 ? '#fbbf24' : '#e2e8f0'}
        fontSize="10"
        fontFamily="monospace"
        fontWeight={i === 0 ? 'bold' : 'normal'}
      >
        {t}
      </text>
    ))}
  </g>
);

interface CapacitorSchematicsCardProps {
  diagram: ComponentCircuitDiagramSpec;
  onOpenCalculator?: (calculatorId: ComponentCalculatorId) => void;
  onOpenWorkbench?: (presetId: string) => void;
}

export const CapacitorSchematicsCard: React.FC<CapacitorSchematicsCardProps> = ({
  diagram,
  onOpenCalculator,
  onOpenWorkbench,
}) => {
  const renderSvgCanvas = () => {
    switch (diagram.id) {
      case 'diag-cap-01-parallel-plate-efield':
        return (
          <svg viewBox="0 -30 640 328" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="-10" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">Parallel-Plate Capacitor — Dielectric Polarisation &amp; E-Field (V_S = 12.0 V)</text>
            {/* DC Source */}
            <circle cx="80" cy="115" r="24" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="80" y="110" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">+V_S</text>
            <text x="80" y="125" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">12.0V</text>
            <line x1="80" y1="91" x2="80" y2="40" stroke="#38bdf8" strokeWidth="2" />
            <line x1="80" y1="40" x2="310" y2="40" stroke="#38bdf8" strokeWidth="2" />
            <line x1="310" y1="40" x2="310" y2="68" stroke="#38bdf8" strokeWidth="2" />
            {/* Anode Plate */}
            <rect x="200" y="68" width="220" height="14" rx="2" fill="#f59e0b" />
            <text x="310" y="32" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Top Conductive Plate (+Q = +CV)
            </text>
            {/* Dielectric Medium & Electric Field Arrows */}
            <rect x="205" y="82" width="210" height="66" fill="#0f172a" stroke="#475569" strokeDasharray="4 2" />
            {[230, 270, 310, 350, 390].map((x) => (
              <g key={x}>
                <line x1={x} y1="86" x2={x} y2="142" stroke="#34d399" strokeWidth="1.5" />
                <polygon points={`${x - 4},138 ${x + 4},138 ${x},146`} fill="#34d399" />
                <ellipse cx={x} cy="115" rx="9" ry="14" fill="none" stroke="#a78bfa" strokeWidth="1.2" />
                <text x={x} y="112" textAnchor="middle" fill="#c4b5fd" fontSize="8" fontFamily="monospace">- +</text>
              </g>
            ))}
            <text x="525" y="105" textAnchor="middle" fill="#34d399" fontSize="11" fontFamily="monospace">
              E-Field: E = V / d [V/m]
            </text>
            <text x="525" y="122" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="monospace">
              Dielectric Dipoles (ε_r)
            </text>
            <text x="525" y="138" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">
              C = ε₀·ε_r·A / d
            </text>
            {/* Cathode Plate */}
            <rect x="200" y="148" width="220" height="14" rx="2" fill="#38bdf8" />
            <text x="310" y="178" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">
              Bottom Conductive Plate (-Q = -CV)
            </text>
            <line x1="310" y1="162" x2="310" y2="195" stroke="#64748b" strokeWidth="2" />
            <line x1="80" y1="139" x2="80" y2="195" stroke="#64748b" strokeWidth="2" />
            <line x1="80" y1="195" x2="310" y2="195" stroke="#64748b" strokeWidth="2" />
            {/* Ground — standard three-bar glyph, same as SvgGround used throughout this file (C4L-04) */}
            <SvgGround x={195} y={195} />
          
            <rect x="16" y="240" width="608" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="260" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — C = ε₀·ε_r·A ÷ d · E = V ÷ d = 12.0 V ÷ d [V/m] · Q = C × V (+Q / −Q plates)</text>
            <text x="28" y="276" fill="#e2e8f0" fontSize="10" fontFamily="monospace">Energy: W = ½CV² — halving d doubles C but also doubles E: dielectric strength sets the limit</text>
          </svg>
        );

      case 'diag-cap-02-rc-charge-discharge-curves':
        return (
          <svg viewBox="0 -30 640 328" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="-10" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">Series RC Charge &amp; Discharge — τ = RC = 1.00 s (V_S = 10.0 V)</text>
            {/* Left: Series RC Schematic */}
            <circle cx="55" cy="125" r="20" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="129" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">V_S</text>
            <line x1="55" y1="105" x2="55" y2="55" stroke="#38bdf8" strokeWidth="2" />
            {/* SW1 SPDT charge/discharge switch (F-LIBC-003: listed in the diag-cap-02 spec but previously not drawn) — common pole toward R; lever drawn in the CHARGE position (to V_S); the DISCHARGE throw returns to the GND rail. */}
            <line x1="55" y1="55" x2="70" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="70" cy="55" r="3" fill="#38bdf8" />
            <line x1="70" y1="55" x2="70" y2="44" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="70" cy="44" r="2.5" fill="#f8fafc" />
            <line x1="98" y1="55" x2="72" y2="45" stroke="#f8fafc" strokeWidth="2.2" />
            <circle cx="98" cy="55" r="3" fill="#f8fafc" />
            <line x1="98" y1="55" x2="115" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="80" cy="71" r="2.5" fill="#f8fafc" />
            <line x1="80" y1="71" x2="80" y2="185" stroke="#64748b" strokeWidth="2" />
            <circle cx="80" cy="185" r="3" fill="#94a3b8" />
            <text x="84" y="30" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">SW1 (SPDT)</text>
            <text x="85" y="120" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">discharge → GND</text>
            {/* Resistor R */}
            <rect x="115" y="45" width="55" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="142" y="38" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">R (10kΩ)</text>
            <line x1="170" y1="55" x2="230" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <text x="240" y="75" fill="#34d399" fontSize="10" fontFamily="monospace">v_C(t) +</text>
            {/* Capacitor C */}
            <line x1="215" y1="55" x2="215" y2="110" stroke="#38bdf8" strokeWidth="2" />
            <line x1="197" y1="110" x2="233" y2="110" stroke="#f59e0b" strokeWidth="3" />
            <line x1="197" y1="122" x2="233" y2="122" stroke="#38bdf8" strokeWidth="3" />
            <text x="240" y="118" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <text x="262" y="120" fill="#f59e0b" fontSize="10" fontFamily="monospace">C (100µF)</text>
            <line x1="215" y1="122" x2="215" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="55" y1="145" x2="55" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="55" y1="185" x2="215" y2="185" stroke="#64748b" strokeWidth="2" />
            {/* Right: Exponential Curves Plot */}
            <line x1="330" y1="185" x2="610" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="330" y1="35" x2="330" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="330" y1="45" x2="610" y2="45" stroke="#475569" strokeDasharray="3 3" />
            <text x="322" y="49" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">V_S (100%)</text>
            <text x="322" y="95" textAnchor="end" fill="#34d399" fontSize="9" fontFamily="monospace">63.2%</text>
            {/* Charging Curve v_C(t) */}
            <path d="M 330 185 Q 375 75, 435 58 T 605 46" fill="none" stroke="#34d399" strokeWidth="2.5" />
            {/* Discharging Curve / Current Decay */}
            <path d="M 330 45 Q 375 155, 435 172 T 605 184" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 3" />
            <line x1="385" y1="35" x2="385" y2="185" stroke="#fbbf24" strokeDasharray="2 2" />
            <text x="385" y="200" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">1τ=RC</text>
            <text x="495" y="200" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">3τ (95%)</text>
            <text x="585" y="200" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">5τ (99.3%)</text>
            <text x="470" y="30" fill="#94a3b8" fontSize="9" fontFamily="monospace">v_C(t) [V] vs t →</text>
            <text x="425" y="68" fill="#34d399" fontSize="10" fontFamily="monospace">Charge: V_S(1 − e^(−t/τ))</text>
            <SvgGround x={135} y={185} />
            <text x="445" y="165" fill="#f43f5e" fontSize="10" fontFamily="monospace">Discharge: V_0·e^(−t/τ)</text>
          
            <rect x="16" y="240" width="608" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="260" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — τ = R × C = 10.0 kΩ × 100 µF = 1.00 s · I(0+) = V_S ÷ R = 10.0 V ÷ 10 kΩ = 1.00 mA</text>
            <text x="28" y="276" fill="#e2e8f0" fontSize="10" fontFamily="monospace">v_C(1τ) = 6.32 V charge / 3.68 V discharge · v_C(5τ) = 9.93 V / 0.07 V (spec operating points)</text>
          </svg>
        );

      case 'diag-cap-03-parasitic-esr-esl-impedance':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Top: Equivalent RLC Model */}
            <text x="20" y="26" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Real Capacitor Equivalent Model: Z(f) = ESR + j(2πf·ESL - 1/(2πfC))
            </text>
            <line x1="30" y1="65" x2="85" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <line x1="85" y1="48" x2="85" y2="82" stroke="#f59e0b" strokeWidth="3" />
            <line x1="95" y1="48" x2="95" y2="82" stroke="#f59e0b" strokeWidth="3" />
            <text x="90" y="42" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">C_nom</text>
            <line x1="95" y1="65" x2="145" y2="65" stroke="#38bdf8" strokeWidth="2" />
            {/* R_leak: parallel leakage branch around C_nom (spec component, F-LIBC-001) */}
            <circle cx="60" cy="65" r="3" fill="#38bdf8" />
            <circle cx="120" cy="65" r="3" fill="#38bdf8" />
            <line x1="60" y1="65" x2="60" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <line x1="120" y1="65" x2="120" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <line x1="60" y1="98" x2="72" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <rect x="72" y="88" width="36" height="20" fill="#1e293b" stroke="#34d399" strokeWidth="2" />
            <line x1="108" y1="98" x2="120" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <text x="90" y="120" textAnchor="middle" fill="#6ee7b7" fontSize="9" fontFamily="monospace">R_leak 10 GΩ (parallel with C)</text>
            <rect x="145" y="55" width="50" height="20" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
            <text x="170" y="48" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">ESR</text>
            <text x="170" y="92" textAnchor="middle" fill="#fda4af" fontSize="9" fontFamily="monospace">15 mΩ</text>
            <line x1="195" y1="65" x2="235" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <path d="M 235 65 Q 245 45 255 65 Q 265 45 275 65 Q 285 45 295 65" fill="none" stroke="#a78bfa" strokeWidth="2" />
            <text x="265" y="45" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="monospace">ESL</text>
            <text x="265" y="92" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="monospace">0.60 nH</text>
            <line x1="295" y1="65" x2="335" y2="65" stroke="#38bdf8" strokeWidth="2" />
            {/* Right: Log-Log |Z(f)| V-Curve */}
            <line x1="380" y1="190" x2="615" y2="190" stroke="#64748b" strokeWidth="1.5" />
            <line x1="380" y1="35" x2="380" y2="190" stroke="#64748b" strokeWidth="1.5" />
            {/* V-curve */}
            <path d="M 390 45 L 495 168 L 605 50" fill="none" stroke="#34d399" strokeWidth="2.5" />
            <line x1="380" y1="168" x2="495" y2="168" stroke="#f43f5e" strokeDasharray="3 3" />
            <line x1="495" y1="168" x2="495" y2="190" stroke="#fbbf24" strokeDasharray="3 3" />
            <text x="398" y="110" fill="#38bdf8" fontSize="10" fontFamily="monospace">X_C = 1/(2πfC)</text>
            <text x="530" y="110" fill="#c4b5fd" fontSize="10" fontFamily="monospace">X_L = 2πf·ESL</text>
            <text x="495" y="206" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">f_SRF (Min |Z| = ESR)</text>
            <text x="160" y="135" fill="#94a3b8" fontSize="10" fontFamily="monospace">• Below f_SRF: Capacitive (-90°)</text>
            <text x="160" y="155" fill="#fbbf24" fontSize="10" fontFamily="monospace">• At f_SRF: Purely Resistive (|Z| = ESR)</text>
            <text x="160" y="175" fill="#f43f5e" fontSize="10" fontFamily="monospace">• Above f_SRF: Inductive (+90°)</text>
          
            <rect x="16" y="240" width="608" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="260" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — f_SRF = 1 ÷ (2π√(ESL·C)) = 1 ÷ (2π√(0.60 nH × 100 nF)) = 20.5 MHz (spec)</text>
            <text x="28" y="276" fill="#e2e8f0" fontSize="10" fontFamily="monospace">At f_SRF: |Z| minimum = ESR = 15 mΩ · R_leak = 10 GΩ in parallel (self-discharge path, spec)</text>
          </svg>
        );

      case 'diag-cap-05-full-wave-rectifier-ripple':
        return (
          <svg viewBox="0 0 640 298" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Full-Wave Bridge Rectifier Reservoir Smoothing & Sawtooth Ripple (f_ripple = 2·f_line)
            </text>
            {/* Bridge + Cap + Load */}
            <circle cx="55" cy="115" r="22" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="119" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">AC~</text>
            <polygon points="135,70 175,115 135,160 95,115" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <text x="135" y="119" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="monospace">D1-D4</text>
            <line x1="175" y1="115" x2="295" y2="115" stroke="#34d399" strokeWidth="2" />
            {/* C_bulk */}
            <line x1="225" y1="115" x2="225" y2="138" stroke="#34d399" strokeWidth="2" />
            <line x1="210" y1="138" x2="240" y2="138" stroke="#f59e0b" strokeWidth="3" />
            <line x1="210" y1="148" x2="240" y2="148" stroke="#38bdf8" strokeWidth="3" />
            <text x="247" y="147" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <line x1="225" y1="148" x2="225" y2="185" stroke="#64748b" strokeWidth="2" />
            <text x="225" y="218" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_bulk 2,200 µF 35 V</text>
            {/* R_load */}
            <rect x="285" y="130" width="20" height="40" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="295" y="202" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace">R_load 30 Ω · 0.5 A</text>
            <line x1="295" y1="115" x2="295" y2="130" stroke="#34d399" strokeWidth="2" />
            <line x1="295" y1="170" x2="295" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="135" y1="160" x2="135" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="135" y1="185" x2="295" y2="185" stroke="#64748b" strokeWidth="2" />
            {/* Right: Sawtooth Ripple Waveform */}
            <line x1="360" y1="185" x2="615" y2="185" stroke="#64748b" strokeWidth="1.5" />
            <line x1="360" y1="45" x2="360" y2="185" stroke="#64748b" strokeWidth="1.5" />
            {/* Sawtooth */}
            <path d="M 365 75 L 420 105 L 440 65 L 495 105 L 515 65 L 570 105 L 590 65" fill="none" stroke="#34d399" strokeWidth="2.5" />
            {/* Charging current spikes */}
            <path d="M 420 185 L 430 125 L 440 185 M 495 185 L 505 125 L 515 185 M 570 185 L 580 125 L 590 185" fill="none" stroke="#f43f5e" strokeWidth="2" />
            <text x="352" y="52" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">V</text>
            <text x="615" y="200" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">t →</text>
            <text x="485" y="55" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">ΔV_ripple ≈ I_load / (2·f·C)</text>
            <text x="485" y="155" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">Narrow I_cap Charging Pulses</text>
          
            <rect x="16" y="240" width="608" height="50" rx="8" fill="#0f172a" stroke="#b45309" strokeWidth="1.5" />
            <text x="28" y="260" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">FORMULA — ΔV_ripple ≈ I_load ÷ (2·f_line·C) = 0.50 ÷ (100 × 2,200 µF) ≈ 2.3 V</text>
            <text x="28" y="276" fill="#e2e8f0" fontSize="10" fontFamily="monospace">Spec: V_pk = +15.6 V → V_trough = +13.2 V (ΔV = 2.4 V) · f_ripple = 2·f_line = 100 Hz</text>
          </svg>
        );

      case 'diag-cap-04-series-parallel-balancing':
        return (
          <svg viewBox="0 0 640 318" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Series String with Balancing Resistors vs Parallel Bank
            </text>
            {/* LEFT: series string on 700 V link */}
            <text x="40" y="42" fill="#fbbf24" fontSize="10" fontFamily="monospace">+700 V DC LINK — SERIES</text>
            <line x1="40" y1="55" x2="200" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <line x1="110" y1="55" x2="110" y2="78" stroke="#38bdf8" strokeWidth="2" />
            <line x1="92" y1="78" x2="128" y2="78" stroke="#f59e0b" strokeWidth="3" />
            <line x1="92" y1="90" x2="128" y2="90" stroke="#38bdf8" strokeWidth="3" />
            <text x="135" y="82" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <line x1="110" y1="90" x2="110" y2="120" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={110} cy={120} />
            <text x="104" y="112" textAnchor="end" fill="#34d399" fontSize="10" fontFamily="monospace">V_mid = +350 V</text>
            <line x1="110" y1="120" x2="110" y2="150" stroke="#38bdf8" strokeWidth="2" />
            <line x1="92" y1="150" x2="128" y2="150" stroke="#f59e0b" strokeWidth="3" />
            <line x1="92" y1="162" x2="128" y2="162" stroke="#38bdf8" strokeWidth="3" />
            <text x="135" y="154" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <line x1="110" y1="162" x2="110" y2="195" stroke="#64748b" strokeWidth="2" />
            <line x1="40" y1="195" x2="200" y2="195" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={110} y={195} />
            <text x="88" y="82" textAnchor="end" fill="#f59e0b" fontSize="10" fontFamily="monospace">C1 · 470 µF</text>
            <text x="88" y="96" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">450 V</text>
            <text x="88" y="154" textAnchor="end" fill="#f59e0b" fontSize="10" fontFamily="monospace">C2 · 470 µF</text>
            <text x="88" y="168" textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">450 V</text>
            {/* Balancing resistors in parallel with each capacitor */}
            <line x1="175" y1="55" x2="175" y2="78" stroke="#38bdf8" strokeWidth="2" />
            <rect x="163" y="78" width="24" height="42" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="110" y1="120" x2="175" y2="120" stroke="#38bdf8" strokeWidth="2" />
            <line x1="175" y1="120" x2="175" y2="138" stroke="#64748b" strokeWidth="2" />
            <rect x="163" y="138" width="24" height="42" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="175" y1="180" x2="175" y2="195" stroke="#64748b" strokeWidth="2" />
            <text x="195" y="95" fill="#fbbf24" fontSize="9" fontFamily="monospace">R_bal1 · 100 kΩ 3W</text>
            <text x="195" y="165" fill="#fbbf24" fontSize="9" fontFamily="monospace">R_bal2 · 100 kΩ 3W</text>
            <text x="175" y="228" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">I_bal = 3.5 mA bleed</text>
            {/* RIGHT: parallel bank on 12 V bus */}
            <text x="350" y="42" fill="#fbbf24" fontSize="10" fontFamily="monospace">+12 V BUS — PARALLEL BANK</text>
            <line x1="350" y1="55" x2="610" y2="55" stroke="#38bdf8" strokeWidth="2" />
            {[395, 475, 555].map((x) => (
              <g key={x}>
                <line x1={x} y1="55" x2={x} y2="82" stroke="#38bdf8" strokeWidth="2" />
                <line x1={x - 18} y1="82" x2={x + 18} y2="82" stroke="#f59e0b" strokeWidth="3" />
                <line x1={x - 18} y1="94" x2={x + 18} y2="94" stroke="#38bdf8" strokeWidth="3" />
                {x === 395 && <text x="420" y="90" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>}
                <line x1={x} y1="94" x2={x} y2="140" stroke="#64748b" strokeWidth="2" />
              </g>
            ))}
            <line x1="350" y1="140" x2="610" y2="140" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={475} y={140} />
            <text x="395" y="162" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_bulk</text>
            <text x="475" y="162" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_poly</text>
            <text x="555" y="162" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_MLCC</text>
            <text x="395" y="176" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">(electrolytic)</text>
            <text x="475" y="176" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">(film)</text>
            <text x="555" y="176" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">(ceramic)</text>
            <text x="480" y="200" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">capacitances ADD · ESR divides · ripple rating adds</text>
            <FormulaPanel
              y={230}
              lines={[
                'FORMULA — SERIES: 1/Ceq = 1/C1 + 1/C2 → Ceq = 470 ÷ 2 = 235 µF · rating 450 + 450 = 900 V',
                'Matched pair: V_mid = 700 ÷ 2 = 350 V · I_bal = 700 V ÷ 200 kΩ = 3.5 mA (must be >> ΔI_leak)',
                'Lesson 5 tolerance check: 400 µF + 540 µF series → Ceq = 229.8 µF, V1 = 402 V, V2 = 298 V',
                'PARALLEL: Ceq = C1 + C2 + C3 — the smallest series capacitor takes the LARGEST voltage',
              ]}
            />
          </svg>
        );

      case 'diag-cap-06-buck-cin-cout-current-paths':
        return (
          <svg viewBox="0 0 640 302" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Synchronous Buck 12 V → 3.3 V — Input &amp; Output Current Loops
            </text>
            <text x="30" y="40" fill="#38bdf8" fontSize="10" fontFamily="monospace">+12.0 V IN</text>
            <line x1="30" y1="62" x2="440" y2="62" stroke="#38bdf8" strokeWidth="2" />
            {/* Hot-loop outline */}
            <rect x="58" y="45" width="200" height="150" rx="10" fill="none" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="5 4" />
            <text x="68" y="212" fill="#fda4af" fontSize="9" fontFamily="monospace">HOT LOOP — C_in within 2 mm of Q1/Q2</text>
            {/* C_in shunt */}
            <line x1="85" y1="62" x2="85" y2="88" stroke="#38bdf8" strokeWidth="2" />
            <line x1="67" y1="88" x2="103" y2="88" stroke="#f59e0b" strokeWidth="3" />
            <line x1="67" y1="100" x2="103" y2="100" stroke="#38bdf8" strokeWidth="3" />
            <line x1="85" y1="100" x2="85" y2="178" stroke="#64748b" strokeWidth="2" />
            <text x="97" y="118" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_in</text>
            <text x="97" y="132" fill="#94a3b8" fontSize="8" fontFamily="monospace">2×10 µF X7R</text>
            <text x="97" y="144" fill="#94a3b8" fontSize="8" fontFamily="monospace">+ 100 nF</text>
            {/* Half bridge */}
            <line x1="211" y1="62" x2="211" y2="70" stroke="#38bdf8" strokeWidth="2" />
            <rect x="185" y="70" width="52" height="30" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="211" y="89" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">Q1 HS</text>
            <line x1="211" y1="100" x2="211" y2="124" stroke="#f59e0b" strokeWidth="2" />
            <SvgDot cx={211} cy={124} />
            <text x="180" y="158" textAnchor="end" fill="#fbbf24" fontSize="9" fontFamily="monospace">SW 0↔12 V</text>
            <line x1="211" y1="124" x2="211" y2="140" stroke="#64748b" strokeWidth="2" />
            <rect x="185" y="140" width="52" height="30" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="211" y="159" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace">Q2 LS</text>
            <line x1="211" y1="170" x2="211" y2="178" stroke="#64748b" strokeWidth="2" />
            {/* Inductor to output */}
            <line x1="211" y1="124" x2="270" y2="124" stroke="#34d399" strokeWidth="2" />
            <path d="M 270 124 q 7 -14 15 0 q 7 -14 15 0 q 7 -14 15 0 q 7 -14 15 0" fill="none" stroke="#a78bfa" strokeWidth="2" />
            <line x1="330" y1="124" x2="440" y2="124" stroke="#34d399" strokeWidth="2" />
            <text x="300" y="98" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="monospace">L1 · 4.7 µH</text>
            <text x="300" y="142" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace">I_L triangular ripple →</text>
            {/* C_out shunt */}
            <line x1="395" y1="124" x2="395" y2="148" stroke="#34d399" strokeWidth="2" />
            <line x1="377" y1="148" x2="413" y2="148" stroke="#f59e0b" strokeWidth="3" />
            <line x1="377" y1="160" x2="413" y2="160" stroke="#38bdf8" strokeWidth="3" />
            <line x1="395" y1="160" x2="395" y2="178" stroke="#64748b" strokeWidth="2" />
            <text x="405" y="140" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_out</text>
            <text x="405" y="172" fill="#94a3b8" fontSize="8" fontFamily="monospace">3×22 µF X7R</text>
            <SvgDot cx={440} cy={124} />
            <text x="448" y="120" fill="#fbbf24" fontSize="10" fontFamily="monospace" fontWeight="bold">V_OUT</text>
            <text x="448" y="136" fill="#34d399" fontSize="9" fontFamily="monospace">+3.30 V ±10 mVpp</text>
            {/* Ground rail */}
            <line x1="30" y1="178" x2="440" y2="178" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={300} y={178} />
            <FormulaPanel
              y={230}
              lines={[
                'FORMULA — Duty: D = Vout/Vin = 3.3/12 = 0.275 · I_Cin,rms = I_load × √(D(1−D))',
                'ΔVout = ΔIL ÷ (8 × fsw × Cout) + ΔIL × ESR · Cout = 3 × 22 µF = 66 µF · fsw 200 kHz–1 MHz',
                'Lesson 7 check (12 V → 5 V, 6 A): D = 0.417 → I_Cin,rms = 6.0 × 0.493 = 2.96 A',
              ]}
            />
          </svg>
        );

      case 'diag-cap-07-mcu-multi-tier-decoupling':
        return (
          <svg viewBox="0 0 640 304" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              MCU Multi-Tier Decoupling — Bulk, 100 nF per Pin, Ferrite-Isolated VDDA
            </text>
            <text x="30" y="44" fill="#38bdf8" fontSize="10" fontFamily="monospace">+3.3 V VDD RAIL</text>
            <line x1="30" y1="58" x2="612" y2="58" stroke="#38bdf8" strokeWidth="2" />
            {/* Bulk branch */}
            <line x1="70" y1="58" x2="70" y2="86" stroke="#38bdf8" strokeWidth="2" />
            <line x1="52" y1="86" x2="88" y2="86" stroke="#f59e0b" strokeWidth="3" />
            <line x1="52" y1="98" x2="88" y2="98" stroke="#38bdf8" strokeWidth="3" />
            <line x1="70" y1="98" x2="70" y2="196" stroke="#64748b" strokeWidth="2" />
            <text x="80" y="114" fill="#fbbf24" fontSize="9" fontFamily="monospace">C_bulk</text>
            <text x="80" y="127" fill="#94a3b8" fontSize="8" fontFamily="monospace">10 µF 0805</text>
            {/* Per-pin decoupling branches */}
            {[150, 205, 455, 505].map((x) => (
              <g key={x}>
                <circle cx={x} cy="58" r="3" fill="#38bdf8" />
                <line x1={x} y1="58" x2={x} y2="86" stroke="#38bdf8" strokeWidth="2" />
                <line x1={x - 18} y1="86" x2={x + 18} y2="86" stroke="#f59e0b" strokeWidth="3" />
                <line x1={x - 18} y1="98" x2={x + 18} y2="98" stroke="#38bdf8" strokeWidth="3" />
                <line x1={x} y1="98" x2={x} y2="196" stroke="#64748b" strokeWidth="2" />
                <circle cx={x} cy="196" r="3" fill="#94a3b8" />
              </g>
            ))}
            <text x="158" y="114" fill="#fbbf24" fontSize="8" fontFamily="monospace">100 nF</text>
            <text x="158" y="126" fill="#94a3b8" fontSize="8" fontFamily="monospace">0402 X7R</text>
            <text x="497" y="114" textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="monospace">100 nF</text>
            {/* MCU body + VDD pin stubs */}
            <rect x="255" y="88" width="150" height="80" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            {[285, 325, 365].map((x) => (
              <g key={x}>
                <line x1={x} y1="58" x2={x} y2="88" stroke="#38bdf8" strokeWidth="2" />
                <circle cx={x} cy="58" r="3" fill="#38bdf8" />
              </g>
            ))}
            <text x="330" y="122" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="bold">MCU</text>
            <text x="330" y="140" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">VDD pins ×4 · VSS to plane</text>
            <text x="330" y="156" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace">3.30 V at pins</text>
            {/* Ferrite bead + VDDA branch */}
            <rect x="520" y="50" width="28" height="16" fill="#1e293b" stroke="#a78bfa" strokeWidth="2" />
            <text x="514" y="42" textAnchor="end" fill="#c4b5fd" fontSize="8" fontFamily="monospace">FB ferrite</text>
            <SvgDot cx={565} cy={58} />
            <text x="572" y="44" fill="#34d399" fontSize="8" fontFamily="monospace">VDDA</text>
            {[578, 602].map((x) => (
              <g key={x}>
                <line x1={x} y1="58" x2={x} y2="80" stroke="#38bdf8" strokeWidth="2" />
                <line x1={x - 9} y1="80" x2={x + 9} y2="80" stroke="#f59e0b" strokeWidth="3" />
                <line x1={x - 9} y1="90" x2={x + 9} y2="90" stroke="#38bdf8" strokeWidth="3" />
                <line x1={x} y1="90" x2={x} y2="196" stroke="#64748b" strokeWidth="2" />
              </g>
            ))}
            <text x="568" y="112" textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_VDDA</text>
                        {/* Ground plane rail */}
            <line x1="30" y1="196" x2="612" y2="196" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={560} y={196} />
            <text x="320" y="218" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">one 100 nF 0402 per VDD/VSS pair — route plane → capacitor pad → VDD pin, via beside the pad</text>
            <FormulaPanel
              y={232}
              lines={[
                'FORMULA — ΔV_droop = ΔI × Δt ÷ C_dec + ESL × (ΔI ÷ Δt) — tiny loop area keeps ESL tiny',
                'Tiers: 10 µF bulk (board) → 100 nF per pin (ns spikes) → 1 µF + 10 nF C0G (clean VDDA)',
                'Spec target: VDD pins hold 3.30 V with under 15 mV transient droop during clock edges',
              ]}
            />
          </svg>
        );

      case 'diag-cap-08-ac-coupling-rc-filters':
        return (
          <svg viewBox="0 0 640 328" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              AC Coupling, BJT Emitter Bypass &amp; RC Low-Pass Filter
            </text>
            <text x="115" y="46" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace" fontWeight="bold">A · AC COUPLING (HPF)</text>
            <text x="320" y="46" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace" fontWeight="bold">B · EMITTER BYPASS</text>
            <text x="530" y="46" textAnchor="middle" fill="#38bdf8" fontSize="9" fontFamily="monospace" fontWeight="bold">C · RC LOW-PASS</text>
            {/* A: coupling */}
            <text x="86" y="58" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_couple 4.7 µF PP</text>
            <text x="25" y="72" fill="#94a3b8" fontSize="8" fontFamily="monospace">IN: AC+DC</text>
            <line x1="25" y1="85" x2="80" y2="85" stroke="#38bdf8" strokeWidth="2" />
            <line x1="80" y1="67" x2="80" y2="103" stroke="#f59e0b" strokeWidth="3" />
            <line x1="92" y1="67" x2="92" y2="103" stroke="#38bdf8" strokeWidth="3" />
            <line x1="92" y1="85" x2="195" y2="85" stroke="#34d399" strokeWidth="2" />
            <SvgDot cx={150} cy={85} />
            <text x="158" y="78" fill="#34d399" fontSize="8" fontFamily="monospace">OUT: AC only</text>
            <line x1="150" y1="85" x2="150" y2="105" stroke="#64748b" strokeWidth="2" />
            <rect x="138" y="105" width="24" height="36" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="150" y1="141" x2="150" y2="168" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={150} y={168} />
            <text x="168" y="127" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_in</text>
            {/* B: emitter bypass */}
            <text x="245" y="76" fill="#fda4af" fontSize="8" fontFamily="monospace">+12 V</text>
            <line x1="245" y1="62" x2="395" y2="62" stroke="#f43f5e" strokeWidth="2" />
            <line x1="320" y1="62" x2="320" y2="70" stroke="#f43f5e" strokeWidth="2" />
            <rect x="308" y="70" width="24" height="30" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="340" y="88" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_C</text>
            <line x1="320" y1="100" x2="320" y2="106" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="320" cy="122" r="16" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="320" y="126" textAnchor="middle" fill="#f8fafc" fontSize="8" fontFamily="monospace">Q1</text>
            <line x1="320" y1="138" x2="320" y2="158" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={320} cy={158} />
            <rect x="308" y="158" width="24" height="34" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="300" y="178" textAnchor="end" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_E</text>
            <line x1="320" y1="192" x2="320" y2="205" stroke="#64748b" strokeWidth="2" />
            <line x1="320" y1="158" x2="368" y2="158" stroke="#34d399" strokeWidth="2" />
            <line x1="368" y1="158" x2="368" y2="166" stroke="#34d399" strokeWidth="2" />
            <line x1="350" y1="166" x2="386" y2="166" stroke="#f59e0b" strokeWidth="3" />
            <line x1="350" y1="178" x2="386" y2="178" stroke="#38bdf8" strokeWidth="3" />
            <text x="393" y="176" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <line x1="368" y1="178" x2="368" y2="205" stroke="#64748b" strokeWidth="2" />
            <line x1="245" y1="205" x2="395" y2="205" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={320} y={205} />
            <text x="368" y="222" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_E 100 µF</text>
            {/* C: low-pass */}
            <text x="492" y="112" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">R_f 1.59 kΩ</text>
            <text x="445" y="72" fill="#94a3b8" fontSize="8" fontFamily="monospace">IN</text>
            <text x="560" y="72" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace">OUT = 0.707× at f_c</text>
            <line x1="445" y1="85" x2="470" y2="85" stroke="#38bdf8" strokeWidth="2" />
            <rect x="470" y="75" width="44" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="514" y1="85" x2="610" y2="85" stroke="#34d399" strokeWidth="2" />
            <SvgDot cx={560} cy={85} />
            <line x1="560" y1="85" x2="560" y2="108" stroke="#64748b" strokeWidth="2" />
            <line x1="542" y1="108" x2="578" y2="108" stroke="#f59e0b" strokeWidth="3" />
            <line x1="542" y1="120" x2="578" y2="120" stroke="#38bdf8" strokeWidth="3" />
            <line x1="560" y1="120" x2="560" y2="148" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={560} y={148} />
            <text x="570" y="135" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_f 100 nF C0G</text>
            <FormulaPanel
              y={240}
              lines={[
                'FORMULA — f_c = 1 ÷ (2πRC) · LPF: 1 ÷ (2π × 1.59 kΩ × 100 nF) = 1.00 kHz · at f_c |H| = 0.707',
                'Coupling (HPF): f_c = 1 ÷ (2π(R_out + R_in)C) — Lesson 8: 3 Hz into 10.6 kΩ needs C ≈ 5.0 µF',
                'Emitter bypass: f_c = 1 ÷ (2π(R_E ∥ r_e′) × C_E) — above f_c the emitter sits at AC ground',
                'Series C + shunt R = HIGH-pass · series R + shunt C = LOW-pass · X_C = 1 ÷ (2πfC)',
              ]}
            />
          </svg>
        );

      case 'diag-cap-09-opamp-integrator-555-timer':
        return (
          <svg viewBox="0 0 640 318" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Op-Amp Integrator &amp; 555 Astable Oscillator
            </text>
            {/* LEFT: integrator */}
            <line x1="25" y1="95" x2="55" y2="95" stroke="#38bdf8" strokeWidth="2" />
            <text x="25" y="82" fill="#94a3b8" fontSize="8" fontFamily="monospace">V_in</text>
            <rect x="55" y="85" width="46" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="78" y="70" textAnchor="middle" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_in 10 kΩ</text>
            <line x1="101" y1="95" x2="175" y2="95" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={150} cy={95} />
            <text x="146" y="84" textAnchor="end" fill="#34d399" fontSize="8" fontFamily="monospace">0 V virtual GND</text>
            <polygon points="175,70 175,150 245,110" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="183" y="99" fill="#fda4af" fontSize="10" fontFamily="monospace">−</text>
            <text x="183" y="129" fill="#34d399" fontSize="10" fontFamily="monospace">+</text>
            <line x1="160" y1="125" x2="175" y2="125" stroke="#64748b" strokeWidth="2" />
            <line x1="160" y1="125" x2="160" y2="140" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={160} y={140} />
            <line x1="245" y1="110" x2="300" y2="110" stroke="#34d399" strokeWidth="2" />
            <polygon points="300,105 312,110 300,115" fill="#34d399" />
            <text x="300" y="98" fill="#fbbf24" fontSize="9" fontFamily="monospace">V_OUT</text>
            <text x="290" y="128" fill="#94a3b8" fontSize="8" fontFamily="monospace">square in →</text>
            <text x="290" y="142" fill="#94a3b8" fontSize="8" fontFamily="monospace">triangle out</text>
            {/* Feedback: R_f branch (y=36, top) in parallel with C_int branch (y=66) */}
            <line x1="150" y1="95" x2="150" y2="40" stroke="#f59e0b" strokeWidth="1.5" />
            <line x1="150" y1="40" x2="245" y2="40" stroke="#a78bfa" strokeWidth="1.5" />
            <rect x="180" y="30" width="40" height="20" fill="#1e293b" stroke="#a78bfa" strokeWidth="2" />
            <text x="262" y="44" fill="#c4b5fd" fontSize="8" fontFamily="monospace">R_f 100 kΩ bleed</text>
            <line x1="150" y1="70" x2="245" y2="70" stroke="#f59e0b" strokeWidth="2" />
            <line x1="185" y1="52" x2="185" y2="88" stroke="#f59e0b" strokeWidth="3" />
            <line x1="197" y1="52" x2="197" y2="88" stroke="#38bdf8" strokeWidth="3" />
            <text x="146" y="58" textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_int 10 nF PP</text>
            <line x1="245" y1="40" x2="245" y2="110" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="210" y="168" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">supplies ±12 V</text>
            {/* RIGHT: 555 astable */}
            <text x="360" y="32" fill="#fda4af" fontSize="8" fontFamily="monospace">+5.0 V</text>
            <line x1="360" y1="42" x2="600" y2="42" stroke="#f43f5e" strokeWidth="2" />
            <line x1="395" y1="42" x2="395" y2="58" stroke="#f43f5e" strokeWidth="2" />
            <rect x="383" y="58" width="24" height="30" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="375" y="76" textAnchor="end" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_A 4.7 kΩ</text>
            <line x1="395" y1="88" x2="395" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={395} cy={98} />
            <rect x="383" y="98" width="24" height="30" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="375" y="116" textAnchor="end" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_B 4.7 kΩ</text>
            <line x1="395" y1="128" x2="395" y2="168" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={395} cy={150} />
            <text x="395" y="162" textAnchor="middle" fill="#34d399" fontSize="8" fontFamily="monospace">1.67 V ↔ 3.33 V</text>
            <line x1="377" y1="168" x2="413" y2="168" stroke="#f59e0b" strokeWidth="3" />
            <line x1="377" y1="180" x2="413" y2="180" stroke="#38bdf8" strokeWidth="3" />
            <line x1="395" y1="180" x2="395" y2="205" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={395} y={205} />
            <text x="395" y="232" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_timing 100 nF film/C0G</text>
            <rect x="445" y="60" width="85" height="110" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="487" y="110" textAnchor="middle" fill="#f8fafc" fontSize="12" fontFamily="monospace" fontWeight="bold">555</text>
            <text x="487" y="126" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">TIMER</text>
            <line x1="395" y1="98" x2="445" y2="98" stroke="#38bdf8" strokeWidth="2" />
            <text x="420" y="90" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">DIS</text>
            <line x1="395" y1="150" x2="445" y2="150" stroke="#38bdf8" strokeWidth="2" />
            <text x="420" y="142" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">THR/TRIG</text>
            <line x1="487" y1="42" x2="487" y2="60" stroke="#f43f5e" strokeWidth="2" />
            <line x1="487" y1="170" x2="487" y2="190" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={487} y={190} />
            <line x1="530" y1="110" x2="575" y2="110" stroke="#34d399" strokeWidth="2" />
            <polygon points="575,105 587,110 575,115" fill="#34d399" />
            <text x="580" y="98" fill="#fbbf24" fontSize="9" fontFamily="monospace">OUT</text>
            {/* F-LIBC-004: the 555 simplification (Pin-5 10 nF bypass + supply decoupling omitted) is labelled on-canvas, matching the diag-cap-09 spec's designPitfalls entry. */}
            <text x="487" y="241" textAnchor="middle" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">555 simplified: Pin-5 10 nF bypass + supply decoupling omitted</text>
            <FormulaPanel
              y={245}
              lines={[
                'FORMULA — Integrator: v_out = −1 ÷ (R_in × C_int) × ∫v_in dt · R_in × C_int = 100 µs',
                '555 astable: f = 1.44 ÷ ((R_A + 2R_B) × C) · Lesson 9: 4.7 kΩ, 4.7 kΩ, 100 nF → ≈ 1.02 kHz',
                '555 monostable: T = 1.1 × R × C · timing cap cycles ⅓VCC (1.67 V) → ⅔VCC (3.33 V)',
              ]}
            />
          </svg>
        );

      case 'diag-cap-10-crystal-oscillator-load-caps':
        return (
          <svg viewBox="0 0 640 300" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Pierce Crystal Oscillator — Load Capacitors in Series Through Ground
            </text>
            <text x="240" y="50" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="monospace" fontWeight="bold">Y1 · 8.000 MHz · C_L = 12 pF</text>
            <text x="367" y="58" textAnchor="middle" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_ext 220 Ω</text>
            {/* Top resonant loop */}
            <line x1="120" y1="80" x2="208" y2="80" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={180} cy={80} />
            <text x="120" y="70" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="monospace">OSC_IN</text>
            <rect x="208" y="62" width="64" height="36" rx="6" fill="none" stroke="#a78bfa" strokeWidth="2" />
            <line x1="230" y1="68" x2="230" y2="92" stroke="#a78bfa" strokeWidth="3" />
            <line x1="250" y1="68" x2="250" y2="92" stroke="#a78bfa" strokeWidth="3" />
            <line x1="272" y1="80" x2="345" y2="80" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={330} cy={80} />
            <rect x="345" y="70" width="44" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <line x1="389" y1="80" x2="420" y2="80" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={420} cy={80} />
            <text x="420" y="70" textAnchor="middle" fill="#38bdf8" fontSize="8" fontFamily="monospace">OSC_OUT</text>
            <line x1="420" y1="80" x2="420" y2="150" stroke="#38bdf8" strokeWidth="2" />
            <line x1="120" y1="80" x2="120" y2="150" stroke="#38bdf8" strokeWidth="2" />
            {/* Load capacitors to ground */}
            <line x1="194" y1="80" x2="194" y2="100" stroke="#38bdf8" strokeWidth="2" />
            <line x1="176" y1="100" x2="212" y2="100" stroke="#f59e0b" strokeWidth="3" />
            <line x1="176" y1="112" x2="212" y2="112" stroke="#38bdf8" strokeWidth="3" />
            <line x1="194" y1="112" x2="194" y2="132" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={194} y={132} />
            <text x="194" y="70" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_L1</text>
            <line x1="300" y1="80" x2="300" y2="100" stroke="#38bdf8" strokeWidth="2" />
            <line x1="282" y1="100" x2="318" y2="100" stroke="#f59e0b" strokeWidth="3" />
            <line x1="282" y1="112" x2="318" y2="112" stroke="#38bdf8" strokeWidth="3" />
            <line x1="300" y1="112" x2="300" y2="132" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={300} y={132} />
            <text x="300" y="70" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_L2</text>
            <text x="455" y="100" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_L1 = C_L2 = 18 pF</text>
            <text x="455" y="116" fill="#94a3b8" fontSize="8" fontFamily="monospace">0402 C0G ±2%</text>
            <text x="455" y="84" fill="#34d399" fontSize="8" fontFamily="monospace">~1.0 Vpp sine at f_0</text>
            {/* Amplifier */}
            <rect x="100" y="150" width="340" height="62" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="270" y="176" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="monospace" fontWeight="bold">MCU OSCILLATOR AMPLIFIER (INVERTING)</text>
            <text x="270" y="194" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">R_F feedback resistor — inside the MCU · +3.3 V domain</text>
            <FormulaPanel
              y={228}
              lines={[
                'FORMULA — C_L1 & C_L2 in SERIES via GND: C_L = (C_L1×C_L2)÷(C_L1+C_L2) + C_stray',
                'Check: (18 × 18) ÷ 36 + 3 pF = 9 + 3 = 12 pF ✓ · C_L1 = C_L2 = 2 × (12 − 3) = 18 pF (Lesson 9)',
                'C0G/NP0 ONLY — X7R load caps drift the frequency hundreds of ppm over temperature',
              ]}
            />
          </svg>
        );

      case 'diag-cap-11-safety-xy-emi-rc-snubber':
        return (
          <svg viewBox="0 0 640 320" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Mains Class X / Class Y EMI Filter &amp; Inductive Switch RC Snubber
            </text>
            {/* LEFT: mains filter */}
            <text x="30" y="54" fill="#94a3b8" fontSize="8" fontFamily="monospace">230 VAC 50 Hz</text>
            <text x="22" y="72" fill="#fda4af" fontSize="10" fontFamily="monospace" fontWeight="bold">L</text>
            <line x1="30" y1="68" x2="330" y2="68" stroke="#f43f5e" strokeWidth="2" />
            <text x="22" y="152" fill="#38bdf8" fontSize="10" fontFamily="monospace" fontWeight="bold">N</text>
            <line x1="30" y1="148" x2="330" y2="148" stroke="#38bdf8" strokeWidth="2" />
            {/* CX1 across L-N */}
            <line x1="110" y1="68" x2="110" y2="96" stroke="#f43f5e" strokeWidth="2" />
            <line x1="92" y1="96" x2="128" y2="96" stroke="#f59e0b" strokeWidth="3" />
            <line x1="92" y1="108" x2="128" y2="108" stroke="#38bdf8" strokeWidth="3" />
            <line x1="110" y1="108" x2="110" y2="148" stroke="#38bdf8" strokeWidth="2" />
            <text x="110" y="166" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">CX1 · 0.22 µF X2</text>
            <text x="110" y="180" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">275 VAC · L–N differential</text>
            {/* Common-mode choke */}
            <rect x="190" y="52" width="54" height="112" rx="6" fill="#1e293b" stroke="#a78bfa" strokeWidth="1.5" />
            <text x="217" y="104" textAnchor="middle" fill="#c4b5fd" fontSize="9" fontFamily="monospace">CM</text>
            <text x="217" y="118" textAnchor="middle" fill="#94a3b8" fontSize="7" fontFamily="monospace">choke</text>
            <text x="238" y="180" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">common-mode choke</text>
            {/* CY1 / CY2 to earth */}
            <line x1="330" y1="68" x2="352" y2="68" stroke="#f43f5e" strokeWidth="2" />
            <line x1="352" y1="68" x2="352" y2="92" stroke="#f43f5e" strokeWidth="2" />
            <line x1="334" y1="92" x2="370" y2="92" stroke="#f59e0b" strokeWidth="3" />
            <line x1="334" y1="104" x2="370" y2="104" stroke="#38bdf8" strokeWidth="3" />
            <line x1="352" y1="104" x2="352" y2="192" stroke="#64748b" strokeWidth="2" />
            <text x="360" y="88" fill="#fbbf24" fontSize="8" fontFamily="monospace">CY1 · 2.2 nF Y2</text>
            <line x1="315" y1="148" x2="315" y2="158" stroke="#38bdf8" strokeWidth="2" />
            <line x1="297" y1="158" x2="333" y2="158" stroke="#f59e0b" strokeWidth="3" />
            <line x1="297" y1="170" x2="333" y2="170" stroke="#38bdf8" strokeWidth="3" />
            <line x1="315" y1="170" x2="315" y2="192" stroke="#64748b" strokeWidth="2" />
            <text x="360" y="164" fill="#fbbf24" fontSize="8" fontFamily="monospace">CY2 · 2.2 nF Y2</text>
            <line x1="30" y1="192" x2="352" y2="192" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={180} y={192} />
            <text x="30" y="224" fill="#94a3b8" fontSize="8" fontFamily="monospace">PE — protective earth / chassis</text>
            {/* RIGHT: RC snubber across switch */}
            <text x="430" y="54" fill="#94a3b8" fontSize="8" fontFamily="monospace">INDUCTIVE SWITCH NODE</text>
            <line x1="430" y1="68" x2="610" y2="68" stroke="#f43f5e" strokeWidth="2" />
            <line x1="520" y1="68" x2="520" y2="84" stroke="#f43f5e" strokeWidth="2" />
            <path d="M 520 84 c -16 4 -16 14 0 18 c -16 4 -16 14 0 18" fill="none" stroke="#a78bfa" strokeWidth="2" />
            <text x="540" y="104" fill="#c4b5fd" fontSize="8" fontFamily="monospace">L_load</text>
            <line x1="520" y1="120" x2="520" y2="128" stroke="#f59e0b" strokeWidth="2" />
            <SvgDot cx={520} cy={128} />
            <text x="512" y="122" textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="monospace">SW node</text>
            <line x1="520" y1="128" x2="580" y2="128" stroke="#f59e0b" strokeWidth="2" />
            <line x1="520" y1="128" x2="520" y2="140" stroke="#38bdf8" strokeWidth="2" />
            <rect x="496" y="140" width="48" height="26" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="520" y="157" textAnchor="middle" fill="#f8fafc" fontSize="8" fontFamily="monospace">SWITCH</text>
            <line x1="520" y1="166" x2="520" y2="192" stroke="#64748b" strokeWidth="2" />
            <line x1="580" y1="128" x2="580" y2="136" stroke="#f59e0b" strokeWidth="2" />
            <rect x="568" y="136" width="24" height="26" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="580" y="118" textAnchor="middle" fill="#f59e0b" fontSize="8" fontFamily="monospace">R_snub 100 Ω</text>
            <line x1="580" y1="162" x2="580" y2="168" stroke="#f59e0b" strokeWidth="2" />
            <line x1="562" y1="168" x2="598" y2="168" stroke="#f59e0b" strokeWidth="3" />
            <line x1="562" y1="180" x2="598" y2="180" stroke="#38bdf8" strokeWidth="3" />
            <line x1="580" y1="180" x2="580" y2="192" stroke="#64748b" strokeWidth="2" />
            <line x1="430" y1="192" x2="610" y2="192" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={520} y={192} />
            <text x="580" y="210" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_snub 100 nF PP</text>
            <FormulaPanel
              y={232}
              lines={[
                'FORMULA — Y touch current: I = 2πf × C_Y × V · Lesson 3: 2.2 nF, 240 V, 60 Hz → I ≈ 0.20 mA',
                'Snubber: P_Rsnub = f_sw × C_snub × V_bus² — C_snub absorbs turn-off energy, R_snub damps',
                'X = across L–N (differential) · Y = L/N to PE (common-mode) · Y MUST fail open',
                'NEVER fit an ordinary DC film part in an X/Y position — IEC 60384-14 certified only',
              ]}
            />
          </svg>
        );

      case 'diag-cap-12-supercap-backup-charge-pump':
        return (
          <svg viewBox="0 0 640 336" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <text x="20" y="24" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
              Supercapacitor RTC Backup (Diode-OR) &amp; Charge-Pump Doubler
            </text>
            {/* LEFT: supercap backup */}
            <text x="30" y="50" fill="#38bdf8" fontSize="8" fontFamily="monospace">+3.3 V MAIN</text>
            <line x1="30" y1="64" x2="95" y2="64" stroke="#38bdf8" strokeWidth="2" />
            <polygon points="95,54 95,74 115,64" fill="#f43f5e" />
            <line x1="115" y1="54" x2="115" y2="74" stroke="#f43f5e" strokeWidth="3" />
            <text x="105" y="40" textAnchor="middle" fill="#fda4af" fontSize="8" fontFamily="monospace">D1</text>
            <line x1="115" y1="64" x2="140" y2="64" stroke="#38bdf8" strokeWidth="2" />
            <rect x="140" y="54" width="46" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="163" y="44" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">R_chg 68 Ω</text>
            <line x1="186" y1="64" x2="215" y2="64" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={215} cy={64} />
            <text x="215" y="50" textAnchor="middle" fill="#34d399" fontSize="9" fontFamily="monospace" fontWeight="bold">V_BAT</text>
            {/* D2 discharge bypass around R_chg */}
            <line x1="140" y1="64" x2="140" y2="92" stroke="#64748b" strokeWidth="2" />
            <line x1="140" y1="92" x2="150" y2="92" stroke="#64748b" strokeWidth="2" />
            <polygon points="150,84 150,100 166,92" fill="#34d399" />
            <line x1="166" y1="84" x2="166" y2="100" stroke="#34d399" strokeWidth="3" />
            <line x1="166" y1="92" x2="186" y2="92" stroke="#64748b" strokeWidth="2" />
            <line x1="186" y1="92" x2="186" y2="64" stroke="#64748b" strokeWidth="2" />
            <text x="174" y="82" fill="#34d399" fontSize="8" fontFamily="monospace">D2</text>
            {/* Supercap */}
            <line x1="215" y1="64" x2="215" y2="96" stroke="#38bdf8" strokeWidth="2" />
            <SvgDot cx={215} cy={84} />
            <line x1="197" y1="96" x2="233" y2="96" stroke="#f59e0b" strokeWidth="3" />
            <path d="M 197 110 Q 215 100 233 110" fill="none" stroke="#38bdf8" strokeWidth="3" />
            <text x="240" y="100" fill="#fda4af" fontSize="10" fontFamily="monospace">+</text>
            <line x1="215" y1="110" x2="215" y2="150" stroke="#64748b" strokeWidth="2" />
            <text x="192" y="116" textAnchor="end" fill="#94a3b8" fontSize="8" fontFamily="monospace">C_EDLC · supercap</text>
            <text x="192" y="130" textAnchor="end" fill="#fbbf24" fontSize="8" fontFamily="monospace">0.47–1.5 F · 5.5 V</text>
            <line x1="30" y1="150" x2="330" y2="150" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={215} y={150} />
            {/* RTC load fed from V_BAT */}
            <line x1="215" y1="84" x2="292" y2="84" stroke="#34d399" strokeWidth="2" />
            <line x1="292" y1="84" x2="292" y2="88" stroke="#34d399" strokeWidth="2" />
            <rect x="248" y="88" width="88" height="40" rx="6" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
            <text x="292" y="106" textAnchor="middle" fill="#f8fafc" fontSize="8" fontFamily="monospace">RTC / SRAM</text>
            <text x="292" y="120" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">backup load</text>
            <text x="30" y="185" fill="#94a3b8" fontSize="8" fontFamily="monospace">charge: D1 → R_chg → C_EDLC (I_max 45 mA)</text>
            <text x="30" y="201" fill="#94a3b8" fontSize="8" fontFamily="monospace">discharge: C_EDLC → D2 → V_BAT (I_backup 1.5 µA)</text>
            <text x="30" y="217" fill="#34d399" fontSize="8" fontFamily="monospace">V_BAT window: 3.05 V charged → 1.8 V minimum</text>
            {/* RIGHT: charge pump doubler */}
            <text x="352" y="130" fill="#94a3b8" fontSize="8" fontFamily="monospace">+V_in (3.3/5 V)</text>
            <line x1="370" y1="140" x2="440" y2="140" stroke="#38bdf8" strokeWidth="2" />
            <rect x="440" y="105" width="95" height="70" rx="8" fill="#1e293b" stroke="#a78bfa" strokeWidth="2" />
            <text x="487" y="132" textAnchor="middle" fill="#f8fafc" fontSize="8" fontFamily="monospace" fontWeight="bold">CHARGE PUMP</text>
            <text x="487" y="148" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">switches φ1/φ2</text>
            <line x1="462" y1="105" x2="462" y2="72" stroke="#a78bfa" strokeWidth="2" />
            <line x1="462" y1="72" x2="512" y2="72" stroke="#a78bfa" strokeWidth="2" />
            <line x1="480" y1="54" x2="480" y2="90" stroke="#f59e0b" strokeWidth="3" />
            <line x1="492" y1="54" x2="492" y2="90" stroke="#a78bfa" strokeWidth="3" />
            <line x1="512" y1="72" x2="512" y2="105" stroke="#a78bfa" strokeWidth="2" />
            <text x="487" y="44" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_fly 1 µF X7R</text>
            <line x1="535" y1="140" x2="592" y2="140" stroke="#34d399" strokeWidth="2" />
            <SvgDot cx={592} cy={140} />
            <text x="600" y="136" fill="#fbbf24" fontSize="9" fontFamily="monospace">V_OUT</text>
                        <line x1="592" y1="140" x2="592" y2="168" stroke="#34d399" strokeWidth="2" />
            <line x1="574" y1="168" x2="610" y2="168" stroke="#f59e0b" strokeWidth="3" />
            <line x1="574" y1="180" x2="610" y2="180" stroke="#38bdf8" strokeWidth="3" />
            <line x1="592" y1="180" x2="592" y2="205" stroke="#64748b" strokeWidth="2" />
            <SvgGround x={592} y={205} />
            <text x="592" y="232" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="monospace">C_out 1 µF X7R</text>
            <FormulaPanel
              y={248}
              lines={[
                'FORMULA — Backup: t = C × (V_init − V_min) ÷ I_load · Lesson 11: 1.5 F × 2.00 V ÷ 10 µA',
                '= 300,000 s ≈ 83 h · Energy E = ½CV² · uncharged supercap ≈ short: R_chg limits I',
                'Doubler: V_out ≈ 2 × V_in − 2 × V_F — C_fly shuttles charge each cycle, no inductor',
                'NEVER apply 3.3/5 V to a single 2.7 V cell without regulation or series balancing',
              ]}
            />
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 640 220" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            <rect x="16" y="16" width="608" height="188" rx="10" fill="#090d16" stroke="#1e293b" />
            <text x="320" y="42" textAnchor="middle" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold">
              {diagram.title}
            </text>
            <text x="320" y="62" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">
              Topology: {diagram.topologyCategory} | Supply: {diagram.supplyPolarity}
            </text>
            {/* Render component blocks dynamically */}
            {diagram.components.slice(0, 4).map((comp, idx) => {
              const x = 45 + idx * 145;
              return (
                <g key={comp.refDes}>
                  <rect x={x} y="82" width="125" height="62" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.8" />
                  <text x={x + 62} y="104" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace" fontWeight="bold">
                    {comp.refDes} ({comp.type.toUpperCase()})
                  </text>
                  <text x={x + 62} y="124" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontFamily="monospace">
                    {comp.value}
                  </text>
                  {idx < Math.min(diagram.components.length, 4) - 1 && (
                    <line x1={x + 125} y1="113" x2={x + 145} y2="113" stroke="#34d399" strokeWidth="2" />
                  )}
                </g>
              );
            })}
            <text x="320" y="176" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">
              Reference Ground: {diagram.groundReference}
            </text>
          </svg>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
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
            Key Node Voltages & Regimes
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
            Current Paths & Slew Loops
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
