import React from 'react';
import type {
  ComponentCalculatorId,
  ComponentCircuitDiagramSpec,
} from '../../lib/componentLibrary/types';
import { Calculator as CalculatorIcon, Cpu, AlertTriangle } from 'lucide-react';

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
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* DC Source */}
            <circle cx="80" cy="115" r="24" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="80" y="110" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">+V_S</text>
            <text x="80" y="125" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">12.0V</text>
            <line x1="80" y1="91" x2="80" y2="40" stroke="#38bdf8" strokeWidth="2" />
            <line x1="80" y1="40" x2="310" y2="40" stroke="#38bdf8" strokeWidth="2" />
            <line x1="310" y1="40" x2="310" y2="68" stroke="#38bdf8" strokeWidth="2" />
            {/* Anode Plate */}
            <rect x="200" y="68" width="220" height="14" rx="2" fill="#f59e0b" />
            <text x="310" y="60" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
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
            {/* Ground */}
            <line x1="195" y1="195" x2="195" y2="208" stroke="#94a3b8" strokeWidth="2" />
            <line x1="183" y1="208" x2="207" y2="208" stroke="#94a3b8" strokeWidth="2" />
            <line x1="188" y1="213" x2="202" y2="213" stroke="#94a3b8" strokeWidth="2" />
          </svg>
        );

      case 'diag-cap-02-rc-charge-discharge-curves':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Left: Series RC Schematic */}
            <circle cx="55" cy="125" r="20" fill="none" stroke="#38bdf8" strokeWidth="2" />
            <text x="55" y="129" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">V_S</text>
            <line x1="55" y1="105" x2="55" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <line x1="55" y1="55" x2="115" y2="55" stroke="#38bdf8" strokeWidth="2" />
            {/* Resistor R */}
            <rect x="115" y="45" width="55" height="20" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
            <text x="142" y="38" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">R (10kΩ)</text>
            <line x1="170" y1="55" x2="230" y2="55" stroke="#38bdf8" strokeWidth="2" />
            <text x="235" y="48" fill="#34d399" fontSize="10" fontFamily="monospace">v_C(t)</text>
            {/* Capacitor C */}
            <line x1="215" y1="55" x2="215" y2="110" stroke="#38bdf8" strokeWidth="2" />
            <line x1="197" y1="110" x2="233" y2="110" stroke="#f59e0b" strokeWidth="3" />
            <line x1="197" y1="122" x2="233" y2="122" stroke="#38bdf8" strokeWidth="3" />
            <text x="262" y="120" fill="#f8fafc" fontSize="10" fontFamily="monospace">C (100µF)</text>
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
            <text x="515" y="68" fill="#34d399" fontSize="10" fontFamily="monospace">Charge: V_S(1 - e^-t/τ)</text>
            <text x="505" y="165" fill="#f43f5e" fontSize="10" fontFamily="monospace">Discharge: V_0·e^-t/τ</text>
          </svg>
        );

      case 'diag-cap-03-parasitic-esr-esl-impedance':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
            {/* Top: Equivalent RLC Model */}
            <text x="20" y="26" fill="#fbbf24" fontSize="11" fontFamily="monospace">
              Real Capacitor Equivalent Model: Z(f) = ESR + j(2πf·ESL - 1/(2πfC))
            </text>
            <line x1="30" y1="65" x2="85" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <line x1="85" y1="48" x2="85" y2="82" stroke="#f59e0b" strokeWidth="3" />
            <line x1="95" y1="48" x2="95" y2="82" stroke="#f59e0b" strokeWidth="3" />
            <text x="90" y="42" textAnchor="middle" fill="#f8fafc" fontSize="10" fontFamily="monospace">C_nom</text>
            <line x1="95" y1="65" x2="145" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <rect x="145" y="55" width="50" height="20" fill="#1e293b" stroke="#f43f5e" strokeWidth="2" />
            <text x="170" y="48" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">ESR</text>
            <line x1="195" y1="65" x2="235" y2="65" stroke="#38bdf8" strokeWidth="2" />
            <path d="M 235 65 Q 245 45 255 65 Q 265 45 275 65 Q 285 45 295 65" fill="none" stroke="#a78bfa" strokeWidth="2" />
            <text x="265" y="45" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="monospace">ESL</text>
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
          </svg>
        );

      case 'diag-cap-05-full-wave-rectifier-ripple':
        return (
          <svg viewBox="0 0 640 230" className="w-full h-auto bg-slate-950 rounded-xl border border-slate-800">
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
            <line x1="225" y1="148" x2="225" y2="185" stroke="#64748b" strokeWidth="2" />
            <text x="225" y="202" textAnchor="middle" fill="#fbbf24" fontSize="10" fontFamily="monospace">C_bulk</text>
            {/* R_load */}
            <rect x="285" y="130" width="20" height="40" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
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
            <text x="485" y="55" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace">ΔV_ripple ≈ I_load / (2·f·C)</text>
            <text x="485" y="155" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="monospace">Narrow I_cap Charging Pulses</text>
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
