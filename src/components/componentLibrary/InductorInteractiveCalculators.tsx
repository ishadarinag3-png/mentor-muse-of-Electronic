import React, { useState } from 'react';
import type {
  ComponentCalculatorId,
  ComponentInteractiveCalculatorMeta,
} from '../../lib/componentLibrary/types';
import {
  calculateInductiveReactance,
  calculateInductorStoredEnergy,
  calculateSolenoidInductance,
  calculateBuckConverterInductance,
  calculateBoostConverterInductance,
  calculateInductorRippleCurrent,
  calculatePeakAndRmsCurrent,
  calculateMagneticFluxDensity,
  calculateTransformerTurnsRatio,
  calculateTransformerVoltageCurrentRegulation,
  calculateTransformerVaAndEfficiency,
  calculateLcResonance,
  calculateRlcResonance,
  calculateCopperLoss,
  calculateInductorSaturationMargin,
} from '../../lib/componentLibrary/calculators/inductorCalculatorEngine';
import { MathRenderer } from '../common/MathRenderer';
import { Calculator, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

interface InductorInteractiveCalculatorsProps {
  calculatorsMeta: readonly ComponentInteractiveCalculatorMeta[];
  activeCalculatorId?: ComponentCalculatorId;
  onSelectCalculator?: (id: ComponentCalculatorId) => void;
}

export const InductorInteractiveCalculators: React.FC<InductorInteractiveCalculatorsProps> = ({
  calculatorsMeta,
  activeCalculatorId,
  onSelectCalculator,
}) => {
  const [selectedCalcId, setSelectedCalcId] = useState<ComponentCalculatorId>(
    activeCalculatorId && activeCalculatorId.startsWith('calc-ind-')
      ? activeCalculatorId
      : 'calc-ind-01-inductive-reactance',
  );

  const currentId: ComponentCalculatorId =
    activeCalculatorId && activeCalculatorId.startsWith('calc-ind-')
      ? activeCalculatorId
      : selectedCalcId;

  const handleTabChange = (id: ComponentCalculatorId) => {
    setSelectedCalcId(id);
    onSelectCalculator?.(id);
  };

  const activeMeta =
    calculatorsMeta.find((c) => c.id === currentId) ?? calculatorsMeta[0];

  // 1. Inductive Reactance & Q
  const [xlLuh, setXlLuh] = useState('100');
  const [xlFreqHz, setXlFreqHz] = useState('10000');
  const [xlDcr, setXlDcr] = useState('0.25');
  const [xlVrms, setXlVrms] = useState('12');

  // 2. Stored Energy & Kickback
  const [enLuh, setEnLuh] = useState('470');
  const [enCurrA, setEnCurrA] = useState('2.5');
  const [enToffNs, setEnToffNs] = useState('500');

  // 3. Solenoid Inductance
  const [solTurns, setSolTurns] = useState('40');
  const [solDiaMm, setSolDiaMm] = useState('12');
  const [solLenMm, setSolLenMm] = useState('30');
  const [solMur, setSolMur] = useState('1');

  // 4. Buck Converter Inductance
  const [buckVin, setBuckVin] = useState('24');
  const [buckVout, setBuckVout] = useState('5');
  const [buckIout, setBuckIout] = useState('3');
  const [buckFswKhz, setBuckFswKhz] = useState('300');
  const [buckRippleRatio, setBuckRippleRatio] = useState('0.3');

  // 5. Boost Converter Inductance
  const [boostVin, setBoostVin] = useState('5');
  const [boostVout, setBoostVout] = useState('12');
  const [boostIout, setBoostIout] = useState('1.5');
  const [boostFswKhz, setBoostFswKhz] = useState('400');
  const [boostRippleRatio, setBoostRippleRatio] = useState('0.3');

  // 6. Inductor Ripple & Volt-Second Balance
  const [ripVon, setRipVon] = useState('19');
  const [ripLuh, setRipLuh] = useState('15');
  const [ripDuty, setRipDuty] = useState('0.22');
  const [ripFswKhz, setRipFswKhz] = useState('300');

  // 7. Peak, Valley & Triangular RMS Current
  const [pkIdc, setPkIdc] = useState('4.0');
  const [pkDeltaI, setPkDeltaI] = useState('1.2');

  // 8. Core Flux Density (B_pk, ΔB)
  const [fluxLuh, setFluxLuh] = useState('33');
  const [fluxIpk, setFluxIpk] = useState('3.6');
  const [fluxDeltaI, setFluxDeltaI] = useState('1.0');
  const [fluxTurns, setFluxTurns] = useState('22');
  const [fluxAeMm2, setFluxAeMm2] = useState('18.5');
  const [fluxBsat, setFluxBsat] = useState('0.38');

  // 9. Transformer Turns Ratio & Reflected Impedance
  const [trNp, setTrNp] = useState('1150');
  const [trNs, setTrNs] = useState('60');
  const [trVp, setTrVp] = useState('230');
  const [trZload, setTrZload] = useState('8');

  // 10. Practical Transformer Voltage & Load Regulation
  const [regVp, setRegVp] = useState('230');
  const [regRatioN, setRegRatioN] = useState('16.9');
  const [regIs, setRegIs] = useState('2.0');
  const [regRp, setRegRp] = useState('42');
  const [regRs, setRegRs] = useState('0.35');

  // 11. Transformer VA & Efficiency
  const [vaVs, setVaVs] = useState('15');
  const [vaIs, setVaIs] = useState('2.5');
  const [vaPf, setVaPf] = useState('0.65');
  const [vaPcore, setVaPcore] = useState('1.4');
  const [vaPcu, setVaPcu] = useState('2.8');

  // 12. LC Resonance
  const [lcLuh, setLcLuh] = useState('22');
  const [lcCnf, setLcCnf] = useState('100');

  // 13. Series RLC Resonance
  const [rlcLuh, setRlcLuh] = useState('100');
  const [rlcCnf, setRlcCnf] = useState('47');
  const [rlcRohm, setRlcRohm] = useState('2.5');

  // 14. Copper Loss & Skin Depth
  const [cuLenM, setCuLenM] = useState('1.8');
  const [cuDiaMm, setCuDiaMm] = useState('0.8');
  const [cuIdc, setCuIdc] = useState('3.5');
  const [cuIac, setCuIac] = useState('0.6');
  const [cuFreqKhz, setCuFreqKhz] = useState('250');
  const [cuTempC, setCuTempC] = useState('85');

  // 15. Inductor Saturation Margin
  const [satIpk, setSatIpk] = useState('3.8');
  const [satIsat, setSatIsat] = useState('5.2');
  const [satBpk, setSatBpk] = useState('0.28');
  const [satBsat100, setSatBsat100] = useState('0.38');

  const renderCalculatorContent = () => {
    switch (currentId) {
      case 'calc-ind-01-inductive-reactance': {
        const res = calculateInductiveReactance({
          inductanceUh: Number(xlLuh),
          frequencyHz: Number(xlFreqHz),
          dcrOhms: Number(xlDcr),
          appliedRmsVolts: Number(xlVrms),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Inductance L (µH)" value={xlLuh} onChange={setXlLuh} />
              <InputField label="Frequency f (Hz)" value={xlFreqHz} onChange={setXlFreqHz} />
              <InputField label="Winding DCR (Ω)" value={xlDcr} onChange={setXlDcr} />
              <InputField label="Applied AC Voltage (V_rms)" value={xlVrms} onChange={setXlVrms} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Reactance X_L" value={`${res.reactanceOhms.toFixed(2)} Ω`} />
                  <MetricBox label="Impedance |Z|" value={`${res.impedanceMagnitudeOhms.toFixed(2)} Ω`} />
                  <MetricBox label="Phase Angle θ" value={`+${res.phaseAngleDeg.toFixed(2)}°`} />
                  <MetricBox label="Quality Factor Q" value={Number.isFinite(res.qualityFactorQ) ? res.qualityFactorQ.toFixed(1) : '∞'} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-02-inductor-energy': {
        const res = calculateInductorStoredEnergy({
          inductanceUh: Number(enLuh),
          currentAmps: Number(enCurrA),
          turnOffTimeNs: Number(enToffNs),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InputField label="Inductance L (µH)" value={enLuh} onChange={setEnLuh} />
              <InputField label="Inductor Current I (A)" value={enCurrA} onChange={setEnCurrA} />
              <InputField label="Unclamped Turn-Off Δt (ns)" value={enToffNs} onChange={setEnToffNs} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Stored Energy E_L" value={`${res.storedEnergyMj.toFixed(3)} mJ`} />
                  <MetricBox label="Flux Linkage λ" value={`${(res.fluxLinkageWbTurns * 1000).toFixed(3)} mWb·t`} />
                  <MetricBox label="Unclamped Kickback" value={`${res.estimatedKickbackVolts.toFixed(0)} V`} highlight />
                  <MetricBox label="Average Discharge Power (E/Δt)" value={`${res.averageDischargePowerWatts.toFixed(0)} W`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-03-solenoid-inductance': {
        const res = calculateSolenoidInductance({
          turnsN: Number(solTurns),
          coilDiameterMm: Number(solDiaMm),
          coilLengthMm: Number(solLenMm),
          relativePermeabilityMur: Number(solMur),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Number of Turns N" value={solTurns} onChange={setSolTurns} />
              <InputField label="Coil Diameter d (mm)" value={solDiaMm} onChange={setSolDiaMm} />
              <InputField label="Coil Length l (mm)" value={solLenMm} onChange={setSolLenMm} />
              <InputField label="Relative Permeability µ_r" value={solMur} onChange={setSolMur} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Wheeler-approximation L" value={`${res.wheelerCorrectedUh.toFixed(3)} µH`} highlight />
                  <MetricBox label="Ideal Long-Solenoid L" value={`${res.idealLongSolenoidUh.toFixed(3)} µH`} />
                  <MetricBox label="Cross-Section A" value={`${res.crossSectionAreaMm2.toFixed(1)} mm²`} />
                  <MetricBox label="Aspect Ratio l/d" value={res.lengthToDiameterRatio.toFixed(2)} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-04-buck-inductance': {
        const res = calculateBuckConverterInductance({
          vinVolts: Number(buckVin),
          voutVolts: Number(buckVout),
          ioutAmps: Number(buckIout),
          fswKhz: Number(buckFswKhz),
          targetRippleRatio: Number(buckRippleRatio),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <InputField label="Input V_in (V)" value={buckVin} onChange={setBuckVin} />
              <InputField label="Output V_out (V)" value={buckVout} onChange={setBuckVout} />
              <InputField label="Load Current I_out (A)" value={buckIout} onChange={setBuckIout} />
              <InputField label="Switching f_sw (kHz)" value={buckFswKhz} onChange={setBuckFswKhz} />
              <InputField label="Ripple Ratio r (ΔI/I_out)" value={buckRippleRatio} onChange={setBuckRippleRatio} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <MetricBox label="Required L_buck" value={`${res.recommendedInductanceUh.toFixed(2)} µH`} highlight />
                  <MetricBox label="Duty Cycle D" value={`${(res.dutyCycleIdeal * 100).toFixed(1)}%`} />
                  <MetricBox label="Peak Current I_pk" value={`${res.peakInductorCurrentAmps.toFixed(2)} A`} />
                  <MetricBox label="RMS Current I_rms" value={`${res.rmsInductorCurrentAmps.toFixed(2)} A`} />
                  <MetricBox label="BCM Boundary I_crit" value={`${res.criticalBoundaryCurrentAmps.toFixed(2)} A`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-05-boost-inductance': {
        const res = calculateBoostConverterInductance({
          vinVolts: Number(boostVin),
          voutVolts: Number(boostVout),
          ioutAmps: Number(boostIout),
          fswKhz: Number(boostFswKhz),
          targetRippleRatio: Number(boostRippleRatio),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <InputField label="Input V_in (V)" value={boostVin} onChange={setBoostVin} />
              <InputField label="Output V_out (V)" value={boostVout} onChange={setBoostVout} />
              <InputField label="Output Current I_out (A)" value={boostIout} onChange={setBoostIout} />
              <InputField label="Switching f_sw (kHz)" value={boostFswKhz} onChange={setBoostFswKhz} />
              <InputField label="Ripple Ratio r (ΔI/I_in)" value={boostRippleRatio} onChange={setBoostRippleRatio} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <MetricBox label="Required L_boost" value={`${res.recommendedInductanceUh.toFixed(2)} µH`} highlight />
                  <MetricBox label="Duty Cycle D" value={`${(res.dutyCycleIdeal * 100).toFixed(1)}%`} />
                  <MetricBox label="Avg Input I_L,avg" value={`${res.averageInductorCurrentAmps.toFixed(2)} A`} />
                  <MetricBox label="Peak Switch I_pk" value={`${res.peakInductorCurrentAmps.toFixed(2)} A`} />
                  <MetricBox label="DCM Boundary I_out,crit" value={`${res.criticalLoadCurrentAmps.toFixed(2)} A`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-06-inductor-ripple-current': {
        const res = calculateInductorRippleCurrent({
          appliedOnVolts: Number(ripVon),
          inductanceUh: Number(ripLuh),
          dutyCycle: Number(ripDuty),
          fswKhz: Number(ripFswKhz),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Applied ON Voltage V_on (V)" value={ripVon} onChange={setRipVon} />
              <InputField label="Inductance L (µH)" value={ripLuh} onChange={setRipLuh} />
              <InputField label="Duty Cycle D (0–1)" value={ripDuty} onChange={setRipDuty} />
              <InputField label="Switching f_sw (kHz)" value={ripFswKhz} onChange={setRipFswKhz} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Ripple Current ΔI_L" value={`${res.rippleCurrentAmps.toFixed(3)} A`} highlight />
                  <MetricBox label="ET Product" value={`${res.voltMicroseconds.toFixed(2)} V·µs`} />
                  <MetricBox label="Slew Rate di/dt" value={`${res.currentSlopeAmpsPerUs.toFixed(3)} A/µs`} />
                  <MetricBox label="ON Time t_on" value={`${res.onTimeUs.toFixed(2)} µs`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-07-peak-rms-current': {
        const res = calculatePeakAndRmsCurrent({
          dcCurrentAmps: Number(pkIdc),
          rippleCurrentPeakToPeakAmps: Number(pkDeltaI),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField label="DC Average Current I_DC (A)" value={pkIdc} onChange={setPkIdc} />
              <InputField label="Peak-to-Peak Ripple ΔI_L (A)" value={pkDeltaI} onChange={setPkDeltaI} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Peak Current I_pk" value={`${res.peakCurrentAmps.toFixed(3)} A`} highlight />
                  <MetricBox label="Valley Current I_min" value={`${res.valleyCurrentAmps.toFixed(3)} A`} />
                  <MetricBox label="Total RMS Current" value={`${res.totalRmsCurrentAmps.toFixed(3)} A`} />
                  <MetricBox label="AC Ripple RMS" value={`${res.acRmsRippleAmps.toFixed(3)} A`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-08-flux-density': {
        const res = calculateMagneticFluxDensity({
          inductanceUh: Number(fluxLuh),
          peakCurrentAmps: Number(fluxIpk),
          rippleCurrentAmps: Number(fluxDeltaI),
          turnsN: Number(fluxTurns),
          effectiveAreaMm2: Number(fluxAeMm2),
          coreBsatTesla: Number(fluxBsat),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <InputField label="L (µH)" value={fluxLuh} onChange={setFluxLuh} />
              <InputField label="I_pk (A)" value={fluxIpk} onChange={setFluxIpk} />
              <InputField label="ΔI_L (A)" value={fluxDeltaI} onChange={setFluxDeltaI} />
              <InputField label="Turns N" value={fluxTurns} onChange={setFluxTurns} />
              <InputField label="Core A_e (mm²)" value={fluxAeMm2} onChange={setFluxAeMm2} />
              <InputField label="Core B_sat (T)" value={fluxBsat} onChange={setFluxBsat} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Peak Flux B_pk" value={`${res.peakFluxDensityTesla.toFixed(3)} T`} highlight />
                  <MetricBox label="AC Swing ΔB" value={`${(res.acFluxSwingTesla * 1000).toFixed(1)} mT`} />
                  <MetricBox label="Min Safe Turns N_min" value={`${res.minimumTurnsToAvoidSat} turns`} />
                  <MetricBox label="Saturation Margin" value={`${res.saturationMarginPercent.toFixed(1)}%`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-09-transformer-turns-ratio': {
        const res = calculateTransformerTurnsRatio({
          primaryTurnsNp: Number(trNp),
          secondaryTurnsNs: Number(trNs),
          primaryVoltageVolts: Number(trVp),
          loadImpedanceOhms: Number(trZload),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Primary Turns N_p" value={trNp} onChange={setTrNp} />
              <InputField label="Secondary Turns N_s" value={trNs} onChange={setTrNs} />
              <InputField label="Primary AC Voltage V_p (V)" value={trVp} onChange={setTrVp} />
              <InputField label="Secondary Load Z_L (Ω)" value={trZload} onChange={setTrZload} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Turns Ratio n" value={`${res.turnsRatioN.toFixed(2)}:1 (${res.stepType})`} highlight />
                  <MetricBox label="Secondary Voltage V_s" value={`${res.secondaryVoltageVolts.toFixed(2)} V`} />
                  <MetricBox label="Reflected Primary Z_p" value={`${res.reflectedPrimaryImpedanceOhms.toFixed(1)} Ω`} />
                  <MetricBox label="Primary Current I_p" value={`${res.primaryCurrentAmps.toFixed(3)} A`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-10-transformer-voltage-current': {
        const res = calculateTransformerVoltageCurrentRegulation({
          primaryVolts: Number(regVp),
          turnsRatioN: Number(regRatioN),
          secondaryLoadCurrentAmps: Number(regIs),
          primaryWindingResistanceOhms: Number(regRp),
          secondaryWindingResistanceOhms: Number(regRs),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <InputField label="Primary V_p (V)" value={regVp} onChange={setRegVp} />
              <InputField label="Turns Ratio n (N_p/N_s)" value={regRatioN} onChange={setRegRatioN} />
              <InputField label="Load Current I_s (A)" value={regIs} onChange={setRegIs} />
              <InputField label="Primary R_p (Ω)" value={regRp} onChange={setRegRp} />
              <InputField label="Secondary R_s (Ω)" value={regRs} onChange={setRegRs} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Full-Load V_s(FL)" value={`${res.fullLoadSecondaryVolts.toFixed(2)} V`} highlight />
                  <MetricBox label="No-Load V_s(NL)" value={`${res.noLoadSecondaryVolts.toFixed(2)} V`} />
                  <MetricBox label="Load Regulation" value={`${res.regulationPercent.toFixed(2)}%`} />
                  <MetricBox label="Equiv. R_eq,s" value={`${res.equivalentSecondaryResistanceOhms.toFixed(3)} Ω`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-11-transformer-va-efficiency': {
        const res = calculateTransformerVaAndEfficiency({
          secondaryVoltsRms: Number(vaVs),
          secondaryCurrentRms: Number(vaIs),
          loadPowerFactor: Number(vaPf),
          coreLossWatts: Number(vaPcore),
          copperLossAtFullLoadWatts: Number(vaPcu),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <InputField label="Secondary V_s (V_rms)" value={vaVs} onChange={setVaVs} />
              <InputField label="Secondary I_s (A_rms)" value={vaIs} onChange={setVaIs} />
              <InputField label="Power Factor PF" value={vaPf} onChange={setVaPf} />
              <InputField label="Core Loss P_core (W)" value={vaPcore} onChange={setVaPcore} />
              <InputField label="Copper Loss P_cu (W)" value={vaPcu} onChange={setVaPcu} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Apparent Power S" value={`${res.apparentPowerVa.toFixed(1)} VA`} highlight />
                  <MetricBox label="Real Power P_out" value={`${res.realOutputPowerWatts.toFixed(1)} W`} />
                  <MetricBox label="Efficiency η" value={`${res.efficiencyPercent.toFixed(2)}%`} />
                  <MetricBox label="Peak-η Load Point" value={`${(res.optimalLoadFractionForMaxEfficiency * 100).toFixed(1)}%`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-12-lc-resonance': {
        const res = calculateLcResonance({
          inductanceUh: Number(lcLuh),
          capacitanceNf: Number(lcCnf),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InputField label="Inductance L (µH)" value={lcLuh} onChange={setLcLuh} />
              <InputField label="Capacitance C (nF)" value={lcCnf} onChange={setLcCnf} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <MetricBox label="Resonant Frequency f_0" value={`${res.resonantFrequencyKhz.toFixed(3)} kHz`} highlight />
                  <MetricBox label="Characteristic Z_0" value={`${res.characteristicImpedanceOhms.toFixed(2)} Ω`} />
                  <MetricBox label="Angular ω_0" value={`${res.angularFrequencyRadPerSec.toFixed(0)} rad/s`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-13-rlc-resonance': {
        const res = calculateRlcResonance({
          inductanceUh: Number(rlcLuh),
          capacitanceNf: Number(rlcCnf),
          seriesResistanceOhms: Number(rlcRohm),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <InputField label="Inductance L (µH)" value={rlcLuh} onChange={setRlcLuh} />
              <InputField label="Capacitance C (nF)" value={rlcCnf} onChange={setRlcCnf} />
              <InputField label="Series Resistance R (Ω)" value={rlcRohm} onChange={setRlcRohm} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Resonant f_0" value={`${(res.resonantFrequencyHz / 1000).toFixed(2)} kHz`} highlight />
                  <MetricBox label="Quality Factor Q" value={res.qualityFactorQ.toFixed(2)} />
                  <MetricBox label="-3 dB Bandwidth" value={`${res.bandwidthHz.toFixed(0)} Hz`} />
                  <MetricBox label="Damping Regime" value={res.dampingRegime} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-14-copper-loss': {
        const res = calculateCopperLoss({
          wireLengthMeters: Number(cuLenM),
          wireDiameterMm: Number(cuDiaMm),
          dcCurrentAmps: Number(cuIdc),
          acRmsCurrentAmps: Number(cuIac),
          frequencyKhz: Number(cuFreqKhz),
          operatingTempC: Number(cuTempC),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <InputField label="Wire Length (m)" value={cuLenM} onChange={setCuLenM} />
              <InputField label="Wire Dia d (mm)" value={cuDiaMm} onChange={setCuDiaMm} />
              <InputField label="DC Current I_DC (A)" value={cuIdc} onChange={setCuIdc} />
              <InputField label="AC Ripple I_AC,rms (A)" value={cuIac} onChange={setCuIac} />
              <InputField label="Frequency f (kHz)" value={cuFreqKhz} onChange={setCuFreqKhz} />
              <InputField label="Winding Temp (°C)" value={cuTempC} onChange={setCuTempC} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <MetricBox label="Total Copper Loss" value={`${res.totalCopperLossWatts.toFixed(3)} W`} highlight />
                  <MetricBox label="Hot DCR" value={`${res.dcResistanceOhms.toFixed(4)} Ω`} />
                  <MetricBox label="Skin Depth δ" value={`${res.skinDepthMm.toFixed(3)} mm`} />
                  <MetricBox label="Current Density J" value={`${res.currentDensityAmpsPerMm2.toFixed(2)} A/mm²`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }

      case 'calc-ind-15-saturation-margin':
      default: {
        const res = calculateInductorSaturationMargin({
          operatingPeakCurrentAmps: Number(satIpk),
          datasheetIsatAmps: Number(satIsat),
          operatingPeakFluxTesla: Number(satBpk),
          highTempBsatTesla: Number(satBsat100),
        });
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <InputField label="Operating I_pk (A)" value={satIpk} onChange={setSatIpk} />
              <InputField label="Datasheet I_sat (A)" value={satIsat} onChange={setSatIsat} />
              <InputField label="Operating B_pk (T)" value={satBpk} onChange={setSatBpk} />
              <InputField label="100°C Core B_sat (T)" value={satBsat100} onChange={setSatBsat100} />
            </div>
            {res.valid ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <MetricBox label="Safety Status" value={res.safetyStatus} highlight />
                  <MetricBox label="Current Headroom" value={`${res.currentMarginPercent.toFixed(1)}%`} />
                  <MetricBox label="100°C Flux Headroom" value={`${res.fluxMarginPercent.toFixed(1)}%`} />
                </div>
                <StepsAndWarnings steps={res.steps} assumptions={res.assumptions} warnings={res.warnings} />
              </>
            ) : (
              <ErrorBanner message={res.error} />
            )}
          </div>
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {calculatorsMeta.map((calc, idx) => {
          const isSelected = calc.id === currentId;
          return (
            <button
              key={calc.id}
              type="button"
              onClick={() => handleTabChange(calc.id)}
              className={`px-3 py-2 rounded-xl text-xs font-mono border transition-all text-left flex items-center gap-2 ${
                isSelected
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span className="px-1.5 py-0.5 rounded bg-slate-950 text-[11px] text-amber-400">
                #{idx + 1}
              </span>
              <span>{calc.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Calculator Card */}
      {activeMeta && (
        <div className="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400 uppercase tracking-wider">
                <Calculator className="w-4 h-4" />
                <span>Interactive Magnetic & Transformer Engineering Calculator</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-100 mt-1">
                {activeMeta.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{activeMeta.shortDescription}</p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
              <div className="text-[11px] font-mono uppercase text-slate-500 mb-1">
                Governing Law
              </div>
              <MathRenderer latex={activeMeta.primaryFormulaLatex} />
            </div>
          </div>

          {renderCalculatorContent()}
        </div>
      )}
    </div>
  );
};

const InputField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <label className="block space-y-1">
    <span className="text-xs font-mono text-slate-300">{label}</span>
    <input
      type="number"
      step="any"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm font-mono focus:outline-none focus:border-amber-500/60"
    />
  </label>
);

const MetricBox: React.FC<{
  label: string;
  value: string;
  highlight?: boolean;
}> = ({ label, value, highlight }) => (
  <div
    className={`p-3.5 rounded-xl border ${
      highlight
        ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
        : 'bg-slate-950/80 border-slate-800 text-slate-100'
    }`}
  >
    <div className="text-[11px] font-mono uppercase text-slate-400">{label}</div>
    <div className="text-sm sm:text-base font-bold font-mono mt-1">{value}</div>
  </div>
);

const ErrorBanner: React.FC<{ message?: string }> = ({ message }) => (
  <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-mono flex items-center gap-2">
    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
    <span>{message ?? 'Invalid input parameters.'}</span>
  </div>
);

const StepsAndWarnings: React.FC<{
  steps: string[];
  assumptions: string[];
  warnings: string[];
}> = ({ steps, assumptions, warnings }) => (
  <div className="space-y-3 pt-2">
    {warnings.length > 0 && (
      <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-amber-300 font-bold">
          <AlertTriangle className="w-4 h-4" />
          <span>Engineering Design Warnings</span>
        </div>
        {warnings.map((w, i) => (
          <p key={i} className="text-xs text-amber-100/90 leading-relaxed">
            • {w}
          </p>
        ))}
      </div>
    )}

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-emerald-400 font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Step-by-Step Derivation</span>
        </div>
        {steps.map((s, i) => (
          <div key={i} className="text-xs font-mono text-slate-300 leading-relaxed">
            {s}
          </div>
        ))}
      </div>

      <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-mono uppercase text-sky-400 font-bold">
          <Info className="w-3.5 h-3.5" />
          <span>Physical Assumptions & Boundaries</span>
        </div>
        {assumptions.map((a, i) => (
          <div key={i} className="text-xs text-slate-300 leading-relaxed">
            • {a}
          </div>
        ))}
      </div>
    </div>
  </div>
);
