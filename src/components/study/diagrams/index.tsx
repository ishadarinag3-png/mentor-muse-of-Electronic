import React from 'react';
import {
  EnergyCycleDiagram, DriftVsFieldDiagram, AtomShellsDiagram, FreeElectronDiagram,
  ChargeQuantizationDiagram, ChargingProcessDiagram, CoulombForcesDiagram,
  InverseSquareDiagram, FieldLinesDiagram, ParallelPlatesDiagram,
} from './chapter1DiagramsA';
import {
  PotentialHillDiagram, CapacitorChargingDiagram, VoltageStaircaseDiagram,
  VoltmeterDiagram, DrudeLatticeDiagram, DriftCollisionsDiagram,
  PolarizationDiagram, BreakdownDiagram,
} from './chapter1DiagramsB';
import {
  SiLatticeDiagram, BandGenerationDiagram, CarrierAvailabilityDiagram,
  ResistivitySpectrumDiagram, BandgapSpectrumDiagram, OctetBondingDiagram,
  ZoomChainDiagram, TierFlowDiagram,
} from './chapter1DiagramsC';
import {
  ChargeAccumulationDiagram, ChargeCountingDiagram, CurrentCrossSectionDiagram,
  CurrentDirectionsDiagram, TwoSpeedsDiagram, SwitchSequenceDiagram,
  CurrentDensityDiagram, TraceHeatingDiagram,
} from './chapter2DiagramsA';
import {
  PotentialProfileDiagram, LoopWalkDiagram, EnergyPerChargeDiagram,
  LoopEnergyLedgerDiagram, DifferentialVoltageDiagram, FloatingMeasurementDiagram,
  RealBatteryDiagram, TerminalSagDiagram,
} from './chapter2DiagramsB';
import {
  EnergyBarsDiagram, CapacitorPulseDiagram, PassiveSignDiagram,
  PowerBalanceDiagram, ThermalOhmsLawDiagram, FuseOperationDiagram,
  GeometryLawDiagram, CollisionPathDiagram,
} from './chapter2DiagramsC';
import {
  UnitCubeDiagram, MaterialRankingDiagram, ParallelConductanceDiagram,
  CurrentDividerFlowDiagram, RtCurvesDiagram, RtdChainDiagram,
  KelvinDiagram, SneakPathDiagram,
} from './chapter2DiagramsD';
import {
  UnitsWebDiagram, UnitDerivationDiagram, PrefixLadderDiagram,
  CodeDecodingDiagram, UnitCancellationDiagram, ErrorHuntDiagram,
  EnergyChainMapDiagram, CoulombJourneyDiagram,
} from './chapter2DiagramsE';
import {
  OhmWheelDiagram, WheelUsageDiagram, MythRealityDiagram,
  ReturnLoopDiagram, RoundingDiagram, EstimationFlowDiagram,
  EvPowertrainDiagram, EvEnergyFlowDiagram,
} from './chapter2DiagramsF';
import {
  CircuitAnatomyDiagram, EnergyRoundTripDiagram, NodesBranchesDiagram,
  CountingMethodDiagram, SymbolGalleryDiagram, BenchToPaperDiagram,
  SeriesCircuitDiagram, SeriesReductionDiagram,
} from './chapter3DiagramsA';
import {
  ParallelCircuitDiagram, ParallelReductionDiagram, SeriesParallelNetworkDiagram,
  ReductionStepsDiagram, VoltageDividerDiagram, WiperSweepDiagram,
  CurrentShuntDiagram, InverseProportionDiagram,
} from './chapter3DiagramsB';
import {
  KclNodeDiagram, KclMethodDiagram, KvlLoopDiagram, KvlLoopWalkDiagram,
  TwoNodeNetworkDiagram, SystematicMethodDiagram, TellegenBalanceDiagram,
  PowerAuditDiagram,
} from './chapter3DiagramsC';
import {
  OpenCircuitDiagram, VoltageHuntDiagram, ShortCircuitDiagram,
  ShortEventDiagram, WireResistanceDiagram, WireTheftDiagram,
  LoadedDividerDiagram, LoadingStepsDiagram,
} from './chapter3DiagramsD';
import {
  SourceEquivalenceDiagram, EquivalenceTestDiagram, SuperpositionCircuitDiagram,
  TurnOffRulesDiagram, TheveninEquivalentDiagram, TheveninRecipeDiagram,
  NortonEquivalentDiagram, NortonRecipeDiagram,
} from './chapter3DiagramsE';
import {
  MaxPowerCurveDiagram, MaxPowerRecipeDiagram, DeltaWyeDiagram,
  DeltaWyeStepsDiagram, WheatstoneBridgeDiagram, BridgeBalanceDiagram,
  FaultyBoardDiagram, HalfSplitDiagram,
} from './chapter3DiagramsF';
import {
  TwoRolesDiagram, RolePickerDiagram, MetalFilmCutawayDiagram, LaserTrimDiagram,
} from './chapter4DiagramsA';
import {
  ColorBandsDiagram, FiveBandDecodeDiagram, SmdMarkingsDiagram, PackageLadderDiagram,
} from './chapter4DiagramsB';
import {
  DeratingCurveDiagram, HeatPathDiagram, RfModelDiagram, ZVsFreqDiagram,
} from './chapter4DiagramsC';
import {
  NoiseCircuitDiagram, SulfurFailureDiagram, HvStringDiagram, SelectionFlowDiagram,
} from './chapter4DiagramsD';
import {
  DriftToCircuitDiagram, FieldChainDiagram, ViQuadrantsDiagram, StaticVsDynamicDiagram,
} from './chapter5DiagramsA';
import {
  NonOhmicCurvesDiagram, InrushTimelineDiagram, BenchSetupDiagram, RegressionPlotDiagram,
} from './chapter5DiagramsB';
import {
  DmmArchitectureDiagram, DualSlopeDiagram,
} from './chapter6DiagramsA';
import {
  LoadingCircuitDiagram, RmsVsAverageDiagram, BurdenCircuitDiagram, ParallelDisasterDiagram,
} from './chapter6DiagramsB';
import {
  KelvinSetupDiagram, TwoWireErrorDiagram, CatChainDiagram, SurgeJourneyDiagram,
} from './chapter6DiagramsC';
import {
  Lab1SetupDiagram, Lab1PlotDiagram, LabLoadedDividerDiagram, TheveninMethodDiagram,
} from './chapter7DiagramsA';
import {
  SharedGroundDiagram, StarFixDiagram,
} from './chapter7DiagramsB';
import {
  FndOhmsCircuitDiagram, FndOhmsTriangleDiagram, FndDividerCircuitDiagram, FndLoadingSagDiagram,
} from './foundationalDiagramsA';
import {
  NodePotentialsDiagram, BandComparisonDiagram, HierarchyTiersDiagram,
  DividerPotentialsDiagram, CodeReferenceDiagram, AnchorGridDiagram,
  OpenCircuitHuntDiagram, SourceTransformPanelsDiagram, SuperpositionPanelsDiagram,
  ColorCodeTableDiagram, CatRatingsTableDiagram,
} from './headlineDiagrams';
import {
  FndRcLowpassDiagram, FndBodePlotDiagram, FndInvertingAmpDiagram, FndSignalJourneyDiagram,
} from './foundationalDiagramsB';
import {
  I2cBusDiagram, I2cTimingDiagram, PwmTimerDiagram,
} from './syllabusDiagramsF09';
import {
  VoltagePressureDiagram, OhmsLawDiagram, KclKvlDiagram, KclSplitDiagram,
  SylCapacitorChargingDiagram, InductorFlybackDiagram, DiodeBridgeDiagram,
} from './syllabusDiagramsF01F02';
import {
  TheveninDividerDiagram, LoadingSagDiagram,
} from './syllabusDiagramsF03';
import {
  MosfetSwitchDiagram, MosfetThresholdDiagram, CeAmplifierDiagram, CeWaveformDiagram,
} from './syllabusDiagramsF04';
import {
  OpAmpInvertingDiagram, OpAmpFeedbackDiagram, SchmittCircuitDiagram, SchmittHysteresisDiagram,
} from './syllabusDiagramsF05';
import {
  RcLowpassDiagram, RcBodeDiagram, SallenKeyDiagram, SallenKeyBodeDiagram,
} from './syllabusDiagramsF06';
import {
  FloatingPullupDiagram, FloatingWanderDiagram, SrLatchDiagram, BounceDebounceDiagram,
} from './syllabusDiagramsF07';
import {
  TristateBusDiagram, BusTimingDiagram, SynchronizerDiagram, MetastabilityTimingDiagram,
} from './syllabusDiagramsF08';
import {
  BuckConverterDiagram, BuckWaveformsDiagram, BoostConverterDiagram, BoostWaveformsDiagram,
} from './syllabusDiagramsF10';
import {
  FlybackSnubberDiagram, FlybackSpikeDiagram, ImpedanceMatchingDiagram, ReflectionTdrDiagram,
  SuperhetDiagram, SuperhetMixingDiagram, PnJunctionDiagram, PnBarrierBiasDiagram,
  CmosSizingDiagram, CmosEdgesDiagram, ReturnCurrentDiagram, ReturnDensityDiagram,
} from './syllabusDiagramsF11to16';
import {
  KelvinCompareDiagram, KelvinErrorDiagram, PidLoopDiagram, PidStepDiagram,
  CdcSynchronizerDiagram, CdcTimingDiagram, NyquistSamplingDiagram, NyquistSpectrumDiagram,
  TiaCircuitDiagram, TiaStabilityDiagram,
} from './syllabusDiagramsF17to21';
import {
  TvsClampDiagram, TvsThresholdDiagram, MlccBiasDiagram, MlccDomainsDiagram,
  GanHemtDiagram, GanBandDiagram, PowerTreeDiagram, PowerEfficiencyDiagram,
  ProbeGroundingDiagram, ProbeResonanceDiagram,
} from './syllabusDiagramsF22to26';
import { UnoTourDiagram, ThreeLayersProcess } from './arduinoDiagramsA';
import { UnoPinoutDiagram, PowerTreeDiagram as ArduinoPowerTreeDiagram, BoardCompareDiagram } from './arduinoDiagramsB';
import { IdeMapDiagram, UploadFlowProcess } from './arduinoDiagramsC';
import { SketchFlowProcess, LedWiringDiagram } from './arduinoDiagramsD';
import { ChaseWiringDiagram, SosTimingProcess } from './arduinoDiagramsE';
import { ButtonPullupWiringDiagram, BounceTimingProcess } from './arduinoDiagramsF';
import { PotDividerWiringDiagram, AdcStaircaseProcess } from './arduinoDiagramsG';
import { PwmWaveformsProcess, RgbWiringDiagram } from './arduinoDiagramsH';
import { UartFrameProcess, SerialMapDiagram } from './arduinoDiagramsI';
import { LdrDividerWiringDiagram, LdrResponseProcess } from './arduinoDiagramsJ';
import { Dht11WiringDiagram, Dht11ProtocolProcess } from './arduinoDiagramsK';
import { Hcsr04PirWiringDiagram, Hcsr04EchoTimingProcess } from './arduinoDiagramsL';
import { ServoBuzzerRelayWiringDiagram, ServoPulseFrameProcess } from './arduinoDiagramsM';
import { TrafficLightWiringDiagram, TrafficStateMachineProcess } from './arduinoDiagramsN';
import { VoltmeterLcdWiringDiagram, VoltmeterSignalChainProcess } from './arduinoDiagramsO';
import { RobotL298nWiringDiagram, RobotScanDecideProcess } from './arduinoDiagramsP';
import { UploadFlowProcess as TroubleshootingUploadFlowProcess, UsbSerialPathDiagram } from './arduinoDiagramsQ';

/**
 * Diagram registry for the Visual-First mechanism: lesson data references a
 * diagram by string id (`visuals[].diagramId`); the reader resolves it here.
 * Future chapters register their diagrams in this same map.
 */
export const LESSON_DIAGRAM_COMPONENTS: Record<string, React.ComponentType> = {
  'ch1-d-energy-cycle': EnergyCycleDiagram,
  'ch1-p-drift-vs-field': DriftVsFieldDiagram,
  'ch1-d-atom-shells': AtomShellsDiagram,
  'ch1-p-free-electron': FreeElectronDiagram,
  'ch1-d-charge-quantization': ChargeQuantizationDiagram,
  'ch1-p-charging-process': ChargingProcessDiagram,
  'ch1-d-coulomb-forces': CoulombForcesDiagram,
  'ch1-p-inverse-square': InverseSquareDiagram,
  'ch1-d-field-lines': FieldLinesDiagram,
  'ch1-p-parallel-plates': ParallelPlatesDiagram,
  'ch1-d-potential-hill': PotentialHillDiagram,
  'ch1-p-capacitor-charging': CapacitorChargingDiagram,
  'ch1-d-voltage-staircase': VoltageStaircaseDiagram,
  'ch1-p-voltmeter': VoltmeterDiagram,
  'ch1-d-drude-lattice': DrudeLatticeDiagram,
  'ch1-p-drift-collisions': DriftCollisionsDiagram,
  'ch1-d-polarization': PolarizationDiagram,
  'ch1-p-breakdown': BreakdownDiagram,
  'ch1-d-si-lattice': SiLatticeDiagram,
  'ch1-p-band-generation': BandGenerationDiagram,
  'ch1-d-carrier-availability': CarrierAvailabilityDiagram,
  'ch1-p-resistivity-spectrum': ResistivitySpectrumDiagram,
  'ch1-d-bandgap-spectrum': BandgapSpectrumDiagram,
  'ch1-p-octet-bonding': OctetBondingDiagram,
  'ch1-d-zoom-chain': ZoomChainDiagram,
  'ch1-p-tier-flow': TierFlowDiagram,
  'ch2-d-charge-accumulation': ChargeAccumulationDiagram,
  'ch2-p-charge-counting': ChargeCountingDiagram,
  'ch2-d-current-cross-section': CurrentCrossSectionDiagram,
  'ch2-p-current-directions': CurrentDirectionsDiagram,
  'ch2-d-two-speeds': TwoSpeedsDiagram,
  'ch2-p-switch-sequence': SwitchSequenceDiagram,
  'ch2-d-current-density': CurrentDensityDiagram,
  'ch2-p-trace-heating': TraceHeatingDiagram,
  'ch2-d-potential-profile': PotentialProfileDiagram,
  'ch2-p-loop-walk': LoopWalkDiagram,
  'ch2-d-energy-per-charge': EnergyPerChargeDiagram,
  'ch2-p-loop-energy-ledger': LoopEnergyLedgerDiagram,
  'ch2-d-differential-voltage': DifferentialVoltageDiagram,
  'ch2-p-floating-measurement': FloatingMeasurementDiagram,
  'ch2-d-real-battery': RealBatteryDiagram,
  'ch2-p-terminal-sag': TerminalSagDiagram,
  'ch2-d-energy-bars': EnergyBarsDiagram,
  'ch2-p-capacitor-pulse': CapacitorPulseDiagram,
  'ch2-d-passive-sign': PassiveSignDiagram,
  'ch2-p-power-balance': PowerBalanceDiagram,
  'ch2-d-thermal-ohms-law': ThermalOhmsLawDiagram,
  'ch2-p-fuse-operation': FuseOperationDiagram,
  'ch2-d-geometry-law': GeometryLawDiagram,
  'ch2-p-collision-path': CollisionPathDiagram,
  'ch2-d-unit-cube': UnitCubeDiagram,
  'ch2-p-material-ranking': MaterialRankingDiagram,
  'ch2-d-parallel-conductance': ParallelConductanceDiagram,
  'ch2-p-current-divider-flow': CurrentDividerFlowDiagram,
  'ch2-d-rt-curves': RtCurvesDiagram,
  'ch2-p-rtd-chain': RtdChainDiagram,
  'ch2-d-kelvin': KelvinDiagram,
  'ch2-p-sneak-path': SneakPathDiagram,
  'ch2-d-units-web': UnitsWebDiagram,
  'ch2-p-unit-derivation': UnitDerivationDiagram,
  'ch2-d-prefix-ladder': PrefixLadderDiagram,
  'ch2-p-code-decoding': CodeDecodingDiagram,
  'ch2-d-unit-cancellation': UnitCancellationDiagram,
  'ch2-p-error-hunt': ErrorHuntDiagram,
  'ch2-d-energy-chain-map': EnergyChainMapDiagram,
  'ch2-p-coulomb-journey': CoulombJourneyDiagram,
  'ch2-d-ohm-wheel': OhmWheelDiagram,
  'ch2-p-wheel-usage': WheelUsageDiagram,
  'ch2-d-myth-reality': MythRealityDiagram,
  'ch2-p-return-loop': ReturnLoopDiagram,
  'ch2-d-rounding': RoundingDiagram,
  'ch2-p-estimation-flow': EstimationFlowDiagram,
  'ch2-d-ev-powertrain': EvPowertrainDiagram,
  'ch2-p-ev-energy-flow': EvEnergyFlowDiagram,
  'ch3-d-circuit-anatomy': CircuitAnatomyDiagram,
  'ch3-p-energy-round-trip': EnergyRoundTripDiagram,
  'ch3-d-nodes-branches': NodesBranchesDiagram,
  'ch3-p-counting-method': CountingMethodDiagram,
  'ch3-d-symbol-gallery': SymbolGalleryDiagram,
  'ch3-p-bench-to-paper': BenchToPaperDiagram,
  'ch3-d-series-circuit': SeriesCircuitDiagram,
  'ch3-p-series-reduction': SeriesReductionDiagram,
  'ch3-d-parallel-circuit': ParallelCircuitDiagram,
  'ch3-p-parallel-reduction': ParallelReductionDiagram,
  'ch3-d-series-parallel-network': SeriesParallelNetworkDiagram,
  'ch3-p-reduction-steps': ReductionStepsDiagram,
  'ch3-d-voltage-divider': VoltageDividerDiagram,
  'ch3-p-wiper-sweep': WiperSweepDiagram,
  'ch3-d-current-shunt': CurrentShuntDiagram,
  'ch3-p-inverse-proportion': InverseProportionDiagram,
  'ch3-d-kcl-node': KclNodeDiagram,
  'ch3-p-kcl-method': KclMethodDiagram,
  'ch3-d-kvl-loop': KvlLoopDiagram,
  'ch3-p-loop-walk': KvlLoopWalkDiagram,
  'ch3-d-two-node-network': TwoNodeNetworkDiagram,
  'ch3-p-systematic-method': SystematicMethodDiagram,
  'ch3-d-power-balance': TellegenBalanceDiagram,
  'ch3-p-power-audit': PowerAuditDiagram,
  'ch3-d-open-circuit': OpenCircuitDiagram,
  'ch3-p-voltage-hunt': VoltageHuntDiagram,
  'ch3-d-short-circuit': ShortCircuitDiagram,
  'ch3-p-short-event': ShortEventDiagram,
  'ch3-d-wire-resistance': WireResistanceDiagram,
  'ch3-p-wire-theft': WireTheftDiagram,
  'ch3-d-loaded-divider': LoadedDividerDiagram,
  'ch3-p-loading-steps': LoadingStepsDiagram,
  'ch3-d-source-equivalence': SourceEquivalenceDiagram,
  'ch3-p-equivalence-test': EquivalenceTestDiagram,
  'ch3-d-superposition-circuit': SuperpositionCircuitDiagram,
  'ch3-p-turn-off-rules': TurnOffRulesDiagram,
  'ch3-d-thevenin-equivalent': TheveninEquivalentDiagram,
  'ch3-p-thevenin-recipe': TheveninRecipeDiagram,
  'ch3-d-norton-equivalent': NortonEquivalentDiagram,
  'ch3-p-norton-recipe': NortonRecipeDiagram,
  'ch3-d-max-power-curve': MaxPowerCurveDiagram,
  'ch3-p-max-power-recipe': MaxPowerRecipeDiagram,
  'ch3-d-delta-wye': DeltaWyeDiagram,
  'ch3-p-delta-wye-steps': DeltaWyeStepsDiagram,
  'ch3-d-wheatstone-bridge': WheatstoneBridgeDiagram,
  'ch3-p-bridge-balance': BridgeBalanceDiagram,
  'ch3-d-faulty-board': FaultyBoardDiagram,
  'ch3-p-half-split': HalfSplitDiagram,
  'ch4-d-two-roles': TwoRolesDiagram,
  'ch4-p-role-picker': RolePickerDiagram,
  'ch4-d-metal-film-cutaway': MetalFilmCutawayDiagram,
  'ch4-p-laser-trim': LaserTrimDiagram,
  'ch4-d-color-bands': ColorBandsDiagram,
  'ch4-p-five-band-decode': FiveBandDecodeDiagram,
  'ch4-d-smd-markings': SmdMarkingsDiagram,
  'ch4-p-package-ladder': PackageLadderDiagram,
  'ch4-d-derating-curve': DeratingCurveDiagram,
  'ch4-p-heat-path': HeatPathDiagram,
  'ch4-d-rf-model': RfModelDiagram,
  'ch4-p-z-vs-freq': ZVsFreqDiagram,
  'ch4-d-noise-circuit': NoiseCircuitDiagram,
  'ch4-p-sulfur-failure': SulfurFailureDiagram,
  'ch4-d-hv-string': HvStringDiagram,
  'ch4-p-selection-flow': SelectionFlowDiagram,
  'ch5-d-drift-to-circuit': DriftToCircuitDiagram,
  'ch5-p-field-chain': FieldChainDiagram,
  'ch5-d-vi-quadrants': ViQuadrantsDiagram,
  'ch5-p-static-vs-dynamic': StaticVsDynamicDiagram,
  'ch5-d-nonohmic-curves': NonOhmicCurvesDiagram,
  'ch5-p-inrush-timeline': InrushTimelineDiagram,
  'ch5-d-bench-setup': BenchSetupDiagram,
  'ch5-p-regression-plot': RegressionPlotDiagram,
  'ch6-d-dmm-architecture': DmmArchitectureDiagram,
  'ch6-p-dual-slope': DualSlopeDiagram,
  'ch6-d-loading-circuit': LoadingCircuitDiagram,
  'ch6-p-rms-vs-average': RmsVsAverageDiagram,
  'ch6-d-burden-circuit': BurdenCircuitDiagram,
  'ch6-p-parallel-disaster': ParallelDisasterDiagram,
  'ch6-d-kelvin-setup': KelvinSetupDiagram,
  'ch6-p-two-wire-error': TwoWireErrorDiagram,
  'ch6-d-cat-chain': CatChainDiagram,
  'ch6-p-surge-journey': SurgeJourneyDiagram,
  'ch7-d-lab1-setup': Lab1SetupDiagram,
  'ch7-p-lab1-plot': Lab1PlotDiagram,
  'ch7-d-loaded-divider': LabLoadedDividerDiagram,
  'ch7-p-thevenin-method': TheveninMethodDiagram,
  'ch7-d-shared-ground': SharedGroundDiagram,
  'ch7-p-star-fix': StarFixDiagram,
  'fnd-d-ohms-circuit': FndOhmsCircuitDiagram,
  'fnd-p-ohms-triangle': FndOhmsTriangleDiagram,
  'fnd-d-divider-circuit': FndDividerCircuitDiagram,
  'fnd-p-loading-sag': FndLoadingSagDiagram,
  'ch1-d-node-potentials': NodePotentialsDiagram,
  'ch1-d-band-comparison': BandComparisonDiagram,
  'ch1-d-hierarchy-tiers': HierarchyTiersDiagram,
  'ch2-d-divider-potentials': DividerPotentialsDiagram,
  'ch2-d-code-reference': CodeReferenceDiagram,
  'ch2-d-anchor-grid': AnchorGridDiagram,
  'ch3-d-open-circuit-hunt': OpenCircuitHuntDiagram,
  'ch3-d-source-transform-panels': SourceTransformPanelsDiagram,
  'ch3-d-superposition-panels': SuperpositionPanelsDiagram,
  'ch4-d-color-code-table': ColorCodeTableDiagram,
  'ch6-d-cat-ratings-table': CatRatingsTableDiagram,
  'fnd-d-rc-lowpass': FndRcLowpassDiagram,
  'fnd-p-bode-plot': FndBodePlotDiagram,
  'fnd-d-inverting-amp': FndInvertingAmpDiagram,
  'fnd-p-signal-journey': FndSignalJourneyDiagram,
  'syl-f09-d-i2c-bus': I2cBusDiagram,
  'syl-f09-p-i2c-timing': I2cTimingDiagram,
  'syl-f09-d-pwm-timer': PwmTimerDiagram,
  'syl-f01-d-voltage-pressure': VoltagePressureDiagram,
  'syl-f01-d-ohms-law': OhmsLawDiagram,
  'syl-f01-d-kcl-kvl': KclKvlDiagram,
  'syl-f01-p-kcl-split': KclSplitDiagram,
  'syl-f02-d-capacitor-charge': SylCapacitorChargingDiagram,
  'syl-f02-d-inductor-flyback': InductorFlybackDiagram,
  'syl-f02-d-diode-bridge': DiodeBridgeDiagram,
  'syl-f03-d-thevenin-divider': TheveninDividerDiagram,
  'syl-f03-p-loading-sag': LoadingSagDiagram,
  'syl-f04-d-mosfet-switch': MosfetSwitchDiagram,
  'syl-f04-p-mosfet-threshold': MosfetThresholdDiagram,
  'syl-f04-d-bjt-ce-amp': CeAmplifierDiagram,
  'syl-f04-p-ce-waveform': CeWaveformDiagram,
  'syl-f05-d-opamp-inverting': OpAmpInvertingDiagram,
  'syl-f05-p-feedback-loop': OpAmpFeedbackDiagram,
  'syl-f05-d-schmitt-trigger': SchmittCircuitDiagram,
  'syl-f05-p-schmitt-hysteresis': SchmittHysteresisDiagram,
  'syl-f06-d-rc-lowpass': RcLowpassDiagram,
  'syl-f06-p-rc-bode': RcBodeDiagram,
  'syl-f06-d-sallen-key': SallenKeyDiagram,
  'syl-f06-p-sallen-bode': SallenKeyBodeDiagram,
  'syl-f07-d-floating-pullup': FloatingPullupDiagram,
  'syl-f07-p-floating-wander': FloatingWanderDiagram,
  'syl-f07-d-sr-latch': SrLatchDiagram,
  'syl-f07-p-bounce-debounce': BounceDebounceDiagram,
  'syl-f08-d-tristate-bus': TristateBusDiagram,
  'syl-f08-p-bus-timing': BusTimingDiagram,
  'syl-f08-d-synchronizer': SynchronizerDiagram,
  'syl-f08-p-metastability-timing': MetastabilityTimingDiagram,
  'syl-f10-d-buck-converter': BuckConverterDiagram,
  'syl-f10-p-buck-waveforms': BuckWaveformsDiagram,
  'syl-f10-d-boost-converter': BoostConverterDiagram,
  'syl-f10-p-boost-waveforms': BoostWaveformsDiagram,
  'syl-f11-d-flyback-snubber': FlybackSnubberDiagram,
  'syl-f11-p-flyback-spike': FlybackSpikeDiagram,
  'syl-f12-d-impedance-matching': ImpedanceMatchingDiagram,
  'syl-f12-p-reflection-tdr': ReflectionTdrDiagram,
  'syl-f13-d-superheterodyne': SuperhetDiagram,
  'syl-f13-p-superhet-mixing': SuperhetMixingDiagram,
  'syl-f14-d-pn-junction': PnJunctionDiagram,
  'syl-f14-p-pn-barrier-bias': PnBarrierBiasDiagram,
  'syl-f15-d-cmos-sizing': CmosSizingDiagram,
  'syl-f15-p-cmos-edges': CmosEdgesDiagram,
  'syl-f16-d-return-current': ReturnCurrentDiagram,
  'syl-f16-p-return-density': ReturnDensityDiagram,
  'syl-f17-d-kelvin-compare': KelvinCompareDiagram,
  'syl-f17-p-kelvin-error': KelvinErrorDiagram,
  'syl-f18-d-pid-loop': PidLoopDiagram,
  'syl-f18-p-pid-step': PidStepDiagram,
  'syl-f19-d-cdc-synchronizer': CdcSynchronizerDiagram,
  'syl-f19-p-cdc-timing': CdcTimingDiagram,
  'syl-f20-d-nyquist-sampling': NyquistSamplingDiagram,
  'syl-f20-p-nyquist-spectrum': NyquistSpectrumDiagram,
  'syl-f21-d-tia-circuit': TiaCircuitDiagram,
  'syl-f21-p-tia-stability': TiaStabilityDiagram,
  'syl-f22-d-tvs-clamp': TvsClampDiagram,
  'syl-f22-p-tvs-thresholds': TvsThresholdDiagram,
  'syl-f23-d-mlcc-bias': MlccBiasDiagram,
  'syl-f23-p-mlcc-domains': MlccDomainsDiagram,
  'syl-f24-d-gan-hemt': GanHemtDiagram,
  'syl-f24-p-gan-band': GanBandDiagram,
  'syl-f25-d-power-tree': PowerTreeDiagram,
  'syl-f25-p-power-efficiency': PowerEfficiencyDiagram,
  'syl-f26-d-probe-grounding': ProbeGroundingDiagram,
  'syl-f26-p-probe-resonance': ProbeResonanceDiagram,
  'ard-d-uno-tour': UnoTourDiagram,
  'ard-p-three-layers': ThreeLayersProcess,
  'ard-d-uno-pinout': UnoPinoutDiagram,
  'ard-d-power-tree': ArduinoPowerTreeDiagram,
  'ard-d-board-compare': BoardCompareDiagram,
  'ard-d-ide-map': IdeMapDiagram,
  'ard-p-upload-flow': UploadFlowProcess,
  'ard-p-sketch-flow': SketchFlowProcess,
  'ard-d-led-wiring': LedWiringDiagram,
  'ard-d-chase-wiring': ChaseWiringDiagram,
  'ard-p-sos-timing': SosTimingProcess,
  'ard-d-button-pullup-wiring': ButtonPullupWiringDiagram,
  'ard-p-bounce-timing': BounceTimingProcess,
  'ard-d-pot-divider-wiring': PotDividerWiringDiagram,
  'ard-p-adc-staircase': AdcStaircaseProcess,
  'ard-p-pwm-waveforms': PwmWaveformsProcess,
  'ard-d-rgb-wiring': RgbWiringDiagram,
  'ard-p-uart-frame': UartFrameProcess,
  'ard-d-serial-map': SerialMapDiagram,
  'ard-d-ldr-divider-wiring': LdrDividerWiringDiagram,
  'ard-p-ldr-response': LdrResponseProcess,
  'ard-d-dht11-wiring': Dht11WiringDiagram,
  'ard-p-dht11-protocol': Dht11ProtocolProcess,
  'ard-d-hcsr04-pir-wiring': Hcsr04PirWiringDiagram,
  'ard-p-hcsr04-echo-timing': Hcsr04EchoTimingProcess,
  'ard-d-servo-buzzer-relay-wiring': ServoBuzzerRelayWiringDiagram,
  'ard-p-servo-pulse-frame': ServoPulseFrameProcess,
  'ard-d-traffic-light-wiring': TrafficLightWiringDiagram,
  'ard-p-traffic-state-machine': TrafficStateMachineProcess,
  'ard-d-voltmeter-lcd-wiring': VoltmeterLcdWiringDiagram,
  'ard-p-voltmeter-signal-chain': VoltmeterSignalChainProcess,
  'ard-d-robot-l298n-wiring': RobotL298nWiringDiagram,
  'ard-p-robot-scan-decide': RobotScanDecideProcess,
  // NOTE (Sub-Phase 3 integration): arduinoDiagramsQ declares the id
  // 'ard-p-upload-flow' for its failure-marked upload flow, but that id is
  // already registered above to Lesson 4's UploadFlowProcess
  // (arduinoDiagramsC) and Lesson 4's caption describes that diagram.
  // The existing registration is therefore left untouched; Lesson 18's
  // troubleshooting flow is registered here under its own id, and
  // Lesson 18's first visual still points at 'ard-p-upload-flow' —
  // repointing it is a one-line lesson edit, flagged for decision.
  'ard-p-upload-troubleshooting': TroubleshootingUploadFlowProcess,
  'ard-d-usb-serial-path': UsbSerialPathDiagram,
};
